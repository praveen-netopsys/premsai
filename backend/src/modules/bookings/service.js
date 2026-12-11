import { prisma } from '../../config/prisma.js';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '../../utils/errors.js';
import { recordAudit } from '../../utils/audit.js';
import { getNightDates, inventoryRepository } from '../inventory/repository.js';
import { bookingsRepository } from './repository.js';

function genCode(prefix) {
  const rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `${prefix}-${new Date().getFullYear().toString().slice(-2)}${String(new Date().getMonth() + 1).padStart(2, '0')}-${rand}`;
}

async function computeItemPricing(tx, itemInput) {
  if (itemInput.itemType === 'STAY') {
    if (!itemInput.roomTypeId || !itemInput.checkInDate || !itemInput.checkOutDate) {
      throw new BadRequestError('STAY item requires roomTypeId, checkInDate, and checkOutDate');
    }
    const roomType = await tx.roomType.findUnique({
      where: { id: itemInput.roomTypeId },
      include: { property: { include: { mealPlans: true } } },
    });
    if (!roomType) throw new NotFoundError('Room type not found');

    const dates = getNightDates(itemInput.checkInDate, itemInput.checkOutDate);
    if (dates.length === 0) throw new BadRequestError('Check-out must be after check-in');

    const rows = await inventoryRepository.ensureInventoryRows(tx, roomType, dates);
    const roomSubtotal = rows.reduce(
      (sum, row) => sum + Number(row.overridePrice ?? roomType.basePrice) * itemInput.quantity,
      0
    );

    const mealPlan = itemInput.mealPlanCode
      ? roomType.property.mealPlans.find((m) => m.code === itemInput.mealPlanCode)
      : null;
    const mealTotal = mealPlan
      ? Number(mealPlan.pricePerDay) * dates.length * (itemInput.adults + itemInput.children * 0.5)
      : 0;

    const totalPrice = Math.round(roomSubtotal + mealTotal);
    return {
      title: `${roomType.property.name} — ${roomType.name}`,
      unitPrice: Math.round(totalPrice / itemInput.quantity),
      totalPrice,
      partnerId: roomType.property.partnerId,
      requiresApproval: !roomType.property.instantBooking || roomType.property.ownershipType === 'PARTNER_OWNED',
      taxRate: roomType.basePrice > 7500 ? 0.12 : 0.05,
    };
  }

  if (itemInput.itemType === 'PACKAGE') {
    const pkg = await tx.package.findUnique({ where: { id: itemInput.packageId } });
    if (!pkg) throw new NotFoundError('Package not found');
    const tierMult = itemInput.metadata?.accommodationTier === 'LUXURY' ? 1.65 : itemInput.metadata?.accommodationTier === 'DELUXE' ? 1.25 : 1;
    const travellers = itemInput.adults + itemInput.children;
    const unitPrice = Math.round(Number(pkg.startingPrice) * tierMult);
    const totalPrice = Math.round(unitPrice * travellers);
    return {
      title: pkg.name,
      unitPrice,
      totalPrice,
      partnerId: null,
      requiresApproval: false,
      taxRate: 0.05,
    };
  }

  if (itemInput.itemType === 'TRANSPORT') {
    const tr = await tx.transport.findUnique({ where: { id: itemInput.transportId } });
    if (!tr) throw new NotFoundError('Transport option not found');
    const unitPrice = Number(tr.basePrice);
    const totalPrice = Math.round(unitPrice * itemInput.quantity);
    return {
      title: tr.title,
      unitPrice,
      totalPrice,
      partnerId: null,
      requiresApproval: false,
      taxRate: 0.05,
    };
  }

  if (itemInput.itemType === 'EXPERIENCE') {
    const exp = await tx.experience.findUnique({ where: { id: itemInput.experienceId } });
    if (!exp) throw new NotFoundError('Experience not found');
    const guests = itemInput.adults + itemInput.children;
    const unitPrice = Number(exp.pricePerGuest);
    const totalPrice = Math.round(unitPrice * guests);
    return {
      title: exp.title,
      unitPrice,
      totalPrice,
      partnerId: exp.partnerId,
      requiresApproval: Boolean(exp.partnerId),
      taxRate: 0.05,
    };
  }

  throw new BadRequestError('Unsupported booking item type');
}

