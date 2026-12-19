'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { signIn, type FormState } from '@/app/auth/actions';
import { Field } from '@/components/ui/Field';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { FormMessage } from './AuthShell';

const NOTICES: Record<string, string> = {
  link: 'That link has expired or was already used. Please try again.',
  suspended: 'This account has been suspended. Contact support if you think this is a mistake.',
};

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action] = useActionState<FormState, FormData>(signIn, {});
  return (
    <form action={action} className="space-y-4" noValidate>
      <FormMessage error={state.error ?? (notice ? NOTICES[notice] : undefined)} />
      {next && <input type="hidden" name="next" value={next} />}
      <Field label="Email" name="email" type="email" autoComplete="email" inputMode="email" required error={state.fieldErrors?.email?.[0]} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required error={state.fieldErrors?.password?.[0]} />
      <SubmitButton className="w-full">Log in</SubmitButton>
      <p className="flex justify-between text-sm">
        <Link href="/forgot-password" className="underline">Forgot password?</Link>
        <Link href="/register" className="font-semibold underline">Create an account</Link>
      </p>
    </form>
  );
}
