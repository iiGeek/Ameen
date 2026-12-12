-- City coordinates used for the server-side sunset window.
create table public.sunset_cities (
  id text primary key,
  country text not null,
  lat double precision not null,
  lng double precision not null
);
alter table public.sunset_cities enable row level security;
revoke all on public.sunset_cities from public, anon, authenticated;

insert into public.sunset_cities (id, country, lat, lng) values
  ('kuwait-city', 'KW', 29.38, 47.98),
  ('riyadh', 'SA', 24.71, 46.68),
  ('jeddah', 'SA', 21.49, 39.19),
  ('makkah', 'SA', 21.39, 39.86),
  ('madinah', 'SA', 24.52, 39.57),
  ('dammam', 'SA', 26.42, 50.09),
  ('doha', 'QA', 25.29, 51.53),
  ('dubai', 'AE', 25.2, 55.27),
  ('abu-dhabi', 'AE', 24.45, 54.38),
  ('sharjah', 'AE', 25.35, 55.42),
  ('manama', 'BH', 26.22, 50.59),
  ('muscat', 'OM', 23.59, 58.38),
  ('sanaa', 'YE', 15.37, 44.19),
  ('aden', 'YE', 12.79, 45.02),
  ('amman', 'JO', 31.95, 35.91),
  ('beirut', 'LB', 33.89, 35.5),
  ('damascus', 'SY', 33.51, 36.28),
  ('aleppo', 'SY', 36.2, 37.13),
  ('baghdad', 'IQ', 33.32, 44.37),
  ('basra', 'IQ', 30.51, 47.78),
  ('erbil', 'IQ', 36.19, 44.01),
  ('tehran', 'IR', 35.69, 51.39),
  ('mashhad', 'IR', 36.26, 59.62),
  ('isfahan', 'IR', 32.65, 51.67),
  ('istanbul', 'TR', 41.01, 28.98),
  ('ankara', 'TR', 39.93, 32.86),
  ('izmir', 'TR', 38.42, 27.14),
  ('bursa', 'TR', 40.19, 29.06),
  ('cairo', 'EG', 30.04, 31.24),
  ('alexandria', 'EG', 31.2, 29.92),
  ('giza', 'EG', 30.01, 31.21),
  ('casablanca', 'MA', 33.57, -7.59),
  ('rabat', 'MA', 34.02, -6.84),
  ('fes', 'MA', 34.02, -5.01),
  ('marrakesh', 'MA', 31.63, -7.98),
  ('tunis', 'TN', 36.81, 10.18),
  ('sfax', 'TN', 34.74, 10.76),
  ('algiers', 'DZ', 36.75, 3.06),
  ('oran', 'DZ', 35.7, -0.63),
  ('tripoli', 'LY', 32.89, 13.19),
  ('benghazi', 'LY', 32.12, 20.07),
  ('khartoum', 'SD', 15.5, 32.56),
  ('omdurman', 'SD', 15.64, 32.48),
  ('mogadishu', 'SO', 2.05, 45.32),
  ('addis-ababa', 'ET', 9.03, 38.75),
  ('djibouti', 'DJ', 11.57, 43.15),
  ('lagos', 'NG', 6.52, 3.38),
  ('kano', 'NG', 12, 8.59),
  ('abuja', 'NG', 9.08, 7.4),
  ('ibadan', 'NG', 7.38, 3.95),
  ('dakar', 'SN', 14.72, -17.47),
  ('bamako', 'ML', 12.64, -8),
  ('ouagadougou', 'BF', 12.37, -1.52),
  ('niamey', 'NE', 13.51, 2.13),
  ('ndjamena', 'TD', 12.13, 15.06),
  ('accra', 'GH', 5.6, -0.19),
  ('abidjan', 'CI', 5.36, -4.01),
  ('conakry', 'GN', 9.64, -13.58),
  ('freetown', 'SL', 8.47, -13.23),
  ('dar-es-salaam', 'TZ', -6.79, 39.21),
  ('nairobi', 'KE', -1.29, 36.82),
  ('kampala', 'UG', 0.35, 32.58),
  ('kigali', 'RW', -1.94, 30.06),
  ('johannesburg', 'ZA', -26.2, 28.05),
  ('cape-town', 'ZA', -33.92, 18.42),
  ('karachi', 'PK', 24.86, 67),
  ('lahore', 'PK', 31.52, 74.36),
  ('islamabad', 'PK', 33.68, 73.05),
  ('faisalabad', 'PK', 31.45, 73.14),
  ('rawalpindi', 'PK', 33.57, 73.02),
  ('peshawar', 'PK', 34.02, 71.52),
  ('multan', 'PK', 30.16, 71.52),
  ('dhaka', 'BD', 23.81, 90.41),
  ('chittagong', 'BD', 22.36, 91.78),
  ('delhi', 'IN', 28.7, 77.1),
  ('mumbai', 'IN', 19.08, 72.88),
  ('hyderabad-in', 'IN', 17.39, 78.49),
  ('bangalore', 'IN', 12.97, 77.59),
  ('kolkata', 'IN', 22.57, 88.36),
  ('lucknow', 'IN', 26.85, 80.95),
  ('chennai', 'IN', 13.08, 80.27),
  ('colombo', 'LK', 6.93, 79.86),
  ('male', 'MV', 4.18, 73.51),
  ('kabul', 'AF', 34.56, 69.21),
  ('tashkent', 'UZ', 41.3, 69.24),
  ('samarkand', 'UZ', 39.63, 66.97),
  ('almaty', 'KZ', 43.22, 76.85),
  ('bishkek', 'KG', 42.87, 74.57),
  ('dushanbe', 'TJ', 38.56, 68.77),
  ('ashgabat', 'TM', 37.96, 58.33),
  ('baku', 'AZ', 40.41, 49.87),
  ('jakarta', 'ID', -6.21, 106.85),
  ('surabaya', 'ID', -7.26, 112.75),
  ('bandung', 'ID', -6.92, 107.62),
  ('medan', 'ID', 3.6, 98.67),
  ('makassar', 'ID', -5.15, 119.43),
  ('yogyakarta', 'ID', -7.8, 110.37),
  ('kuala-lumpur', 'MY', 3.14, 101.69),
  ('penang', 'MY', 5.41, 100.33),
  ('johor-bahru', 'MY', 1.49, 103.74),
  ('singapore', 'SG', 1.35, 103.82),
  ('brunei', 'BN', 4.9, 114.94),
  ('manila', 'PH', 14.6, 120.98),
  ('bangkok', 'TH', 13.76, 100.5),
  ('london', 'GB', 51.51, -0.13),
  ('birmingham', 'GB', 52.49, -1.89),
  ('manchester', 'GB', 53.48, -2.24),
  ('paris', 'FR', 48.86, 2.35),
  ('marseille', 'FR', 43.3, 5.37),
  ('brussels', 'BE', 50.85, 4.35),
  ('amsterdam', 'NL', 52.37, 4.9),
  ('berlin', 'DE', 52.52, 13.4),
  ('stockholm', 'SE', 59.33, 18.07),
  ('sarajevo', 'BA', 43.86, 18.41),
  ('tirana', 'AL', 41.33, 19.82),
  ('skopje', 'MK', 42, 21.43),
  ('pristina', 'XK', 42.66, 21.17),
  ('new-york', 'US', 40.71, -74.01),
  ('chicago', 'US', 41.88, -87.63),
  ('los-angeles', 'US', 34.05, -118.24),
  ('houston', 'US', 29.76, -95.37),
  ('toronto', 'CA', 43.65, -79.38),
  ('montreal', 'CA', 45.5, -73.57),
  ('vancouver', 'CA', 49.28, -123.12),
  ('sao-paulo', 'BR', -23.56, -46.64),
  ('buenos-aires', 'AR', -34.6, -58.38),
  ('sydney', 'AU', -33.87, 151.21),
  ('melbourne', 'AU', -37.81, 144.96),
  ('perth', 'AU', -31.95, 115.86),
  ('gaza', 'PS', 31.5, 34.47),
  ('jerusalem', 'PS', 31.77, 35.21),
  ('jahra', 'KW', 29.34, 47.66),
  ('salalah', 'OM', 17.02, 54.09),
  ('mosul', 'IQ', 36.34, 43.13),
  ('nouakchott', 'MR', 18.07, -15.96),
  ('tokyo', 'JP', 35.68, 139.65),
  ('madrid', 'ES', 40.42, -3.7),
  ('dublin', 'IE', 53.35, -6.26),
  ('mexico-city', 'MX', 19.43, -99.13),
  ('auckland', 'NZ', -36.85, 174.76);

