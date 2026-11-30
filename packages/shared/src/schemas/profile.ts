import { z } from 'zod';

import { bdPhoneSchema } from './auth';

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

/** Optional email: empty input becomes null; otherwise a lower-cased valid address. */
export const optionalEmailSchema = z
  .string()
  .trim()
  .transform((value) => value.toLowerCase())
  .pipe(
    z.union([
      z.literal('').transform(() => null),
      z.email('Enter a valid email address, e.g. name@example.com').max(254),
    ]),
  );

export const updateProfileSchema = z.object({
  full_name: fullNameSchema.optional(),
  email: optionalEmailSchema.optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

/** Create-account form: name and phone required, email optional. */
export const registrationSchema = z.object({
  full_name: fullNameSchema,
  phone: bdPhoneSchema,
  email: optionalEmailSchema,
  acceptedTerms: z.literal(true, { message: 'Please accept the Terms and Privacy Policy' }),
});

export type RegistrationInput = z.input<typeof registrationSchema>;
export type RegistrationData = z.output<typeof registrationSchema>;
