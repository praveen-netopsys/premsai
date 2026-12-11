import { NotFoundError } from '../../utils/errors.js';
import { recordAudit } from '../../utils/audit.js';
import { destinationsRepository } from './repository.js';

function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

export const destinationsService = {
  list(query, pagination) {
    const featured = query.featured === 'true' ? true : query.featured === 'false' ? false : undefined;
    return destinationsRepository.findAll({
      search: query.search,
      stateId: query.stateId,
      districtId: query.districtId,
      featured,
      includeUnpublished: query.includeUnpublished === 'true',
      skip: pagination.skip,
      limit: pagination.limit,
    });
  },

  async getBySlug(slug) {
    const destination = await destinationsRepository.findBySlug(slug);
    if (!destination) {
      throw new NotFoundError('Destination not found');
    }
    return destination;
  },

  async create(payload, userId, ipAddress) {
    const slug = payload.slug || slugify(payload.name);
    const created = await destinationsRepository.create({ ...payload, slug });
    await recordAudit({
      userId,
      action: 'CREATE_DESTINATION',
      module: 'destinations',
      entityId: created.id,
      newValue: { name: created.name, slug: created.slug },
      ipAddress,
    });
    return created;
  },

  async update(id, payload, userId, ipAddress) {
    const existing = await destinationsRepository.findById(id);
    if (!existing) throw new NotFoundError('Destination not found');
    const updated = await destinationsRepository.update(id, payload);
    await recordAudit({
      userId,
      action: 'UPDATE_DESTINATION',
      module: 'destinations',
      entityId: id,
      oldValue: { name: existing.name, isPublished: existing.isPublished },
      newValue: payload,
      ipAddress,
    });
    return updated;
  },

  async remove(id, userId, ipAddress) {
    const existing = await destinationsRepository.findById(id);
    if (!existing) throw new NotFoundError('Destination not found');
    await destinationsRepository.delete(id);
    await recordAudit({
      userId,
      action: 'DELETE_DESTINATION',
      module: 'destinations',
      entityId: id,
      oldValue: { name: existing.name },
      ipAddress,
    });
    return { deleted: true };
  },

  listStates() {
    return destinationsRepository.listStates();
  },
};
