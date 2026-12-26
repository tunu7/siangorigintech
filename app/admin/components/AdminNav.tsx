"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import Logo from "@/app/components/Logo";
import {
  BarChart3,
  ExternalLink,
  LayoutGrid,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { signOut } from "../actions";
import { AREAS, areaHref, type BadgeKey } from "./areas";

type Counts = Record<BadgeKey, number>;

export default function AdminNav({
  counts,
  logo: logoSrc,
}: {
  counts: Counts;
  logo?: string;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);

  // The area you're in opens to show its parts; the others stay folded,
  // so the sidebar is only ever five lines plus where you are.
  const focus = pathname === "/admin" ? searchParams.get("area") : null;
  const current = AREAS.find(
    (area) =>
      area.key === focus || area.parts.some((part) => part.match(pathname))
  );
  const onMap = pathname === "/admin" && !focus;
  const onAnalytics = pathname === "/admin/analytics";

  const itemClass = (active: boolean) =>
    `flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-[13px] transition-colors ${
      active
        ? "bg-paper-deep font-medium text-ink"
        : "text-ink-soft hover:bg-paper-deep/60 hover:text-ink"
    }`;

  const badge = (count: number) =>
    count > 0 && (
      <span
        className="rounded-full bg-ink px-1.5 text-[11px] font-medium tabular-nums text-paper"
        aria-label={`${count} new`}
      >
        {count}
      </span>
    );

  const nav = (
    <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
      <Link
        href="/admin"
        onClick={() => setOpen(false)}
        aria-current={onMap ? "page" : undefined}
        className={itemClass(onMap)}
      >
        <LayoutGrid
          size={16}
          strokeWidth={1.75}
          aria-hidden
          className={onMap ? "text-ink" : "text-muted"}
        />
        <span className="flex-1">Overview</span>
      </Link>

      <Link
        href="/admin/analytics"
        onClick={() => setOpen(false)}
        aria-current={onAnalytics ? "page" : undefined}
        className={itemClass(onAnalytics)}
      >
        <BarChart3
          size={16}
          strokeWidth={1.75}
          aria-hidden
          className={onAnalytics ? "text-ink" : "text-muted"}
        />
        <span className="flex-1">Analytics</span>
      </Link>

      <p className="px-3 pb-1 pt-4 text-[11px] font-medium text-muted">Areas</p>

      <ul className="space-y-0.5">
        {AREAS.map((area) => {
          const expanded = current?.key === area.key;
          const total = area.parts.reduce(
            (sum, part) => sum + (part.badge ? counts[part.badge] : 0),
            0
          );
          const areaActive = pathname === "/admin" && focus === area.key;

          return (
            <li key={area.key}>
              <Link
                href={areaHref(area.key)}
                onClick={() => setOpen(false)}
                aria-current={areaActive ? "page" : undefined}
                aria-expanded={expanded}
                className={itemClass(areaActive)}
              >
                <area.icon
                  size={16}
                  strokeWidth={1.75}
                  aria-hidden
                  className={expanded ? "text-ink" : "text-muted"}
                />
                <span className={`flex-1 ${expanded ? "text-ink" : ""}`}>
                  {area.label}
                </span>
                {!expanded && badge(total)}
              </Link>

              {expanded && (
                <ul className="relative mb-2 ml-5 mt-0.5 space-y-0.5 border-l border-line pl-2 animate-fade-in">
                  {area.parts.map((part) => {
                    const active = part.match(pathname);
                    return (
                      <li key={part.href}>
                        <Link
                          href={part.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={itemClass(active)}
                        >
                          <span className="flex-1">{part.label}</span>
                          {part.badge && badge(counts[part.badge])}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );

  const footer = (
    <div className="space-y-0.5 border-t border-line px-3 py-4 text-sm">
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 rounded-md px-3 py-2 text-ink-soft hover:text-ink"
      >
        <ExternalLink size={16} strokeWidth={1.75} aria-hidden className="text-muted" />
        View site
      </a>
      <form action={signOut}>
        <button
          type="submit"
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-ink-soft hover:text-ink"
        >
          <LogOut size={16} strokeWidth={1.75} aria-hidden className="text-muted" />
          Sign out
        </button>
      </form>
    </div>
  );

  const logo = (
    <Link href="/admin" className="flex items-center gap-3">
      <Logo src={logoSrc} className="h-6 w-auto" />
      <span className="text-sm font-medium">Admin</span>
    </Link>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col border-r border-line bg-white lg:flex">
        <div className="flex h-14 items-center px-6">{logo}</div>
        {nav}
        {footer}
      </aside>

      {/* Mobile top bar + drawer */}
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-paper/95 px-4 backdrop-blur lg:hidden">
        {logo}
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="-mr-2 p-2"
        >
          <Menu size={20} strokeWidth={1.75} />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-ink/30"
          />
          <aside className="relative flex h-full w-72 max-w-[85vw] flex-col bg-paper shadow-xl">
            <div className="flex h-14 items-center justify-between px-6">
              {logo}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="-mr-2 p-2"
              >
                <X size={20} strokeWidth={1.75} />
              </button>
            </div>
            {nav}
            {footer}
          </aside>
        </div>
      )}
    </>
  );
}
