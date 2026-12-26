import "server-only";

import { batch, sql } from "@/lib/db";

export const RANGES = {
  today: { label: "Today", days: 1, bucket: "hour" },
  "7d": { label: "7 days", days: 7, bucket: "day" },
  "30d": { label: "30 days", days: 30, bucket: "day" },
  "90d": { label: "90 days", days: 90, bucket: "day" },
  "12m": { label: "12 months", days: 365, bucket: "month" },
} as const;

export type RangeKey = keyof typeof RANGES;

export function isRangeKey(value: unknown): value is RangeKey {
  return typeof value === "string" && Object.hasOwn(RANGES, value);
}

const DAY = 86_400_000;
const IST = 5.5 * 60 * 60 * 1000;

// Days are counted in India time.
function bounds(range: RangeKey) {
  const { days } = RANGES[range];
  const now = Date.now();
  const today = Math.floor((now + IST) / DAY) * DAY - IST;
  const from = today - (days - 1) * DAY;

  return {
    from: new Date(from),
    to: new Date(now),
    // The same stretch one period earlier, up to the same time of day.
    previousFrom: new Date(from - days * DAY),
    previousTo: new Date(now - days * DAY),
  };
}

// Page views grouped into visits: a visit ends after 30 idle minutes.
const VISITS = `
  with v as (
    select *, case when created_at - lag(created_at) over w
                        < interval '30 minutes' then 0 else 1 end as fresh
      from analytics_views
     where created_at >= $1 and created_at < $2
    window w as (partition by visitor order by created_at)
  ),
  n as (
    select *, sum(fresh) over (partition by visitor order by created_at) as visit
      from v
  ),
  visits as (
    select visitor,
           count(*)::int as views,
           sum(duration_ms)::float as duration,
           (array_agg(path order by created_at))[1] as entry,
           (array_agg(path order by created_at desc))[1] as exit,
           (array_agg(coalesce(utm_source, referrer, 'Direct')
                      order by created_at))[1] as source,
           (array_agg(utm_campaign order by created_at))[1] as campaign,
           (array_agg(utm_medium order by created_at))[1] as medium
      from n
     group by visitor, visit
  )`;

export type Totals = {
  visitors: number;
  visits: number;
  views: number;
  bounce: number | null;
  duration: number | null;
  scroll: number | null;
};

export type Row = { name: string; count: number };
export type PageRow = {
  path: string;
  views: number;
  visitors: number;
  duration: number | null;
  scroll: number | null;
};
export type Vital = {
  name: string;
  device: string;
  p75: number;
  samples: number;
};

