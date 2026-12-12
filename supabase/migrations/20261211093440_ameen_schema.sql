-- Ameen: schema, privacy and every write path in one place.
-- Identity is a random device token held by the browser. The database only
-- ever stores its sha256, so nobody (us included) can link a dua to a person.

create extension if not exists pgcrypto with schema extensions;

create table public.duas (
  id            uuid primary key default gen_random_uuid(),
  owner_hash    text,
  is_general    boolean not null default false,
  display_name  text check (display_name is null or char_length(display_name) between 1 and 24),
  category      text not null check (category in ('healing','provision','study','family','relief','mercy','guidance','other')),
  body          text not null check (char_length(body) between 6 and 280),
  lang          text not null default 'ar' check (lang in ('ar','en')),
  city_id       text,
  country       text check (country is null or char_length(country) = 2),
  lat           real,
  lng           real,
  prayer_count  int not null default 0,
  country_count int not null default 0,
  report_count  int not null default 0,
  status        text not null default 'open' check (status in ('open','answered','hidden','deleted')),
  answered_at   timestamptz,
  created_at    timestamptz not null default now()
);
create index duas_queue_idx on public.duas (status, is_general, prayer_count, created_at desc);
create index duas_owner_idx on public.duas (owner_hash, created_at desc);

create table public.prayers (
  id          bigserial primary key,
  dua_id      uuid not null references public.duas(id) on delete cascade,
  prayer_hash text not null,
  city_id     text,
  country     text,
  lat         real,
  lng         real,
  at_maghrib  boolean not null default false,
  created_at  timestamptz not null default now(),
  unique (dua_id, prayer_hash)
);
create index prayers_recent_idx on public.prayers (created_at desc);
create index prayers_hash_idx on public.prayers (prayer_hash, created_at desc);

create table public.reports (
  id            bigserial primary key,
  dua_id        uuid not null references public.duas(id) on delete cascade,
  reporter_hash text not null,
  reason        text not null check (reason in ('inappropriate','spam','personal_info','other')),
  created_at    timestamptz not null default now(),
  unique (dua_id, reporter_hash)
);

create table public.rate_events (
  id         bigserial primary key,
  hash       text not null,
  kind       text not null check (kind in ('ask','pray','report')),
  created_at timestamptz not null default now()
);
create index rate_events_idx on public.rate_events (hash, kind, created_at desc);

-- Nothing is readable or writable directly. Everything goes through the
-- functions below, which return only public fields.
alter table public.duas        enable row level security;
alter table public.prayers     enable row level security;
alter table public.reports     enable row level security;
alter table public.rate_events enable row level security;
revoke all on public.duas, public.prayers, public.reports, public.rate_events from anon, authenticated;

-- helpers ------------------------------------------------------------------

create or replace function public._hash(p_token text)
returns text language plpgsql immutable set search_path = '' as $$
begin
  if p_token is null or p_token !~ '^[0-9a-f]{64}$' then
    raise exception 'bad_token' using errcode = 'P0001';
  end if;
  return encode(extensions.digest(p_token, 'sha256'), 'hex');
end $$;

create or replace function public._allow(p_hash text, p_kind text, p_max int, p_window interval)
returns boolean language sql stable set search_path = '' as $$
  select count(*) < p_max from public.rate_events
  where hash = p_hash and kind = p_kind and created_at > now() - p_window;
$$;

create or replace function public._normalize(p text)
returns text language sql immutable set search_path = '' as $$
  select lower(
    translate(
      regexp_replace(p, '[ً-ٰٟـ]', '', 'g'),
      'أإآٱىةؤئ', 'اااايهوي'
    )
  );
$$;

-- Whole-word matching, so normal words such as مكسور or صباحاً are never caught.
create or replace function public._is_blocked(p text)
returns boolean language plpgsql immutable set search_path = '' as $$
declare
  blocked text[] := array[
    'كس','كسك','كسمك','كسختك','زب','زبي','زبك','نيك','نيكه','منيوك','متناك','شرموط','شرموطه',
    'قحبه','قحاب','عاهره','خول','طيز','طيزك','لوطي','سكس','بورن',
    'fuck','fucking','fucker','shit','bitch','cunt','dick','pussy','porn','sex','sexy','nude','nudes',
    'whore','slut','asshole','bastard','nigger','nigga','faggot','rape'
  ];
  t text;
  norm text := public._normalize(p);
begin
  foreach t in array regexp_split_to_array(norm, '[^[:alpha:]؀-ۿ]+') loop
    if t = '' then continue; end if;
    if t = any(blocked) then return true; end if;
    if t like 'و%' and substr(t, 2) = any(blocked) then return true; end if;
    if t like 'ال%' and substr(t, 3) = any(blocked) then return true; end if;
  end loop;
  return false;
end $$;

