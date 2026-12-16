import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import Image from "next/image";
import { mediaUrl } from "@/lib/media";
import { listAllProjects } from "@/lib/projects";
import { SubmitButton } from "@/app/admin/components/controls";
import { button, PageHeader } from "@/app/admin/components/ui";
import { moveProject, setProjectPublished } from "./actions";

const arrowButton =
  "rounded-md border border-line-strong px-2 py-0.5 text-xs hover:border-ink";

export default async function AdminProjectsPage() {
  await requireAdmin();
  const projects = await listAllProjects();

  return (
    <>

      <main className="px-5 py-8 lg:px-10">
        <PageHeader
          title="Projects"
          description="Shown on the work page in this order. Featured projects also appear on the home page."
          actions={
            <Link href="/admin/projects/new" className={button()}>
              New project
            </Link>
          }
        />

        <div className="relative overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full text-left text-sm md:min-w-180">
            <thead className="border-b border-line text-xs font-medium text-muted">
              <tr>
                <th className="w-20 px-4 py-3 font-medium sm:w-24">Order</th>
                <th className="px-4 py-3 font-medium">Project</th>
                <th className="hidden px-4 py-3 font-medium md:table-cell">Status</th>
                <th className="px-4 py-3 font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-line">
              {projects.map((project, index) => (
                <tr key={project.id} className="hover:bg-paper">
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {index > 0 && (
                        <form action={moveProject}>
                          <input type="hidden" name="id" value={project.id} />
                          <input type="hidden" name="direction" value="up" />
                          <SubmitButton
                            className={arrowButton}
                            aria-label={`Move ${project.title} up`}
                          >
                            ↑
                          </SubmitButton>
                        </form>
                      )}
                      {index < projects.length - 1 && (
                        <form action={moveProject}>
                          <input type="hidden" name="id" value={project.id} />
                          <input type="hidden" name="direction" value="down" />
                          <SubmitButton
                            className={arrowButton}
                            aria-label={`Move ${project.title} down`}
                          >
                            ↓
                          </SubmitButton>
                        </form>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="relative flex h-9 w-12 shrink-0 items-center justify-center overflow-hidden rounded-md bg-paper-deep text-xs font-semibold text-ink">
                        {project.image ? (
                          <Image
                            src={mediaUrl(project.image)}
                            alt=""
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : (
                          project.mark
                        )}
                      </span>
                      <div>
                        <Link
                          href={`/admin/projects/${project.id}`}
                          className="font-medium hover:text-ink hover:underline"
                        >
                          {project.title}
                        </Link>
                        <div className="text-xs text-muted">
                          {project.category}
                          <span className="md:hidden">
                            {" · "}
                            {project.published ? "Published" : "Hidden"}
                            {project.published && project.featured && " · Featured"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-4 py-3 md:table-cell">
                    <div className="flex flex-wrap gap-1.5">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          project.published
                            ? "bg-brand/10 text-brand"
                            : "bg-neutral-200 text-neutral-600"
                        }`}
                      >
                        {project.published ? "Published" : "Hidden"}
                      </span>
                      {project.published && project.featured && (
                        <span className="inline-block rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-medium text-sky-800">
                          Featured
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-2">
                      <Link
                        href={`/admin/projects/${project.id}`}
                        className="text-muted hover:text-ink"
                      >
                        Edit
                      </Link>
                      <form action={setProjectPublished}>
                        <input type="hidden" name="id" value={project.id} />
                        <input
                          type="hidden"
                          name="published"
                          value={String(!project.published)}
                        />
                        <SubmitButton className="rounded-md border border-line-strong px-3 py-1 hover:border-ink">
                          {project.published ? "Hide" : "Publish"}
                        </SubmitButton>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}

              {projects.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-16 text-center text-muted"
                  >
                    No projects yet.{" "}
                    <Link
                      href="/admin/projects/new"
                      className="text-ink underline"
                    >
                      Add the first one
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
