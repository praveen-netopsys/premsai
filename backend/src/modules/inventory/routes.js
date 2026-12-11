import { Router } from 'express';
import { authenticate, requireRoles } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { inventoryController } from './controller.js';
import { checkAvailabilitySchema, createHoldSchema, updateInventorySchema } from './validation.js';

const router = Router();

router.get('/check', validate(checkAvailabilitySchema, 'query'), inventoryController.checkAvailability);
router.post('/hold', validate(createHoldSchema), inventoryController.createHold);

router.get(
  '/calendar',
  authenticate,
  requireRoles('ADMIN', 'OPERATIONS', 'PARTNER'),
  inventoryController.getCalendar
);
router.put(
  '/daily',
  authenticate,
  requireRoles('ADMIN', 'OPERATIONS', 'PARTNER'),
  validate(updateInventorySchema),
  inventoryController.updateDaily
);

export default router;
