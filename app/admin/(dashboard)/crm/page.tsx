import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { crmOverview } from "@/lib/crm";
import {
  formatDay,
  formatMoney,
  formatMoneyShort,
  OPEN_STAGES,
  STAGE_LABELS,
  timeAgo,
} from "@/lib/crm-shared";
import { button, card, Empty, label, PageHeader } from "@/app/admin/components/ui";
import { Panel, TaskRow } from "./parts";

export default async function CrmOverviewPage() {
  await requireAdmin();
  const data = await crmOverview();

  const tiles = [
    {
      label: "Open pipeline",
      value: formatMoneyShort(data.openValue),
      hint: `${data.openCount} open ${data.openCount === 1 ? "deal" : "deals"}`,
      href: "/admin/crm/pipeline",
    },
    {
      label: "Weighted forecast",
      value: formatMoneyShort(data.weightedValue),
      hint: "Value × stage likelihood",
      href: "/admin/crm/pipeline",
    },
    {
      label: "Won this month",
      value: formatMoneyShort(data.wonMonth.value),
      hint: `${data.wonMonth.count} won · ${data.lostMonth} lost`,
      href: "/admin/crm/pipeline",
    },
    {
      label: "Win rate",
      value: data.winRate === null ? "—" : `${data.winRate}%`,
      hint: `${data.wonTotal.count} won all time`,
      href: "/admin/crm/pipeline",
    },
  ];

  const maxStage = Math.max(
    1,
    ...OPEN_STAGES.map((stage) => data.byStage[stage]?.value ?? 0)
  );
  const maxService = Math.max(1, ...data.services.map((row) => row.value));

  return (
    <main className="px-5 py-8 lg:px-10">
      <PageHeader
        title="Business overview"
        description="Pipeline, follow-ups and team workload in one place."
        actions={
          <>
            <Link href="/admin/crm/contacts/new" className={button("secondary")}>
              <Plus size={15} strokeWidth={1.75} aria-hidden />
              Contact
            </Link>
            <Link href="/admin/crm/deals/new" className={button()}>
              <Plus size={15} strokeWidth={1.75} aria-hidden />
              Deal
            </Link>
          </>
        }
      />

      {data.counts.unlinked_enquiries > 0 && (
        <Link
          href="/admin/enquiries"
          className={`${card} mb-3 flex items-center justify-between gap-4 px-5 py-3 text-sm transition-colors hover:border-ink`}
        >
          <span>
            <strong className="font-medium">
              {data.counts.unlinked_enquiries}
            </strong>{" "}
            website {data.counts.unlinked_enquiries === 1 ? "enquiry isn't" : "enquiries aren't"}{" "}
            in the CRM yet.
          </span>
          <span className="text-xs text-muted">Review inbox →</span>
        </Link>
      )}

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line xl:grid-cols-4">
        {tiles.map((tile) => (
          <Link
            key={tile.label}
            href={tile.href}
            className="bg-white p-4 transition-colors hover:bg-paper sm:p-5"
          >
            <p className={label}>{tile.label}</p>
            <p className="font-display mt-2 text-3xl tabular-nums">
              {tile.value}
            </p>
            <p className="mt-1 text-xs text-muted">{tile.hint}</p>
          </Link>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="min-w-0 space-y-6">
          <Panel title="Pipeline by stage" href="/admin/crm/pipeline" linkLabel="Open board">
            <ul className="space-y-4 p-5">
              {OPEN_STAGES.map((stage) => {
                const row = data.byStage[stage] ?? { count: 0, value: 0 };

                return (
                  <li key={stage}>
                    <div className="flex items-baseline justify-between text-sm">
                      <span>{STAGE_LABELS[stage]}</span>
                      <span className="text-xs tabular-nums text-muted">
                        {row.count} · {formatMoney(row.value)}
                      </span>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-paper-deep">
                      <div
                        className="h-2 rounded-full bg-brand"
                        style={{ width: `${(row.value / maxStage) * 100}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </Panel>

          <Panel title="Open value by service">
            {data.services.length ? (
              <ul className="space-y-4 p-5">
                {data.services.map((row) => (
                  <li key={row.service}>
                    <div className="flex items-baseline justify-between gap-4 text-sm">
                      <span className="truncate">{row.service}</span>
                      <span className="shrink-0 text-xs tabular-nums text-muted">
                        {row.count} · {formatMoney(row.value)}
                      </span>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-paper-deep">
                      <div
                        className="h-2 rounded-full bg-ink"
                        style={{ width: `${(row.value / maxService) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>No open deals yet.</Empty>
            )}
          </Panel>

          <Panel title="Team workload" href="/admin/crm/team" linkLabel="Manage team">
            {data.workload.length ? (
              <ul className="divide-y divide-line">
                {data.workload.map((member) => (
                  <li
                    key={member.id}
                    className="flex flex-wrap items-center gap-x-6 gap-y-1 px-5 py-3.5 text-sm"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">
                        {member.name}
                      </span>
                      {member.role && (
                        <span className="block truncate text-xs text-muted">
                          {member.role}
                        </span>
                      )}
                    </span>
                    <span className="text-xs tabular-nums text-muted">
                      {member.open_deals} deals · {formatMoneyShort(member.open_value)}
                    </span>
                    <span className="text-xs tabular-nums text-muted">
                      {member.open_tasks} tasks
                      {member.overdue_tasks > 0 && (
                        <span className="font-medium text-red-700">
                          {" "}
                          · {member.overdue_tasks} overdue
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>
                No team members yet.{" "}
                <Link href="/admin/crm/team" className="text-ink underline">
                  Add your team
                </Link>
              </Empty>
            )}
          </Panel>
        </div>

        <div className="min-w-0 space-y-6">
          <Panel title="Follow-ups" href="/admin/crm/tasks">
            {data.tasks.length ? (
              <ul className="divide-y divide-line">
                {data.tasks.map((task) => (
                  <TaskRow key={task.id} task={task} />
                ))}
              </ul>
            ) : (
              <Empty>Nothing waiting. Nice.</Empty>
            )}
            {data.counts.overdue_tasks > 0 && (
              <p className="border-t border-line px-5 py-3 text-xs font-medium text-red-700">
                {data.counts.overdue_tasks} overdue{" "}
                {data.counts.overdue_tasks === 1 ? "task" : "tasks"} across the team
              </p>
            )}
          </Panel>

          <Panel title="Closing soon" href="/admin/crm/pipeline" linkLabel="Open board">
            {data.closing.length ? (
              <ul className="divide-y divide-line">
                {data.closing.map((deal) => (
                  <li key={deal.id}>
                    <Link
                      href={`/admin/crm/deals/${deal.id}`}
                      className="flex items-center gap-4 px-5 py-3.5 text-sm transition-colors hover:bg-paper"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">
                          {deal.title}
                        </span>
                        <span className="block truncate text-xs text-muted">
                          {deal.contact_name}
                          {deal.company && ` · ${deal.company}`}
                        </span>
                      </span>
                      <span className="shrink-0 text-right text-xs tabular-nums text-muted">
                        <span className="block text-ink">
                          {formatMoneyShort(deal.value)}
                        </span>
                        {deal.expected_close && formatDay(deal.expected_close)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>Set an expected close date on a deal to see it here.</Empty>
            )}
          </Panel>

          <Panel title="Recent activity">
            {data.activities.length ? (
              <ul className="divide-y divide-line">
                {data.activities.map((activity) => (
                  <li key={activity.id}>
                    <Link
                      href={`/admin/crm/contacts/${activity.contact_id}`}
                      className="block px-5 py-3.5 text-sm transition-colors hover:bg-paper"
                    >
                      <span className="flex items-center justify-between gap-3">
                        <span className="truncate font-medium">
                          {activity.contact_name}
                        </span>
                        <span className="shrink-0 text-xs text-muted">
                          {activity.kind} · {timeAgo(activity.created_at)}
                        </span>
                      </span>
                      <span className="mt-1 line-clamp-2 block text-xs text-muted">
                        {activity.body}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>Calls, emails and notes you log will appear here.</Empty>
            )}
          </Panel>
        </div>
      </div>
    </main>
  );
}