create or replace function public._has_contact(p text)
returns boolean language sql immutable set search_path = '' as $$
  select p ~* '(https?://|www\.|\.(com|net|org|io|me|ly|app)\b|@[a-z0-9_]{3,}|[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,})'
      or translate(p, '٠١٢٣٤٥٦٧٨٩', '0123456789') ~ '\+?[0-9][0-9 \-]{6,}[0-9]';
$$;

create or replace function public._round_half(p real)
returns real language sql immutable set search_path = '' as $$
  select case when p is null then null else (round(p * 2) / 2)::real end;
$$;

-- writes -------------------------------------------------------------------

create or replace function public.ask_dua(
  p_token text, p_body text, p_category text, p_name text, p_lang text,
  p_city text, p_country text, p_lat real, p_lng real
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  h text := public._hash(p_token);
  body text := btrim(regexp_replace(coalesce(p_body, ''), '\s+', ' ', 'g'));
  nm text := nullif(btrim(coalesce(p_name, '')), '');
  new_id uuid;
begin
  if char_length(body) < 6 then raise exception 'too_short' using errcode = 'P0001'; end if;
  if char_length(body) > 280 then raise exception 'too_long' using errcode = 'P0001'; end if;
  if nm is not null and char_length(nm) > 24 then raise exception 'name_too_long' using errcode = 'P0001'; end if;
  if public._is_blocked(body) or (nm is not null and public._is_blocked(nm)) then
    raise exception 'blocked' using errcode = 'P0001';
  end if;
  if public._has_contact(body) or (nm is not null and public._has_contact(nm)) then
    raise exception 'contact' using errcode = 'P0001';
  end if;
  if not public._allow(h, 'ask', 5, interval '24 hours') then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;

  insert into public.duas (owner_hash, display_name, category, body, lang, city_id, country, lat, lng)
  values (h, nm, p_category, body, case when p_lang = 'en' then 'en' else 'ar' end,
          left(p_city, 40), upper(left(p_country, 2)), public._round_half(p_lat), public._round_half(p_lng))
  returning id into new_id;
  insert into public.rate_events (hash, kind) values (h, 'ask');
  return new_id;
end $$;

create or replace function public.pray_for(
  p_token text, p_dua uuid, p_city text, p_country text, p_lat real, p_lng real, p_at_maghrib boolean
) returns json language plpgsql security definer set search_path = '' as $$
declare
  h text := public._hash(p_token);
  d public.duas%rowtype;
begin
  select * into d from public.duas where id = p_dua for update;
  if not found or d.status in ('hidden','deleted') then raise exception 'not_found' using errcode = 'P0001'; end if;
  if d.owner_hash = h then raise exception 'own_dua' using errcode = 'P0001'; end if;
  if not public._allow(h, 'pray', 240, interval '1 hour') then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  begin
    insert into public.prayers (dua_id, prayer_hash, city_id, country, lat, lng, at_maghrib)
    values (p_dua, h, left(p_city, 40), upper(left(p_country, 2)),
            public._round_half(p_lat), public._round_half(p_lng), coalesce(p_at_maghrib, false));
  exception when unique_violation then
    raise exception 'already_prayed' using errcode = 'P0001';
  end;
  insert into public.rate_events (hash, kind) values (h, 'pray');
  update public.duas set
    prayer_count = prayer_count + 1,
    country_count = (select count(distinct country) from public.prayers where dua_id = p_dua and country is not null)
  where id = p_dua
  returning * into d;
  return json_build_object('prayer_count', d.prayer_count, 'country_count', d.country_count);
end $$;

create or replace function public.report_dua(p_token text, p_dua uuid, p_reason text)
returns void language plpgsql security definer set search_path = '' as $$
declare h text := public._hash(p_token);
begin
  if not public._allow(h, 'report', 20, interval '24 hours') then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  insert into public.reports (dua_id, reporter_hash, reason) values (p_dua, h, p_reason)
  on conflict (dua_id, reporter_hash) do nothing;
  if found then
    insert into public.rate_events (hash, kind) values (h, 'report');
    update public.duas set
      report_count = report_count + 1,
      status = case when report_count + 1 >= 3 and status = 'open' then 'hidden' else status end
    where id = p_dua;
  end if;
end $$;

create or replace function public.mark_answered(p_token text, p_dua uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.duas set status = 'answered', answered_at = now()
  where id = p_dua and owner_hash = public._hash(p_token) and status = 'open';
  if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
end $$;

create or replace function public.delete_dua(p_token text, p_dua uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.duas set status = 'deleted', body = '[deleted]', display_name = null
  where id = p_dua and owner_hash = public._hash(p_token) and status <> 'deleted';
  if not found then raise exception 'not_found' using errcode = 'P0001'; end if;
end $$;

-- reads --------------------------------------------------------------------

create or replace function public.get_queue(p_token text, p_limit int default 12)
returns table (id uuid, display_name text, category text, body text, lang text, city_id text,
               country text, prayer_count int, country_count int, is_general boolean, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  with me as (select public._hash(p_token) as h)
  select d.id, d.display_name, d.category, d.body, d.lang, d.city_id, d.country,
         d.prayer_count, d.country_count, d.is_general, d.created_at
  from public.duas d, me
  where d.status = 'open'
    and d.owner_hash is distinct from me.h
    and not exists (select 1 from public.prayers p where p.dua_id = d.id and p.prayer_hash = me.h)
  order by d.is_general, d.prayer_count, d.created_at desc
  limit least(greatest(p_limit, 1), 30);
$$;

create or replace function public.get_dua(p_token text, p_dua uuid)
returns json language plpgsql stable security definer set search_path = '' as $$
declare
  d public.duas%rowtype;
  h text := case when p_token ~ '^[0-9a-f]{64}$' then public._hash(p_token) else null end;
  owner boolean;
begin
  select * into d from public.duas where id = p_dua;
  if not found or d.status = 'deleted' then return null; end if;
  owner := h is not null and d.owner_hash = h;
  if d.status = 'hidden' and not owner then return null; end if;
  return json_build_object(
    'id', d.id, 'display_name', d.display_name, 'category', d.category, 'body', d.body,
    'lang', d.lang, 'city_id', d.city_id, 'country', d.country, 'lat', d.lat, 'lng', d.lng,
    'prayer_count', d.prayer_count, 'country_count', d.country_count, 'status', d.status,
    'is_general', d.is_general, 'answered_at', d.answered_at, 'created_at', d.created_at,
    'is_owner', owner,
    'prayed', h is not null and exists (select 1 from public.prayers p where p.dua_id = d.id and p.prayer_hash = h),
    'maghrib_count', (select count(*) from public.prayers p where p.dua_id = d.id and p.at_maghrib),
    'lanterns', coalesce((
      select json_agg(json_build_object('lat', x.lat, 'lng', x.lng, 'country', x.country, 'city_id', x.city_id, 'at_maghrib', x.at_maghrib, 'created_at', x.created_at))
      from (select lat, lng, country, city_id, at_maghrib, created_at from public.prayers p
            where p.dua_id = d.id order by created_at desc limit 120) x
    ), '[]'::json)
  );
end $$;

create or replace function public.get_mine(p_token text)
returns json language sql stable security definer set search_path = '' as $$
  with me as (select public._hash(p_token) as h)
  select json_build_object(
    'asked', coalesce((select json_agg(x order by x.created_at desc) from (
      select d.id, d.category, d.body, d.prayer_count, d.country_count, d.status, d.created_at
      from public.duas d, me where d.owner_hash = me.h and d.status <> 'deleted'
      order by d.created_at desc limit 50) x), '[]'::json),
    'prayed', coalesce((select json_agg(x order by x.prayed_at desc) from (
      select d.id, d.category, d.body, d.display_name, d.city_id, d.country, d.status, d.is_general, p.created_at as prayed_at
      from public.prayers p join public.duas d on d.id = p.dua_id, me
      where p.prayer_hash = me.h and d.status in ('open','answered')
      order by p.created_at desc limit 100) x), '[]'::json),
    'prayed_today', (select count(*) from public.prayers p, me where p.prayer_hash = me.h and p.created_at > now() - interval '24 hours'),
    'countries_today', (select count(distinct d.country) from public.prayers p join public.duas d on d.id = p.dua_id, me
                        where p.prayer_hash = me.h and p.created_at > now() - interval '24 hours' and d.country is not null)
  );
$$;

create or replace function public.get_pulse()
returns json language sql stable security definer set search_path = '' as $$
  select json_build_object(
    'prayers_today', (select count(*) from public.prayers where created_at > now() - interval '24 hours'),
    'countries_today', (select count(distinct country) from public.prayers where created_at > now() - interval '24 hours' and country is not null),
    'waiting', (select count(*) from public.duas where status = 'open' and not is_general),
    'answered', (select count(*) from public.duas where status = 'answered'),
    'lanterns', coalesce((select json_agg(json_build_object('lat', lat, 'lng', lng, 'at_maghrib', at_maghrib)) from (
      select distinct on (lat, lng) lat, lng, at_maghrib from public.prayers
      where created_at > now() - interval '48 hours' and lat is not null
      order by lat, lng, created_at desc limit 80) x), '[]'::json)
  );
$$;

revoke all on function public._hash(text), public._allow(text, text, int, interval), public._normalize(text),
  public._is_blocked(text), public._has_contact(text), public._round_half(real) from public, anon, authenticated;

grant execute on function
  public.ask_dua(text, text, text, text, text, text, text, real, real),
  public.pray_for(text, uuid, text, text, real, real, boolean),
  public.report_dua(text, uuid, text),
  public.mark_answered(text, uuid),
  public.delete_dua(text, uuid),
  public.get_queue(text, int),
  public.get_dua(text, uuid),
  public.get_mine(text),
  public.get_pulse()
to anon, authenticated;
