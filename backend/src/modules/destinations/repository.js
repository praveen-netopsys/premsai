import { prisma } from '../../config/prisma.js';

export const destinationsRepository = {
  async findAll({ search, stateId, districtId, featured, includeUnpublished = false, skip, limit }) {
    const where = {
      ...(includeUnpublished ? {} : { isPublished: true }),
      ...(stateId ? { stateId } : {}),
      ...(districtId ? { districtId } : {}),
      ...(featured !== undefined ? { isFeatured: featured } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { tagline: { contains: search, mode: 'insensitive' } },
              { state: { name: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.destination.findMany({
        where,
        include: {
          state: true,
          district: true,
          _count: { select: { properties: true, packages: true, experiences: true } },
        },
        orderBy: [{ isFeatured: 'desc' }, { name: 'asc' }],
        skip,
        take: limit,
      }),
      prisma.destination.count({ where }),
    ]);

    return { items, total };
  },

  findBySlug(slug) {
    return prisma.destination.findUnique({
      where: { slug },
      include: {
        state: true,
        district: true,
        images: { orderBy: { sortOrder: 'asc' } },
        properties: {
          where: { status: 'PUBLISHED' },
          include: {
            images: { where: { isPrimary: true }, take: 1 },
            amenities: { include: { amenity: true }, take: 5 },
          },
          take: 12,
        },
        packages: {
          where: { isPublished: true },
          take: 8,
        },
        experiences: {
          where: { isPublished: true },
          take: 8,
        },
      },
    });
  },

  findById(id) {
    return prisma.destination.findUnique({
      where: { id },
      include: { state: true, district: true, images: true },
    });
  },

  create(data) {
    return prisma.destination.create({
      data,
      include: { state: true, district: true },
    });
  },

  update(id, data) {
    return prisma.destination.update({
      where: { id },
      data,
      include: { state: true, district: true },
    });
  },

  delete(id) {
    return prisma.destination.delete({ where: { id } });
  },

  listStates() {
    return prisma.state.findMany({
      include: { districts: { orderBy: { name: 'asc' } } },
      orderBy: { name: 'asc' },
    });
  },
};
