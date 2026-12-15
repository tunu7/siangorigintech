import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { contactOptions, getDeal, listTeam } from "@/lib/crm";
import { getContent } from "@/lib/content";
import { button, card, PageHeader } from "@/app/admin/components/ui";
import { ConfirmButton } from "@/app/admin/components/controls";
import { deleteDeal, updateDeal } from "../../actions";
import CrmForm from "../../CrmForm";
import { DealFields } from "../../fields";
import { StageBadge } from "../../parts";

export default async function DealPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const [data, contacts, team, services] = await Promise.all([
    getDeal(id),
    contactOptions(),
    listTeam(),
    getContent("services"),
  ]);

  if (!data) notFound();

  const { deal, contact } = data;

  return (
    <main className="max-w-3xl px-6 py-10 lg:px-12">
      <PageHeader
        eyebrow="Deal"
        title={deal.title}
        description={
          <>
            <StageBadge stage={deal.stage} />{" "}
            <Link
              href={`/admin/crm/contacts/${contact.id}`}
              className="ml-2 hover:text-ink hover:underline"
            >
              {contact.name}
              {contact.company && ` · ${contact.company}`}
            </Link>
          </>
        }
        back={
          <Link
            href="/admin/crm/pipeline"
            className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted hover:text-ink"
          >
            ← Pipeline
          </Link>
        }
      />

      <CrmForm action={updateDeal} submitLabel="Save changes" className={`${card} p-6`}>
        <input type="hidden" name="id" value={deal.id} />
        <DealFields
          deal={deal}
          contacts={contacts}
          team={team}
          services={services.categories.map((service) => service.title)}
        />
      </CrmForm>

      <form action={deleteDeal} className={`${card} mt-6 border-red-200 p-4`}>
        <input type="hidden" name="id" value={deal.id} />
        <p className="text-xs text-muted">
          Removes this deal. The contact and their timeline stay.
        </p>
        <ConfirmButton
          message={`Delete the deal "${deal.title}"? This cannot be undone.`}
          className={`${button("danger")} mt-3`}
        >
          Delete deal
        </ConfirmButton>
      </form>
    </main>
  );
}
