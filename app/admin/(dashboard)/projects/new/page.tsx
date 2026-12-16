import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import ProjectForm from "../ProjectForm";

export default async function NewProjectPage() {
  await requireAdmin();

  return (
    <>

      <main className="max-w-4xl px-5 py-8 lg:px-10">
        <Link
          href="/admin/projects"
          className="text-xs font-medium text-muted hover:text-ink"
        >
          ← All projects
        </Link>

        <h1 className="mt-6 font-display text-2xl">
          New project
        </h1>

        <div className="mt-8">
          <ProjectForm />
        </div>
      </main>
    </>
  );
}
