import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import {
  analyticsData,
  isRangeKey,
  RANGES,
  type RangeKey,
  type Row,
  type Vital,
} from "@/lib/analytics";
import { EVENT_LABELS, type EventName } from "@/lib/track";
import { card, Empty, PageHeader, table } from "@/app/admin/components/ui";
import { Panel } from "../crm/parts";
import TrafficChart, { type Point } from "./TrafficChart";

export const metadata: Metadata = { title: "Analytics" };

const number = new Intl.NumberFormat("en-IN");
const countryNames = new Intl.DisplayNames(["en"], { type: "region" });
const languageNames = new Intl.DisplayNames(["en"], { type: "language" });
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function duration(ms: number | null) {
  if (!ms) return "—";
  const seconds = Math.round(ms / 1000);
  return seconds < 60
    ? `${seconds}s`
    : `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
}

const percent = (value: number | null) =>
  value === null ? "—" : `${Math.round(value)}%`;

// Browser-supplied codes may be invalid, which Intl rejects.
function named(names: Intl.DisplayNames, code: string) {
  try {
    return names.of(code) ?? code;
  } catch {
    return code;
  }
}

const country = (code: string) => named(countryNames, code);

// Every slot in the range, including the ones nobody visited.
function timeline(
  from: Date,
  to: Date,
  bucket: "hour" | "day" | "month",
  rows: { bucket: string; visitors: number; views: number }[]
): Point[] {
  const found = new Map(rows.map((row) => [row.bucket, row]));
  // Shift into India time, then read the UTC fields.
  const local = (date: Date) => new Date(date.getTime() + 5.5 * 3_600_000);
  const cursor = local(from);
  const end = local(to);
  const format = new Intl.DateTimeFormat("en-IN", {
    timeZone: "UTC",
    ...(bucket === "hour"
      ? { hour: "numeric" }
      : bucket === "day"
        ? { day: "numeric", month: "short" }
        : { month: "short", year: "2-digit" }),
  });

  if (bucket === "month") cursor.setUTCDate(1);

  const points: Point[] = [];

  while (cursor <= end) {
    const key = cursor.toISOString().slice(0, 16);
    const row = found.get(key);
    points.push({
      label: format.format(cursor),
      visitors: row?.visitors ?? 0,
      views: row?.views ?? 0,
    });

    if (bucket === "hour") cursor.setUTCHours(cursor.getUTCHours() + 1);
    else if (bucket === "day") cursor.setUTCDate(cursor.getUTCDate() + 1);
    else cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }

  return points;
}

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();

  const { range: param } = await searchParams;
  const range: RangeKey = isRangeKey(param) ? param : "30d";

  let data;
  try {
    data = await analyticsData(range);
  } catch (error) {
    // 42P01: the tables haven't been created yet.
    if ((error as { code?: string }).code !== "42P01") throw error;

    return (
      <main className="px-5 py-8 lg:px-10">
        <PageHeader title="Analytics" />
        <section className={card}>
          <Empty>
            The analytics tables aren’t set up yet. Run the database migration
            (npm run db:migrate) to start recording visits.
          </Empty>
        </section>
      </main>
    );
  }

  const { current, previous, leads } = data;
  const { bucket } = RANGES[range];

  const perVisit = (totals: typeof current) =>
    totals.visits ? totals.views / totals.visits : null;

  const metrics = [
    {
      label: "Visitors",
      value: number.format(current.visitors),
      change: change(current.visitors, previous.visitors),
    },
    {
      label: "Visits",
      value: number.format(current.visits),
      change: change(current.visits, previous.visits),
    },
    {
      label: "Page views",
      value: number.format(current.views),
      change: change(current.views, previous.views),
    },
    {
      label: "Pages per visit",
      value: perVisit(current)?.toFixed(1) ?? "—",
      change: change(perVisit(current), perVisit(previous)),
    },
    {
      label: "Time per visit",
      value: duration(current.duration),
      change: change(current.duration, previous.duration),
    },
    {
      label: "Bounce rate",
      value: percent(current.bounce),
      change: change(current.bounce, previous.bounce),
      lowerIsBetter: true,
    },
    {
      label: "Scroll depth",
      value: percent(current.scroll),
      change: change(current.scroll, previous.scroll),
    },
    { label: "Enquiries", value: number.format(leads.enquiries) },
    { label: "Job applications", value: number.format(leads.applications) },
    {
      label: "Enquiry rate",
      value: current.visitors
        ? `${((leads.enquiries / current.visitors) * 100).toFixed(1)}%`
        : "—",
    },
  ];

  const byHour = Array.from({ length: 24 }, (_, hour) => ({
    name: `${String(hour).padStart(2, "0")}:00`,
    count: data.hours.find((row) => Number(row.name) === hour)?.count ?? 0,
  }));
  const byWeekday = WEEKDAYS.map((name, index) => ({
    name,
    count: data.weekdays.find((row) => Number(row.name) === index + 1)?.count ?? 0,
  }));

  return (
    <main className="px-5 py-8 lg:px-10">
      <PageHeader
        title="Analytics"
        description={
          leads.since
            ? `Recording since ${new Date(leads.since).toLocaleDateString("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" })}. Times are India time.`
            : "No visits recorded yet. Numbers appear once people browse the live site."
        }
        actions={
          <nav aria-label="Date range" className="flex flex-wrap gap-1 text-sm">
            {Object.entries(RANGES).map(([key, item]) => (
              <Link
                key={key}
                href={`/admin/analytics?range=${key}`}
                aria-current={key === range ? "page" : undefined}
                className={`rounded-full px-3 py-1 transition-colors ${
                  key === range ? "bg-ink text-paper" : "text-muted hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        }
      />

      <section className={`${card} mb-5 flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3.5 text-sm`}>
        <p className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-brand-light" aria-hidden />
          <span className="font-semibold tabular-nums">{data.live}</span>
          on the site in the last 5 minutes
        </p>
        {data.livePages.map((page) => (
          <span key={page.name} className="text-xs text-muted">
            {page.name} · {page.count}
          </span>
        ))}
      </section>

      <dl className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-5">
        {metrics.map((metric) => (
          <div key={metric.label} className={`${card} p-4`}>
            <dt className="text-xs text-muted">{metric.label}</dt>
            <dd className="mt-1 text-2xl font-semibold tracking-tight">
              {metric.value}
            </dd>
            {metric.change != null && (
              <dd
                className={`text-xs tabular-nums ${
                  metric.change === 0
                    ? "text-muted"
                    : metric.change > 0 !== Boolean(metric.lowerIsBetter)
                      ? "text-brand"
                      : "text-red-700"
                }`}
              >
                {metric.change > 0 ? "↑" : metric.change < 0 ? "↓" : ""}{" "}
                {Math.abs(metric.change)}% vs previous
              </dd>
            )}
          </div>
        ))}
      </dl>

      <section className={`${card} mb-5`}>
        <TrafficChart points={timeline(data.from, data.to, bucket, data.series)} />
      </section>

      <section className={`${table.wrap} mb-5`}>
        <h2 className="border-b border-line px-5 py-3.5 text-sm font-medium">
          Pages
        </h2>
        {data.pages.length ? (
          <table className="w-full text-left text-sm">
            <thead className={table.head}>
              <tr>
                <th className={table.th}>Page</th>
                <th className={table.th}>Views</th>
                <th className={table.th}>Visitors</th>
                <th className={table.th}>Avg. time</th>
                <th className={table.th}>Scrolled</th>
              </tr>
            </thead>
            <tbody className={table.body}>
              {data.pages.map((page) => (
                <tr key={page.path} className={table.row}>
                  <td className={`${table.td} break-all`}>{page.path}</td>
                  <td className={`${table.td} tabular-nums`}>{page.views}</td>
                  <td className={`${table.td} tabular-nums`}>{page.visitors}</td>
                  <td className={`${table.td} tabular-nums`}>
                    {duration(page.duration)}
                  </td>
                  <td className={`${table.td} tabular-nums`}>
                    {percent(page.scroll)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <Empty>No page views in this period.</Empty>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-2 2xl:grid-cols-3">
        <Bars title="Where visitors come from" unit="visits" rows={data.sources} />
        <Bars title="Landing pages" unit="visits" rows={data.entries} />
        <Bars title="Exit pages" unit="visits" rows={data.exits} />
        <Bars
          title="Campaigns"
          unit="visits"
          rows={data.campaigns}
          empty="Add ?utm_source=…&utm_campaign=… to links you share to see them here."
        />
        <Bars
          title="Campaign channels"
          unit="visits"
          rows={data.mediums}
          empty="Comes from utm_medium on links you share."
        />
        <Bars
          title="Countries"
          unit="visitors"
          rows={data.countries.map((r) => ({ ...r, name: country(r.name) }))}
        />
        <Bars
          title="Cities"
          unit="visitors"
          rows={data.cities.map((r) => {
            const [city, code] = String(r.name).split(", ");
            return { ...r, name: code ? `${city}, ${country(code)}` : city };
          })}
        />
        <Bars title="Devices" unit="visitors" rows={data.devices} />
        <Bars title="Browsers" unit="visitors" rows={data.browsers} />
        <Bars title="Operating systems" unit="visitors" rows={data.systems} />
        <Bars
          title="Languages"
          unit="visitors"
          rows={data.languages.map((r) => ({
            ...r,
            name: named(languageNames, r.name),
          }))}
        />
        <Bars
          title="Actions taken"
          unit="times"
          rows={data.events.map((r) => ({
            ...r,
            name: EVENT_LABELS[r.name as EventName] ?? r.name,
          }))}
        />
        <Bars
          title="Action details"
          unit="times"
          rows={data.eventDetails.map((r) => ({
            name: `${EVENT_LABELS[r.name as EventName] ?? r.name}: ${r.label}`,
            count: r.count,
          }))}
        />
        <Bars title="Day of the week" unit="visitors" rows={byWeekday} />
        <Bars title="Hour of the day" unit="visitors" rows={byHour} />
      </div>

      <Vitals rows={data.vitals} />
    </main>
  );
}

function change(now: number | null, before: number | null) {
  if (now === null || !before) return null;
  return Math.round(((now - before) / before) * 100);
}

// A ranked list with a bar behind each value.
function Bars({
  title,
  unit,
  rows,
  empty = "Nothing recorded yet.",
}: {
  title: string;
  unit: string;
  rows: Row[];
  empty?: string;
}) {
  const max = Math.max(1, ...rows.map((row) => row.count));

  return (
    <Panel title={title}>
      {rows.some((row) => row.count > 0) ? (
        <ul className="max-h-80 space-y-1 overflow-y-auto p-3">
          {rows.map((row) => (
            <li
              key={row.name}
              title={`${row.name}: ${row.count} ${unit}`}
              className="relative flex justify-between gap-3 px-2 py-1.5 text-sm"
            >
              <span
                aria-hidden
                className="absolute inset-y-0 left-0 rounded-r bg-[#2a78d6]/15"
                style={{ width: `${(row.count / max) * 100}%` }}
              />
              <span className="relative min-w-0 truncate">{row.name}</span>
              <span className="relative tabular-nums text-muted">
                {number.format(row.count)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-5 py-10 text-center text-sm text-muted">{empty}</p>
      )}
    </Panel>
  );
}

// Google's "good" and "poor" thresholds, measured at the 75th percentile.
const VITALS = [
  { name: "LCP", label: "Main content appears", good: 2500, poor: 4000 },
  { name: "INP", label: "Response to taps and clicks", good: 200, poor: 500 },
  { name: "CLS", label: "Layout shifting", good: 0.1, poor: 0.25 },
  { name: "FCP", label: "First thing appears", good: 1800, poor: 3000 },
  { name: "TTFB", label: "Server response", good: 800, poor: 1800 },
];

function Vitals({ rows }: { rows: Vital[] }) {
  return (
    <section className={`${table.wrap} mt-5`}>
      <h2 className="border-b border-line px-5 py-3.5 text-sm font-medium">
        Speed (Core Web Vitals, 75th percentile)
      </h2>
      <table className="w-full text-left text-sm">
        <thead className={table.head}>
          <tr>
            <th className={table.th}>Measure</th>
            <th className={table.th}>Desktop</th>
            <th className={table.th}>Phone and tablet</th>
          </tr>
        </thead>
        <tbody className={table.body}>
          {VITALS.map((vital) => (
            <tr key={vital.name}>
              <td className={table.td}>
                {vital.label}{" "}
                <span className="text-xs text-muted">{vital.name}</span>
              </td>
              {["Desktop", "Mobile"].map((device) => {
                const row = rows.find(
                  (r) => r.name === vital.name && r.device === device
                );
                if (!row) {
                  return (
                    <td key={device} className={`${table.td} text-muted`}>
                      —
                    </td>
                  );
                }
                const rating =
                  row.p75 <= vital.good
                    ? "✓ Good"
                    : row.p75 <= vital.poor
                      ? "! Needs work"
                      : "✕ Poor";
                return (
                  <td key={device} className={`${table.td} tabular-nums`}>
                    {vital.name === "CLS"
                      ? row.p75.toFixed(2)
                      : vital.name === "INP"
                        ? `${Math.round(row.p75)} ms`
                        : `${(row.p75 / 1000).toFixed(2)} s`}{" "}
                    <span className="text-xs text-muted">
                      {rating} · {row.samples} samples
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
