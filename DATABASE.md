# Database

Postgres on Supabase. Schema: `supabase/migrations/0001_schema.sql`; access rules: `0002_rls.sql`; starter data: `0003_seed.sql`.

## Relationships
```
auth.users 1─1 profiles 1─0..1 profile_private (phone)
profiles ─< user_skills >─ skills          profiles ─< user_assets >─ assets
profiles ─< user_needs  >─ needs           (needs = fixed "looking for" list)

profiles ─< posts ─< post_media >─ media   posts ─< post_skills >─ skills
posts ─< comments (parent_id for replies)  posts ─< reactions >─ profiles

profiles ─< connections >─ profiles        (one row per pair; status pending/accepted/declined)

conversations ─< conversation_members >─ profiles
conversations ─< messages ( sender, optional media )

profiles ─< notifications        reports (polymorphic target + snapshot)        events (analytics)
```

## Who can do what (enforced by RLS)
| Data | Read | Write |
|---|---|---|
| Profiles | any signed-in user (active accounts) | own safe columns only; never `role`/`status` |
| Phone | owner only | owner only |
| Posts | public posts, own, connections-only posts if connected | own; admin can delete |
| Comments / reactions | whoever can see the post | own; admin can delete comments |
| Media | owner, viewers of the post it is in, members of the conversation it was sent in | server only |
| Connections | the two people | requester creates; only addressee accepts/declines; either can remove |
| Conversations / messages | members only | members send; sender deletes own; chats created via RPC only |
| Notifications | owner | created by triggers only; owner marks read |
| Reports | reporter and admins | reporter creates; admins review |

## Decisions
- Declined connection requests cannot be re-sent (stops repeated unwanted requests).
- Reports store a snapshot of the reported content, so evidence survives deletion.
- Admin cannot read private messages through RLS. Reported messages are read via the snapshot or server-side service role.
- Search uses Postgres full-text (`search` columns) plus trigram indexes on names. No separate search service.
- Shares, post-level skill filters and group chats are schema-ready but not built yet.

- `save_profile_details` (0004) saves profile text, skills, assets and needs in one transaction. Custom skills and assets are shared by every user, so suggestions will need ordering by popularity or moderation once many people add their own.

## Not yet run
These migrations were written without a live Postgres to run them on. Run 0001 to 0004 in order in a fresh Supabase project first and
fix anything the SQL Editor reports before adding data.
