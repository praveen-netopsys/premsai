import { Router } from 'express';
import { authenticate, requireRoles } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { packagesController } from './controller.js';
import { createPackageSchema, packageQuoteSchema, updatePackageSchema } from './validation.js';

const router = Router();

router.get('/', packagesController.list);
router.get('/:slug', packagesController.getBySlug);
router.post('/quote-preview', validate(packageQuoteSchema), packagesController.previewQuote);

router.post(
  '/',
  authenticate,
  requireRoles('ADMIN', 'CONTENT_MANAGER'),
  validate(createPackageSchema),
  packagesController.create
);
router.patch(
  '/:id',
  authenticate,
  requireRoles('ADMIN', 'CONTENT_MANAGER'),
  validate(updatePackageSchema),
  packagesController.update
);

export default router;
