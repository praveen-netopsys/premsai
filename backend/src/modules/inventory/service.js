import { prisma } from '../../config/prisma.js';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '../../utils/errors.js';
import { getNightDates, inventoryRepository } from './repository.js';

export const inventoryService = {
  async checkAvailability({ roomTypeId, checkIn, checkOut, roomsCount = 1 }) {
    const dates = getNightDates(checkIn, checkOut);
    if (dates.length === 0) {
      throw new BadRequestError('Check-out date must be after check-in date');
    }

    return prisma.$transaction(async (tx) => {
      await inventoryRepository.releaseExpiredHolds(tx);
      const roomType = await tx.roomType.findUnique({ where: { id: roomTypeId } });
      if (!roomType || !roomType.isActive) {
        throw new NotFoundError('Room category not found');
      }

      const rows = await inventoryRepository.ensureInventoryRows(tx, roomType, dates);
      const nights = rows.map((row) => {
        const available = row.isClosed
          ? 0
          : Math.max(0, row.totalAllotment - row.bookedCount - row.heldCount - row.blockedCount);
        return {
          date: row.date.toISOString().slice(0, 10),
          available,
          price: Number(row.overridePrice ?? roomType.basePrice),
          isClosed: row.isClosed,
        };
      });

      const minAvailable = Math.min(...nights.map((n) => n.available));
      const isAvailable = minAvailable >= roomsCount;
      const totalRoomPrice = nights.reduce((sum, n) => sum + n.price * roomsCount, 0);

      return {
        roomTypeId,
        roomTypeName: roomType.name,
        nightsCount: nights.length,
        roomsCount,
        isAvailable,
        minAvailable,
        totalRoomPrice,
        nights,
      };
    });
  },

  async createHold({ roomTypeId, checkIn, checkOut, roomsCount = 1, sessionKey }) {
    const dates = getNightDates(checkIn, checkOut);
    if (dates.length === 0) {
      throw new BadRequestError('Check-out date must be after check-in date');
    }

    return prisma.$transaction(async (tx) => {
      await inventoryRepository.releaseExpiredHolds(tx);
      const roomType = await tx.roomType.findUnique({ where: { id: roomTypeId } });
      if (!roomType) throw new NotFoundError('Room category not found');

      const rows = await inventoryRepository.ensureInventoryRows(tx, roomType, dates);

      for (const row of rows) {
        if (row.isClosed) {
          throw new ConflictError(`Room is closed on ${row.date.toISOString().slice(0, 10)}`);
        }
        const available = row.totalAllotment - row.bookedCount - row.heldCount - row.blockedCount;
        if (available < roomsCount) {
          throw new ConflictError(`Insufficient rooms available on ${row.date.toISOString().slice(0, 10)}`);
        }
      }

      // Atomic conditional increment per night
      for (const row of rows) {
        await tx.inventory.update({
          where: { id: row.id },
          data: { heldCount: { increment: roomsCount } },
        });
      }

      const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
      return tx.inventoryHold.create({
        data: {
          roomTypeId,
          sessionKey,
          checkIn: dates[0],
          checkOut: new Date(checkOut),
          roomsCount,
          expiresAt,
        },
      });
    });
  },

  async getCalendar(propertyId, startDate, endDate, user) {
    const property = await prisma.property.findUnique({ where: { id: propertyId } });
    if (!property) throw new NotFoundError('Property not found');

    if (user.roleCode === 'PARTNER' && property.partnerId !== user.partnerId) {
      throw new ForbiddenError('Partners can only view inventory for their own properties');
    }

    const start = startDate || new Date().toISOString().slice(0, 10);
    const endObj = endDate ? new Date(endDate) : new Date(Date.now() + 14 * 86400000);
    const end = endObj.toISOString().slice(0, 10);

    return inventoryRepository.getCalendar(propertyId, start, end);
  },

  async updateDailyInventory(payload, user) {
    const room = await prisma.roomType.findUnique({
      where: { id: payload.roomTypeId },
      include: { property: true },
    });
    if (!room) throw new NotFoundError('Room category not found');

    if (user.roleCode === 'PARTNER' && room.property.partnerId !== user.partnerId) {
      throw new ForbiddenError('Partners can only manage inventory for their own properties');
    }

    return inventoryRepository.upsertDailyInventory(payload);
  },
};
