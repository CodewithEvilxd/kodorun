import { axesOf, planeScreenMatrix, screenOf, type Camera } from "./camera";
import { contactShadow, drawMesh, linesOn, shadowVector } from "./draw";
import {
  chamferPlate,
  gearOutline,
  planeOf,
  plate,
  pointOn,
  regularPolygon,
  roundedRect,
  turned,
  type Plane,
} from "./shapes";
import { n1, pathThrough, scale, type P2, type V3 } from "./vec";

export type PocketRigMode = "vault" | "proot" | "mcp" | "glisse";

export interface PocketRigState {
  mode: PocketRigMode;
  explode: number; // 0 .. 1
}

export interface PocketScene {
  staticSvg: string;
  screenSvgTransform: string;
  deckScreenTransform: string;
  shuttleC2sSvg: string;
  shuttleS2cSvg: string;
  originScreen: P2;
  anchors: {
    phoneTag: P2;
    bridgeTag: P2;
    prootTag: P2;
    opencodeTag: P2;
    c2sPhoneToBridge: V3[];
    c2sBridgeToProot: V3[];
    s2cProotToBridge: V3[];
    s2cBridgeToPhone: V3[];
  };
}

function floorPlane(origin: V3): Plane {
  return planeOf(origin, [0, 0, 1], [1, 0, 0]);
}

function conduitSvg(cam: Camera, pts: readonly V3[], active: boolean, toneClass: string): string {
  const ax = axesOf(cam.azimuth, cam.elevation);
  const d = pathThrough(
    pts.map((p) => screenOf(cam, p, ax)),
    false,
  );
  return `<g class="rig-conduit ${active ? "is-active" : ""} ${toneClass}">
    <path class="rig-conduit-outer" d="${d}"/>
    <path class="rig-conduit-inner" d="${d}"/>
  </g>`;
}

function fastenersOnRect(cam: Camera, center: V3, hx: number, hy: number, z: number): string {
  const ax = axesOf(cam.azimuth, cam.elevation);
  const offsets: P2[] = [
    [-hx, -hy],
    [hx, -hy],
    [hx, hy],
    [-hx, hy],
  ];
  return offsets
    .map(([ox, oy]) => {
      const p = screenOf(cam, [center[0] + ox, center[1] + oy, z], ax);
      return `<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="2.2" fill="var(--rig-steel-dark)" stroke="var(--rig-ink)" stroke-width="0.75"/>`;
    })
    .join("");
}

function gridOnDeck(
  cam: Camera,
  center: V3,
  w: number,
  h: number,
  z: number,
  step: number,
): string {
  const segs: [V3, V3][] = [];
  for (let x = -w / 2 + step; x < w / 2; x += step) {
    segs.push([
      [center[0] + x, center[1] - h / 2 + 2.5, z + 0.08],
      [center[0] + x, center[1] + h / 2 - 2.5, z + 0.08],
    ]);
  }
  for (let y = -h / 2 + step; y < h / 2; y += step) {
    segs.push([
      [center[0] - w / 2 + 2.5, center[1] + y, z + 0.08],
      [center[0] + w / 2 - 2.5, center[1] + y, z + 0.08],
    ]);
  }
  return linesOn(cam, segs, "rig-deck-grid");
}

/**
 * Unibody Machined 3D Isometric Studio Rig for KodoPocket:
 * Calibrated for true -68deg azimuth / 27deg elevation camera so all 3 on-device systems sit
 * side-by-side cleanly atop a single machined chassis with zero sightline overlap:
 *  - Left [-44, 0, 0]: Titanium Smartphone Monolith angled squarely at the camera
 *  - Center [-2, 0, 0]: Gyroscopic PhoneBridge (:4097) + Lifting Sapphire Vault & Inner Key Core
 *  - Right [+40, 0, 0]: Ubuntu 24.04.5 PRoot Substrate + Quad Pillars + OpenCode v1.19.4 Fin Tower
 */
