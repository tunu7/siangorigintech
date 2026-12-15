import { input, label } from "@/app/admin/components/ui";
import {
  CONTACT_KINDS,
  CONTACT_SOURCES,
  DEAL_STAGES,
  STAGE_LABELS,
  type Contact,
  type Deal,
  type TeamMember,
} from "@/lib/crm-shared";

export function Field({
  name,
  title,
  children,
  className,
}: {
  name: string;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className={label}>
        {title}
      </label>
      {children}
    </div>
  );
}

export function OwnerSelect({
  team,
  value,
  name = "owner_id",
  title = "Owner",
}: {
  team: TeamMember[];
  value?: string | null;
  name?: string;
  title?: string;
}) {
  return (
    <Field name={name} title={title}>
      <select
        id={name}
        name={name}
        defaultValue={value ?? ""}
        className={input}
      >
        <option value="">Unassigned</option>
        {team.map((member) => (
          <option key={member.id} value={member.id}>
            {member.name}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function ContactFields({
  contact,
  team,
  single = false,
}: {
  contact?: Contact;
  team: TeamMember[];
  // One column, for narrow side panels.
  single?: boolean;
}) {
  return (
    <div className={`grid gap-5 ${single ? "" : "sm:grid-cols-2"}`}>
      <Field name="name" title="Name *">
        <input
          id="name"
          name="name"
          required
          maxLength={200}
          defaultValue={contact?.name}
          className={input}
        />
      </Field>
      <Field name="company" title="Company">
        <input
          id="company"
          name="company"
          maxLength={200}
          defaultValue={contact?.company ?? ""}
          className={input}
        />
      </Field>
      <Field name="email" title="Email">
        <input
          id="email"
          name="email"
          type="email"
          maxLength={320}
          defaultValue={contact?.email ?? ""}
          className={input}
        />
      </Field>
      <Field name="phone" title="Phone">
        <input
          id="phone"
          name="phone"
          type="tel"
          maxLength={40}
          defaultValue={contact?.phone ?? ""}
          className={input}
        />
      </Field>
      <Field name="kind" title="Relationship">
        <select
          id="kind"
          name="kind"
          defaultValue={contact?.kind ?? "lead"}
          className={`${input} capitalize`}
        >
          {CONTACT_KINDS.map((kind) => (
            <option key={kind} value={kind}>
              {kind}
            </option>
          ))}
        </select>
      </Field>
      <Field name="source" title="Source">
        <input
          id="source"
          name="source"
          list="crm-sources"
          maxLength={100}
          defaultValue={contact?.source ?? ""}
          className={input}
        />
        <datalist id="crm-sources">
          {CONTACT_SOURCES.map((source) => (
            <option key={source} value={source} />
          ))}
        </datalist>
      </Field>
      <OwnerSelect team={team} value={contact?.owner_id} />
      <Field name="notes" title="Notes" className={single ? undefined : "sm:col-span-2"}>
        <textarea
          id="notes"
          name="notes"
          rows={4}
          maxLength={5000}
          defaultValue={contact?.notes ?? ""}
          className={`${input} resize-y`}
        />
      </Field>
    </div>
  );
}

export function DealFields({
  deal,
  contacts,
  contactId,
  team,
  services,
}: {
  deal?: Deal;
  contacts: { id: string; name: string; company: string | null }[];
  contactId?: string | null;
  team: TeamMember[];
  services: string[];
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field name="title" title="Deal title *" className="sm:col-span-2">
        <input
          id="title"
          name="title"
          required
          maxLength={200}
          defaultValue={deal?.title}
          placeholder="e.g. Mobile app for a retail client"
          className={input}
        />
      </Field>
      <Field name="contact_id" title="Contact *">
        <select
          id="contact_id"
          name="contact_id"
          required
          defaultValue={deal?.contact_id ?? contactId ?? ""}
          className={input}
        >
          <option value="" disabled>
            Choose a contact
          </option>
          {contacts.map((contact) => (
            <option key={contact.id} value={contact.id}>
              {contact.name}
              {contact.company ? ` — ${contact.company}` : ""}
            </option>
          ))}
        </select>
      </Field>
      <Field name="service" title="Service">
        <input
          id="service"
          name="service"
          list="crm-services"
          maxLength={200}
          defaultValue={deal?.service ?? ""}
          className={input}
        />
        <datalist id="crm-services">
          {services.map((service) => (
            <option key={service} value={service} />
          ))}
        </datalist>
      </Field>
      <Field name="value" title="Value (₹)">
        <input
          id="value"
          name="value"
          inputMode="numeric"
          defaultValue={deal ? String(deal.value) : ""}
          placeholder="0"
          className={input}
        />
      </Field>
      <Field name="expected_close" title="Expected close">
        <input
          id="expected_close"
          name="expected_close"
          type="date"
          defaultValue={deal?.expected_close ?? ""}
          className={input}
        />
      </Field>
      <Field name="stage" title="Stage">
        <select
          id="stage"
          name="stage"
          defaultValue={deal?.stage ?? "lead"}
          className={input}
        >
          {DEAL_STAGES.map((stage) => (
            <option key={stage} value={stage}>
              {STAGE_LABELS[stage]}
            </option>
          ))}
        </select>
      </Field>
      <OwnerSelect team={team} value={deal?.owner_id} />
      <Field
        name="lost_reason"
        title="Reason lost (if lost)"
        className="sm:col-span-2"
      >
        <input
          id="lost_reason"
          name="lost_reason"
          maxLength={500}
          defaultValue={deal?.lost_reason ?? ""}
          className={input}
        />
      </Field>
      <Field name="notes" title="Notes" className="sm:col-span-2">
        <textarea
          id="notes"
          name="notes"
          rows={4}
          maxLength={5000}
          defaultValue={deal?.notes ?? ""}
          className={`${input} resize-y`}
        />
      </Field>
    </div>
  );
}
