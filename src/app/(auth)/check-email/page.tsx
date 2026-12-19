import type { Metadata } from 'next';
import Link from 'next/link';
import { AuthShell } from '@/components/auth/AuthShell';

export const metadata: Metadata = { title: 'Check your email' };

export default function CheckEmailPage() {
  return (
    <AuthShell title="Check your email" subtitle="We sent you a link to confirm your account. Open it on this device to finish signing up.">
      <Link href="/login" className="underline">Back to log in</Link>
    </AuthShell>
  );
}
