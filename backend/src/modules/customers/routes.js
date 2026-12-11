import { Router } from 'express';
import { prisma } from '../../config/prisma.js';
import { authenticate, requireRoles } from '../../middleware/auth.js';
import { parsePagination, sendPaginated, sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

const router = Router();

// Admin: list customers
router.get(
  '/',
  authenticate,
  requireRoles('ADMIN', 'OPERATIONS', 'FINANCE'),
  asyncHandler(async (req, res) => {
    const pagination = parsePagination(req.query);
    const search = req.query.search;
    const where = {
      role: { code: 'CUSTOMER' },
      ...(search
        ? {
            OR: [
              { fullName: { contains: search, mode: 'insensitive' } },
              { email: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          fullName: true,
          phone: true,
          status: true,
          createdAt: true,
          customerProfile: true,
          _count: { select: { bookings: true, reviews: true, supportTickets: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: pagination.skip,
        take: pagination.limit,
      }),
      prisma.user.count({ where }),
    ]);

    return sendPaginated(res, 'Customers retrieved', items, { ...pagination, total });
  })
);

router.patch(
  '/:id/status',
  authenticate,
  requireRoles('ADMIN'),
  asyncHandler(async (req, res) => {
    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data: { status: req.body.status },
      select: { id: true, email: true, fullName: true, status: true },
    });
    return sendSuccess(res, 'Customer status updated', updated);
  })
);

// Customer Wishlist
router.get(
  '/me/wishlist',
  authenticate,
  asyncHandler(async (req, res) => {
    const items = await prisma.wishlistItem.findMany({
      where: { userId: req.user.id },
      include: {
        property: {
          include: {
            destination: true,
            images: { where: { isPrimary: true }, take: 1 },
          },
        },
      },
    });
    return sendSuccess(res, 'Wishlist retrieved', items);
  })
);

router.post(
  '/me/wishlist/:propertyId',
  authenticate,
  asyncHandler(async (req, res) => {
    const existing = await prisma.wishlistItem.findUnique({
      where: {
        userId_propertyId: { userId: req.user.id, propertyId: req.params.propertyId },
      },
    });
    if (existing) {
      await prisma.wishlistItem.delete({ where: { id: existing.id } });
      return sendSuccess(res, 'Removed from wishlist', { wishlisted: false });
    }
    await prisma.wishlistItem.create({
      data: { userId: req.user.id, propertyId: req.params.propertyId },
    });
    return sendSuccess(res, 'Added to wishlist', { wishlisted: true }, 201);
  })
);

// Customer Notifications
router.get(
  '/me/notifications',
  authenticate,
  asyncHandler(async (req, res) => {
    const items = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
    return sendSuccess(res, 'Notifications retrieved', items);
  })
);

router.patch(
  '/me/notifications/:id/read',
  authenticate,
  asyncHandler(async (req, res) => {
    const updated = await prisma.notification.update({
      where: { id: req.params.id },
      data: { isRead: true },
    });
    return sendSuccess(res, 'Notification marked as read', updated);
  })
);

export default router;
