import { axesOf, nearness, screenOf, type Axes, type Camera } from "./camera";
import type { FaceSort, Mesh } from "./shapes";
import {
  add,
  area2,
  clamp,
  convexOutline,
  dot,
  n1,
  pathThrough,
  scale,
  unit,
  type P2,
  type V3,
} from "./vec";

export type Finish = "metal" | "satin" | "glass" | "matte";

export interface Look {
  material: string;
  finish?: Finish;
  shine?: boolean;
  crease?: number;
  className?: string;
  sort?: FaceSort;
}

export function keyLight(ax: Axes): V3 {
  return unit(add(add(scale(ax.up, 0.72), scale(ax.right, -0.45)), scale(ax.toward, 0.55)));
}

export function rimLight(ax: Axes): V3 {
  return unit(add(add(scale(ax.right, 0.78), scale(ax.up, -0.25)), scale(ax.toward, -0.35)));
}

export function studioShade(
  normal: V3,
  light: V3,
  rim: V3,
  toward: V3,
  finish: Finish = "satin",
): number {
  const n = unit(normal);
  const key = Math.max(0, dot(n, light));
  const bounce = Math.max(0, dot(n, rim)) * (1 - key);
  const half = unit(add(light, toward));
  const nh = Math.max(0, dot(n, half));
  let ambient: number;
  let diffuse: number;
  let rimGain: number;
  let specGain: number;
  let specExp: number;
  switch (finish) {
    case "metal":
      ambient = 0.16;
      diffuse = 0.84;
      rimGain = 0.06;
      specGain = 0.22;
      specExp = 20;
      break;
    case "glass":
      ambient = 0.18;
      diffuse = 0.78;
      rimGain = 0.08;
      specGain = 0.28;
      specExp = 24;
      break;
    case "matte":
      ambient = 0.16;
      diffuse = 0.84;
      rimGain = 0.02;
      specGain = 0;
      specExp = 1;
      break;
    default:
      ambient = 0.17;
      diffuse = 0.83;
      rimGain = 0.03;
      specGain = 0.04;
      specExp = 22;
      break;
  }
  const spec = specGain > 0 ? specGain * Math.pow(nh, specExp) : 0;
  return clamp(ambient + diffuse * key + rimGain * bounce + spec, 0.12, 1);
}

const resolveFinish = (look: Look): Finish =>
  look.finish ?? (look.shine ? "metal" : look.material === "glass" ? "glass" : "satin");

const fillStyle = (s: number) =>
  `fill:color-mix(in oklab,var(--rig-lit) ${Math.round(s * 100)}%,var(--rig-dark))`;

