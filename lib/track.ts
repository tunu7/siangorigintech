// Browser side of the site's analytics. Safe to import from client
// components; sending never throws and never delays the page.

export const NO_TRACK_KEY = "so_no_track";

export const EVENT_LABELS = {
  contact_sent: "Contact form sent",
  application_sent: "Job application sent",
  contact_click: "Clicked through to contact",
  apply_click: "Clicked to apply",
  email_click: "Clicked an email address",
  phone_click: "Clicked a phone number",
  whatsapp_click: "Clicked WhatsApp",
  outbound_click: "Clicked an outside link",
  not_found: "Hit a missing page (404)",
} as const;

export type EventName = keyof typeof EVENT_LABELS;

export function send(payload: Record<string, unknown>) {
  try {
    // The team's own browsers are marked when they open the admin.
    if (navigator.webdriver || localStorage.getItem(NO_TRACK_KEY)) return;
  } catch {
    // Storage can be blocked; still count the visit.
  }

  const body = JSON.stringify(payload);

  if (!navigator.sendBeacon?.("/api/track", body)) {
    fetch("/api/track", { method: "POST", body, keepalive: true }).catch(
      () => {}
    );
  }
}

export function track(name: EventName, label?: string) {
  send({ type: "event", name, label, path: location.pathname });
}
