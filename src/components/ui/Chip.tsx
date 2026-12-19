// The text label (Skill / Has / Looking for) means colour is never the only signal.
const styles = {
  skill: 'border-transparent bg-tint',
  asset: 'border-line bg-transparent',
  need: 'border-spark bg-spark-tint',
} as const;
const labels = { skill: 'Skill', asset: 'Has', need: 'Looking for' } as const;

export function Chip({ kind, children }: { kind: keyof typeof styles; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[13px] ${styles[kind]}`}>
      <small className="font-bold text-muted">{labels[kind]}</small>
      {children}
    </span>
  );
}
