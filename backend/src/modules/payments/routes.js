import { Router } from 'express';
import { authenticate, requireRoles } from '../../middleware/auth.js';
import { paymentsController } from './controller.js';

const router = Router();

router.post('/', authenticate, paymentsController.submit);
router.post('/refunds', authenticate, paymentsController.requestRefund);

router.get('/', authenticate, requireRoles('ADMIN', 'FINANCE', 'OPERATIONS'), paymentsController.list);
router.post('/:id/verify', authenticate, requireRoles('ADMIN', 'FINANCE'), paymentsController.verify);
router.patch('/refunds/:id', authenticate, requireRoles('ADMIN', 'FINANCE'), paymentsController.processRefund);
router.get('/finance/overview', authenticate, requireRoles('ADMIN', 'FINANCE'), paymentsController.financeOverview);
router.post('/settlements', authenticate, requireRoles('ADMIN', 'FINANCE'), paymentsController.createSettlement);

export default router;
