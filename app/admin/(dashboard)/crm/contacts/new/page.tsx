import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { listTeam } from "@/lib/crm";
import { card, PageHeader } from "@/app/admin/components/ui";
import { createContact } from "../../actions";
import CrmForm from "../../CrmForm";
import { ContactFields } from "../../fields";

export default async function NewContactPage() {
  await requireAdmin();
  const team = await listTeam();

  return (
    <main className="max-w-3xl px-5 py-8 lg:px-10">
      <PageHeader
        title="New contact"
        back={
          <Link
            href="/admin/crm/contacts"
            className="text-xs font-medium text-muted hover:text-ink"
          >
            ← All contacts
          </Link>
        }
      />

      <CrmForm action={createContact} submitLabel="Create contact" className={`${card} p-6`}>
        <ContactFields team={team} />
      </CrmForm>
    </main>
  );
}
