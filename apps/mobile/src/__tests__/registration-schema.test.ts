import { optionalEmailSchema, registrationSchema, updateProfileSchema } from '@bairho/shared';

const valid = {
  full_name: 'Rahim Uddin',
  phone: '01712345678',
  email: '',
  acceptedTerms: true,
};

describe('optionalEmailSchema', () => {
  it('turns empty input into null', () => {
    expect(optionalEmailSchema.parse('')).toBeNull();
    expect(optionalEmailSchema.parse('   ')).toBeNull();
  });

  it('trims and lower-cases valid addresses', () => {
    expect(optionalEmailSchema.parse('  Rahim.Uddin@Example.COM ')).toBe('rahim.uddin@example.com');
  });

  it.each(['rahim', 'rahim@', '@example.com', 'rahim@example', 'a b@example.com'])(
    'rejects %s',
    (email) => {
      const result = optionalEmailSchema.safeParse(email);
      expect(result.success).toBe(false);
      expect(result.error?.issues[0]?.message).toMatch(/valid email/);
    },
  );
});

describe('registrationSchema', () => {
  it('normalises phone to E.164 and email to null when empty', () => {
    expect(registrationSchema.parse(valid)).toEqual({
      full_name: 'Rahim Uddin',
      phone: '+8801712345678',
      email: null,
      acceptedTerms: true,
    });
  });

  it('requires accepting the terms', () => {
    const result = registrationSchema.safeParse({ ...valid, acceptedTerms: false });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(['acceptedTerms']);
  });

  it('reports each invalid field', () => {
    const result = registrationSchema.safeParse({
      full_name: 'A',
      phone: '123',
      email: 'nope',
      acceptedTerms: true,
    });
    const fields = result.error?.issues.map((issue) => issue.path[0]).sort();
    expect(fields).toEqual(['email', 'full_name', 'phone']);
  });
});

describe('updateProfileSchema', () => {
  it('allows partial updates', () => {
    expect(updateProfileSchema.parse({ email: 'a@b.co' })).toEqual({ email: 'a@b.co' });
    expect(updateProfileSchema.parse({})).toEqual({});
  });
});
