import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { CONTACT_PAGE_SIZE, contactList, listTeam } from "@/lib/crm";
import {
  CONTACT_KINDS,
  formatMoneyShort,
  isContactKind,
  isUuid,
} from "@/lib/crm-shared";
import {
  Badge,
  button,
  Empty,
  input,
  PageHeader,
  table,
} from "@/app/admin/components/ui";

const kindTones = {
  lead: "amber",
  client: "solid",
  partner: "sky",
  other: "muted",
} as const;

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();

  const params = await searchParams;
  const one = (key: string) =>
    typeof params[key] === "string" ? (params[key] as string).trim() : "";

  const q = one("q").slice(0, 100) || undefined;
  const kindParam = one("kind");
  const kind = isContactKind(kindParam) ? kindParam : undefined;
  const ownerParam = one("owner");
  const owner =
    ownerParam === "none" || isUuid(ownerParam) ? ownerParam : undefined;
  const page = Math.max(1, Math.floor(Number(one("page"))) || 1);

  const [{ rows, total, totals }, team] = await Promise.all([
    contactList({ q, kind, owner, page }),
    listTeam(),
  ]);

  const pages = Math.max(1, Math.ceil(total / CONTACT_PAGE_SIZE));

  const link = (overrides: Record<string, string | number | undefined>) => {
    const next = new URLSearchParams();
    const merged = { q, kind, owner, page, ...overrides };

    for (const [key, value] of Object.entries(merged)) {
      if (value && !(key === "page" && value === 1)) {
        next.set(key, String(value));
      }
    }

    const search = next.toString();
    return `/admin/crm/contacts${search ? `?${search}` : ""}`;
  };

  return (
    <main className="px-6 py-10 lg:px-12">
      <PageHeader
        eyebrow="CRM"
        title="Contacts"
        description={`${totals.all} ${totals.all === 1 ? "person" : "people"} across leads, clients and partners.`}
        actions={
          <Link href="/admin/crm/contacts/new" className={button()}>
            <Plus size={15} strokeWidth={1.75} aria-hidden />
            New contact
          </Link>
        }
      />

      <nav aria-label="Relationship" className="mb-5 flex flex-wrap gap-2 text-sm">
        {[undefined, ...CONTACT_KINDS].map((value) => (
          <Link
            key={value ?? "all"}
            href={link({ kind: value, page: 1 })}
            aria-current={kind === value ? "page" : undefined}
            className={`rounded-full border px-3 py-1 capitalize transition-colors ${
              kind === value
                ? "border-ink bg-ink text-paper"
                : "border-line-strong bg-white text-ink-soft hover:border-ink"
            }`}
          >
            {value ?? "All"}{" "}
            <span className="tabular-nums opacity-60">
              {totals[value ?? "all"]}
            </span>
          </Link>
        ))}
      </nav>

      <form className="mb-6 flex flex-wrap gap-3">
        {kind && <input type="hidden" name="kind" value={kind} />}
        <input
          name="q"
          defaultValue={q}
          placeholder="Search name, company, email or phone"
          aria-label="Search contacts"
          className={`${input} mt-0 min-w-0 flex-1 basis-60`}
        />
        <select
          name="owner"
          defaultValue={owner ?? ""}
          aria-label="Filter by owner"
          className={`${input} mt-0 w-auto min-w-40`}
        >
          <option value="">Any owner</option>
          <option value="none">Unassigned</option>
          {team.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </select>
        <button type="submit" className={button()}>
          Search
        </button>
        {(q || owner) && (
          <Link
            href={link({ q: undefined, owner: undefined, page: 1 })}
            className="self-center text-sm text-muted underline-offset-4 hover:underline"
          >
            Clear
          </Link>
        )}
      </form>

      <div className={table.wrap}>
        <table className={table.table}>
          <thead className={table.head}>
            <tr>
              <th className={table.th}>Contact</th>
              <th className={`${table.th} hidden md:table-cell`}>Owner</th>
              <th className={table.th}>Type</th>
              <th className={`${table.th} hidden text-right md:table-cell`}>
                Open deals
              </th>
              <th className={`${table.th} hidden text-right lg:table-cell`}>
                Won
              </th>
            </tr>
          </thead>
          <tbody className={table.body}>
            {rows.map((row) => (
              <tr key={row.id} className={table.row}>
                <td className={table.td}>
                  <Link
                    href={`/admin/crm/contacts/${row.id}`}
                    className="block font-medium hover:underline"
                  >
                    {row.name}
                  </Link>
                  <span className="block truncate text-xs text-muted">
                    {[row.company, row.email].filter(Boolean).join(" · ")}
                  </span>
                </td>
                <td className={`${table.td} hidden text-muted md:table-cell`}>
                  {row.owner_name ?? "—"}
                </td>
                <td className={table.td}>
                  <Badge tone={kindTones[row.kind]}>{row.kind}</Badge>
                </td>
                <td
                  className={`${table.td} hidden text-right tabular-nums md:table-cell`}
                >
                  {row.open_deals > 0
                    ? `${row.open_deals} · ${formatMoneyShort(row.open_value)}`
                    : "—"}
                </td>
                <td
                  className={`${table.td} hidden text-right tabular-nums lg:table-cell`}
                >
                  {row.won_value > 0 ? formatMoneyShort(row.won_value) : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!rows.length && (
          <Empty>
            {q || kind || owner ? (
              "No contacts match those filters."
            ) : (
              <>
                No contacts yet.{" "}
                <Link
                  href="/admin/crm/contacts/new"
                  className="text-ink underline"
                >
                  Add the first one
                </Link>
              </>
            )}
          </Empty>
        )}
      </div>

      {pages > 1 && (
        <nav
          aria-label="Pages"
          className="mt-6 flex items-center justify-between text-sm"
        >
          {page > 1 ? (
            <Link href={link({ page: page - 1 })} className={button("secondary", "sm")}>
              ← Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="text-muted">
            Page {page} of {pages}
          </span>
          {page < pages ? (
            <Link href={link({ page: page + 1 })} className={button("secondary", "sm")}>
              Next →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </main>
  );
}
