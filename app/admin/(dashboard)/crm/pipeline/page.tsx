import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { listTeam, pipelineDeals, type DealCard } from "@/lib/crm";
import {
  DEAL_STAGES,
  formatDay,
  formatMoney,
  formatMoneyShort,
  isUuid,
  STAGE_LABELS,
} from "@/lib/crm-shared";
import { button, card, input, PageHeader } from "@/app/admin/components/ui";
import StageSelect from "../StageSelect";

export default async function PipelinePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();

  const { owner: rawOwner } = await searchParams;
  const owner =
    typeof rawOwner === "string" && (rawOwner === "none" || isUuid(rawOwner))
      ? rawOwner
      : undefined;

  const [deals, team] = await Promise.all([pipelineDeals(owner), listTeam()]);

  const columns = DEAL_STAGES.map((stage) => {
    const items = deals.filter((deal) => deal.stage === stage);
    return {
      stage,
      items,
      value: items.reduce((sum, deal) => sum + deal.value, 0),
    };
  });

  return (
    <main className="px-6 py-10 lg:px-12">
      <PageHeader
        eyebrow="CRM"
        title="Pipeline"
        description="Every deal by stage. Change a stage from the card; won and lost deals clear off the board after 30 days."
        actions={
          <Link href="/admin/crm/deals/new" className={button()}>
            <Plus size={15} strokeWidth={1.75} aria-hidden />
            New deal
          </Link>
        }
      />

      <form className="mb-6 flex flex-wrap items-center gap-3">
        <select
          name="owner"
          defaultValue={owner ?? ""}
          aria-label="Filter by owner"
          className={`${input} mt-0 w-auto min-w-44`}
        >
          <option value="">Everyone</option>
          <option value="none">Unassigned</option>
          {team.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </select>
        <button type="submit" className={button("secondary")}>
          Filter
        </button>
        {owner && (
          <Link
            href="/admin/crm/pipeline"
            className="text-sm text-muted underline-offset-4 hover:underline"
          >
            Clear
          </Link>
        )}
      </form>

      <div className="-mx-6 overflow-x-auto px-6 pb-4 lg:-mx-12 lg:px-12">
        <div className="flex gap-4">
          {columns.map(({ stage, items, value }) => (
            <section
              key={stage}
              aria-label={STAGE_LABELS[stage]}
              className="w-72 shrink-0 rounded-lg bg-paper-deep/60 p-3"
            >
              <header className="flex items-baseline justify-between px-1 pb-3">
                <h2 className="text-sm font-medium">
                  {STAGE_LABELS[stage]}{" "}
                  <span className="font-normal tabular-nums text-muted">
                    {items.length}
                  </span>
                </h2>
                <span className="text-xs tabular-nums text-muted">
                  {formatMoneyShort(value)}
                </span>
              </header>

              <ul className="space-y-2">
                {items.map((deal) => (
                  <DealItem key={deal.id} deal={deal} />
                ))}
                {!items.length && (
                  <li className="rounded-md border border-dashed border-line-strong px-3 py-6 text-center text-xs text-muted">
                    No deals
                  </li>
                )}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}

function DealItem({ deal }: { deal: DealCard }) {
  return (
    <li className={`${card} p-3.5 text-sm`}>
      <Link
        href={`/admin/crm/deals/${deal.id}`}
        className="block font-medium leading-snug hover:underline"
      >
        {deal.title}
      </Link>
      <Link
        href={`/admin/crm/contacts/${deal.contact_id}`}
        className="mt-1 block truncate text-xs text-muted hover:text-ink"
      >
        {deal.contact_name}
        {deal.company && ` · ${deal.company}`}
      </Link>

      <div className="mt-3 flex items-center justify-between gap-2 text-xs">
        <span className="font-medium tabular-nums" title={formatMoney(deal.value)}>
          {formatMoneyShort(deal.value)}
        </span>
        <span className="truncate text-muted">
          {deal.expected_close
            ? `Close ${formatDay(deal.expected_close)}`
            : (deal.service ?? "")}
        </span>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <StageSelect id={deal.id} stage={deal.stage} />
        </div>
        {deal.owner_name && (
          <span
            title={deal.owner_name}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-[10px] font-medium uppercase text-paper"
          >
            {deal.owner_name.slice(0, 1)}
          </span>
        )}
      </div>
    </li>
  );
}
