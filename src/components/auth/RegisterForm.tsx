'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { signUp, type FormState } from '@/app/auth/actions';
import { Field } from '@/components/ui/Field';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { FormMessage } from './AuthShell';

export function RegisterForm() {
  const [state, action] = useActionState<FormState, FormData>(signUp, {});
  const err = (k: string) => state.fieldErrors?.[k]?.[0];
  return (
    <form action={action} className="space-y-4" noValidate>
      <FormMessage error={state.error} />
      <Field label="Full name" name="full_name" autoComplete="name" required error={err('full_name')} />
      <Field label="Username" name="username" autoComplete="username" autoCapitalize="none" required error={err('username')} hint="Letters, numbers and underscores. This is how people find you." />
      <Field label="Email" name="email" type="email" autoComplete="email" inputMode="email" required error={err('email')} />
      <Field label="Phone (optional)" name="phone" type="tel" autoComplete="tel" inputMode="tel" error={err('phone')} hint="Kept private. Never shown on your profile." />
      <Field label="Password" name="password" type="password" autoComplete="new-password" required error={err('password')} hint="At least 10 characters." />
      <SubmitButton className="w-full">Create account</SubmitButton>
      <p className="text-sm">
        Already have an account? <Link href="/login" className="font-semibold underline">Log in</Link>
      </p>
    </form>
  );
}
