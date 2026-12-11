import { Router } from 'express';
import { authenticate, requireRoles } from '../../middleware/auth.js';
import { experiencesController } from './controller.js';

const router = Router();

router.get('/', experiencesController.list);
router.get('/:slug', experiencesController.getBySlug);

router.post('/', authenticate, requireRoles('ADMIN', 'OPERATIONS', 'PARTNER'), experiencesController.create);
router.patch('/:id', authenticate, requireRoles('ADMIN', 'OPERATIONS', 'PARTNER'), experiencesController.update);

export default router;
