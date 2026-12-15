"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import {
  isActivityKind,
  isContactKind,
  isStage,
  isUuid,
  type DealStage,
} from "@/lib/crm-shared";
import { sql } from "@/lib/db";

export type FormState = { error?: string; saved?: boolean };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function text(value: FormDataEntryValue | null, max: number) {
  return String(value ?? "").trim().slice(0, max);
}

function optional(value: FormDataEntryValue | null, max: number) {
  return text(value, max) || null;
}

function uuidOrNull(value: FormDataEntryValue | null) {
  const id = String(value ?? "");
  return isUuid(id) ? id : null;
}

function dateOrNull(value: FormDataEntryValue | null) {
  const date = String(value ?? "");
  return DATE_PATTERN.test(date) && !Number.isNaN(Date.parse(date))
    ? date
    : null;
}

// Whole rupees; tolerates "5,00,000" and "₹ 50000".
function rupees(value: FormDataEntryValue | null) {
  const amount = Math.round(Number(String(value ?? "").replace(/[^\d.]/g, "")));
  return Number.isFinite(amount) ? Math.min(Math.max(amount, 0), 10 ** 11) : 0;
}

function refresh() {
  revalidatePath("/admin", "layout");
}

// --- Contacts -------------------------------------------------------------

function contactFields(formData: FormData) {
  const kind = String(formData.get("kind") ?? "");

  return {
    name: text(formData.get("name"), 200),
    email: optional(formData.get("email"), 320),
    phone: optional(formData.get("phone"), 40),
    company: optional(formData.get("company"), 200),
    kind: isContactKind(kind) ? kind : "lead",
    source: optional(formData.get("source"), 100),
    notes: optional(formData.get("notes"), 5000),
    owner_id: uuidOrNull(formData.get("owner_id")),
  };
}

function contactError(fields: ReturnType<typeof contactFields>) {
  if (!fields.name) return "Name is required.";
  if (fields.email && !EMAIL_PATTERN.test(fields.email)) {
    return "Enter a valid email address.";
  }
  return null;
}

export async function createContact(
  _state: FormState,
  formData: FormData
): Promise<FormState> {
  await requireAdmin();

  const f = contactFields(formData);
  const error = contactError(f);
  if (error) return { error };

  const [row] = (await sql()`
    insert into crm_contacts
      (name, email, phone, company, kind, source, notes, owner_id)
    values
      (${f.name}, ${f.email}, ${f.phone}, ${f.company}, ${f.kind},
       ${f.source}, ${f.notes}, ${f.owner_id})
    returning id
  `) as { id: string }[];

  refresh();
  redirect(`/admin/crm/contacts/${row.id}`);
}

export async function updateContact(
  _state: FormState,
  formData: FormData
): Promise<FormState> {
  await requireAdmin();

  const id = uuidOrNull(formData.get("id"));
  if (!id) return { error: "Contact not found." };

  const f = contactFields(formData);
  const error = contactError(f);
  if (error) return { error };

  await sql()`
    update crm_contacts
       set name = ${f.name}, email = ${f.email}, phone = ${f.phone},
           company = ${f.company}, kind = ${f.kind}, source = ${f.source},
           notes = ${f.notes}, owner_id = ${f.owner_id}
     where id = ${id}
  `;

  refresh();
  return { saved: true };
}

export async function deleteContact(formData: FormData) {
  await requireAdmin();

  const id = uuidOrNull(formData.get("id"));
  if (!id) return;

  await sql()`delete from crm_contacts where id = ${id}`;

  refresh();
  redirect("/admin/crm/contacts");
}

