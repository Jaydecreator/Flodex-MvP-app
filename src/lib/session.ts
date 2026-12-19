import { cache } from 'react';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

/**
 * Returns the signed-in user's profile, or redirects. Cached per request.
 * A failed lookup throws (shown by the error page); it is NOT treated as a suspension.
 */
export const requireProfile = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: profile, error } = await supabase
    .from('profiles')
    .select('id, username, full_name, status, onboarding_completed_at')
    .eq('id', user.id)
    .maybeSingle();

  if (error) throw new Error(`Could not load your profile (${error.code}): ${error.message}`);
  if (!profile) throw new Error('No profile exists for this account. Check that migrations 0001 to 0004 were run.');
  if (profile.status === 'suspended') redirect('/auth/suspended');
  return { supabase, user, profile };
});
