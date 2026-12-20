"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Layers } from "lucide-react";
import ServiceIcon from "./ServiceIcon";
import { tone } from "./tones";

export type ExplorerService = {
  slug: string;
  title: string;
  icon: string;
  summary: string;
  description: string;
  items: string[];
  outcomes: string[];
  contactHref: string;
};

export type ExplorerPillar = {
  key: string;
  title: string;
  question: string;
  description: string;
  services: ExplorerService[];
};

// Design box the diagram is drawn in; it scales down to fit narrow columns.
const BOX = { width: 520, height: 440 };
const PLATE = 200;
const CENTER_X = 180;
// Height each layer rises when assembled and when pulled apart.
const GAP = { assembled: 16, exploded: 120 };
// Viewed at rotateX(60deg), a rise of z moves up the screen by z·sin 60°.
const RISE = Math.sin(Math.PI / 3);
// Half the height of a plate's diamond on screen.
const HALF_DIAMOND = (PLATE * Math.SQRT1_2) / 2;

const pad = (n: number) => String(n + 1).padStart(2, "0");

// The service catalogue as an exploded drawing: the layers of the business
// start stacked as one, pull apart into labelled parts, and each part can
// be opened, then each of its services. Overview first, detail on demand.
export default function Explorer({
  pillars,
  allLabel = "Everything",
}: {
  pillars: ExplorerPillar[];
  allLabel?: string;
}) {
  const [exploded, setExploded] = useState(false);
  const [pillarKey, setPillarKey] = useState<string | null>(null);
  const [serviceSlug, setServiceSlug] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const stage = useRef<HTMLDivElement>(null);
  const touched = useRef(false);

  const pillar = pillars.find((item) => item.key === pillarKey) ?? null;
  const service =
    pillar?.services.find((item) => item.slug === serviceSlug) ?? null;

  // Fits the drawing to its column.
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setScale(Math.min(1, entry.contentRect.width / BOX.width))
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Pulls the layers apart the first time the drawing comes into view.
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    let timer = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        timer = window.setTimeout(() => {
          if (!touched.current) setExploded(true);
        }, 450);
      },
      { threshold: 0.45 }
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  const openPillar = useCallback((key: string | null) => {
    touched.current = true;
    setExploded(true);
    setPillarKey(key);
    setServiceSlug(null);
  }, []);

  const openService = (slug: string) => {
    touched.current = true;
    setServiceSlug(slug);
  };

  const back = useCallback(() => {
    if (serviceSlug) setServiceSlug(null);
    else if (pillarKey) setPillarKey(null);
  }, [serviceSlug, pillarKey]);

  useEffect(() => {
    if (!pillarKey) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pillarKey, back]);

  // Bottom layer first, so the first pillar is the foundation.
  const gap = exploded ? GAP.exploded : GAP.assembled;
  const baseY = BOX.height / 2 + ((pillars.length - 1) * gap * RISE) / 2;

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16">
      {/* Drawing */}
      <div ref={stage} className="relative w-full">
        <div style={{ height: BOX.height * scale }}>
          <div
            className="relative origin-top-left"
            style={{
              width: BOX.width,
              height: BOX.height,
              transform: `scale(${scale})`,
            }}
          >
            {/* Faint drafting grid. */}
            <div
              aria-hidden
              className="absolute inset-0 opacity-60 [background-image:radial-gradient(var(--color-line-strong)_1px,transparent_1px)] [background-size:20px_20px] [mask-image:radial-gradient(closest-side,black,transparent)]"
            />

            {/* Plates. Each is a square laid flat and seen from above at an
                angle; its height in the stack is a translateZ. */}
            <div
              className="absolute"
              style={{
                left: CENTER_X - PLATE / 2,
                top: baseY - PLATE / 2,
                width: PLATE,
                height: PLATE,
                transformStyle: "preserve-3d",
                transform: "rotateX(60deg) rotateZ(-45deg)",
              }}
            >
              {pillars.map((item, index) => {
                const active = item.key === pillarKey;
                const dimmed = pillarKey !== null && !active;
                const z = index * gap + (active ? 24 : 0);
                const t = tone(index);

                return (
                  <div
                    key={item.key}
                    className="absolute inset-0 transition-[transform,opacity] duration-700 ease-out-expo"
                    style={{
                      transformStyle: "preserve-3d",
                      transform: `translateZ(${z}px)`,
                      opacity: dimmed ? 0.25 : 1,
                    }}
                  >
                    {/* Soft shadow cast on the layer below. */}
                    <div
                      aria-hidden
                      className="absolute inset-3 rounded-2xl bg-ink/10 blur-md"
                      style={{ transform: "translateZ(-14px)" }}
                    />
                    {/* Edge, for thickness. */}
                    <div
                      aria-hidden
                      className="absolute inset-0 rounded-2xl"
                      style={{ transform: "translateZ(-8px)", background: t.edge }}
                    />
                    <button
                      type="button"
                      onClick={() => openPillar(active ? null : item.key)}
                      aria-label={`${item.title}: ${item.services.length} services`}
                      aria-pressed={active}
                      tabIndex={-1}
                      className={`group absolute inset-0 grid cursor-pointer grid-cols-2 gap-3 rounded-2xl p-5 transition-shadow duration-500 ${
                        active
                          ? "shadow-[0_0_0_3px_var(--color-ink)]"
                          : "hover:shadow-[0_0_0_2px_var(--color-ink)]"
                      }`}
                      style={{ background: t.bg, color: t.fg }}
                    >
                      {item.services.map((entry) => {
                        const on = entry.slug === serviceSlug;
                        return (
                          <span
                            key={entry.slug}
                            className={`flex items-center justify-center rounded-xl border transition-colors duration-500 ${
                              on
                                ? "border-white bg-white text-ink"
                                : "border-current/20 bg-white/10"
                            }`}
                          >
                            <ServiceIcon
                              name={entry.icon}
                              size={26}
                              className="rotate-45"
                            />
                          </span>
                        );
                      })}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Callouts: a leader line from each plate's right corner to its
                label, as in an assembly drawing. */}
            {pillars.map((item, index) => {
              const active = item.key === pillarKey;
              const dimmed = pillarKey !== null && !active;
              const y = baseY - (index * gap + (active ? 24 : 0)) * RISE;
              const x = CENTER_X + PLATE * Math.SQRT1_2;
              const t = tone(index);

              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => openPillar(active ? null : item.key)}
                  aria-pressed={active}
                  tabIndex={exploded ? undefined : -1}
                  className="group absolute flex items-center text-left transition-[top,opacity] duration-700 ease-out-expo"
                  style={{
                    left: x + 6,
                    top: y,
                    transform: "translateY(-50%)",
                    opacity: exploded ? (dimmed ? 0.35 : 1) : 0,
                    pointerEvents: exploded ? "auto" : "none",
                  }}
                >
                  <span
                    aria-hidden
                    className={`h-px w-8 transition-colors ${
                      active ? "bg-brand" : "bg-line-strong group-hover:bg-ink"
                    }`}
                  />
                  <span
                    aria-hidden
                    className="h-2.5 w-2.5 rounded-full ring-2 ring-paper"
                    style={{ background: t.bg, boxShadow: `0 0 0 1px ${t.edge}` }}
                  />
                  <span className="pl-3">
                    <span className="block text-[11px] tabular-nums text-muted">
                      {pad(index)}
                    </span>
                    <span
                      className={`block text-[15px] font-semibold tracking-tight transition-colors ${
                        active ? "text-brand" : "group-hover:text-brand"
                      }`}
                    >
                      {item.title}
                    </span>
                    {item.question && (
                      <span className="block max-w-[11rem] text-xs leading-5 text-muted">
                        {item.question}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}

            {/* Label while assembled. */}
            <p
              aria-hidden
              className="absolute text-xs font-medium uppercase tracking-[0.18em] text-muted transition-opacity duration-500"
              style={{
                left: CENTER_X + HALF_DIAMOND * 2 + 24,
                top: baseY - ((pillars.length - 1) * gap * RISE) / 2,
                transform: "translateY(-50%)",
                opacity: exploded ? 0 : 1,
              }}
            >
              {pillars.length} layers, one team
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            touched.current = true;
            setExploded(!exploded);
            if (exploded) {
              setPillarKey(null);
              setServiceSlug(null);
            }
          }}
          className="mt-2 inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-3.5 py-1.5 text-xs font-medium text-ink-soft transition-colors hover:border-ink hover:text-ink"
        >
          <Layers size={14} strokeWidth={1.75} aria-hidden />
          {exploded ? "Assemble" : "Explode view"}
        </button>
      </div>

      {/* Detail panel. Changes with the zoom level. */}
      <div aria-live="polite" className="min-w-0">
        <nav
          aria-label="Map position"
          className="flex min-h-6 flex-wrap items-center gap-1.5 text-xs text-muted"
        >
          {pillar ? (
            <>
              <button
                type="button"
                onClick={() => openPillar(null)}
                className="inline-flex items-center gap-1.5 hover:text-ink"
              >
                <ArrowLeft size={13} strokeWidth={1.75} aria-hidden />
                {allLabel}
              </button>
              <span aria-hidden>/</span>
              {service ? (
                <>
                  <button
                    type="button"
                    onClick={() => setServiceSlug(null)}
                    className="hover:text-ink"
                  >
                    {pillar.title}
                  </button>
                  <span aria-hidden>/</span>
                  <span className="text-ink">{service.title}</span>
                </>
              ) : (
                <span className="text-ink">{pillar.title}</span>
              )}
            </>
          ) : (
            <span>{allLabel}</span>
          )}
        </nav>

        <div key={`${pillarKey}-${serviceSlug}`} className="mt-5 animate-fade-up">
          {service && pillar ? (
            <ServiceDetail
              service={service}
              index={pillars.indexOf(pillar)}
            />
          ) : pillar ? (
            <PillarDetail
              pillar={pillar}
              index={pillars.indexOf(pillar)}
              onOpen={openService}
            />
          ) : (
            <Overview pillars={pillars} onOpen={openPillar} />
          )}
        </div>
      </div>
    </div>
  );
}

function Overview({
  pillars,
  onOpen,
}: {
  pillars: ExplorerPillar[];
  onOpen: (key: string) => void;
}) {
  return (
    <ol className="border-t border-line">
      {pillars.map((pillar, index) => (
        <li key={pillar.key}>
          <button
            type="button"
            onClick={() => onOpen(pillar.key)}
            className="group grid w-full grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-4 border-b border-line py-5 text-left"
          >
            <span
              className="flex h-9 w-9 items-center justify-center rounded-lg text-xs font-semibold tabular-nums transition-transform group-hover:-translate-y-0.5"
              style={{ background: tone(index).bg, color: tone(index).fg }}
            >
              {pad(index)}
            </span>
            <span>
              <span className="block text-xl font-semibold tracking-tight">
                {pillar.title}
              </span>
              <span className="mt-0.5 block text-sm text-muted">
                {pillar.services.map((service) => service.title).join(" · ")}
              </span>
            </span>
            <ArrowRight
              size={16}
              strokeWidth={1.75}
              aria-hidden
              className="text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink"
            />
          </button>
        </li>
      ))}
    </ol>
  );
}

function PillarDetail({
  pillar,
  index,
  onOpen,
}: {
  pillar: ExplorerPillar;
  index: number;
  onOpen: (slug: string) => void;
}) {
  return (
    <>
      <p
        className="inline-flex rounded-full px-3 py-1 text-xs font-medium tabular-nums"
        style={{ background: tone(index).bg, color: tone(index).fg }}
      >
        {pad(index)} · {pillar.question}
      </p>
      <h3 className="font-display mt-3 text-4xl sm:text-5xl">{pillar.title}</h3>
      {pillar.description && (
        <p className="mt-4 max-w-md leading-7 text-ink-soft">
          {pillar.description}
        </p>
      )}

      <ul className="mt-8 space-y-3">
        {pillar.services.map((service) => (
          <li key={service.slug}>
            <button
              type="button"
              onClick={() => onOpen(service.slug)}
              className="group flex w-full items-center gap-4 rounded-2xl border border-line bg-white p-4 text-left transition-colors hover:border-ink"
            >
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-ink"
                style={{ background: tone(index).soft }}
              >
                <ServiceIcon name={service.icon} size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold tracking-tight">
                  {service.title}
                </span>
                {service.summary && (
                  <span className="block text-sm text-muted">
                    {service.summary}
                  </span>
                )}
              </span>
              <ArrowRight
                size={16}
                strokeWidth={1.75}
                aria-hidden
                className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink"
              />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function ServiceDetail({
  service,
  index,
}: {
  service: ExplorerService;
  index: number;
}) {
  return (
    <>
      <div className="flex items-center gap-3">
        <span
          className="flex h-10 w-10 items-center justify-center rounded-xl"
          style={{ background: tone(index).bg, color: tone(index).fg }}
        >
          <ServiceIcon name={service.icon} size={18} />
        </span>
        {service.summary && (
          <p className="text-sm text-muted">{service.summary}</p>
        )}
      </div>
      <h3 className="font-display mt-5 text-4xl sm:text-5xl">{service.title}</h3>
      {service.description && (
        <p className="mt-4 max-w-md leading-7 text-ink-soft">
          {service.description}
        </p>
      )}

      {service.outcomes.length > 0 && (
        <ul className="mt-6 space-y-2">
          {service.outcomes.map((outcome) => (
            <li key={outcome} className="flex items-start gap-2.5 text-sm">
              <Check
                size={15}
                strokeWidth={2}
                aria-hidden
                className="mt-0.5 shrink-0 text-brand"
              />
              {outcome}
            </li>
          ))}
        </ul>
      )}

      {service.items.length > 0 && (
        <p className="mt-6 text-sm leading-6 text-muted">
          {service.items.join(" · ")}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link
          href={service.contactHref}
          className="group inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-paper transition-colors hover:bg-brand"
        >
          Start this project
          <ArrowRight
            size={15}
            strokeWidth={1.75}
            aria-hidden
            className="transition-transform group-hover:translate-x-0.5"
          />
        </Link>
        <Link
          href={`/services/${service.slug}`}
          className="rounded-full border border-line-strong px-5 py-2.5 text-sm font-medium transition-colors hover:border-ink"
        >
          Full details
        </Link>
      </div>
    </>
  );
}
