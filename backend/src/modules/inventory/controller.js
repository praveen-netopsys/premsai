import { sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { inventoryService } from './service.js';

export const inventoryController = {
  checkAvailability: asyncHandler(async (req, res) => {
    const result = await inventoryService.checkAvailability(req.query);
    return sendSuccess(res, 'Availability checked', result);
  }),

  createHold: asyncHandler(async (req, res) => {
    const hold = await inventoryService.createHold(req.body);
    return sendSuccess(res, 'Inventory hold created for 15 minutes', hold, 201);
  }),

  getCalendar: asyncHandler(async (req, res) => {
    const { propertyId, startDate, endDate } = req.query;
    const data = await inventoryService.getCalendar(propertyId, startDate, endDate, req.user);
    return sendSuccess(res, 'Inventory calendar retrieved', data);
  }),

  updateDaily: asyncHandler(async (req, res) => {
    const updated = await inventoryService.updateDailyInventory(req.body, req.user);
    return sendSuccess(res, 'Daily inventory updated', updated);
  }),
};
