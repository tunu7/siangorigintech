"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useReportWebVitals } from "next/web-vitals";
import { NO_TRACK_KEY, send, track } from "@/lib/track";

// The referrer and campaign tags belong to the first page of a load only.
let landed = false;

const isAdminPath = (path: string) =>
  path === "/admin" || path.startsWith("/admin/");

function reportVital(metric: { id: string; name: string; value: number }) {
  if (isAdminPath(location.pathname)) return;

  send({
    type: "vital",
    id: metric.id,
    name: metric.name,
    value: metric.value,
    path: location.pathname,
  });
}

function onClick(event: MouseEvent) {
  const link = (event.target as Element | null)?.closest?.("a[href]");
  if (!(link instanceof HTMLAnchorElement)) return;
  if (isAdminPath(location.pathname)) return;

  const url = new URL(link.href, location.href);

  if (url.protocol === "mailto:") track("email_click", url.pathname);
  else if (url.protocol === "tel:") track("phone_click", url.pathname);
  else if (/(^|\.)(wa\.me|whatsapp\.com)$/.test(url.hostname))
    track("whatsapp_click");
  else if (url.origin !== location.origin)
    track("outbound_click", url.hostname);
  else if (url.pathname === "/contact" && location.pathname !== "/contact")
    track("contact_click", location.pathname);
  else if (/^\/careers\/[^/]+\/apply$/.test(url.pathname))
    track("apply_click", url.pathname.split("/")[2]);
}

// Records page views, time on page, scroll depth, clicks and Web Vitals.
export default function Analytics() {
  const pathname = usePathname();

  useReportWebVitals(reportVital);

  useEffect(() => {
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (isAdminPath(pathname)) {
      // Past the login page means a signed-in team member.
      if (pathname !== "/admin/login") {
        try {
          localStorage.setItem(NO_TRACK_KEY, "1");
        } catch {}
      }
      return;
    }

    const id = crypto.randomUUID();
    const query = new URLSearchParams(location.search);

    send({
      type: "view",
      id,
      path: pathname,
      language: navigator.language,
      ...(!landed && {
        referrer: document.referrer,
        utmSource: query.get("utm_source"),
        utmMedium: query.get("utm_medium"),
        utmCampaign: query.get("utm_campaign"),
      }),
    });
    landed = true;

    // Only time with the tab visible counts.
    let total = 0;
    let since = document.visibilityState === "visible" ? Date.now() : null;
    let depth = 0;

    const measure = () => {
      const height = document.documentElement.scrollHeight;
      const seen = window.scrollY + window.innerHeight;
      depth = Math.max(depth, Math.min(100, Math.round((seen / height) * 100)));
    };

    const flush = () => {
      if (since !== null) total += Date.now() - since;
      since = null;
      send({ type: "leave", id, duration: total, scroll: depth });
    };

    const onVisibility = () => {
      if (document.visibilityState === "hidden") flush();
      else since = Date.now();
    };

    // Wait for the new page to render before measuring it.
    const timer = setTimeout(measure, 1000);
    window.addEventListener("scroll", measure, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    // Some browsers skip visibilitychange when the page is being left.
    window.addEventListener("pagehide", flush);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", measure);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [pathname]);

  return null;
}
