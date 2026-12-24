// One-off: moves the AI-focused home page text into the saved content, which
// otherwise keeps overriding the new defaults. Shows the changes first.
//
//   node --env-file=.env.local scripts/update-home-copy.mjs          # preview
//   node --env-file=.env.local scripts/update-home-copy.mjs --apply  # save
//
// Only the fields listed below change. The old rows are written to a backup
// file before saving.
import { writeFile } from "node:fs/promises";
import { neon } from "@neondatabase/serverless";
import { sectionDefaults } from "../lib/content-schema.ts";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

const home = sectionDefaults("home");
const changes = {
  home: Object.fromEntries(
    ["heroBadge", "heroTitle", "heroHighlight", "heroText", "heroPrimaryCta",
      "heroSecondaryCta", "servicesTitle", "servicesText"].map((key) => [key, home[key]])
  ),
  settings: {
    metaDescription:
      "Siang Origin builds AI agents, agentic AI and workflow automation for businesses, plus the apps, websites and marketing around them. Itanagar, Arunachal Pradesh.",
  },
};

const sql = neon(url);
const rows = await sql`select key, value from site_content where key in ('home', 'settings')`;
const updates = [];

for (const { key, value } of rows) {
  const next = { ...value, ...changes[key] };
  // Add the new question to a saved FAQ list, keeping the others.
  if (key === "home" && Array.isArray(value.faqs)) {
    const added = home.faqs[0];
    if (!value.faqs.some((f) => f.question === added.question) && value.faqs.length < 12) {
      next.faqs = [added, ...value.faqs];
      console.log(`\nhome.faqs: adds "${added.question}"`);
    }
  }
  for (const [field, text] of Object.entries(changes[key])) {
    if (value[field] !== undefined && value[field] !== text) {
      console.log(`\n${key}.${field}\n  now: ${value[field]}\n  new: ${text}`);
    }
  }
  if (JSON.stringify(next) !== JSON.stringify(value)) updates.push({ key, next });
}

if (!updates.length) {
  console.log("Nothing to change: unsaved fields already use the new defaults.");
} else if (!process.argv.includes("--apply")) {
  console.log("\nPreview only. Run again with --apply to save.");
} else {
  const backup = `content-backup-${Date.now()}.json`;
  await writeFile(backup, JSON.stringify(rows, null, 2));
  for (const { key, next } of updates) {
    await sql`update site_content set value = ${JSON.stringify(next)}::jsonb where key = ${key}`;
  }
  console.log(`\nSaved. Old text is in ${backup}. Now open /admin/content, choose Home and press Save to refresh the live page.`);
}