export function paintGroups(
  mesh: Mesh,
  cam: Camera,
  sort: FaceSort = mesh.sort ?? "bucket",
  finish: Finish = "satin",
): { groups: number[][]; tier: number[]; shade: number[]; seen: boolean[] } {
  const ax = axesOf(cam.azimuth, cam.elevation);
  const light = keyLight(ax);
  const rim = rimLight(ax);
  const z = mesh.verts.map((v) => nearness(cam, v, ax));
  const seen = mesh.faces.map((f) => dot(f.normal, ax.toward) > 1e-6);
  const shade = mesh.faces.map(
    (f) => Math.round(studioShade(f.normal, light, rim, ax.toward, finish) * 32) / 32,
  );
  const seenCaps = mesh.faces.filter((f, i) => seen[i] && f.role === "cap");
  const tier = mesh.faces.map((f) =>
    f.role === "cap"
      ? 2
      : f.bevel && seenCaps.some((c) => dot(c.normal, f.normal) > 0)
        ? 1
        : 0,
  );
  const depth = (i: number) => {
    const l = mesh.faces[i]!.loops[0]!;
    return l.reduce((s, k) => s + z[k]!, 0) / l.length + (mesh.faces[i]!.role === "cap" ? 1e3 : 0);
  };
  const order = mesh.faces.map((_, i) => i).filter((i) => seen[i]);
  order.sort((a, b) => depth(a) - depth(b));
  const single = (i: number) => mesh.faces[i]!.loops.length === 1;
  const groups: number[][] = [];
  if (sort === "face") {
    order.sort((a, b) => tier[a]! - tier[b]! || depth(a) - depth(b));
    for (const i of order) {
      const g = groups[groups.length - 1];
      const j = g?.[g.length - 1];
      if (
        g &&
        j !== undefined &&
        single(i) &&
        single(j) &&
        tier[i] === tier[j] &&
        shade[i] === shade[j] &&
        mesh.faces[i]!.role === mesh.faces[j]!.role &&
        mesh.faces[i]!.role !== "end"
      ) {
        g.push(i);
      } else {
        groups.push([i]);
      }
    }
    return { groups, tier, shade, seen };
  }

  const tail: number[][] = [];
  for (const t of [0, 1]) {
    const buckets = new Map<number, { faces: number[]; depth: number }>();
    for (const i of order) {
      const f = mesh.faces[i]!;
      if (f.role === "cap" || f.role === "end" || !single(i)) {
        if (t === 0) tail.push([i]);
        continue;
      }
      if (tier[i] !== t) continue;
      const bk = buckets.get(shade[i]!) ?? { faces: [], depth: 0 };
      bk.faces.push(i);
      bk.depth += depth(i);
      buckets.set(shade[i]!, bk);
    }
    for (const [, bk] of [...buckets].sort(
      (x, y) => x[1].depth / x[1].faces.length - y[1].depth / y[1].faces.length,
    )) {
      groups.push(bk.faces);
    }
  }
  groups.push(...tail);
  return { groups, tier, shade, seen };
}

