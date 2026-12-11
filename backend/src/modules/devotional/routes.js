import { Router } from 'express';
import { prisma } from '../../config/prisma.js';
import { authenticate, requireRoles } from '../../middleware/auth.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { NotFoundError } from '../../utils/errors.js';

const router = Router();

// Temple Destinations
router.get(
  '/temples',
  asyncHandler(async (req, res) => {
    const temples = await prisma.templeDestination.findMany({
      where: req.query.includeAll === 'true' ? {} : { isPublished: true },
      include: { _count: { select: { packages: true } } },
      orderBy: [{ isFeatured: 'desc' }, { name: 'asc' }],
    });
    return sendSuccess(res, 'Temple destinations retrieved', temples);
  })
);

router.post(
  '/temples',
  authenticate,
  requireRoles('ADMIN', 'CONTENT_MANAGER'),
  asyncHandler(async (req, res) => {
    const slug =
      req.body.slug ||
      req.body.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
    const created = await prisma.templeDestination.create({
      data: { ...req.body, slug },
    });
    return sendSuccess(res, 'Temple destination created', created, 201);
  })
);

router.patch(
  '/temples/:id',
  authenticate,
  requireRoles('ADMIN', 'CONTENT_MANAGER'),
  asyncHandler(async (req, res) => {
    const updated = await prisma.templeDestination.update({
      where: { id: req.params.id },
      data: req.body,
    });
    return sendSuccess(res, 'Temple destination updated', updated);
  })
);

// Devotional Packages
router.get(
  '/packages',
  asyncHandler(async (req, res) => {
    const { templeId, packageType, includeAll } = req.query;
    const packages = await prisma.devotionalPackage.findMany({
      where: {
        ...(includeAll === 'true' ? {} : { isPublished: true }),
        ...(templeId ? { templeId: String(templeId) } : {}),
        ...(packageType ? { packageType: String(packageType) } : {}),
      },
      include: { temple: true },
      orderBy: [{ isFeatured: 'desc' }, { startingPrice: 'asc' }],
    });
    return sendSuccess(res, 'Devotional packages retrieved', packages);
  })
);

router.get(
  '/packages/:slug',
  asyncHandler(async (req, res) => {
    const pkg = await prisma.devotionalPackage.findUnique({
      where: { slug: req.params.slug },
      include: { temple: true },
    });
    if (!pkg) throw new NotFoundError('Devotional package not found');
    return sendSuccess(res, 'Devotional package retrieved', pkg);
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
    const created = await prisma.devotionalPackage.create({
      data: { ...req.body, slug },
      include: { temple: true },
    });
    return sendSuccess(res, 'Devotional package created', created, 201);
  })
);

router.patch(
  '/packages/:id',
  authenticate,
  requireRoles('ADMIN', 'CONTENT_MANAGER'),
  asyncHandler(async (req, res) => {
    const updated = await prisma.devotionalPackage.update({
      where: { id: req.params.id },
      data: req.body,
    });
    return sendSuccess(res, 'Devotional package updated', updated);
  })
);

export default router;
