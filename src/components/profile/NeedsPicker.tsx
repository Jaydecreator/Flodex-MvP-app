// Native checkboxes: keyboard and screen-reader friendly. The tick mark means colour is not the only signal.
export function NeedsPicker({
  needs,
  selected,
  error,
}: {
  needs: { id: number; label: string }[];
  selected: number[];
  error?: string;
}) {
  const chosen = new Set(selected);
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold">I’m looking for</legend>
      <div className="flex flex-wrap gap-2">
        {needs.map((n) => (
          <label key={n.id} className="cursor-pointer">
            <input type="checkbox" name="need" value={n.id} defaultChecked={chosen.has(n.id)} className="peer sr-only" />
            <span className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-4 text-sm peer-checked:border-spark peer-checked:bg-spark-tint peer-checked:font-bold peer-checked:before:mr-1 peer-checked:before:content-['✓'] peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-spark">
              {n.label}
            </span>
          </label>
        ))}
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
    </fieldset>
  );
}
