import { cross, dot, n1, type P2, type V3 } from "./vec";

export interface Camera {
  azimuth: number;
  elevation: number;
  scale: number;
  origin: P2;
}

export interface Axes {
  right: V3;
  up: V3;
  toward: V3;
}

const rad = (d: number) => (d * Math.PI) / 180;

export function axesOf(azimuth: number, elevation: number): Axes {
  const a = rad(azimuth);
  const e = rad(elevation);
  const toward: V3 = [
    Math.cos(e) * Math.cos(a),
    Math.cos(e) * Math.sin(a),
    Math.sin(e),
  ];
  const right: V3 = [-Math.sin(a), Math.cos(a), 0];
  return { right, up: cross(toward, right), toward };
}

export function screenOf(
  cam: Camera,
  p: V3,
  ax: Axes = axesOf(cam.azimuth, cam.elevation),
): P2 {
  return [
    cam.origin[0] + cam.scale * dot(p, ax.right),
    cam.origin[1] - cam.scale * dot(p, ax.up),
  ];
}

export function nearness(
  cam: Camera,
  p: V3,
  ax: Axes = axesOf(cam.azimuth, cam.elevation),
): number {
  return dot(p, ax.toward);
}

export function stepOf(
  cam: Camera,
  v: V3,
  ax: Axes = axesOf(cam.azimuth, cam.elevation),
): P2 {
  return [cam.scale * dot(v, ax.right), -cam.scale * dot(v, ax.up)];
}

/**
 * Computes an SVG transform="matrix(a b c d e f)" mapping 2D plane coordinates (lx, ly)
 * directly onto an inclined 3D plane at depth offset `t` along its normal.
 */
export function planeScreenMatrix(
  cam: Camera,
  pl: { origin: V3; u: V3; v: V3; n: V3 },
  t = 0,
  ax: Axes = axesOf(cam.azimuth, cam.elevation),
): string {
  const originPoint: V3 = [
    pl.origin[0] + pl.n[0] * t,
    pl.origin[1] + pl.n[1] * t,
    pl.origin[2] + pl.n[2] * t,
  ];
  const [e, f] = screenOf(cam, originPoint, ax);
  const [a, b] = stepOf(cam, pl.u, ax);
  const [c, d] = stepOf(cam, pl.v, ax);
  return `matrix(${n1(a)} ${n1(b)} ${n1(c)} ${n1(d)} ${n1(e)} ${n1(f)})`;
}

export interface FitBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function fitCamera(
  points: readonly V3[],
  box: FitBox,
  azimuth: number,
  elevation: number,
): Camera {
  const ax = axesOf(azimuth, elevation);
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  for (const p of points) {
    const x = dot(p, ax.right);
    const y = -dot(p, ax.up);
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  const scale = Math.min(
    box.w / Math.max(1e-9, x1 - x0),
    box.h / Math.max(1e-9, y1 - y0),
  );
  return {
    azimuth,
    elevation,
    scale,
    origin: [
      box.x + box.w / 2 - (scale * (x0 + x1)) / 2,
      box.y + box.h / 2 - (scale * (y0 + y1)) / 2,
    ],
  };
}
