-- golden edge — tracking, leads and settings. Safe to re-run (tools/db.mjs runs the whole file).
-- Nobody reads or writes these tables from the browser: RLS is on with no policies, and only the
-- server functions (api/*.js, with the secret key) touch them.

create table if not exists public.events (
  id           bigint generated always as identity primary key,
  at           timestamptz not null default now(),
  vid          text,                 -- one visitor (kept in the browser)
  sid          text,                 -- one visit (30 minutes without activity starts a new one)
  type         text not null,        -- view | click | sheet | lead | leave | video
  label        text,                 -- click: «wa:hero», «call:dock»; sheet: «sell:projects»; view: the page
  page         text,
  lang         text,
  ref          text,                 -- the site that sent them (host only)
  utm_source   text, utm_medium text, utm_campaign text, utm_content text, utm_term text,
  click_id     text,                 -- fb | g | tt when the ad click id was in the link
  device       text, os text, browser text,
  country      text, city text,
  is_new       boolean,
  dur          integer,              -- leave: seconds on the page
  depth        integer,              -- leave: how far down they scrolled, in %
  is_test      boolean not null default false
);
create index if not exists events_at on public.events (at desc);
create index if not exists events_type_at on public.events (type, at desc);
create index if not exists events_vid on public.events (vid);

create table if not exists public.leads (
  id           bigint generated always as identity primary key,
  at           timestamptz not null default now(),
  kind         text not null,        -- demo | offer | sell
  name         text, phone text, amount text, project text, link text, message text,
  lang         text, page text, vid text,
  ref          text, utm_source text, utm_medium text, utm_campaign text, utm_content text, click_id text,
  device       text, browser text, country text, city text,
  status       text not null default 'new',   -- new | contacted | serious | won | lost | spam
  note         text,
  updated_at   timestamptz,
  is_test      boolean not null default false
);
create index if not exists leads_at on public.leads (at desc);

create table if not exists public.settings (
  key          text primary key,
  value        text,
  updated_at   timestamptz not null default now()
);

alter table public.events   enable row level security;
alter table public.leads    enable row level security;
alter table public.settings enable row level security;
revoke all on public.events, public.leads, public.settings from anon, authenticated;

-- ── the numbers for the admin console, in Tunis time ──
create or replace function public.admin_stats(p_from timestamptz, p_to timestamptz, p_tests boolean default false)
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
declare
  span interval := p_to - p_from;
  bucket text := case when p_to - p_from <= interval '2 days' then 'hour' else 'day' end;
  out jsonb;
begin
  with
  e  as (select * from events where at >= p_from and at < p_to and (p_tests or not is_test)),
  l  as (select * from leads  where at >= p_from and at < p_to and (p_tests or not is_test) and status <> 'spam'),
  pe as (select * from events where at >= p_from - span and at < p_from and (p_tests or not is_test)),
  pl as (select * from leads  where at >= p_from - span and at < p_from and (p_tests or not is_test) and status <> 'spam'),
  es as (select *, coalesce(nullif(utm_source, ''), nullif(ref, ''), 'direct') as src from e),
  ls as (select *, coalesce(nullif(utm_source, ''), nullif(ref, ''), 'direct') as src from l),
  slots as (
    select g as t from generate_series(
      date_trunc(bucket, p_from at time zone 'Africa/Tunis'),
      date_trunc(bucket, (p_to - interval '1 second') at time zone 'Africa/Tunis'),
      ('1 ' || bucket)::interval) g
    limit 400)
  select jsonb_build_object(
    'bucket', bucket,
    'totals', (select jsonb_build_object(
        'visitors',     count(distinct vid) filter (where type = 'view'),
        'views',        count(*) filter (where type = 'view'),
        'sessions',     count(distinct sid) filter (where type = 'view'),
        'new_visitors', count(distinct vid) filter (where type = 'view' and is_new),
        'wa',           count(*) filter (where type = 'click' and label like 'wa:%'),
        'calls',        count(*) filter (where type = 'click' and label like 'call:%'),
        'forms',        count(*) filter (where type = 'sheet'),
        'contacts_people', count(distinct vid) filter (where (type = 'click' and (label like 'wa:%' or label like 'call:%')) or type = 'lead'),
        'avg_dur',      round(avg(dur) filter (where type = 'leave' and dur between 1 and 3600)),
        'avg_depth',    round(avg(depth) filter (where type = 'leave' and depth between 0 and 100)),
        'videos',       count(*) filter (where type = 'video'),
        'leads',        (select count(*) from l)) from e),
    'prev', (select jsonb_build_object(
        'visitors',     count(distinct vid) filter (where type = 'view'),
        'views',        count(*) filter (where type = 'view'),
        'wa',           count(*) filter (where type = 'click' and label like 'wa:%'),
        'calls',        count(*) filter (where type = 'click' and label like 'call:%'),
        'forms',        count(*) filter (where type = 'sheet'),
        'avg_dur',      round(avg(dur) filter (where type = 'leave' and dur between 1 and 3600)),
        'leads',        (select count(*) from pl)) from pe),
    'series', (select coalesce(jsonb_agg(jsonb_build_object(
        't', to_char(s.t, 'YYYY-MM-DD"T"HH24:MI'),
        'visitors', coalesce(x.visitors, 0), 'views', coalesce(x.views, 0),
        'wa', coalesce(x.wa, 0), 'calls', coalesce(x.calls, 0), 'leads', coalesce(y.leads, 0)) order by s.t), '[]')
      from slots s
      left join (select date_trunc(bucket, at at time zone 'Africa/Tunis') t,
                        count(distinct vid) filter (where type = 'view') visitors,
                        count(*) filter (where type = 'view') views,
                        count(*) filter (where type = 'click' and label like 'wa:%') wa,
                        count(*) filter (where type = 'click' and label like 'call:%') calls
                 from e group by 1) x on x.t = s.t
      left join (select date_trunc(bucket, at at time zone 'Africa/Tunis') t, count(*) leads from l group by 1) y on y.t = s.t),
    'sources', (select coalesce(jsonb_agg(r order by r.visitors desc, r.leads desc), '[]') from (
        select k as name, max(v) as visitors, max(c) as contacts, max(ld) as leads from (
          select src k, count(distinct vid) filter (where type = 'view') v,
                 count(distinct vid) filter (where type = 'click' and (label like 'wa:%' or label like 'call:%')) c, 0 ld
          from es group by 1
          union all select src, 0, 0, count(*) from ls group by 1) u
        group by k order by 2 desc, 4 desc limit 30) r),
    'campaigns', (select coalesce(jsonb_agg(r order by r.visitors desc), '[]') from (
        select k as name, max(v) as visitors, max(c) as contacts, max(ld) as leads from (
          select coalesce(nullif(utm_campaign, ''), '—') k, count(distinct vid) filter (where type = 'view') v,
                 count(distinct vid) filter (where type = 'click' and (label like 'wa:%' or label like 'call:%')) c, 0 ld
          from e where coalesce(utm_campaign, '') <> '' group by 1
          union all select coalesce(nullif(utm_campaign, ''), '—'), 0, 0, count(*) from l where coalesce(utm_campaign, '') <> '' group by 1) u
        group by k order by 2 desc, 4 desc limit 30) r),
    'ads', (select coalesce(jsonb_agg(r order by r.visitors desc), '[]') from (
        select coalesce(nullif(utm_content, ''), '—') as name, count(distinct vid) filter (where type = 'view') visitors,
               count(distinct vid) filter (where type = 'click' and (label like 'wa:%' or label like 'call:%')) contacts
        from e where coalesce(utm_content, '') <> '' group by 1 order by 2 desc limit 30) r),
    'pages', (select coalesce(jsonb_agg(r order by r.views desc), '[]') from (
        select coalesce(page, '/') as name, count(*) views, count(distinct vid) visitors from e where type = 'view' group by 1 order by 2 desc limit 20) r),
    'buttons', (select coalesce(jsonb_agg(r order by r.n desc), '[]') from (
        select label as name, count(*) n, count(distinct vid) people from e where type in ('click', 'sheet') group by 1 order by 2 desc limit 40) r),
    'devices', (select coalesce(jsonb_agg(r order by r.n desc), '[]') from (
        select coalesce(device, '?') as name, count(distinct vid) n from e where type = 'view' group by 1) r),
    'browsers', (select coalesce(jsonb_agg(r order by r.n desc), '[]') from (
        select coalesce(browser, '?') as name, count(distinct vid) n from e where type = 'view' group by 1 order by 2 desc limit 12) r),
    'countries', (select coalesce(jsonb_agg(r order by r.n desc), '[]') from (
        select coalesce(country, '?') as name, count(distinct vid) n from e where type = 'view' group by 1 order by 2 desc limit 15) r),
    'cities', (select coalesce(jsonb_agg(r order by r.n desc), '[]') from (
        select coalesce(city, '?') as name, count(distinct vid) n from e where type = 'view' and city is not null group by 1 order by 2 desc limit 15) r),
    'langs', (select coalesce(jsonb_agg(r order by r.n desc), '[]') from (
        select coalesce(lang, '?') as name, count(distinct vid) n from e where type = 'view' group by 1) r),
    'lead_kinds', (select coalesce(jsonb_agg(r order by r.n desc), '[]') from (select kind as name, count(*) n from l group by 1) r),
    'funnel', (select jsonb_build_object(
        'visitors', count(distinct vid) filter (where type = 'view'),
        'scrolled', count(distinct vid) filter (where type = 'leave' and depth >= 50),
        'contacted', count(distinct vid) filter (where type in ('click', 'sheet')),
        'leads', (select count(distinct coalesce(vid, id::text)) from l)) from e),
    'live', (select count(distinct vid) from events where at > now() - interval '5 minutes' and (p_tests or not is_test))
  ) into out;
  return out;
end $$;

revoke all on function public.admin_stats(timestamptz, timestamptz, boolean) from public, anon, authenticated;
grant execute on function public.admin_stats(timestamptz, timestamptz, boolean) to service_role;

notify pgrst, 'reload schema';
