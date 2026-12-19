import { Logo } from '@/components/Logo';

export function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <main id="main" className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <div className="mb-6">
        <Logo />
        <p className="mt-3 text-muted">Build with what you have. Find what you’re missing.</p>
      </div>
      <div className="rounded-2xl border border-line bg-surface p-5">
        <h1 className="font-display text-2xl font-bold">{title}</h1>
        {subtitle && <p className="mt-1 text-muted">{subtitle}</p>}
        <div className="mt-5">{children}</div>
      </div>
    </main>
  );
}

export function FormMessage({ error, message }: { error?: string; message?: string }) {
  if (!error && !message) return null;
  return (
    <p role={error ? 'alert' : 'status'} className={`rounded-xl px-3 py-2 text-sm ${error ? 'bg-spark-tint text-danger' : 'bg-tint'}`}>
      {error ?? message}
    </p>
  );
}
