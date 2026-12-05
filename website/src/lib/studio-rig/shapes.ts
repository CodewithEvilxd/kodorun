import { add, along, area2, cross, dot, scale, sub, unit, type P2, type V3 } from "./vec";

export type Role = "cap" | "wall" | "band" | "end";

export interface Face {
  loops: number[][];
  normal: V3;
  role: Role;
  bevel?: "high" | "low";
}

export type FaceSort = "bucket" | "face";

export interface Mesh {
  verts: V3[];
  faces: Face[];
  sort?: FaceSort;
}

export interface Plane {
  origin: V3;
  u: V3;
  v: V3;
  n: V3;
}

export function planeOf(origin: V3, normal: V3, uHint: V3): Plane {
  const n = unit(normal);
  const u = unit(sub(uHint, scale(n, dot(uHint, n))));
  return { origin, u, v: cross(n, u), n };
}

export const pointOn = (pl: Plane, a: number, b: number, t = 0): V3 =>
  along(along(along(pl.origin, pl.u, a), pl.v, b), pl.n, t);

export interface Outline {
  outer: readonly P2[];
  holes?: readonly (readonly P2[])[];
}

export function plate(pl: Plane, outline: Outline, t0: number, t1: number): Mesh {
  const ccw = (loop: readonly P2[], want: boolean) =>
    area2(loop) > 0 === want ? [...loop] : [...loop].reverse();
  const loops = [
    ccw(outline.outer, true),
    ...(outline.holes ?? []).map((h) => ccw(h, false)),
  ];
  const verts: V3[] = [];
  const low: number[][] = [];
  const high: number[][] = [];
  for (const loop of loops) {
    low.push(loop.map(([a, b]) => verts.push(pointOn(pl, a, b, t0)) - 1));
    high.push(loop.map(([a, b]) => verts.push(pointOn(pl, a, b, t1)) - 1));
  }
  const faces: Face[] = [
    { loops: high.map((l) => [...l]), normal: pl.n, role: "cap" },
    { loops: low.map((l) => [...l].reverse()), normal: scale(pl.n, -1), role: "cap" },
  ];
  loops.forEach((loop, k) => {
    for (let i = 0; i < loop.length; i++) {
      const j = (i + 1) % loop.length;
      const da = loop[j]![0] - loop[i]![0];
      const db = loop[j]![1] - loop[i]![1];
      const normal = unit(add(scale(pl.u, db), scale(pl.v, -da)));
      faces.push({
        loops: [[low[k]![i]!, low[k]![j]!, high[k]![j]!, high[k]![i]!]],
        normal,
        role: "wall",
      });
    }
  });
  return { verts, faces };
}

export function turned(
  origin: V3,
  axis: V3,
  profile: readonly P2[],
  segments = 32,
  uHint: V3 = [0, 0, 1],
): Mesh {
  const a = unit(axis);
  const helper: V3 = Math.abs(dot(unit(uHint), a)) > 0.95 ? [1, 0, 0] : uHint;
  const pl = planeOf(origin, a, helper);
  const verts: V3[] = [];
  const rings = profile.map(([s, r]) =>
    Array.from({ length: segments }, (_, i) => {
      const t = (2 * Math.PI * i) / segments;
      return (
        verts.push(
          along(
            along(along(origin, a, s), pl.u, r * Math.cos(t)),
            pl.v,
            r * Math.sin(t),
          ),
        ) - 1
      );
    }),
  );
  const faces: Face[] = [];
  for (let k = 0; k + 1 < profile.length; k++) {
    const [s0, r0] = profile[k]!;
    const [s1, r1] = profile[k + 1]!;
    const ds = s1 - s0;
    const dr = r1 - r0;
    for (let i = 0; i < segments; i++) {
      const j = (i + 1) % segments;
      const t = (2 * Math.PI * (i + 0.5)) / segments;
      const radial = add(scale(pl.u, Math.cos(t)), scale(pl.v, Math.sin(t)));
      const normal = unit(add(scale(radial, ds), scale(a, -dr)));
      faces.push({
        loops: [[rings[k]![i]!, rings[k]![j]!, rings[k + 1]![j]!, rings[k + 1]![i]!]],
        normal,
        role: "band",
      });
    }
  }
  if (profile[0]![1] > 1e-9) {
    faces.push({
      loops: [[...rings[0]!].reverse()],
      normal: scale(a, -1),
      role: "end",
    });
  }
  if (profile[profile.length - 1]![1] > 1e-9) {
    faces.push({
      loops: [[...rings[rings.length - 1]!]],
      normal: a,
      role: "end",
    });
  }
  return { verts, faces };
}

export const rod = (a: V3, b: V3, r: number, segments = 16): Mesh => {
  const d = sub(b, a);
  const L = Math.hypot(d[0], d[1], d[2]);
  return turned(a, d, [[0, r], [L, r]], segments);
};

export const circlePoints = (
  r: number,
  n = 36,
  cx = 0,
  cy = 0,
  phase = 0,
): P2[] =>
  Array.from({ length: n }, (_, i) => [
    cx + r * Math.cos(phase + (2 * Math.PI * i) / n),
    cy + r * Math.sin(phase + (2 * Math.PI * i) / n),
  ]);

export const regularPolygon = (
  sides: number,
  r: number,
  cx = 0,
  cy = 0,
  phase = 0,
): P2[] =>
  Array.from({ length: sides }, (_, i) => {
    const a = phase + (2 * Math.PI * i) / sides;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as P2;
  });

