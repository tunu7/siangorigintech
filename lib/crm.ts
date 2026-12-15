import "server-only";

import { batch, sql } from "@/lib/db";
import {
  isUuid,
  STAGE_WEIGHT,
  type Activity,
  type Contact,
  type ContactKind,
  type Deal,
  type DealStage,
  type Task,
  type TeamMember,
} from "@/lib/crm-shared";

// Calendar day in IST, matching how the rest of the admin shows dates.
const TODAY = `(now() at time zone 'Asia/Kolkata')::date`;

const OPEN = `stage not in ('won', 'lost')`;

// Columns that need a cast so the HTTP driver hands back plain values.
const DEAL_COLUMNS = `
  d.id, d.created_at, d.updated_at, d.contact_id, d.title, d.service,
  d.value::float8 as value, d.stage, d.expected_close::text as expected_close,
  d.owner_id, d.lost_reason, d.notes, d.closed_at`;

const TASK_SELECT = `
  select t.id, t.title, t.due_date::text as due_date, t.done_at,
         t.assignee_id, a.name as assignee_name,
         t.contact_id, c.name as contact_name, t.deal_id
    from crm_tasks t
    left join team_members a on a.id = t.assignee_id
    left join crm_contacts c on c.id = t.contact_id`;

const ACTIVITY_SELECT = `
  select a.id, a.created_at, a.contact_id, a.deal_id, d.title as deal_title,
         a.kind, a.body
    from crm_activities a
    left join crm_deals d on d.id = a.deal_id`;

export type DealCard = Deal & {
  contact_name: string;
  company: string | null;
  owner_name: string | null;
};

export type ContactRow = Contact & {
  owner_name: string | null;
  open_deals: number;
  open_value: number;
  won_value: number;
};

// --- Team -----------------------------------------------------------------

export async function listTeam({ all = false } = {}) {
  return (await sql().query(
    `select id, name, role, email, active
       from team_members
      ${all ? "" : "where active"}
      order by active desc, name`
  )) as TeamMember[];
}

export async function teamWithWorkload() {
  return (await sql().query(
    `select t.id, t.name, t.role, t.email, t.active,
            (select count(*)::int from crm_deals d
              where d.owner_id = t.id and d.${OPEN}) as open_deals,
            (select coalesce(sum(d.value), 0)::float8 from crm_deals d
              where d.owner_id = t.id and d.${OPEN}) as open_value,
            (select coalesce(sum(d.value), 0)::float8 from crm_deals d
              where d.owner_id = t.id and d.stage = 'won') as won_value,
            (select count(*)::int from crm_tasks k
              where k.assignee_id = t.id and k.done_at is null) as open_tasks,
            (select count(*)::int from crm_tasks k
              where k.assignee_id = t.id and k.done_at is null
                and k.due_date < ${TODAY}) as overdue_tasks,
            (select count(*)::int from crm_contacts c
              where c.owner_id = t.id) as contacts
       from team_members t
      order by t.active desc, t.name`
  )) as (TeamMember & {
    open_deals: number;
    open_value: number;
    won_value: number;
    open_tasks: number;
    overdue_tasks: number;
    contacts: number;
  })[];
}

// --- Overview -------------------------------------------------------------

export type CrmOverview = Awaited<ReturnType<typeof crmOverview>>;

