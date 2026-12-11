import { NotFoundError } from '../../utils/errors.js';
import { packagesRepository } from './repository.js';

function slugify(text) {
  return `${text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')}-${Math.random().toString(36).slice(2, 6)}`;
}

const TIER_MULTIPLIER = {
  STANDARD: 1,
  DELUXE: 1.25,
  LUXURY: 1.65,
};

export const packagesService = {
  list(query, pagination) {
    const featured = query.featured === 'true' ? true : query.featured === 'false' ? false : undefined;
    return packagesRepository.findAll({
      search: query.search,
      destinationId: query.destinationId,
      category: query.category,
      featured,
      includeUnpublished: query.includeUnpublished === 'true',
      skip: pagination.skip,
      limit: pagination.limit,
    });
  },

  async getBySlug(slug) {
    const pkg = await packagesRepository.findBySlug(slug);
    if (!pkg) throw new NotFoundError('Holiday package not found');
    return pkg;
  },

  create(payload) {
    const slug = payload.slug || slugify(payload.name);
    return packagesRepository.create({ ...payload, slug });
  },

  async update(id, payload) {
    const existing = await packagesRepository.findById(id);
    if (!existing) throw new NotFoundError('Holiday package not found');
    return packagesRepository.update(id, payload);
  },

  async previewQuotation({ packageId, travellers, startDate, accommodationTier, selectedComponentIds = [] }) {
    const pkg = await packagesRepository.findById(packageId);
    if (!pkg) throw new NotFoundError('Holiday package not found');

    const multiplier = TIER_MULTIPLIER[accommodationTier] || 1;
    const basePerPerson = Number(pkg.startingPrice) * multiplier;
    const baseSubtotal = Math.round(basePerPerson * travellers);

    const addons = pkg.components.filter((c) => selectedComponentIds.includes(c.id));
    const addonsTotal = addons.reduce((sum, c) => sum + Number(c.unitPrice) * travellers, 0);

    const subtotal = baseSubtotal + addonsTotal;
    const taxAmount = Math.round(subtotal * 0.05); // 5% GST on tour packages
    const totalAmount = subtotal + taxAmount;

    return {
      packageId: pkg.id,
      packageName: pkg.name,
      destination: pkg.destination.name,
      startDate,
      travellers,
      accommodationTier,
      duration: `${pkg.durationDays} Days / ${pkg.durationNights} Nights`,
      basePerPerson,
      baseSubtotal,
      addons: addons.map((a) => ({ id: a.id, title: a.title, amount: Number(a.unitPrice) * travellers })),
      addonsTotal,
      subtotal,
      taxRatePercent: 5,
      taxAmount,
      totalAmount,
      currency: pkg.currency,
    };
  },
};
