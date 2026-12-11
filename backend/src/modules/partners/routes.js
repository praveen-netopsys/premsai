import { Router } from 'express';
import bcrypt from 'bcrypt';
import { prisma } from '../../config/prisma.js';
import { authenticate, requireRoles } from '../../middleware/auth.js';
import { parsePagination, sendPaginated, sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { ForbiddenError, NotFoundError } from '../../utils/errors.js';

const router = Router();

router.get(
  '/',
  authenticate,
  requireRoles('ADMIN', 'OPERATIONS', 'FINANCE', 'PARTNER'),
  asyncHandler(async (req, res) => {
    const pagination = parsePagination(req.query);
    const where = req.user.roleCode === 'PARTNER' ? { id: req.user.partnerId } : {};

    const [items, total] = await Promise.all([
      prisma.partner.findMany({
        where,
        include: {
          user: { select: { id: true, email: true, fullName: true, status: true } },
          documents: true,
          _count: { select: { properties: true, reservations: true, payables: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: pagination.skip,
        take: pagination.limit,
      }),
      prisma.partner.count({ where }),
    ]);
    return sendPaginated(res, 'Partners retrieved', items, { ...pagination, total });
  })
);

router.post(
  '/',
  authenticate,
  requireRoles('ADMIN'),
  asyncHandler(async (req, res) => {
    const { email, password, fullName, ...partnerData } = req.body;
    const partner = await prisma.$transaction(async (tx) => {
      let userId = null;
      if (email && password) {
        const partnerRole = await tx.role.findUnique({ where: { code: 'PARTNER' } });
        const passwordHash = await bcrypt.hash(password, 10);
        const user = await tx.user.create({
          data: {
            email: email.toLowerCase(),
            passwordHash,
            fullName: fullName || partnerData.contactName,
            phone: partnerData.contactPhone,
            roleId: partnerRole.id,
          },
        });
        userId = user.id;
      }

      return tx.partner.create({
        data: {
          ...partnerData,
          userId,
        },
        include: { user: { select: { id: true, email: true, fullName: true } } },
      });
    });

    return sendSuccess(res, 'Partner created successfully', partner, 201);
  })
);

router.patch(
  '/:id',
  authenticate,
  requireRoles('ADMIN', 'FINANCE', 'PARTNER'),
  asyncHandler(async (req, res) => {
    if (req.user.roleCode === 'PARTNER' && req.params.id !== req.user.partnerId) {
      throw new ForbiddenError('Cannot edit another partner profile');
    }
    const existing = await prisma.partner.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new NotFoundError('Partner not found');

    const data = req.user.roleCode === 'PARTNER'
      ? {
          contactName: req.body.contactName,
          contactPhone: req.body.contactPhone,
          bankAccountName: req.body.bankAccountName,
          bankAccountNumber: req.body.bankAccountNumber,
          bankIfsc: req.body.bankIfsc,
        }
      : req.body;

    const updated = await prisma.partner.update({
      where: { id: req.params.id },
      data,
    });
    return sendSuccess(res, 'Partner updated', updated);
  })
);

export default router;
