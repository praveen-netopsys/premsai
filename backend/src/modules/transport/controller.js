import { prisma } from '../../config/prisma.js';
import { parsePagination, sendPaginated, sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { NotFoundError } from '../../utils/errors.js';

export const transportRepository = {
  async findAll({ search, category, destinationId, includeAll, skip, limit }) {
    const where = {
      ...(includeAll === 'true' ? {} : { isPublished: true }),
      ...(category ? { category } : {}),
      ...(destinationId ? { destinationId } : {}),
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
      prisma.transport.findMany({
        where,
        include: {
          destination: true,
          vehicles: { include: { partner: { select: { id: true, businessName: true } } } },
        },
        orderBy: { basePrice: 'asc' },
        skip,
        take: limit,
      }),
      prisma.transport.count({ where }),
    ]);
    return { items, total };
  },

  findBySlug(slug) {
    return prisma.transport.findUnique({
      where: { slug },
      include: { destination: true, vehicles: true },
    });
  },

  create(data) {
    return prisma.transport.create({ data, include: { destination: true, vehicles: true } });
  },

  update(id, data) {
    return prisma.transport.update({ where: { id }, data, include: { destination: true, vehicles: true } });
  },

  addVehicle(transportId, data) {
    return prisma.vehicle.create({ data: { ...data, transportId } });
  },
};

export const transportController = {
  list: asyncHandler(async (req, res) => {
    const pagination = parsePagination(req.query);
    const { items, total } = await transportRepository.findAll({ ...req.query, ...pagination });
    return sendPaginated(res, 'Transport options retrieved', items, { ...pagination, total });
  }),

  getBySlug: asyncHandler(async (req, res) => {
    const item = await transportRepository.findBySlug(req.params.slug);
    if (!item) throw new NotFoundError('Transport option not found');
    return sendSuccess(res, 'Transport option retrieved', item);
  }),

  create: asyncHandler(async (req, res) => {
    const slug = req.body.slug || `${req.body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
    const created = await transportRepository.create({ ...req.body, slug });
    return sendSuccess(res, 'Transport created', created, 201);
  }),

  update: asyncHandler(async (req, res) => {
    const updated = await transportRepository.update(req.params.id, req.body);
    return sendSuccess(res, 'Transport updated', updated);
  }),

  addVehicle: asyncHandler(async (req, res) => {
    const vehicle = await transportRepository.addVehicle(req.params.id, req.body);
    return sendSuccess(res, 'Vehicle added', vehicle, 201);
  }),
};
