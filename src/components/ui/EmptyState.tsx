export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-6 text-center">
      <h2 className="font-display text-lg font-bold">{title}</h2>
      {children && <p className="mt-1 text-muted">{children}</p>}
    </div>
  );
}
