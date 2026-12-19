import { redirect } from 'next/navigation';
import { AppNav } from '@/components/AppNav';
import { Logo } from '@/components/Logo';
import { Button } from '@/components/ui/Button';
import { signOut } from '@/app/auth/actions';
import { requireProfile } from '@/lib/session';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireProfile();
  if (!profile.onboarding_completed_at) redirect('/onboarding');

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-surface px-4 pb-2.5 pt-[calc(10px+env(safe-area-inset-top,0px))] nav:pl-[236px]">
        <Logo />
        <form action={signOut}>
          <Button type="submit" variant="ghost">Sign out</Button>
        </form>
      </header>
      <AppNav />
      <main id="main" className="mx-auto max-w-[640px] px-4 pb-24 pt-4 nav:ml-[236px] nav:mr-auto nav:pb-10">
        {children}
      </main>
    </>
  );
}
