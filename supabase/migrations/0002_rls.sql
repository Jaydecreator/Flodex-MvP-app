-- Row Level Security: the database itself enforces who can read and write what.
-- Anything not allowed by a policy below is denied. Admin write actions that need
-- more power (suspend user, read reported messages) run server-side with the service-role key.

alter table public.profiles             enable row level security;
alter table public.profile_private      enable row level security;
alter table public.skills               enable row level security;
alter table public.assets               enable row level security;
alter table public.needs                enable row level security;
alter table public.user_skills          enable row level security;
alter table public.user_assets          enable row level security;
alter table public.user_needs           enable row level security;
alter table public.media                enable row level security;
alter table public.posts                enable row level security;
alter table public.post_media           enable row level security;
alter table public.post_skills          enable row level security;
alter table public.comments             enable row level security;
alter table public.reactions            enable row level security;
alter table public.connections          enable row level security;
alter table public.conversations        enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages             enable row level security;
alter table public.notifications        enable row level security;
alter table public.reports              enable row level security;
alter table public.events               enable row level security;

-- ---------- profiles ----------
create policy profiles_select on public.profiles for select to authenticated
  using (status = 'active' or id = (select auth.uid()) or public.is_admin());
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy profile_private_own on public.profile_private for all to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- ---------- taxonomy ----------
create policy skills_select on public.skills for select to authenticated using (true);
create policy skills_insert on public.skills for insert to authenticated
  with check (created_by = (select auth.uid()) and public.is_active());
create policy assets_select on public.assets for select to authenticated using (true);
create policy assets_insert on public.assets for insert to authenticated
  with check (created_by = (select auth.uid()) and public.is_active());
create policy needs_select on public.needs for select to authenticated using (true);

create policy user_skills_select on public.user_skills for select to authenticated using (true);
create policy user_skills_write on public.user_skills for insert to authenticated with check (user_id = (select auth.uid()));
create policy user_skills_delete on public.user_skills for delete to authenticated using (user_id = (select auth.uid()));

create policy user_assets_select on public.user_assets for select to authenticated using (true);
create policy user_assets_write on public.user_assets for insert to authenticated with check (user_id = (select auth.uid()));
create policy user_assets_update on public.user_assets for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy user_assets_delete on public.user_assets for delete to authenticated using (user_id = (select auth.uid()));

create policy user_needs_select on public.user_needs for select to authenticated using (true);
create policy user_needs_write on public.user_needs for insert to authenticated with check (user_id = (select auth.uid()));
create policy user_needs_delete on public.user_needs for delete to authenticated using (user_id = (select auth.uid()));

-- ---------- media (read-only for clients; server creates rows) ----------
create policy media_select on public.media for select to authenticated using (public.can_view_media(id));

-- ---------- posts ----------
create policy posts_select on public.posts for select to authenticated using (
  public.is_admin()
  or author_id = (select auth.uid())
  or (status = 'published' and (visibility = 'public' or public.are_connected(author_id)))
);
create policy posts_insert on public.posts for insert to authenticated
  with check (author_id = (select auth.uid()) and public.is_active());
create policy posts_update_own on public.posts for update to authenticated
  using (author_id = (select auth.uid())) with check (author_id = (select auth.uid()));
create policy posts_delete on public.posts for delete to authenticated
  using (author_id = (select auth.uid()) or public.is_admin());

-- Child rows follow the parent post's visibility (the subquery is itself filtered by posts RLS).
create policy post_media_select on public.post_media for select to authenticated
  using (exists (select 1 from public.posts p where p.id = post_id));
create policy post_media_insert on public.post_media for insert to authenticated with check (
  exists (select 1 from public.posts p where p.id = post_id and p.author_id = (select auth.uid()))
  and exists (select 1 from public.media m where m.id = media_id and m.owner_id = (select auth.uid()) and m.status = 'ready')
);
create policy post_media_delete on public.post_media for delete to authenticated
  using (exists (select 1 from public.posts p where p.id = post_id and p.author_id = (select auth.uid())));

create policy post_skills_select on public.post_skills for select to authenticated
  using (exists (select 1 from public.posts p where p.id = post_id));
create policy post_skills_insert on public.post_skills for insert to authenticated
  with check (exists (select 1 from public.posts p where p.id = post_id and p.author_id = (select auth.uid())));
create policy post_skills_delete on public.post_skills for delete to authenticated
  using (exists (select 1 from public.posts p where p.id = post_id and p.author_id = (select auth.uid())));

-- ---------- comments & reactions ----------
create policy comments_select on public.comments for select to authenticated
  using (exists (select 1 from public.posts p where p.id = post_id));
