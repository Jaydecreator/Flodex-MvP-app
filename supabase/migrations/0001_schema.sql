-- Flodex MVP schema. Run in order: 0001 -> 0002 -> 0003.
-- Auth users live in Supabase's auth.users; public.profiles is the app's user record.

create extension if not exists pg_trgm;

create function public.set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ---------- PEOPLE ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,30}$'),
  full_name text not null check (char_length(full_name) between 1 and 80),
  avatar_key text,
  cover_key text,
  headline text check (char_length(headline) <= 120),
  bio text check (char_length(bio) <= 500),
  location text check (char_length(location) <= 80),
  role text not null default 'member' check (role in ('member','admin')),
  status text not null default 'active' check (status in ('active','suspended')),
  onboarding_completed_at timestamptz,
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search tsvector generated always as (
    to_tsvector('simple', coalesce(full_name,'') || ' ' || username || ' ' || coalesce(headline,'') || ' ' || coalesce(location,''))
  ) stored
);
create index profiles_search_idx on public.profiles using gin (search);
create index profiles_name_trgm_idx on public.profiles using gin ((full_name || ' ' || username) gin_trgm_ops);
create trigger profiles_updated before update on public.profiles for each row execute function public.set_updated_at();

-- Private fields live apart so they can never leak through public profile queries.
create table public.profile_private (
  id uuid primary key references public.profiles(id) on delete cascade,
  phone text check (phone ~ '^\+?[0-9 ]{7,20}$')
);

-- ---------- SKILLS / ASSETS / NEEDS (many-to-many, ready for matching) ----------
create table public.skills (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 2 and 40),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create unique index skills_name_key on public.skills (lower(name));

create table public.assets (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 2 and 40),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create unique index assets_name_key on public.assets (lower(name));

-- "Looking for" options are a fixed list managed by admins.
create table public.needs (
  id bigint generated always as identity primary key,
  label text not null unique
);

create table public.user_skills (
  user_id uuid not null references public.profiles(id) on delete cascade,
  skill_id bigint not null references public.skills(id) on delete cascade,
  primary key (user_id, skill_id)
);
create index user_skills_skill_idx on public.user_skills (skill_id);

create table public.user_assets (
  user_id uuid not null references public.profiles(id) on delete cascade,
  asset_id bigint not null references public.assets(id) on delete cascade,
  note text check (char_length(note) <= 100),
  primary key (user_id, asset_id)
);
create index user_assets_asset_idx on public.user_assets (asset_id);

create table public.user_needs (
  user_id uuid not null references public.profiles(id) on delete cascade,
  need_id bigint not null references public.needs(id) on delete cascade,
  primary key (user_id, need_id)
);
create index user_needs_need_idx on public.user_needs (need_id);

-- ---------- MEDIA (files live in object storage; this table holds metadata only) ----------
-- Rows are created and confirmed by the server only (it checks the real uploaded file).
create table public.media (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('image','video')),
  object_key text not null unique,
  thumb_key text,
  mime text not null,
  size_bytes bigint not null check (size_bytes > 0),
  width int,
  height int,
  duration_seconds numeric(7,2),
  status text not null default 'pending' check (status in ('pending','ready','failed')),
  created_at timestamptz not null default now()
);
create index media_owner_idx on public.media (owner_id);

