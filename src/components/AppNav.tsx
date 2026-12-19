'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon, type IconName } from './Icon';

// ready:false items are built in later steps. They render disabled and labelled, never as dead links.
const ITEMS: { href: string; label: string; icon: IconName; ready: boolean }[] = [
  { href: '/home', label: 'Home', icon: 'home', ready: true },
  { href: '/discover', label: 'Discover', icon: 'search', ready: false },
  { href: '/create', label: 'Create', icon: 'plus', ready: false },
  { href: '/messages', label: 'Messages', icon: 'chat', ready: false },
  { href: '/profile', label: 'Profile', icon: 'user', ready: false },
];

const item =
  'flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl text-xs nav:flex-none nav:flex-row nav:justify-start nav:gap-3 nav:px-3.5 nav:text-base';

export function AppNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 flex justify-around border-t border-line bg-surface px-1 pb-[calc(6px+env(safe-area-inset-bottom,0px))] pt-1.5 nav:inset-y-0 nav:right-auto nav:w-[220px] nav:flex-col nav:justify-start nav:gap-1 nav:border-r nav:border-t-0 nav:px-3 nav:pt-[84px]"
    >
      {ITEMS.map(({ href, label, icon, ready }) =>
        ready ? (
          <Link
            key={href}
            href={href}
            aria-current={pathname.startsWith(href) ? 'page' : undefined}
            className={`${item} ${pathname.startsWith(href) ? 'font-bold text-brand' : 'text-muted'}`}
          >
            <Icon name={icon} />
            {label}
          </Link>
        ) : (
          <span key={href} aria-disabled="true" title="Coming in a later build step" className={`${item} text-muted opacity-50`}>
            <Icon name={icon} />
            {label}
          </span>
        ),
      )}
    </nav>
  );
}
