import { z } from 'zod';

export const createOfferSchema = z.object({
  body: z.object({
    loadId: z.string().uuid('Invalid load ID'),
    rateOffered: z.number().positive('Rate must be positive'),
    message: z.string().optional(),
  }),
});

export const counterOfferSchema = z.object({
  body: z.object({
    newRate: z.number().positive('Rate must be positive'),
    message: z.string().optional(),
  }),
});

