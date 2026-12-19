'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { saveProfile } from '@/app/(app)/profile/actions';
import type { FormState } from '@/app/auth/actions';
import { FormMessage } from '@/components/auth/AuthShell';
import { buttonClass } from '@/components/ui/Button';
import { SubmitButton } from '@/components/ui/SubmitButton';
import type { Options, ProfileData } from '@/lib/profile';
import { BasicsFields } from './BasicsFields';
import { NeedsPicker } from './NeedsPicker';
import { TagPicker } from './TagPicker';

const card = 'rounded-2xl border border-line bg-surface p-4';

export function ProfileEditForm({ me, options }: { me: ProfileData; options: Options }) {
  const [state, action] = useActionState<FormState, FormData>(saveProfile, {});
  const err = (k: string) => state.fieldErrors?.[k]?.[0];
  return (
    <form action={action} noValidate className="space-y-4">
      <FormMessage error={state.error} />
      <div className={card}>
        <p className="mb-4 text-sm text-muted">Your username is <b>@{me.username}</b>. Usernames can’t be changed yet.</p>
        <BasicsFields defaults={{ full_name: me.full_name, headline: me.headline, location: me.location, bio: me.bio }} errors={state.fieldErrors} />
      </div>
      <div className={card}>
        <TagPicker label="Skills" name="skills" suggestions={options.skills} initial={me.skills} placeholder="Add another skill" error={err('skills')} />
      </div>
      <div className={card}>
        <TagPicker label="Assets" name="assets" suggestions={options.assets} initial={me.assets} placeholder="Add another asset" error={err('assets')} />
      </div>
      <div className={card}>
        <NeedsPicker needs={options.needs} selected={me.need_ids} error={err('need_ids')} />
      </div>
      <div className="flex gap-3">
        <Link href="/profile" className={buttonClass('outline')}>Cancel</Link>
        <SubmitButton className="flex-1">Save changes</SubmitButton>
      </div>
    </form>
  );
}