-- Same solar position and apparent horizon as lib/solar-map.ts.
create function public._at_sunset(lat double precision, lng double precision, instant timestamptz)
returns boolean language sql immutable strict set search_path = '' as $$
  with days as (
    select (extract(epoch from instant)::double precision - 946728000) / 86400 as d
  ), orbital as (
    select d, radians(357.529 + 0.98560028 * d) as anomaly,
           radians(23.439 - 0.00000036 * d) as obliquity from days
  ), ecliptic as (
    select d, obliquity,
           radians(280.459 + 0.98564736 * d + 1.915 * sin(anomaly) + 0.02 * sin(2 * anomaly)) as solar_lon
    from orbital
  ), solar as (
    select asin(sin(obliquity) * sin(solar_lon)) as declination,
           degrees(atan2(cos(obliquity) * sin(solar_lon), cos(solar_lon)))
             - 15 * (18.697374558 + 24.06570982441908 * d) as subsolar_lon
    from ecliptic
  ), horizon as (
    select (sin(radians(-0.833)) - sin(radians(lat)) * sin(declination))
             / (cos(radians(lat)) * cos(declination)) as cosine,
           lng - subsolar_lon as hour_angle
    from solar
  ), angle as (
    select hour_angle - degrees(acos(greatest(-1, least(1, cosine)))) as delta
    from horizon where abs(cosine) <= 1
  )
  select coalesce((select delta - 360 * floor((delta + 180) / 360) between -1.25 and 10 from angle), false);
