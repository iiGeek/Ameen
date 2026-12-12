-- General duas "for the ummah": written for everyone, never attributed to a person.
-- They keep the prayer queue meaningful on a quiet day and come after personal duas.
alter table public.duas add column body_alt text check (body_alt is null or char_length(body_alt) <= 400);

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
    if t like 'وال%' and substr(t, 4) = any(blocked) then return true; end if;
  end loop;
  return false;
end $$;
revoke all on function public._is_blocked(text) from public, anon, authenticated;

drop function public.get_queue(text, int);
create function public.get_queue(p_token text, p_limit int default 12)
returns table (id uuid, display_name text, category text, body text, body_alt text, lang text, city_id text,
               country text, prayer_count int, country_count int, is_general boolean, created_at timestamptz)
language sql stable security definer set search_path = '' as $$
  with me as (select public._hash(p_token) as h)
  select d.id, d.display_name, d.category, d.body, d.body_alt, d.lang, d.city_id, d.country,
         d.prayer_count, d.country_count, d.is_general, d.created_at
  from public.duas d, me
  where d.status = 'open'
    and d.owner_hash is distinct from me.h
    and not exists (select 1 from public.prayers p where p.dua_id = d.id and p.prayer_hash = me.h)
  order by d.is_general, d.prayer_count, d.created_at desc
  limit least(greatest(p_limit, 1), 30);
$$;
grant execute on function public.get_queue(text, int) to anon, authenticated;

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
    'id', d.id, 'display_name', d.display_name, 'category', d.category, 'body', d.body, 'body_alt', d.body_alt,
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
      select d.id, d.category, d.body, d.body_alt, d.display_name, d.city_id, d.country, d.status, d.is_general, p.created_at as prayed_at
      from public.prayers p join public.duas d on d.id = p.dua_id, me
      where p.prayer_hash = me.h and d.status in ('open','answered')
      order by p.created_at desc limit 100) x), '[]'::json),
    'prayed_today', (select count(*) from public.prayers p, me where p.prayer_hash = me.h and p.created_at > now() - interval '24 hours'),
    'countries_today', (select count(distinct d.country) from public.prayers p join public.duas d on d.id = p.dua_id, me
                        where p.prayer_hash = me.h and p.created_at > now() - interval '24 hours' and d.country is not null)
  );
$$;

insert into public.duas (is_general, category, lang, body, body_alt) values
('true','healing','ar','اللهم اشفِ كل مريض، وارفع البلاء عن كل مبتلى، واكتب لهم أجر الصابرين.','O Allah, heal every sick person, lift the hardship from everyone being tested, and write for them the reward of the patient.'),
('true','relief','ar','اللهم فرّج عن أهل غزة والسودان وعن كل مظلوم، وأبدل خوفهم أمنًا.','O Allah, bring relief to the people of Gaza, Sudan and everyone who is wronged, and replace their fear with safety.'),
('true','mercy','ar','اللهم ارحم موتى المسلمين، ونوّر قبورهم، واجمعنا بهم في الفردوس الأعلى.','O Allah, have mercy on the Muslims who have passed away, fill their graves with light, and gather us with them in the highest Paradise.'),
('true','provision','ar','اللهم ارزق كل محتاج من حيث لا يحتسب، واقضِ الدَّين عن كل مدين.','O Allah, provide for everyone in need from where they never expected, and clear the debt of everyone who owes.'),
('true','study','ar','اللهم وفّق كل طالب في امتحانه، ويسّر له الفهم والحفظ.','O Allah, grant every student success in their exams, and make understanding and memorising easy for them.'),
('true','family','ar','اللهم ارزق كل من يتمنى الذرية ذريةً صالحة، وأصلح بين كل زوجين.','O Allah, bless everyone longing for children with righteous children, and mend every marriage.'),
('true','guidance','ar','اللهم اهدِ قلوبنا، وثبّتنا على الحق حتى نلقاك.','O Allah, guide our hearts and keep us firm on the truth until we meet You.'),
('true','relief','ar','اللهم أذهب الهم عن كل مهموم، والحزن عن كل حزين، والوحدة عن كل وحيد.','O Allah, take away the worry of everyone who worries, the sadness of everyone who grieves, and the loneliness of everyone who is alone.'),
('true','other','ar','اللهم احفظ كل مسافر، وردّ كل غائب إلى أهله سالمًا.','O Allah, protect every traveller and bring everyone who is away back to their family safely.'),
('true','healing','ar','اللهم أنزل السكينة على قلب كل من يعاني القلق والاكتئاب، واجبر خاطره.','O Allah, send tranquility down on the heart of everyone living with anxiety or depression, and mend what is broken in them.'),
('true','family','ar','اللهم احفظ آباءنا وأمهاتنا، وارحمهم كما ربّونا صغارًا.','O Allah, protect our fathers and mothers, and have mercy on them as they raised us when we were small.'),
('true','guidance','ar','اللهم تقبّل منا صيامنا وقيامنا، واغفر لنا ما مضى وأصلح لنا ما بقي.','O Allah, accept our fasting and our night prayers, forgive what has passed, and set right what remains.');
