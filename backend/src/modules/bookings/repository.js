import { prisma } from '../../config/prisma.js';

export const bookingsRepository = {
  async findAll({ status, paymentStatus, search, partnerId, customerId, skip, limit }) {
    const where = {
      ...(status ? { status } : {}),
      ...(paymentStatus ? { paymentStatus } : {}),
      ...(customerId ? { customerId } : {}),
      ...(partnerId
        ? {
            reservations: {
              some: { partnerId },
            },
          }
        : {}),
      ...(search
        ? {
            OR: [
              { bookingCode: { contains: search, mode: 'insensitive' } },
              { guestName: { contains: search, mode: 'insensitive' } },
              { guestEmail: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        include: {
          customer: { select: { id: true, fullName: true, email: true, phone: true } },
          items: {
            include: {
              roomType: { include: { property: { include: { destination: true } } } },
              package: { include: { destination: true } },
              transport: true,
              experience: { include: { destination: true } },
            },
          },
          reservations: { include: { partner: { select: { id: true, businessName: true } } } },
          payments: true,
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.booking.count({ where }),
    ]);

    return { items, total };
  },

  findById(id) {
    return prisma.booking.findUnique({
      where: { id },
      include: {
        customer: { select: { id: true, fullName: true, email: true, phone: true } },
        quotation: true,
        items: {
          include: {
            roomType: { include: { property: { include: { destination: true, images: { take: 1 } } } } },
            package: { include: { destination: true } },
            transport: true,
            experience: { include: { destination: true } },
            reservation: { include: { partner: true } },
          },
        },
        reservations: { include: { partner: true } },
        statusHistory: { orderBy: { createdAt: 'desc' } },
        payments: { orderBy: { createdAt: 'desc' } },
        refunds: true,
      },
    });
  },
};
