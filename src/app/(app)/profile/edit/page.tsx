import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProfileEditForm } from '@/components/profile/ProfileEditForm';
import { loadOptions, loadProfile } from '@/lib/profile';
import { requireProfile } from '@/lib/session';

export const metadata: Metadata = { title: 'Edit profile' };

export default async function EditProfilePage() {
  const { supabase, profile } = await requireProfile();
  const [me, options] = await Promise.all([loadProfile(supabase, { id: profile.id }), loadOptions(supabase)]);
  if (!me) notFound();
  return (
    <>
      <h1 className="mb-4 font-display text-2xl font-bold">Edit profile</h1>
      <ProfileEditForm me={me} options={options} />
    </>
  );
}