export async function crmOverview() {
  const [
    [counts],
    stageRows,
    [month],
    services,
    tasks,
    activities,
    closing,
    workload,
  ] = await batch<
    [
      {
        contacts: number;
        clients: number;
        open_tasks: number;
        overdue_tasks: number;
        unlinked_enquiries: number;
      }[],
      { stage: DealStage; count: number; value: number }[],
      { won_count: number; won_value: number; lost_count: number }[],
      { service: string; count: number; value: number }[],
      Task[],
      (Activity & { contact_name: string })[],
      DealCard[],
      {
        id: string;
        name: string;
        role: string | null;
        open_deals: number;
        open_value: number;
        open_tasks: number;
        overdue_tasks: number;
      }[],
    ]
  >([
    sql().query(
      `select
         (select count(*)::int from crm_contacts) as contacts,
         (select count(*)::int from crm_contacts where kind = 'client') as clients,
         (select count(*)::int from crm_tasks where done_at is null) as open_tasks,
         (select count(*)::int from crm_tasks
           where done_at is null and due_date < ${TODAY}) as overdue_tasks,
         (select count(*)::int from enquiries e
           where not e.archived
             and not exists (
               select 1 from crm_contacts c
                where c.enquiry_id = e.id or lower(c.email) = lower(e.email)
             )) as unlinked_enquiries`
    ),
    sql().query(
      `select stage, count(*)::int as count, coalesce(sum(value), 0)::float8 as value
         from crm_deals group by stage`
    ),
    sql().query(
      `select
         count(*) filter (where stage = 'won' and closed_at >=
           (date_trunc('month', now() at time zone 'Asia/Kolkata')
             at time zone 'Asia/Kolkata'))::int as won_count,
         coalesce(sum(value) filter (where stage = 'won' and closed_at >=
           (date_trunc('month', now() at time zone 'Asia/Kolkata')
             at time zone 'Asia/Kolkata')), 0)::float8 as won_value,
         count(*) filter (where stage = 'lost' and closed_at >=
           (date_trunc('month', now() at time zone 'Asia/Kolkata')
             at time zone 'Asia/Kolkata'))::int as lost_count
         from crm_deals`
    ),
    sql().query(
      `select coalesce(nullif(service, ''), 'Unspecified') as service,
              count(*)::int as count, coalesce(sum(value), 0)::float8 as value
         from crm_deals
        where ${OPEN}
        group by 1
        order by value desc, count desc`
    ),
    sql().query(
      `${TASK_SELECT}
        where t.done_at is null
        order by t.due_date nulls last, t.created_at
        limit 6`
    ),
    sql().query(
      `select a.id, a.created_at, a.contact_id, a.deal_id, d.title as deal_title,
              a.kind, a.body, c.name as contact_name
         from crm_activities a
         join crm_contacts c on c.id = a.contact_id
         left join crm_deals d on d.id = a.deal_id
        order by a.created_at desc
        limit 8`
    ),
    sql().query(
      `select ${DEAL_COLUMNS}, c.name as contact_name, c.company,
              o.name as owner_name
         from crm_deals d
         join crm_contacts c on c.id = d.contact_id
         left join team_members o on o.id = d.owner_id
        where d.${OPEN} and d.expected_close is not null
        order by d.expected_close
        limit 5`
    ),
    sql().query(
      `select t.id, t.name, t.role,
              (select count(*)::int from crm_deals d
                where d.owner_id = t.id and d.${OPEN}) as open_deals,
              (select coalesce(sum(d.value), 0)::float8 from crm_deals d
                where d.owner_id = t.id and d.${OPEN}) as open_value,
              (select count(*)::int from crm_tasks k
                where k.assignee_id = t.id and k.done_at is null) as open_tasks,
              (select count(*)::int from crm_tasks k
                where k.assignee_id = t.id and k.done_at is null
                  and k.due_date < ${TODAY}) as overdue_tasks
         from team_members t
        where t.active
        order by open_value desc, t.name`
    ),
  ]);

  const byStage = Object.fromEntries(
    stageRows.map((row) => [row.stage, row])
  ) as Partial<Record<DealStage, { count: number; value: number }>>;

  const open = stageRows.filter(
    (row) => row.stage !== "won" && row.stage !== "lost"
  );
  const won = byStage.won ?? { count: 0, value: 0 };
  const lost = byStage.lost ?? { count: 0, value: 0 };

  return {
    counts,
    byStage,
    openCount: open.reduce((sum, row) => sum + row.count, 0),
    openValue: open.reduce((sum, row) => sum + row.value, 0),
    weightedValue: open.reduce(
      (sum, row) => sum + row.value * STAGE_WEIGHT[row.stage],
      0
    ),
    wonMonth: { count: month.won_count, value: month.won_value },
    lostMonth: month.lost_count,
    winRate:
      won.count + lost.count > 0
        ? Math.round((won.count / (won.count + lost.count)) * 100)
        : null,
    wonTotal: won,
    services,
    tasks,
    activities,
    closing,
    workload,
  };
}

