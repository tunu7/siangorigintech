import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { contactOptions, listTeam } from "@/lib/crm";
import { isUuid } from "@/lib/crm-shared";
import { getContent } from "@/lib/content";
import { card, PageHeader } from "@/app/admin/components/ui";
import { createDeal } from "../../actions";
import CrmForm from "../../CrmForm";
import { DealFields } from "../../fields";

export default async function NewDealPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();

  const { contact } = await searchParams;
  const contactId = typeof contact === "string" && isUuid(contact) ? contact : null;

  const [contacts, team, services] = await Promise.all([
    contactOptions(),
    listTeam(),
    getContent("services"),
  ]);

  return (
    <main className="max-w-3xl px-6 py-10 lg:px-12">
      <PageHeader
        eyebrow="CRM"
        title="New deal"
        back={
          <Link
            href="/admin/crm/pipeline"
            className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted hover:text-ink"
          >
            ← Pipeline
          </Link>
        }
      />

      {contacts.length ? (
        <CrmForm action={createDeal} submitLabel="Create deal" className={`${card} p-6`}>
          <DealFields
            contacts={contacts}
            contactId={contactId}
            team={team}
            services={services.categories.map((service) => service.title)}
          />
        </CrmForm>
      ) : (
        <p className={`${card} p-6 text-sm text-muted`}>
          A deal belongs to a contact.{" "}
          <Link href="/admin/crm/contacts/new" className="text-ink underline">
            Create a contact
          </Link>{" "}
          first.
        </p>
      )}
    </main>
  );
}
