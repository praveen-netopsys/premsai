import { Router } from 'express';
import { authenticate, requireRoles } from '../../middleware/auth.js';
import { transportController } from './controller.js';

const router = Router();

router.get('/', transportController.list);
router.get('/:slug', transportController.getBySlug);

router.post('/', authenticate, requireRoles('ADMIN', 'OPERATIONS'), transportController.create);
router.patch('/:id', authenticate, requireRoles('ADMIN', 'OPERATIONS'), transportController.update);
router.post('/:id/vehicles', authenticate, requireRoles('ADMIN', 'OPERATIONS', 'PARTNER'), transportController.addVehicle);

export default router;
