import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getContent } from "@/lib/content";
import { TONES } from "@/app/components/tones";

// Shared Open Graph card, drawn like the site: paper with soft colour
// glows, the headline in Geist and the three service layers as an
// exploded stack. `layer` picks out one layer, e.g. on a service's card.
export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const fonts = Promise.all(
  ["Geist-Regular.ttf", "Geist-SemiBold.ttf"].map((file) =>
    readFile(join(process.cwd(), "assets/fonts", file))
  )
);

// One plate of the stack: a flat square seen from above at an angle (a
// diamond), with a darker band under it for thickness.
function plate({
  cx,
  cy,
  half,
  fill,
  edge,
  faded,
  key,
}: {
  key: string;
  cx: number;
  cy: number;
  half: number;
  fill: string;
  edge: string;
  faded: boolean;
}) {
  const h = half / 2;
  const top = `${cx},${cy - h} ${cx + half},${cy} ${cx},${cy + h} ${cx - half},${cy}`;
  const side = `${cx - half},${cy} ${cx},${cy + h} ${cx + half},${cy} ${cx + half},${cy + 12} ${cx},${cy + h + 12} ${cx - half},${cy + 12}`;
  const opacity = faded ? 0.3 : 1;

  return (
    <g key={key} opacity={opacity}>
      <polygon points={side} fill={edge} />
      <polygon points={top} fill={fill} />
      {/* Two modules on each plate, as on the site. */}
      <polygon
        points={`${cx - half * 0.5},${cy - h * 0.15} ${cx - half * 0.12},${cy + h * 0.04} ${cx - half * 0.5},${cy + h * 0.23} ${cx - half * 0.88},${cy + h * 0.04}`}
        fill="#ffffff"
        fillOpacity={0.22}
      />
      <polygon
        points={`${cx + half * 0.5},${cy - h * 0.23} ${cx + half * 0.88},${cy - h * 0.04} ${cx + half * 0.5},${cy + h * 0.15} ${cx + half * 0.12},${cy - h * 0.04}`}
        fill="#ffffff"
        fillOpacity={0.22}
      />
    </g>
  );
}

export async function ogImage({
  eyebrow,
  title,
  layer,
}: {
  eyebrow: string;
  title: string;
  layer?: number;
}) {
  const [site, [regular, semibold]] = await Promise.all([
    getContent("settings"),
    fonts,
  ]);

  const stack = [...TONES];
  const base = { x: 930, y: 420 };
  const rise = 108;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#fafaf9",
          backgroundImage:
            "radial-gradient(circle at 80% 45%, rgba(200,242,122,0.55), rgba(250,250,249,0) 45%), radial-gradient(circle at 98% 92%, rgba(255,209,102,0.5), rgba(250,250,249,0) 35%)",
          color: "#18181b",
          fontFamily: "Geist",
        }}
      >
        <svg
          width="1200"
          height="630"
          viewBox="0 0 1200 630"
          style={{ position: "absolute", top: 0, left: 0 }}
        >
          {stack.map((tone, index) => (
            // Called, not rendered: satori serialises <svg> children as-is.
            plate({
              key: tone.name,
              cx: base.x,
              cy: base.y - index * rise,
              half: 150,
              fill: tone.bg,
              edge: tone.edge,
              faded: layer !== undefined && layer !== index,
            })
          ))}
        </svg>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "64px 72px",
            width: 760,
            height: "100%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              fontSize: 18,
              letterSpacing: "0.1em",
              whiteSpace: "nowrap",
              textTransform: "uppercase",
              color: "#3f3f46",
            }}
          >
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: 12,
                background: layer !== undefined ? stack[layer % stack.length].bg : "#2f7d46",
              }}
            />
            {eyebrow}
          </div>

          <div
            style={{
              display: "flex",
              fontWeight: 600,
              fontSize: title.length > 60 ? 64 : title.length > 30 ? 78 : 96,
              lineHeight: 1.04,
              letterSpacing: "-0.035em",
            }}
          >
            {title}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <svg width="62" height="38" viewBox="0 0 100 62">
              <path d="M64 14 L100 62 L66 62 Z" fill="#2f7d46" />
              <path
                d="M40 0 L0 62 L18 62 L40 28 L62 62 L80 62 Z M40 41 L26.5 62 L53.5 62 Z"
                fill="#18181b"
              />
            </svg>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.02em" }}>
                {site.name}
              </div>
              {site.location && (
                <div style={{ fontSize: 20, color: "#71717a" }}>{site.location}</div>
              )}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Geist", data: regular, weight: 400, style: "normal" },
        { name: "Geist", data: semibold, weight: 600, style: "normal" },
      ],
    }
  );
}
