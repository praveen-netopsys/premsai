import { parsePagination, sendPaginated, sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { packagesService } from './service.js';

export const packagesController = {
  list: asyncHandler(async (req, res) => {
    const pagination = parsePagination(req.query);
    const { items, total } = await packagesService.list(req.query, pagination);
    return sendPaginated(res, 'Packages retrieved successfully', items, { ...pagination, total });
  }),

  getBySlug: asyncHandler(async (req, res) => {
    const pkg = await packagesService.getBySlug(req.params.slug);
    return sendSuccess(res, 'Package retrieved successfully', pkg);
  }),

  create: asyncHandler(async (req, res) => {
    const created = await packagesService.create(req.body);
    return sendSuccess(res, 'Package created successfully', created, 201);
  }),

  update: asyncHandler(async (req, res) => {
    const updated = await packagesService.update(req.params.id, req.body);
    return sendSuccess(res, 'Package updated successfully', updated);
  }),

  previewQuote: asyncHandler(async (req, res) => {
    const quote = await packagesService.previewQuotation(req.body);
    return sendSuccess(res, 'Package quotation preview generated', quote);
  }),
};
