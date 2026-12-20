// One colour per service layer, in pillar order. Used by the map, the
// hero drawing, the services index, project covers and share images, so
// a layer is the same colour wherever it appears.
export const TONES = [
  { name: "green", bg: "#0b4d2c", edge: "#062e1a", fg: "#ffffff", soft: "#e3efe7" },
  { name: "lime", bg: "#c8f27a", edge: "#97c34a", fg: "#18181b", soft: "#f1fbdf" },
  { name: "sun", bg: "#ffd166", edge: "#d9a636", fg: "#18181b", soft: "#fff5d9" },
] as const;

export type Tone = (typeof TONES)[number];

export const tone = (index: number): Tone => TONES[index % TONES.length];