$$;
revoke all on function public._at_sunset(double precision, double precision, timestamptz) from public, anon, authenticated;

create function public.get_sunset_request(p_token text, p_city text)
returns json language sql stable security definer set search_path = '' as $$
  with city as (
    select id from public.sunset_cities where id = p_city and public._at_sunset(lat, lng, now())
  ), viewer as (select public._hash(p_token) as hash)
  select case when exists (select from city) then (
    select row_to_json(request)
    from (
      select d.id, d.display_name, d.category, d.body, d.body_alt, d.lang, d.city_id, d.country,
             d.prayer_count, d.country_count, d.is_general, d.created_at
      from public.duas d, viewer
      where d.status = 'open' and not d.is_general and d.prayer_count = 0
        and d.owner_hash is distinct from viewer.hash
        and not exists (select from public.prayers where dua_id = d.id and prayer_hash = viewer.hash)
      order by d.created_at, d.id
      limit 1
    ) request
  ) end;
$$;
revoke all on function public.get_sunset_request(text, text) from public;
grant execute on function public.get_sunset_request(text, text) to anon, authenticated;

create or replace function public.pray_for(
  p_token text, p_dua uuid, p_city text, p_country text, p_lat real, p_lng real, p_at_maghrib boolean
) returns json language plpgsql security definer set search_path = '' as $$
declare
  h text := public._hash(p_token);
  d public.duas%rowtype;
  city public.sunset_cities%rowtype;
begin
  select * into d from public.duas where id = p_dua for update;
  if not found or d.status in ('hidden','deleted') then raise exception 'not_found' using errcode = 'P0001'; end if;
  if d.owner_hash = h then raise exception 'own_dua' using errcode = 'P0001'; end if;
  if not public._allow(h, 'pray', 240, interval '1 hour') then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;
  select * into city from public.sunset_cities where id = p_city;
  begin
    insert into public.prayers (dua_id, prayer_hash, city_id, country, lat, lng, at_maghrib)
    values (p_dua, h, city.id, coalesce(city.country, upper(left(p_country, 2))),
            public._round_half(coalesce(city.lat::real, p_lat)),
            public._round_half(coalesce(city.lng::real, p_lng)),
            coalesce(public._at_sunset(city.lat, city.lng, now()), false));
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
