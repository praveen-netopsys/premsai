import { z } from 'zod';

export const bookingItemInputSchema = z.object({
  itemType: z.enum(['STAY', 'PACKAGE', 'TRANSPORT', 'EXPERIENCE']),
  roomTypeId: z.string().optional(),
  packageId: z.string().optional(),
  transportId: z.string().optional(),
  experienceId: z.string().optional(),
  checkInDate: z.string().optional(),
  checkOutDate: z.string().optional(),
  quantity: z.coerce.number().int().min(1).max(20).default(1),
  adults: z.coerce.number().int().min(1).max(30).default(2),
  children: z.coerce.number().int().min(0).max(20).default(0),
  mealPlanCode: z.string().optional(),
  metadata: z.record(z.any()).optional(),
});

export const createQuotationSchema = z.object({
  items: z.array(bookingItemInputSchema).min(1),
  discountCode: z.string().optional(),
});

export const createBookingSchema = z.object({
  quotationId: z.string().optional(),
  holdId: z.string().optional(),
  items: z.array(bookingItemInputSchema).min(1),
  guestName: z.string().min(2).max(120),
  guestEmail: z.string().email(),
  guestPhone: z.string().min(8).max(20),
  specialRequests: z.string().max(1000).optional(),
  paymentChannel: z.enum(['SEAESTA_GATEWAY', 'DIRECT_PARTNER', 'BANK_TRANSFER', 'UPI']).optional(),
});

export const updateBookingStatusSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'PARTIALLY_CONFIRMED', 'REJECTED', 'CANCELLED', 'COMPLETED']),
  reason: z.string().max(500).optional(),
});

export const assignStaffSchema = z.object({
  assignedStaffId: z.string().nullable().optional(),
  internalNotes: z.string().max(2000).optional(),
});
