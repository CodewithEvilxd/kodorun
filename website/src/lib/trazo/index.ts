// Sourced directly from GitHub: AdityaKodez/trazo (MIT License)
// Imported directly from cloned repository source without npm package install.
export type { StickerDef, StickerLayer, StickerCategory } from "./core";
export type { StickerProps } from "./scribble";
export { Sticker, createStickerComponent, TrazoCrayonUnderline } from "./scribble";
export * from "./stickers";

import { createStickerComponent } from "./scribble";
import {
  crtMonitorDef,
  mechanicalKeyboardDef,
  wiredMouseDef,
  floppyDiskDef,
  curlyArrowDef,
  loopArrowOrangeDef,
  downArrowDef,
  wavyUnderlineDef,
  paperPlaneDef,
  spiralDef,
  squareSpiralDef,
  loopRibbonDef,
  zigzagScribbleDef,
  verticalZigzagDef,
  peachCoilDef,
  skyCoilDef,
  dottedTrailDef,
  diamondDef,
  asteriskDef,
  lightningBoltDef,
  rocketDef,
  checkmarkDef,
  cornerBracketsDef,
  flowerCatDef,
  cheeringCatDef,
  sleepyFoxDef,
  tornMaskingTapeDef,
  coralKeyDef,
  mintGemDef,
  xpBadgeDef,
  speechBubbleDef,
  sparkleFourDef,
  sunBurstDef,
  icedCoffeeDef,
  headphonesDef,
  huggingCatsDef,
  exclamationMarkDef,
  sixStarDef,
  crosshairBurstDef,
  starOutlineDef,
  tripleZigzagDef,
  puffyCloudDef,
  handDrawnXDef,
  mapPinDef,
} from "./stickers";

export const TrazoCrtMonitor = createStickerComponent(crtMonitorDef);
export const TrazoKeyboard = createStickerComponent(mechanicalKeyboardDef);
export const TrazoMouse = createStickerComponent(wiredMouseDef);
export const TrazoFloppyDisk = createStickerComponent(floppyDiskDef);
export const TrazoCurlyArrow = createStickerComponent(curlyArrowDef);
export const TrazoLoopArrow = createStickerComponent(loopArrowOrangeDef);
export const TrazoDownArrow = createStickerComponent(downArrowDef);
export const TrazoWavyUnderline = createStickerComponent(wavyUnderlineDef);
export const TrazoPaperPlane = createStickerComponent(paperPlaneDef);
export const TrazoSpiral = createStickerComponent(spiralDef);
export const TrazoSquareSpiral = createStickerComponent(squareSpiralDef);
export const TrazoLoopRibbon = createStickerComponent(loopRibbonDef);
export const TrazoZigzagScribble = createStickerComponent(zigzagScribbleDef);
export const TrazoVerticalZigzag = createStickerComponent(verticalZigzagDef);
export const TrazoPeachCoil = createStickerComponent(peachCoilDef);
export const TrazoSkyCoil = createStickerComponent(skyCoilDef);
export const TrazoDottedTrail = createStickerComponent(dottedTrailDef);
export const TrazoDiamond = createStickerComponent(diamondDef);
export const TrazoAsterisk = createStickerComponent(asteriskDef);
export const TrazoLightningBolt = createStickerComponent(lightningBoltDef);
export const TrazoRocket = createStickerComponent(rocketDef);
export const TrazoCheckmark = createStickerComponent(checkmarkDef);
export const TrazoCornerBrackets = createStickerComponent(cornerBracketsDef);
export const TrazoFlowerCat = createStickerComponent(flowerCatDef);
export const TrazoCheeringCat = createStickerComponent(cheeringCatDef);
export const TrazoSleepyFox = createStickerComponent(sleepyFoxDef);
export const TrazoTape = createStickerComponent(tornMaskingTapeDef);
export const TrazoCoralKey = createStickerComponent(coralKeyDef);
export const TrazoMintGem = createStickerComponent(mintGemDef);
export const TrazoXpBadge = createStickerComponent(xpBadgeDef);
export const TrazoSpeechBubble = createStickerComponent(speechBubbleDef);
export const TrazoSparkleFour = createStickerComponent(sparkleFourDef);
export const TrazoSunBurst = createStickerComponent(sunBurstDef);
export const TrazoIcedCoffee = createStickerComponent(icedCoffeeDef);
export const TrazoHeadphones = createStickerComponent(headphonesDef);
export const TrazoHuggingCats = createStickerComponent(huggingCatsDef);
export const TrazoExclamationMark = createStickerComponent(exclamationMarkDef);
export const TrazoSixStar = createStickerComponent(sixStarDef);
export const TrazoCrosshairBurst = createStickerComponent(crosshairBurstDef);
export const TrazoStarOutline = createStickerComponent(starOutlineDef);
export const TrazoTripleZigzag = createStickerComponent(tripleZigzagDef);
export const TrazoPuffyCloud = createStickerComponent(puffyCloudDef);
export const TrazoHandDrawnX = createStickerComponent(handDrawnXDef);
export const TrazoMapPin = createStickerComponent(mapPinDef);

/** Complete Trazo hand-drawn arrow & doodle catalog for showcase strips. */
export const TRAZO_ARROWS_CATALOG = [
  curlyArrowDef,
  loopArrowOrangeDef,
  downArrowDef,
  dottedTrailDef,
  wavyUnderlineDef,
  loopRibbonDef,
  spiralDef,
  squareSpiralDef,
  zigzagScribbleDef,
  verticalZigzagDef,
  peachCoilDef,
  skyCoilDef,
  paperPlaneDef,
] as const;
