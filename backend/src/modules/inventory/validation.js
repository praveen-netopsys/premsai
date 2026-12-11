import { z } from 'zod';

export const checkAvailabilitySchema = z.object({
  roomTypeId: z.string().min(1),
  checkIn: z.string().min(8),
  checkOut: z.string().min(8),
  roomsCount: z.coerce.number().int().min(1).max(20).default(1),
});

export const createHoldSchema = checkAvailabilitySchema.extend({
  sessionKey: z.string().min(4).max(120),
});

export const updateInventorySchema = z.object({
  roomTypeId: z.string().min(1),
  date: z.string().min(8),
  totalAllotment: z.coerce.number().int().min(0).max(500).optional(),
  blockedCount: z.coerce.number().int().min(0).max(500).optional(),
  overridePrice: z.coerce.number().positive().nullable().optional(),
  isClosed: z.boolean().optional(),
});