// Turns a website enquiry into a contact with a first deal, or reuses the
// contact that already has this email.
export async function addEnquiryToCrm(formData: FormData) {
  await requireAdmin();

  const enquiryId = uuidOrNull(formData.get("enquiry_id"));
  if (!enquiryId) return;

  const [enquiry] = (await sql()`
    select id, name, email, message, services from enquiries
     where id = ${enquiryId}
  `) as {
    id: string;
    name: string;
    email: string;
    message: string;
    services: string[];
  }[];

  if (!enquiry) return;

  const [existing] = (await sql()`
    select id from crm_contacts
     where enquiry_id = ${enquiry.id} or lower(email) = lower(${enquiry.email})
     order by created_at
     limit 1
  `) as { id: string }[];

  if (existing) {
    redirect(`/admin/crm/contacts/${existing.id}`);
  }

  const [contact] = (await sql()`
    insert into crm_contacts (name, email, kind, source, enquiry_id)
    values (${enquiry.name}, ${enquiry.email}, 'lead', 'Website', ${enquiry.id})
    returning id
  `) as { id: string }[];

  const service = enquiry.services[0] ?? null;
  const title = `${service ?? "Website enquiry"} — ${enquiry.name}`;

  await sql()`
    insert into crm_deals (contact_id, title, service, stage)
    values (${contact.id}, ${title.slice(0, 200)}, ${service}, 'lead')
  `;

  await sql()`
    insert into crm_activities (contact_id, kind, body)
    values (${contact.id}, 'note',
            ${`Website enquiry:\n\n${enquiry.message}`.slice(0, 5000)})
  `;

  refresh();
  redirect(`/admin/crm/contacts/${contact.id}`);
}

// --- Deals ----------------------------------------------------------------

function dealFields(formData: FormData) {
  const stage = String(formData.get("stage") ?? "");

  return {
    contact_id: uuidOrNull(formData.get("contact_id")),
    title: text(formData.get("title"), 200),
    service: optional(formData.get("service"), 200),
    value: rupees(formData.get("value")),
    stage: (isStage(stage) ? stage : "lead") as DealStage,
    expected_close: dateOrNull(formData.get("expected_close")),
    owner_id: uuidOrNull(formData.get("owner_id")),
    lost_reason: optional(formData.get("lost_reason"), 500),
    notes: optional(formData.get("notes"), 5000),
  };
}

// A won deal makes its contact a client (unless they're already a
// partner or similar).
async function promoteToClient(contactId: string) {
  await sql()`
    update crm_contacts set kind = 'client'
     where id = ${contactId} and kind = 'lead'
  `;
}

export async function createDeal(
  _state: FormState,
  formData: FormData
): Promise<FormState> {
  await requireAdmin();

  const f = dealFields(formData);

  if (!f.contact_id) return { error: "Choose a contact for this deal." };
  if (!f.title) return { error: "Give the deal a title." };

  const closed = f.stage === "won" || f.stage === "lost";

  await sql()`
    insert into crm_deals
      (contact_id, title, service, value, stage, expected_close, owner_id,
       lost_reason, notes, closed_at)
    values
      (${f.contact_id}, ${f.title}, ${f.service}, ${f.value}, ${f.stage},
       ${f.expected_close}, ${f.owner_id},
       ${f.stage === "lost" ? f.lost_reason : null}, ${f.notes},
       ${closed ? new Date().toISOString() : null})
  `;

  if (f.stage === "won") await promoteToClient(f.contact_id);

  refresh();
  redirect(`/admin/crm/contacts/${f.contact_id}`);
}

export async function updateDeal(
  _state: FormState,
  formData: FormData
): Promise<FormState> {
  await requireAdmin();

  const id = uuidOrNull(formData.get("id"));
  if (!id) return { error: "Deal not found." };

  const f = dealFields(formData);

  if (!f.contact_id) return { error: "Choose a contact for this deal." };
  if (!f.title) return { error: "Give the deal a title." };

  // closed_at records when the deal first reached won/lost and clears if
  // it is reopened.
  await sql()`
    update crm_deals
       set contact_id = ${f.contact_id}, title = ${f.title},
           service = ${f.service}, value = ${f.value}, stage = ${f.stage},
           expected_close = ${f.expected_close}, owner_id = ${f.owner_id},
           lost_reason = ${f.stage === "lost" ? f.lost_reason : null},
           notes = ${f.notes},
           closed_at = case when ${f.stage} in ('won', 'lost')
                            then coalesce(closed_at, now()) else null end
     where id = ${id}
  `;

  if (f.stage === "won") await promoteToClient(f.contact_id);

  refresh();
  return { saved: true };
}

