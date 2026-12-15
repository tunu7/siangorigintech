import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";
import { card, Badge } from "@/app/admin/components/ui";
import { SubmitButton } from "@/app/admin/components/controls";
import {
  dueState,
  formatDay,
  STAGE_LABELS,
  type DealStage,
  type Task,
} from "@/lib/crm-shared";
import { deleteTask, toggleTask } from "./actions";

export function Panel({
  title,
  href,
  linkLabel = "View all",
  children,
}: {
  title: string;
  href?: string;
  linkLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`${card} min-w-0`}>
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <h2 className="text-sm font-medium">{title}</h2>
        {href && (
          <Link
            href={href}
            className="inline-flex items-center gap-1 text-xs text-muted hover:text-ink"
          >
            {linkLabel}
            <ArrowRight size={13} strokeWidth={1.75} aria-hidden />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

const stageTones = {
  lead: "neutral",
  contacted: "sky",
  proposal: "amber",
  negotiation: "brand",
  won: "solid",
  lost: "muted",
} as const satisfies Record<DealStage, string>;

export function StageBadge({ stage }: { stage: DealStage }) {
  return <Badge tone={stageTones[stage]}>{STAGE_LABELS[stage]}</Badge>;
}

export function DueLabel({
  date,
  done,
}: {
  date: string | null;
  done?: boolean;
}) {
  if (!date) return <span className="text-xs text-muted">No date</span>;

  const state = dueState(date, done);

  return (
    <span
      className={`text-xs tabular-nums ${
        state === "overdue"
          ? "font-medium text-red-700"
          : state === "today"
            ? "font-medium text-amber-800"
            : "text-muted"
      }`}
    >
      {state === "overdue" && "Overdue · "}
      {state === "today" ? "Today" : formatDay(date)}
    </span>
  );
}

// One task with a complete toggle and a delete button. Both are plain
// server-action forms, so no client JavaScript is needed.
export function TaskRow({
  task,
  showContact = true,
}: {
  task: Task;
  showContact?: boolean;
}) {
  const done = Boolean(task.done_at);

  return (
    <li className="flex items-center gap-3 px-5 py-3 text-sm">
      <form action={toggleTask}>
        <input type="hidden" name="id" value={task.id} />
        <SubmitButton
          aria-label={done ? "Reopen task" : "Mark task done"}
          className={`flex h-5 w-5 items-center justify-center rounded-full border transition-colors ${
            done
              ? "border-brand bg-brand text-paper"
              : "border-line-strong text-transparent hover:border-ink hover:text-muted"
          }`}
        >
          <Check size={12} strokeWidth={2.5} aria-hidden />
        </SubmitButton>
      </form>

      <div className="min-w-0 flex-1">
        <p className={`truncate ${done ? "text-muted line-through" : ""}`}>
          {task.title}
        </p>
        <p className="truncate text-xs text-muted">
          {showContact && task.contact_id && task.contact_name && (
            <>
              <Link
                href={`/admin/crm/contacts/${task.contact_id}`}
                className="hover:text-ink hover:underline"
              >
                {task.contact_name}
              </Link>
              {task.assignee_name && " · "}
            </>
          )}
          {task.assignee_name}
        </p>
      </div>

      <DueLabel date={task.due_date} done={done} />

      <form action={deleteTask}>
        <input type="hidden" name="id" value={task.id} />
        <SubmitButton
          aria-label="Delete task"
          className="p-1 text-muted hover:text-red-700"
        >
          <X size={14} strokeWidth={1.75} aria-hidden />
        </SubmitButton>
      </form>
    </li>
  );
}
