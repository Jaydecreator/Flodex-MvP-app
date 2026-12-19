import type { Metadata } from 'next';
import { EmptyState } from '@/components/ui/EmptyState';
import { createClient } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'Home' };

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from('profiles').select('full_name, username').eq('id', user!.id).single();

  return (
    <>
      <h1 className="font-display text-2xl font-bold">Welcome, {profile?.full_name}</h1>
      <p className="mb-4 text-muted">@{profile?.username}</p>
      <EmptyState title="Your feed arrives in the next build step">
        Accounts, sessions and password reset are live. Profiles and the feed come next.
      </EmptyState>
    </>
  );
}