// Stage change from the pipeline board.
export async function moveDeal(formData: FormData) {
  await requireAdmin();

  const id = uuidOrNull(formData.get("id"));
  const stage = String(formData.get("stage") ?? "");
  if (!id || !isStage(stage)) return;

  const [deal] = (await sql()`
    update crm_deals
       set stage = ${stage},
           lost_reason = case when ${stage} = 'lost' then lost_reason else null end,
           closed_at = case when ${stage} in ('won', 'lost')
                            then coalesce(closed_at, now()) else null end
     where id = ${id}
    returning contact_id
  `) as { contact_id: string }[];

  if (deal && stage === "won") await promoteToClient(deal.contact_id);

  refresh();
}

export async function deleteDeal(formData: FormData) {
  await requireAdmin();

  const id = uuidOrNull(formData.get("id"));
  if (!id) return;

  await sql()`delete from crm_deals where id = ${id}`;

  refresh();
  redirect("/admin/crm/pipeline");
}

// --- Activity -------------------------------------------------------------

export async function addActivity(formData: FormData) {
  await requireAdmin();

  const contactId = uuidOrNull(formData.get("contact_id"));
  const body = text(formData.get("body"), 5000);
  const kind = String(formData.get("kind") ?? "note");
  if (!contactId || !body) return;

  await sql()`
    insert into crm_activities (contact_id, deal_id, kind, body)
    values (${contactId}, ${uuidOrNull(formData.get("deal_id"))},
            ${isActivityKind(kind) ? kind : "note"}, ${body})
  `;

  refresh();
}

export async function deleteActivity(formData: FormData) {
  await requireAdmin();

  const id = uuidOrNull(formData.get("id"));
  if (!id) return;

  await sql()`delete from crm_activities where id = ${id}`;

  refresh();
}

// --- Tasks ----------------------------------------------------------------

export async function createTask(formData: FormData) {
  await requireAdmin();

  const title = text(formData.get("title"), 300);
  if (!title) return;

  await sql()`
    insert into crm_tasks (title, due_date, assignee_id, contact_id, deal_id)
    values (${title}, ${dateOrNull(formData.get("due_date"))},
            ${uuidOrNull(formData.get("assignee_id"))},
            ${uuidOrNull(formData.get("contact_id"))},
            ${uuidOrNull(formData.get("deal_id"))})
  `;

  refresh();
}

export async function toggleTask(formData: FormData) {
  await requireAdmin();

  const id = uuidOrNull(formData.get("id"));
  if (!id) return;

  await sql()`
    update crm_tasks
       set done_at = case when done_at is null then now() else null end
     where id = ${id}
  `;

  refresh();
}

export async function deleteTask(formData: FormData) {
  await requireAdmin();

  const id = uuidOrNull(formData.get("id"));
  if (!id) return;

  await sql()`delete from crm_tasks where id = ${id}`;

  refresh();
}

// --- Team -----------------------------------------------------------------

export async function addTeamMember(formData: FormData) {
  await requireAdmin();

  const name = text(formData.get("name"), 200);
  if (!name) return;

  await sql()`
    insert into team_members (name, role, email)
    values (${name}, ${optional(formData.get("role"), 120)},
            ${optional(formData.get("email"), 320)})
  `;

  refresh();
}

export async function setTeamMemberActive(formData: FormData) {
  await requireAdmin();

  const id = uuidOrNull(formData.get("id"));
  if (!id) return;

  await sql()`
    update team_members set active = ${formData.get("active") === "true"}
     where id = ${id}
  `;

  refresh();
}

// Their contacts, deals and tasks stay, just unassigned.
export async function deleteTeamMember(formData: FormData) {
  await requireAdmin();

  const id = uuidOrNull(formData.get("id"));
  if (!id) return;

  await sql()`delete from team_members where id = ${id}`;

  refresh();
}
