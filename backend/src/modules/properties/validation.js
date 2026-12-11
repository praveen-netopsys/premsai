import { z } from 'zod';

const propertyCategories = [
  'RESORT',
  'HOTEL',
  'HOMESTAY',
  'VILLA',
  'COTTAGE',
  'BEACH_STAY',
  'HILL_STAY',
  'LUXURY_STAY',
  'BUDGET_STAY',
];

export const createPropertySchema = z.object({
  name: z.string().min(2).max(160),
  slug: z.string().min(2).max(180).optional(),
  category: z.enum(propertyCategories),
  ownershipType: z.enum(['SEAESTA_OWNED', 'PARTNER_OWNED']).optional(),
  partnerId: z.string().optional().nullable(),
  destinationId: z.string().min(1),
  shortDescription: z.string().min(10).max(300),
  description: z.string().min(20),
  address: z.string().min(5),
  checkInTime: z.string().optional(),
  checkOutTime: z.string().optional(),
  houseRules: z.string().optional(),
  cancellationPolicy: z.string().optional(),
  instantBooking: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  basePrice: z.coerce.number().positive(),
  images: z
    .array(
      z.object({
        imageUrl: z.string(),
        caption: z.string().optional(),
        isPrimary: z.boolean().optional(),
      })
    )
    .optional(),
  amenityIds: z.array(z.string()).optional(),
});

export const updatePropertySchema = createPropertySchema.partial().extend({
  status: z.enum(['DRAFT', 'PENDING_APPROVAL', 'PUBLISHED', 'ARCHIVED']).optional(),
});

export const createRoomTypeSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().optional(),
  maxAdults: z.coerce.number().int().min(1).max(20).default(2),
  maxChildren: z.coerce.number().int().min(0).max(10).default(1),
  totalRooms: z.coerce.number().int().min(1).max(500).default(5),
  bedType: z.string().optional(),
  roomSizeSqFt: z.coerce.number().int().positive().optional(),
  basePrice: z.coerce.number().positive(),
  imageUrl: z.string().optional(),
  amenities: z.array(z.string()).optional(),
});

export const updateRoomTypeSchema = createRoomTypeSchema.partial().extend({
  isActive: z.boolean().optional(),
});
