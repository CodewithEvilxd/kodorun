"use client";

import { useEffect, useRef } from "react";

interface ZephiumCloudsCanvasProps {
  isDark: boolean;
}

const VERTEX_SHADER = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

uniform sampler2D u_img_day;
uniform sampler2D u_img_night;
uniform float u_night;
uniform vec2 u_res;
uniform vec2 u_img_size;
uniform float u_dpr;
uniform float u_time;
uniform vec2 u_lean;
uniform vec2 u_cursor;
uniform float u_hover;
uniform vec4 u_wake[18];
uniform float u_develop;
uniform float u_exit;
uniform float u_dither;
uniform vec3 u_ground;

const mat2 ROT = mat2(0.80, 0.60, -0.60, 0.80);

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(41.31, 289.17))) * 26737.367);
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

// 4-octave Fractal Brownian Motion for realistic billowing cloud detail
float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += amp * noise(p);
    p = ROT * p * 2.04 + vec2(13.7, 7.9);
    amp *= 0.5;
  }
  return sum;
}

// Domain-warped FBM yields curling cumulus tendrils and silky atmospheric wisps
float warpedVapor(vec2 p, float t) {
  vec2 q = vec2(
    fbm(p + vec2(0.0, 0.0) + vec2(t * 0.014, -t * 0.008)),
    fbm(p + vec2(5.2, 1.3) + vec2(-t * 0.011, t * 0.007))
  );
  return fbm(p + 1.85 * q + vec2(t * 0.010, 0.0));
}

// Map screen UV (0..1, y down) onto overscaled sky texture so multi-layer parallax never clips edges
vec2 cover(vec2 s) {
  float a = u_res.x / max(1.0, u_res.y);
  float A = u_img_size.x / max(1.0, u_img_size.y);
  vec2 ratio = vec2(min(a / A, 1.0), min(A / a, 1.0));
  vec2 anchor = vec2(0.5, 0.60);
  return (s - anchor) * ratio / 1.12 + anchor;
}

vec3 sampleSkyTex(vec2 uv) {
  vec2 safeUv = clamp(uv, vec2(0.002), vec2(0.998));
  return mix(texture2D(u_img_day, safeUv).rgb, texture2D(u_img_night, safeUv).rgb, u_night);
}

// Cloud density estimator tuned cleanly for both sunlit day and moonlit night skies
float cloudDensity(vec3 dayCol, vec3 nightCol) {
  float dayLum = dot(dayCol, vec3(0.299, 0.587, 0.114));
  float daySat = max(dayCol.r, max(dayCol.g, dayCol.b)) - min(dayCol.r, min(dayCol.g, dayCol.b));
  float dayMask = smoothstep(0.52, 0.90, dayLum) * (1.0 - smoothstep(0.11, 0.44, daySat));

  float nightLum = dot(nightCol, vec3(0.299, 0.587, 0.114));
  float nightSat = max(nightCol.r, max(nightCol.g, nightCol.b)) - min(nightCol.r, min(nightCol.g, nightCol.b));
  float nightMask = smoothstep(0.14, 0.54, nightLum) * (1.0 - smoothstep(0.16, 0.52, nightSat));

  return mix(dayMask, nightMask, u_night);
}

