"use client";

import { useState } from "react";

export type Point = { label: string; visitors: number; views: number };

const SERIES = [
  { key: "visitors", name: "Visitors", color: "#2a78d6" },
  { key: "views", name: "Page views", color: "#eb6834" },
] as const;

const HEIGHT = 224;

// Both series are counts, so they share one axis.
export default function TrafficChart({ points }: { points: Point[] }) {
  const [active, setActive] = useState<number | null>(null);

  // A round ceiling that splits into two whole steps.
  const peak = Math.max(2, ...points.map((p) => p.views));
  const unit = 10 ** Math.floor(Math.log10(peak));
  const max = [1, 2, 4, 6, 8, 10].find((m) => m * unit >= peak)! * unit;

  const x = (i: number) =>
    points.length > 1 ? (i / (points.length - 1)) * 100 : 50;
  const y = (value: number) => 100 - (value / max) * 100;
  const point = active === null ? null : points[active];

  function move(event: React.PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - box.left) / box.width;
    const i = Math.round(ratio * (points.length - 1));
    setActive(Math.min(points.length - 1, Math.max(0, i)));
  }

  return (
    <figure className="p-5">
      <figcaption className="mb-4 flex gap-4 text-xs text-ink-soft">
        {SERIES.map((series) => (
          <span key={series.key} className="flex items-center gap-1.5">
            <span
              className="h-0.5 w-3 rounded-full"
              style={{ background: series.color }}
            />
            {series.name}
          </span>
        ))}
      </figcaption>

      <div className="flex gap-3">
        <div
          className="flex flex-col justify-between text-right text-[11px] tabular-nums text-muted"
          style={{ height: HEIGHT }}
        >
          <span className="-mt-2">{max}</span>
          <span>{max / 2}</span>
          <span className="-mb-2">0</span>
        </div>

        <div
          className="relative min-w-0 flex-1 touch-pan-y"
          style={{ height: HEIGHT }}
          onPointerMove={move}
          onPointerDown={move}
          onPointerLeave={() => setActive(null)}
        >
          {[0, 50, 100].map((top) => (
            <span
              key={top}
              className="absolute inset-x-0 h-px bg-line"
              style={{ top: `${top}%` }}
            />
          ))}

          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-visible"
            role="img"
            aria-label="Visitors and page views over time. The table below lists the values."
          >
            {SERIES.map((series) => (
              <polyline
                key={series.key}
                points={points
                  .map((p, i) => `${x(i)},${y(p[series.key])}`)
                  .join(" ")}
                fill="none"
                stroke={series.color}
                strokeWidth={2}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </svg>

          {point && active !== null && (
            <>
              <span
                className="absolute inset-y-0 w-px bg-line-strong"
                style={{ left: `${x(active)}%` }}
              />
              {SERIES.map((series) => (
                <span
                  key={series.key}
                  className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white"
                  style={{
                    left: `${x(active)}%`,
                    top: `${y(point[series.key])}%`,
                    background: series.color,
                  }}
                />
              ))}
              <div
                className={`pointer-events-none absolute top-0 z-10 whitespace-nowrap rounded-lg border border-line bg-white px-3 py-2 text-xs shadow-md ${
                  x(active) > 50 ? "-translate-x-full -ml-2" : "ml-2"
                }`}
                style={{ left: `${x(active)}%` }}
              >
                <p className="text-muted">{point.label}</p>
                {SERIES.map((series) => (
                  <p key={series.key} className="mt-0.5">
                    <span className="font-medium tabular-nums">
                      {point[series.key]}
                    </span>{" "}
                    {series.name.toLowerCase()}
                  </p>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="mt-3 flex justify-between pl-8 text-[11px] text-muted">
        <span>{points[0]?.label}</span>
        <span>{points[Math.floor(points.length / 2)]?.label}</span>
        <span>{points.at(-1)?.label}</span>
      </div>

      <details className="mt-4 text-xs">
        <summary className="cursor-pointer text-muted hover:text-ink">
          Show as table
        </summary>
        <div className="mt-2 max-h-64 overflow-y-auto">
          <table className="w-full text-left tabular-nums">
            <thead className="text-muted">
              <tr>
                <th className="py-1 font-medium">When</th>
                <th className="py-1 font-medium">Visitors</th>
                <th className="py-1 font-medium">Page views</th>
              </tr>
            </thead>
            <tbody>
              {points.map((p) => (
                <tr key={p.label} className="border-t border-line">
                  <td className="py-1">{p.label}</td>
                  <td className="py-1">{p.visitors}</td>
                  <td className="py-1">{p.views}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
