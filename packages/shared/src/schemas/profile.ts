import { z } from 'zod';

/**
 * Full name as shown to owners/renters. Letters from any script (incl. Bangla),
 * spaces, dots, apostrophes and hyphens. Limits match the DB check constraint.
 */
export const fullNameSchema = z
  .string()
  .trim()
  .min(2, 'Name must be at least 2 characters')
  .max(80, 'Name must be at most 80 characters')
  .regex(/^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u, 'Use letters only (spaces, . \' - are fine)');

export const updateProfileSchema = z.object({
  full_name: fullNameSchema,
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
