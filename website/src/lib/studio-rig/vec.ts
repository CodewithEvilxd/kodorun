export type V3 = readonly [number, number, number];
export type P2 = readonly [number, number];

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const length = (a: V3): number => Math.hypot(a[0], a[1], a[2]);
export const unit = (a: V3): V3 => scale(a, 1 / (length(a) || 1));
export const along = (a: V3, b: V3, k: number): V3 => [
  a[0] + b[0] * k,
  a[1] + b[1] * k,
  a[2] + b[2] * k,
];

export const clamp = (v: number, lo: number, hi: number): number =>
  v < lo ? lo : v > hi ? hi : v;

export function area2(loop: readonly P2[]): number {
  let s = 0;
  for (let i = 0; i < loop.length; i++) {
    const a = loop[i]!;
    const b = loop[(i + 1) % loop.length]!;
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s;
}

export const n1 = (v: number): string => {
  const t = (Math.round(v * 10) / 10).toFixed(1);
  return t.endsWith(".0") ? t.slice(0, -2) : t === "-0" ? "0" : t;
};

export function convexOutline(points: readonly P2[]): P2[] {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const turn = (o: P2, a: P2, b: P2) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: P2[] = [];
  const upper: P2[] = [];
  for (const q of p) {
    while (lower.length > 1 && turn(lower[lower.length - 2]!, lower[lower.length - 1]!, q) <= 0) {
      lower.pop();
    }
    lower.push(q);
  }
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i]!;
    while (upper.length > 1 && turn(upper[upper.length - 2]!, upper[upper.length - 1]!, q) <= 0) {
      upper.pop();
    }
    upper.push(q);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

export function pathThrough(points: readonly P2[], closed = true): string {
  if (!points.length) return "";
  let d = `M${n1(points[0]![0])} ${n1(points[0]![1])}`;
  for (let i = 1; i < points.length; i++) {
    d += `L${n1(points[i]![0])} ${n1(points[i]![1])}`;
  }
  return closed ? `${d}Z` : d;
}

export function samplePolyline(
  points: readonly V3[],
  u: number,
): { point: V3; tangent: V3 } {
  if (points.length === 0) return { point: [0, 0, 0], tangent: [1, 0, 0] };
  if (points.length === 1) return { point: points[0]!, tangent: [1, 0, 0] };

  const segLengths: number[] = [];
  let total = 0;
  for (let i = 0; i < points.length - 1; i++) {
    const len = length(sub(points[i + 1]!, points[i]!));
    segLengths.push(len);
    total += len;
  }
  if (total <= 1e-6) return { point: points[0]!, tangent: [1, 0, 0] };

  const target = clamp(u, 0, 1) * total;
  let acc = 0;
  for (let i = 0; i < segLengths.length; i++) {
    const seg = segLengths[i]!;
    if (acc + seg >= target || i === segLengths.length - 1) {
      const local = seg > 1e-6 ? clamp((target - acc) / seg, 0, 1) : 0;
      const a = points[i]!;
      const b = points[i + 1]!;
      const dir = sub(b, a);
      return {
        point: along(a, dir, local),
        tangent: unit(dir),
      };
    }
    acc += seg;
  }
  return { point: points[points.length - 1]!, tangent: [1, 0, 0] };
}