-- ---------- POSTS ----------
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null default '' check (char_length(body) <= 2000),
  kind text not null default 'update'
    check (kind in ('update','skill','asset','capital','opportunity','business')),
  visibility text not null default 'public' check (visibility in ('public','connections')),
  status text not null default 'published' check (status in ('published','removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search tsvector generated always as (to_tsvector('simple', body)) stored
);
create index posts_feed_idx on public.posts (created_at desc, id desc) where status = 'published';
create index posts_author_idx on public.posts (author_id, created_at desc);
create index posts_search_idx on public.posts using gin (search);
create trigger posts_updated before update on public.posts for each row execute function public.set_updated_at();

create table public.post_media (
  post_id uuid not null references public.posts(id) on delete cascade,
  media_id uuid not null references public.media(id) on delete cascade,
  position smallint not null default 0,
  primary key (post_id, media_id)
);

create table public.post_skills (
  post_id uuid not null references public.posts(id) on delete cascade,
  skill_id bigint not null references public.skills(id) on delete cascade,
  primary key (post_id, skill_id)
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  parent_id uuid references public.comments(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index comments_post_idx on public.comments (post_id, created_at);

create table public.reactions (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null default 'like' check (type in ('like')),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- ---------- CONNECTIONS ----------
create table public.connections (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted','declined')),
  created_at timestamptz not null default now(),
  check (requester_id <> addressee_id)
);
-- One row per pair, whichever direction. A declined request cannot be re-sent (anti-harassment).
create unique index connections_pair_key
  on public.connections (least(requester_id, addressee_id), greatest(requester_id, addressee_id));
create index connections_addressee_idx on public.connections (addressee_id, status);

-- ---------- MESSAGING ----------
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  direct_key text unique,            -- 'smallerId:largerId' for 1:1 chats; NULL for future group chats
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now()
);

create table public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  last_read_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);
create index conversation_members_user_idx on public.conversation_members (user_id);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null default 'text' check (kind in ('text','image','video')),
  body text check (char_length(body) <= 2000),
  media_id uuid references public.media(id) on delete set null,
  created_at timestamptz not null default now(),
  check (
    (kind = 'text' and char_length(coalesce(body,'')) > 0)
    or (kind in ('image','video') and media_id is not null)
  )
);
create index messages_conv_idx on public.messages (conversation_id, created_at desc);

-- ---------- NOTIFICATIONS / REPORTS / ANALYTICS ----------
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  type text not null,   -- message | comment | reaction | connection_request | connection_accepted (more later)
  entity_type text,
  entity_id uuid,
  data jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);
create index notifications_unread_idx on public.notifications (user_id) where read_at is null;

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null check (target_type in ('user','post','comment','message')),
  target_id uuid not null,
  reason text not null check (reason in ('spam','scam','harassment','fake_account','inappropriate','fraud','other')),
  details text check (char_length(details) <= 1000),
  snapshot jsonb,       -- copy of the reported content, so evidence survives deletion
  status text not null default 'open' check (status in ('open','reviewed','dismissed')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (reporter_id, target_type, target_id)
);
create index reports_status_idx on public.reports (status, created_at desc);

create table public.events (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles(id) on delete set null,
  name text not null check (char_length(name) between 1 and 60),
  props jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index events_name_idx on public.events (name, created_at desc);

-- ---------- HELPER FUNCTIONS (used by RLS policies) ----------
create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin' and status = 'active')
$$;

create function public.is_active() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = auth.uid() and status = 'active')
$$;

create function public.are_connected(other uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.connections c
    where c.status = 'accepted'
      and ((c.requester_id = auth.uid() and c.addressee_id = other)
        or (c.addressee_id = auth.uid() and c.requester_id = other))
  )
$$;

create function public.is_member(cid uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.conversation_members where conversation_id = cid and user_id = auth.uid())
$$;

create function public.can_view_media(mid uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.media m
    where m.id = mid and (
      m.owner_id = auth.uid()
      or public.is_admin()
      or exists (
        select 1 from public.post_media pm join public.posts p on p.id = pm.post_id
        where pm.media_id = m.id and p.status = 'published'
          and (p.visibility = 'public' or p.author_id = auth.uid() or public.are_connected(p.author_id))
      )
      or exists (
        select 1 from public.messages ms join public.conversation_members cm on cm.conversation_id = ms.conversation_id
        where ms.media_id = m.id and cm.user_id = auth.uid()
      )
    )
  )
$$;

-- ---------- RPCs ----------
create function public.username_available(u text) returns boolean language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from public.profiles where username = lower(u))
$$;

create function public.touch_last_seen() returns void language sql security definer set search_path = '' as $$
  update public.profiles set last_seen_at = now() where id = auth.uid()
$$;

-- Creates (or returns) the 1:1 conversation with another user, atomically.
create function public.start_direct_conversation(other uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); k text; cid uuid;
begin
  if me is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  if other is null or other = me then raise exception 'invalid recipient' using errcode = '22023'; end if;
  if not public.is_active() then raise exception 'account suspended' using errcode = '42501'; end if;
  if not exists (select 1 from public.profiles where id = other and status = 'active') then
    raise exception 'recipient unavailable' using errcode = '22023';
  end if;
  k := least(me::text, other::text) || ':' || greatest(me::text, other::text);
  select id into cid from public.conversations where direct_key = k;
  if cid is null then
    insert into public.conversations (direct_key) values (k) on conflict (direct_key) do nothing returning id into cid;
    if cid is null then select id into cid from public.conversations where direct_key = k; end if;
    insert into public.conversation_members (conversation_id, user_id) values (cid, me), (cid, other) on conflict do nothing;
  end if;
  return cid;
