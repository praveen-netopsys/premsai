import { prisma } from '../../config/prisma.js';

export const packagesRepository = {
  async findAll({ search, destinationId, category, featured, includeUnpublished = false, skip, limit }) {
    const where = {
      ...(includeUnpublished ? {} : { isPublished: true }),
      ...(destinationId ? { destinationId } : {}),
      ...(category ? { category } : {}),
      ...(featured !== undefined ? { isFeatured: featured } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { destination: { name: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.package.findMany({
        where,
        include: {
          destination: { include: { state: true } },
          itineraries: { orderBy: { dayNumber: 'asc' } },
          components: true,
        },
        orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
        skip,
        take: limit,
      }),
      prisma.package.count({ where }),
    ]);

    return { items, total };
  },

  findBySlug(slug) {
    return prisma.package.findUnique({
      where: { slug },
      include: {
        destination: { include: { state: true } },
        itineraries: { orderBy: { dayNumber: 'asc' } },
        components: true,
      },
    });
  },

  findById(id) {
    return prisma.package.findUnique({
      where: { id },
      include: {
        destination: true,
        itineraries: { orderBy: { dayNumber: 'asc' } },
        components: true,
      },
    });
  },

  create({ itineraries, components, ...data }) {
    return prisma.package.create({
      data: {
        ...data,
        ...(itineraries?.length ? { itineraries: { create: itineraries } } : {}),
        ...(components?.length ? { components: { create: components } } : {}),
      },
      include: { destination: true, itineraries: true, components: true },
    });
  },

  update(id, { itineraries, components, ...data }) {
    return prisma.$transaction(async (tx) => {
      if (itineraries) {
        await tx.packageItinerary.deleteMany({ where: { packageId: id } });
      }
      if (components) {
        await tx.packageComponent.deleteMany({ where: { packageId: id } });
      }
      return tx.package.update({
        where: { id },
        data: {
          ...data,
          ...(itineraries ? { itineraries: { create: itineraries } } : {}),
          ...(components ? { components: { create: components } } : {}),
        },
        include: { destination: true, itineraries: true, components: true },
      });
    });
  },
};
