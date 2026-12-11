import { Router } from 'express';
import { prisma } from '../../config/prisma.js';
import { authenticate, requireRoles } from '../../middleware/auth.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { NotFoundError } from '../../utils/errors.js';

const router = Router();

// Public: List service categories
router.get(
  '/categories',
  asyncHandler(async (req, res) => {
    const includeAll = req.query.includeAll === 'true';
    const categories = await prisma.serviceCategory.findMany({
      where: includeAll ? {} : { isPublished: true },
      include: {
        _count: { select: { services: true } },
      },
      orderBy: { displayOrder: 'asc' },
    });
    return sendSuccess(res, 'Service categories retrieved', categories);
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
    const created = await prisma.serviceCategory.create({
      data: { ...req.body, slug },
    });
    return sendSuccess(res, 'Service category created', created, 201);
  })
);

router.patch(
  '/categories/:id',
  authenticate,
  requireRoles('ADMIN', 'CONTENT_MANAGER'),
  asyncHandler(async (req, res) => {
    const updated = await prisma.serviceCategory.update({
      where: { id: req.params.id },
      data: req.body,
    });
    return sendSuccess(res, 'Service category updated', updated);
  })
);

// Public: List services (filterable by categorySlug, featured, search)
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const { categorySlug, featured, search, includeAll } = req.query;
    const services = await prisma.service.findMany({
      where: {
        ...(includeAll === 'true' ? {} : { isPublished: true }),
        ...(featured === 'true' ? { isFeatured: true } : {}),
        ...(categorySlug ? { category: { slug: String(categorySlug) } } : {}),
        ...(search
          ? {
              OR: [
                { title: { contains: String(search), mode: 'insensitive' } },
                { shortDesc: { contains: String(search), mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: {
        category: true,
        offerings: true,
        images: { orderBy: { sortOrder: 'asc' } },
      },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    });
    return sendSuccess(res, 'Services retrieved', services);
  })
);

router.get(
  '/:slug',
  asyncHandler(async (req, res) => {
    const service = await prisma.service.findUnique({
      where: { slug: req.params.slug },
      include: {
        category: true,
        offerings: true,
        images: { orderBy: { sortOrder: 'asc' } },
      },
    });
    if (!service) throw new NotFoundError('Service not found');
    return sendSuccess(res, 'Service retrieved', service);
  })
);

router.post(
  '/',
  authenticate,
  requireRoles('ADMIN', 'CONTENT_MANAGER'),
  asyncHandler(async (req, res) => {
    const { offerings, ...data } = req.body;
    const slug =
      data.slug ||
      `${data.title.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
    const created = await prisma.service.create({
      data: {
        ...data,
        slug,
        ...(offerings?.length ? { offerings: { create: offerings } } : {}),
      },
      include: { category: true, offerings: true },
    });
    return sendSuccess(res, 'Service created', created, 201);
  })
);

router.patch(
  '/:id',
  authenticate,
  requireRoles('ADMIN', 'CONTENT_MANAGER'),
  asyncHandler(async (req, res) => {
    const updated = await prisma.service.update({
      where: { id: req.params.id },
      data: req.body,
      include: { category: true, offerings: true },
    });
    return sendSuccess(res, 'Service updated', updated);
  })
);

export default router;
