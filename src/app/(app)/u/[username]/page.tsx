import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { ProfileView } from '@/components/profile/ProfileView';
import { loadProfile } from '@/lib/profile';
import { requireProfile } from '@/lib/session';

export const metadata: Metadata = { title: 'Profile' };

export default async function MemberProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const { supabase, profile } = await requireProfile();
  const handle = decodeURIComponent(username).toLowerCase();
  if (handle === profile.username) redirect('/profile');

  const member = await loadProfile(supabase, { username: handle });
  if (!member) notFound(); // also what suspended or hidden accounts look like
  return <ProfileView p={member} isOwn={false} />;
}
