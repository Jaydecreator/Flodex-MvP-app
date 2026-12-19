'use client';

import { useId, useState } from 'react';
import { Button } from '@/components/ui/Button';

type Props = {
  label: string;
  name: string; // form field name; one hidden input per selected item
  suggestions: string[];
  initial: string[];
  max?: number;
  placeholder: string;
  hint?: string;
  error?: string;
};

export function TagPicker({ label, name, suggestions, initial, max = 15, placeholder, hint, error }: Props) {
  const id = useId();
  const [selected, setSelected] = useState<string[]>(initial);
  const [draft, setDraft] = useState('');
  const [msg, setMsg] = useState('');
  const has = (v: string) => selected.some((s) => s.toLowerCase() === v.toLowerCase());

  function add(raw: string) {
    const v = raw.replace(/\s+/g, ' ').trim();
    if (!v) return;
    if (v.length < 2 || v.length > 40) return setMsg('Use 2 to 40 characters.');
    if (has(v)) {
      setDraft('');
      return setMsg('');
    }
    if (selected.length >= max) return setMsg(`You can choose up to ${max}.`);
    setSelected([...selected, v]);
    setDraft('');
    setMsg('');
  }
  const remove = (v: string) => setSelected(selected.filter((s) => s.toLowerCase() !== v.toLowerCase()));
  const open = suggestions.filter((s) => !has(s));

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold">{label}</legend>
      {hint && <p className="text-sm text-muted">{hint}</p>}

      {selected.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label={`Selected: ${label}`}>
          {selected.map((v) => (
            <li key={v} className="inline-flex items-center rounded-full bg-tint pl-3.5 text-sm font-semibold">
              {v}
              <button type="button" onClick={() => remove(v)} aria-label={`Remove ${v}`} className="grid min-h-11 min-w-11 place-items-center rounded-full">
                <span aria-hidden="true">×</span>
              </button>
              <input type="hidden" name={name} value={v} />
            </li>
          ))}
        </ul>
      )}

      <div className="flex gap-2">
        <input
          aria-label={`Add your own: ${label}`}
          value={draft}
          maxLength={40}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add(draft);
            }
          }}
          className="min-h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3.5"
        />
        <Button type="button" variant="outline" onClick={() => add(draft)}>Add</Button>
      </div>

      {open.length > 0 && (
        <div>
          <p id={`${id}-sug`} className="mb-2 text-sm text-muted">Suggestions</p>
          <div className="flex flex-wrap gap-2" role="group" aria-labelledby={`${id}-sug`}>
            {open.map((s) => (
              <button key={s} type="button" onClick={() => add(s)} className="min-h-11 rounded-full border border-line bg-surface px-3.5 text-sm">
                + {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <p role="status" className="min-h-5 text-sm text-danger">{msg || error}</p>
    </fieldset>
  );
}
