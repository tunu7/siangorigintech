import { createHash } from "node:crypto";
import { after } from "next/server";
import { sql } from "@/lib/db";
import { EVENT_LABELS } from "@/lib/track";

const BOTS =
  /bot|crawl|spider|slurp|preview|headless|lighthouse|pagespeed|facebookexternalhit|whatsapp\/|curl|wget|python|node-fetch|axios|go-http/i;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const VITALS = ["LCP", "INP", "CLS", "FCP", "TTFB"];
// Ceiling per visitor per day, so one script can't flood the tables.
const DAILY_LIMIT = 1000;

const text = (value: unknown, max: number) =>
  typeof value === "string" && value.trim()
    ? value.trim().slice(0, max)
    : null;

const number = (value: unknown, max: number) => {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? Math.min(n, max) : 0;
};

function device(ua: string) {
  if (/ipad|tablet|android(?!.*mobi)/i.test(ua)) return "Tablet";
  return /mobi|iphone|ipod|android/i.test(ua) ? "Mobile" : "Desktop";
}

// Order matters: most browsers also claim to be Chrome or Safari.
function browser(ua: string) {
  if (/edg(e|a|ios)?\//i.test(ua)) return "Edge";
  if (/opr\/|opera/i.test(ua)) return "Opera";
  if (/samsungbrowser/i.test(ua)) return "Samsung Internet";
  if (/instagram/i.test(ua)) return "Instagram app";
  if (/fban|fbav/i.test(ua)) return "Facebook app";
  if (/firefox|fxios/i.test(ua)) return "Firefox";
  if (/chrome|crios/i.test(ua)) return "Chrome";
  if (/safari/i.test(ua)) return "Safari";
  return "Other";
}

function os(ua: string) {
  if (/iphone|ipad|ipod/i.test(ua)) return "iOS";
  if (/android/i.test(ua)) return "Android";
  if (/windows/i.test(ua)) return "Windows";
  if (/mac os/i.test(ua)) return "macOS";
  if (/cros/i.test(ua)) return "ChromeOS";
  if (/linux/i.test(ua)) return "Linux";
  return "Other";
}

// The referring site, or null for direct visits and our own pages.
function referrerHost(value: unknown, host: string) {
  try {
    const name = new URL(String(value)).hostname.replace(/^www\./, "");
    return name === host.split(":")[0].replace(/^www\./, "") ? null : name;
  } catch {
    return null;
  }
}

function place(value: string | null) {
  if (!value) return null;
  try {
    return decodeURIComponent(value).slice(0, 100);
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const done = new Response(null, { status: 204 });
  const headers = request.headers;
  const ua = headers.get("user-agent") ?? "";
  const host = headers.get("host") ?? "";
  const origin = headers.get("origin");

  // Only the live site's own pages, from real browsers.
  if (process.env.NODE_ENV === "development") return done;
  if (process.env.VERCEL_ENV === "preview") return done;
  if (!ua || BOTS.test(ua)) return done;
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) {
    return done;
  }

  const raw = await request.text();
  if (raw.length > 4000) return done;

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw) ?? {};
  } catch {
    return done;
  }

  const path = text(body.path, 300);
  const ip = headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "";
  const day = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });
  const visitor = createHash("sha256")
    .update(`${process.env.ADMIN_SESSION_SECRET}|${day}|${ip}|${ua}`)
    .digest("base64url")
    .slice(0, 22);

  after(async () => {
    try {
      if (body.type === "view" && path && UUID.test(String(body.id))) {
        await sql()`
          insert into analytics_views (
            id, visitor, path, referrer, utm_source, utm_medium,
            utm_campaign, country, region, city, device, browser, os, language
          )
          select
            ${String(body.id)}::uuid, ${visitor}, ${path},
            ${referrerHost(body.referrer, host)},
            ${text(body.utmSource, 100)}, ${text(body.utmMedium, 100)},
            ${text(body.utmCampaign, 100)},
            ${headers.get("x-vercel-ip-country")},
            ${headers.get("x-vercel-ip-country-region")},
            ${place(headers.get("x-vercel-ip-city"))},
            ${device(ua)}, ${browser(ua)}, ${os(ua)},
            ${text(body.language, 35)}
          where (
            select count(*) from analytics_views
             where visitor = ${visitor}
               and created_at > now() - interval '1 day'
          ) < ${DAILY_LIMIT}
          on conflict (id) do nothing
        `;
      } else if (body.type === "leave" && UUID.test(String(body.id))) {
        await sql()`
          update analytics_views
             set duration_ms = greatest(
                   duration_ms, ${Math.round(number(body.duration, 1_800_000))}),
                 scroll = greatest(
                   scroll, ${Math.round(number(body.scroll, 100))})
           where id = ${String(body.id)}::uuid and visitor = ${visitor}
        `;
      } else if (
        body.type === "event" &&
        path &&
        Object.hasOwn(EVENT_LABELS, String(body.name))
      ) {
        await sql()`
          insert into analytics_events (visitor, name, label, path)
          select ${visitor}, ${String(body.name)},
                 ${text(body.label, 200)}, ${path}
          where (
            select count(*) from analytics_events
             where visitor = ${visitor}
               and created_at > now() - interval '1 day'
          ) < ${DAILY_LIMIT}
        `;
      } else if (
        body.type === "vital" &&
        path &&
        VITALS.includes(String(body.name)) &&
        text(body.id, 100)
      ) {
        await sql()`
          insert into analytics_vitals (id, name, value, path, device)
          values (${text(body.id, 100)}, ${String(body.name)},
                  ${number(body.value, 120_000)}, ${path}, ${device(ua)})
          on conflict (id) do update set value = excluded.value
        `;
      }
    } catch (error) {
      console.error("ANALYTICS ERROR:", error);
    }
  });

  return done;
}