create policy comments_insert on public.comments for insert to authenticated with check (
  author_id = (select auth.uid()) and public.is_active()
  and exists (select 1 from public.posts p where p.id = post_id)
);
create policy comments_delete on public.comments for delete to authenticated
  using (author_id = (select auth.uid()) or public.is_admin());

create policy reactions_select on public.reactions for select to authenticated
  using (exists (select 1 from public.posts p where p.id = post_id));
create policy reactions_insert on public.reactions for insert to authenticated with check (
  user_id = (select auth.uid()) and public.is_active()
  and exists (select 1 from public.posts p where p.id = post_id)
);
create policy reactions_delete on public.reactions for delete to authenticated using (user_id = (select auth.uid()));

-- ---------- connections ----------
create policy connections_select on public.connections for select to authenticated
  using (requester_id = (select auth.uid()) or addressee_id = (select auth.uid()));
create policy connections_insert on public.connections for insert to authenticated
  with check (requester_id = (select auth.uid()) and status = 'pending' and public.is_active());
create policy connections_respond on public.connections for update to authenticated
  using (addressee_id = (select auth.uid()) and status = 'pending')
  with check (addressee_id = (select auth.uid()) and status in ('accepted','declined'));
create policy connections_delete on public.connections for delete to authenticated
  using (requester_id = (select auth.uid()) or addressee_id = (select auth.uid()));

-- ---------- messaging (conversations are created only through start_direct_conversation) ----------
create policy conversations_select on public.conversations for select to authenticated using (public.is_member(id));
create policy members_select on public.conversation_members for select to authenticated using (public.is_member(conversation_id));
create policy members_mark_read on public.conversation_members for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy messages_select on public.messages for select to authenticated using (public.is_member(conversation_id));
create policy messages_insert on public.messages for insert to authenticated with check (
  sender_id = (select auth.uid()) and public.is_active() and public.is_member(conversation_id)
  and (media_id is null or exists (
    select 1 from public.media m where m.id = media_id and m.owner_id = (select auth.uid()) and m.status = 'ready'))
);
create policy messages_delete_own on public.messages for delete to authenticated using (sender_id = (select auth.uid()));

-- ---------- notifications ----------
create policy notifications_select on public.notifications for select to authenticated using (user_id = (select auth.uid()));
create policy notifications_mark_read on public.notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy notifications_delete on public.notifications for delete to authenticated using (user_id = (select auth.uid()));

-- ---------- reports ----------
create policy reports_insert on public.reports for insert to authenticated
  with check (reporter_id = (select auth.uid()) and public.is_active());
create policy reports_select on public.reports for select to authenticated
  using (reporter_id = (select auth.uid()) or public.is_admin());
create policy reports_admin_update on public.reports for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- events (analytics) ----------
create policy events_insert on public.events for insert to authenticated with check (user_id = (select auth.uid()));
create policy events_admin_select on public.events for select to authenticated using (public.is_admin());

-- =====================================================================
-- PRIVILEGES: defence in depth on top of RLS
-- =====================================================================
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
alter default privileges in schema public revoke all on tables from anon;

-- Users may only change their own safe profile columns. role and status are never client-writable.
revoke insert, update, delete on public.profiles from authenticated;
grant update (username, full_name, avatar_key, cover_key, headline, bio, location, onboarding_completed_at)
  on public.profiles to authenticated;

revoke insert, update, delete on public.media, public.conversations, public.needs from authenticated;
revoke insert, delete on public.conversation_members from authenticated;
revoke update on public.conversation_members from authenticated;
grant update (last_read_at) on public.conversation_members to authenticated;

revoke insert on public.notifications from authenticated;
revoke update on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;

revoke update on public.posts from authenticated;
grant update (body, kind, visibility) on public.posts to authenticated;
revoke update on public.comments, public.reactions, public.messages from authenticated;
revoke update on public.connections from authenticated;
grant update (status) on public.connections to authenticated;
revoke update, delete on public.reports, public.events from authenticated;
grant update (status, reviewed_by) on public.reports to authenticated;

-- Functions: nothing is callable by clients unless listed here (notify and trigger functions stay internal).
revoke execute on all functions in schema public from public, anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

grant execute on function
  public.is_admin(), public.is_active(), public.are_connected(uuid), public.is_member(uuid),
  public.can_view_media(uuid), public.start_direct_conversation(uuid),
  public.touch_last_seen(), public.admin_stats()
  to authenticated;
grant execute on function public.username_available(text) to anon, authenticated;
