// CRM constants, types and formatters. No server-only code, so client
// components can import it too. Queries live in lib/crm.ts.

export const DEAL_STAGES = [
  "lead",
  "contacted",
  "proposal",
  "negotiation",
  "won",
  "lost",
] as const;
export type DealStage = (typeof DEAL_STAGES)[number];

export const OPEN_STAGES = DEAL_STAGES.filter(
  (stage) => stage !== "won" && stage !== "lost"
);

export const STAGE_LABELS: Record<DealStage, string> = {
  lead: "New lead",
  contacted: "Contacted",
  proposal: "Proposal sent",
  negotiation: "Negotiation",
  won: "Won",
  lost: "Lost",
};

// Rough likelihood of closing at each stage. Drives the weighted forecast.
export const STAGE_WEIGHT: Record<DealStage, number> = {
  lead: 0.1,
  contacted: 0.25,
  proposal: 0.5,
  negotiation: 0.75,
  won: 1,
  lost: 0,
};

export const CONTACT_KINDS = ["lead", "client", "partner", "other"] as const;
export type ContactKind = (typeof CONTACT_KINDS)[number];

export const ACTIVITY_KINDS = ["note", "call", "email", "meeting"] as const;
export type ActivityKind = (typeof ACTIVITY_KINDS)[number];

export const CONTACT_SOURCES = [
  "Website",
  "Referral",
  "Social media",
  "Cold outreach",
  "Event",
  "Other",
] as const;

export function isStage(value: unknown): value is DealStage {
  return DEAL_STAGES.includes(value as DealStage);
}

export function isContactKind(value: unknown): value is ContactKind {
  return CONTACT_KINDS.includes(value as ContactKind);
}

export function isActivityKind(value: unknown): value is ActivityKind {
  return ACTIVITY_KINDS.includes(value as ActivityKind);
}

const UUID_PATTERN = /^[0-9a-f-]{36}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

export type TeamMember = {
  id: string;
  name: string;
  role: string | null;
  email: string | null;
  active: boolean;
};

export type Contact = {
  id: string;
  created_at: string;
  updated_at: string;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  kind: ContactKind;
  source: string | null;
  notes: string | null;
  owner_id: string | null;
  enquiry_id: string | null;
};

export type Deal = {
  id: string;
  created_at: string;
  updated_at: string;
  contact_id: string;
  title: string;
  service: string | null;
  value: number;
  stage: DealStage;
  expected_close: string | null;
  owner_id: string | null;
  lost_reason: string | null;
  notes: string | null;
  closed_at: string | null;
};

export type Task = {
  id: string;
  title: string;
  due_date: string | null;
  done_at: string | null;
  assignee_id: string | null;
  assignee_name: string | null;
  contact_id: string | null;
  contact_name: string | null;
  deal_id: string | null;
};

export type Activity = {
  id: string;
  created_at: string;
  contact_id: string;
  deal_id: string | null;
  deal_title: string | null;
  kind: ActivityKind;
  body: string;
};

// --- Formatting -----------------------------------------------------------

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const inrCompact = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  notation: "compact",
  maximumFractionDigits: 1,
});

export function formatMoney(value: number) {
  return inr.format(value);
}

// Short form for tiles and board columns, e.g. ₹12.5L.
export function formatMoneyShort(value: number) {
  return inrCompact.format(value);
}

const dayFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  timeZone: "Asia/Kolkata",
});

const dayYearFormat = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

const isoDay = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
});

// Today as YYYY-MM-DD in IST, comparable with `date` columns cast to text.
export function todayIso() {
  return isoDay.format(new Date());
}

// A `date` column (YYYY-MM-DD) as a short label.
export function formatDay(date: string) {
  return dayFormat.format(new Date(`${date}T00:00:00+05:30`));
}

export function formatDayYear(date: string) {
  return dayYearFormat.format(new Date(`${date}T00:00:00+05:30`));
}

export function formatTimestamp(value: string) {
  return dayYearFormat.format(new Date(value));
}

const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

// "3 days ago", "yesterday", "just now".
export function timeAgo(value: string) {
  const minutes = Math.round((new Date(value).getTime() - Date.now()) / 60000);

  if (Math.abs(minutes) < 1) return "just now";
  if (Math.abs(minutes) < 60) return relative.format(minutes, "minute");

  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return relative.format(hours, "hour");

  const days = Math.round(hours / 24);
  if (Math.abs(days) < 30) return relative.format(days, "day");

  return formatTimestamp(value);
}

export type DueState = "overdue" | "today" | "upcoming" | "none";

export function dueState(date: string | null, done = false): DueState {
  if (!date || done) return "none";

  const today = todayIso();

  if (date < today) return "overdue";
  if (date === today) return "today";
  return "upcoming";
}
