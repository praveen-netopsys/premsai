import { Router } from 'express';
import { prisma } from '../../config/prisma.js';
import { authenticate, requireRoles } from '../../middleware/auth.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

const router = Router();

// Public Website CMS Content
router.get(
  '/content',
  asyncHandler(async (_req, res) => {
    const items = await prisma.websiteContent.findMany({ where: { isActive: true } });
    const map = {};
    for (const item of items) {
      map[item.key] = item;
    }
    return sendSuccess(res, 'Website content retrieved', map);
  })
);

router.put(
  '/content/:key',
  authenticate,
  requireRoles('ADMIN', 'CONTENT_MANAGER'),
  asyncHandler(async (req, res) => {
    const updated = await prisma.websiteContent.upsert({
      where: { key: req.params.key },
      create: {
        key: req.params.key,
        title: req.body.title || req.params.key,
        content: req.body.content || {},
        isActive: req.body.isActive ?? true,
        updatedBy: req.user.id,
      },
      update: {
        title: req.body.title,
        content: req.body.content,
        isActive: req.body.isActive,
        updatedBy: req.user.id,
      },
    });
    return sendSuccess(res, 'CMS content saved', updated);
  })
);

// Newsletter Subscription
router.post(
  '/newsletter',
  asyncHandler(async (req, res) => {
    const email = String(req.body.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return res.status(400).json({ success: false, message: 'Valid email is required' });
    }
    const sub = await prisma.newsletterSubscriber.upsert({
      where: { email },
      create: { email },
      update: { isActive: true },
    });
    return sendSuccess(res, 'Subscribed to Seaesta Travel Journal', sub, 201);
  })
);

router.get(
  '/newsletter',
  authenticate,
  requireRoles('ADMIN', 'CONTENT_MANAGER'),
  asyncHandler(async (_req, res) => {
    const subs = await prisma.newsletterSubscriber.findMany({ orderBy: { subscribedAt: 'desc' } });
    return sendSuccess(res, 'Newsletter subscribers retrieved', subs);
  })
);

