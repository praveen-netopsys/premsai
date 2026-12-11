import { Router } from 'express';
import bcrypt from 'bcrypt';
import { prisma } from '../../config/prisma.js';
import { authenticate, requireRoles } from '../../middleware/auth.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

const router = Router();

// Staff Management (Admin)
router.get(
  '/staff',
  authenticate,
  requireRoles('ADMIN', 'OPERATIONS'),
  asyncHandler(async (_req, res) => {
    const staff = await prisma.staffProfile.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            phone: true,
            status: true,
            role: { select: { code: true, name: true } },
          },
        },
      },
      orderBy: { joinedAt: 'desc' },
    });
    return sendSuccess(res, 'Staff list retrieved', staff);
  })
);

router.post(
  '/staff',
  authenticate,
  requireRoles('ADMIN'),
  asyncHandler(async (req, res) => {
    const { email, password, fullName, phone, roleCode, department, designation } = req.body;
    const role = await prisma.role.findUnique({ where: { code: roleCode || 'OPERATIONS' } });
    const passwordHash = await bcrypt.hash(password || 'Seaesta@Staff2026', 10);

    const created = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        passwordHash,
        fullName,
        phone,
        roleId: role.id,
        staffProfile: {
          create: {
            employeeCode: `EMP-${Date.now().toString(36).toUpperCase()}`,
            department: department || 'Operations',
            designation: designation || 'Coordinator',
          },
        },
      },
      include: { role: true, staffProfile: true },
    });
    return sendSuccess(res, 'Staff account created', created, 201);
  })
);

router.patch(
  '/staff/:id',
  authenticate,
  requireRoles('ADMIN'),
  asyncHandler(async (req, res) => {
    const { department, designation, isActive, fullName, phone, status } = req.body;
    const staff = await prisma.staffProfile.update({
      where: { id: req.params.id },
      data: {
        ...(department !== undefined ? { department } : {}),
        ...(designation !== undefined ? { designation } : {}),
        ...(isActive !== undefined ? { isActive } : {}),
        ...(fullName !== undefined || phone !== undefined || status !== undefined
          ? {
              user: {
                update: {
                  ...(fullName !== undefined ? { fullName } : {}),
                  ...(phone !== undefined ? { phone } : {}),
                  ...(status !== undefined ? { status } : {}),
                },
              },
            }
          : {}),
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            phone: true,
            status: true,
            role: { select: { code: true, name: true } },
          },
        },
      },
    });
    return sendSuccess(res, 'Staff account updated', staff);
  })
);

// Operational Tasks
router.get(
  '/tasks',
  authenticate,
  requireRoles('ADMIN', 'OPERATIONS'),
  asyncHandler(async (_req, res) => {
    const tasks = await prisma.task.findMany({
      include: {
        booking: { select: { bookingCode: true, guestName: true } },
        assignedTo: { select: { id: true, fullName: true } },
      },
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    });
    return sendSuccess(res, 'Tasks retrieved', tasks);
  })
);

router.post(
  '/tasks',
  authenticate,
  requireRoles('ADMIN', 'OPERATIONS'),
  asyncHandler(async (req, res) => {
    const task = await prisma.task.create({ data: req.body });
    return sendSuccess(res, 'Task created', task, 201);
  })
);

router.patch(
  '/tasks/:id',
  authenticate,
  requireRoles('ADMIN', 'OPERATIONS'),
  asyncHandler(async (req, res) => {
    const task = await prisma.task.update({
      where: { id: req.params.id },
      data: {
        ...req.body,
        ...(req.body.status === 'COMPLETED' ? { completedAt: new Date() } : {}),
      },
    });
    return sendSuccess(res, 'Task updated', task);
  })
);

// Support Tickets
router.get(
  '/tickets',
  authenticate,
  asyncHandler(async (req, res) => {
    const where = req.user.roleCode === 'CUSTOMER' ? { userId: req.user.id } : {};
    const tickets = await prisma.supportTicket.findMany({
      where,
      include: {
        user: { select: { id: true, fullName: true, email: true } },
        booking: { select: { bookingCode: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return sendSuccess(res, 'Support tickets retrieved', tickets);
  })
);

router.post(
  '/tickets',
  authenticate,
  asyncHandler(async (req, res) => {
    const ticket = await prisma.supportTicket.create({
      data: {
        ticketCode: `TKT-${Date.now().toString(36).toUpperCase()}`,
        userId: req.user.id,
        bookingId: req.body.bookingId || null,
        subject: req.body.subject,
        message: req.body.message,
        category: req.body.category || 'GENERAL',
        priority: req.body.priority || 'MEDIUM',
      },
    });
    return sendSuccess(res, 'Support ticket submitted', ticket, 201);
  })
);

router.patch(
  '/tickets/:id',
  authenticate,
  requireRoles('ADMIN', 'OPERATIONS'),
  asyncHandler(async (req, res) => {
    const ticket = await prisma.supportTicket.update({
      where: { id: req.params.id },
      data: req.body,
    });
    return sendSuccess(res, 'Support ticket updated', ticket);
  })
);

// Reviews & Moderation
router.get(
  '/reviews',
  authenticate,
  requireRoles('ADMIN', 'OPERATIONS', 'CONTENT_MANAGER'),
  asyncHandler(async (_req, res) => {
    const reviews = await prisma.review.findMany({
      include: {
        user: { select: { fullName: true, email: true } },
        property: { select: { name: true, slug: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return sendSuccess(res, 'Reviews retrieved', reviews);
  })
);

router.post(
  '/reviews',
  authenticate,
  asyncHandler(async (req, res) => {
    const review = await prisma.review.create({
      data: {
        userId: req.user.id,
        propertyId: req.body.propertyId,
        rating: Number(req.body.rating),
        title: req.body.title,
        comment: req.body.comment,
      },
    });
    return sendSuccess(res, 'Review submitted', review, 201);
  })
);

router.patch(
  '/reviews/:id',
  authenticate,
  requireRoles('ADMIN', 'CONTENT_MANAGER'),
  asyncHandler(async (req, res) => {
    const review = await prisma.review.update({
      where: { id: req.params.id },
      data: { status: req.body.status, isReported: req.body.isReported },
    });
    return sendSuccess(res, 'Review moderation updated', review);
  })
);

export default router;
