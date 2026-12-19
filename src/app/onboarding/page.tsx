import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { Logo } from '@/components/Logo';
import { OnboardingWizard } from '@/components/profile/OnboardingWizard';
import { loadOptions, loadProfile } from '@/lib/profile';
import { requireProfile } from '@/lib/session';

export const metadata: Metadata = { title: 'Set up your profile' };

export default async function OnboardingPage() {
  const { supabase, profile } = await requireProfile();
  if (profile.onboarding_completed_at) redirect('/home');
  const [me, options] = await Promise.all([loadProfile(supabase, { id: profile.id }), loadOptions(supabase)]);
  if (!me) notFound();

  return (
    <main id="main" className="mx-auto max-w-md px-4 pb-10 pt-[calc(24px+env(safe-area-inset-top,0px))]">
      <Logo />
      <h1 className="mt-4 font-display text-2xl font-bold">Build with what you have. Find what you’re missing.</h1>
      <p className="mb-6 mt-1 text-muted">Tell Flodex what you can do, what you have, and what you’re looking for.</p>
      <div className="rounded-2xl border border-line bg-surface p-4">
        <OnboardingWizard me={me} options={options} />
      </div>
    </main>
  );
}
