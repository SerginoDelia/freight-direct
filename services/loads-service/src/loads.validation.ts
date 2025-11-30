import { z } from 'zod';
import { EquipmentType } from '@prisma/client';

export const createLoadSchema = z.object({
  body: z.object({
    pickupAddressLine1: z.string().min(1, 'Pickup address is required'),
    pickupAddressLine2: z.string().optional(),
    pickupCity: z.string().min(1, 'Pickup city is required'),
    pickupState: z.string().length(2, 'Use 2-letter state code'),
    pickupZip: z.string().regex(/^\d{5}$/, 'Use 5-digit ZIP code'),
    pickupDate: z.string().transform((val) => new Date(val)),
    pickupTimeStart: z.string().optional(),
    pickupTimeEnd: z.string().optional(),

    deliveryAddressLine1: z.string().min(1, 'Delivery address is required'),
    deliveryAddressLine2: z.string().optional(),
    deliveryCity: z.string().min(1, 'Delivery city is required'),
    deliveryState: z.string().length(2, 'Use 2-letter state code'),
    deliveryZip: z.string().regex(/^\d{5}$/, 'Use 5-digit ZIP code'),
    deliveryDate: z.string().transform((val) => new Date(val)),
    deliveryTimeStart: z.string().optional(),
    deliveryTimeEnd: z.string().optional(),

    equipmentType: z.nativeEnum(EquipmentType),
    weight: z.number().positive('Weight must be positive'),
    commodity: z.string().optional(),
    specialInstructions: z.string().optional(),
    budgetMin: z.number().positive().optional(),
    budgetMax: z.number().positive().optional(),
  }),
});

export const updateLoadSchema = z.object({
  body: createLoadSchema.shape.body.partial(),
});

