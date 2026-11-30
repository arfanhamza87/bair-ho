import { bdPhoneSchema, formatBDPhone, normalizeBDPhone } from '@bairho/shared';

describe('normalizeBDPhone', () => {
  it.each([
    ['01712345678', '+8801712345678'],
    ['1712345678', '+8801712345678'],
    ['+8801712345678', '+8801712345678'],
    ['8801712345678', '+8801712345678'],
    ['017 1234-5678', '+8801712345678'],
    ['+880 1912 345678', '+8801912345678'],
    ['01312345678', '+8801312345678'],
  ])('normalises %s', (input, expected) => {
    expect(normalizeBDPhone(input)).toBe(expected);
  });

  it.each([
    '',
    '0171234567', // too short
    '017123456789', // too long
    '01212345678', // 012 is not a mobile prefix
    '01112345678',
    '+911712345678', // wrong country
    '0171234567a',
    '02-9123456', // landline
  ])('rejects %s', (input) => {
    expect(normalizeBDPhone(input)).toBeNull();
  });
});

describe('formatBDPhone', () => {
  it('formats E.164 with or without +', () => {
    expect(formatBDPhone('+8801712345678')).toBe('+880 1712-345678');
    expect(formatBDPhone('8801712345678')).toBe('+880 1712-345678');
  });

  it('returns unknown formats unchanged', () => {
    expect(formatBDPhone('12345')).toBe('12345');
  });
});

describe('bdPhoneSchema', () => {
  it('outputs E.164', () => {
    expect(bdPhoneSchema.parse(' 01712345678 ')).toBe('+8801712345678');
  });

  it('gives a helpful message for invalid numbers', () => {
    const result = bdPhoneSchema.safeParse('12345');
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toMatch(/valid Bangladeshi mobile number/);
  });

  it('asks for a number when empty', () => {
    expect(bdPhoneSchema.safeParse('  ').error?.issues[0]?.message).toBe('Enter your mobile number');
  });
});
