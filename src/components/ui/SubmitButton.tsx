'use client';

import { useFormStatus } from 'react-dom';
import { Button, type Variant } from './Button';

export function SubmitButton({
  children,
  variant = 'primary',
  className = '',
}: {
  children: React.ReactNode;
  variant?: Variant;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} className={className} disabled={pending} aria-busy={pending}>
      {pending ? 'Please wait…' : children}
    </Button>
  );
}