end $$;

create function public.admin_stats() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'forbidden' using errcode = '42501'; end if;
  return jsonb_build_object(
    'users_total',    (select count(*) from public.profiles),
    'users_new_7d',   (select count(*) from public.profiles where created_at > now() - interval '7 days'),
    'users_active_7d',(select count(*) from public.profiles where last_seen_at > now() - interval '7 days'),
    'posts_total',    (select count(*) from public.posts where status = 'published'),
    'messages_total', (select count(*) from public.messages),
    'connections_total', (select count(*) from public.connections where status = 'accepted'),
    'reports_open',   (select count(*) from public.reports where status = 'open')
  );
end $$;

-- ---------- TRIGGERS ----------
-- New auth user -> profile (+ optional private phone). Invalid usernames fail signup; the app validates first.
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
declare
  uname text := lower(coalesce(new.raw_user_meta_data->>'username', ''));
  fname text := btrim(coalesce(new.raw_user_meta_data->>'full_name', ''));
  ph text := nullif(btrim(coalesce(new.raw_user_meta_data->>'phone', '')), '');
begin
  insert into public.profiles (id, username, full_name) values (new.id, uname, fname);
  if ph is not null then insert into public.profile_private (id, phone) values (new.id, ph); end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- Internal notification writer. Never callable by clients (see 0002 grants).
create function public.notify(_user uuid, _actor uuid, _type text, _entity_type text, _entity uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if _user is null or _user = _actor then return; end if;
  insert into public.notifications (user_id, actor_id, type, entity_type, entity_id)
  values (_user, _actor, _type, _entity_type, _entity);
end $$;

create function public.on_comment_created() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform public.notify((select author_id from public.posts where id = new.post_id), new.author_id, 'comment', 'post', new.post_id);
  return new;
end $$;
create trigger comments_notify after insert on public.comments for each row execute function public.on_comment_created();

create function public.on_reaction_created() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform public.notify((select author_id from public.posts where id = new.post_id), new.user_id, 'reaction', 'post', new.post_id);
  return new;
end $$;
create trigger reactions_notify after insert on public.reactions for each row execute function public.on_reaction_created();

create function public.on_connection_change() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    perform public.notify(new.addressee_id, new.requester_id, 'connection_request', 'connection', new.id);
  elsif new.status = 'accepted' and old.status <> 'accepted' then
    perform public.notify(new.requester_id, new.addressee_id, 'connection_accepted', 'connection', new.id);
  end if;
  return new;
end $$;
create trigger connections_notify after insert or update of status on public.connections for each row execute function public.on_connection_change();

-- New message: bump conversation, and notify others (one unread message-notification per conversation).
create function public.on_message_created() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.conversations set last_message_at = new.created_at where id = new.conversation_id;
  insert into public.notifications (user_id, actor_id, type, entity_type, entity_id)
  select cm.user_id, new.sender_id, 'message', 'conversation', new.conversation_id
  from public.conversation_members cm
  where cm.conversation_id = new.conversation_id and cm.user_id <> new.sender_id
    and not exists (
      select 1 from public.notifications n
      where n.user_id = cm.user_id and n.type = 'message' and n.entity_id = new.conversation_id and n.read_at is null
    );
  return new;
end $$;
create trigger messages_after_insert after insert on public.messages for each row execute function public.on_message_created();

-- Reports keep a copy of what was reported.
create function public.capture_report_snapshot() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.target_type = 'post' then
    select jsonb_build_object('author_id', author_id, 'body', body) into new.snapshot from public.posts where id = new.target_id;
  elsif new.target_type = 'comment' then
    select jsonb_build_object('author_id', author_id, 'body', body) into new.snapshot from public.comments where id = new.target_id;
  elsif new.target_type = 'message' then
    select jsonb_build_object('author_id', sender_id, 'body', body, 'kind', kind) into new.snapshot from public.messages where id = new.target_id;
  elsif new.target_type = 'user' then
    select jsonb_build_object('username', username, 'full_name', full_name) into new.snapshot from public.profiles where id = new.target_id;
  end if;
  return new;
end $$;
create trigger reports_snapshot before insert on public.reports for each row execute function public.capture_report_snapshot();
