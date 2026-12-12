alter table public.duas
  add column gratitude text check (gratitude in ('reward', 'bless', 'remember'));

create function public.set_dua_gratitude(p_token text, p_dua uuid, p_message text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  saved text;
begin
  if p_message is null or p_message not in ('reward', 'bless', 'remember') then
    raise exception 'not_found' using errcode = 'P0001';
  end if;
  update public.duas set gratitude = coalesce(gratitude, p_message)
  where id = p_dua and owner_hash = public._hash(p_token)
    and status in ('open', 'answered') and not is_general and prayer_count > 0
  returning gratitude into saved;
  if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
  return saved;
end $$;

create function public.get_dua_gratitude(p_token text, p_dua uuid)
returns text language sql stable security definer set search_path = '' as $$
  with viewer as (select public._hash(p_token) as hash)
  select d.gratitude from public.duas d, viewer
  where d.id = p_dua and d.status in ('open', 'answered')
    and (d.owner_hash = viewer.hash or exists (
      select from public.prayers p where p.dua_id = d.id and p.prayer_hash = viewer.hash
    ));
$$;

revoke all on function public.set_dua_gratitude(text, uuid, text),
  public.get_dua_gratitude(text, uuid) from public;
grant execute on function public.set_dua_gratitude(text, uuid, text),
  public.get_dua_gratitude(text, uuid) to anon, authenticated;

create or replace function public.get_mine(p_token text)
returns json language sql stable security definer set search_path = '' as $$
  with me as (select public._hash(p_token) as h)
  select json_build_object(
    'asked', coalesce((select json_agg(x order by x.created_at desc) from (
      select d.id, d.category, d.body, d.prayer_count, d.country_count, d.status, d.created_at
      from public.duas d, me where d.owner_hash = me.h and d.status <> 'deleted'
      order by d.created_at desc limit 50) x), '[]'::json),
    'prayed', coalesce((select json_agg(x order by x.prayed_at desc) from (
      select d.id, d.category, d.body, d.body_alt, d.display_name, d.city_id, d.country, d.status, d.is_general, d.gratitude, p.created_at as prayed_at
      from public.prayers p join public.duas d on d.id = p.dua_id, me
      where p.prayer_hash = me.h and d.status in ('open','answered')
      order by p.created_at desc limit 100) x), '[]'::json),
    'prayed_today', (select count(*) from public.prayers p, me where p.prayer_hash = me.h and p.created_at > now() - interval '24 hours'),
    'countries_today', (select count(distinct d.country) from public.prayers p join public.duas d on d.id = p.dua_id, me
                        where p.prayer_hash = me.h and p.created_at > now() - interval '24 hours' and d.country is not null)
  );
$$;
