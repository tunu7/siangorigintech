import { Suspense } from "react";
import { dueTaskCount } from "@/lib/crm";
import { sql } from "@/lib/db";
import AdminNav from "./AdminNav";

async function NavWithCounts() {
  let counts = { applications: 0, enquiries: 0, tasks: 0 };

  try {
    const [row] = (await sql()`
      select
        (select count(*)::int from applications where status = 'new') as applications,
        (select count(*)::int from enquiries
          where read_at is null and not archived) as enquiries
    `) as Omit<typeof counts, "tasks">[];
    counts = { ...row, tasks: 0 };
  } catch (error) {
    console.error("ADMIN COUNTS ERROR:", error);
  }

  // Separate from the query above so a missing CRM migration can't hide
  // the other counts.
  counts.tasks = await dueTaskCount();

  return <AdminNav counts={counts} />;
}

// Sidebar navigation. Counts stream in without blocking the page.
export default function AdminHeader() {
  return (
    <Suspense
      fallback={
        <AdminNav counts={{ applications: 0, enquiries: 0, tasks: 0 }} />
      }
    >
      <NavWithCounts />
    </Suspense>
  );
}
