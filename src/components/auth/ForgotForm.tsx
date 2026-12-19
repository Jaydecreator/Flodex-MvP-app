'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { requestReset, type FormState } from '@/app/auth/actions';
import { Field } from '@/components/ui/Field';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { FormMessage } from './AuthShell';

export function ForgotForm() {
  const [state, action] = useActionState<FormState, FormData>(requestReset, {});
  return (
    <form action={action} className="space-y-4" noValidate>
      <FormMessage error={state.error} message={state.message} />
      <Field label="Email" name="email" type="email" autoComplete="email" inputMode="email" required error={state.fieldErrors?.email?.[0]} />
      <SubmitButton className="w-full">Send reset link</SubmitButton>
      <p className="text-sm"><Link href="/login" className="underline">Back to log in</Link></p>
    </form>
  );
}
