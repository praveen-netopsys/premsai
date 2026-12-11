import { parsePagination, sendPaginated, sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { paymentsService } from './service.js';

export const paymentsController = {
  list: asyncHandler(async (req, res) => {
    const pagination = parsePagination(req.query);
    const { items, total } = await paymentsService.list({ ...req.query, ...pagination });
    return sendPaginated(res, 'Payments retrieved', items, { ...pagination, total });
  }),

  submit: asyncHandler(async (req, res) => {
    const payment = await paymentsService.submitPayment(req.body, req.user);
    return sendSuccess(res, 'Payment submitted', payment, 201);
  }),

  verify: asyncHandler(async (req, res) => {
    const payment = await paymentsService.verifyPayment(req.params.id, req.body, req.user, req.ip);
    return sendSuccess(res, 'Payment verification recorded', payment);
  }),

  requestRefund: asyncHandler(async (req, res) => {
    const refund = await paymentsService.requestRefund(req.body, req.user);
    return sendSuccess(res, 'Refund requested', refund, 201);
  }),

  processRefund: asyncHandler(async (req, res) => {
    const refund = await paymentsService.processRefund(req.params.id, req.body, req.user);
    return sendSuccess(res, 'Refund updated', refund);
  }),

  financeOverview: asyncHandler(async (_req, res) => {
    const overview = await paymentsService.getFinanceOverview();
    return sendSuccess(res, 'Finance overview retrieved', overview);
  }),

  createSettlement: asyncHandler(async (req, res) => {
    const settlement = await paymentsService.createSettlement(req.body, req.user);
    return sendSuccess(res, 'Partner settlement created', settlement, 201);
  }),
};
