import { axesOf, planeScreenMatrix, screenOf, type Camera } from "./camera";
import { contactShadow, drawMesh, linesOn, shadowVector } from "./draw";
import {
  chamferPlate,
  gearOutline,
  planeOf,
  plate,
  pointOn,
  regularPolygon,
  rod,
  roundedRect,
  turned,
  type Mesh,
} from "./shapes";
import { n1, pathThrough, scale, type V3 } from "./vec";

export interface KodoRunSceneState {
  mode: "ai" | "pty" | "git" | "crypto";
  agentId: "claude" | "codex" | "gemini" | "antigravity" | "cursor" | "opencode";
  exploded: boolean;
  azimuth: number;
  elevation: number;
  gearAngleRad: number;
}

export interface KodoRunSceneAnchors {
  phoneTag: readonly [number, number];
  relayTag: readonly [number, number];
  ptyTag: readonly [number, number];
  agentTag: readonly [number, number];
  c2sPhoneToVault: readonly V3[];
  c2sVaultToHost: readonly V3[];
  s2cHostToVault: readonly V3[];
  s2cVaultToPhone: readonly V3[];
}

export interface RenderedSceneLayer {
  staticSvg: string;
  screenSvgTransform: string;
  deckScreenTransform: string;
  relayAngleTransform: string;
  shuttleC2sSvg: string;
  shuttleS2cSvg: string;
  originScreen: readonly [number, number];
  anchors: KodoRunSceneAnchors;
}

function floorPlane(center: V3) {
  return planeOf(center, [0, 0, 1], [1, 0, 0]);
}

function fastenersOnRect(
  cam: Camera,
  center: V3,
  hw: number,
  hd: number,
  zTop: number,
): string {
  const pts: V3[] = [
    [center[0] - hw, center[1] - hd, zTop],
    [center[0] + hw, center[1] - hd, zTop],
    [center[0] - hw, center[1] + hd, zTop],
    [center[0] + hw, center[1] + hd, zTop],
  ];
  return pts
    .map((p) =>
      drawMesh(
        turned(p, [0, 0, 1], [[0, 1.15], [0.45, 0.95], [0.45, 0]], 12),
        cam,
        { material: "steel", finish: "metal" },
      ),
    )
    .join("");
}

function gridOnDeck(
  cam: Camera,
  center: V3,
  w: number,
  d: number,
  zTop: number,
  step = 8,
): string {
  const segs: [V3, V3][] = [];
  const x0 = center[0] - w / 2 + 4;
  const x1 = center[0] + w / 2 - 4;
  const y0 = center[1] - d / 2 + 4;
  const y1 = center[1] + d / 2 - 4;
  for (let x = Math.ceil(x0 / step) * step; x <= x1; x += step) {
    segs.push([[x, y0, zTop + 0.04], [x, y1, zTop + 0.04]]);
  }
  for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) {
    segs.push([[x0, y, zTop + 0.04], [x1, y, zTop + 0.04]]);
  }
  return linesOn(cam, segs, "rig-deck-grid");
}

function conduitCurveSvg(
  cam: Camera,
  pts: readonly V3[],
  active: boolean,
  tone: "cobalt" | "teal" | "amber",
): string {
  const ax = axesOf(cam.azimuth, cam.elevation);
  const d = pathThrough(
    pts.map((p) => screenOf(cam, p, ax)),
    false,
  );
  return `<g class="rig-conduit${active ? " is-active" : ""} is-${tone}">`
    + `<path class="rig-conduit-outer" d="${d}"/>`
    + `<path class="rig-conduit-inner" d="${d}"/>`
    + `</g>`;
}

/**
 * Generates the complete orthographic KodoRun 3D Studio Hardware Assembly
 * (Expo Mobile Thin Client + Blind Proxy Vault + CLI Host Bridge + Rust wezterm PTY + AI Agent Rack).
 * Purely deterministic for 0ms SSR & React hydration safety.
 */
