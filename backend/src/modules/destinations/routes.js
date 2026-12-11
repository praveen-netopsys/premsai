import { Router } from 'express';
import { authenticate, requireRoles } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { destinationsController } from './controller.js';
import { createDestinationSchema, updateDestinationSchema } from './validation.js';

const router = Router();

router.get('/states', destinationsController.listStates);
router.get('/', destinationsController.list);
router.get('/:slug', destinationsController.getBySlug);

router.post(
  '/',
  authenticate,
  requireRoles('ADMIN', 'CONTENT_MANAGER'),
  validate(createDestinationSchema),
  destinationsController.create
);
router.patch(
  '/:id',
  authenticate,
  requireRoles('ADMIN', 'CONTENT_MANAGER'),
  validate(updateDestinationSchema),
  destinationsController.update
);
router.delete(
  '/:id',
  authenticate,
  requireRoles('ADMIN'),
  destinationsController.remove
);

export default router;
