import { parsePagination, sendPaginated, sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { bookingsService } from './service.js';

export const bookingsController = {
  createQuotation: asyncHandler(async (req, res) => {
    const quotation = await bookingsService.createQuotation(req.body, req.user?.id);
    return sendSuccess(res, 'Quotation created successfully', quotation, 201);
  }),

  createBooking: asyncHandler(async (req, res) => {
    const booking = await bookingsService.createBooking(req.body, req.user, req.ip);
    return sendSuccess(res, 'Booking created successfully', booking, 201);
  }),

  list: asyncHandler(async (req, res) => {
    const pagination = parsePagination(req.query);
    const { items, total } = await bookingsService.list(req.query, pagination, req.user);
    return sendPaginated(res, 'Bookings retrieved successfully', items, { ...pagination, total });
  }),

  myTrips: asyncHandler(async (req, res) => {
    const pagination = parsePagination(req.query);
    const { items, total } = await bookingsService.listMyTrips(req.user.id, pagination);
    return sendPaginated(res, 'Your trips retrieved successfully', items, { ...pagination, total });
  }),

  getById: asyncHandler(async (req, res) => {
    const booking = await bookingsService.getById(req.params.id, req.user);
    return sendSuccess(res, 'Booking retrieved successfully', booking);
  }),

  updateStatus: asyncHandler(async (req, res) => {
    const updated = await bookingsService.updateStatus(req.params.id, req.body, req.user, req.ip);
    return sendSuccess(res, 'Booking status updated', updated);
  }),

  assignStaff: asyncHandler(async (req, res) => {
    const updated = await bookingsService.assignStaff(req.params.id, req.body, req.user);
    return sendSuccess(res, 'Booking assignment updated', updated);
  }),
};
