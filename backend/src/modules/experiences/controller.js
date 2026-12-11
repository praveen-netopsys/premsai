import { prisma } from '../../config/prisma.js';
import { parsePagination, sendPaginated, sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { NotFoundError } from '../../utils/errors.js';

export const experiencesRepository = {
  async findAll({ search, category, destinationId, featured, includeAll, skip, limit }) {
    const where = {
      ...(includeAll === 'true' ? {} : { isPublished: true }),
      ...(category ? { category } : {}),
      ...(destinationId ? { destinationId } : {}),
      ...(featured === 'true' ? { isFeatured: true } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.experience.findMany({
        where,
        include: {
          destination: { include: { state: true } },
          partner: { select: { id: true, businessName: true } },
        },
        orderBy: [{ isFeatured: 'desc' }, { pricePerGuest: 'asc' }],
        skip,
        take: limit,
      }),
      prisma.experience.count({ where }),
    ]);

    return { items, total };
  },

  findBySlug(slug) {
    return prisma.experience.findUnique({
      where: { slug },
      include: { destination: { include: { state: true } }, partner: true },
    });
  },

  create(data) {
    return prisma.experience.create({ data, include: { destination: true } });
  },

  update(id, data) {
    return prisma.experience.update({ where: { id }, data, include: { destination: true } });
  },
};

export const experiencesController = {
  list: asyncHandler(async (req, res) => {
    const pagination = parsePagination(req.query);
    const { items, total } = await experiencesRepository.findAll({ ...req.query, ...pagination });
    return sendPaginated(res, 'Experiences retrieved', items, { ...pagination, total });
  }),

  getBySlug: asyncHandler(async (req, res) => {
    const item = await experiencesRepository.findBySlug(req.params.slug);
    if (!item) throw new NotFoundError('Experience not found');
    return sendSuccess(res, 'Experience retrieved', item);
  }),

  create: asyncHandler(async (req, res) => {
    const slug = req.body.slug || `${req.body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
    const created = await experiencesRepository.create({ ...req.body, slug });
    return sendSuccess(res, 'Experience created', created, 201);
  }),

  update: asyncHandler(async (req, res) => {
    const updated = await experiencesRepository.update(req.params.id, req.body);
    return sendSuccess(res, 'Experience updated', updated);
  }),
};
