export type Axis = { key: string; label: string }
export type Evaluation = { name: string; scores: number[] }

export const AXES: Axis[] = [
  { key: "communication", label: "Communication" },
  { key: "collaboration", label: "Collaboration" },
  { key: "quality", label: "Quality of Work" },
  { key: "productivity", label: "Productivity" },
  { key: "initiative", label: "Initiative and Problem Solving" },
  { key: "adaptability", label: "Adaptability" },
]

export const MAX_SCORE = 5

// Colorblind-safe categorical palette (Okabe-Ito), one color per employee.
export const COLORS = [
  "#0072B2",
  "#D55E00",
  "#009E73",
  "#CC79A7",
  "#E69F00",
  "#56B4E9",
  "#F0E442",
  "#999999",
]

/** Returns the point at `value` on axis `i` of `n`, with axis 0 pointing straight up. */
export function point(i: number, n: number, value: number, radius: number, cx: number, cy: number) {
  const angle = (2 * Math.PI * i) / n - Math.PI / 2
  const r = (Math.min(Math.max(value, 0), MAX_SCORE) / MAX_SCORE) * radius
  return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) }
}

export function polygon(scores: number[], radius: number, cx: number, cy: number): string {
  return scores
    .map((v, i) => point(i, scores.length, v, radius, cx, cy))
    .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(" ")
}
