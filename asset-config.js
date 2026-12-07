/* Swap approved visual exports here without changing interaction rules. */
window.DCD_ASSETS = Object.freeze({
  poster: "assets/figma-current/hd/posterA.png",
  opening: "assets/figma-current/hd/posterA.png",
  posterAlternate: "assets/figma-current/hd/posterB.png",
  posterResult: "assets/figma-current/hd/posterResult-updated.png",
  openingBreakVideo: null, // Set when the approved rupture motion file exists.
  openingLastFrame: "assets/motion/blister_3_to_5_one_shot_last.png?v=dome-20261207",
  blisterPingpong: "assets/motion/blister_3_to_5_1_23_pingpong.gif?v=dome-2500-20261207",
  blisterPingpongFirst: "assets/motion/blister_3_to_5_1_23_pingpong_first.png?v=dome-20261207",
  blisterOneShot: "assets/motion/blister_3_to_5_one_shot.gif?v=dome-accelerated-fall-20261207",
  blisterOneShotFirst: "assets/motion/blister_3_to_5_one_shot_first.png?v=dome-20261207",
  blisterOneShotLast: "assets/motion/blister_3_to_5_one_shot_last.png?v=dome-20261207",
  workbenchBackground: "assets/figma-render/workbench-bg@2x.png",
  workbenchPack: "assets/figma-current/hd/web04-visible-figma-graded-crop-2x.png",
  workbenchTray: "assets/figma-current/hd/web04-tray-figma-adjusted-2x.png",
  packClearBack: "assets/figma-current/hd/web04-pack-clear-current.png",
  packClearFront: "assets/figma-current/blister-clear-front-figma.png",
  packFoil: "assets/figma-current/blister-foil-figma.png",
  conveyor: "assets/figma-current/conveyor-figma.png",
  machine: "assets/figma-current/machine-figma.png",
  clipboard: "assets/figma/ae06f.png",
  consentClipboardBase: "assets/figma/ae06f.png",
  orangeBottle: "assets/figma-current/hd/orange-flask-figma-adjusted-2x.png",
  purpleBottle: "assets/figma-current/hd/purple-flask-figma-adjusted-2x.png",
  syringeBarrel: "assets/figma-current/hd/syringe-barrel-newweb7-graded-3x.png",
  syringePlunger: "assets/figma-current/hd/syringe-plunger-newweb7-graded-3x.png",
  syringeLiquidOrange: "assets/figma-current/hd/liquidOrange-figma2x.png",
  syringeLiquidPurple: "assets/figma-current/hd/liquidPurple-figma2x.png",
  syringeGuideCore: "assets/figma-current/hd/guide-hand-figma-new05-2x.png",
  arPackBack: "assets/figma-current/hd/ar-overlap-foil-0.png",
  arPackClear: "assets/figma-current/hd/ar-overlap-front-0.png",
  arPackOpenFront: "assets/figma-current/hd/ar-pack-open-front.png",
  arPackOpenFoil: "assets/figma-current/hd/ar-pack-open-foil.png",
  arPackCrumpled: "assets/figma-current/hd/ar-blister-crumpled-figma-aligned.png",
  arPackRipped: "assets/figma-current/hd/ar-blister-ripped-figma-aligned.png",
  arOverlayFoilStates: ["assets/figma-current/hd/ar-overlap-foil-0.png","assets/figma-current/hd/ar-overlap-foil-1.png","assets/figma-current/hd/ar-overlap-foil-2.png"],
  arOverlayFrontStates: ["assets/figma-current/hd/ar-overlap-front-0.png","assets/figma-current/hd/ar-overlap-front-1.png","assets/figma-current/hd/ar-overlap-front-2.png"],
  arBackground: "assets/figma-current/hd/ar-background-figma.png",
  arFaceRing: "assets/figma-current/hd/ar-face-ring.svg",
  gestureHand: "assets/figma-current/hd/gesture-hand-try-webguide-2x.png",
  figure: (kind, state, view = "front") => `assets/figures-v2/doll-${String(kind).padStart(2, "0")}-level-${String(state).padStart(2, "0")}-${view}.png`
});
window.DCD_MOTION = Object.freeze({
  introMs: 1550,
  blisterPingpongMs: 2500, // Accelerated squeeze 1240ms; uniform reverse 1260ms
  blisterOneShotMs: 1500, // 17 frames; rupture at 680ms
  blisterRuptureImpactMs: 680, // After squeeze phase, before final foil tear
  rotateGuideMs: 3000,
  injectionMs: 1040, // Match injection cue: 1.48–2.52s (1040ms).
  packingSlideMs: 860,
  ejectionMs: 1950,
  turnMs: 1050,
  pageCurlMs: 600,
  clipboardRiseMs: 650,
  consentMoveMs: 900
});