export async function analyticsData(range: RangeKey) {
  const { from, to, previousFrom, previousTo } = bounds(range);
  const { bucket } = RANGES[range];
  const period = [from, to];

  const totals = (start: Date, end: Date) =>
    sql().query(
      `${VISITS}
       select (select count(distinct visitor)::int from v) as visitors,
              count(*)::int as visits,
              coalesce(sum(views), 0)::int as views,
              (100.0 * count(*) filter (where views = 1)
                / nullif(count(*), 0))::float as bounce,
              (avg(duration) filter (where duration > 0))::float as duration,
              (select (avg(scroll) filter (where scroll > 0))::float from v)
                as scroll
         from visits`,
      [start, end]
    );

  const top = (column: string, limit = 8) =>
    sql().query(
      `${VISITS}
       select ${column} as name, count(*)::int as count
         from visits
        where ${column} is not null
        group by 1 order by 2 desc, 1 limit ${limit}`,
      period
    );

  // Visitors broken down by something recorded on each page view.
  const audience = (expression: string, limit = 8) =>
    sql().query(
      `select ${expression} as name, count(distinct visitor)::int as count
         from analytics_views
        where created_at >= $1 and created_at < $2
          and ${expression} is not null
        group by 1 order by 2 desc, 1 limit ${limit}`,
      period
    );

  const [
    [current],
    [previous],
    series,
    pages,
    entries,
    exits,
    sources,
    campaigns,
    mediums,
    countries,
    cities,
    devices,
    browsers,
    systems,
    languages,
    hours,
    weekdays,
    events,
    eventDetails,
    vitals,
    [live],
    livePages,
    [leads],
  ] = await batch<
    [
      Totals[],
      Totals[],
      { bucket: string; visitors: number; views: number }[],
      PageRow[],
      Row[],
      Row[],
      Row[],
      Row[],
      Row[],
      Row[],
      Row[],
      Row[],
      Row[],
      Row[],
      Row[],
      Row[],
      Row[],
      Row[],
      { name: string; label: string; count: number }[],
      Vital[],
      { visitors: number }[],
      Row[],
      { enquiries: number; applications: number; since: string | null }[],
    ]
  >([
    totals(from, to),
    totals(previousFrom, previousTo),
    sql().query(
      `select to_char(date_trunc('${bucket}', created_at at time zone 'Asia/Kolkata'),
                      'YYYY-MM-DD"T"HH24:MI') as bucket,
              count(distinct visitor)::int as visitors,
              count(*)::int as views
         from analytics_views
        where created_at >= $1 and created_at < $2
        group by 1 order by 1`,
      period
    ),
    sql().query(
      `select path,
              count(*)::int as views,
              count(distinct visitor)::int as visitors,
              (avg(duration_ms) filter (where duration_ms > 0))::float as duration,
              (avg(scroll) filter (where scroll > 0))::float as scroll
         from analytics_views
        where created_at >= $1 and created_at < $2
        group by path order by views desc, path limit 20`,
      period
    ),
    top("entry"),
    top("exit"),
    top("source", 10),
    top("campaign"),
    top("medium"),
    audience("country", 10),
    audience("city || ', ' || coalesce(country, '')", 10),
    audience("device"),
    audience("browser"),
    audience("os"),
    audience("language"),
    audience("extract(hour from created_at at time zone 'Asia/Kolkata')::int", 24),
    audience("extract(isodow from created_at at time zone 'Asia/Kolkata')::int", 7),
    sql().query(
      `select name, count(*)::int as count
         from analytics_events
        where created_at >= $1 and created_at < $2
        group by name order by count desc`,
      period
    ),
    sql().query(
      `select name, label, count(*)::int as count
         from analytics_events
        where created_at >= $1 and created_at < $2 and label is not null
        group by name, label order by count desc limit 15`,
      period
    ),
    sql().query(
      `select name,
              case when device = 'Desktop' then 'Desktop' else 'Mobile' end as device,
              percentile_cont(0.75) within group (order by value) as p75,
              count(*)::int as samples
         from analytics_vitals
        where created_at >= $1 and created_at < $2
        group by 1, 2`,
      period
    ),
    sql()`
      select count(distinct visitor)::int as visitors
        from analytics_views
       where created_at > now() - interval '5 minutes'
    `,
    sql()`
      select path as name, count(distinct visitor)::int as count
        from analytics_views
       where created_at > now() - interval '5 minutes'
       group by path order by count desc limit 5
    `,
    // Real submissions, counted from their own tables.
    sql().query(
      `select
         (select count(*)::int from enquiries
           where created_at >= $1 and created_at < $2) as enquiries,
         (select count(*)::int from applications
           where created_at >= $1 and created_at < $2) as applications,
         (select min(created_at) from analytics_views) as since`,
      period
    ),
  ]);

  return {
    from,
    to,
    current,
    previous,
    series,
    pages,
    entries,
    exits,
    sources,
    campaigns,
    mediums,
    countries,
    cities,
    devices,
    browsers,
    systems,
    languages,
    hours,
    weekdays,
    events,
    eventDetails,
    vitals,
    live: live.visitors,
    livePages,
    leads,
  };
}

// Headline numbers for the admin overview. Null until the tables exist.
export async function visitorSummary() {
  const today = bounds("today");
  const week = bounds("7d");

  try {
    const [row] = (await sql()`
      select
        (select count(distinct visitor)::int from analytics_views
          where created_at > now() - interval '5 minutes') as live,
        (select count(distinct visitor)::int from analytics_views
          where created_at >= ${today.from}) as today,
        (select count(distinct visitor)::int from analytics_views
          where created_at >= ${week.from}) as week,
        (select count(*)::int from analytics_views
          where created_at >= ${week.from}) as views
    `) as { live: number; today: number; week: number; views: number }[];

    return row;
  } catch (error) {
    console.error("VISITOR SUMMARY ERROR:", error);
    return null;
  }
}
