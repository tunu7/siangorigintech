-- First-party, cookieless website analytics. No IP addresses are stored:
-- "visitor" is a hash that changes every day.
create table if not exists analytics_views (
  id uuid primary key,
  created_at timestamptz not null default now(),
  visitor text not null,
  path text not null,
  referrer text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  country text,
  region text,
  city text,
  device text not null,
  browser text not null,
  os text not null,
  language text,
  duration_ms integer not null default 0,
  scroll smallint not null default 0
);

create index if not exists analytics_views_created_idx
  on analytics_views (created_at);
create index if not exists analytics_views_visitor_idx
  on analytics_views (visitor, created_at);

create table if not exists analytics_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  visitor text not null,
  name text not null,
  label text,
  path text not null
);

create index if not exists analytics_events_created_idx
  on analytics_events (created_at);
create index if not exists analytics_events_visitor_idx
  on analytics_events (visitor, created_at);

-- Core Web Vitals. A metric can be reported again with a newer value, so
-- it is keyed by the id the browser gives it.
create table if not exists analytics_vitals (
  id text primary key,
  created_at timestamptz not null default now(),
  name text not null,
  value double precision not null,
  path text not null,
  device text not null
);

create index if not exists analytics_vitals_created_idx
  on analytics_vitals (created_at);
