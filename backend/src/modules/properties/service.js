import { ForbiddenError, NotFoundError } from '../../utils/errors.js';
import { recordAudit } from '../../utils/audit.js';
import { propertiesRepository } from './repository.js';

function slugify(text) {
  return `${text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')}-${Math.random().toString(36).slice(2, 6)}`;
}

export const propertiesService = {
  list(query, pagination, user) {
    const isPartner = user?.roleCode === 'PARTNER';
    const isAdmin = user && ['SUPER_ADMIN', 'ADMIN', 'OPERATIONS', 'CONTENT_MANAGER'].includes(user.roleCode);
    const featured = query.featured === 'true' ? true : query.featured === 'false' ? false : undefined;

    return propertiesRepository.findAll({
      search: query.search,
      destinationId: query.destinationId,
      destinationSlug: query.destinationSlug,
      category: query.category,
      minPrice: query.minPrice,
      maxPrice: query.maxPrice,
      minRating: query.minRating,
      guests: query.guests,
      amenity: query.amenity,
      mealPlan: query.mealPlan,
      featured,
      status: query.status,
      partnerId: isPartner ? user.partnerId : query.partnerId,
      includeAllStatuses: Boolean((isAdmin || isPartner) && query.admin === 'true'),
      sort: query.sort,
      skip: pagination.skip,
      limit: pagination.limit,
    });
  },

  async getBySlug(slug) {
    const property = await propertiesRepository.findBySlug(slug);
    if (!property) {
      throw new NotFoundError('Property not found');
    }
    return property;
  },

  async create(payload, user, ipAddress) {
    const isPartner = user.roleCode === 'PARTNER';
    const slug = payload.slug || slugify(payload.name);

    const data = {
      ...payload,
      slug,
      ownershipType: isPartner ? 'PARTNER_OWNED' : payload.ownershipType || 'SEAESTA_OWNED',
      partnerId: isPartner ? user.partnerId : payload.partnerId || null,
      status: isPartner ? 'PENDING_APPROVAL' : 'PUBLISHED',
    };

    const created = await propertiesRepository.create(data);
    await recordAudit({
      userId: user.id,
      action: 'CREATE_PROPERTY',
      module: 'properties',
      entityId: created.id,
      newValue: { name: created.name, ownershipType: created.ownershipType },
      ipAddress,
    });
    return created;
  },

  async update(id, payload, user, ipAddress) {
    const existing = await propertiesRepository.findById(id);
    if (!existing) throw new NotFoundError('Property not found');

    if (user.roleCode === 'PARTNER' && existing.partnerId !== user.partnerId) {
      throw new ForbiddenError('Partners can only manage their own properties');
    }

    const updated = await propertiesRepository.update(id, payload);
    await recordAudit({
      userId: user.id,
      action: 'UPDATE_PROPERTY',
      module: 'properties',
      entityId: id,
      oldValue: { name: existing.name, status: existing.status },
      newValue: payload,
      ipAddress,
    });
    return updated;
  },

  async createRoomType(propertyId, payload, user) {
    const property = await propertiesRepository.findById(propertyId);
    if (!property) throw new NotFoundError('Property not found');

    if (user.roleCode === 'PARTNER' && property.partnerId !== user.partnerId) {
      throw new ForbiddenError('Partners can only add rooms to their own properties');
    }

    return propertiesRepository.createRoomType(propertyId, payload);
  },

  async updateRoomType(roomTypeId, payload, user) {
    const room = await propertiesRepository.findRoomTypeById(roomTypeId);
    if (!room) throw new NotFoundError('Room type not found');

    if (user.roleCode === 'PARTNER' && room.property.partnerId !== user.partnerId) {
      throw new ForbiddenError('Partners can only edit rooms in their own properties');
    }

    return propertiesRepository.updateRoomType(roomTypeId, payload);
  },

  listAmenities() {
    return propertiesRepository.listAmenities();
  },
};
