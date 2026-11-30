import { fullNameSchema, otpSchema } from '@bairho/shared';

import { isProfileComplete } from '@/features/profile/utils';

describe('fullNameSchema', () => {
  it.each(['Rahim Uddin', "Md. Abdul O'Neil", 'Ayesha Siddika-Khan', 'রহিম উদ্দিন'])(
    'accepts %s',
    (name) => {
      expect(fullNameSchema.safeParse(name).success).toBe(true);
    },
  );

  it('trims whitespace', () => {
    expect(fullNameSchema.parse('  Rahim  ')).toBe('Rahim');
  });

  it.each(['', 'A', '123', 'Rahim<script>', '-Rahim', 'x'.repeat(81)])('rejects %j', (name) => {
    expect(fullNameSchema.safeParse(name).success).toBe(false);
  });
});

describe('otpSchema', () => {
  it('accepts exactly 6 digits', () => {
    expect(otpSchema.safeParse('123456').success).toBe(true);
    expect(otpSchema.safeParse('12345').success).toBe(false);
    expect(otpSchema.safeParse('12345a').success).toBe(false);
  });
});

describe('isProfileComplete', () => {
  it('requires a non-blank name', () => {
    expect(isProfileComplete(null)).toBe(false);
    expect(isProfileComplete({ full_name: null })).toBe(false);
    expect(isProfileComplete({ full_name: '  ' })).toBe(false);
    expect(isProfileComplete({ full_name: 'Rahim' })).toBe(true);
  });
});
