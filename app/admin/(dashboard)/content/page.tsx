import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { SECTIONS, type SectionKey } from "@/lib/content-schema";
import { sql } from "@/lib/db";
import { PageHeader } from "@/app/admin/components/ui";

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

export default async function ContentPage() {
  await requireAdmin();

  const rows = (await sql()`
    select key, updated_at from site_content
  `) as { key: string; updated_at: string }[];

  const edited = new Map(rows.map((row) => [row.key, row.updated_at]));

  return (
    <>

      <main className="px-5 py-8 lg:px-10">
        <PageHeader
          title="Pages & content"
          description="Edit the text on every page of the public site. Changes go live as soon as you save."
        />

        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(Object.keys(SECTIONS) as SectionKey[]).map((key) => {
            const section = SECTIONS[key];
            const updated = edited.get(key);

            return (
              <li key={key}>
                <Link
                  href={`/admin/content/${key}`}
                  className="flex h-full flex-col rounded-xl border border-line bg-white p-5 transition-colors hover:border-ink"
                >
                  <span className="font-medium">{section.title}</span>
                  <span className="mt-1 flex-1 text-sm text-muted">
                    {section.description}
                  </span>
                  <span className="mt-4 text-xs text-muted">
                    {updated
                      ? `Edited ${dateFormat.format(new Date(updated))}`
                      : "Original text"}
                  </span>
                </Link>
              </li>
            );
          })}

          <li>
            <Link
              href="/admin/projects"
              className="flex h-full flex-col rounded-lg border border-dashed border-line-strong bg-white p-5 transition-colors hover:border-ink"
            >
              <span className="font-medium">Projects</span>
              <span className="mt-1 flex-1 text-sm text-muted">
                Portfolio shown on the home and work pages.
              </span>
            </Link>
          </li>
          <li>
            <Link
              href="/admin/jobs"
              className="flex h-full flex-col rounded-lg border border-dashed border-line-strong bg-white p-5 transition-colors hover:border-ink"
            >
              <span className="font-medium">Jobs</span>
              <span className="mt-1 flex-1 text-sm text-muted">
                Roles listed on the careers page.
              </span>
            </Link>
          </li>
        </ul>
      </main>
    </>
  );
}