vec3 renderRealisticSky(vec2 s) {
  float aspect = u_res.x / max(1.0, u_res.y);
  vec2 baseUv = cover(s);

  vec3 rawDay = texture2D(u_img_day, baseUv).rgb;
  vec3 rawNight = texture2D(u_img_night, baseUv).rgb;
  float baseCloud = cloudDensity(rawDay, rawNight);

  // Foreground cloud towers move with full weight; zenith sky stays serene and distant
  float elevation = mix(0.45, 1.0, smoothstep(0.05, 0.95, s.y));
  float depth = mix(0.24, 1.0, baseCloud) * elevation;

  // Compute aerodynamic wake + vortical curl from 18 pointer trail impulses
  vec2 push = vec2(0.0);
  vec2 curl = vec2(0.0);
  for (int i = 0; i < 18; i++) {
    vec4 w = u_wake[i];
    vec2 d = (s - w.xy) * vec2(aspect, 1.0);
    float d2 = dot(d, d);
    float falloff = exp(-d2 * 18.5);
    push += w.zw * falloff;

    // Tangential vortex swirl perpendicular to pointer trajectory
    float ring = exp(-d2 * 28.0) * sin(sqrt(d2 + 0.0001) * 14.0);
    curl += vec2(-w.w, w.z) * ring * 0.55;
  }

  // Gentle real-time hover parting + air glow directly around cursor
  vec2 cursorDelta = (s - u_cursor) * vec2(aspect, 1.0);
  float cursorDistSq = dot(cursorDelta, cursorDelta);
  float cursorField = exp(-cursorDistSq * 12.0) * u_hover;
  vec2 radialDir = cursorDelta * inversesqrt(max(cursorDistSq, 0.0004));
  vec2 orthoDir = vec2(-radialDir.y, radialDir.x);

  float t = u_time;

  // Ambient organic wind field + swirling domain-warped FBM current
  vec2 windCoord = baseUv * vec2(3.4, 5.2);
  vec2 windCurrent = vec2(
    fbm(windCoord + vec2(t * 0.024, -t * 0.008)),
    fbm(windCoord + vec2(9.1, -t * 0.020))
  ) - 0.5;

  // Total fluid displacement applied to cloud layers (ultra-responsive Zephium cursor wake + ambient wind)
  vec2 fluidMove = vec2(0.0);
  fluidMove += windCurrent * 0.018 * depth;
  fluidMove.x += sin(t * 0.048 + s.y * 2.2) * 0.006 * depth;
  fluidMove -= u_lean * vec2(0.032, 0.018) * depth;
  fluidMove -= (push * 0.145 + curl * 0.082) * depth;
  fluidMove -= (radialDir * 0.022 + orthoDir * 0.013) * cursorField * depth;

  // Far atmospheric layer (moves gently)
  vec2 farUv = clamp(baseUv + fluidMove * 0.38, vec2(0.002), vec2(0.998));
  vec3 farCol = sampleSkyTex(farUv);

  // Mid sculpted cumulus layer (full displacement)
  vec2 midUv = clamp(baseUv + fluidMove, vec2(0.002), vec2(0.998));
  vec3 midDay = texture2D(u_img_day, midUv).rgb;
  vec3 midNight = texture2D(u_img_night, midUv).rgb;
  vec3 midCol = mix(midDay, midNight, u_night);
  float midDensity = cloudDensity(midDay, midNight);

  // Finite-difference 3D surface normal on displaced cloud relief so moving clouds catch live sunlight
  vec2 eps = vec2(0.0032, 0.0032 * aspect);
  float dR = cloudDensity(texture2D(u_img_day, midUv + vec2(eps.x, 0.0)).rgb, texture2D(u_img_night, midUv + vec2(eps.x, 0.0)).rgb);
  float dL = cloudDensity(texture2D(u_img_day, midUv - vec2(eps.x, 0.0)).rgb, texture2D(u_img_night, midUv - vec2(eps.x, 0.0)).rgb);
  float dD = cloudDensity(texture2D(u_img_day, midUv + vec2(0.0, eps.y)).rgb, texture2D(u_img_night, midUv + vec2(0.0, eps.y)).rgb);
  float dU = cloudDensity(texture2D(u_img_day, midUv - vec2(0.0, eps.y)).rgb, texture2D(u_img_night, midUv - vec2(0.0, eps.y)).rgb);

  vec3 normal = normalize(vec3((dL - dR) * 3.8, (dU - dD) * 3.8, 0.34));
  vec3 sunDir = normalize(vec3(0.58, -0.58, 0.56));
  float rimLight = max(dot(normal, sunDir), 0.0);
  float selfShadow = max(dot(normal, -sunDir), 0.0);

  // Blend far & displaced cumulus layer smoothly
  vec3 skyCol = mix(farCol, midCol, smoothstep(0.08, 0.65, midDensity + baseCloud * 0.5));

  // Foreground procedural volumetric gossamer vapor wisps that billow & part when cursor sweeps
  vec2 wispSpace = (s + fluidMove * 1.45 - vec2(t * 0.006, 0.0)) * vec2(aspect * 2.8, 2.8);
  float vapor = warpedVapor(wispSpace, t);
  float vaporBand = smoothstep(0.28, 0.92, s.y) * (1.0 - smoothstep(0.88, 1.0, s.y));
  float vaporAlpha = smoothstep(0.54, 0.84, vapor) * (0.14 + 0.16 * midDensity) * vaporBand;
  vec3 vaporColor = mix(
    vec3(0.985, 0.992, 1.0),
    vec3(0.62, 0.72, 0.88),
    u_night
  );
  skyCol = mix(skyCol, vaporColor, vaporAlpha);

  // Apply 3D dynamic sunlight/moonlight silver-lining & cool ambient self-shadow on undulating cloud crests
  float motionEnergy = min(length(push) * 1.65 + length(curl) * 1.35 + cursorField * 0.24, 0.65);
  vec3 silverRim = mix(vec3(1.0, 0.985, 0.94), vec3(0.76, 0.88, 1.0), u_night);
  vec3 bounceShadow = mix(vec3(0.56, 0.74, 0.94), vec3(0.05, 0.11, 0.24), u_night);

  skyCol += silverRim * pow(rimLight, 1.65) * midDensity * (0.065 + motionEnergy * 0.34);
  skyCol = mix(skyCol, skyCol * 0.94 + bounceShadow * 0.06, selfShadow * motionEnergy * 0.45);

  // Crepuscular sunlight scatter halo + warm breath of light along pointer wake path
  vec2 sunScreen = vec2(0.82, 0.14);
  float sunGlow = exp(-dot((s - sunScreen) * vec2(aspect, 1.0), (s - sunScreen) * vec2(aspect, 1.0)) * 2.2);
  skyCol += silverRim * sunGlow * (0.035 + (1.0 - u_night) * 0.025) * (0.35 + 0.65 * midDensity);
  skyCol += silverRim * midDensity * motionEnergy * 0.28;

  return clamp(skyCol, 0.0, 1.0);
}

