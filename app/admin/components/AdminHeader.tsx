import { Suspense } from "react";
import { dueTaskCount } from "@/lib/crm";
import { getContent } from "@/lib/content";
import { sql } from "@/lib/db";
import { logoUrl } from "@/lib/media";
import AdminNav from "./AdminNav";

async function NavWithCounts({ logo }: { logo?: string }) {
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

  return <AdminNav counts={counts} logo={logo} />;
}

// Sidebar navigation. Counts stream in without blocking the page.
export default async function AdminHeader() {
  const logo = logoUrl((await getContent("settings")).logo);

  return (
    <Suspense
      fallback={
        <AdminNav
          counts={{ applications: 0, enquiries: 0, tasks: 0 }}
          logo={logo}
        />
      }
    >
      <NavWithCounts logo={logo} />
    </Suspense>
  );
}