export function buildKodoRunScene(
  cam: Camera,
  state: KodoRunSceneState,
): RenderedSceneLayer {
  const ax = axesOf(cam.azimuth, cam.elevation);
  const S = (p: V3) => screenOf(cam, p, ax);
  const ex = state.exploded ? 1 : 0;

  // World positions along X: Left (App), Center (Blind Relay Vault), Right (Workstation Host)
  const phoneDockPos: V3 = [-45, 2, 0];
  const vaultPos: V3 = [-3, 1, 0];
  const hostPos: V3 = [40, -1, 0];

  const zUpperDeck = 13 + ex * 11;
  const zVaultLift = ex * 8.5;
  const phoneNormalShift = 3.2 + ex * 8.5;

  const layers: { key: number; svg: string }[] = [];
  const push = (key: number, svg: string) => layers.push({ key, svg });

  // 1. Main Unified Optical Rail Plinth connecting Left -> Center -> Right
  const basePl = floorPlane([0, 0.5, 0]);
  const basePlateMesh = chamferPlate(
    basePl,
    roundedRect(122, 40, 6.5),
    0,
    3.2,
    0.85,
  );
  push(
    5,
    contactShadow(basePlateMesh, cam, shadowVector(cam, 2.2))
      + drawMesh(basePlateMesh, cam, { material: "frame", finish: "satin", crease: 26 })
      + gridOnDeck(cam, [0, 0.5, 0], 116, 34, 3.2, 10)
      + fastenersOnRect(cam, [0, 0.5, 0], 56, 15.5, 3.2),
  );

  // 2. Conduit Routes connecting the 3 hardware stages (all anchored at z = 3.65 above main rail)
  const cZ = 3.65;
  const c2sPhoneToVault: V3[] = [
    [-33, 6.5, cZ],
    [-25, 6.5, cZ],
    [-19, 5.5, cZ],
    [-15, 5.5, cZ],
  ];
  const c2sVaultToHost: V3[] = [
    [9, 5.5, cZ],
    [14, 5.5, cZ],
    [19, 6.5, cZ],
    [22.5, 6.5, cZ],
  ];
  const s2cHostToVault: V3[] = [
    [22.5, -4.5, cZ],
    [18, -4.5, cZ],
    [14, -3.5, cZ],
    [9, -3.5, cZ],
  ];
  const s2cVaultToPhone: V3[] = [
    [-15, -3.5, cZ],
    [-20, -3.5, cZ],
    [-26, -4.5, cZ],
    [-33, -4.5, cZ],
  ];

  const activeOutTone = state.mode === "crypto" ? "amber" : "cobalt";
  const activeInTone = state.mode === "pty" ? "teal" : state.mode === "git" ? "amber" : "teal";
  push(
    12,
    conduitCurveSvg(cam, c2sPhoneToVault, true, activeOutTone)
      + conduitCurveSvg(cam, c2sVaultToHost, true, activeOutTone)
      + conduitCurveSvg(cam, s2cHostToVault, true, activeInTone)
      + conduitCurveSvg(cam, s2cVaultToPhone, true, activeInTone),
  );

  // 3. Port Manifold Collars at Phone Dock & Host Intake
  const phonePortMesh = chamferPlate(
    planeOf([-33.2, 1, 3.2], [1, 0, 0], [0, 0, 1]),
    roundedRect(4.5, 16, 1.2),
    0,
    2.4,
    0.4,
  );
  const hostPortMesh = chamferPlate(
    planeOf([21.5, 0, 3.2], [-1, 0, 0], [0, 0, 1]),
    roundedRect(4.5, 16, 1.2),
    0,
    2.4,
    0.4,
  );
  push(
    18,
    drawMesh(phonePortMesh, cam, { material: "steel", finish: "metal" })
      + drawMesh(hostPortMesh, cam, { material: "steel", finish: "metal" }),
  );

  // 4. PHONE STAGE (app/ Expo Thin Client - Left Side)
  const dockMesh = chamferPlate(
    floorPlane([phoneDockPos[0], phoneDockPos[1], 3.2]),
    roundedRect(24, 21, 3.2),
    0,
    3.4,
    0.65,
  );
  push(
    22,
    contactShadow(dockMesh, cam, shadowVector(cam, 1.1))
      + drawMesh(dockMesh, cam, { material: "steel", finish: "metal" }),
  );

  // Angled phone housing facing viewer/camera smoothly
  const phoneOrigin: V3 = [phoneDockPos[0], phoneDockPos[1], 19.2];
  const phoneNormal: V3 = [0.24, -0.94, 0.24];
  const phonePlane = planeOf(phoneOrigin, phoneNormal, [0.94, 0.24, 0]);
  const phoneBodyMesh = chamferPlate(
    phonePlane,
    roundedRect(21.6, 37, 3.1, 0, 0, 5),
    -1.8,
    2.0,
    0.55,
  );
  // Display OLED Glass Plate (explodes along plane normal when inspected!)
  const phoneScreenSlab = chamferPlate(
    phonePlane,
    roundedRect(19.2, 34.4, 2.2, 0, 0, 4),
    phoneNormalShift - 1.3,
    phoneNormalShift,
    0.3,
  );
  // Dynamic island + home bezel bar on OLED glass
  const phoneIsland = plate(
    phonePlane,
    { outer: roundedRect(5.6, 1.5, 0.7, 0, 14.3, 4) },
    phoneNormalShift,
    phoneNormalShift + 0.15,
  );

  // Build exploded guide pins behind screen when exploded
  let phonePinsSvg = "";
  if (ex > 0) {
    const corners: [number, number][] = [
      [-7.5, 13],
      [7.5, 13],
      [-7.5, -13],
      [7.5, -13],
    ];
    phonePinsSvg = `<path class="rig-axis" d="${corners
      .map(([lx, ly]) => {
        const a = S(pointOn(phonePlane, lx, ly, 2.0));
        const b = S(pointOn(phonePlane, lx, ly, phoneNormalShift - 1.3));
        return `M${n1(a[0])} ${n1(a[1])}L${n1(b[0])} ${n1(b[1])}`;
      })
      .join("")}"/>`;
  }

  push(
    36,
    drawMesh(phoneBodyMesh, cam, { material: "alu", finish: "metal" })
      + phonePinsSvg
      + drawMesh(phoneScreenSlab, cam, { material: "obsidian", finish: "glass" })
      + drawMesh(phoneIsland, cam, { material: "slate", finish: "matte" }),
  );

  // Transform matrix to project 2D UI crisp onto the OLED glass face (0..18 wide, 0..32 tall, top-left at (-9, +16))
  const screenOriginTopLeft = pointOn(phonePlane, -8.8, 15.6, phoneNormalShift + 0.08);
  const uiPlane = {
    origin: screenOriginTopLeft,
    u: scale(phonePlane.u, 0.176), // 100 units wide = 17.6 world units
    v: scale(phonePlane.v, -0.176), // +Y goes downward from +15.6 toward -15.6
    n: phonePlane.n,
  };
  const screenSvgTransform = planeScreenMatrix(cam, uiPlane, 0, ax);

  // 5. BLIND RELAY VAULT (server/proxy + server/manager - Center)
  const vaultBase = turned(
    [vaultPos[0], vaultPos[1], 3.2],
    [0, 0, 1],
    [
      [0, 13.5],
      [2.2, 13.5],
      [2.8, 12.6],
      [3.6, 12.6],
      [4.2, 10.2],
      [4.2, 0],
    ],
    32,
  );
  const vaultCore = turned(
    [vaultPos[0], vaultPos[1], 7.4],
    [0, 0, 1],
    [
      [0, 8.6],
      [3.8, 8.6],
      [4.2, 7.6],
      [5.4, 7.6],
      [5.8, 9.2],
      [7.2, 9.2],
      [7.2, 0],
    ],
    28,
  );
  // Crypto Gear Collar (rotatable in <defs>/<g>!)
  const gearCenterPl = floorPlane([vaultPos[0], vaultPos[1], 9.2 + zVaultLift * 0.45]);
  const vaultGearMesh = chamferPlate(
    gearCenterPl,
    gearOutline(16, 10.6, state.gearAngleRad),
    0,
    1.9,
    0.35,
  );
  // Translucent sealed glass inspection lid (lifts higher on Explode)
  const vaultGlassCap = chamferPlate(
    floorPlane([vaultPos[0], vaultPos[1], 14.8 + zVaultLift]),
    regularPolygon(8, 8.4, 0, 0, Math.PI / 8),
    0,
    2.2,
    0.55,
  );
  // Floating inner AEAD cryptographic ring inside the vault
  const aeadCollar = turned(
    [vaultPos[0], vaultPos[1], 14.6 + zVaultLift * 0.52],
    [0, 0, 1],
    [
      [0, 5.8],
      [1.8, 5.8],
      [2.0, 5.0],
      [2.0, 0],
    ],
    24,
  );
  const vaultAxis = ex
    ? `<path class="rig-axis" d="M${n1(S([vaultPos[0], vaultPos[1], 14])[0])} ${n1(S([vaultPos[0], vaultPos[1], 14])[1])}L${n1(S([vaultPos[0], vaultPos[1], 16 + zVaultLift])[0])} ${n1(S([vaultPos[0], vaultPos[1], 16 + zVaultLift])[1])}"/>`
    : "";

  push(
    45,
    contactShadow(vaultBase, cam, shadowVector(cam, 1.2))
      + drawMesh(vaultBase, cam, { material: "steel", finish: "metal" })
      + drawMesh(vaultCore, cam, { material: "obsidian", finish: "metal" })
      + vaultAxis
      + drawMesh(vaultGearMesh, cam, {
        material: state.mode === "crypto" ? "cobalt" : "alloy",
        finish: "metal",
      })
      + drawMesh(aeadCollar, cam, {
        material: state.mode === "crypto" ? "amber" : "cobalt",
        finish: "metal",
      })
      + drawMesh(vaultGlassCap, cam, { material: "glass", finish: "glass" }),
  );

  // 6. HOST WORKSTATION STACK (cli/ Bridge + server/pty wezterm + Local AI Agents - Right Side)
  const hostFootPl = floorPlane([hostPos[0], hostPos[1], 3.2]);
  const hostCliBase = chamferPlate(hostFootPl, roundedRect(40, 32, 3.6), 0, 3.4, 0.7);

  // Four cylindrical aluminum standoffs holding Upper Workstation Deck
  const standoffs: [number, number][] = [
    [hostPos[0] - 16.5, hostPos[1] - 12.5],
    [hostPos[0] + 16.5, hostPos[1] - 12.5],
    [hostPos[0] - 16.5, hostPos[1] + 12.5],
    [hostPos[0] + 16.5, hostPos[1] + 12.5],
  ];
  const standoffMeshes = standoffs
    .map(([sx, sy]) =>
      drawMesh(rod([sx, sy, 6.6], [sx, sy, zUpperDeck], 1.15, 14), cam, {
        material: "steel",
        finish: "metal",
      }),
    )
    .join("");

  // Lower Deck Module A: kodorun-pty Rust Binary Blade + 24fps Dirty Cell Wafers
  const ptyChassis: Mesh = chamferPlate(
    floorPlane([hostPos[0] - 8.5, hostPos[1] + 3.5, 6.6]),
    roundedRect(17, 17, 2.2),
    0,
    4.6,
    0.55,
  );
  // 4 Stacked wezterm JSON-Line Dirty Cell Wafer Slices (lift slightly on explode!)
  const waferSvgs: string[] = [];
  for (let w = 0; w < 4; w++) {
    const wz = 6.7 + w * (1.2 + ex * 0.85);
    const waferMesh = chamferPlate(
      floorPlane([hostPos[0] + 9.5, hostPos[1] + 4, wz]),
      roundedRect(14, 14, 1.8),
      0,
      0.95,
      0.22,
    );
    const mat =
      w === 3
        ? state.mode === "pty"
          ? "teal"
          : state.mode === "git"
            ? "amber"
            : "cobalt"
        : w === 2
          ? "steel"
          : "alu";
    waferSvgs.push(drawMesh(waferMesh, cam, { material: mat, finish: "satin" }));
  }

  push(
    55,
    contactShadow(hostCliBase, cam, shadowVector(cam, 1.3))
      + drawMesh(hostCliBase, cam, { material: "slate", finish: "satin" })
      + drawMesh(ptyChassis, cam, {
        material: state.mode === "pty" ? "teal" : "obsidian",
        finish: "metal",
      })
      + waferSvgs.join("")
      + standoffMeshes,
  );

  // Upper Deck Platform (Workstation AI Agent Bay)
  const upperDeckPl = floorPlane([hostPos[0], hostPos[1], zUpperDeck]);
  const upperDeckMesh = chamferPlate(upperDeckPl, roundedRect(39, 31, 3.4), 0, 2.8, 0.7);

  // Upper AI Agent Cartridge Housing + Machined Cooling Fins
  const agentHousing = chamferPlate(
    floorPlane([hostPos[0] - 3, hostPos[1], zUpperDeck + 2.8]),
    roundedRect(22, 22, 2.6),
    0,
    5.8,
    0.65,
  );
  // 4 Finned Anodized Cooling Blades on top of the Agent Harness
  const coolingFins = [-6, -2, 2, 6]
    .map((dy) =>
      drawMesh(
        chamferPlate(
          floorPlane([hostPos[0] - 3, hostPos[1] + dy, zUpperDeck + 8.6]),
          roundedRect(17, 2.2, 0.55),
          0,
          1.7,
          0.2,
        ),
        cam,
        { material: "alu", finish: "metal" },
      ),
    )
    .join("");

  // Active Mode / Agent Beacon Capsule beside the AI Cartridge
  const agentBeacon = chamferPlate(
    floorPlane([hostPos[0] + 12.5, hostPos[1] - 5, zUpperDeck + 2.8]),
    roundedRect(7.5, 11, 1.6),
    0,
    4.6,
    0.45,
  );
  const beaconMat =
    state.mode === "ai"
      ? "cobalt"
      : state.mode === "pty"
        ? "teal"
        : state.mode === "git"
          ? "amber"
          : "cobalt";

  // Matrix for crisp SVG readout projected flat onto upper Workstation Deck
  const deckPl = floorPlane([hostPos[0] + 5.5, hostPos[1] + 9.5, zUpperDeck + 2.9]);
  const deckUiPlane = {
    origin: deckPl.origin,
    u: scale(deckPl.u, 0.14),
    v: scale(deckPl.v, -0.14),
    n: deckPl.n,
  };
  const deckScreenTransform = planeScreenMatrix(cam, deckUiPlane, 0, ax);

  push(
    68,
    contactShadow(upperDeckMesh, cam, shadowVector(cam, 1.1))
      + drawMesh(upperDeckMesh, cam, { material: "alu", finish: "metal" })
      + gridOnDeck(cam, [hostPos[0], hostPos[1], 0], 35, 27, zUpperDeck + 2.8, 7)
      + fastenersOnRect(cam, [hostPos[0], hostPos[1], 0], 16.5, 12.5, zUpperDeck + 2.8)
      + drawMesh(agentHousing, cam, { material: "slate", finish: "metal" })
      + coolingFins
      + drawMesh(agentBeacon, cam, { material: beaconMat, finish: "metal" }),
  );

  // 7. Vertical Riser Axis between CLI / PTY / AI Agent Deck
  if (ex > 0) {
    const pA = S([hostPos[0], hostPos[1], 6.6]);
    const pB = S([hostPos[0], hostPos[1], zUpperDeck]);
    push(62, `<path class="rig-axis" d="M${n1(pA[0])} ${n1(pA[1])}L${n1(pB[0])} ${n1(pB[1])}"/>`);
  }

  // Sort layers far-to-near manually by structural painter key
  layers.sort((a, b) => a.key - b.key);
  const staticSvg = layers.map((l) => l.svg).join("");

  // Pre-rendered Shuttles at World Origin [0,0,0] for 60fps <use transform="translate(...)"> animation
  const shuttleCam = { ...cam };
  const shuttleC2sSvg = drawMesh(
    chamferPlate(floorPlane([0, 0, 0]), regularPolygon(6, 2.75, 0, 0, Math.PI / 6), 0, 2.3, 0.55),
    shuttleCam,
    { material: activeOutTone, finish: "metal", shine: true },
  );
  const shuttleS2cSvg = drawMesh(
    chamferPlate(floorPlane([0, 0, 0]), regularPolygon(8, 2.55, 0, 0, Math.PI / 8), 0, 2.1, 0.5),
    shuttleCam,
    { material: activeInTone, finish: "metal", shine: true },
  );

  // Fixed screen anchor coordinates for precision diagram-design leaders
  const phoneAnchorWorld: V3 = [phoneDockPos[0] - 2, phoneDockPos[1] + 5, 38.5];
  const relayAnchorWorld: V3 = [vaultPos[0], vaultPos[1], 17.5 + zVaultLift];
  const ptyAnchorWorld: V3 = [hostPos[0] + 13, hostPos[1] + 9, 10.5];
  const agentAnchorWorld: V3 = [hostPos[0] - 3, hostPos[1], zUpperDeck + 10.8];

  return {
    staticSvg,
    screenSvgTransform,
    deckScreenTransform,
    relayAngleTransform: "",
    shuttleC2sSvg,
    shuttleS2cSvg,
    originScreen: S([0, 0, 0]),
    anchors: {
      phoneTag: S(phoneAnchorWorld),
      relayTag: S(relayAnchorWorld),
      ptyTag: S(ptyAnchorWorld),
      agentTag: S(agentAnchorWorld),
      c2sPhoneToVault,
      c2sVaultToHost,
      s2cHostToVault,
      s2cVaultToPhone,
    },
  };
}
