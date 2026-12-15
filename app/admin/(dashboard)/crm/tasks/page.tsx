import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import {
  contactOptions,
  isTaskView,
  listTeam,
  taskList,
  TASK_VIEWS,
} from "@/lib/crm";
import { isUuid } from "@/lib/crm-shared";
import { button, Empty, input, PageHeader } from "@/app/admin/components/ui";
import { SubmitButton } from "@/app/admin/components/controls";
import { createTask } from "../actions";
import { Panel, TaskRow } from "../parts";

const VIEW_LABELS = { open: "Open", overdue: "Overdue", done: "Done" } as const;

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();

  const params = await searchParams;
  const view = isTaskView(params.view) ? params.view : "open";
  const assignee =
    typeof params.assignee === "string" &&
    (params.assignee === "none" || isUuid(params.assignee))
      ? params.assignee
      : undefined;

  const [{ rows, counts }, team, contacts] = await Promise.all([
    taskList({ view, assignee }),
    listTeam(),
    contactOptions(),
  ]);

  const link = (next: { view?: string; assignee?: string }) => {
    const search = new URLSearchParams();
    const merged = { view, assignee, ...next };

    if (merged.view && merged.view !== "open") search.set("view", merged.view);
    if (merged.assignee) search.set("assignee", merged.assignee);

    const query = search.toString();
    return `/admin/crm/tasks${query ? `?${query}` : ""}`;
  };

  return (
    <main className="max-w-4xl px-6 py-10 lg:px-12">
      <PageHeader
        eyebrow="CRM"
        title="Tasks"
        description="Follow-ups and to-dos for the whole team."
      />

      <form
        action={createTask}
        className="mb-8 flex flex-wrap gap-2 rounded-lg border border-line bg-white p-4"
      >
        <input
          name="title"
          required
          maxLength={300}
          aria-label="New task"
          placeholder="New task…"
          className={`${input} mt-0 min-w-0 flex-1 basis-56`}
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
          defaultValue={assignee && assignee !== "none" ? assignee : ""}
          className={`${input} mt-0 w-auto`}
        >
          <option value="">Unassigned</option>
          {team.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name}
            </option>
          ))}
        </select>
        <select
          name="contact_id"
          aria-label="Contact"
          className={`${input} mt-0 w-auto max-w-48`}
        >
          <option value="">No contact</option>
          {contacts.map((contact) => (
            <option key={contact.id} value={contact.id}>
              {contact.name}
            </option>
          ))}
        </select>
        <SubmitButton className={button()}>Add task</SubmitButton>
      </form>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="View" className="flex gap-2 text-sm">
          {TASK_VIEWS.map((value) => (
            <Link
              key={value}
              href={link({ view: value })}
              aria-current={view === value ? "page" : undefined}
              className={`rounded-full border px-3 py-1 transition-colors ${
                view === value
                  ? "border-ink bg-ink text-paper"
                  : "border-line-strong bg-white text-ink-soft hover:border-ink"
              }`}
            >
              {VIEW_LABELS[value]}{" "}
              <span className="tabular-nums opacity-60">{counts[value]}</span>
            </Link>
          ))}
        </nav>

        <form className="flex items-center gap-2">
          {view !== "open" && <input type="hidden" name="view" value={view} />}
          <select
            name="assignee"
            defaultValue={assignee ?? ""}
            aria-label="Filter by assignee"
            className={`${input} mt-0 w-auto`}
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
        </form>
      </div>

      <Panel title={`${VIEW_LABELS[view]} tasks`}>
        {rows.length ? (
          <ul className="divide-y divide-line">
            {rows.map((task) => (
              <TaskRow key={task.id} task={task} />
            ))}
          </ul>
        ) : (
          <Empty>
            {view === "done"
              ? "Nothing completed yet."
              : view === "overdue"
                ? "Nothing overdue."
                : "No open tasks."}
          </Empty>
        )}
      </Panel>
    </main>
  );
}
