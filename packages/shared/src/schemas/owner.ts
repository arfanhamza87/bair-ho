import { z } from 'zod';

import { fullNameSchema } from './profile';

/** Owner registration (Become an owner). Phone comes from the signed-in account. */
export const ownerProfileSchema = z
  .object({
    fullName: fullNameSchema,
    ownerType: z.enum(['individual', 'shop']),
    address: z.string().trim().min(10, 'Enter your full address').max(200, 'Address is too long'),
    shopName: z.string().trim().max(80, 'Shop name is too long'),
    tradeLicence: z.string().trim().max(30, 'Trade licence number is too long'),
    about: z.string().trim().max(300, 'Keep it under 300 characters'),
  })
  .superRefine((value, ctx) => {
    if (value.ownerType !== 'shop') return;
    if (value.shopName.length < 2) ctx.addIssue({ code: 'custom', path: ['shopName'], message: 'Enter your shop name' });
    if (value.tradeLicence.length < 4) ctx.addIssue({ code: 'custom', path: ['tradeLicence'], message: 'Enter your trade licence number' });
  });

export type OwnerProfileInput = z.input<typeof ownerProfileSchema>;
export type OwnerProfile = z.output<typeof ownerProfileSchema>;
