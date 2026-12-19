# Flodex

Build with what you have. Find what you’re missing.
Mobile-first community app where people share skills, assets and needs to find people to build with.

**Status: build step 1 of 7.** Done: project foundation, design tokens and components, database schema with
access rules, sign up, log in, log out, password reset. Not built yet (nav shows these as disabled):
profiles and onboarding, feed, media uploads, discover, connections, messaging, notifications, reports, admin.

## Stack
Next.js 15 (App Router, TypeScript) · Tailwind 3 · Supabase (Postgres, Auth, Realtime, RLS) · Cloudflare R2 for media (media step).

## Setup
1. `npm install`
2. Create a project at supabase.com. In **SQL Editor**, run these files in order:
   `supabase/migrations/0001_schema.sql`, `0002_rls.sql`, `0003_seed.sql`.
3. Supabase dashboard, **Authentication → URL Configuration**: set Site URL to `http://localhost:3000` and add
   `http://localhost:3000/auth/callback` to Redirect URLs.
4. Copy `.env.example` to `.env.local` and fill in the project URL and anon key (Project Settings → API).
5. `npm run dev` and open http://localhost:3000

## Scripts
`npm run dev` · `npm run build` · `npm run lint` · `npm run typecheck` · `npm test`

## Notes
- Package versions are caret ranges and were not installed or built where this was written. If `npm install`
  or `npm run build` reports a problem, fix it first; see CLAUDE.md for the verification checklist.
- To test sign-up quickly, turn off **Confirm email** in Supabase Auth settings (development only).
- To make yourself an admin, run in the SQL Editor: `update public.profiles set role = 'admin' where username = 'yourname';`
