import { z } from 'zod';

export const createOfferSchema = z.object({
  loadId: z.string().uuid('Invalid load ID'),
  rateOffered: z.number().positive('Rate must be positive'),
  message: z.string().optional(),
});

export const counterOfferSchema = z.object({
  newRate: z.number().positive('Rate must be positive'),
  message: z.string().optional(),
});