// Real Admin Dashboard Analytics (Never hardcoded!)
router.get(
  '/dashboard',
  authenticate,
  requireRoles('ADMIN', 'OPERATIONS', 'FINANCE', 'CONTENT_MANAGER', 'PARTNER'),
  asyncHandler(async (req, res) => {
    const isPartner = req.user.roleCode === 'PARTNER';
    const bookingWhere = isPartner ? { reservations: { some: { partnerId: req.user.partnerId } } } : {};
    const propertyWhere = isPartner ? { partnerId: req.user.partnerId } : { status: 'PUBLISHED' };

    const startOfToday = new Date();
    startOfToday.setUTCHours(0, 0, 0, 0);
    const startOfMonth = new Date(startOfToday.getUTCFullYear(), startOfToday.getUTCMonth(), 1);

    const [
      totalBookings,
      todayBookings,
      pendingApprovals,
      activeProperties,
      totalCustomers,
      activePartners,
      pendingPayments,
      refundRequests,
      revenueAgg,
      monthlyRevAgg,
      recentBookings,
      allBookingsForChart,
      statusGroups,
    ] = await Promise.all([
      prisma.booking.count({ where: bookingWhere }),
      prisma.booking.count({ where: { ...bookingWhere, createdAt: { gte: startOfToday } } }),
      prisma.booking.count({ where: { ...bookingWhere, status: 'PENDING' } }),
      prisma.property.count({ where: propertyWhere }),
      prisma.user.count({ where: { role: { code: 'CUSTOMER' } } }),
      prisma.partner.count({ where: { status: 'VERIFIED' } }),
      prisma.booking.count({ where: { ...bookingWhere, paymentStatus: { in: ['UNPAID', 'PENDING_VERIFICATION'] } } }),
      prisma.refund.count({ where: { status: 'REQUESTED' } }),
      prisma.booking.aggregate({
        where: { ...bookingWhere, status: { notIn: ['CANCELLED', 'REJECTED'] } },
        _sum: { totalAmount: true },
      }),
      prisma.booking.aggregate({
        where: { ...bookingWhere, createdAt: { gte: startOfMonth }, status: { notIn: ['CANCELLED', 'REJECTED'] } },
        _sum: { totalAmount: true },
      }),
      prisma.booking.findMany({
        where: bookingWhere,
        include: {
          items: { take: 1 },
          customer: { select: { fullName: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 8,
      }),
      prisma.booking.findMany({
        where: bookingWhere,
        select: { createdAt: true, totalAmount: true, status: true },
        orderBy: { createdAt: 'asc' },
        take: 200,
      }),
      prisma.booking.groupBy({
        by: ['status'],
        where: bookingWhere,
        _count: true,
      }),
    ]);

    // Build monthly/daily trend from real bookings
    const trendMap = new Map();
    for (const b of allBookingsForChart) {
      const key = b.createdAt.toISOString().slice(0, 10);
      const curr = trendMap.get(key) || { date: key, bookings: 0, revenue: 0 };
      curr.bookings += 1;
      if (b.status !== 'CANCELLED' && b.status !== 'REJECTED') {
        curr.revenue += Number(b.totalAmount);
      }
      trendMap.set(key, curr);
    }

    return sendSuccess(res, 'Dashboard metrics retrieved', {
      kpis: {
        totalBookings,
        todayBookings,
        totalRevenue: Number(revenueAgg._sum.totalAmount || 0),
        monthlyRevenue: Number(monthlyRevAgg._sum.totalAmount || 0),
        activeProperties,
        totalCustomers,
        activePartners,
        pendingApprovals,
        pendingPayments,
        refundRequests,
      },
      charts: {
        bookingTrends: Array.from(trendMap.values()),
        statusDistribution: statusGroups.map((s) => ({ status: s.status, count: s._count })),
      },
      recentBookings,
    });
  })
);

// CSV Report Export
router.get(
  '/reports/:type',
  authenticate,
  requireRoles('ADMIN', 'FINANCE', 'OPERATIONS'),
  asyncHandler(async (req, res) => {
    const { type } = req.params;
    let rows = [];
    if (type === 'bookings') {
      const bookings = await prisma.booking.findMany({ orderBy: { createdAt: 'desc' }, take: 500 });
      rows = bookings.map((b) => ({
        BookingCode: b.bookingCode,
        GuestName: b.guestName,
        GuestEmail: b.guestEmail,
        Status: b.status,
        PaymentStatus: b.paymentStatus,
        TotalAmount: Number(b.totalAmount),
        Currency: b.currency,
        CreatedAt: b.createdAt.toISOString(),
      }));
    } else if (type === 'payments') {
      const payments = await prisma.payment.findMany({
        include: { booking: { select: { bookingCode: true } } },
        orderBy: { createdAt: 'desc' },
        take: 500,
      });
      rows = payments.map((p) => ({
        PaymentCode: p.paymentCode,
        BookingCode: p.booking.bookingCode,
        Channel: p.channel,
        Status: p.status,
        Amount: Number(p.amount),
        CreatedAt: p.createdAt.toISOString(),
      }));
    } else {
      const props = await prisma.property.findMany({ include: { destination: true } });
      rows = props.map((p) => ({
        Name: p.name,
        Destination: p.destination.name,
        Category: p.category,
        Ownership: p.ownershipType,
        BasePrice: Number(p.basePrice),
        Status: p.status,
        Rating: Number(p.ratingAvg),
      }));
    }

    if (req.query.format === 'csv') {
      const headers = rows.length ? Object.keys(rows[0]) : ['Message'];
      const csvLines = [
        headers.join(','),
        ...rows.map((r) => headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')),
      ];
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="seaesta-${type}-report.csv"`);
      return res.send(csvLines.join('\n'));
    }

    return sendSuccess(res, 'Report data generated', rows);
  })
);

// System Settings & Audit Logs
router.get(
  '/settings',
  authenticate,
  requireRoles('ADMIN'),
  asyncHandler(async (_req, res) => {
    const settings = await prisma.systemSetting.findMany({ orderBy: { key: 'asc' } });
    return sendSuccess(res, 'Settings retrieved', settings);
  })
);

router.put(
  '/settings/:key',
  authenticate,
  requireRoles('ADMIN'),
  asyncHandler(async (req, res) => {
    const setting = await prisma.systemSetting.upsert({
      where: { key: req.params.key },
      create: { key: req.params.key, value: req.body.value, category: req.body.category || 'GENERAL' },
      update: { value: req.body.value },
    });
    return sendSuccess(res, 'Setting updated', setting);
  })
);

router.get(
  '/audit-logs',
  authenticate,
  requireRoles('ADMIN'),
  asyncHandler(async (_req, res) => {
    const logs = await prisma.auditLog.findMany({
      include: { user: { select: { fullName: true, email: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    return sendSuccess(res, 'Audit logs retrieved', logs);
  })
);

// Dynamic Homepage Sections (Visibility & Titles)
router.get(
  '/sections',
  asyncHandler(async (_req, res) => {
    const sections = await prisma.websiteSection.findMany({
      orderBy: { displayOrder: 'asc' },
    });
    return sendSuccess(res, 'Homepage sections retrieved', sections);
  })
);

router.patch(
  '/sections/:sectionKey',
  authenticate,
  requireRoles('ADMIN', 'CONTENT_MANAGER'),
  asyncHandler(async (req, res) => {
    const updated = await prisma.websiteSection.update({
      where: { sectionKey: req.params.sectionKey },
      data: req.body,
    });
    return sendSuccess(res, 'Homepage section updated', updated);
  })
);

// Promotional Campaigns
router.get(
  '/campaigns',
  asyncHandler(async (_req, res) => {
    const campaigns = await prisma.promotionalCampaign.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'desc' },
    });
    return sendSuccess(res, 'Promotional campaigns retrieved', campaigns);
  })
);

export default router;
