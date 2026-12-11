import { parsePagination, sendPaginated, sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { propertiesService } from './service.js';

export const propertiesController = {
  list: asyncHandler(async (req, res) => {
    const pagination = parsePagination(req.query);
    const { items, total } = await propertiesService.list(req.query, pagination, req.user);
    return sendPaginated(res, 'Properties retrieved successfully', items, {
      ...pagination,
      total,
    });
  }),

  getBySlug: asyncHandler(async (req, res) => {
    const property = await propertiesService.getBySlug(req.params.slug);
    return sendSuccess(res, 'Property retrieved successfully', property);
  }),

  listAmenities: asyncHandler(async (_req, res) => {
    const amenities = await propertiesService.listAmenities();
    return sendSuccess(res, 'Amenities retrieved', amenities);
  }),

  create: asyncHandler(async (req, res) => {
    const created = await propertiesService.create(req.body, req.user, req.ip);
    return sendSuccess(res, 'Property created successfully', created, 201);
  }),

  update: asyncHandler(async (req, res) => {
    const updated = await propertiesService.update(req.params.id, req.body, req.user, req.ip);
    return sendSuccess(res, 'Property updated successfully', updated);
  }),

  createRoomType: asyncHandler(async (req, res) => {
    const room = await propertiesService.createRoomType(req.params.id, req.body, req.user);
    return sendSuccess(res, 'Room category created', room, 201);
  }),

  updateRoomType: asyncHandler(async (req, res) => {
    const room = await propertiesService.updateRoomType(req.params.roomTypeId, req.body, req.user);
    return sendSuccess(res, 'Room category updated', room);
  }),
};