// --- Pipeline -------------------------------------------------------------

export async function pipelineDeals(owner?: string) {
  const params: unknown[] = [];
  let ownerClause = "";

  if (owner === "none") {
    ownerClause = "and d.owner_id is null";
  } else if (isUuid(owner)) {
    params.push(owner);
    ownerClause = "and d.owner_id = $1";
  }

  // Closed deals drop off the board after a month; the contact page keeps
  // the full history.
  return (await sql().query(
    `select ${DEAL_COLUMNS}, c.name as contact_name, c.company,
            o.name as owner_name
       from crm_deals d
       join crm_contacts c on c.id = d.contact_id
       left join team_members o on o.id = d.owner_id
      where (d.${OPEN} or d.closed_at > now() - interval '30 days')
        ${ownerClause}
      order by d.value desc, d.updated_at desc`,
    params
  )) as DealCard[];
}

export async function getDeal(id: string) {
  if (!isUuid(id)) return null;

  const [[deal], [contact]] = await batch<
    [Deal[], { id: string; name: string; company: string | null }[]]
  >([
    sql().query(`select ${DEAL_COLUMNS} from crm_deals d where d.id = $1`, [
      id,
    ]),
    sql().query(
      `select c.id, c.name, c.company
         from crm_contacts c
         join crm_deals d on d.contact_id = c.id
        where d.id = $1`,
      [id]
    ),
  ]);

  return deal ? { deal, contact } : null;
}

// --- Contacts -------------------------------------------------------------

export const CONTACT_PAGE_SIZE = 25;

export async function contactList({
  q,
  kind,
  owner,
  page,
}: {
  q?: string;
  kind?: ContactKind;
  owner?: string;
  page: number;
}) {
  const clauses: string[] = [];
  const params: unknown[] = [];

  if (q) {
    params.push(`%${q.replace(/[\\%_]/g, "\\$&")}%`);
    clauses.push(
      `(c.name ilike $${params.length} or c.email ilike $${params.length}
        or c.company ilike $${params.length} or c.phone ilike $${params.length})`
    );
  }

  if (kind) {
    params.push(kind);
    clauses.push(`c.kind = $${params.length}`);
  }

  if (owner === "none") {
    clauses.push("c.owner_id is null");
  } else if (isUuid(owner)) {
    params.push(owner);
    clauses.push(`c.owner_id = $${params.length}`);
  }

  const where = clauses.length ? `where ${clauses.join(" and ")}` : "";
  const offset = (page - 1) * CONTACT_PAGE_SIZE;

  const [rows, [totals]] = await batch<
    [
      (ContactRow & { total: string })[],
      Record<ContactKind | "all", number>[],
    ]
  >([
    sql().query(
      `select c.*, o.name as owner_name, count(*) over() as total,
              (select count(*)::int from crm_deals d
                where d.contact_id = c.id and d.${OPEN}) as open_deals,
              (select coalesce(sum(d.value), 0)::float8 from crm_deals d
                where d.contact_id = c.id and d.${OPEN}) as open_value,
              (select coalesce(sum(d.value), 0)::float8 from crm_deals d
                where d.contact_id = c.id and d.stage = 'won') as won_value
         from crm_contacts c
         left join team_members o on o.id = c.owner_id
         ${where}
        order by c.created_at desc
        limit ${CONTACT_PAGE_SIZE} offset ${offset}`,
      params
    ),
    sql()`
      select count(*)::int as "all",
             count(*) filter (where kind = 'lead')::int as lead,
             count(*) filter (where kind = 'client')::int as client,
             count(*) filter (where kind = 'partner')::int as partner,
             count(*) filter (where kind = 'other')::int as other
        from crm_contacts
    `,
  ]);

  return {
    rows,
    total: rows.length ? Number(rows[0].total) : 0,
    totals,
  };
}

