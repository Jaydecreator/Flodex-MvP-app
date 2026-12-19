import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProfileView } from '@/components/profile/ProfileView';
import { loadProfile } from '@/lib/profile';
import { requireProfile } from '@/lib/session';

export const metadata: Metadata = { title: 'My profile' };

export default async function MyProfilePage() {
  const { supabase, profile } = await requireProfile();
  const me = await loadProfile(supabase, { id: profile.id });
  if (!me) notFound();
  return <ProfileView p={me} isOwn />;
}
