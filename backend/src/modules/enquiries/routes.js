import { Router } from 'express';
import { prisma } from '../../config/prisma.js';
import { authenticate, optionalAuth, requireRoles } from '../../middleware/auth.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { NotFoundError } from '../../utils/errors.js';

const router = Router();

// Public / Customer: Submit a custom or service enquiry
router.post(
  '/',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const enquiryCode = `ENQ-${Date.now().toString(36).toUpperCase()}`;
    const created = await prisma.customEnquiry.create({
      data: {
        enquiryCode,
        userId: req.user?.id || null,
        serviceCategory: req.body.serviceCategory || 'MULTI_SERVICE',
        customerName: req.body.customerName,
        customerEmail: req.body.customerEmail,
        customerPhone: req.body.customerPhone,
        destination: req.body.destination || null,
        travelDate: req.body.travelDate ? new Date(req.body.travelDate) : null,
        guestsCount: Number(req.body.guestsCount || 2),
        budgetRange: req.body.budgetRange || null,
        selectedModules: req.body.selectedModules || [],
        requirements: req.body.requirements || 'Custom travel enquiry',
        status: 'NEW',
        history: {
          create: {
            toStatus: 'NEW',
            changedBy: req.user?.id || null,
            note: 'Enquiry submitted from website',
          },
        },
      },
    });
    return sendSuccess(res, 'Enquiry submitted! Our Seaesta concierge will reach out shortly.', created, 201);
  })
);

// Customer: Track own enquiries
router.get(
  '/my',
  authenticate,
  asyncHandler(async (req, res) => {
    const list = await prisma.customEnquiry.findMany({
      where: {
        OR: [
          { userId: req.user.id },
          { customerEmail: req.user.email },
        ],
      },
      include: { history: { orderBy: { createdAt: 'desc' } } },
      orderBy: { createdAt: 'desc' },
    });
    return sendSuccess(res, 'Your enquiries retrieved', list);
  })
);

// Admin: Centralized Enquiry Inbox
router.get(
  '/',
  authenticate,
  requireRoles('ADMIN', 'OPERATIONS', 'FINANCE'),
  asyncHandler(async (req, res) => {
    const { status, serviceCategory, search } = req.query;
    const list = await prisma.customEnquiry.findMany({
      where: {
        ...(status ? { status: String(status) } : {}),
        ...(serviceCategory ? { serviceCategory: String(serviceCategory) } : {}),
        ...(search
          ? {
              OR: [
                { enquiryCode: { contains: String(search), mode: 'insensitive' } },
                { customerName: { contains: String(search), mode: 'insensitive' } },
                { customerEmail: { contains: String(search), mode: 'insensitive' } },
                { destination: { contains: String(search), mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: { history: { orderBy: { createdAt: 'desc' } } },
      orderBy: { createdAt: 'desc' },
    });
    return sendSuccess(res, 'Enquiries retrieved', list);
  })
);

// Admin: Update enquiry status, quotation, assigned staff, notes
router.patch(
  '/:id',
  authenticate,
  requireRoles('ADMIN', 'OPERATIONS', 'FINANCE'),
  asyncHandler(async (req, res) => {
    const existing = await prisma.customEnquiry.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new NotFoundError('Enquiry not found');

    const updated = await prisma.customEnquiry.update({
      where: { id: req.params.id },
      data: {
        ...(req.body.status ? { status: req.body.status } : {}),
        ...(req.body.assignedStaffId !== undefined ? { assignedStaffId: req.body.assignedStaffId } : {}),
        ...(req.body.internalNotes !== undefined ? { internalNotes: req.body.internalNotes } : {}),
        ...(req.body.quotedAmount !== undefined ? { quotedAmount: Number(req.body.quotedAmount) } : {}),
        ...(req.body.quotationNotes !== undefined ? { quotationNotes: req.body.quotationNotes } : {}),
        ...(req.body.status && req.body.status !== existing.status
          ? {
              history: {
                create: {
                  fromStatus: existing.status,
                  toStatus: req.body.status,
                  changedBy: req.user.id,
                  note: req.body.quotationNotes || `Status changed to ${req.body.status}`,
                },
              },
            }
          : {}),
      },
      include: { history: { orderBy: { createdAt: 'desc' } } },
    });

    return sendSuccess(res, 'Enquiry updated', updated);
  })
);

export default router;
