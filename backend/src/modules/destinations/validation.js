import { z } from 'zod';

export const createDestinationSchema = z.object({
  name: z.string().min(2).max(120),
  slug: z.string().min(2).max(140).optional(),
  tagline: z.string().max(200).optional(),
  description: z.string().min(10),
  stateId: z.string().min(1),
  districtId: z.string().optional().nullable(),
  coverImageUrl: z.string().url().or(z.string().startsWith('/uploads/')),
  bestTimeToVisit: z.string().max(150).optional(),
  travelInfo: z.string().optional(),
  attractions: z.array(z.object({
    name: z.string(),
    description: z.string().optional(),
    imageUrl: z.string().optional(),
  })).optional(),
  isFeatured: z.boolean().optional(),
  isPublished: z.boolean().optional(),
});

export const updateDestinationSchema = createDestinationSchema.partial();
