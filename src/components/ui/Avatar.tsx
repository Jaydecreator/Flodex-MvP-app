import { initials } from '@/lib/utils';

export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      className="grid flex-none place-items-center rounded-full bg-tint font-display font-bold text-brand"
    >
      {initials(name)}
    </span>
  );
}