export function buildKodoPocketScene(cam: Camera, state: PocketRigState): PocketScene {
  const ax = axesOf(cam.azimuth, cam.elevation);
  const S = (v: V3) => screenOf(cam, v, ax);
  const ex = state.explode;

  const layers: { key: number; svg: string }[] = [];
  const push = (depthHint: number, svg: string) => {
    layers.push({ key: depthHint, svg });
  };

  // Wide side-by-side layout on unibody chassis (matches KodoRun's clean 3-stage separation)
  const phoneDockPos: V3 = [-44 - ex * 3.5, 0, 0];
  const bridgePos: V3 = [-2, 0, 0];
  const prootPos: V3 = [40 + ex * 3.5, 0, 0];

  const zPhoneLift = ex * 5.0;
  const zVaultLift = ex * 12.5;
  const zEngineLift = ex * 18.0;

  const activeOutTone =
    state.mode === "mcp"
      ? "amber"
      : state.mode === "proot"
        ? "teal"
        : "cobalt";
  const activeInTone =
    state.mode === "vault"
      ? "teal"
      : state.mode === "mcp"
        ? "cobalt"
        : "teal";

  // 1. Unified Machined Studio Chassis Deck tying all 3 subsystems into one cohesive sculpture
  const mainChassis = chamferPlate(floorPlane([0, 0, 0]), roundedRect(122, 38, 4.5), 0, 3.4, 0.75);
  push(5, contactShadow(mainChassis, cam, shadowVector(cam, 2.2)));
  push(
    8,
    drawMesh(mainChassis, cam, { material: "frame", finish: "satin", crease: 26 }) +
      gridOnDeck(cam, [0, 0, 0], 116, 33, 3.4, 9.5) +
      fastenersOnRect(cam, [0, 0, 0], 56, 15.5, 3.4),
  );

  // 2. Twin Armored Loopback IPC Conduits spanning cleanly across open chassis channels
  const cZ = 3.85;
  const c2sPhoneToBridge: V3[] = [
    [-31, 6.2, cZ],
    [-23, 6.2, cZ],
    [-18, 5.2, cZ],
    [-14, 5.2, cZ],
  ];
  const c2sBridgeToProot: V3[] = [
    [10, 5.2, cZ],
    [15, 5.2, cZ],
    [19, 6.2, cZ],
    [23, 6.2, cZ],
  ];
  const s2cProotToBridge: V3[] = [
    [23, -5.2, cZ],
    [18, -5.2, cZ],
    [14, -4.2, cZ],
    [10, -4.2, cZ],
  ];
  const s2cBridgeToPhone: V3[] = [
    [-14, -4.2, cZ],
    [-19, -4.2, cZ],
    [-25, -5.2, cZ],
    [-31, -5.2, cZ],
  ];

  push(
    14,
    conduitSvg(cam, c2sPhoneToBridge, true, `is-${activeOutTone}`) +
      conduitSvg(cam, c2sBridgeToProot, true, `is-${activeOutTone}`) +
      conduitSvg(cam, s2cProotToBridge, true, `is-${activeInTone}`) +
      conduitSvg(cam, s2cBridgeToPhone, true, `is-${activeInTone}`),
  );

  // Port manifolds anchoring conduits neatly
  const phonePort = chamferPlate(planeOf([-31.5, 0.5, 3.4], [1, 0, 0], [0, 0, 1]), roundedRect(4.5, 16, 1.2), 0, 2.2, 0.4);
  const prootPort = chamferPlate(planeOf([22.5, 0.5, 3.4], [-1, 0, 0], [0, 0, 1]), roundedRect(4.5, 16, 1.2), 0, 2.2, 0.4);
  push(
    18,
    drawMesh(phonePort, cam, { material: "steel", finish: "metal" }) +
      drawMesh(prootPort, cam, { material: "steel", finish: "metal" }),
  );

  // 3. LEFT STAGE: Sculpted Titanium Flagship Smartphone facing the viewer
  const phonePedestal = chamferPlate(
    floorPlane([phoneDockPos[0], phoneDockPos[1], 3.4]),
    roundedRect(25, 22, 3.2),
    0,
    3.2,
    0.6,
  );
  push(
    22,
    contactShadow(phonePedestal, cam, shadowVector(cam, 1.0)) +
      drawMesh(phonePedestal, cam, { material: "slate", finish: "metal" }),
  );

  // Angled cleanly toward camera [-68°, 27°] so OLED face is big and unobstructed!
  const phoneOrigin: V3 = [phoneDockPos[0], phoneDockPos[1], 22.8 + zPhoneLift];
  const phoneNormal: V3 = [0.24, -0.94, 0.24];
  const phonePlane = planeOf(phoneOrigin, phoneNormal, [0.94, 0.24, 0]);
  const phoneChassis = chamferPlate(phonePlane, roundedRect(23.2, 41.5, 3.3, 0, 0, 5), -1.7, 1.8, 0.6);
  const phoneOledBezel = chamferPlate(phonePlane, roundedRect(20.6, 38.6, 2.4, 0, 0, 5), 1.65, 2.45, 0.25);

  const volumeRocker = chamferPlate(
    planeOf(pointOn(phonePlane, 11.8, 7.5, 0), phonePlane.u, phonePlane.n),
    roundedRect(1.5, 7.2, 0.45),
    -0.5,
    0.75,
    0.2,
  );
  const powerButton = chamferPlate(
    planeOf(pointOn(phonePlane, 11.8, -1.8, 0), phonePlane.u, phonePlane.n),
    roundedRect(1.5, 4.0, 0.45),
    -0.5,
    0.85,
    0.2,
  );

  const screenUiPlane = {
    origin: pointOn(phonePlane, -9.6, 18.2, 2.52),
    u: scale(phonePlane.u, 0.114),
    v: scale(phonePlane.v, -0.114),
    n: phonePlane.n,
  };
  const screenSvgTransform = planeScreenMatrix(cam, screenUiPlane, 0, ax);

  if (ex > 0) {
    const pA = S([phoneDockPos[0], phoneDockPos[1], 6.6]);
    const pB = S([phoneDockPos[0], phoneDockPos[1], 14 + zPhoneLift]);
    push(26, `<path class="rig-axis" d="M${n1(pA[0])} ${n1(pA[1])}L${n1(pB[0])} ${n1(pB[1])}"/>`);
  }

  push(
    32,
    drawMesh(phoneChassis, cam, { material: "alu", finish: "metal", shine: true }) +
      drawMesh(volumeRocker, cam, { material: "steel", finish: "metal" }) +
      drawMesh(powerButton, cam, { material: "cobalt", finish: "metal", shine: true }) +
      drawMesh(phoneOledBezel, cam, { material: "obsidian", finish: "glass", shine: true }),
  );

  // 4. CENTER STAGE: Gyroscopic PhoneBridge (:4097) + Lifting Sapphire Vault revealing Inner Crypto Key
  const bridgeOuterGear = plate(
    floorPlane([bridgePos[0], bridgePos[1], 3.4 + zVaultLift * 0.18]),
    { outer: gearOutline(16, 10.8, Math.PI / 16) },
    0,
    2.8,
  );
  const bridgeInnerRotor = plate(
    floorPlane([bridgePos[0], bridgePos[1], 6.2 + zVaultLift * 0.34]),
    { outer: gearOutline(12, 7.6, Math.PI / 12) },
    0,
    2.2,
  );
  const vaultPedestal = chamferPlate(
    floorPlane([bridgePos[0], bridgePos[1], 8.4 + zVaultLift * 0.48]),
    regularPolygon(8, 8.6, 0, 0, Math.PI / 8),
    0,
    2.5,
    0.45,
  );
  const innerKeyCartridge = chamferPlate(
    floorPlane([bridgePos[0], bridgePos[1], 10.9 + zVaultLift * 0.56]),
    regularPolygon(6, 4.5, 0, 0, Math.PI / 6),
    0,
    5.6,
    0.55,
  );
  const vaultSapphireDome = chamferPlate(
    floorPlane([bridgePos[0], bridgePos[1], 11.4 + zVaultLift * 1.15]),
    regularPolygon(6, 8.0, 0, 0, Math.PI / 6),
    0,
    8.2,
    0.95,
  );
  const vaultCrownCap = chamferPlate(
    floorPlane([bridgePos[0], bridgePos[1], 19.6 + zVaultLift * 1.25]),
    regularPolygon(6, 5.2, 0, 0, Math.PI / 6),
    0,
    2.4,
    0.48,
  );

  const centerMaterial =
    state.mode === "mcp"
      ? "amber"
      : state.mode === "proot"
        ? "teal"
        : "cobalt";

  if (ex > 0) {
    const pA = S([bridgePos[0], bridgePos[1], 3.4]);
    const pB = S([bridgePos[0], bridgePos[1], 22.8 + zVaultLift * 1.25]);
    push(38, `<path class="rig-axis" d="M${n1(pA[0])} ${n1(pA[1])}L${n1(pB[0])} ${n1(pB[1])}"/>`);
  }

  push(
    42,
    drawMesh(bridgeOuterGear, cam, { material: centerMaterial, finish: "metal", shine: true }) +
      drawMesh(bridgeInnerRotor, cam, { material: "steel", finish: "metal" }) +
      drawMesh(vaultPedestal, cam, { material: "obsidian", finish: "metal" }) +
      drawMesh(innerKeyCartridge, cam, { material: "amber", finish: "metal", shine: true }) +
      drawMesh(vaultSapphireDome, cam, { material: "glass", finish: "glass", shine: true }) +
      drawMesh(vaultCrownCap, cam, { material: centerMaterial, finish: "metal", shine: true }),
  );

  // 5. RIGHT STAGE: Ubuntu 24.04.5 PRoot Substrate + Quad Pillars + OpenCode v1.19.4 Fin Tower
  const rootfsBase = chamferPlate(
    floorPlane([prootPos[0], prootPos[1], 3.4]),
    roundedRect(36, 28, 3.4),
    0,
    4.8,
    0.65,
  );
  const siliconProcDie = chamferPlate(
    floorPlane([prootPos[0] - 8.0, prootPos[1] + 5.5, 8.2]),
    roundedRect(11.5, 9.0, 1.5),
    0,
    2.6,
    0.4,
  );
  const prootExecChip = chamferPlate(
    floorPlane([prootPos[0] + 6.5, prootPos[1] + 5.5, 8.2]),
    roundedRect(12.5, 9.0, 1.5),
    0,
    2.6,
    0.4,
  );
  const tallocBridgeBar = chamferPlate(
    floorPlane([prootPos[0] - 2.5, prootPos[1] - 5.5, 8.2]),
    roundedRect(18.5, 7.6, 1.4),
    0,
    2.4,
    0.35,
  );
  const entropyCap = chamferPlate(
    floorPlane([prootPos[0] + 11.2, prootPos[1] - 5.5, 8.2]),
    roundedRect(6.2, 7.4, 1.3),
    0,
    3.0,
    0.35,
  );

  push(
    48,
    contactShadow(rootfsBase, cam, shadowVector(cam, 1.2)) +
      drawMesh(rootfsBase, cam, { material: "slate", finish: "metal" }) +
      drawMesh(siliconProcDie, cam, {
        material: state.mode === "proot" ? "teal" : "cobalt",
        finish: "metal",
        shine: true,
      }) +
      drawMesh(prootExecChip, cam, { material: "steel", finish: "metal" }) +
      drawMesh(tallocBridgeBar, cam, { material: "obsidian", finish: "metal" }) +
      drawMesh(entropyCap, cam, { material: "amber", finish: "metal", shine: true }),
  );

  // Quad Brushed Alloy Pillars
  const zUpperDeck = 13.8 + zEngineLift;
  const pillars: P2[] = [
    [-15, -11],
    [15, -11],
    [15, 11],
    [-15, 11],
  ];
  let pillarSvg = "";
  for (const [px, py] of pillars) {
    const col = turned(
      [prootPos[0] + px, prootPos[1] + py, 8.2],
      [0, 0, 1],
      [
        [0, 1.35],
        [zUpperDeck - 8.2, 1.35],
      ],
      14,
    );
    pillarSvg += drawMesh(col, cam, { material: "alloy", finish: "metal" });
  }
  push(54, pillarSvg);

  // Upper OpenCode Engine Deck + 6 Cooling Fins + Active Beacon
  const upperDeckMesh = chamferPlate(
    floorPlane([prootPos[0], prootPos[1], zUpperDeck]),
    roundedRect(36, 28, 3.6),
    0,
    2.8,
    0.65,
  );
  const opencodeHousing = chamferPlate(
    floorPlane([prootPos[0] - 4.0, prootPos[1] - 4.2, zUpperDeck + 2.8]),
    roundedRect(21.5, 13.5, 2.1),
    0,
    6.0,
    0.75,
  );
  const coolingFins = [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5]
    .map((fx) =>
      drawMesh(
        chamferPlate(
          floorPlane([prootPos[0] - 4.0 + fx, prootPos[1] - 4.2, zUpperDeck + 8.8]),
          roundedRect(1.65, 10.8, 0.35),
          0,
          1.5,
          0.18,
        ),
        cam,
        { material: "alloy", finish: "metal" },
      ),
    )
    .join("");

  const engineBeacon = chamferPlate(
    floorPlane([prootPos[0] + 12.2, prootPos[1] - 4.2, zUpperDeck + 2.8]),
    roundedRect(7.4, 11.0, 1.7),
    0,
    4.8,
    0.45,
  );
  const beaconMat =
    state.mode === "proot"
      ? "teal"
      : state.mode === "mcp"
        ? "amber"
        : "cobalt";

  const deckPl = floorPlane([prootPos[0] - 15.5, prootPos[1] + 10.6, zUpperDeck + 2.9]);
  const deckUiPlane = {
    origin: deckPl.origin,
    u: scale(deckPl.u, 0.125),
    v: scale(deckPl.v, -0.125),
    n: deckPl.n,
  };
  const deckScreenTransform = planeScreenMatrix(cam, deckUiPlane, 0, ax);

  push(
    68,
    contactShadow(upperDeckMesh, cam, shadowVector(cam, 1.1)) +
      drawMesh(upperDeckMesh, cam, { material: "alu", finish: "metal" }) +
      gridOnDeck(cam, [prootPos[0], prootPos[1], 0], 32, 24, zUpperDeck + 2.8, 7) +
      fastenersOnRect(cam, [prootPos[0], prootPos[1], 0], 15, 11, zUpperDeck + 2.8) +
      drawMesh(opencodeHousing, cam, { material: "slate", finish: "metal" }) +
      coolingFins +
      drawMesh(engineBeacon, cam, { material: beaconMat, finish: "metal", shine: true }),
  );

  if (ex > 0) {
    const pA = S([prootPos[0], prootPos[1], 8.2]);
    const pB = S([prootPos[0], prootPos[1], zUpperDeck]);
    push(62, `<path class="rig-axis" d="M${n1(pA[0])} ${n1(pA[1])}L${n1(pB[0])} ${n1(pB[1])}"/>`);
  }

  layers.sort((a, b) => a.key - b.key);
  const staticSvg = layers.map((l) => l.svg).join("");

  // Chamfered 3D Hexagon & Octagon Shuttles at World Origin [0,0,0]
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

  // Cleanly separated callout anchors matching -68deg azimuth studio perspective
  const phoneAnchorWorld: V3 = [phoneDockPos[0] - 2, phoneDockPos[1] + 5, 42.5 + zPhoneLift];
  const bridgeAnchorWorld: V3 = [bridgePos[0], bridgePos[1], 22.0 + zVaultLift * 1.25];
  const opencodeAnchorWorld: V3 = [prootPos[0] - 2, prootPos[1] - 2, zUpperDeck + 11.5];
  const prootAnchorWorld: V3 = [prootPos[0] + 6, prootPos[1] - 16, 2.2];

  return {
    staticSvg,
    screenSvgTransform,
    deckScreenTransform,
    shuttleC2sSvg,
    shuttleS2cSvg,
    originScreen: S([0, 0, 0]),
    anchors: {
      phoneTag: S(phoneAnchorWorld),
      bridgeTag: S(bridgeAnchorWorld),
      prootTag: S(prootAnchorWorld),
      opencodeTag: S(opencodeAnchorWorld),
      c2sPhoneToBridge,
      c2sBridgeToProot,
      s2cProotToBridge,
      s2cBridgeToPhone,
    },
  };
}
