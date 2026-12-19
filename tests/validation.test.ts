import { describe, expect, it } from 'vitest';
import { registerSchema, passwordSchema, usernameSchema } from '@/lib/validation/auth';
import { safeNext } from '@/lib/utils';

describe('usernameSchema', () => {
  it('lowercases and accepts valid names', () => {
    expect(usernameSchema.parse('  Tendai_M ')).toBe('tendai_m');
  });
  it.each(['ab', 'has space', 'bad-dash', 'x'.repeat(31), 'emoji😀'])('rejects %s', (v) => {
    expect(usernameSchema.safeParse(v).success).toBe(false);
  });
});

describe('passwordSchema', () => {
  it('requires 10 to 72 characters', () => {
    expect(passwordSchema.safeParse('short').success).toBe(false);
    expect(passwordSchema.safeParse('a'.repeat(73)).success).toBe(false);
    expect(passwordSchema.safeParse('long-enough-pass').success).toBe(true);
  });
});

describe('registerSchema', () => {
  const ok = { full_name: 'Njabulo Ndlovu', username: 'njabulo', email: 'N@Example.com', phone: '', password: 'long-enough-pass' };
  it('accepts a valid registration and normalises email', () => {
    const r = registerSchema.parse(ok);
    expect(r.email).toBe('n@example.com');
  });
  it('accepts a valid phone and rejects a bad one', () => {
    expect(registerSchema.safeParse({ ...ok, phone: '+263 77 123 4567' }).success).toBe(true);
    expect(registerSchema.safeParse({ ...ok, phone: 'call me' }).success).toBe(false);
  });
  it('rejects a bad email', () => {
    expect(registerSchema.safeParse({ ...ok, email: 'nope' }).success).toBe(false);
  });
});

describe('safeNext (open-redirect guard)', () => {
  it('allows same-site paths', () => expect(safeNext('/messages')).toBe('/messages'));
  it.each(['https://evil.com', '//evil.com', '/\\evil.com', undefined, 42])('blocks %s', (v) => {
    expect(safeNext(v)).toBe('/home');
  });
});
