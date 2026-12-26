"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";

export type AccordionItem = {
  key: string;
  title: string;
  label?: string;
  text?: string;
  tags?: string[];
  // Fills the panel; a photo or drawn artwork, cropped to fit.
  media: React.ReactNode;
  // Shown along the top of the open panel.
  overlay?: React.ReactNode;
  links?: { href: string; label: string; external?: boolean }[];
};

// Picture panels side by side (stacked on narrow screens). One is open and
// shows its details; the rest are slivers that open on hover, focus or tap.
export default function ImageAccordion({ items }: { items: AccordionItem[] }) {
  const [openKey, setOpenKey] = useState(items[0]?.key);
  const id = useId();
  const active = items.some((item) => item.key === openKey)
    ? openKey
    : items[0]?.key;

  return (
    <ul className="flex flex-col gap-2 lg:h-[34rem] lg:flex-row lg:gap-3">
      {items.map((item) => {
        const open = item.key === active;
        const panel = `${id}-${item.key}`;

        return (
          <li
            key={item.key}
            // Lets the artwork animate only in the open panel.
            data-play={open || undefined}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setOpenKey(item.key);
            }}
            className={`group relative min-w-0 scroll-mt-24 overflow-hidden rounded-3xl bg-ink text-white transition-[flex-grow,height] duration-700 ease-out-expo lg:h-auto lg:basis-0 ${
              open
                ? `${item.overlay ? "h-[36rem]" : "h-[30rem]"} lg:grow-[6]`
                : "h-20 lg:grow"
            }`}
          >
            <div
              aria-hidden
              className={`absolute inset-0 transition-transform duration-700 ease-out-expo ${
                open ? "scale-100" : "scale-110"
              }`}
            >
              {item.media}
            </div>

            {/* Darkens the picture behind the words. */}
            <div
              aria-hidden
              className={`absolute inset-0 bg-linear-to-t transition-colors duration-500 ${
                open
                  ? "from-black/90 via-black/45 via-45% to-transparent"
                  : "from-black/70 via-black/30 to-black/20"
              }`}
            />

            {item.overlay && (
              <div
                className={`pointer-events-none absolute inset-x-0 top-0 p-4 transition-opacity duration-300 sm:p-5 ${
                  open ? "opacity-100 delay-300" : "opacity-0"
                }`}
              >
                {item.overlay}
              </div>
            )}

            <button
              type="button"
              onClick={(event) => {
                setOpenKey(item.key);
                // Stacked, a panel closing above can carry this one off
                // screen; bring it back once the heights have settled.
                const card = event.currentTarget.parentElement;
                if (window.matchMedia("(max-width: 1023px)").matches) {
                  window.setTimeout(
                    () => card?.scrollIntoView({ block: "nearest" }),
                    700
                  );
                }
              }}
              onFocus={() => setOpenKey(item.key)}
              aria-expanded={open}
              aria-controls={panel}
              aria-label={item.title}
              className="absolute inset-0 z-10 cursor-pointer rounded-3xl focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white"
            />

            {/* Title of a closed panel: upright on wide screens. */}
            <p
              aria-hidden
              className={`pointer-events-none absolute bottom-0 left-0 flex h-20 items-center px-6 text-lg font-semibold tracking-tight whitespace-nowrap transition-opacity duration-300 lg:top-0 lg:right-0 lg:h-auto lg:items-end lg:justify-center lg:px-0 lg:pb-6 ${
                open ? "opacity-0" : "opacity-100 delay-200"
              }`}
            >
              <span className="lg:rotate-180 lg:[writing-mode:vertical-rl]">
                {item.title}
              </span>
            </p>

            <div
              id={panel}
              inert={!open}
              className={`pointer-events-none absolute bottom-0 left-0 z-20 w-full p-6 transition-opacity duration-300 sm:p-8 lg:w-[28rem] ${
                open ? "opacity-100 delay-300" : "opacity-0"
              }`}
            >
              {item.label && (
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-lime">
                  {item.label}
                </p>
              )}
              <h3 className="font-display mt-2 text-3xl sm:text-4xl">
                {item.title}
              </h3>
              {item.text && (
                <p
                  className={`mt-3 text-sm leading-6 text-white/80 ${
                    item.overlay ? "line-clamp-2 lg:line-clamp-3" : "line-clamp-4"
                  }`}
                >
                  {item.text}
                </p>
              )}
              {item.tags && item.tags.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-white/25 px-3 py-1 text-xs text-white/85"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              )}
              {item.links && item.links.length > 0 && (
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  {item.links.map((link, index) => {
                    const className = `pointer-events-auto inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors ${
                      index === 0
                        ? "bg-white text-ink hover:bg-lime"
                        : "border border-white/40 hover:border-white"
                    }`;

                    return link.external ? (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={className}
                      >
                        {link.label}
                        <ArrowUpRight size={15} strokeWidth={1.75} aria-hidden />
                      </a>
                    ) : (
                      <Link key={link.href} href={link.href} className={className}>
                        {link.label}
                        {index === 0 && (
                          <ArrowRight size={15} strokeWidth={1.75} aria-hidden />
                        )}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