export function drawMesh(mesh: Mesh, cam: Camera, look: Look): string {
  const finish = resolveFinish(look);
  const ax = axesOf(cam.azimuth, cam.elevation);
  const light = keyLight(ax);
  const rim = rimLight(ax);
  const half = unit(add(light, ax.toward));
  const rimHalf = unit(add(rim, ax.toward));
  const pts = mesh.verts.map((v) => screenOf(cam, v, ax));
  const sort = look.sort ?? mesh.sort ?? "bucket";
  const { groups, tier, shade, seen } = paintGroups(mesh, cam, sort, finish);

  const faceSvg = (g: number[]): string => {
    const f0 = mesh.faces[g[0]!]!;
    const s = shade[g[0]!]!;
    const role =
      f0.role === "cap" || f0.role === "end"
        ? "rig-cap"
        : tier[g[0]!] === 1
          ? "rig-wall rig-bevel"
          : "rig-wall";
    if (g.length === 1 && (f0.role === "cap" || f0.role === "end" || f0.loops.length > 1)) {
      const d = f0.loops.map((l) => pathThrough(l.map((k) => pts[k]!))).join("");
      return `<path class="rig-face ${role}" fill-rule="evenodd" style="${fillStyle(s)}" d="${d}"/>`;
    }
    let d = "";
    for (const i of g) {
      const l = mesh.faces[i]!.loops[0]!.map((k) => pts[k]!);
      d += pathThrough(area2(l) < 0 ? [...l].reverse() : l);
    }
    return `<path class="rig-face ${role}" style="${fillStyle(s)}" d="${d}"/>`;
  };

  const cosCrease = Math.cos(((look.crease ?? 28) * Math.PI) / 180);
  const edges = new Map<string, number[]>();
  mesh.faces.forEach((f, i) => {
    for (const l of f.loops) {
      for (let k = 0; k < l.length; k++) {
        const a = l[k]!;
        const b = l[(k + 1) % l.length]!;
        const key = a < b ? `${a}|${b}` : `${b}|${a}`;
        const list = edges.get(key);
        if (list) list.push(i);
        else edges.set(key, [i]);
      }
    }
  });
  const groupOf = new Map<number, number>();
  groups.forEach((g, k) => g.forEach((i) => groupOf.set(i, k)));
  const perGroup = sort === "face";
  const glossy = finish === "metal" || finish === "glass" || Boolean(look.shine);
  const lines = Array.from({ length: perGroup ? groups.length : 1 }, () => ({
    sil: "",
    crease: "",
    shine: "",
    rim: "",
  }));

  for (const [key, fs] of edges) {
    const nSeen = fs.filter((i) => seen[i]).length;
    if (!nSeen) continue;
    const idx = perGroup
      ? Math.max(...fs.filter((i) => seen[i]).map((i) => groupOf.get(i)!))
      : 0;
    const at = lines[idx]!;
    const [a, b] = key.split("|").map(Number) as [number, number];
    const seg = `M${n1(pts[a]![0])} ${n1(pts[a]![1])}L${n1(pts[b]![0])} ${n1(pts[b]![1])}`;
    const isSil = nSeen < fs.length || fs.length === 1;
    const isCrease =
      !isSil &&
      fs.length === 2 &&
      dot(mesh.faces[fs[0]!]!.normal, mesh.faces[fs[1]!]!.normal) < cosCrease;
    if (isSil) at.sil += seg;
    else if (isCrease) at.crease += seg;

    if (glossy) {
      const catchesKey = fs.some(
        (i) =>
          seen[i] &&
          mesh.faces[i]!.role !== "cap" &&
          mesh.faces[i]!.role !== "end" &&
          dot(mesh.faces[i]!.normal, half) > 0.92,
      );
      if (catchesKey) {
        at.shine += seg;
      } else if (
        (isSil || isCrease) &&
        fs.some(
          (i) =>
            seen[i] &&
            mesh.faces[i]!.role !== "cap" &&
            mesh.faces[i]!.role !== "end" &&
            dot(mesh.faces[i]!.normal, rimHalf) > 0.85 &&
            dot(mesh.faces[i]!.normal, ax.toward) < 0.72,
        )
      ) {
        at.rim += seg;
      }
    }
  }

  const lineSvg = (l: { sil: string; crease: string; shine: string; rim: string }) =>
    `${l.crease ? `<path class="rig-crease" d="${l.crease}"/>` : ""}`
    + `${l.rim ? `<path class="rig-rim-shine" d="${l.rim}"/>` : ""}`
    + `${l.shine ? `<path class="rig-shine" d="${l.shine}"/>` : ""}`
    + `${l.sil ? `<path class="rig-sil" d="${l.sil}"/>` : ""}`;

  let body = "";
  if (perGroup) {
    groups.forEach((g, k) => {
      body += faceSvg(g) + lineSvg(lines[k]!);
    });
  } else {
    body = groups.map(faceSvg).join("") + lineSvg(lines[0]!);
  }
  const cls = `rig-solid rig-m-${look.material}${look.className ? ` ${look.className}` : ""}`;
  return `<g class="${cls}">${body}</g>`;
}

export function shadowVector(cam: Camera, drop = 1.6): V3 {
  const ax = axesOf(cam.azimuth, cam.elevation);
  const k = keyLight(ax);
  return scale([-k[0], -k[1], 0], drop);
}

export function contactShadow(mesh: Mesh, cam: Camera, offset: V3): string {
  const ax = axesOf(cam.azimuth, cam.elevation);
  const pts: P2[] = mesh.verts.map((v) => screenOf(cam, add(v, offset), ax));
  return `<path class="rig-contact" d="${pathThrough(convexOutline(pts))}"/>`;
}

export function linesOn(
  cam: Camera,
  segments: readonly (readonly [V3, V3])[],
  className = "rig-crease",
): string {
  const ax = axesOf(cam.azimuth, cam.elevation);
  const d = segments
    .map(([a, b]) => pathThrough([screenOf(cam, a, ax), screenOf(cam, b, ax)], false))
    .join("");
  return d ? `<path class="${className}" d="${d}"/>` : "";
}
