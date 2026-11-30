import { z } from 'zod';

import { normalizeBDPhone } from '../phone';

/** Parses any accepted phone input into E.164 (+8801XXXXXXXXX). */
export const bdPhoneSchema = z
  .string()
  .trim()
  .min(1, 'Enter your mobile number')
  .transform((value, ctx) => {
    const normalized = normalizeBDPhone(value);
    if (!normalized) {
      ctx.addIssue({
        code: 'custom',
        message: 'Enter a valid Bangladeshi mobile number, e.g. 01712345678',
      });
      return z.NEVER;
    }
    return normalized;
  });

export const otpSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, 'Enter the 6-digit code we sent you');
