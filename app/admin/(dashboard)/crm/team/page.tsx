import { Trash2 } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { teamWithWorkload } from "@/lib/crm";
import { formatMoneyShort } from "@/lib/crm-shared";
import {
  Badge,
  button,
  card,
  Empty,
  input,
  label,
  PageHeader,
} from "@/app/admin/components/ui";
import { ConfirmButton, SubmitButton } from "@/app/admin/components/controls";
import {
  addTeamMember,
  deleteTeamMember,
  setTeamMemberActive,
} from "../actions";

export default async function TeamPage() {
  await requireAdmin();
  const team = await teamWithWorkload();

  return (
    <main className="max-w-5xl px-6 py-10 lg:px-12">
      <PageHeader
        eyebrow="CRM"
        title="Team"
        description="The people contacts, deals and tasks can be assigned to. This is a roster for the CRM, not a login list."
      />

      <form action={addTeamMember} className={`${card} mb-8 p-5`}>
        <h2 className={label}>Add a team member</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <input
            name="name"
            required
            maxLength={200}
            aria-label="Name"
            placeholder="Name"
            className={`${input} mt-0 min-w-0 flex-1 basis-40`}
          />
          <input
            name="role"
            maxLength={120}
            aria-label="Role"
            placeholder="Role (optional)"
            className={`${input} mt-0 min-w-0 flex-1 basis-40`}
          />
          <input
            name="email"
            type="email"
            maxLength={320}
            aria-label="Email"
            placeholder="Email (optional)"
            className={`${input} mt-0 min-w-0 flex-1 basis-48`}
          />
          <SubmitButton className={button()}>Add</SubmitButton>
        </div>
      </form>

      {team.length ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {team.map((member) => (
            <li
              key={member.id}
              className={`${card} p-5 ${member.active ? "" : "opacity-60"}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate font-medium">{member.name}</h2>
                  <p className="truncate text-xs text-muted">
                    {[member.role, member.email].filter(Boolean).join(" · ") ||
                      "No role set"}
                  </p>
                </div>
                {!member.active && <Badge tone="muted">inactive</Badge>}
              </div>

              <dl className="mt-4 grid grid-cols-3 gap-3 text-sm">
                <Stat title="Open deals" value={`${member.open_deals}`} hint={formatMoneyShort(member.open_value)} />
                <Stat title="Won" value={formatMoneyShort(member.won_value)} hint={`${member.contacts} contacts`} />
                <Stat
                  title="Tasks"
                  value={`${member.open_tasks}`}
                  hint={member.overdue_tasks ? `${member.overdue_tasks} overdue` : "On track"}
                  alert={member.overdue_tasks > 0}
                />
              </dl>

              <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                <form action={setTeamMemberActive}>
                  <input type="hidden" name="id" value={member.id} />
                  <input
                    type="hidden"
                    name="active"
                    value={member.active ? "false" : "true"}
                  />
                  <SubmitButton className={button("ghost", "sm")}>
                    {member.active ? "Mark inactive" : "Reactivate"}
                  </SubmitButton>
                </form>
                <form action={deleteTeamMember}>
                  <input type="hidden" name="id" value={member.id} />
                  <ConfirmButton
                    message={`Remove ${member.name}? Their contacts, deals and tasks stay but become unassigned.`}
                    aria-label={`Remove ${member.name}`}
                    className="p-1 text-muted hover:text-red-700"
                  >
                    <Trash2 size={15} strokeWidth={1.75} aria-hidden />
                  </ConfirmButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className={card}>
          <Empty>No team members yet. Add the first one above.</Empty>
        </div>
      )}
    </main>
  );
}

function Stat({
  title,
  value,
  hint,
  alert = false,
}: {
  title: string;
  value: string;
  hint: string;
  alert?: boolean;
}) {
  return (
    <div>
      <dt className={label}>{title}</dt>
      <dd className="font-display mt-1 text-2xl tabular-nums">{value}</dd>
      <dd className={`text-xs ${alert ? "font-medium text-red-700" : "text-muted"}`}>
        {hint}
      </dd>
    </div>
  );
}
