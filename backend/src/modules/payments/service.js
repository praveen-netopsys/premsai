import { prisma } from '../../config/prisma.js';
import { BadRequestError, ForbiddenError, NotFoundError } from '../../utils/errors.js';
import { recordAudit } from '../../utils/audit.js';

function genCode(prefix) {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
}

export const paymentsService = {
  async list({ status, channel, bookingId, skip, limit }) {
    const where = {
      ...(status ? { status } : {}),
      ...(channel ? { channel } : {}),
      ...(bookingId ? { bookingId } : {}),
    };
    const [items, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        include: {
          booking: { select: { id: true, bookingCode: true, guestName: true, totalAmount: true, status: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.payment.count({ where }),
    ]);
    return { items, total };
  },

  async submitPayment({ bookingId, amount, channel, gatewayRef, proofUrl, idempotencyKey }, user) {
    if (idempotencyKey) {
      const existing = await prisma.payment.findUnique({ where: { idempotencyKey } });
      if (existing) return existing;
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { reservations: { include: { partner: true } } },
    });
    if (!booking) throw new NotFoundError('Booking not found');
    if (user.roleCode === 'CUSTOMER' && booking.customerId !== user.id) {
      throw new ForbiddenError('Cannot submit payment for another customer booking');
    }

    const numericAmount = Number(amount || booking.totalAmount);
    if (numericAmount <= 0) throw new BadRequestError('Payment amount must be positive');

    const isAutoVerifyDemo = channel === 'SEAESTA_GATEWAY' && gatewayRef?.startsWith('SIM_TXN_');

    const payment = await prisma.$transaction(async (tx) => {
      const created = await tx.payment.create({
        data: {
          paymentCode: genCode('PAY'),
          bookingId,
          amount: numericAmount,
          currency: booking.currency,
          channel,
          gatewayRef: gatewayRef || null,
          proofUrl: proofUrl || null,
          status: isAutoVerifyDemo ? 'VERIFIED' : 'PENDING',
          verifiedBy: isAutoVerifyDemo ? 'SYSTEM_GATEWAY' : null,
          verifiedAt: isAutoVerifyDemo ? new Date() : null,
          idempotencyKey: idempotencyKey || null,
          attempts: {
            create: {
              gateway: channel,
              status: isAutoVerifyDemo ? 'VERIFIED' : 'SUBMITTED',
              rawPayload: { gatewayRef, proofUrl },
            },
          },
          allocations: {
            create: {
              target: 'BOOKING_ITEM',
              amount: numericAmount,
            },
          },
        },
      });

      await tx.booking.update({
        where: { id: bookingId },
        data: {
          paymentStatus: isAutoVerifyDemo
            ? numericAmount >= Number(booking.totalAmount)
              ? 'PAID'
              : 'PARTIALLY_PAID'
            : 'PENDING_VERIFICATION',
        },
      });

      if (isAutoVerifyDemo) {
        await createFinancialLedgerAndPayables(tx, booking, created);
      }

      return created;
    });

    return payment;
  },

  async verifyPayment(paymentId, { approved, notes }, user, ipAddress) {
    const payment = await prisma.payment.findUnique({
      where: { id: paymentId },
      include: { booking: { include: { reservations: { include: { partner: true } } } } },
    });
    if (!payment) throw new NotFoundError('Payment not found');
    if (payment.status === 'VERIFIED') return payment;

    const updated = await prisma.$transaction(async (tx) => {
      const status = approved ? 'VERIFIED' : 'FAILED';
      const updatedPayment = await tx.payment.update({
        where: { id: paymentId },
        data: {
          status,
          verifiedBy: user.id,
          verifiedAt: new Date(),
          attempts: {
            create: {
              gateway: payment.channel,
              status,
              rawPayload: { notes, verifiedBy: user.id },
            },
          },
        },
      });

      if (approved) {
        const verifiedPayments = await tx.payment.findMany({
          where: { bookingId: payment.bookingId, status: 'VERIFIED' },
        });
        const totalPaid = verifiedPayments.reduce((s, p) => s + Number(p.amount), 0);
        const totalDue = Number(payment.booking.totalAmount);
        await tx.booking.update({
          where: { id: payment.bookingId },
          data: {
            paymentStatus: totalPaid >= totalDue ? 'PAID' : 'PARTIALLY_PAID',
          },
        });
        await createFinancialLedgerAndPayables(tx, payment.booking, updatedPayment);
      } else {
        await tx.booking.update({
          where: { id: payment.bookingId },
          data: { paymentStatus: 'UNPAID' },
        });
      }

      return updatedPayment;
    });

    await recordAudit({
      userId: user.id,
      action: approved ? 'VERIFY_PAYMENT' : 'REJECT_PAYMENT',
      module: 'payments',
      entityId: paymentId,
      newValue: { approved, notes },
      ipAddress,
    });

    return updated;
  },

  async requestRefund({ bookingId, paymentId, amount, reason }, user) {
    const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundError('Booking not found');
    return prisma.refund.create({
      data: {
        refundCode: genCode('RFD'),
        bookingId,
        paymentId: paymentId || null,
        amount: Number(amount),
        currency: booking.currency,
        reason,
        status: 'REQUESTED',
      },
    });
  },

  async processRefund(refundId, { status }, user) {
    const refund = await prisma.refund.findUnique({ where: { id: refundId } });
    if (!refund) throw new NotFoundError('Refund not found');

    return prisma.$transaction(async (tx) => {
      const updated = await tx.refund.update({
        where: { id: refundId },
        data: { status, processedBy: user.id, processedAt: new Date() },
      });
      if (status === 'PROCESSED') {
        await tx.booking.update({
          where: { id: refund.bookingId },
          data: { paymentStatus: 'REFUNDED' },
        });
      }
      return updated;
    });
  },

  async getFinanceOverview() {
    const [payables, settlements, refunds, journalEntries, verifiedSum] = await Promise.all([
      prisma.partnerPayable.findMany({
        include: { partner: { select: { id: true, businessName: true } } },
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      prisma.settlement.findMany({
        include: { partner: { select: { id: true, businessName: true } } },
        orderBy: { createdAt: 'desc' },
        take: 30,
      }),
      prisma.refund.findMany({
        include: { booking: { select: { bookingCode: true, guestName: true } } },
        orderBy: { createdAt: 'desc' },
        take: 30,
      }),
      prisma.journalEntry.findMany({
        include: { lines: { include: { ledgerAccount: true } } },
        orderBy: { postedAt: 'desc' },
        take: 30,
      }),
      prisma.payment.aggregate({
        where: { status: 'VERIFIED' },
        _sum: { amount: true },
        _count: true,
      }),
    ]);

    return {
      totalVerifiedRevenue: Number(verifiedSum._sum.amount || 0),
      verifiedPaymentCount: verifiedSum._count,
      payables,
      settlements,
      refunds,
      journalEntries,
    };
  },

  async createSettlement({ partnerId, payableIds, referenceNo }, user) {
    const payables = await prisma.partnerPayable.findMany({
      where: {
        partnerId,
        status: 'PENDING',
        ...(payableIds?.length ? { id: { in: payableIds } } : {}),
      },
    });
    if (!payables.length) throw new BadRequestError('No pending payables found for this partner');

    const totalAmount = payables.reduce((sum, p) => sum + Number(p.netPayable), 0);

    return prisma.$transaction(async (tx) => {
      const settlement = await tx.settlement.create({
        data: {
          settlementCode: genCode('STL'),
          partnerId,
          totalAmount,
          status: 'PAID',
          referenceNo: referenceNo || genCode('UTR'),
          paidAt: new Date(),
        },
      });

      await tx.partnerPayable.updateMany({
        where: { id: { in: payables.map((p) => p.id) } },
        data: { status: 'SETTLED', settlementId: settlement.id },
      });

      await recordAudit({
        userId: user.id,
        action: 'CREATE_SETTLEMENT',
        module: 'finance',
        entityId: settlement.id,
        newValue: { partnerId, totalAmount },
      });

      return settlement;
    });
  },
};

async function createFinancialLedgerAndPayables(tx, booking, payment) {
  // Ensure default ledger accounts exist
  const cashAcc = await tx.ledgerAccount.upsert({
    where: { code: '1001' },
    create: { code: '1001', name: 'Bank & Gateway Clearing', accountType: 'ASSET' },
    update: {},
  });
  const revAcc = await tx.ledgerAccount.upsert({
    where: { code: '4001' },
    create: { code: '4001', name: 'Booking Revenue', accountType: 'REVENUE' },
    update: {},
  });

  await tx.journalEntry.create({
    data: {
      entryCode: genCode('JE'),
      reference: payment.paymentCode,
      description: `Payment verified for booking ${booking.bookingCode}`,
      lines: {
        create: [
          { ledgerAccountId: cashAcc.id, debit: payment.amount, credit: 0 },
          { ledgerAccountId: revAcc.id, debit: 0, credit: payment.amount },
        ],
      },
    },
  });

  // Create PartnerPayable for partner reservations if not already created
  const partnerRes = booking.reservations?.find((r) => r.partnerId);
  if (partnerRes?.partner) {
    const existingPayable = await tx.partnerPayable.findFirst({
      where: { bookingId: booking.id, partnerId: partnerRes.partnerId },
    });
    if (!existingPayable) {
      const gross = Number(payment.amount);
      const rate = Number(partnerRes.partner.commissionRate || 12);
      const commission = Math.round((gross * rate) / 100);
      const net = gross - commission;
      await tx.partnerPayable.create({
        data: {
          partnerId: partnerRes.partnerId,
          bookingId: booking.id,
          grossAmount: gross,
          commissionAmount: commission,
          netPayable: net,
          status: 'PENDING',
        },
      });
    }
  }
}
