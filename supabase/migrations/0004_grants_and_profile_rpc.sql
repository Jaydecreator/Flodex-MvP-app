-- 0004: explicit grants + the profile save function.
-- Supabase no longer grants Data API access to new public tables automatically, so every
-- table a signed-in user touches is granted here. RLS (0002) still decides which ROWS they can use.
-- Safe to run on projects that already had the old defaults.

grant usage on schema public to anon, authenticated, service_role;

-- Server-side (service role) needs everything.
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

-- Signed-in users: read, plus writes only where an RLS policy exists.
grant select on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

grant insert, update, delete on public.profile_private to authenticated;
grant insert on public.skills, public.assets to authenticated;
grant insert, delete on public.user_skills, public.user_needs to authenticated;
grant insert, update, delete on public.user_assets to authenticated;
grant insert, delete on public.posts, public.post_media, public.post_skills,
  public.comments, public.reactions, public.connections, public.messages to authenticated;
grant delete on public.notifications to authenticated;
grant insert on public.reports, public.events to authenticated;
-- Column-level update grants (profiles, posts, connections, notifications, reports,
-- conversation_members) were set in 0002 and are unchanged.

grant execute on function public.username_available(text) to anon, authenticated;

-- Saves everything the onboarding and edit-profile screens collect, atomically.
-- Skills and assets are matched case-insensitively; unknown names are created once and shared.
create function public.save_profile_details(
  p_full_name text, p_headline text, p_location text, p_bio text,
  p_skills text[], p_assets text[], p_need_ids bigint[], p_complete boolean
) returns void language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); n text;
begin
  if me is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  if not public.is_active() then raise exception 'account suspended' using errcode = '42501'; end if;
  if coalesce(array_length(p_skills, 1), 0) > 15
     or coalesce(array_length(p_assets, 1), 0) > 15
     or coalesce(array_length(p_need_ids, 1), 0) > 8 then
    raise exception 'too many items' using errcode = '22023';
  end if;

  update public.profiles set
    full_name = btrim(p_full_name),
    headline = nullif(btrim(coalesce(p_headline, '')), ''),
    location = nullif(btrim(coalesce(p_location, '')), ''),
    bio = nullif(btrim(coalesce(p_bio, '')), ''),
    onboarding_completed_at = case when p_complete then coalesce(onboarding_completed_at, now())
                                   else onboarding_completed_at end
  where id = me;

  delete from public.user_skills where user_id = me;
  foreach n in array coalesce(p_skills, '{}') loop
    n := regexp_replace(btrim(n), '\s+', ' ', 'g');
    if char_length(n) not between 2 and 40 then raise exception 'invalid skill name' using errcode = '22023'; end if;
    insert into public.skills (name, created_by) values (n, me) on conflict (lower(name)) do nothing;
    insert into public.user_skills (user_id, skill_id)
      select me, id from public.skills where lower(name) = lower(n) on conflict do nothing;
  end loop;

  delete from public.user_assets where user_id = me;
  foreach n in array coalesce(p_assets, '{}') loop
    n := regexp_replace(btrim(n), '\s+', ' ', 'g');
    if char_length(n) not between 2 and 40 then raise exception 'invalid asset name' using errcode = '22023'; end if;
    insert into public.assets (name, created_by) values (n, me) on conflict (lower(name)) do nothing;
    insert into public.user_assets (user_id, asset_id)
      select me, id from public.assets where lower(name) = lower(n) on conflict do nothing;
  end loop;

  delete from public.user_needs where user_id = me;
  insert into public.user_needs (user_id, need_id)
    select me, id from public.needs where id = any(coalesce(p_need_ids, '{}'));
end $$;

grant execute on function public.save_profile_details(text, text, text, text, text[], text[], bigint[], boolean)
  to authenticated;