float coverage(vec2 centre, float lum) {
  vec2 cell = floor(centre / (7.0 * u_dpr));
  float grain = hash(cell) * 0.35 + noise(cell * 0.09) * 0.45;
  float arrive = clamp(u_develop * 2.35 - grain - (1.0 - lum) * 0.5, 0.0, 1.0);
  float rise = 1.0 - centre.y / max(1.0, u_res.y) + (lum - 0.6) * 0.18 + (grain - 0.4) * 0.12;
  float front = u_exit * 2.0 - 0.6;
  return min(arrive, smoothstep(front, front + 0.38, rise));
}

void main() {
  vec2 frag = vec2(gl_FragCoord.x, u_res.y - gl_FragCoord.y);
  vec2 screenUv = frag / max(vec2(1.0), u_res);
  vec3 col = renderRealisticSky(screenUv);

  // Gentle organic atmospheric ground dissolve along bottom 16% so clouds melt into page canvas with zero hard edge
  float bottomMelt = smoothstep(0.84, 1.0, screenUv.y);
  col = mix(col, u_ground, bottomMelt * bottomMelt);

  if (u_dither > 0.5) {
    float size = 7.0 * u_dpr;
    vec2 cell = floor(frag / size);
    float shown = 0.0;
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 centre = (cell + vec2(float(x), float(y)) + 0.5) * size;
        vec3 tone = sampleSkyTex(cover(centre / max(vec2(1.0), u_res)));
        float lum = dot(tone, vec3(0.299, 0.587, 0.114));
        float r = size * 0.74 * sqrt(coverage(centre, lum));
        shown = max(shown, clamp(r - length(frag - centre) + 0.5, 0.0, 1.0));
      }
    }
    col = mix(u_ground, col, shown);
  }

  // Micro film dithering prevents gradient banding across clear blue sky
  col += (hash(frag + fract(u_time) * 61.0) - 0.5) * (2.0 / 255.0);
  gl_FragColor = vec4(col, 1.0);
}
`;

const DAY_GROUND: readonly [number, number, number] = [245 / 255, 244 / 255, 242 / 255];
const NIGHT_GROUND: readonly [number, number, number] = [11 / 255, 11 / 255, 14 / 255];
const WAKE_COUNT = 18;
const WAKE_LIFETIME = 2.2;

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function loadImage(src: string, highPriority = false): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    if (highPriority && "fetchPriority" in img) {
      (img as HTMLImageElement & { fetchPriority: string }).fetchPriority = "high";
    }
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function ZephiumCloudsCanvas({ isDark }: ZephiumCloudsCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeTargetRef = useRef(isDark ? 1 : 0);
  const scheduleRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    themeTargetRef.current = isDark ? 1 : 0;
    scheduleRef.current?.();
  }, [isDark]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      preserveDrawingBuffer: true,
      powerPreference: "low-power",
    });

    const vShader = gl ? compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER) : null;
    const fShader = gl ? compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER) : null;
    const program = gl ? gl.createProgram() : null;

    if (!gl || !vShader || !fShader || !program) {
      container.dataset.skyState = "fallback";
      return;
    }

    gl.attachShader(program, vShader);
    gl.attachShader(program, fShader);
    gl.bindAttribLocation(program, 0, "a_pos");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      container.dataset.skyState = "fallback";
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      imgDay: gl.getUniformLocation(program, "u_img_day"),
      imgNight: gl.getUniformLocation(program, "u_img_night"),
      night: gl.getUniformLocation(program, "u_night"),
      res: gl.getUniformLocation(program, "u_res"),
      imgSize: gl.getUniformLocation(program, "u_img_size"),
      dpr: gl.getUniformLocation(program, "u_dpr"),
      time: gl.getUniformLocation(program, "u_time"),
      lean: gl.getUniformLocation(program, "u_lean"),
      cursor: gl.getUniformLocation(program, "u_cursor"),
      hover: gl.getUniformLocation(program, "u_hover"),
      wake: gl.getUniformLocation(program, "u_wake"),
      develop: gl.getUniformLocation(program, "u_develop"),
      exit: gl.getUniformLocation(program, "u_exit"),
      dither: gl.getUniformLocation(program, "u_dither"),
      ground: gl.getUniformLocation(program, "u_ground"),
    };

    gl.uniform1i(uniforms.imgDay, 0);
    gl.uniform1i(uniforms.imgNight, 1);

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const finePointer = window.matchMedia?.("(pointer: fine)").matches ?? false;
    const compact = window.innerWidth < 900;
    const debugInfo = gl.getExtension("WEBGL_debug_renderer_info");
    const rendererStr = debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || "") : "";
    const isSoftware = /swiftshader|llvmpipe|software|mesa offscreen|subzero/i.test(rendererStr);
    const minFrameMs = isSoftware ? 110 : 32;
    let dpr = isSoftware ? 0.45 : Math.min(window.devicePixelRatio || 1, 1.5) * (compact ? 0.85 : 1);

    const syncSize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.uniform2f(uniforms.res, width, height);
      gl.uniform1f(uniforms.dpr, dpr);
    };

    let alive = true;
    let ready = false;
    let dayLoaded = false;
    let nightLoaded = false;
    let visible = true;
    let startTs = 0;
    let lastTs = 0;
    let lastDrawTs = 0;
    let rafId = 0;
    let slowFrames = 0;
    let sampleFrames = 0;

    const targetLean = { x: 0, y: 0 };
    const currentLean = { x: 0, y: 0 };
    const targetCursor = { x: 0.5, y: 0.45 };
    const smoothCursor = { x: 0.5, y: 0.45 };
    let hoverEnergy = 0;
    let nightMix = themeTargetRef.current;

    const wakeUniform = new Float32Array(WAKE_COUNT * 4);
    const wakeVelocity = new Float32Array(WAKE_COUNT * 2);
    const wakeAge = new Float32Array(WAKE_COUNT).fill(WAKE_LIFETIME);
    let wakeIndex = 0;
    let lastPointerSample: { x: number; y: number; t: number } | null = null;
    let hoverTimeout = 0;

    const computeExit = () => {
      const rect = container.getBoundingClientRect();
      if (rect.height <= 0) return 0;
      const scrolledPast = Math.max(0, -rect.top);
      return Math.min(1, Math.max(0, (scrolledPast / rect.height) * 0.92));
    };

    let lastExit = -1;

    const tick = (now: number, forceDraw = false) => {
      rafId = 0;
      if (!alive || !ready) return;

      const dt = lastTs ? Math.min(0.05, (now - lastTs) / 1000) : 1 / 60;
      lastTs = now;
      if (!startTs) startTs = now;
      const elapsed = (now - startTs) / 1000;

      const leanRate = 1 - Math.exp(-3.4 * dt);
      currentLean.x += (targetLean.x - currentLean.x) * leanRate;
      currentLean.y += (targetLean.y - currentLean.y) * leanRate;

      const cursorRate = 1 - Math.exp(-7.0 * dt);
      smoothCursor.x += (targetCursor.x - smoothCursor.x) * cursorRate;
      smoothCursor.y += (targetCursor.y - smoothCursor.y) * cursorRate;

      const themeRate = 1 - Math.exp(-5.0 * dt);
      nightMix = reducedMotion
        ? themeTargetRef.current
        : nightMix + (themeTargetRef.current - nightMix) * themeRate;

      hoverEnergy +=
        ((finePointer && lastPointerSample ? 1 : 0) - hoverEnergy) * (1 - Math.exp(-3.2 * dt));

      let activeWake = false;
      for (let i = 0; i < WAKE_COUNT; i++) {
        wakeAge[i] += dt;
        const life = Math.max(0, 1 - wakeAge[i] / WAKE_LIFETIME);
        const envelope = life * life * (3 - 2 * life);
        wakeUniform[i * 4 + 2] = wakeVelocity[i * 2] * envelope;
        wakeUniform[i * 4 + 3] = wakeVelocity[i * 2 + 1] * envelope;
        if (life > 0) activeWake = true;
      }

      const exit = computeExit();
      const rawDevelop = Math.min(1, Math.max(0, elapsed / 0.42));
      const develop = reducedMotion
        ? 1
        : 0.72 + 0.28 * (1 - Math.pow(1 - rawDevelop, 3));
      const leanMoving =
        Math.abs(targetLean.x - currentLean.x) + Math.abs(targetLean.y - currentLean.y) > 0.001;
      const themeMoving = Math.abs(themeTargetRef.current - nightMix) > 0.002;
      const interactive =
        forceDraw || develop < 1 || activeWake || leanMoving || themeMoving || Math.abs(exit - lastExit) > 5e-4;

      if ((!interactive || isSoftware) && lastDrawTs > 0 && now - lastDrawTs < minFrameMs) {
        if (visible && !reducedMotion && exit < 0.999) {
          rafId = requestAnimationFrame((ts) => tick(ts));
        }
        return;
      }

      const safeNightMix =
        dayLoaded && nightLoaded ? nightMix : nightLoaded ? 1 : dayLoaded ? 0 : themeTargetRef.current;
      const gr = DAY_GROUND[0] + (NIGHT_GROUND[0] - DAY_GROUND[0]) * safeNightMix;
      const gg = DAY_GROUND[1] + (NIGHT_GROUND[1] - DAY_GROUND[1]) * safeNightMix;
      const gb = DAY_GROUND[2] + (NIGHT_GROUND[2] - DAY_GROUND[2]) * safeNightMix;
      gl.uniform3f(uniforms.ground, gr, gg, gb);
      gl.uniform1f(uniforms.night, safeNightMix);
      gl.uniform1f(uniforms.time, reducedMotion ? 0 : elapsed + 32);
      gl.uniform2f(uniforms.lean, currentLean.x, currentLean.y);
      gl.uniform2f(uniforms.cursor, smoothCursor.x, smoothCursor.y);
      gl.uniform1f(uniforms.hover, hoverEnergy);
      gl.uniform4fv(uniforms.wake, wakeUniform);
      gl.uniform1f(uniforms.develop, develop);
      gl.uniform1f(uniforms.exit, exit);
      gl.uniform1f(uniforms.dither, develop < 1 || exit > 0.001 ? 1 : 0);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
      lastDrawTs = now;
      if (canvas.style.opacity !== "1") {
        canvas.style.opacity = "1";
      }
      lastExit = exit;

      sampleFrames += 1;
      if (dt > (interactive ? 1 / 40 : 0.05)) slowFrames += 1;
      if (sampleFrames >= 16) {
        if (slowFrames >= 6 && dpr > 0.55) {
          dpr = Math.max(0.55, dpr * 0.72);
          syncSize();
        }
        sampleFrames = 0;
        slowFrames = 0;
      }

      if (
        visible &&
        ((!reducedMotion && exit < 0.999) || develop < 1 || activeWake || leanMoving || themeMoving)
      ) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const scheduleRender = () => {
      if (!rafId && visible && ready && alive) {
        lastTs = 0;
        rafId = requestAnimationFrame(tick);
      }
    };
    scheduleRef.current = scheduleRender;

    const onScroll = () => {
      if (Math.abs(computeExit() - lastExit) > 5e-4) {
        scheduleRender();
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = (event.clientX - rect.left) / rect.width;
      const ny = (event.clientY - rect.top) / rect.height;
      targetCursor.x = Math.min(1, Math.max(0, nx));
      targetCursor.y = Math.min(1, Math.max(0, ny));
      targetLean.x = Math.max(-1.2, Math.min(1.2, 2 * nx - 1));
      targetLean.y = Math.max(-1.2, Math.min(1.2, 2 * ny - 1));

      const ts = event.timeStamp;
      if (lastPointerSample && ts > lastPointerSample.t) {
        const dt = Math.max(0.008, (ts - lastPointerSample.t) / 1000);
        const prevIdx = (wakeIndex + WAKE_COUNT - 1) % WAKE_COUNT;
        const dx = nx - wakeUniform[prevIdx * 4];
        const dy = ny - wakeUniform[prevIdx * 4 + 1];
        if (dx * dx + dy * dy > 2.4e-4 || wakeAge[prevIdx] > 0.08) {
          wakeUniform[wakeIndex * 4] = nx;
          wakeUniform[wakeIndex * 4 + 1] = ny;
          wakeVelocity[wakeIndex * 2] =
            0.16 * Math.max(-2.8, Math.min(2.8, (nx - lastPointerSample.x) / dt));
          wakeVelocity[wakeIndex * 2 + 1] =
            0.16 * Math.max(-2.8, Math.min(2.8, (ny - lastPointerSample.y) / dt));
          wakeAge[wakeIndex] = 0;
          wakeIndex = (wakeIndex + 1) % WAKE_COUNT;
        }
      }
      lastPointerSample = { x: nx, y: ny, t: ts };

      window.clearTimeout(hoverTimeout);
      hoverTimeout = window.setTimeout(() => {
        lastPointerSample = null;
      }, 2400);

      scheduleRender();
    };

    const texDay = gl.createTexture();
    const texNight = gl.createTexture();

    const uploadTexture = (unit: number, tex: WebGLTexture | null, img: HTMLImageElement) => {
      if (!tex) return;
      gl.activeTexture(unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    };

    const startDark = document.documentElement.classList.contains("dark") || themeTargetRef.current > 0.5;
    const primarySrc = startDark ? "/images/kodorun-cloud-night.png" : "/images/kodorun-cloud-day.png";
    const secondarySrc = startDark ? "/images/kodorun-cloud-day.png" : "/images/kodorun-cloud-night.png";

    loadImage(primarySrc, true)
      .then((primaryImg) => {
        if (!alive) return;
        if (startDark) {
          uploadTexture(gl.TEXTURE1, texNight, primaryImg);
          nightLoaded = true;
        } else {
          uploadTexture(gl.TEXTURE0, texDay, primaryImg);
          dayLoaded = true;
        }
        gl.uniform2f(uniforms.imgSize, primaryImg.naturalWidth, primaryImg.naturalHeight);
        syncSize();
        ready = true;
        container.dataset.skyState = "live";
        tick(performance.now());

        // Fetch alternate theme sky texture non-blocking in background
        loadImage(secondarySrc)
          .then((secondaryImg) => {
            if (!alive) return;
            if (startDark) {
              uploadTexture(gl.TEXTURE0, texDay, secondaryImg);
              dayLoaded = true;
            } else {
              uploadTexture(gl.TEXTURE1, texNight, secondaryImg);
              nightLoaded = true;
            }
            scheduleRender();
          })
          .catch(() => {});
      })
      .catch(() => {
        if (alive) container.dataset.skyState = "fallback";
      });

    const resizeObserver = new ResizeObserver(() => {
      syncSize();
      if (ready) {
        cancelAnimationFrame(rafId);
        rafId = 0;
        tick(performance.now(), true);
      }
    });

    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting && !document.hidden;
      if (visible) scheduleRender();
    });

    const onVisibilityChange = () => {
      visible = !document.hidden && container.getBoundingClientRect().bottom > 0;
      if (visible) scheduleRender();
    };

    const themeObserver = new MutationObserver(() => {
      scheduleRender();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    resizeObserver.observe(container);
    intersectionObserver.observe(container);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("scroll", onScroll, { passive: true });
    if (finePointer && !reducedMotion) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    return () => {
      alive = false;
      scheduleRef.current = null;
      window.clearTimeout(hoverTimeout);
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      gl.deleteTexture(texDay);
      gl.deleteTexture(texNight);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vShader);
      gl.deleteShader(fShader);
      delete container.dataset.skyState;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="kr-zephium-sky pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Immediate photographic fallback matching active CSS theme before WebGL mounts */}
      <div
        className="hidden dark:block absolute inset-0 bg-cover bg-[50%_60%]"
        style={{
          backgroundImage: "url(/images/kodorun-cloud-night.png)",
          transform: "scale(1.12)",
        }}
      />
      <div
        className="block dark:hidden absolute inset-0 bg-cover bg-[50%_60%]"
        style={{
          backgroundImage: "url(/images/kodorun-cloud-day.png)",
          transform: "scale(1.12)",
        }}
      />
      <canvas
        ref={canvasRef}
        data-zephium-clouds="active"
        className="absolute inset-0 h-full w-full opacity-0 transition-opacity duration-300"
      />
    </div>
  );
}
