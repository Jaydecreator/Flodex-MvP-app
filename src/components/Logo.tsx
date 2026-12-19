export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="Flodex logo">
      <rect width="48" height="48" rx="12" fill="#0F4C5C" />
      <rect x="14" y="10" width="6" height="28" rx="3" fill="#fff" />
      <rect x="14" y="10" width="20" height="6" rx="3" fill="#fff" />
      <rect x="14" y="21" width="13" height="6" rx="3" fill="#fff" />
      <circle cx="35" cy="24" r="4" fill="#F2B134" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2 font-display text-[22px] font-bold">
      <LogoMark />
      Flodex
    </span>
  );
}
