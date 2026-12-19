import { describe, expect, it } from 'vitest';
import { profileSchema } from '@/lib/validation/profile';

const base = { full_name: 'Njabulo Ndlovu', headline: '', location: '', bio: '', skills: [], assets: [], need_ids: [], complete: false };

describe('profileSchema', () => {
  it('accepts a minimal profile', () => {
    expect(profileSchema.safeParse(base).success).toBe(true);
  });
  it('requires a name', () => {
    expect(profileSchema.safeParse({ ...base, full_name: '   ' }).success).toBe(false);
  });
  it('collapses spaces and removes case-insensitive duplicates', () => {
    const r = profileSchema.parse({ ...base, skills: ['Welding', '  welding ', 'Air   conditioning'] });
    expect(r.skills).toEqual(['Welding', 'Air conditioning']);
  });
  it('rejects too-short, too-long and too-many tags', () => {
    expect(profileSchema.safeParse({ ...base, skills: ['a'] }).success).toBe(false);
    expect(profileSchema.safeParse({ ...base, assets: ['x'.repeat(41)] }).success).toBe(false);
    expect(profileSchema.safeParse({ ...base, skills: Array.from({ length: 16 }, (_, i) => `Skill ${i}`) }).success).toBe(false);
  });
  it('coerces need ids from form strings and removes repeats', () => {
    expect(profileSchema.parse({ ...base, need_ids: ['1', '2', '2'] }).need_ids).toEqual([1, 2]);
    expect(profileSchema.safeParse({ ...base, need_ids: ['abc'] }).success).toBe(false);
  });
  it('enforces field length limits', () => {
    expect(profileSchema.safeParse({ ...base, headline: 'x'.repeat(121) }).success).toBe(false);
    expect(profileSchema.safeParse({ ...base, bio: 'x'.repeat(501) }).success).toBe(false);
  });
});
