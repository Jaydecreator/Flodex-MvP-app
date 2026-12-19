'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { FormState } from '@/app/auth/actions';
import { createClient } from '@/lib/supabase/server';
import { profileFromForm, profileSchema } from '@/lib/validation/profile';

export async function saveProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = profileSchema.safeParse(profileFromForm(formData));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };
  const p = parsed.data;

  const supabase = await createClient();
  const { error } = await supabase.rpc('save_profile_details', {
    p_full_name: p.full_name,
    p_headline: p.headline,
    p_location: p.location,
    p_bio: p.bio,
    p_skills: p.skills,
    p_assets: p.assets,
    p_need_ids: p.need_ids,
    p_complete: p.complete,
  });
  if (error) return { error: 'We could not save your profile. Please try again.' };

  revalidatePath('/', 'layout');
  redirect(p.complete ? '/home' : '/profile');
}