export const bookingsService = {
  async createQuotation({ items, discountCode }, userId) {
    return prisma.$transaction(async (tx) => {
      const pricedItems = [];
      let subtotal = 0;
      let taxAmount = 0;

      for (const item of items) {
        const priced = await computeItemPricing(tx, item);
        subtotal += priced.totalPrice;
        taxAmount += Math.round(priced.totalPrice * priced.taxRate);
        pricedItems.push({ ...item, ...priced });
      }

      const discountAmount = discountCode === 'SEAESTA10' ? Math.round(subtotal * 0.1) : 0;
      const totalAmount = Math.max(0, subtotal + taxAmount - discountAmount);

      return tx.quotation.create({
        data: {
          quotationCode: genCode('QT'),
          customerId: userId || null,
          snapshot: pricedItems,
          subtotal,
          taxAmount,
          discountAmount,
          totalAmount,
          expiresAt: new Date(Date.now() + 30 * 60 * 1000),
        },
      });
    });
  },

  async createBooking(payload, user, ipAddress) {
    const booking = await prisma.$transaction(async (tx) => {
      await inventoryRepository.releaseExpiredHolds(tx);

      const pricedItems = [];
      let subtotal = 0;
      let taxAmount = 0;
      let anyApprovalRequired = false;

      for (const item of payload.items) {
        const priced = await computeItemPricing(tx, item);
        subtotal += priced.totalPrice;
        taxAmount += Math.round(priced.totalPrice * priced.taxRate);
        if (priced.requiresApproval) anyApprovalRequired = true;

        // Transactional inventory deduction for STAY items
        if (item.itemType === 'STAY') {
          const dates = getNightDates(item.checkInDate, item.checkOutDate);
          const roomType = await tx.roomType.findUnique({ where: { id: item.roomTypeId } });
          const rows = await inventoryRepository.ensureInventoryRows(tx, roomType, dates);

          for (const row of rows) {
            if (row.isClosed) {
              throw new ConflictError(`Room is closed on ${row.date.toISOString().slice(0, 10)}`);
            }
            const available = row.totalAllotment - row.bookedCount - row.heldCount - row.blockedCount;
            if (available < item.quantity && !payload.holdId) {
              throw new ConflictError(`Insufficient room inventory on ${row.date.toISOString().slice(0, 10)}`);
            }
            await tx.inventory.update({
              where: { id: row.id },
              data: {
                bookedCount: { increment: item.quantity },
              },
            });
          }
        }

        pricedItems.push({ input: item, priced });
      }

      if (payload.holdId) {
        const hold = await tx.inventoryHold.findUnique({ where: { id: payload.holdId } });
        if (hold && !hold.released) {
          const holdDates = getNightDates(hold.checkIn, hold.checkOut);
          for (const d of holdDates) {
            await tx.inventory.updateMany({
              where: { roomTypeId: hold.roomTypeId, date: d, heldCount: { gte: hold.roomsCount } },
              data: { heldCount: { decrement: hold.roomsCount } },
            });
          }
          await tx.inventoryHold.update({ where: { id: hold.id }, data: { released: true } });
        }
      }

      const totalAmount = subtotal + taxAmount;
      const initialStatus = anyApprovalRequired ? 'PENDING' : 'CONFIRMED';

      const created = await tx.booking.create({
        data: {
          bookingCode: genCode('SEA'),
          customerId: user.id,
          quotationId: payload.quotationId || null,
          status: initialStatus,
          paymentStatus: 'UNPAID',
          subtotal,
          taxAmount,
          discountAmount: 0,
          totalAmount,
          guestName: payload.guestName,
          guestEmail: payload.guestEmail,
          guestPhone: payload.guestPhone,
          specialRequests: payload.specialRequests || null,
          items: {
            create: pricedItems.map(({ input, priced }) => ({
              itemType: input.itemType,
              title: priced.title,
              roomTypeId: input.roomTypeId || null,
              packageId: input.packageId || null,
              transportId: input.transportId || null,
              experienceId: input.experienceId || null,
              checkInDate: input.checkInDate ? new Date(input.checkInDate) : null,
              checkOutDate: input.checkOutDate ? new Date(input.checkOutDate) : null,
              quantity: input.quantity,
              adults: input.adults,
              children: input.children,
              mealPlanCode: input.mealPlanCode || null,
              unitPrice: priced.unitPrice,
              totalPrice: priced.totalPrice,
              status: priced.requiresApproval ? 'PENDING' : 'CONFIRMED',
              metadata: input.metadata ?? undefined,
            })),
          },
          statusHistory: {
            create: {
              fromStatus: null,
              toStatus: initialStatus,
              changedBy: user.id,
              reason: 'Booking created by customer',
            },
          },
        },
        include: { items: true },
      });

      // Create independent Reservation records per item
      for (let i = 0; i < created.items.length; i++) {
        const bItem = created.items[i];
        const priced = pricedItems[i].priced;
        await tx.reservation.create({
          data: {
            reservationCode: genCode('RES'),
            bookingId: created.id,
            bookingItemId: bItem.id,
            partnerId: priced.partnerId,
            status: priced.requiresApproval ? 'PENDING' : 'CONFIRMED',
            requiresApproval: priced.requiresApproval,
            confirmedAt: priced.requiresApproval ? null : new Date(),
          },
        });
      }

      if (payload.quotationId) {
        await tx.quotation.updateMany({
          where: { id: payload.quotationId },
          data: { status: 'CONVERTED' },
        });
      }

      await tx.notification.create({
        data: {
          userId: user.id,
          title: initialStatus === 'CONFIRMED' ? 'Booking Confirmed' : 'Booking Request Received',
          message: `Your booking ${created.bookingCode} is ${initialStatus.toLowerCase()}.`,
          type: 'BOOKING',
          link: `/my-trips`,
        },
      });

      return created;
    });

    await recordAudit({
      userId: user.id,
      action: 'CREATE_BOOKING',
      module: 'bookings',
      entityId: booking.id,
      newValue: { bookingCode: booking.bookingCode, totalAmount: booking.totalAmount },
      ipAddress,
    });

    return bookingsRepository.findById(booking.id);
  },

  list(query, pagination, user) {
    const isPartner = user.roleCode === 'PARTNER';
    return bookingsRepository.findAll({
      status: query.status,
      paymentStatus: query.paymentStatus,
      search: query.search,
      partnerId: isPartner ? user.partnerId : query.partnerId,
      customerId: query.customerId,
      skip: pagination.skip,
      limit: pagination.limit,
    });
  },

  listMyTrips(userId, pagination) {
    return bookingsRepository.findAll({
      customerId: userId,
      skip: pagination.skip,
      limit: pagination.limit,
    });
  },

  async getById(id, user) {
    const booking = await bookingsRepository.findById(id);
    if (!booking) throw new NotFoundError('Booking not found');

    if (user.roleCode === 'CUSTOMER' && booking.customerId !== user.id) {
      throw new ForbiddenError('You can only view your own bookings');
    }
    if (user.roleCode === 'PARTNER') {
      const hasPartnerRes = booking.reservations.some((r) => r.partnerId === user.partnerId);
      if (!hasPartnerRes) throw new ForbiddenError('You can only view bookings for your properties');
    }
    return booking;
  },

  async updateStatus(id, { status, reason }, user, ipAddress) {
    const existing = await bookingsRepository.findById(id);
    if (!existing) throw new NotFoundError('Booking not found');

    if (user.roleCode === 'CUSTOMER') {
      if (existing.customerId !== user.id || status !== 'CANCELLED') {
        throw new ForbiddenError('Customers can only cancel their own bookings');
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      // Release booked room inventory if transitioning to CANCELLED or REJECTED
      if (
        (status === 'CANCELLED' || status === 'REJECTED') &&
        existing.status !== 'CANCELLED' &&
        existing.status !== 'REJECTED'
      ) {
        for (const item of existing.items) {
          if (item.itemType === 'STAY' && item.roomTypeId && item.checkInDate && item.checkOutDate) {
            const dates = getNightDates(item.checkInDate, item.checkOutDate);
            for (const d of dates) {
              await tx.inventory.updateMany({
                where: {
                  roomTypeId: item.roomTypeId,
                  date: d,
                  bookedCount: { gte: item.quantity },
                },
                data: { bookedCount: { decrement: item.quantity } },
              });
            }
          }
        }
      }

      await tx.bookingItem.updateMany({
        where: { bookingId: id },
        data: { status },
      });

      await tx.reservation.updateMany({
        where: { bookingId: id },
        data: {
          status,
          ...(status === 'CONFIRMED' ? { confirmedAt: new Date() } : {}),
          ...(status === 'REJECTED' ? { rejectedReason: reason || 'Rejected' } : {}),
        },
      });

      return tx.booking.update({
        where: { id },
        data: {
          status,
          statusHistory: {
            create: {
              fromStatus: existing.status,
              toStatus: status,
              changedBy: user.id,
              reason: reason || `Status updated to ${status}`,
            },
          },
        },
      });
    });

    await recordAudit({
      userId: user.id,
      action: 'UPDATE_BOOKING_STATUS',
      module: 'bookings',
      entityId: id,
      oldValue: { status: existing.status },
      newValue: { status, reason },
      ipAddress,
    });

    return bookingsRepository.findById(updated.id);
  },

  async assignStaff(id, payload, user) {
    const existing = await bookingsRepository.findById(id);
    if (!existing) throw new NotFoundError('Booking not found');
    const updated = await prisma.booking.update({
      where: { id },
      data: payload,
    });
    await recordAudit({
      userId: user.id,
      action: 'ASSIGN_BOOKING_STAFF',
      module: 'bookings',
      entityId: id,
      newValue: payload,
    });
    return updated;
  },
};
