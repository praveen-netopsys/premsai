import { Router } from 'express';
import { authenticate, optionalAuth, requireRoles } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { propertiesController } from './controller.js';
import {
  createPropertySchema,
  createRoomTypeSchema,
  updatePropertySchema,
  updateRoomTypeSchema,
} from './validation.js';

const router = Router();

router.get('/amenities', propertiesController.listAmenities);
router.get('/', optionalAuth, propertiesController.list);
router.get('/:slug', propertiesController.getBySlug);

router.post(
  '/',
  authenticate,
  requireRoles('ADMIN', 'OPERATIONS', 'PARTNER'),
  validate(createPropertySchema),
  propertiesController.create
);
router.patch(
  '/:id',
  authenticate,
  requireRoles('ADMIN', 'OPERATIONS', 'PARTNER'),
  validate(updatePropertySchema),
  propertiesController.update
);
router.post(
  '/:id/rooms',
  authenticate,
  requireRoles('ADMIN', 'OPERATIONS', 'PARTNER'),
  validate(createRoomTypeSchema),
  propertiesController.createRoomType
);
router.patch(
  '/rooms/:roomTypeId',
  authenticate,
  requireRoles('ADMIN', 'OPERATIONS', 'PARTNER'),
  validate(updateRoomTypeSchema),
  propertiesController.updateRoomType
);

export default router;
