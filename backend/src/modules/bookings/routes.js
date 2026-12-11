import { Router } from 'express';
import { authenticate, optionalAuth, requireRoles } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { bookingsController } from './controller.js';
import {
  assignStaffSchema,
  createBookingSchema,
  createQuotationSchema,
  updateBookingStatusSchema,
} from './validation.js';

const router = Router();

router.post('/quotations', optionalAuth, validate(createQuotationSchema), bookingsController.createQuotation);
router.post('/', authenticate, validate(createBookingSchema), bookingsController.createBooking);
router.get('/my-trips', authenticate, bookingsController.myTrips);

router.get(
  '/',
  authenticate,
  requireRoles('ADMIN', 'OPERATIONS', 'FINANCE', 'PARTNER'),
  bookingsController.list
);
router.get('/:id', authenticate, bookingsController.getById);
router.patch(
  '/:id/status',
  authenticate,
  validate(updateBookingStatusSchema),
  bookingsController.updateStatus
);
router.patch(
  '/:id/assign',
  authenticate,
  requireRoles('ADMIN', 'OPERATIONS'),
  validate(assignStaffSchema),
  bookingsController.assignStaff
);

export default router;
