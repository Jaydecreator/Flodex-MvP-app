'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import { saveProfile } from '@/app/(app)/profile/actions';
import type { FormState } from '@/app/auth/actions';
import { FormMessage } from '@/components/auth/AuthShell';
import { Button } from '@/components/ui/Button';
import { SubmitButton } from '@/components/ui/SubmitButton';
import type { Options, ProfileData } from '@/lib/profile';
import { BasicsFields } from './BasicsFields';
import { NeedsPicker } from './NeedsPicker';
import { TagPicker } from './TagPicker';

const STEPS = ['Your profile', 'Your skills', 'What you have', 'What you’re looking for', 'You’re in'];
const STEP_OF: Record<string, number> = { full_name: 0, headline: 0, location: 0, bio: 0, skills: 1, assets: 2, need_ids: 3 };

export function OnboardingWizard({ me, options }: { me: ProfileData; options: Options }) {
  const [step, setStep] = useState(0);
  const [state, action] = useActionState<FormState, FormData>(saveProfile, {});
  const heading = useRef<HTMLHeadingElement>(null);
  const last = STEPS.length - 1;
  const err = (k: string) => state.fieldErrors?.[k]?.[0];

  useEffect(() => {
    heading.current?.focus();
  }, [step]);

  // If the server rejects something, jump to the step that has the problem.
  useEffect(() => {
    const first = state.fieldErrors && Object.keys(state.fieldErrors).find((k) => state.fieldErrors?.[k]);
    if (first) setStep(STEP_OF[first] ?? 0);
  }, [state]);

  return (
    <form
      action={action}
      noValidate
      onKeyDown={(e) => {
        // Enter should never submit before the last step.
        if (e.key === 'Enter' && step < last && (e.target as HTMLElement).tagName === 'INPUT') e.preventDefault();
      }}
    >
      <div
        role="progressbar"
        aria-label="Onboarding progress"
        aria-valuemin={1}
        aria-valuemax={STEPS.length}
        aria-valuenow={step + 1}
        className="h-1.5 overflow-hidden rounded-full bg-line"
      >
        <div className="h-full bg-brand transition-[width]" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
      </div>
      <p className="mt-2 text-sm text-muted">Step {step + 1} of {STEPS.length}</p>
      <h2 ref={heading} tabIndex={-1} className="mb-4 font-display text-xl font-bold outline-none">{STEPS[step]}</h2>
      <FormMessage error={state.error} />

      <section hidden={step !== 0} className="space-y-4">
        <p className="text-sm text-muted">Your username is <b>@{me.username}</b>.</p>
        <BasicsFields
          defaults={{ full_name: me.full_name, headline: me.headline, location: me.location, bio: me.bio }}
          errors={state.fieldErrors}
        />
        <p className="text-sm text-muted">Profile photos arrive in a later step. For now your initials are shown.</p>
      </section>

      <section hidden={step !== 1}>
        <TagPicker label="What can you do?" name="skills" suggestions={options.skills} initial={me.skills} placeholder="Add another skill" hint="Pick up to 15, or add your own. You can skip this and come back later." error={err('skills')} />
      </section>

      <section hidden={step !== 2}>
        <TagPicker label="What do you have?" name="assets" suggestions={options.assets} initial={me.assets} placeholder="Add another asset" hint="Tools, equipment, a vehicle, space, capital. You can skip this too." error={err('assets')} />
      </section>

      <section hidden={step !== 3}>
        <NeedsPicker needs={options.needs} selected={me.need_ids} error={err('need_ids')} />
      </section>

      <section hidden={step !== last} className="space-y-3">
        <p>Your profile is ready. People will be able to find you by what you can do and what you have.</p>
        <input type="hidden" name="complete" value="1" />
      </section>

      <div className="mt-6 flex gap-3">
        <Button type="button" variant="outline" onClick={() => setStep(step - 1)} disabled={step === 0}>Back</Button>
        {step < last ? (
          <Button type="button" className="flex-1" onClick={() => setStep(step + 1)}>Next</Button>
        ) : (
          <SubmitButton variant="spark" className="flex-1">Enter Flodex</SubmitButton>
        )}
      </div>
    </form>
  );
}