export function roundedRect(
  w: number,
  h: number,
  r: number,
  cx = 0,
  cy = 0,
  cornerSegs = 5,
): P2[] {
  const cr = Math.max(0, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4));
  const hw = w / 2 - cr;
  const hh = h / 2 - cr;
  if (cr <= 1e-6) {
    return [
      [cx - w / 2, cy - h / 2],
      [cx + w / 2, cy - h / 2],
      [cx + w / 2, cy + h / 2],
      [cx - w / 2, cy + h / 2],
    ];
  }
  const corners: readonly [number, number, number, number][] = [
    [cx + hw, cy + hh, 0, Math.PI / 2],
    [cx - hw, cy + hh, Math.PI / 2, Math.PI],
    [cx - hw, cy - hh, Math.PI, 1.5 * Math.PI],
    [cx + hw, cy - hh, 1.5 * Math.PI, 2 * Math.PI],
  ];
  const out: P2[] = [];
  for (const [ox, oy, a0, a1] of corners) {
    for (let i = 0; i <= cornerSegs; i++) {
      const a = a0 + ((a1 - a0) * i) / cornerSegs;
      out.push([ox + cr * Math.cos(a), oy + cr * Math.sin(a)]);
    }
  }
  return out;
}

export function gearOutline(
  teeth: number,
  R: number,
  rot = 0,
): P2[] {
  const mod = (2 * R) / teeth;
  const addH = mod * 0.85;
  const dedH = mod * 1.1;
  const rTip = R + addH;
  const rRoot = Math.max(0.5, R - dedH);
  const step = (2 * Math.PI) / teeth;
  const out: P2[] = [];
  for (let j = 0; j < teeth; j++) {
    const a = rot + j * step;
    for (const [f, r] of [
      [-0.44, rRoot],
      [-0.27, rRoot],
      [-0.19, R],
      [-0.11, rTip],
      [0.11, rTip],
      [0.19, R],
      [0.27, rRoot],
      [0.44, rRoot],
    ] as const) {
      out.push([r * Math.cos(a + f * step), r * Math.sin(a + f * step)]);
    }
  }
  return out;
}

function insetLoop(loop: readonly P2[], d: number): P2[] {
  const n = loop.length;
  const out: P2[] = [];
  for (let i = 0; i < n; i++) {
    const prev = loop[(i - 1 + n) % n]!;
    const cur = loop[i]!;
    const next = loop[(i + 1) % n]!;
    const e0x = cur[0] - prev[0];
    const e0y = cur[1] - prev[1];
    const l0 = Math.hypot(e0x, e0y) || 1;
    const e1x = next[0] - cur[0];
    const e1y = next[1] - cur[1];
    const l1 = Math.hypot(e1x, e1y) || 1;
    const n0x = -e0y / l0;
    const n0y = e0x / l0;
    const n1x = -e1y / l1;
    const n1y = e1x / l1;
    const bx = n0x + n1x;
    const by = n0y + n1y;
    const bl = Math.hypot(bx, by);
    if (bl < 1e-6) {
      out.push([cur[0] + n0x * d, cur[1] + n0y * d]);
    } else {
      const ux = bx / bl;
      const uy = by / bl;
      const cosHalf = Math.max(0.35, ux * n0x + uy * n0y);
      const step = Math.min(d / cosHalf, d * 2.2);
      out.push([cur[0] + ux * step, cur[1] + uy * step]);
    }
  }
  return out;
}

export function isConvex(loop: readonly P2[]): boolean {
  const n = loop.length;
  let span = 0;
  for (const p of loop) span = Math.max(span, Math.abs(p[0]), Math.abs(p[1]));
  const tol = 1e-9 * Math.max(1, span * span);
  let sign = 0;
  for (let i = 0; i < n; i++) {
    const a = loop[i]!;
    const b = loop[(i + 1) % n]!;
    const c = loop[(i + 2) % n]!;
    const t = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    if (Math.abs(t) <= tol) continue;
    if (sign === 0) sign = Math.sign(t);
    else if (Math.sign(t) !== sign) return false;
  }
  return true;
}

export function chamferPlate(
  pl: Plane,
  outer: readonly P2[],
  t0: number,
  t1: number,
  bevel: number,
): Mesh {
  const loop = area2(outer) > 0 ? [...outer] : [...outer].reverse();
  const h = t1 - t0;
  const b = Math.max(0, Math.min(bevel, h * 0.42));
  if (b <= 1e-5) return plate(pl, { outer: loop }, t0, t1);
  const inner = insetLoop(loop, b);
  const n = loop.length;
  const verts: V3[] = [];
  const pushRing = (pts: readonly P2[], t: number) =>
    pts.map(([x, y]) => verts.push(pointOn(pl, x, y, t)) - 1);
  const r0 = pushRing(inner, t0);
  const r1 = pushRing(loop, t0 + b);
  const r2 = pushRing(loop, t1 - b);
  const r3 = pushRing(inner, t1);

  const faces: Face[] = [
    { loops: [[...r3]], normal: pl.n, role: "cap" },
    { loops: [[...r0].reverse()], normal: scale(pl.n, -1), role: "cap" },
  ];
  const quadNormal = (a: number, bIdx: number, c: number): V3 => {
    const pa = verts[a]!;
    const pb = verts[bIdx]!;
    const pc = verts[c]!;
    return unit(cross(sub(pb, pa), sub(pc, pa)));
  };
  const connect = (lo: number[], hi: number[], role: Role) => {
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const q = [lo[i]!, lo[j]!, hi[j]!, hi[i]!];
      faces.push({ loops: [q], normal: quadNormal(q[0]!, q[1]!, q[2]!), role });
    }
  };
  let at = faces.length;
  connect(r0, r1, "wall");
  for (const f of faces.slice(at)) f.bevel = "low";
  connect(r1, r2, "wall");
  at = faces.length;
  connect(r2, r3, "wall");
  for (const f of faces.slice(at)) f.bevel = "high";
  return isConvex(loop) ? { verts, faces } : { verts, faces, sort: "face" };
}
