import type { ButtonHTMLAttributes } from 'react';

export type Variant = 'primary' | 'spark' | 'outline' | 'ghost';

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-4 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45';
const variants: Record<Variant, string> = {
  primary: 'border-brand bg-brand text-on-brand',
  spark: 'border-spark bg-spark text-on-spark',
  outline: 'border-line bg-surface text-ink',
  ghost: 'border-transparent bg-transparent text-ink',
};

/** Use on <Link> too: <Link className={buttonClass('outline')}>. */
export const buttonClass = (variant: Variant = 'primary', extra = '') =>
  `${base} ${variants[variant]} ${extra}`.trim();

export function Button({
  variant = 'primary',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button className={buttonClass(variant, className)} {...props} />;
}
