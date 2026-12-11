import { prisma } from '../../config/prisma.js';

export function getNightDates(checkInStr, checkOutStr) {
  const start = new Date(checkInStr);
  const end = new Date(checkOutStr);
  start.setUTCHours(0, 0, 0, 0);
  end.setUTCHours(0, 0, 0, 0);
  const dates = [];
  const cursor = new Date(start);
  while (cursor < end) {
    dates.push(new Date(cursor));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return dates;
}

export const inventoryRepository = {
  async ensureInventoryRows(tx, roomType, dates) {
    const existing = await tx.inventory.findMany({
      where: { roomTypeId: roomType.id, date: { in: dates } },
    });
    const existingMap = new Map(existing.map((row) => [row.date.toISOString().slice(0, 10), row]));

    const missing = dates.filter((d) => !existingMap.has(d.toISOString().slice(0, 10)));
    if (missing.length > 0) {
      await tx.inventory.createMany({
        data: missing.map((date) => ({
          roomTypeId: roomType.id,
          date,
          totalAllotment: roomType.totalRooms,
        })),
        skipDuplicates: true,
      });
    }

    return tx.inventory.findMany({
      where: { roomTypeId: roomType.id, date: { in: dates } },
      orderBy: { date: 'asc' },
    });
  },

  async releaseExpiredHolds(tx = prisma) {
    const now = new Date();
    const expired = await tx.inventoryHold.findMany({
      where: { released: false, expiresAt: { lt: now } },
    });

    for (const hold of expired) {
      const dates = getNightDates(hold.checkIn, hold.checkOut);
      for (const date of dates) {
        await tx.inventory.updateMany({
          where: {
            roomTypeId: hold.roomTypeId,
            date,
            heldCount: { gte: hold.roomsCount },
          },
          data: { heldCount: { decrement: hold.roomsCount } },
        });
      }
      await tx.inventoryHold.update({
        where: { id: hold.id },
        data: { released: true },
      });
    }
    return expired.length;
  },

  async getCalendar(propertyId, startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    start.setUTCHours(0, 0, 0, 0);
    end.setUTCHours(0, 0, 0, 0);

    return prisma.roomType.findMany({
      where: { propertyId, isActive: true },
      include: {
        inventories: {
          where: { date: { gte: start, lte: end } },
          orderBy: { date: 'asc' },
        },
      },
      orderBy: { basePrice: 'asc' },
    });
  },

  async upsertDailyInventory({ roomTypeId, date, totalAllotment, blockedCount, overridePrice, isClosed }) {
    const targetDate = new Date(date);
    targetDate.setUTCHours(0, 0, 0, 0);
    const roomType = await prisma.roomType.findUnique({ where: { id: roomTypeId } });
    if (!roomType) return null;

    return prisma.inventory.upsert({
      where: { roomTypeId_date: { roomTypeId, date: targetDate } },
      create: {
        roomTypeId,
        date: targetDate,
        totalAllotment: totalAllotment ?? roomType.totalRooms,
        blockedCount: blockedCount ?? 0,
        overridePrice: overridePrice ?? null,
        isClosed: isClosed ?? false,
      },
      update: {
        ...(totalAllotment !== undefined ? { totalAllotment } : {}),
        ...(blockedCount !== undefined ? { blockedCount } : {}),
        ...(overridePrice !== undefined ? { overridePrice } : {}),
        ...(isClosed !== undefined ? { isClosed } : {}),
      },
    });
  },
};
