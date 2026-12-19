'use client';

import { Field } from '@/components/ui/Field';
import { TextArea } from '@/components/ui/TextArea';

export type Basics = { full_name: string; headline: string; location: string; bio: string };

export function BasicsFields({ defaults, errors }: { defaults: Basics; errors?: Record<string, string[] | undefined> }) {
  const err = (k: string) => errors?.[k]?.[0];
  return (
    <div className="space-y-4">
      <Field label="Full name" name="full_name" defaultValue={defaults.full_name} autoComplete="name" maxLength={80} required error={err('full_name')} />
      <Field label="What do you do?" name="headline" defaultValue={defaults.headline} placeholder="Refrigeration technician" maxLength={120} hint="Your trade, job, or what you’re building." error={err('headline')} />
      <Field label="Location" name="location" defaultValue={defaults.location} placeholder="Kwekwe, Zimbabwe" autoComplete="address-level2" maxLength={80} error={err('location')} />
      <TextArea label="Short bio" name="bio" defaultValue={defaults.bio} maxLength={500} rows={4} placeholder="A few lines about you and what you want to build." error={err('bio')} />
    </div>
  );
}
