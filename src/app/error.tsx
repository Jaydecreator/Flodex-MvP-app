'use client';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="mx-auto max-w-md space-y-4 px-4 py-16">
      <EmptyState title="We couldn’t load this page">
        Check your connection and try again.{error.digest ? ` Reference: ${error.digest}` : ''}
      </EmptyState>
      <Button onClick={reset} className="w-full">
        Try again
      </Button>
    </main>
  );
}
