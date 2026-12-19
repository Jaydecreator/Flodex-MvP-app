'use client';

import { useId, useState, type TextareaHTMLAttributes } from 'react';

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; error?: string; hint?: string };

export function TextArea({ label, error, hint, maxLength, defaultValue = '', className = '', ...rest }: Props) {
  const id = useId();
  const [len, setLen] = useState(String(defaultValue).length);
  const describedBy = [error ? `${id}-err` : null, hint ? `${id}-hint` : null].filter(Boolean).join(' ');
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-semibold">{label}</label>
      <textarea
        id={id}
        maxLength={maxLength}
        defaultValue={defaultValue}
        onChange={(e) => setLen(e.target.value.length)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        className={`min-h-[110px] w-full resize-y rounded-xl border bg-surface px-3.5 py-2.5 ${error ? 'border-danger' : 'border-line'} ${className}`}
        {...rest}
      />
      <div className="flex justify-between gap-2 text-sm">
        <span>
          {hint && !error && <span id={`${id}-hint`} className="text-muted">{hint}</span>}
          {error && <span id={`${id}-err`} role="alert" className="text-danger">{error}</span>}
        </span>
        {maxLength && <span className="text-xs text-muted">{len}/{maxLength}</span>}
      </div>
    </div>
  );
}
