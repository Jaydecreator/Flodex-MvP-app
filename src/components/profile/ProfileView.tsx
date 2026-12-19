import Link from 'next/link';
import { Avatar } from '@/components/ui/Avatar';
import { Button, buttonClass } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import type { ProfileData } from '@/lib/profile';

function Section({ title, empty, children }: { title: string; empty?: React.ReactNode; children?: React.ReactNode }) {
  if (!children && !empty) return null;
  return (
    <section className="mt-5">
      <h2 className="text-sm font-semibold text-muted">{title}</h2>
      <div className="mt-2 flex flex-wrap gap-1.5">{children ?? empty}</div>
    </section>
  );
}

export function ProfileView({ p, isOwn }: { p: ProfileData; isOwn: boolean }) {
  const addLink = (label: string) => (
    <Link href="/profile/edit" className="text-sm font-semibold underline">{label}</Link>
  );
  const since = new Date(p.created_at).toLocaleDateString('en', { month: 'long', year: 'numeric' });
  return (
    <article className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="h-28 bg-brand" aria-hidden="true" />
      <div className="px-4 pb-5">
        <div className="-mt-11 inline-block rounded-full border-4 border-surface bg-surface">
          <Avatar name={p.full_name} size={84} />
        </div>
        <h1 className="mt-2 font-display text-[22px] font-bold">{p.full_name}</h1>
        <p className="text-muted">@{p.username}{p.location && ` · ${p.location}`}</p>
        {p.headline && <p className="mt-1 font-semibold">{p.headline}</p>}
        {p.bio && <p className="mt-3 whitespace-pre-line">{p.bio}</p>}
        <p className="mt-3 text-sm text-muted">Member since {since}</p>

        <Section title="Skills" empty={isOwn ? addLink('Add your skills') : undefined}>
          {p.skills.length > 0 ? p.skills.map((s) => <Chip key={s} kind="skill">{s}</Chip>) : undefined}
        </Section>
        <Section title="Assets" empty={isOwn ? addLink('Add what you have') : undefined}>
          {p.assets.length > 0 ? p.assets.map((a) => <Chip key={a} kind="asset">{a}</Chip>) : undefined}
        </Section>
        <Section title="Looking for" empty={isOwn ? addLink('Say what you’re looking for') : undefined}>
          {p.needs.length > 0 ? p.needs.map((n) => <Chip key={n} kind="need">{n}</Chip>) : undefined}
        </Section>

        <div className="mt-6 flex flex-wrap gap-3">
          {isOwn ? (
            <Link href="/profile/edit" className={buttonClass('primary')}>Edit profile</Link>
          ) : (
            <>
              <Button disabled title="Messaging arrives in a later build step">Message · soon</Button>
              <Button variant="outline" disabled title="Connections arrive in a later build step">Connect · soon</Button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
