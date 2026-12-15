import Link from "next/link";
import { notFound } from "next/navigation";
import { Mail, Phone, Plus } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getContactDetail, listTeam } from "@/lib/crm";
import {
  ACTIVITY_KINDS,
  formatDay,
  formatMoney,
  formatTimestamp,
  timeAgo,
} from "@/lib/crm-shared";
import {
  Badge,
  button,
  card,
  Empty,
  input,
  label,
} from "@/app/admin/components/ui";
import { ConfirmButton, SubmitButton } from "@/app/admin/components/controls";
import {
  addActivity,
  createTask,
  deleteActivity,
  deleteContact,
  updateContact,
} from "../../actions";
import CrmForm from "../../CrmForm";
import { ContactFields } from "../../fields";
import { Panel, StageBadge, TaskRow } from "../../parts";

export default async function ContactPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const [data, team] = await Promise.all([getContactDetail(id), listTeam()]);

  if (!data) notFound();

  const { contact, deals, tasks, activities } = data;

  return (
    <main className="max-w-6xl px-6 py-10 lg:px-12">
      <Link
        href="/admin/crm/contacts"
        className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted hover:text-ink"
      >
        ← All contacts
      </Link>

      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl">{contact.name}</h1>
          <p className="mt-2 text-muted">
            {[contact.company, contact.source && `via ${contact.source}`]
              .filter(Boolean)
              .join(" · ") || "No company"}{" "}
            · Added {formatTimestamp(contact.created_at)}
          </p>
          <div className="mt-3">
            <Badge tone={contact.kind === "client" ? "solid" : "amber"}>
              {contact.kind}
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {contact.email && (
            <a href={`mailto:${contact.email}`} className={button("secondary")}>
              <Mail size={15} strokeWidth={1.75} aria-hidden />
              Email
            </a>
          )}
          {contact.phone && (
            <a href={`tel:${contact.phone}`} className={button("secondary")}>
              <Phone size={15} strokeWidth={1.75} aria-hidden />
              Call
            </a>
          )}
          <Link
            href={`/admin/crm/deals/new?contact=${contact.id}`}
            className={button()}
          >
            <Plus size={15} strokeWidth={1.75} aria-hidden />
            New deal
          </Link>
        </div>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <div className="min-w-0 space-y-6">
          <Panel title="Log activity">
            <form action={addActivity} className="space-y-3 p-5">
              <input type="hidden" name="contact_id" value={contact.id} />
              <textarea
                name="body"
                required
                rows={3}
                maxLength={5000}
                aria-label="What happened?"
                placeholder="What happened? Call summary, email sent, decision made…"
                className={`${input} mt-0 resize-y`}
              />
              <div className="flex flex-wrap items-center gap-3">
                <select
                  name="kind"
                  aria-label="Type"
                  className={`${input} mt-0 w-auto capitalize`}
                >
                  {ACTIVITY_KINDS.map((kind) => (
                    <option key={kind} value={kind}>
                      {kind}
                    </option>
                  ))}
                </select>
                {deals.length > 0 && (
                  <select
                    name="deal_id"
                    aria-label="Related deal"
                    className={`${input} mt-0 w-auto min-w-0 max-w-56`}
                  >
                    <option value="">No specific deal</option>
                    {deals.map((deal) => (
                      <option key={deal.id} value={deal.id}>
                        {deal.title}
                      </option>
                    ))}
                  </select>
                )}
                <SubmitButton className={button("primary", "sm")}>
                  Add to timeline
                </SubmitButton>
              </div>
            </form>

            {activities.length > 0 && (
              <ul className="divide-y divide-line border-t border-line">
                {activities.map((activity) => (
                  <li key={activity.id} className="px-5 py-4 text-sm">
                    <div className="flex items-center justify-between gap-3 text-xs text-muted">
                      <span>
                        <span className="font-medium capitalize text-ink-soft">
                          {activity.kind}
                        </span>
                        {activity.deal_title && ` · ${activity.deal_title}`}
                        {" · "}
                        <time
                          dateTime={activity.created_at}
                          title={formatTimestamp(activity.created_at)}
                        >
                          {timeAgo(activity.created_at)}
                        </time>
                      </span>
                      <form action={deleteActivity}>
                        <input type="hidden" name="id" value={activity.id} />
                        <ConfirmButton
                          message="Delete this entry from the timeline?"
                          className="hover:text-red-700"
                        >
                          Delete
                        </ConfirmButton>
                      </form>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap leading-6">
                      {activity.body}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Deals">
            {deals.length ? (
              <ul className="divide-y divide-line">
                {deals.map((deal) => (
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
                          {deal.service ?? "No service"}
                          {deal.expected_close &&
                            ` · Close ${formatDay(deal.expected_close)}`}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs tabular-nums">
                        {formatMoney(deal.value)}
                      </span>
                      <StageBadge stage={deal.stage} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>No deals with this contact yet.</Empty>
            )}
          </Panel>

          <Panel title="Tasks">
            {tasks.length > 0 && (
              <ul className="divide-y divide-line">
                {tasks.map((task) => (
                  <TaskRow key={task.id} task={task} showContact={false} />
                ))}
              </ul>
            )}
            <form
              action={createTask}
              className={`flex flex-wrap gap-2 p-4 ${tasks.length ? "border-t border-line" : ""}`}
            >
              <input type="hidden" name="contact_id" value={contact.id} />
              <input
                name="title"
                required
                maxLength={300}
                aria-label="New task"
                placeholder="Add a follow-up…"
                className={`${input} mt-0 min-w-0 flex-1 basis-48`}
              />
              <input
                name="due_date"
                type="date"
                aria-label="Due date"
                className={`${input} mt-0 w-auto`}
              />
              <select
                name="assignee_id"
                aria-label="Assignee"
                defaultValue={contact.owner_id ?? ""}
                className={`${input} mt-0 w-auto`}
              >
                <option value="">Unassigned</option>
                {team.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>
              <SubmitButton className={button("secondary")}>Add</SubmitButton>
            </form>
          </Panel>
        </div>

        <aside className="min-w-0 space-y-6">
          <section className={`${card} p-5`}>
            <h2 className={label}>Details</h2>
            <CrmForm
              action={updateContact}
              submitLabel="Save changes"
              className="mt-4"
            >
              <input type="hidden" name="id" value={contact.id} />
              <ContactFields contact={contact} team={team} single />
            </CrmForm>
          </section>

          <form action={deleteContact} className={`${card} border-red-200 p-4`}>
            <input type="hidden" name="id" value={contact.id} />
            <p className="text-xs text-muted">
              Permanently removes this contact with their deals, tasks and
              timeline.
            </p>
            <ConfirmButton
              message={`Delete ${contact.name} and everything attached to them? This cannot be undone.`}
              className={`${button("danger")} mt-3 w-full`}
            >
              Delete contact
            </ConfirmButton>
          </form>
        </aside>
      </div>
    </main>
  );
}
