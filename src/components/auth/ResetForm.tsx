'use client';

import { useActionState } from 'react';
import { updatePassword, type FormState } from '@/app/auth/actions';
import { Field } from '@/components/ui/Field';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { FormMessage } from './AuthShell';

export function ResetForm() {
  const [state, action] = useActionState<FormState, FormData>(updatePassword, {});
  return (
    <form action={action} className="space-y-4" noValidate>
      <FormMessage error={state.error} />
      <Field label="New password" name="password" type="password" autoComplete="new-password" required error={state.fieldErrors?.password?.[0]} hint="At least 10 characters." />
      <SubmitButton className="w-full">Save password</SubmitButton>
    </form>
  );
}