export async function contactOptions() {
  return (await sql().query(
    `select id, name, company from crm_contacts order by name limit 1000`
  )) as { id: string; name: string; company: string | null }[];
}

export async function getContactDetail(id: string) {
  if (!isUuid(id)) return null;

  const [[contact], deals, tasks, activities] = await batch<
    [
      (Contact & { owner_name: string | null })[],
      Deal[],
      Task[],
      Activity[],
    ]
  >([
    sql().query(
      `select c.*, o.name as owner_name
         from crm_contacts c
         left join team_members o on o.id = c.owner_id
        where c.id = $1`,
      [id]
    ),
    sql().query(
      `select ${DEAL_COLUMNS} from crm_deals d
        where d.contact_id = $1
        order by (d.stage in ('won', 'lost')), d.created_at desc`,
      [id]
    ),
    sql().query(
      `${TASK_SELECT}
        where t.contact_id = $1
        order by (t.done_at is not null), t.due_date nulls last, t.created_at`,
      [id]
    ),
    sql().query(
      `${ACTIVITY_SELECT}
        where a.contact_id = $1
        order by a.created_at desc
        limit 100`,
      [id]
    ),
  ]);

  return contact ? { contact, deals, tasks, activities } : null;
}

// The CRM contact for an email address, if the enquirer was already added.
// Tolerates the CRM tables not existing yet so the enquiry page still loads
// before the migration has run.
export async function contactByEmail(email: string) {
  try {
    const rows = (await sql()`
      select id, name from crm_contacts
       where lower(email) = lower(${email})
       order by created_at
       limit 1
    `) as { id: string; name: string }[];

    return rows[0] ?? null;
  } catch {
    return null;
  }
}

// --- Tasks ----------------------------------------------------------------

export const TASK_VIEWS = ["open", "overdue", "done"] as const;
export type TaskView = (typeof TASK_VIEWS)[number];

export function isTaskView(value: unknown): value is TaskView {
  return TASK_VIEWS.includes(value as TaskView);
}

export async function taskList({
  view,
  assignee,
}: {
  view: TaskView;
  assignee?: string;
}) {
  const clauses = [
    view === "done"
      ? "t.done_at is not null"
      : view === "overdue"
        ? `t.done_at is null and t.due_date < ${TODAY}`
        : "t.done_at is null",
  ];
  const params: unknown[] = [];

  if (assignee === "none") {
    clauses.push("t.assignee_id is null");
  } else if (isUuid(assignee)) {
    params.push(assignee);
    clauses.push(`t.assignee_id = $1`);
  }

  const [rows, [counts]] = await batch<
    [Task[], Record<TaskView, number>[]]
  >([
    sql().query(
      `${TASK_SELECT}
        where ${clauses.join(" and ")}
        order by ${
          view === "done"
            ? "t.done_at desc"
            : "t.due_date nulls last, t.created_at"
        }
        limit 200`,
      params
    ),
    sql().query(
      `select count(*) filter (where done_at is null)::int as open,
              count(*) filter (where done_at is null
                and due_date < ${TODAY})::int as overdue,
              count(*) filter (where done_at is not null)::int as done
         from crm_tasks`
    ),
  ]);

  return { rows, counts };
}

// Open tasks that are overdue or due today: the sidebar badge.
export async function dueTaskCount() {
  try {
    const [row] = (await sql().query(
      `select count(*)::int as count from crm_tasks
        where done_at is null and due_date <= ${TODAY}`
    )) as { count: number }[];

    return row.count;
  } catch {
    return 0;
  }
}
