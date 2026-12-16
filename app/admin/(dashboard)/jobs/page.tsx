import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { listJobsWithCounts } from "@/lib/jobs";
import { SubmitButton } from "@/app/admin/components/controls";
import { button, PageHeader } from "@/app/admin/components/ui";
import { setJobOpen } from "./actions";

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeZone: "Asia/Kolkata",
});

export default async function AdminJobsPage() {
  await requireAdmin();
  const jobs = await listJobsWithCounts();
  const open = jobs.filter((job) => job.is_open).length;

  return (
    <>

      <main className="px-5 py-8 lg:px-10">
        <PageHeader
          title="Jobs"
          description={`${open} open · ${jobs.length - open} closed. Open roles are listed on the public careers page.`}
          actions={
            <Link href="/admin/jobs/new" className={button()}>
              New job
            </Link>
          }
        />

        <div className="relative overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full text-left text-sm md:min-w-180">
            <thead className="border-b border-line text-xs font-medium text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="hidden px-4 py-3 font-medium md:table-cell">Applications</th>
                <th className="hidden px-4 py-3 font-medium md:table-cell">Updated</th>
                <th className="px-4 py-3 font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-line">
              {jobs.map((job) => (
                <tr key={job.slug} className="hover:bg-paper">
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/jobs/${job.slug}`}
                      className="font-medium hover:text-ink hover:underline"
                    >
                      {job.title}
                    </Link>
                    <div className="text-xs text-muted">
                      {[job.department, job.type, job.location].join(" · ")}
                    </div>
                    <Link
                      href={`/admin/applications?job=${job.slug}`}
                      className="mt-1 block text-xs text-ink-soft md:hidden"
                    >
                      {job.applications} applied
                      {job.new_applications > 0 && ` · ${job.new_applications} new`}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        job.is_open
                          ? "bg-brand/10 text-brand"
                          : "bg-neutral-200 text-neutral-600"
                      }`}
                    >
                      {job.is_open ? "Open" : "Closed"}
                    </span>
                  </td>
                  <td className="hidden px-4 py-3 tabular-nums md:table-cell">
                    <Link
                      href={`/admin/applications?job=${job.slug}`}
                      className="hover:text-ink hover:underline"
                    >
                      {job.applications}
                      {job.new_applications > 0 && (
                        <span className="text-muted">
                          {" "}
                          ({job.new_applications} new)
                        </span>
                      )}
                    </Link>
                  </td>
                  <td className="hidden px-4 py-3 text-muted tabular-nums md:table-cell">
                    {dateFormat.format(new Date(job.updated_at))}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-2">
                      {job.is_open && (
                        <a
                          href={`/careers/${job.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted hover:text-ink"
                        >
                          View
                        </a>
                      )}
                      <Link
                        href={`/admin/jobs/${job.slug}`}
                        className="text-muted hover:text-ink"
                      >
                        Edit
                      </Link>
                      <form action={setJobOpen}>
                        <input type="hidden" name="slug" value={job.slug} />
                        <input
                          type="hidden"
                          name="open"
                          value={String(!job.is_open)}
                        />
                        <SubmitButton className="rounded-md border border-line-strong px-3 py-1 hover:border-ink">
                          {job.is_open ? "Close" : "Reopen"}
                        </SubmitButton>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}

              {jobs.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-16 text-center text-muted"
                  >
                    No jobs yet.{" "}
                    <Link
                      href="/admin/jobs/new"
                      className="text-ink underline"
                    >
                      Create the first one
                    </Link>
                    .
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}
