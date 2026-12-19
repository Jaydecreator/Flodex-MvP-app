import { z } from 'zod';

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const dedupe = (items: string[]) => {
  const seen = new Set<string>();
  return items.filter((i) => {
    const k = i.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
};

const tagList = (noun: string) =>
  z
    .array(
      z
        .string()
        .transform(clean)
        .pipe(
          z
            .string()
            .min(2, `${noun} names need at least 2 characters.`)
            .max(40, `${noun} names can have up to 40 characters.`),
        ),
    )
    .max(15, 'Choose up to 15.')
    .transform(dedupe);

const line = (max: number) =>
  z.string().transform(clean).pipe(z.string().max(max, `Use ${max} characters or fewer.`));

export const profileSchema = z.object({
  full_name: z.string().transform(clean).pipe(z.string().min(1, 'Enter your name.').max(80, 'Use 80 characters or fewer.')),
  headline: line(120),
  location: line(80),
  bio: z.string().trim().max(500, 'Use 500 characters or fewer.'),
  skills: tagList('Skill'),
  assets: tagList('Asset'),
  need_ids: z
    .array(z.coerce.number().int().positive())
    .max(8)
    .transform((ids) => [...new Set(ids)]),
  complete: z.boolean(),
});

export type ProfileInput = z.infer<typeof profileSchema>;

export function profileFromForm(fd: FormData) {
  return {
    full_name: fd.get('full_name') ?? '',
    headline: fd.get('headline') ?? '',
    location: fd.get('location') ?? '',
    bio: fd.get('bio') ?? '',
    skills: fd.getAll('skills'),
    assets: fd.getAll('assets'),
    need_ids: fd.getAll('need'),
    complete: fd.get('complete') === '1',
  };
}
