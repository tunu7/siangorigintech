import Link from "next/link";
import { ArrowLeft, ArrowRight, Plus } from "lucide-react";
import { visitorSummary } from "@/lib/analytics";
import { overviewData } from "@/lib/admin-queries";
import { crmOverview, dueTaskCount } from "@/lib/crm";
import { requireAdmin } from "@/lib/auth";
import { formatMoneyShort } from "@/lib/crm-shared";
import { SECTIONS } from "@/lib/content-schema";
import StatusBadge from "@/app/admin/components/StatusBadge";
import {
  AREAS,
  areaHref,
  isAreaKey,
  type Area,
  type AreaKey,
} from "@/app/admin/components/areas";
import { button, card, Empty } from "@/app/admin/components/ui";
import { DueLabel, Panel, StageBadge, TaskRow } from "./crm/parts";

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  timeZone: "Asia/Kolkata",
});

const greetingFormat = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  hour12: false,
  timeZone: "Asia/Kolkata",
});

function greeting() {
  const hour = Number(greetingFormat.format(new Date()));
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

// A CRM that hasn't been migrated yet shouldn't take the overview down.
async function safeCrm() {
  try {
    return await crmOverview();
  } catch (error) {
    console.error("OVERVIEW CRM ERROR:", error);
    return null;
  }
}

type Metric = { value: string | number; label: string };

// The admin as a map: four areas side by side. Choosing one zooms in and
// explodes it into its parts, with the work waiting in each.
export default async function OverviewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();

  const { area: areaParam } = await searchParams;
  const focus = isAreaKey(areaParam) ? areaParam : null;

  const [{ stats, applications, enquiries, jobs }, dueTasks, crm, visitors] =
    await Promise.all([
      overviewData(),
      dueTaskCount(),
      safeCrm(),
      visitorSummary(),
    ]);

  const pageCount = Object.keys(SECTIONS).length - 1;

  // The one number that matters in each area, and one per part.
  const headline: Record<AreaKey, Metric & { hint: string }> = {
    inbox: {
      value: stats.unread_enquiries,
      label: "unread",
      hint: `${enquiries.length ? "Latest from " + enquiries[0].name : "Nothing yet"}`,
    },
    sales: {
      value: crm ? formatMoneyShort(crm.openValue) : "—",
      label: "open pipeline",
      hint: crm
        ? `${crm.openCount} open ${crm.openCount === 1 ? "deal" : "deals"} · ${dueTasks} tasks due`
        : "CRM not set up",
    },
    hiring: {
      value: stats.new_applications,
      label: "new applications",
      hint: `${stats.open_jobs} open ${stats.open_jobs === 1 ? "role" : "roles"} · ${stats.applications_week} this week`,
    },
    website: {
      value: stats.published_projects,
      label: "projects live",
      hint: `${pageCount} editable pages`,
    },
  };

  const parts: Record<string, Metric> = {
    "/admin/enquiries": { value: stats.unread_enquiries, label: "unread" },
    "/admin/crm": {
      value: crm?.winRate == null ? "—" : `${crm.winRate}%`,
      label: "win rate",
    },
    "/admin/crm/pipeline": { value: crm?.openCount ?? 0, label: "open deals" },
    "/admin/crm/contacts": {
      value: crm?.counts.contacts ?? 0,
      label: "contacts",
    },
    "/admin/crm/tasks": { value: dueTasks, label: "due" },
    "/admin/crm/team": { value: crm?.workload.length ?? 0, label: "people" },
    "/admin/applications": {
      value: stats.new_applications,
      label: "new",
    },
    "/admin/jobs": { value: stats.open_jobs, label: "open" },
    "/admin/content": { value: pageCount, label: "pages" },
    "/admin/projects": { value: stats.published_projects, label: "published" },
    "/admin/content/settings": { value: "—", label: "site-wide" },
  };

  const area = focus ? AREAS.find((item) => item.key === focus)! : null;

  return (
    <main className="px-5 py-8 lg:px-10">
      {/* Where you are on the map. */}
      <nav
        aria-label="Areas"
        className="mb-8 flex flex-wrap items-center gap-1.5 text-sm"
      >
        <Link
          href="/admin"
          aria-current={!area ? "page" : undefined}
          className={`rounded-full px-3 py-1 transition-colors ${
            !area ? "bg-ink text-paper" : "text-muted hover:text-ink"
          }`}
        >
          All areas
        </Link>
        {AREAS.map((item) => (
          <Link
            key={item.key}
            href={areaHref(item.key)}
            aria-current={item.key === focus ? "page" : undefined}
            className={`rounded-full px-3 py-1 transition-colors ${
              item.key === focus
                ? "bg-ink text-paper"
                : "text-muted hover:text-ink"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      {!area ? (
        <>
          <header className="mb-8">
            <h1 className="font-display text-3xl">{greeting()}</h1>
            <p className="mt-1 text-sm text-muted">
              Four areas. Pick one to see its parts and what’s waiting.
            </p>
          </header>

          {visitors && (
            <Link
              href="/admin/analytics"
              className={`${card} group mb-4 flex flex-wrap items-center gap-x-10 gap-y-3 px-6 py-4 transition-colors hover:border-ink`}
            >
              {[
                [visitors.live, "on the site now"],
                [visitors.today, "visitors today"],
                [visitors.week, "visitors in 7 days"],
                [visitors.views, "page views in 7 days"],
              ].map(([value, text]) => (
                <span key={text} className="flex items-baseline gap-2">
                  <span className="font-display text-2xl tabular-nums">
                    {value}
                  </span>
                  <span className="text-xs text-muted">{text}</span>
                </span>
              ))}
              <span className="ml-auto inline-flex items-center gap-1 text-xs text-muted group-hover:text-ink">
                All analytics
                <ArrowRight size={13} strokeWidth={1.75} aria-hidden />
              </span>
            </Link>
          )}

          {/* The map. */}
          <div className="grid gap-4 md:grid-cols-2">
            {AREAS.map((item, index) => (
              <AreaCard
                key={item.key}
                area={item}
                metric={headline[item.key]}
                index={index}
              />
            ))}
          </div>
        </>
      ) : (
        <div key={area.key} className="animate-fade-up">
          <header className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Link
                href="/admin"
                className="mb-4 inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink"
              >
                <ArrowLeft size={13} strokeWidth={1.75} aria-hidden />
                Back to the map
              </Link>
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-paper">
                  <area.icon size={18} strokeWidth={1.75} aria-hidden />
                </span>
                <h1 className="font-display text-3xl">{area.label}</h1>
              </div>
              <p className="mt-2 text-sm text-muted">{area.description}</p>
            </div>
            <p className="text-right">
              <span className="font-display block text-4xl tabular-nums">
                {headline[area.key].value}
              </span>
              <span className="text-xs text-muted">
                {headline[area.key].label}
              </span>
            </p>
          </header>

          {/* Exploded: the area's parts hang from it on leader lines. */}
          <Exploded count={area.parts.length}>
            {area.parts.map((part) => (
              <Link
                key={part.href}
                href={part.href}
                className={`${card} group relative block p-4 transition-colors hover:border-ink`}
              >
                <span className="flex items-center justify-between">
                  <part.icon
                    size={16}
                    strokeWidth={1.75}
                    aria-hidden
                    className="text-muted group-hover:text-ink"
                  />
                  <ArrowRight
                    size={14}
                    strokeWidth={1.75}
                    aria-hidden
                    className="text-line-strong transition-transform group-hover:translate-x-0.5 group-hover:text-ink"
                  />
                </span>
                <span className="mt-4 block text-sm font-medium">
                  {part.label}
                </span>
                <span className="mt-0.5 block text-xs text-muted">
                  <span className="font-medium tabular-nums text-ink">
                    {parts[part.href]?.value}
                  </span>{" "}
                  {parts[part.href]?.label}
                </span>
              </Link>
            ))}
          </Exploded>

          <div className="mt-10 grid gap-5 xl:grid-cols-2">
            {area.key === "inbox" && (
              <Panel title="Latest enquiries" href="/admin/enquiries">
                {enquiries.length ? (
                  <ul className="divide-y divide-line">
                    {enquiries.map((row) => (
                      <li key={row.id}>
                        <Link
                          href={`/admin/enquiries/${row.id}`}
                          className="block px-5 py-3.5 text-sm transition-colors hover:bg-paper"
                        >
                          <span className="flex items-center gap-2">
                            {!row.read_at && (
                              <span
                                className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand"
                                aria-label="Unread"
                              />
                            )}
                            <span
                              className={`flex-1 truncate ${row.read_at ? "" : "font-medium"}`}
                            >
                              {row.name}
                            </span>
                            <span className="text-xs tabular-nums text-muted">
                              {dateFormat.format(new Date(row.created_at))}
                            </span>
                          </span>
                          <span className="mt-1 block truncate text-xs text-muted">
                            {row.message}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Empty>No enquiries yet.</Empty>
                )}
              </Panel>
            )}

            {area.key === "sales" &&
              (crm ? (
                <>
                  <Panel title="Next up" href="/admin/crm/tasks">
                    {crm.tasks.length ? (
                      <ul className="divide-y divide-line">
                        {crm.tasks.map((task) => (
                          <TaskRow key={task.id} task={task} />
                        ))}
                      </ul>
                    ) : (
                      <Empty>No open tasks.</Empty>
                    )}
                  </Panel>
                  <Panel title="Closing soon" href="/admin/crm/pipeline">
                    {crm.closing.length ? (
                      <ul className="divide-y divide-line">
                        {crm.closing.map((deal) => (
                          <li key={deal.id}>
                            <Link
                              href={`/admin/crm/deals/${deal.id}`}
                              className="flex items-center gap-3 px-5 py-3.5 text-sm transition-colors hover:bg-paper"
                            >
                              <span className="min-w-0 flex-1">
                                <span className="block truncate font-medium">
                                  {deal.title}
                                </span>
                                <span className="block truncate text-xs text-muted">
                                  {deal.company || deal.contact_name} ·{" "}
                                  {formatMoneyShort(deal.value)}
                                </span>
                              </span>
                              <StageBadge stage={deal.stage} />
                              <DueLabel date={deal.expected_close} />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <Empty>No deals with a close date.</Empty>
                    )}
                  </Panel>
                </>
              ) : (
                <Panel title="CRM">
                  <Empty>
                    The CRM tables aren’t set up yet. Run the database
                    migration to start tracking deals.
                  </Empty>
                </Panel>
              ))}

            {area.key === "hiring" && (
              <>
                <Panel title="Latest applications" href="/admin/applications">
                  {applications.length ? (
                    <ul className="divide-y divide-line">
                      {applications.map((row) => (
                        <li key={row.id}>
                          <Link
                            href={`/admin/applications/${row.id}`}
                            className="flex items-center gap-4 px-5 py-3.5 text-sm transition-colors hover:bg-paper"
                          >
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-medium">
                                {row.name}
                              </span>
                              <span className="block truncate text-xs text-muted">
                                {row.job_title}
                              </span>
                            </span>
                            <StatusBadge status={row.status} />
                            <span className="w-14 text-right text-xs tabular-nums text-muted">
                              {dateFormat.format(new Date(row.created_at))}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <Empty>No applications yet.</Empty>
                  )}
                </Panel>
                <Panel title="Open roles" href="/admin/jobs">
                  {jobs.length ? (
                    <ul className="divide-y divide-line">
                      {jobs.map((job) => (
                        <li key={job.slug}>
                          <Link
                            href={`/admin/applications?job=${job.slug}`}
                            className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm transition-colors hover:bg-paper"
                          >
                            <span className="truncate font-medium">
                              {job.title}
                            </span>
                            <span className="shrink-0 text-xs tabular-nums text-muted">
                              {job.applications} applied
                              {job.new_applications > 0 &&
                                ` · ${job.new_applications} new`}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <Empty>
                      No open roles.{" "}
                      <Link href="/admin/jobs/new" className="text-ink underline">
                        Post one
                      </Link>
                    </Empty>
                  )}
                </Panel>
              </>
            )}

            {area.key === "website" && (
              <Panel title="Pages" href="/admin/content">
                <ul className="divide-y divide-line">
                  {Object.entries(SECTIONS)
                    .filter(([key]) => key !== "settings")
                    .map(([key, section]) => (
                      <li key={key}>
                        <Link
                          href={`/admin/content/${key}`}
                          className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm transition-colors hover:bg-paper"
                        >
                          <span className="min-w-0">
                            <span className="block font-medium">
                              {section.title}
                            </span>
                            <span className="block truncate text-xs text-muted">
                              {section.description}
                            </span>
                          </span>
                          <ArrowRight
                            size={14}
                            strokeWidth={1.75}
                            aria-hidden
                            className="shrink-0 text-muted"
                          />
                        </Link>
                      </li>
                    ))}
                </ul>
              </Panel>
            )}

            <QuickActions area={area.key} />
          </div>
        </div>
      )}
    </main>
  );
}

// One area on the map: what it is, its headline number and its parts in
// miniature. The whole card zooms in.
function AreaCard({
  area,
  metric,
  index,
}: {
  area: Area;
  metric: Metric & { hint: string };
  index: number;
}) {
  return (
    <Link
      href={areaHref(area.key)}
      className={`${card} group relative flex flex-col p-6 transition-colors hover:border-ink`}
    >
      <span className="flex items-center justify-between">
        <span className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-paper-deep text-ink transition-colors group-hover:bg-ink group-hover:text-paper">
            <area.icon size={17} strokeWidth={1.75} aria-hidden />
          </span>
          <span className="text-base font-semibold tracking-tight">
            {area.label}
          </span>
        </span>
        <span className="text-xs tabular-nums text-muted">
          {String(index + 1).padStart(2, "0")}
        </span>
      </span>

      <span className="mt-8 flex items-baseline gap-2">
        <span className="font-display text-5xl tabular-nums">
          {metric.value}
        </span>
        <span className="text-sm text-muted">{metric.label}</span>
      </span>
      <span className="mt-1 block truncate text-xs text-muted">
        {metric.hint}
      </span>

      {/* The parts, folded: shown as a row of small labels. */}
      <span className="mt-6 flex flex-wrap items-center gap-1.5 border-t border-line pt-4">
        {area.parts.map((part) => (
          <span
            key={part.href}
            className="rounded-md bg-paper-deep px-2 py-0.5 text-[11px] text-ink-soft"
          >
            {part.label}
          </span>
        ))}
        <ArrowRight
          size={15}
          strokeWidth={1.75}
          aria-hidden
          className="ml-auto text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink"
        />
      </span>
    </Link>
  );
}

// Lays out parts under a shared rail with a drop line to each, like the
// callouts of an exploded drawing. On phones they stack on a left rail.
function Exploded({
  count,
  children,
}: {
  count: number;
  children: React.ReactNode;
}) {
  const columns =
    count >= 5
      ? "md:grid-cols-5"
      : count === 4
        ? "md:grid-cols-4"
        : count === 3
          ? "md:grid-cols-3"
          : count === 2
            ? "md:grid-cols-2"
            : "md:grid-cols-1 md:max-w-xs";

  return (
    <div className="relative mt-8 pl-5 md:pl-0 md:pt-8">
      {/* Trunk from the header down to the rail. */}
      <span
        aria-hidden
        className="absolute left-0 top-0 h-full w-px bg-line-strong md:left-6 md:h-4"
      />
      <div
        className={`grid gap-3 md:gap-4 ${columns} [&>*]:before:absolute [&>*]:before:-left-5 [&>*]:before:top-1/2 [&>*]:before:h-px [&>*]:before:w-5 [&>*]:before:bg-line-strong md:[&>*]:before:left-6 md:[&>*]:before:-top-4 md:[&>*]:before:h-4 md:[&>*]:before:w-px`}
      >
        {children}
      </div>
      {/* The rail across the tops of the parts. */}
      {count > 1 && (
        <span
          aria-hidden
          className="absolute hidden h-px bg-line-strong md:block"
          style={{
            top: "1rem",
            left: "1.5rem",
            // From the first part's drop line to the last one's: one
            // column's width (gaps are 1rem) less the 1.5rem inset.
            right: `calc((100% - ${Math.min(count, 5) - 1}rem) / ${Math.min(count, 5)} - 1.5rem)`,
          }}
        />
      )}
    </div>
  );
}

function QuickActions({ area }: { area: AreaKey }) {
  const actions: Record<AreaKey, { href: string; label: string }[]> = {
    inbox: [{ href: "/admin/enquiries?view=unread", label: "Read unread" }],
    sales: [
      { href: "/admin/crm/deals/new", label: "New deal" },
      { href: "/admin/crm/contacts/new", label: "New contact" },
    ],
    hiring: [{ href: "/admin/jobs/new", label: "New job" }],
    website: [{ href: "/admin/projects/new", label: "New project" }],
  };

  return (
    <section className={`${card} p-5`}>
      <h2 className="text-sm font-medium">Quick actions</h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {actions[area].map((action) => (
          <Link key={action.href} href={action.href} className={button("secondary")}>
            <Plus size={15} strokeWidth={1.75} aria-hidden />
            {action.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
