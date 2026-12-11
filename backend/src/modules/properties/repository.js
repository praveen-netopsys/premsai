import { prisma } from '../../config/prisma.js';

export const propertiesRepository = {
  async findAll({
    search,
    destinationId,
    destinationSlug,
    category,
    minPrice,
    maxPrice,
    minRating,
    guests,
    amenity,
    mealPlan,
    featured,
    status,
    partnerId,
    includeAllStatuses = false,
    sort = 'featured',
    skip,
    limit,
  }) {
    const where = {
      ...(includeAllStatuses ? (status ? { status } : {}) : { status: 'PUBLISHED' }),
      ...(partnerId ? { partnerId } : {}),
      ...(destinationId ? { destinationId } : {}),
      ...(destinationSlug ? { destination: { slug: destinationSlug } } : {}),
      ...(category ? { category } : {}),
      ...(featured !== undefined ? { isFeatured: featured } : {}),
      ...(minPrice || maxPrice
        ? {
            basePrice: {
              ...(minPrice ? { gte: Number(minPrice) } : {}),
              ...(maxPrice ? { lte: Number(maxPrice) } : {}),
            },
          }
        : {}),
      ...(minRating ? { ratingAvg: { gte: Number(minRating) } } : {}),
      ...(guests
        ? {
            roomTypes: {
              some: {
                isActive: true,
                maxAdults: { gte: Number(guests) },
              },
            },
          }
        : {}),
      ...(amenity
        ? {
            amenities: {
              some: {
                amenity: {
                  name: { contains: amenity, mode: 'insensitive' },
                },
              },
            },
          }
        : {}),
      ...(mealPlan
        ? {
            mealPlans: {
              some: {
                code: mealPlan,
              },
            },
          }
        : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { shortDescription: { contains: search, mode: 'insensitive' } },
              { destination: { name: { contains: search, mode: 'insensitive' } } },
            ],
          }
        : {}),
    };

    const orderBy =
      sort === 'price_asc'
        ? [{ basePrice: 'asc' }]
        : sort === 'price_desc'
          ? [{ basePrice: 'desc' }]
          : sort === 'rating'
            ? [{ ratingAvg: 'desc' }]
            : [{ isFeatured: 'desc' }, { ratingAvg: 'desc' }];

    const [items, total] = await Promise.all([
      prisma.property.findMany({
        where,
        include: {
          destination: { include: { state: true } },
          partner: { select: { id: true, businessName: true } },
          images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 3 },
          amenities: { include: { amenity: true }, take: 6 },
          roomTypes: {
            where: { isActive: true },
            select: { id: true, name: true, basePrice: true, maxAdults: true, totalRooms: true },
          },
          mealPlans: true,
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.property.count({ where }),
    ]);

    return { items, total };
  },

  findBySlug(slug) {
    return prisma.property.findUnique({
      where: { slug },
      include: {
        destination: { include: { state: true, district: true } },
        partner: { select: { id: true, businessName: true, status: true } },
        images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
        amenities: { include: { amenity: true } },
        roomTypes: {
          where: { isActive: true },
          include: { ratePlans: { where: { isActive: true } } },
          orderBy: { basePrice: 'asc' },
        },
        mealPlans: true,
        reviews: {
          where: { status: 'APPROVED' },
          include: { user: { select: { id: true, fullName: true, avatarUrl: true } } },
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
      },
    });
  },

  findById(id) {
    return prisma.property.findUnique({
      where: { id },
      include: {
        images: true,
        amenities: { include: { amenity: true } },
        roomTypes: true,
        mealPlans: true,
      },
    });
  },

  create({ images, amenityIds, ...data }) {
    return prisma.property.create({
      data: {
        ...data,
        ...(images?.length
          ? {
              images: {
                create: images.map((img, idx) => ({
                  imageUrl: img.imageUrl,
                  caption: img.caption || null,
                  isPrimary: img.isPrimary ?? idx === 0,
                  sortOrder: idx,
                })),
              },
            }
          : {}),
        ...(amenityIds?.length
          ? {
              amenities: {
                create: amenityIds.map((amenityId) => ({ amenityId })),
              },
            }
          : {}),
      },
      include: {
        destination: true,
        images: true,
        amenities: { include: { amenity: true } },
      },
    });
  },

  async update(id, { images, amenityIds, ...data }) {
    return prisma.$transaction(async (tx) => {
      if (amenityIds) {
        await tx.propertyAmenity.deleteMany({ where: { propertyId: id } });
      }
      if (images) {
        await tx.propertyImage.deleteMany({ where: { propertyId: id } });
      }
      return tx.property.update({
        where: { id },
        data: {
          ...data,
          ...(amenityIds
            ? { amenities: { create: amenityIds.map((amenityId) => ({ amenityId })) } }
            : {}),
          ...(images
            ? {
                images: {
                  create: images.map((img, idx) => ({
                    imageUrl: img.imageUrl,
                    caption: img.caption || null,
                    isPrimary: img.isPrimary ?? idx === 0,
                    sortOrder: idx,
                  })),
                },
              }
            : {}),
        },
        include: {
          destination: true,
          images: true,
          amenities: { include: { amenity: true } },
        },
      });
    });
  },

  createRoomType(propertyId, data) {
    return prisma.roomType.create({
      data: { ...data, propertyId },
    });
  },

  updateRoomType(roomTypeId, data) {
    return prisma.roomType.update({
      where: { id: roomTypeId },
      data,
    });
  },

  findRoomTypeById(roomTypeId) {
    return prisma.roomType.findUnique({
      where: { id: roomTypeId },
      include: { property: true },
    });
  },

  listAmenities() {
    return prisma.amenity.findMany({ orderBy: { name: 'asc' } });
  },
};
