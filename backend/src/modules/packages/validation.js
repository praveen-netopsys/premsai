import { z } from 'zod';

export const createPackageSchema = z.object({
  name: z.string().min(3).max(160),
  slug: z.string().optional(),
  destinationId: z.string().min(1),
  category: z.string().min(2).max(50),
  durationDays: z.coerce.number().int().min(1).max(30),
  durationNights: z.coerce.number().int().min(0).max(29),
  startingPrice: z.coerce.number().positive(),
  coverImageUrl: z.string().min(1),
  highlights: z.array(z.string()).optional(),
  inclusions: z.array(z.string()).optional(),
  exclusions: z.array(z.string()).optional(),
  terms: z.string().optional(),
  isCustomizable: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  itineraries: z
    .array(
      z.object({
        dayNumber: z.coerce.number().int().min(1),
        title: z.string(),
        description: z.string(),
        meals: z.string().optional(),
        stayInfo: z.string().optional(),
      })
    )
    .optional(),
  components: z
    .array(
      z.object({
        componentType: z.string(),
        title: z.string(),
        description: z.string().optional(),
        unitPrice: z.coerce.number().min(0).default(0),
        isOptional: z.boolean().optional(),
      })
    )
    .optional(),
});

export const updatePackageSchema = createPackageSchema.partial();

export const packageQuoteSchema = z.object({
  packageId: z.string().min(1),
  travellers: z.coerce.number().int().min(1).max(30).default(2),
  startDate: z.string().min(8),
  accommodationTier: z.enum(['STANDARD', 'DELUXE', 'LUXURY']).default('DELUXE'),
  selectedComponentIds: z.array(z.string()).optional(),
});
