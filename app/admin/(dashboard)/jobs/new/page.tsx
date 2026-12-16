import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import JobForm from "../JobForm";

export default async function NewJobPage() {
  await requireAdmin();

  return (
    <>

      <main className="max-w-4xl px-5 py-8 lg:px-10">
        <Link
          href="/admin/jobs"
          className="text-xs font-medium text-muted hover:text-ink"
        >
          ← All jobs
        </Link>

        <h1 className="mt-6 font-display text-2xl">
          New job
        </h1>

        <div className="mt-8">
          <JobForm />
        </div>
      </main>
    </>
  );
}
