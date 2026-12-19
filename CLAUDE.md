# CLAUDE.md: project context for Claude Code

## What this is
Flodex MVP: a mobile-first community app for finding people to build businesses with (skills, assets, needs).
Goal of the MVP is to learn whether people sign up, fill profiles, post, connect and message. Keep it small.
Out of scope for now: AI matching, equity, investor marketplace, CRM, payments, events, incubation.

## Rules
- No fake functionality. Unbuilt features are disabled and labelled, never dead buttons. No mock data in the app.
- Priority order: functionality, simplicity, usability, scalability, security, visual quality.
- Zimbabwe-first: cheap Android phones, patchy data. Keep pages and API responses small; compress images;
  lazy-load; paginate (keyset on created_at, id). Do not autoplay video with sound.
- Limits (file sizes, video length, text lengths) live in `src/lib/config.ts` only.

## Architecture decisions
- Auth: Supabase Auth, email + password. Phone is an optional private field in `profile_private`.
- Authorization is enforced by Postgres RLS (`supabase/migrations/0002_rls.sql`), not just app code. Every new
  table needs RLS enabled plus explicit policies. Clients never get column grants on `role` or `status`.
- Supabase no longer auto-grants Data API access on new public tables. Every new table needs explicit `grant`s to
  `authenticated` (and `service_role`) in the same migration as its RLS policies; a missing grant shows up as error 42501.
- New SQL functions are NOT callable by clients by default (migration 0002 revokes execute). Grant explicitly.
- Privileged work (suspend user, create/confirm media rows, read reported messages) runs server-side with the
  service-role key. That key is server-only: never import it in client code or prefix it with NEXT_PUBLIC_.
- Media: bytes go to object storage (Cloudflare R2) via presigned URLs; Postgres holds metadata only. The server
  creates `media` rows, verifies the uploaded object (size, MIME, magic bytes), then marks them `ready`.
  Keep all provider code behind one module so the provider can change later.
- Conversations use a members table so group chat needs no schema change. 1:1 chats are made only through the
  `start_direct_conversation` RPC.
- Matching is a transparent rules-based prototype (skills, location, looking-for, assets). Label it "prototype".

## Conventions
- TypeScript strict. Server components by default; `'use client'` only where needed. Server actions for forms.
- Validate every input with zod (`src/lib/validation`). Never trust client-supplied ids for ownership.
- A failed data load must never be treated as a suspension: `requireProfile` throws on query errors and only redirects to /auth/suspended when `status = 'suspended'`.
- Redirect targets go through `safeNext`. Colours come from CSS variables / Tailwind tokens, never hex in components.
- Accessibility: labelled inputs, 44px targets, visible focus, text labels alongside colour.

## Verification workflow (run after each feature)
`npm run typecheck && npm run lint && npm test && npm run build`, then test at 360, 390, 430, 768, 1024, 1440px.
Test permissions with two accounts: user B must not read or change user A's data.

## Build order
1 Foundation + auth (done) · 2 Profiles + onboarding (done; photos wait for step 3) · 3 Feed + image/video upload · 4 Comments, reactions,
discover/search, connections · 5 Messaging (with media) + notifications · 6 Reports, admin, analytics ·
7 Tests, security audit, performance, deployment.
