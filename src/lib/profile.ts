import type { SupabaseClient } from '@supabase/supabase-js';

export type ProfileData = {
  id: string;
  username: string;
  full_name: string;
  headline: string;
  bio: string;
  location: string;
  created_at: string;
  skills: string[];
  assets: string[];
  needs: string[];
  need_ids: number[];
};

export type Options = {
  skills: string[];
  assets: string[];
  needs: { id: number; label: string }[];
};

type Rel<T> = T | T[] | null;
type Row = {
  id: string;
  username: string;
  full_name: string;
  headline: string | null;
  bio: string | null;
  location: string | null;
  created_at: string;
  user_skills: { skills: Rel<{ name: string }> }[];
  user_assets: { assets: Rel<{ name: string }> }[];
  user_needs: { need_id: number; needs: Rel<{ label: string }> }[];
};

function one<T>(r: Rel<T>): T | null {
  return Array.isArray(r) ? (r[0] ?? null) : r;
}
const byText = (a: string, b: string) => a.localeCompare(b);

const SELECT =
  'id, username, full_name, headline, bio, location, created_at, user_skills(skills(name)), user_assets(assets(name)), user_needs(need_id, needs(label))';

export async function loadProfile(
  supabase: SupabaseClient,
  by: { id: string } | { username: string },
): Promise<ProfileData | null> {
  const query = supabase.from('profiles').select(SELECT);
  const { data, error } = await ('id' in by ? query.eq('id', by.id) : query.eq('username', by.username)).maybeSingle();
  if (error) throw new Error(`Could not load profile (${error.code}): ${error.message}`);
  if (!data) return null;
  const row = data as unknown as Row;
  return {
    id: row.id,
    username: row.username,
    full_name: row.full_name,
    headline: row.headline ?? '',
    bio: row.bio ?? '',
    location: row.location ?? '',
    created_at: row.created_at,
    skills: row.user_skills.map((s) => one(s.skills)?.name).filter((n): n is string => !!n).sort(byText),
    assets: row.user_assets.map((a) => one(a.assets)?.name).filter((n): n is string => !!n).sort(byText),
    needs: row.user_needs.map((n) => one(n.needs)?.label).filter((n): n is string => !!n).sort(byText),
    need_ids: row.user_needs.map((n) => n.need_id),
  };
}

/** Suggestions for the pickers. Alphabetical for now; ordering by popularity comes with discover. */
export async function loadOptions(supabase: SupabaseClient): Promise<Options> {
  const [skills, assets, needs] = await Promise.all([
    supabase.from('skills').select('name').order('name').limit(60),
    supabase.from('assets').select('name').order('name').limit(60),
    supabase.from('needs').select('id, label').order('id'),
  ]);
  const failed = skills.error ?? assets.error ?? needs.error;
  if (failed) throw new Error(`Could not load options (${failed.code}): ${failed.message}`);
  return {
    skills: (skills.data ?? []).map((r: { name: string }) => r.name),
    assets: (assets.data ?? []).map((r: { name: string }) => r.name),
    needs: (needs.data ?? []) as { id: number; label: string }[],
  };
}
