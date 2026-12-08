"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

interface PocketStormCanvasProps {
  isDark: boolean;
}

const VERT_SHADER = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

/**
 * Severe Tornadic Supercell Fragment Shader incorporating:
 * 1. Dual-layer Beer-Lambert + Henyey-Greenstein atmospheric storm light scattering
 * 2. Corkscrew "Barber-Pole" mesocyclone & inflow "Beaver-Tail" cloud shear
 * 3. Severe hail-vault bruised turquoise/emerald atmospheric tint in the updraft core
 * 4. Multi-point internal lightning subsurface scattering (u_flashA/B/C) strictly masked away from Hero text
 * 5. Ground-level churning tornado debris cloud mist + torrential far rain shafts
 */
const FRAG_SHADER = `
precision highp float;

uniform sampler2D u_tex_day;
uniform sampler2D u_tex_night;
uniform vec2 u_res;
uniform vec2 u_img_size;
uniform float u_time;
uniform float u_night;
uniform vec2 u_cursor;
uniform vec3 u_flashA; // xy = norm coords, z = instantaneous stroke power
uniform vec3 u_flashB;
uniform vec3 u_flashC;

const mat2 ROT = mat2(0.80, 0.60, -0.60, 0.80);

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(41.31, 289.17))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = ROT * p * 2.04 + vec2(11.3, 5.7);
    a *= 0.5;
  }
  return v;
}

float beerLambert(float opticalDepth, float absorption) {
  return exp(-opticalDepth * absorption);
}

float henyeyGreenstein(float cosTheta, float g) {
  float g2 = g * g;
  return (1.0 - g2) / (12.56637 * pow(max(0.05, 1.0 + g2 - 2.0 * g * cosTheta), 1.5));
}

vec2 coverUv(vec2 s) {
  float a = u_res.x / max(1.0, u_res.y);
  float A = u_img_size.x / max(1.0, u_img_size.y);
  vec2 ratio = vec2(min(a / A, 1.0), min(A / a, 1.0));
  vec2 anchor = vec2(0.56, 0.50);
  return (s - anchor) * ratio / 1.07 + anchor;
}

vec3 sampleStormTex(vec2 uv) {
  vec2 safeUv = clamp(uv, vec2(0.003), vec2(0.997));
  return mix(texture2D(u_tex_day, safeUv).rgb, texture2D(u_tex_night, safeUv).rgb, u_night);
}

// Compute 3D relief density field combining painted supercell clouds + churning turbulence
float stormRelief(vec3 col) {
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  return mix(1.0 - smoothstep(0.15, 0.85, lum), smoothstep(0.05, 0.72, lum), u_night);
}

vec3 evalLightningScatter(vec2 s, float aspect, vec3 node, float density, vec2 normalXY, vec3 tint) {
  if (node.z <= 0.005) return vec3(0.0);
  vec2 d = vec2((s.x - node.x) * aspect, s.y - node.y);
  float dist = length(d);
  vec2 dir = dist > 0.001 ? d / dist : vec2(0.0, 1.0);

  // Dual-lobe Henyey-Greenstein forward cloud scatter + Beer-Lambert extinction across cloud depth
  float hg = mix(henyeyGreenstein(dot(-dir, normalize(normalXY + vec2(0.001, 0.1))), 0.58), 1.0, 0.35);
  float atten = exp(-dist * dist * 5.2) * beerLambert(1.0 - density, 1.85);

  // Multi-scattering internal powder glow inside anvil folds
  float multiScatter = (1.0 - exp(-density * 2.2)) * exp(-dist * 2.6);
  return tint * node.z * (atten * hg * 1.45 + multiScatter * 0.42);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res.xy;
  vec2 s = vec2(uv.x, 1.0 - uv.y); // y-down UV
  float aspect = u_res.x / max(1.0, u_res.y);

  // Eye of mesocyclone / tornado vortex (~x: 0.70, y: 0.52)
  vec2 eye = vec2(0.70, 0.52) + (u_cursor - 0.5) * vec2(0.03, 0.018);
  vec2 delta = vec2((s.x - eye.x) * aspect, s.y - eye.y);
  float r = length(delta);

  // 1. Aerodynamic Tornado Twist & Barber-Pole Striation Field
  vec2 tangent = r > 0.001 ? vec2(-delta.y, delta.x) / r : vec2(0.0);
  vec2 inward = r > 0.001 ? -delta / r : vec2(0.0);
  float vortexEnvelope = exp(-r * r * 5.4);
  float funnelMask = exp(-pow(abs(s.x - eye.x) * aspect * 3.8, 2.0)) * smoothstep(0.16, 0.92, s.y);

  float barbTwist = fbm(vec2(s.y * 8.5 - u_time * 0.45, atan(delta.y, delta.x) * 2.2 + s.y * 5.0 - u_time * 0.85));
  float gustNoise = fbm(s * vec2(4.2, 6.2) + vec2(u_time * 0.065, -u_time * 0.025));

  // Cursor wind pressure ripple
  vec2 cDelta = vec2((s.x - u_cursor.x) * aspect, s.y - u_cursor.y);
  float cField = exp(-dot(cDelta, cDelta) * 14.0);

  vec2 fluidWarp =
    tangent * (0.011 * barbTwist + 0.006 * sin(r * 14.0 - u_time * 2.4)) * vortexEnvelope +
    inward * (0.007 * smoothstep(0.2, 0.85, s.y)) * vortexEnvelope +
    vec2(gustNoise - 0.48, (barbTwist - 0.5) * 0.6) * 0.015 * (0.35 + 0.65 * vortexEnvelope) -
    normalize(cDelta + vec2(0.0001)) * cField * 0.009;

  // 2. Sample dual-depth storm cloud planes
  vec2 farUv = coverUv(s + fluidWarp * 0.35);
  vec2 nearUv = coverUv(s + fluidWarp * 1.15);
  vec3 farCol = sampleStormTex(farUv);
  vec3 nearCol = sampleStormTex(nearUv);
  vec3 col = mix(farCol, nearCol, 0.68);

  // 3. Finite-difference normal map on storm cloud billows for subsurface scattering
  vec2 eps = vec2(0.004, 0.004 * aspect);
  float dR = stormRelief(sampleStormTex(nearUv + vec2(eps.x, 0.0)));
  float dL = stormRelief(sampleStormTex(nearUv - vec2(eps.x, 0.0)));
  float dD = stormRelief(sampleStormTex(nearUv + vec2(0.0, eps.y)));
  float dU = stormRelief(sampleStormTex(nearUv - vec2(0.0, eps.y)));
  vec2 normalXY = vec2(dL - dR, dU - dD) * 4.2;
  float density = stormRelief(col);

  // 4. Real Supercell "Green Sky" Hail-Core Filter inside Mesocyclone Belly
  vec3 hailTint = mix(vec3(0.05, 0.34, 0.30), vec3(0.04, 0.24, 0.22), u_night);
  float hailMask = vortexEnvelope * smoothstep(0.28, 0.72, density) * smoothstep(0.18, 0.65, s.y);
  col = mix(col, col + hailTint * 0.55, hailMask * (0.28 + 0.25 * barbTwist));

  // 5. Rolling Low-Level Inflow Scud ("Beaver's Tail") & Rain Curtains
  float inflowTail = fbm(vec2(s.x * 5.2 - u_time * 0.22, s.y * 12.0 + sin(s.x * 5.0) * 1.4));
  float lowScudBand = smoothstep(0.55, 0.94, s.y) * smoothstep(0.45, 0.88, inflowTail);
  vec3 scudColor = mix(vec3(0.28, 0.35, 0.45), vec3(0.025, 0.04, 0.08), u_night);
  col = mix(col, scudColor, lowScudBand * (0.35 + 0.35 * smoothstep(0.25, 0.9, s.x)));

  // Far sheet precipitation shafts falling steeply across right storm flank
  float rainShaftNoise = fbm(vec2(s.x * 16.0 + s.y * 3.8 - u_time * 0.18, s.y * 2.2 - u_time * 0.45));
  float rainShaft = smoothstep(0.52, 0.92, s.x) * smoothstep(0.32, 0.92, s.y) * smoothstep(0.44, 0.78, rainShaftNoise);
  vec3 shaftTone = mix(vec3(0.58, 0.66, 0.78), vec3(0.02, 0.045, 0.095), u_night);
  col = mix(col, shaftTone, rainShaft * 0.42);

  // 6. Ground-Level Chaotic Tornado Debris Vortex Mist around funnel base
  float debrisNoise = fbm(vec2(s.x * 11.0 - sin(u_time * 1.6) * 0.3, s.y * 9.0 + u_time * 0.55));
  float debrisZone = exp(-pow((s.x - eye.x) * aspect * 3.2, 2.0)) * smoothstep(0.68, 0.98, s.y);
  col = mix(col, mix(vec3(0.42, 0.48, 0.56), vec3(0.05, 0.09, 0.15), u_night), debrisZone * debrisNoise * 0.65);

  // 7. Volumetric Beer-Lambert Lightning Cloud In-Scattering (masked strictly away from left H1 text)
  float stormZoneMask = smoothstep(0.28, 0.68, s.x);
  vec3 boltBlue = vec3(0.34, 0.68, 1.0);
  vec3 boltViolet = vec3(0.54, 0.62, 1.0);
  vec3 flashLight =
    evalLightningScatter(s, aspect, u_flashA, density, normalXY, boltBlue) +
    evalLightningScatter(s, aspect, u_flashB, density, normalXY, boltViolet) +
    evalLightningScatter(s, aspect, u_flashC, density, normalXY, vec3(0.45, 0.85, 0.98));

  // Add subtle natural painted core glow + dynamic return-stroke internal scattering
  float baseLum = dot(col, vec3(0.299, 0.587, 0.114));
  float paintedVeinGlow = smoothstep(0.62, 0.96, baseLum) * vortexEnvelope;
  col += (flashLight * mix(0.65, 1.35, u_night) + vec3(0.22, 0.58, 1.0) * paintedVeinGlow * 0.22) * stormZoneMask;

  // 8. Dramatic Atmospheric Barometric Vignette & Bottom Horizon Merge
  float baroVig = smoothstep(0.18, 0.95, r) * 0.24 * u_night;
  col *= (1.0 - baroVig * (1.0 - stormZoneMask * 0.5));

  float bottomFade = smoothstep(0.84, 1.0, s.y);
  vec3 pageGround = mix(vec3(0.961, 0.957, 0.949), vec3(0.043, 0.043, 0.055), u_night);
  col = mix(col, pageGround, bottomFade * 0.94);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

interface BoltSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  alpha: number;
  order: number; // 0..1 depth along main stepped progression
}

interface MultiStrokeBolt {
  segments: BoltSegment[];
  originNorm: [number, number];
  born: number;
  ttl: number;
  isSpider: boolean;
  flashSlot: 0 | 1 | 2;
}

interface GaleRainDrop {
  x: number;
  y: number;
  depth: number; // 0 = far dense mist, 1 = mid gale, 2 = close fast streak
  seed: number;
}

function createSteppedForkedBolt(
  sx: number,
  sy: number,
  ex: number,
  ey: number,
  disp: number,
  isSpider = false,
): BoltSegment[] {
  const segs: BoltSegment[] = [];
  const subdivide = (
    ax: number,
    ay: number,
    bx: number,
    by: number,
    jitter: number,
    width: number,
    alpha: number,
    depth: number,
    o0: number,
    o1: number,
  ) => {
    if (depth <= 0) {
      segs.push({ x1: ax, y1: ay, x2: bx, y2: by, width, alpha, order: o0 });
      return;
    }
    const mx = (ax + bx) * 0.5 + (Math.random() - 0.5) * jitter;
    const my = (ay + by) * 0.5 + (Math.random() - 0.5) * jitter * (isSpider ? 0.55 : 0.34);
    const om = (o0 + o1) * 0.5;
    subdivide(ax, ay, mx, my, jitter * 0.56, width, alpha, depth - 1, o0, om);
    subdivide(mx, my, bx, by, jitter * 0.56, width, alpha, depth - 1, om, o1);

    // Exploratory branched feelers
    if (depth >= 2 && Math.random() < (isSpider ? 0.58 : 0.48)) {
      const ang = (Math.random() > 0.5 ? 1 : -1) * (0.28 + Math.random() * 0.65);
      const bLen = Math.hypot(bx - ax, by - ay) * (0.4 + Math.random() * 0.36);
      const fx = isSpider ? mx + Math.cos(ang) * bLen : mx + Math.sin(ang) * bLen;
      const fy = isSpider ? my + Math.sin(ang) * bLen * 0.65 : my + Math.cos(ang) * bLen * 0.86;
      subdivide(
        mx,
        my,
        fx,
        fy,
        jitter * 0.42,
        Math.max(0.65, width * 0.5),
        alpha * 0.72,
        depth - 2,
        om,
        Math.min(1, om + 0.28),
      );
    }
  };

  subdivide(sx, sy, ex, ey, disp, isSpider ? 1.55 : 2.55, 1, 5, 0, 1);
  return segs;
}

/**
 * Natural double-return-stroke physics envelope:
 * - 0.00..0.065s: Stepped leader probes downward (dim ionized feeler)
 * - 0.065..0.15s: Violent primary Return Stroke surge
 * - 0.15..0.21s: Brief channel dark pause
 * - 0.21..0.33s: Secondary Dart Leader + Restrike flicker
 * - 0.33..ttl: Cooling ionized afterglow decay
 */
function lightningEnvelope(age: number, ttl: number, isSpider: boolean): { leaderGrow: number; power: number } {
  if (isSpider) {
    const grow = Math.min(1, age / 0.14);
    const p = age < 0.14 ? 0.65 * grow : Math.pow(Math.max(0, 1 - (age - 0.14) / Math.max(0.1, ttl - 0.14)), 1.6);
    return { leaderGrow: grow, power: p };
  }
  if (age < 0.065) {
    return { leaderGrow: age / 0.065, power: 0.28 };
  }
  if (age < 0.145) {
    const k = 1 - (age - 0.065) / 0.08;
    return { leaderGrow: 1, power: 0.45 + 0.55 * k };
  }
  if (age < 0.195) {
    return { leaderGrow: 1, power: 0.18 };
  }
  if (age < 0.30) {
    const k = 1 - (age - 0.195) / 0.105;
    return { leaderGrow: 1, power: 0.25 + 0.52 * k };
  }
  const tailT = (age - 0.30) / Math.max(0.1, ttl - 0.30);
  return { leaderGrow: 1, power: 0.22 * Math.pow(Math.max(0, 1 - tailT), 1.8) };
}

export function PocketStormCanvas({ isDark }: PocketStormCanvasProps) {
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({
    isDark,
    cursorX: 0.70,
    cursorY: 0.50,
  });
  useEffect(() => {
    stateRef.current.isDark = isDark;
  }, [isDark]);

  useEffect(() => {
    const glCanvas = glCanvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    if (!glCanvas || !fxCanvas) return;

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const gl = glCanvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: true,
    });
    const ctx2d = fxCanvas.getContext("2d");

    let alive = true;
    let rafId = 0;
    let readyCount = 0;
    let prog: WebGLProgram | null = null;
    let uRes: WebGLUniformLocation | null = null;
    let uImgSize: WebGLUniformLocation | null = null;
    let uTime: WebGLUniformLocation | null = null;
    let uNight: WebGLUniformLocation | null = null;
    let uCursor: WebGLUniformLocation | null = null;
    let uFlashA: WebGLUniformLocation | null = null;
    let uFlashB: WebGLUniformLocation | null = null;
    let uFlashC: WebGLUniformLocation | null = null;
    let imgW = 1408;
    let imgH = 768;

    const createTex = (glCtx: WebGLRenderingContext, unit: number, src: string) => {
      const tex = glCtx.createTexture();
      glCtx.activeTexture(glCtx.TEXTURE0 + unit);
      glCtx.bindTexture(glCtx.TEXTURE_2D, tex);
      glCtx.texParameteri(glCtx.TEXTURE_2D, glCtx.TEXTURE_WRAP_S, glCtx.CLAMP_TO_EDGE);
      glCtx.texParameteri(glCtx.TEXTURE_2D, glCtx.TEXTURE_WRAP_T, glCtx.CLAMP_TO_EDGE);
      glCtx.texParameteri(glCtx.TEXTURE_2D, glCtx.TEXTURE_MIN_FILTER, glCtx.LINEAR);
      glCtx.texParameteri(glCtx.TEXTURE_2D, glCtx.TEXTURE_MAG_FILTER, glCtx.LINEAR);
      glCtx.texImage2D(
        glCtx.TEXTURE_2D,
        0,
        glCtx.RGBA,
        1,
        1,
        0,
        glCtx.RGBA,
        glCtx.UNSIGNED_BYTE,
        new Uint8Array([unit === 0 ? 225 : 8, unit === 0 ? 232 : 12, unit === 0 ? 242 : 24, 255]),
      );

      const img = new window.Image();
      img.onload = () => {
        if (!alive) return;
        imgW = img.naturalWidth || 1408;
        imgH = img.naturalHeight || 768;
        glCtx.activeTexture(glCtx.TEXTURE0 + unit);
        glCtx.bindTexture(glCtx.TEXTURE_2D, tex);
        glCtx.pixelStorei(glCtx.UNPACK_FLIP_Y_WEBGL, 0);
        glCtx.texImage2D(glCtx.TEXTURE_2D, 0, glCtx.RGBA, glCtx.RGBA, glCtx.UNSIGNED_BYTE, img);
        readyCount += 1;
      };
      img.src = src;
    };

    if (gl) {
      const compile = (type: number, src: string) => {
        const s = gl.createShader(type);
        if (!s) return null;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          gl.deleteShader(s);
          return null;
        }
        return s;
      };
      const vs = compile(gl.VERTEX_SHADER, VERT_SHADER);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG_SHADER);
      if (vs && fs) {
        prog = gl.createProgram();
        if (prog) {
          gl.attachShader(prog, vs);
          gl.attachShader(prog, fs);
          gl.linkProgram(prog);
          if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            gl.useProgram(prog);
            const buf = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buf);
            gl.bufferData(
              gl.ARRAY_BUFFER,
              new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
              gl.STATIC_DRAW,
            );
            const loc = gl.getAttribLocation(prog, "a_pos");
            gl.enableVertexAttribArray(loc);
            gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
            gl.uniform1i(gl.getUniformLocation(prog, "u_tex_day"), 0);
            gl.uniform1i(gl.getUniformLocation(prog, "u_tex_night"), 1);
            uRes = gl.getUniformLocation(prog, "u_res");
            uImgSize = gl.getUniformLocation(prog, "u_img_size");
            uTime = gl.getUniformLocation(prog, "u_time");
            uNight = gl.getUniformLocation(prog, "u_night");
            uCursor = gl.getUniformLocation(prog, "u_cursor");
            uFlashA = gl.getUniformLocation(prog, "u_flashA");
            uFlashB = gl.getUniformLocation(prog, "u_flashB");
            uFlashC = gl.getUniformLocation(prog, "u_flashC");

            createTex(gl, 0, "/images/kodopocket-storm-light.jpg");
            createTex(gl, 1, "/images/kodopocket-storm-dark.jpg");
          }
        }
      }
    }

    const debugInfo = gl ? gl.getExtension("WEBGL_debug_renderer_info") : null;
    const rendererStr =
      gl && debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || "") : "";
    const isSoftware = /swiftshader|llvmpipe|software|mesa offscreen|subzero/i.test(rendererStr);

    let w = 0;
    let h = 0;
    const resize = () => {
      const rect = glCanvas.getBoundingClientRect();
      w = Math.max(320, Math.round(rect.width));
      h = Math.max(320, Math.round(rect.height));
      const dpr = isSoftware ? 0.55 : Math.min(1.5, window.devicePixelRatio || 1);
      glCanvas.width = Math.round(w * dpr * 0.85);
      glCanvas.height = Math.round(h * dpr * 0.85);
      fxCanvas.width = Math.round(w * (isSoftware ? 1 : dpr));
      fxCanvas.height = Math.round(h * (isSoftware ? 1 : dpr));
      if (gl) gl.viewport(0, 0, glCanvas.width, glCanvas.height);
      if (ctx2d) ctx2d.setTransform(isSoftware ? 1 : dpr, 0, 0, isSoftware ? 1 : dpr, 0, 0);
    };
    resize();

    // Multi-parallax gale-force rain particles (110 across 3 depth tiers)
    const rain: GaleRainDrop[] = Array.from({ length: 112 }, (_, idx) => ({
      x: Math.random() * (w || 1440),
      y: Math.random() * (h || 900),
      depth: idx < 56 ? 0 : idx < 96 ? 1 : 2,
      seed: Math.random(),
    }));

    const bolts: MultiStrokeBolt[] = [];
    const flashSlots: [number, number, number][] = [
      [0.72, 0.28, 0.2],
      [0.64, 0.44, 0.1],
      [0.80, 0.22, 0.1],
    ];

    const spawnSevereBolt = (nowSec: number, kind: "cloud-ground" | "spider") => {
      const cw = w || 1440;
      const ch = h || 900;
      if (kind === "spider") {
        const sx = cw * (0.48 + Math.random() * 0.20);
        const sy = ch * (0.14 + Math.random() * 0.18);
        const ex = sx + cw * (0.16 + Math.random() * 0.22);
        const ey = sy + (Math.random() - 0.45) * ch * 0.14;
        bolts.push({
          segments: createSteppedForkedBolt(sx, sy, ex, ey, cw * 0.055, true),
          originNorm: [((sx + ex) * 0.5) / cw, ((sy + ey) * 0.5) / ch],
          born: nowSec,
          ttl: 0.42 + Math.random() * 0.18,
          isSpider: true,
          flashSlot: 2,
        });
      } else {
        const slot: 0 | 1 = Math.random() < 0.6 ? 0 : 1;
        const sx = cw * (0.56 + Math.random() * 0.30);
        const sy = ch * (0.04 + Math.random() * 0.16);
        const ex = sx + (Math.random() - 0.5) * cw * 0.16;
        const ey = ch * (0.56 + Math.random() * 0.28);
        bolts.push({
          segments: createSteppedForkedBolt(sx, sy, ex, ey, cw * 0.075, false),
          originNorm: [sx / cw, (sy + ey) * 0.45 / ch],
          born: nowSec,
          ttl: 0.48 + Math.random() * 0.22,
          isSpider: false,
          flashSlot: slot,
        });
      }
    };

    const tStart = performance.now();
    let nextMainBoltAt = 0.28;
    let nextSpiderAt = 0.95;
    let curNight = stateRef.current.isDark ? 1 : 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = glCanvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      stateRef.current.cursorX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      stateRef.current.cursorY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("resize", resize);

    let lastFrameMs = performance.now();
    let lastGlMs = 0;
    const frame = (now: number) => {
      if (!alive) return;
      if (isSoftware && now - lastFrameMs < 90) {
        rafId = requestAnimationFrame(frame);
        return;
      }
      const dt = Math.min(0.05, (now - lastFrameMs) / 1000);
      lastFrameMs = now;
      const t = (now - tStart) / 1000;
      const targetNight = stateRef.current.isDark ? 1 : 0;
      curNight += (targetNight - curNight) * 0.16;

      if (!reducedMotion) {
        if (t >= nextMainBoltAt) {
          spawnSevereBolt(t, "cloud-ground");
          nextMainBoltAt = t + 1.15 + Math.random() * 1.55;
        }
        if (t >= nextSpiderAt) {
          spawnSevereBolt(t, "spider");
          nextSpiderAt = t + 1.7 + Math.random() * 2.1;
        }
      }

      // Cool down active anvil flash nodes smoothly
      for (let i = 0; i < 3; i++) {
        flashSlots[i]![2] *= 0.88;
      }

      if (ctx2d) {
        ctx2d.clearRect(0, 0, w, h);

        // 1. Multi-depth gale rain shaped dynamically by tornado inflow curvature + cursor wake
        const eyeX = w * 0.70;
        const stepMul = dt * 60;
        ctx2d.lineCap = "round";

        for (const d of rain) {
          // Tornado aerodynamic inflow deflects rain streaks toward core as they descend
          const relX = (eyeX - d.x) / Math.max(1, w);
          const relY = Math.max(0.1, d.y / Math.max(1, h));
          const inflowPull = relX * relY * (d.depth === 0 ? 3.2 : d.depth === 1 ? 5.0 : 6.8);
          const baseVx = (d.depth === 0 ? -2.8 : d.depth === 1 ? -4.8 : -7.2) + inflowPull;
          const baseVy = d.depth === 0 ? 7.0 : d.depth === 1 ? 11.2 : 16.5;

          if (!reducedMotion) {
            d.x += baseVx * (0.85 + d.seed * 0.35) * stepMul;
            d.y += baseVy * (0.85 + d.seed * 0.35) * stepMul;
            if (d.y > h + 30 || d.x < -50 || d.x > w + 50) {
              d.x = Math.random() * (w + 260) - 80;
              d.y = -24;
            }
          }

          // Taper rain density smoothly on left behind Headline for crisp editorial contrast
          const leftMask = Math.max(0.18, Math.min(1, (d.x / Math.max(1, w) - 0.12) * 1.25));
          const lenScale = d.depth === 0 ? 1.15 : d.depth === 1 ? 1.45 : 1.75;
          const baseAlpha = (d.depth === 0 ? 0.14 : d.depth === 1 ? 0.24 : 0.32) * leftMask;

          ctx2d.strokeStyle =
            curNight > 0.5
              ? `rgba(147, 197, 253, ${baseAlpha})`
              : `rgba(30, 58, 138, ${baseAlpha * 0.72})`;
          ctx2d.lineWidth = d.depth === 2 ? 1.45 : d.depth === 1 ? 1.05 : 0.75;
          ctx2d.beginPath();
          ctx2d.moveTo(d.x, d.y);
          ctx2d.lineTo(d.x + baseVx * lenScale, d.y + baseVy * lenScale);
          ctx2d.stroke();
        }

        // 2. Stepped-Leader -> Return-Stroke -> Restrike + Spider Lightning Channels
        if (reducedMotion && bolts.length === 0) {
          spawnSevereBolt(0.08, "cloud-ground");
        }

        for (let i = bolts.length - 1; i >= 0; i--) {
          const b = bolts[i]!;
          const age = reducedMotion ? 0.09 : t - b.born;
          if (!reducedMotion && age > b.ttl) {
            bolts.splice(i, 1);
            continue;
          }

          const { leaderGrow, power } = lightningEnvelope(age, b.ttl, b.isSpider);
          flashSlots[b.flashSlot] = [
            b.originNorm[0],
            b.originNorm[1],
            Math.max(flashSlots[b.flashSlot]![2], power * (b.isSpider ? 0.55 : 1.0)),
          ];

          ctx2d.save();
          // Outer electric cobalt/violet bloom
          ctx2d.shadowColor = b.isSpider
            ? "#67e8f9"
            : curNight > 0.5
              ? "#38bdf8"
              : "#1d4ed8";
          ctx2d.shadowBlur = b.isSpider ? 10 : 18 * (0.4 + 0.6 * power);

          for (const seg of b.segments) {
            if (seg.order > leaderGrow) continue;
            ctx2d.strokeStyle =
              curNight > 0.5
                ? `rgba(96, 165, 250, ${0.85 * seg.alpha * power})`
                : `rgba(37, 99, 235, ${0.76 * seg.alpha * power})`;
            ctx2d.lineWidth = seg.width * (1.8 + 0.6 * power);
            ctx2d.beginPath();
            ctx2d.moveTo(seg.x1, seg.y1);
            ctx2d.lineTo(seg.x2, seg.y2);
            ctx2d.stroke();
          }

          // Ionized incandescent white-blue channel core
          ctx2d.shadowBlur = 5;
          ctx2d.shadowColor = "#ffffff";
          for (const seg of b.segments) {
            if (seg.order > leaderGrow) continue;
            ctx2d.strokeStyle = `rgba(248, 250, 252, ${0.98 * seg.alpha * power})`;
            ctx2d.lineWidth = seg.width * 0.64;
            ctx2d.beginPath();
            ctx2d.moveTo(seg.x1, seg.y1);
            ctx2d.lineTo(seg.x2, seg.y2);
            ctx2d.stroke();
          }
          ctx2d.restore();
        }
      }

      if (gl && prog && readyCount > 0 && (!isSoftware || now - lastGlMs >= 140)) {
        lastGlMs = now;
        gl.useProgram(prog);
        gl.uniform2f(uRes, glCanvas.width, glCanvas.height);
        gl.uniform2f(uImgSize, imgW, imgH);
        gl.uniform1f(uTime, reducedMotion ? 1.5 : t);
        gl.uniform1f(uNight, curNight);
        gl.uniform2f(uCursor, stateRef.current.cursorX, stateRef.current.cursorY);
        gl.uniform3f(uFlashA, flashSlots[0]![0], flashSlots[0]![1], flashSlots[0]![2]);
        gl.uniform3f(uFlashB, flashSlots[1]![0], flashSlots[1]![1], flashSlots[1]![2]);
        gl.uniform3f(uFlashC, flashSlots[2]![0], flashSlots[2]![1], flashSlots[2]![2]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(frame);
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
      {/* Crisp CSS-first painted storm backdrops at byte 0 (zero blank frame) */}
      <Image
        src="/images/kodopocket-storm-dark.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="hidden object-cover object-center dark:block"
      />
      <Image
        src="/images/kodopocket-storm-light.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="block object-cover object-center dark:hidden"
      />
      <canvas ref={glCanvasRef} className="absolute inset-0 h-full w-full" />
      <canvas ref={fxCanvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
