import { Router } from 'express';
import { prisma } from '../../config/prisma.js';
import { authenticate, requireRoles } from '../../middleware/auth.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

const router = Router();

// Event Categories
router.get(
  '/categories',
  asyncHandler(async (_req, res) => {
    const categories = await prisma.eventCategory.findMany({
      where: { isPublished: true },
      include: { _count: { select: { packages: true } } },
      orderBy: { displayOrder: 'asc' },
    });
    return sendSuccess(res, 'Event categories retrieved', categories);
  })
);

router.post(
  '/categories',
  authenticate,
  requireRoles('ADMIN', 'CONTENT_MANAGER'),
  asyncHandler(async (req, res) => {
    const slug =
      req.body.slug ||
      req.body.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
    const created = await prisma.eventCategory.create({
      data: { ...req.body, slug },
    });
    return sendSuccess(res, 'Event category created', created, 201);
  })
);

// Event Venues
router.get(
  '/venues',
  asyncHandler(async (req, res) => {
    const venues = await prisma.eventVenue.findMany({
      where: req.query.includeAll === 'true' ? {} : { isPublished: true },
      orderBy: { name: 'asc' },
    });
    return sendSuccess(res, 'Event venues retrieved', venues);
  })
);

router.post(
  '/venues',
  authenticate,
  requireRoles('ADMIN', 'OPERATIONS'),
  asyncHandler(async (req, res) => {
    const slug =
      req.body.slug ||
      req.body.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
    const created = await prisma.eventVenue.create({
      data: { ...req.body, slug },
    });
    return sendSuccess(res, 'Event venue created', created, 201);
  })
);

router.patch(
  '/venues/:id',
  authenticate,
  requireRoles('ADMIN', 'OPERATIONS', 'CONTENT_MANAGER'),
  asyncHandler(async (req, res) => {
    const updated = await prisma.eventVenue.update({
      where: { id: req.params.id },
      data: req.body,
    });
    return sendSuccess(res, 'Event venue updated', updated);
  })
);

// Event Packages
router.get(
  '/packages',
  asyncHandler(async (req, res) => {
    const { categoryId, includeAll } = req.query;
    const packages = await prisma.eventPackage.findMany({
      where: {
        ...(includeAll === 'true' ? {} : { isPublished: true }),
        ...(categoryId ? { categoryId: String(categoryId) } : {}),
      },
      include: { category: true, venue: true },
      orderBy: [{ isFeatured: 'desc' }, { startingPrice: 'asc' }],
    });
    return sendSuccess(res, 'Event packages retrieved', packages);
  })
);

router.post(
  '/packages',
  authenticate,
  requireRoles('ADMIN', 'CONTENT_MANAGER'),
  asyncHandler(async (req, res) => {
    const slug =
      req.body.slug ||
      `${req.body.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
    const created = await prisma.eventPackage.create({
      data: { ...req.body, slug },
      include: { category: true, venue: true },
    });
    return sendSuccess(res, 'Event package created', created, 201);
  })
);

router.patch(
  '/packages/:id',
  authenticate,
  requireRoles('ADMIN', 'CONTENT_MANAGER'),
  asyncHandler(async (req, res) => {
    const updated = await prisma.eventPackage.update({
      where: { id: req.params.id },
      data: req.body,
      include: { category: true, venue: true },
    });
    return sendSuccess(res, 'Event package updated', updated);
  })
);

// Event Enquiries (also mirrored into CustomEnquiry so the centralized inbox shows everything!)
router.post(
  '/enquiries',
  asyncHandler(async (req, res) => {
    const code = `EVT-${Date.now().toString(36).toUpperCase()}`;
    const eventEnq = await prisma.$transaction(async (tx) => {
      const created = await tx.eventEnquiry.create({
        data: {
          enquiryCode: code,
          categoryId: req.body.categoryId || null,
          customerName: req.body.customerName,
          customerEmail: req.body.customerEmail,
          customerPhone: req.body.customerPhone,
          eventType: req.body.eventType,
          eventDate: req.body.eventDate ? new Date(req.body.eventDate) : null,
          location: req.body.location,
          expectedGuests: Number(req.body.expectedGuests || 50),
          budgetRange: req.body.budgetRange || null,
          requiredServices: req.body.requiredServices || [],
          requirements: req.body.requirements || null,
        },
      });

      // Mirror into centralized CustomEnquiry inbox
      await tx.customEnquiry.create({
        data: {
          enquiryCode: code,
          serviceCategory: 'EVENTS',
          customerName: req.body.customerName,
          customerEmail: req.body.customerEmail,
          customerPhone: req.body.customerPhone,
          destination: req.body.location,
          travelDate: req.body.eventDate ? new Date(req.body.eventDate) : null,
          guestsCount: Number(req.body.expectedGuests || 50),
          budgetRange: req.body.budgetRange || null,
          selectedModules: req.body.requiredServices || [req.body.eventType],
          requirements: `${req.body.eventType} at ${req.body.location}. ${req.body.requirements || ''}`.trim(),
          status: 'NEW',
        },
      });

      return created;
    });

    return sendSuccess(res, 'Event enquiry submitted successfully', eventEnq, 201);
  })
);

router.get(
  '/enquiries',
  authenticate,
  requireRoles('ADMIN', 'OPERATIONS'),
  asyncHandler(async (_req, res) => {
    const list = await prisma.eventEnquiry.findMany({
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });
    return sendSuccess(res, 'Event enquiries retrieved', list);
  })
);

export default router;
