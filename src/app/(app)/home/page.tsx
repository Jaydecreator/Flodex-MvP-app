import type { Metadata } from 'next';
import Link from 'next/link';
import { buttonClass } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { requireProfile } from '@/lib/session';

export const metadata: Metadata = { title: 'Home' };

export default async function HomePage() {
  const { profile } = await requireProfile();
  return (
    <>
      <h1 className="font-display text-2xl font-bold">Welcome, {profile.full_name}</h1>
      <p className="mb-4 text-muted">@{profile.username}</p>
      <EmptyState title="Your feed arrives in the next build step">
        Your profile is live. Posts, photos and videos come next.
      </EmptyState>
      <div className="mt-4 flex gap-3">
        <Link href="/profile" className={buttonClass('primary')}>View my profile</Link>
        <Link href="/profile/edit" className={buttonClass('outline')}>Edit profile</Link>
      </div>
    </>
  );
}
