import { parsePagination, sendPaginated, sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { destinationsService } from './service.js';

export const destinationsController = {
  list: asyncHandler(async (req, res) => {
    const pagination = parsePagination(req.query);
    const { items, total } = await destinationsService.list(req.query, pagination);
    return sendPaginated(res, 'Destinations retrieved successfully', items, {
      ...pagination,
      total,
    });
  }),

  getBySlug: asyncHandler(async (req, res) => {
    const destination = await destinationsService.getBySlug(req.params.slug);
    return sendSuccess(res, 'Destination retrieved successfully', destination);
  }),

  listStates: asyncHandler(async (_req, res) => {
    const states = await destinationsService.listStates();
    return sendSuccess(res, 'States and districts retrieved', states);
  }),

  create: asyncHandler(async (req, res) => {
    const created = await destinationsService.create(req.body, req.user.id, req.ip);
    return sendSuccess(res, 'Destination created successfully', created, 201);
  }),

  update: asyncHandler(async (req, res) => {
    const updated = await destinationsService.update(req.params.id, req.body, req.user.id, req.ip);
    return sendSuccess(res, 'Destination updated successfully', updated);
  }),

  remove: asyncHandler(async (req, res) => {
    const result = await destinationsService.remove(req.params.id, req.user.id, req.ip);
    return sendSuccess(res, 'Destination deleted successfully', result);
  }),
};
