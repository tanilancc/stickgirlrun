// Seeded, deterministic level generator. A level is plain data:
//   segments  — runs of ground {x0, x1, y}; anything between segments is a pit
//   obstacles — static things {kind: 'solid'|'hazard'|'over', skin, x, y, w, h}
//   movers    — hazards whose position is a pure function of distance travelled (d)
//   coins / pickups / decor
// Every hazard is placed from the runner's real jump arc at the speed it will be met,
// so coin trails double as hints for when to jump.

import { mulberry32, pick } from './rng.js';
import { GROUND_Y, JUMP, airTimeTo, jumpHeightAt } from './config.js';
import { clamp, lerp } from './util.js';

export const MAX_OB_W = 260;

export const SKINS = {
  // low: jump over (solid ones can be landed on)
  log: { kind: 'solid', w: [76, 110], h: [30, 38] },
  haybale: { kind: 'solid', w: [58, 70], h: [40, 46] },
  rock: { kind: 'solid', w: [46, 72], h: [28, 40] },
  fence: { kind: 'hazard', w: [62, 92], h: [36, 42] },
  stump: { kind: 'solid', w: [40, 52], h: [32, 42] },
  trunk: { kind: 'solid', w: [96, 140], h: [32, 40] },
  cactus: { kind: 'hazard', w: [30, 38], h: [50, 62] },
  vent: { kind: 'solid', w: [40, 58], h: [30, 40] },
  acunit: { kind: 'solid', w: [62, 80], h: [40, 46] },
  crate: { kind: 'solid', w: [46, 52], h: [46, 52] },
  barrels: { kind: 'solid', w: [52, 64], h: [40, 46] },
  drift: { kind: 'solid', w: [74, 110], h: [26, 36] },
  iceblock: { kind: 'solid', w: [44, 58], h: [36, 46] },
  // tall: jump onto
  bales: { kind: 'solid', w: [116, 170], h: [80, 88] },
  boulderBig: { kind: 'solid', w: [96, 130], h: [72, 86] },
  mesaBlock: { kind: 'solid', w: [130, 220], h: [72, 92] },
  chimney: { kind: 'solid', w: [52, 70], h: [82, 96] },
  crates2: { kind: 'solid', w: [98, 106], h: [92, 100] },
  container: { kind: 'solid', w: [150, 200], h: [86, 96] },
  rockSnow: { kind: 'solid', w: [100, 160], h: [74, 90] },
  // overhead: slide under. h is the thickness of the blocking part.
  branch: { kind: 'over', w: [80, 130], h: [44, 60] },
  fallen: { kind: 'over', w: [100, 150], h: [34, 42] },
  timber: { kind: 'over', w: [44, 60], h: [30, 36] },
  laundry: { kind: 'over', w: [100, 170], h: [52, 64] },
  pipe: { kind: 'over', w: [120, 220], h: [26, 32] },
  icebeam: { kind: 'over', w: [100, 160], h: [38, 48] },

  // ---- chapter 2: round the world
  pots: { kind: 'solid', w: [50, 66], h: [38, 46] },
  sheaf: { kind: 'solid', w: [44, 58], h: [36, 46] },
  basket: { kind: 'solid', w: [42, 54], h: [30, 40] },
  bamboofence: { kind: 'hazard', w: [62, 90], h: [36, 42] },
  column: { kind: 'solid', w: [72, 110], h: [32, 40] },
  stoneBlock: { kind: 'solid', w: [50, 70], h: [36, 46] },
  planter: { kind: 'solid', w: [56, 76], h: [30, 40] },
  bench: { kind: 'solid', w: [70, 92], h: [34, 40] },
  thorn: { kind: 'hazard', w: [50, 70], h: [40, 50] },
  drum: { kind: 'solid', w: [50, 64], h: [40, 46] },
  giftboxes: { kind: 'solid', w: [50, 62], h: [38, 46] },
  ruinBlock: { kind: 'solid', w: [110, 180], h: [76, 92] },
  strawstack: { kind: 'solid', w: [90, 130], h: [78, 90] },
  stepBlock: { kind: 'solid', w: [120, 180], h: [78, 94] },
  wellhead: { kind: 'solid', w: [72, 92], h: [74, 88] },
  termite: { kind: 'solid', w: [70, 100], h: [80, 96] },
  stallTall: { kind: 'solid', w: [110, 150], h: [80, 94] },
  awning: { kind: 'over', w: [90, 150], h: [40, 54] },
  bamboo: { kind: 'over', w: [100, 170], h: [30, 40] },
  lintel: { kind: 'over', w: [70, 120], h: [34, 46] },
  roots: { kind: 'over', w: [70, 110], h: [46, 60] },
  cafeAwning: { kind: 'over', w: [100, 160], h: [34, 46] },
  acacia: { kind: 'over', w: [100, 160], h: [40, 56] },
  lanternString: { kind: 'over', w: [110, 190], h: [30, 40] },

  // ---- chapter 3: under open skies
  beehive: { kind: 'solid', w: [46, 58], h: [40, 48] },
  wheelbarrow: { kind: 'solid', w: [70, 92], h: [34, 42] },
  lavBundle: { kind: 'solid', w: [54, 70], h: [34, 42] },
  stoneWall: { kind: 'solid', w: [80, 120], h: [32, 40] },
  basalt: { kind: 'solid', w: [50, 74], h: [30, 42] },
  pumice: { kind: 'solid', w: [44, 60], h: [32, 40] },
  mossLog: { kind: 'solid', w: [90, 130], h: [32, 40] },
  fernClump: { kind: 'hazard', w: [52, 70], h: [38, 46] },
  pumpkins: { kind: 'solid', w: [56, 76], h: [34, 44] },
  cairn: { kind: 'solid', w: [40, 54], h: [40, 50] },
  cart: { kind: 'solid', w: [120, 170], h: [78, 92] },
  lavCart: { kind: 'solid', w: [120, 160], h: [78, 92] },
  basaltColumns: { kind: 'solid', w: [100, 160], h: [78, 94] },
  giantStump: { kind: 'solid', w: [100, 140], h: [78, 94] },
  logPile: { kind: 'solid', w: [110, 160], h: [76, 90] },
  bigCairn: { kind: 'solid', w: [90, 130], h: [78, 92] },
  blossomBranch: { kind: 'over', w: [90, 140], h: [44, 58] },
  grapeArbor: { kind: 'over', w: [100, 160], h: [34, 44] },
  lavaArch: { kind: 'over', w: [90, 140], h: [38, 50] },
  hangingMoss: { kind: 'over', w: [90, 140], h: [40, 54] },
  mapleBranch: { kind: 'over', w: [90, 140], h: [44, 58] },
  starRope: { kind: 'over', w: [110, 180], h: [28, 38] },

  // ---- chapter 4: down to the sea
  saltPile: { kind: 'solid', w: [54, 74], h: [32, 42] },
  saltBlocks: { kind: 'solid', w: [50, 66], h: [38, 48] },
  sandcastle: { kind: 'solid', w: [56, 76], h: [34, 44] },
  cooler: { kind: 'solid', w: [50, 64], h: [34, 42] },
  surfboards: { kind: 'hazard', w: [40, 56], h: [50, 62] },
  crabTrap: { kind: 'solid', w: [48, 62], h: [34, 42] },
  ropeCoil: { kind: 'solid', w: [50, 64], h: [28, 36] },
  canoe: { kind: 'solid', w: [110, 150], h: [30, 38] },
  caveRock: { kind: 'solid', w: [50, 74], h: [30, 42] },
  crystals: { kind: 'hazard', w: [44, 64], h: [40, 52] },
  lobsterPots: { kind: 'solid', w: [54, 70], h: [40, 48] },
  netPile: { kind: 'solid', w: [60, 84], h: [30, 38] },
  driftwood: { kind: 'solid', w: [96, 140], h: [30, 38] },
  saltStack: { kind: 'solid', w: [110, 160], h: [78, 92] },
  lifeguard: { kind: 'solid', w: [100, 140], h: [80, 94] },
  stiltHut: { kind: 'solid', w: [110, 150], h: [80, 94] },
  caveColumn: { kind: 'solid', w: [100, 150], h: [78, 94] },
  baitShed: { kind: 'solid', w: [110, 150], h: [80, 94] },
  dune: { kind: 'solid', w: [130, 190], h: [76, 90] },
  pennants: { kind: 'over', w: [110, 180], h: [28, 38] },
  parasol: { kind: 'over', w: [90, 140], h: [36, 48] },
  mangroveRoots: { kind: 'over', w: [90, 140], h: [44, 58] },
  stalactites: { kind: 'over', w: [90, 150], h: [40, 54] },
  dryNets: { kind: 'over', w: [100, 160], h: [40, 54] },
  driftArch: { kind: 'over', w: [90, 140], h: [36, 48] },

  // ---- chapter 5: home again
  sinterMound: { kind: 'solid', w: [54, 74], h: [32, 42] },
  geyserVent: { kind: 'hazard', w: [46, 62], h: [36, 46] },
  bambooBundle: { kind: 'solid', w: [60, 84], h: [34, 42] },
  bambooStumps: { kind: 'hazard', w: [48, 66], h: [36, 46] },
  rockStack: { kind: 'solid', w: [42, 56], h: [40, 50] },
  sage: { kind: 'hazard', w: [50, 68], h: [36, 44] },
  tulipCrate: { kind: 'solid', w: [50, 66], h: [36, 44] },
  bicycle: { kind: 'hazard', w: [60, 76], h: [40, 48] },
  iceChunk: { kind: 'solid', w: [50, 72], h: [34, 44] },
  picnicBasket: { kind: 'solid', w: [46, 58], h: [30, 38] },
  sinterTerrace: { kind: 'solid', w: [120, 170], h: [78, 92] },
  bambooPlatform: { kind: 'solid', w: [110, 150], h: [80, 94] },
  mesaStep: { kind: 'solid', w: [120, 180], h: [78, 94] },
  tulipCart: { kind: 'solid', w: [110, 150], h: [78, 92] },
  serac: { kind: 'solid', w: [100, 150], h: [80, 94] },
  trailArch: { kind: 'over', w: [90, 140], h: [34, 46] },
  leaningBamboo: { kind: 'over', w: [100, 160], h: [28, 38] },
  sandArch: { kind: 'over', w: [90, 140], h: [38, 50] },
  flowerArch: { kind: 'over', w: [90, 140], h: [36, 48] },
  iceArch: { kind: 'over', w: [90, 140], h: [38, 50] },
  // chapter 3, the way down
  woodpile: { kind: 'solid', w: [60, 82], h: [34, 44] },
  snakeFence: { kind: 'hazard', w: [64, 90], h: [36, 44] },
  scree: { kind: 'solid', w: [56, 80], h: [30, 40] },
  chainPosts: { kind: 'hazard', w: [56, 76], h: [40, 48] },
  upturnedBoat: { kind: 'solid', w: [90, 130], h: [30, 38] },
  snag: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  woodStack: { kind: 'solid', w: [110, 150], h: [78, 92] },
  ladderRock: { kind: 'solid', w: [110, 160], h: [80, 94] },
  jetty: { kind: 'solid', w: [130, 180], h: [76, 90] },
  bellArch: { kind: 'over', w: [100, 150], h: [34, 46] },
  overhang: { kind: 'over', w: [100, 160], h: [40, 54] },
  pineBough: { kind: 'over', w: [100, 150], h: [40, 52] },
  // chapter 25
  jackOLanterns: { kind: 'solid', w: [60, 78], h: [36, 44] },
  thornHedge: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  leaningCrates: { kind: 'solid', w: [58, 76], h: [36, 44] },
  ironRailings: { kind: 'hazard', w: [52, 70], h: [42, 52] },
  trunkChest: { kind: 'solid', w: [62, 80], h: [34, 42] },
  candelabra: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  hatBoxes: { kind: 'solid', w: [58, 76], h: [36, 44] },
  knittingNeedles: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  sockStones: { kind: 'solid', w: [60, 78], h: [36, 44] },
  spikyHolly: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  candyBuckets: { kind: 'solid', w: [62, 80], h: [34, 42] },
  sparklerRow: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  giantPumpkin: { kind: 'solid', w: [130, 170], h: [78, 92] },
  crookedCart: { kind: 'solid', w: [130, 170], h: [78, 92] },
  oldPiano: { kind: 'solid', w: [120, 160], h: [80, 94] },
  oldWardrobe: { kind: 'solid', w: [120, 160], h: [80, 94] },
  sockMonument: { kind: 'solid', w: [120, 160], h: [80, 94] },
  bigCauldron: { kind: 'solid', w: [130, 170], h: [78, 92] },
  scarecrowArm: { kind: 'over', w: [110, 170], h: [32, 42] },
  crookedSign: { kind: 'over', w: [110, 160], h: [30, 40] },
  cobwebSwag: { kind: 'over', w: [110, 160], h: [30, 40] },
  rafterBeam: { kind: 'over', w: [110, 170], h: [32, 42] },
  weepingBranch: { kind: 'over', w: [110, 170], h: [32, 42] },
  pumpkinGarland: { kind: 'over', w: [110, 160], h: [30, 40] },
  // chapter 24
  toyBlocks: { kind: 'solid', w: [58, 76], h: [36, 44] },
  pencilPoints: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  woodenWagon: { kind: 'solid', w: [60, 78], h: [36, 44] },
  jacks: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  studBricks: { kind: 'solid', w: [62, 80], h: [34, 42] },
  pushPins: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  teaSet: { kind: 'solid', w: [60, 78], h: [36, 44] },
  hairbrush: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  lostSlipper: { kind: 'solid', w: [62, 80], h: [34, 42] },
  combTeeth: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  toyDrum: { kind: 'solid', w: [58, 76], h: [36, 44] },
  crayonPoints: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  bookStack: { kind: 'solid', w: [120, 160], h: [80, 94] },
  toyEngine: { kind: 'solid', w: [130, 170], h: [78, 92] },
  blockTower: { kind: 'solid', w: [120, 160], h: [80, 94] },
  dollBed: { kind: 'solid', w: [130, 170], h: [78, 92] },
  shoeBox: { kind: 'solid', w: [130, 170], h: [78, 92] },
  toyBox: { kind: 'solid', w: [120, 160], h: [80, 94] },
  bookLean: { kind: 'over', w: [110, 170], h: [32, 42] },
  toyBridge: { kind: 'over', w: [110, 170], h: [32, 42] },
  blockArch: { kind: 'over', w: [110, 160], h: [30, 40] },
  curtainSwag: { kind: 'over', w: [110, 160], h: [30, 40] },
  bedSlat: { kind: 'over', w: [110, 170], h: [32, 42] },
  paperChain: { kind: 'over', w: [110, 160], h: [30, 40] },
  // chapter 23
  gumdrops: { kind: 'solid', w: [62, 80], h: [34, 42] },
  candyCanes: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  chocoBar: { kind: 'solid', w: [60, 78], h: [36, 44] },
  chocoDrops: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  gingerCookies: { kind: 'solid', w: [58, 76], h: [36, 44] },
  peppermintFence: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  marshmallows: { kind: 'solid', w: [62, 80], h: [34, 42] },
  rockCandy: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  gummyBears: { kind: 'solid', w: [60, 78], h: [36, 44] },
  jellySpikes: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  macarons: { kind: 'solid', w: [58, 76], h: [36, 44] },
  birthdayCandles: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  cupcakeStack: { kind: 'solid', w: [120, 160], h: [80, 94] },
  fudgeBlock: { kind: 'solid', w: [120, 160], h: [80, 94] },
  gingerHouse: { kind: 'solid', w: [130, 170], h: [78, 92] },
  flossTower: { kind: 'solid', w: [120, 160], h: [80, 94] },
  jellyBlock: { kind: 'solid', w: [120, 160], h: [80, 94] },
  cakeTier: { kind: 'solid', w: [130, 170], h: [78, 92] },
  licoriceRope: { kind: 'over', w: [110, 160], h: [30, 40] },
  waferBridge: { kind: 'over', w: [110, 170], h: [32, 42] },
  icingAwning: { kind: 'over', w: [110, 160], h: [30, 40] },
  candyRainbow: { kind: 'over', w: [110, 170], h: [32, 42] },
  gummyWorm: { kind: 'over', w: [110, 160], h: [30, 40] },
  frostingBridge: { kind: 'over', w: [110, 170], h: [32, 42] },
  // chapter 22
  cycadClump: { kind: 'solid', w: [58, 76], h: [36, 44] },
  thornBush: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  grassTussock: { kind: 'solid', w: [62, 80], h: [34, 42] },
  bonePile: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  oldBones: { kind: 'solid', w: [62, 80], h: [34, 42] },
  tarBubbles: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  riverStones: { kind: 'solid', w: [60, 78], h: [36, 44] },
  reedBed: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  eggClutch: { kind: 'solid', w: [58, 76], h: [36, 44] },
  twigPile: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  cinderHeap: { kind: 'solid', w: [62, 80], h: [34, 42] },
  fumarole: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  mossyLog: { kind: 'solid', w: [130, 170], h: [78, 92] },
  sleepingDino: { kind: 'solid', w: [130, 170], h: [78, 92] },
  tarBoulder: { kind: 'solid', w: [120, 160], h: [80, 94] },
  bigTurtle: { kind: 'solid', w: [130, 170], h: [78, 92] },
  nestMound: { kind: 'solid', w: [120, 160], h: [80, 94] },
  ashCone: { kind: 'solid', w: [120, 160], h: [80, 94] },
  hangingVines: { kind: 'over', w: [110, 160], h: [30, 40] },
  dinoNeck: { kind: 'over', w: [110, 160], h: [32, 42] },
  ribArch: { kind: 'over', w: [110, 170], h: [32, 42] },
  mossTrunk: { kind: 'over', w: [110, 170], h: [32, 42] },
  nestBranch: { kind: 'over', w: [110, 160], h: [30, 40] },
  obsidianArch: { kind: 'over', w: [110, 170], h: [32, 42] },
  // chapter 21
  fuelDrums: { kind: 'solid', w: [58, 76], h: [36, 44] },
  warningCones: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  cloudPuffs: { kind: 'solid', w: [62, 80], h: [34, 42] },
  iceCrystals: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  weatherBalloon: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  toolCase: { kind: 'solid', w: [58, 76], h: [36, 44] },
  antennaSpikes: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  rockCluster: { kind: 'solid', w: [62, 80], h: [34, 42] },
  crystalSpikes: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  moonRocks: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  oldLander: { kind: 'solid', w: [60, 78], h: [36, 44] },
  baseCrates: { kind: 'solid', w: [58, 76], h: [36, 44] },
  crawlerTruck: { kind: 'solid', w: [130, 170], h: [78, 92] },
  cloudTower: { kind: 'solid', w: [120, 160], h: [80, 94] },
  airlockPod: { kind: 'solid', w: [130, 170], h: [78, 92] },
  boulderStack: { kind: 'solid', w: [120, 160], h: [80, 94] },
  moonBoulder: { kind: 'solid', w: [120, 160], h: [80, 94] },
  moonRover: { kind: 'solid', w: [130, 170], h: [78, 92] },
  gantryArm: { kind: 'over', w: [110, 170], h: [32, 42] },
  contrail: { kind: 'over', w: [110, 160], h: [30, 40] },
  solarPanel: { kind: 'over', w: [110, 170], h: [32, 42] },
  asteroidArch: { kind: 'over', w: [110, 170], h: [32, 42] },
  craterLip: { kind: 'over', w: [110, 160], h: [30, 40] },
  tubeBridge: { kind: 'over', w: [110, 160], h: [30, 40] },
  // chapter 20
  creelPots: { kind: 'solid', w: [58, 76], h: [36, 44] },
  urchinPatch: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  pinkBoulder: { kind: 'solid', w: [62, 80], h: [34, 42] },
  jellyDrift: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  brainCoral: { kind: 'solid', w: [60, 78], h: [36, 44] },
  fireCoral: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  treasureChest: { kind: 'solid', w: [58, 76], h: [36, 44] },
  rustyAnchor: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  giantClam: { kind: 'solid', w: [62, 80], h: [34, 42] },
  anemones: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  cableReel: { kind: 'solid', w: [60, 78], h: [36, 44] },
  ventChimney: { kind: 'hazard', w: [52, 70], h: [42, 52] },
  harbourBlocks: { kind: 'solid', w: [120, 160], h: [80, 94] },
  kelpRock: { kind: 'solid', w: [120, 160], h: [80, 94] },
  tableCoral: { kind: 'solid', w: [120, 160], h: [80, 94] },
  wreckBow: { kind: 'solid', w: [130, 170], h: [78, 92] },
  basaltBlock: { kind: 'solid', w: [120, 160], h: [80, 94] },
  stationPod: { kind: 'solid', w: [130, 170], h: [78, 92] },
  mooredKeel: { kind: 'over', w: [110, 170], h: [32, 42] },
  kelpArch: { kind: 'over', w: [110, 160], h: [30, 40] },
  coralArch: { kind: 'over', w: [110, 170], h: [32, 42] },
  fallenMast: { kind: 'over', w: [110, 170], h: [32, 42] },
  rockLedge: { kind: 'over', w: [110, 160], h: [30, 40] },
  airPipe: { kind: 'over', w: [110, 160], h: [30, 40] },
  // chapter 19
  churnStand: { kind: 'solid', w: [58, 76], h: [36, 44] },
  thistleVerge: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  raceBarrier: { kind: 'solid', w: [62, 80], h: [34, 42] },
  trafficCones: { kind: 'hazard', w: [50, 66], h: [40, 50] },
  beeHives: { kind: 'solid', w: [58, 76], h: [36, 44] },
  beanCanes: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  stackedLogs: { kind: 'solid', w: [62, 80], h: [34, 42] },
  rootTangle: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  fuelCans: { kind: 'solid', w: [58, 76], h: [36, 44] },
  gorseBush: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  snackCrates: { kind: 'solid', w: [60, 78], h: [36, 44] },
  speakerPosts: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  balesTrailer: { kind: 'solid', w: [120, 160], h: [80, 94] },
  teamCar: { kind: 'solid', w: [130, 170], h: [78, 92] },
  oldTractor: { kind: 'solid', w: [120, 160], h: [80, 94] },
  rangerHut: { kind: 'solid', w: [120, 160], h: [80, 94] },
  petrolPump: { kind: 'solid', w: [110, 150], h: [80, 94] },
  classicCar: { kind: 'solid', w: [130, 170], h: [78, 92] },
  lowBough: { kind: 'over', w: [110, 170], h: [32, 42] },
  kmBanner: { kind: 'over', w: [110, 170], h: [32, 42] },
  vinePergola: { kind: 'over', w: [110, 160], h: [30, 40] },
  fallenTrunk: { kind: 'over', w: [110, 160], h: [32, 42] },
  railBridge: { kind: 'over', w: [110, 170], h: [32, 42] },
  heightBar: { kind: 'over', w: [110, 160], h: [30, 40] },
  // chapter 18
  popcornCart: { kind: 'solid', w: [60, 78], h: [36, 44] },
  turnstileArms: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  galloperHorse: { kind: 'solid', w: [62, 80], h: [36, 44] },
  twistedPoles: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  circusDrum: { kind: 'solid', w: [58, 76], h: [36, 44] },
  juggleClubs: { kind: 'hazard', w: [50, 66], h: [40, 50] },
  railCrate: { kind: 'solid', w: [58, 76], h: [36, 44] },
  spareRails: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  mirrorFrame: { kind: 'solid', w: [60, 78], h: [34, 42] },
  prismCones: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  duckStall: { kind: 'solid', w: [62, 80], h: [36, 44] },
  rocketRack: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  ticketKiosk: { kind: 'solid', w: [110, 150], h: [80, 94] },
  steamOrgan: { kind: 'solid', w: [120, 160], h: [80, 94] },
  clownCar: { kind: 'solid', w: [130, 170], h: [78, 92] },
  liftHill: { kind: 'solid', w: [120, 170], h: [80, 94] },
  mirrorWall: { kind: 'solid', w: [120, 160], h: [80, 94] },
  wheelCabin: { kind: 'solid', w: [120, 160], h: [80, 94] },
  welcomeArch: { kind: 'over', w: [110, 170], h: [32, 42] },
  carouselCanopy: { kind: 'over', w: [110, 170], h: [32, 42] },
  trapezeBar: { kind: 'over', w: [110, 160], h: [30, 40] },
  coasterTrack: { kind: 'over', w: [110, 160], h: [32, 42] },
  neonArch: { kind: 'over', w: [110, 160], h: [30, 40] },
  bulbGarland: { kind: 'over', w: [110, 170], h: [30, 40] },
  // chapter 17
  coralHead: { kind: 'solid', w: [60, 78], h: [36, 44] },
  urchinBed: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  canoeHull: { kind: 'solid', w: [64, 80], h: [34, 42] },
  paddleRack: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  lavaRocks: { kind: 'solid', w: [58, 76], h: [36, 44] },
  sulphurVent: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  turtleNest: { kind: 'solid', w: [60, 78], h: [34, 42] },
  crabClaws: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  fruitCrates: { kind: 'solid', w: [60, 78], h: [36, 44] },
  fishHooks: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  crayPots: { kind: 'solid', w: [60, 78], h: [36, 44] },
  barnacleRocks: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  coralBlock: { kind: 'solid', w: [110, 150], h: [80, 94] },
  boatShed: { kind: 'solid', w: [120, 160], h: [80, 92] },
  basaltColumn: { kind: 'solid', w: [110, 150], h: [80, 94] },
  nestingDune: { kind: 'solid', w: [130, 180], h: [78, 92] },
  stallStack: { kind: 'solid', w: [120, 160], h: [80, 94] },
  keeperHut: { kind: 'solid', w: [120, 160], h: [80, 94] },
  palmFrond: { kind: 'over', w: [110, 160], h: [34, 44] },
  sailBoom: { kind: 'over', w: [110, 170], h: [30, 40] },
  vineSwing: { kind: 'over', w: [110, 160], h: [34, 44] },
  netLine: { kind: 'over', w: [110, 160], h: [30, 40] },
  lanternLine: { kind: 'over', w: [110, 170], h: [30, 40] },
  signalFlags: { kind: 'over', w: [110, 170], h: [30, 40] },
  // chapter 16
  swagRoll: { kind: 'solid', w: [62, 80], h: [34, 42] },
  spinifex: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  paperbarkLog: { kind: 'solid', w: [62, 80], h: [34, 42] },
  pandanusSpikes: { kind: 'hazard', w: [52, 70], h: [40, 52] },
  smallMound: { kind: 'solid', w: [58, 76], h: [36, 44] },
  spinifexTussock: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  feedTrough: { kind: 'solid', w: [62, 80], h: [34, 42] },
  starPickets: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  saltbush: { kind: 'solid', w: [60, 78], h: [36, 44] },
  deadBranches: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  campSwag: { kind: 'solid', w: [62, 80], h: [34, 42] },
  dryStakes: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  waterTank: { kind: 'solid', w: [110, 150], h: [80, 94] },
  rockBar: { kind: 'solid', w: [130, 180], h: [78, 92] },
  termiteMound: { kind: 'solid', w: [110, 150], h: [80, 94] },
  woolBales: { kind: 'solid', w: [120, 160], h: [80, 92] },
  utePickup: { kind: 'solid', w: [140, 180], h: [80, 94] },
  campTrailer: { kind: 'solid', w: [120, 160], h: [80, 94] },
  signGantry: { kind: 'over', w: [110, 170], h: [30, 40] },
  gumBranch: { kind: 'over', w: [110, 160], h: [34, 44] },
  mulgaBough: { kind: 'over', w: [110, 160], h: [32, 42] },
  gateBeam: { kind: 'over', w: [110, 160], h: [30, 40] },
  blownTarp: { kind: 'over', w: [110, 160], h: [30, 40] },
  stringLights: { kind: 'over', w: [110, 170], h: [30, 40] },
  // chapter 15
  hayCart: { kind: 'solid', w: [62, 80], h: [36, 44] },
  thistleBed: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  strawStack: { kind: 'solid', w: [60, 78], h: [36, 44] },
  lanceRack: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  toadstoolRing: { kind: 'solid', w: [60, 78], h: [36, 44] },
  bramblePatch: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  mossyBlock: { kind: 'solid', w: [58, 76], h: [36, 44] },
  reedSpikes: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  feastBench: { kind: 'solid', w: [62, 80], h: [34, 42] },
  candleRow: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  cannonballs: { kind: 'solid', w: [58, 76], h: [36, 44] },
  torchBraziers: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  gatehouseWall: { kind: 'solid', w: [130, 180], h: [80, 94] },
  standTent: { kind: 'solid', w: [120, 160], h: [80, 94] },
  hollowStump: { kind: 'solid', w: [120, 160], h: [80, 94] },
  towerBase: { kind: 'solid', w: [110, 150], h: [80, 94] },
  feastTable: { kind: 'solid', w: [130, 180], h: [78, 90] },
  turret: { kind: 'solid', w: [120, 160], h: [80, 94] },
  portcullis: { kind: 'over', w: [110, 160], h: [32, 42] },
  bannerArch: { kind: 'over', w: [110, 170], h: [30, 40] },
  archRoots: { kind: 'over', w: [110, 160], h: [34, 44] },
  chainBridge: { kind: 'over', w: [110, 160], h: [30, 40] },
  chandelier: { kind: 'over', w: [110, 160], h: [34, 44] },
  bannerPole: { kind: 'over', w: [110, 170], h: [30, 40] },
  // chapter 14
  pressureRidge: { kind: 'solid', w: [60, 78], h: [34, 42] },
  jaggedFloe: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  pebbleNest: { kind: 'solid', w: [58, 76], h: [36, 44] },
  icyRocks: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  supplyCrates: { kind: 'solid', w: [60, 78], h: [36, 44] },
  drillBits: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  iceCube: { kind: 'solid', w: [56, 74], h: [36, 44] },
  iceDaggers: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  buoyPile: { kind: 'solid', w: [60, 78], h: [36, 44] },
  barnacleRock: { kind: 'hazard', w: [52, 70], h: [38, 48] },
  campBoxes: { kind: 'solid', w: [60, 78], h: [36, 44] },
  tentPegs: { kind: 'hazard', w: [50, 66], h: [40, 50] },
  icebergWall: { kind: 'solid', w: [130, 180], h: [80, 94] },
  nestingRock: { kind: 'solid', w: [120, 160], h: [78, 90] },
  fieldHut: { kind: 'solid', w: [120, 160], h: [80, 94] },
  iceColumn: { kind: 'solid', w: [110, 150], h: [80, 94] },
  zodiacBoat: { kind: 'solid', w: [130, 170], h: [78, 90] },
  basecampTent: { kind: 'solid', w: [130, 180], h: [80, 94] },
  iceOverhang: { kind: 'over', w: [110, 160], h: [32, 42] },
  flagLine: { kind: 'over', w: [110, 170], h: [28, 38] },
  pipeBridge: { kind: 'over', w: [110, 160], h: [30, 40] },
  hangingIce: { kind: 'over', w: [110, 160], h: [34, 44] },
  whaleTail: { kind: 'over', w: [120, 170], h: [34, 44] },
  expeditionFlags: { kind: 'over', w: [110, 170], h: [30, 40] },
  // chapter 13
  flowerBuckets: { kind: 'solid', w: [58, 76], h: [36, 44] },
  thornyRoses: { kind: 'hazard', w: [54, 70], h: [42, 52] },
  parkBench: { kind: 'solid', w: [62, 80], h: [34, 42] },
  sprinklers: { kind: 'hazard', w: [50, 66], h: [40, 50] },
  newsBundles: { kind: 'solid', w: [56, 72], h: [36, 44] },
  sparkingCable: { kind: 'hazard', w: [52, 70], h: [38, 48] },
  cementBags: { kind: 'solid', w: [60, 78], h: [34, 42] },
  rebarSpikes: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  acUnit: { kind: 'solid', w: [58, 76], h: [36, 44] },
  pigeonSpikes: { kind: 'hazard', w: [52, 70], h: [38, 48] },
  telescopeViewer: { kind: 'solid', w: [56, 72], h: [38, 46] },
  lightningRods: { kind: 'hazard', w: [50, 66], h: [42, 54] },
  deliveryVan: { kind: 'solid', w: [140, 180], h: [80, 94] },
  fountainBasin: { kind: 'solid', w: [120, 160], h: [78, 90] },
  subwayCar: { kind: 'solid', w: [140, 180], h: [80, 94] },
  portaCabin: { kind: 'solid', w: [120, 160], h: [80, 94] },
  liftHouse: { kind: 'solid', w: [110, 150], h: [82, 94] },
  spireBase: { kind: 'solid', w: [110, 150], h: [80, 94] },
  marketAwning: { kind: 'over', w: [110, 160], h: [32, 42] },
  monkeyBars: { kind: 'over', w: [110, 160], h: [30, 40] },
  subwaySign: { kind: 'over', w: [110, 160], h: [32, 42] },
  craneBeam: { kind: 'over', w: [110, 170], h: [30, 40] },
  windowCradle: { kind: 'over', w: [110, 160], h: [34, 44] },
  neonSign: { kind: 'over', w: [110, 170], h: [32, 42] },
  // chapter 12
  luggageTrunks: { kind: 'solid', w: [58, 76], h: [36, 44] },
  barbedWire: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  suitcaseStack: { kind: 'solid', w: [56, 72], h: [36, 44] },
  ticketGates: { kind: 'hazard', w: [52, 70], h: [42, 52] },
  toolChest: { kind: 'solid', w: [58, 76], h: [34, 42] },
  railSpikes: { kind: 'hazard', w: [52, 70], h: [38, 48] },
  coalSacks: { kind: 'solid', w: [60, 78], h: [34, 42] },
  rockfall: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  parcelPile: { kind: 'solid', w: [58, 76], h: [36, 44] },
  brokenTiles: { kind: 'hazard', w: [50, 66], h: [40, 50] },
  porterTrolley: { kind: 'solid', w: [60, 80], h: [36, 44] },
  steamGrate: { kind: 'hazard', w: [52, 70], h: [40, 52] },
  freightCar: { kind: 'solid', w: [140, 180], h: [80, 94] },
  newsKiosk: { kind: 'solid', w: [110, 150], h: [80, 94] },
  sleeperStack: { kind: 'solid', w: [120, 160], h: [78, 90] },
  coalTender: { kind: 'solid', w: [130, 180], h: [80, 94] },
  rooftopTank: { kind: 'solid', w: [110, 150], h: [80, 94] },
  signalBox: { kind: 'solid', w: [110, 150], h: [82, 94] },
  waterSpout: { kind: 'over', w: [100, 150], h: [30, 40] },
  departureBoard: { kind: 'over', w: [110, 170], h: [34, 46] },
  signalArm: { kind: 'over', w: [110, 160], h: [30, 40] },
  snowShed: { kind: 'over', w: [110, 160], h: [34, 44] },
  tramWires: { kind: 'over', w: [110, 170], h: [30, 40] },
  platformCanopy: { kind: 'over', w: [110, 170], h: [32, 42] },
  // chapter 11
  oliveCrates: { kind: 'solid', w: [58, 76], h: [34, 42] },
  pricklyPear: { kind: 'hazard', w: [48, 64], h: [44, 56] },
  lemonCrates: { kind: 'solid', w: [58, 76], h: [34, 42] },
  agave: { kind: 'hazard', w: [48, 64], h: [42, 52] },
  flowerPots: { kind: 'solid', w: [60, 80], h: [34, 42] },
  bougainvillea: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  fishCrates: { kind: 'solid', w: [56, 74], h: [36, 44] },
  urchinBucket: { kind: 'hazard', w: [52, 70], h: [36, 46] },
  limestoneBlock: { kind: 'solid', w: [60, 84], h: [32, 42] },
  seaUrchins: { kind: 'hazard', w: [52, 70], h: [38, 48] },
  festaTable: { kind: 'solid', w: [66, 88], h: [32, 40] },
  sparklers: { kind: 'hazard', w: [44, 60], h: [44, 56] },
  dryStoneWall: { kind: 'solid', w: [120, 170], h: [78, 92] },
  terraceWall: { kind: 'solid', w: [120, 170], h: [80, 94] },
  whiteHouse: { kind: 'solid', w: [110, 160], h: [82, 94] },
  beachedBoat: { kind: 'solid', w: [130, 180], h: [78, 90] },
  seaStack: { kind: 'solid', w: [110, 150], h: [80, 94] },
  bandStand: { kind: 'solid', w: [120, 170], h: [80, 94] },
  harvestNets: { kind: 'over', w: [110, 160], h: [30, 40] },
  pergola: { kind: 'over', w: [110, 160], h: [34, 44] },
  laundryLine: { kind: 'over', w: [110, 170], h: [34, 46] },
  dryingNets: { kind: 'over', w: [110, 160], h: [34, 44] },
  caveArch: { kind: 'over', w: [100, 150], h: [34, 46] },
  lightArch: { kind: 'over', w: [110, 170], h: [30, 40] },
  // chapter 10
  hoistBasket: { kind: 'solid', w: [54, 70], h: [36, 44] },
  rattanThorns: { kind: 'hazard', w: [54, 72], h: [40, 50] },
  mossyBoulder: { kind: 'solid', w: [60, 84], h: [32, 42] },
  jaggedRocks: { kind: 'hazard', w: [54, 72], h: [40, 50] },
  bananaCrates: { kind: 'solid', w: [58, 76], h: [36, 44] },
  fishTraps: { kind: 'hazard', w: [52, 70], h: [40, 50] },
  dugoutCanoe: { kind: 'solid', w: [90, 130], h: [26, 34] },
  spinyPalm: { kind: 'hazard', w: [44, 60], h: [46, 58] },
  giantLeaves: { kind: 'solid', w: [60, 82], h: [32, 42] },
  heliconia: { kind: 'hazard', w: [44, 60], h: [46, 58] },
  treeBench: { kind: 'solid', w: [62, 84], h: [32, 40] },
  glowShrooms: { kind: 'hazard', w: [46, 62], h: [40, 50] },
  canopyPlatform: { kind: 'solid', w: [120, 170], h: [80, 94] },
  lookoutHut: { kind: 'solid', w: [110, 150], h: [80, 94] },
  cargoStack: { kind: 'solid', w: [110, 160], h: [78, 92] },
  fishingPlatform: { kind: 'solid', w: [120, 170], h: [78, 92] },
  buttressRoots: { kind: 'solid', w: [120, 170], h: [80, 94] },
  rootStairs: { kind: 'solid', w: [110, 160], h: [80, 94] },
  lianaCurtain: { kind: 'over', w: [100, 150], h: [36, 48] },
  ropeBridge: { kind: 'over', w: [110, 170], h: [30, 40] },
  cargoHoist: { kind: 'over', w: [100, 150], h: [38, 50] },
  leaningTrunk: { kind: 'over', w: [110, 160], h: [34, 46] },
  leafArch: { kind: 'over', w: [100, 150], h: [36, 48] },
  lanternVines: { kind: 'over', w: [110, 170], h: [30, 40] },
  // chapter 9
  camelSaddle: { kind: 'solid', w: [58, 76], h: [34, 42] },
  acaciaThorn: { kind: 'hazard', w: [50, 66], h: [42, 52] },
  waterJars: { kind: 'solid', w: [56, 74], h: [36, 44] },
  reedFence: { kind: 'hazard', w: [60, 84], h: [38, 46] },
  mudBricks: { kind: 'solid', w: [56, 76], h: [34, 44] },
  clayOven: { kind: 'hazard', w: [48, 62], h: [42, 52] },
  sandstoneSlab: { kind: 'solid', w: [70, 100], h: [30, 40] },
  yucca: { kind: 'hazard', w: [40, 56], h: [46, 58] },
  chalkBlock: { kind: 'solid', w: [54, 74], h: [34, 44] },
  chalkSpire: { kind: 'hazard', w: [40, 54], h: [46, 58] },
  spiceSacks: { kind: 'solid', w: [60, 80], h: [34, 42] },
  lampRack: { kind: 'hazard', w: [48, 64], h: [44, 54] },
  campTent: { kind: 'solid', w: [120, 170], h: [78, 92] },
  wellHouse: { kind: 'solid', w: [110, 150], h: [80, 94] },
  kasbahTower: { kind: 'solid', w: [110, 160], h: [80, 94] },
  balancedRock: { kind: 'solid', w: [110, 160], h: [80, 94] },
  mushroomRock: { kind: 'solid', w: [120, 170], h: [80, 94] },
  marketStall: { kind: 'solid', w: [110, 150], h: [78, 92] },
  acaciaBough: { kind: 'over', w: [100, 150], h: [38, 50] },
  palmFronds: { kind: 'over', w: [100, 150], h: [36, 48] },
  carpetLine: { kind: 'over', w: [110, 170], h: [32, 44] },
  rockArch: { kind: 'over', w: [100, 150], h: [40, 52] },
  chalkLedge: { kind: 'over', w: [100, 150], h: [38, 50] },
  lanternString: { kind: 'over', w: [110, 170], h: [30, 40] },
  // chapter 8
  balloonBasket: { kind: 'solid', w: [56, 74], h: [36, 44] },
  tuffCone: { kind: 'hazard', w: [40, 56], h: [46, 58] },
  bambooRaft: { kind: 'solid', w: [90, 130], h: [26, 34] },
  cormorantPerch: { kind: 'hazard', w: [44, 60], h: [46, 56] },
  feltRolls: { kind: 'solid', w: [60, 82], h: [34, 44] },
  ovoo: { kind: 'hazard', w: [50, 66], h: [46, 58] },
  prayerWheels: { kind: 'solid', w: [70, 96], h: [36, 44] },
  maniStones: { kind: 'solid', w: [56, 76], h: [32, 42] },
  kiteSpool: { kind: 'solid', w: [46, 60], h: [36, 46] },
  kiteFrames: { kind: 'hazard', w: [54, 72], h: [44, 54] },
  caveHouse: { kind: 'solid', w: [120, 170], h: [80, 94] },
  rockPillar: { kind: 'solid', w: [100, 150], h: [80, 94] },
  yurtCart: { kind: 'solid', w: [120, 170], h: [78, 92] },
  whiteWall: { kind: 'solid', w: [120, 180], h: [80, 94] },
  chhatri: { kind: 'solid', w: [110, 160], h: [80, 94] },
  kiteStall: { kind: 'solid', w: [110, 150], h: [78, 92] },
  liftingBalloon: { kind: 'over', w: [80, 120], h: [40, 52] },
  raftCanopy: { kind: 'over', w: [100, 150], h: [32, 42] },
  steppeGate: { kind: 'over', w: [100, 150], h: [36, 48] },
  prayerFlags: { kind: 'over', w: [120, 180], h: [28, 38] },
  carvedArch: { kind: 'over', w: [100, 150], h: [38, 50] },
  kiteLine: { kind: 'over', w: [110, 170], h: [32, 44] },
  // chapter 7
  woodSledge: { kind: 'solid', w: [64, 86], h: [30, 38] },
  snowLog: { kind: 'solid', w: [84, 120], h: [32, 40] },
  hollyBush: { kind: 'hazard', w: [50, 68], h: [38, 48] },
  skateBench: { kind: 'solid', w: [70, 92], h: [34, 42] },
  holeFlags: { kind: 'hazard', w: [60, 84], h: [38, 46] },
  reindeerFence: { kind: 'hazard', w: [64, 90], h: [38, 46] },
  snowman: { kind: 'solid', w: [42, 54], h: [44, 54] },
  skiRack: { kind: 'hazard', w: [56, 76], h: [44, 54] },
  snowBlocks: { kind: 'solid', w: [56, 76], h: [36, 46] },
  iceSpikes: { kind: 'hazard', w: [50, 68], h: [40, 52] },
  feedingRack: { kind: 'solid', w: [110, 150], h: [78, 92] },
  fishingHut: { kind: 'solid', w: [110, 150], h: [80, 94] },
  cargoSled: { kind: 'solid', w: [120, 170], h: [76, 90] },
  snowcat: { kind: 'solid', w: [130, 180], h: [80, 94] },
  snowCastle: { kind: 'solid', w: [120, 170], h: [80, 94] },
  chestnutCart: { kind: 'solid', w: [110, 150], h: [78, 92] },
  birchArch: { kind: 'over', w: [100, 150], h: [36, 48] },
  fishRack: { kind: 'over', w: [100, 150], h: [36, 48] },
  skiGate: { kind: 'over', w: [110, 160], h: [30, 40] },
  snowBridge: { kind: 'over', w: [100, 150], h: [38, 50] },
  garland: { kind: 'over', w: [110, 170], h: [30, 40] },
  // chapter 6
  pumpkinPile: { kind: 'solid', w: [56, 76], h: [34, 44] },
  scarecrow: { kind: 'hazard', w: [44, 58], h: [52, 62] },
  flourSacks: { kind: 'solid', w: [58, 80], h: [34, 44] },
  bramble: { kind: 'hazard', w: [54, 72], h: [36, 46] },
  peatStack: { kind: 'solid', w: [56, 74], h: [36, 46] },
  gorse: { kind: 'hazard', w: [52, 70], h: [38, 46] },
  milkChurns: { kind: 'solid', w: [50, 64], h: [38, 46] },
  luggage: { kind: 'solid', w: [58, 78], h: [34, 44] },
  brazier: { kind: 'hazard', w: [38, 48], h: [44, 54] },
  grapeCrates: { kind: 'solid', w: [52, 70], h: [34, 44] },
  cask: { kind: 'solid', w: [46, 60], h: [40, 48] },
  vines: { kind: 'hazard', w: [64, 90], h: [40, 48] },
  prizeVeg: { kind: 'solid', w: [64, 86], h: [36, 44] },
  coconutShy: { kind: 'hazard', w: [56, 74], h: [44, 54] },
  hayWagon: { kind: 'solid', w: [120, 170], h: [78, 92] },
  sackStack: { kind: 'solid', w: [110, 150], h: [78, 92] },
  tor: { kind: 'solid', w: [110, 160], h: [80, 94] },
  goodsWagon: { kind: 'solid', w: [130, 180], h: [80, 92] },
  barrelRack: { kind: 'solid', w: [110, 160], h: [78, 92] },
  organWagon: { kind: 'solid', w: [120, 170], h: [80, 94] },
  harvestBanner: { kind: 'over', w: [110, 170], h: [30, 40] },
  flume: { kind: 'over', w: [110, 180], h: [30, 40] },
  dolmen: { kind: 'over', w: [90, 140], h: [38, 50] },
  signalGantry: { kind: 'over', w: [90, 140], h: [34, 46] },
  cellarArch: { kind: 'over', w: [90, 140], h: [38, 50] },
  balloons: { kind: 'over', w: [80, 120], h: [40, 54] },
};

export const stageLength = (stage, diff) => Math.round(stage.length * diff.lengthMul);

/** Nominal run speed at world x (ignores the start ramp and hit slow-downs). */
export function speedAt(stage, diff, x, length) {
  const t = clamp(x / length, 0, 1);
  const [a, b] = stage.speed;
  return (a + (b - a) * t * diff.rampMul) * diff.speedMul;
}

// ---------------------------------------------------------------- builder

export class Builder {
  /** theme: index of the stage whose look a new piece takes (endless mode mixes stages). */
  constructor(L, rng, theme) {
    this.L = L;
    this.rng = rng;
    this.x = 0;
    this.y = GROUND_Y;
    this.segStart = -1800;
    this.theme = theme;
    this.segTheme = theme;
  }
  closeSeg(x1) {
    if (x1 - this.segStart > 0.5) this.L.segments.push({ x0: this.segStart, x1, y: this.y, th: this.segTheme });
  }
  gap(w, dy = 0) {
    this.closeSeg(this.x);
    this.x += w;
    this.y += dy;
    this.segStart = this.x;
    this.segTheme = this.theme;
  }
  step(dy) {
    if (!dy) return;
    this.closeSeg(this.x);
    this.y += dy;
    this.segStart = this.x;
    this.segTheme = this.theme;
  }
  /** Close the open run of ground at the current x and continue it at the same height. */
  split() {
    this.closeSeg(this.x);
    this.segStart = this.x;
    this.segTheme = this.theme;
  }
  obstacle(o) {
    o.seed = (this.rng() * 1e9) | 0;
    o.ground = this.y;
    this.L.obstacles.push(o);
    return o;
  }
  coin(x, y) {
    this.L.coins.push({ x: Math.round(x), y: Math.round(y) });
  }
  /** Coins along the actual path of a full jump taking off at x0 from ground y0. */
  coinArc(x0, y0, speed, n, rise = 0, t0 = 0.12, t1 = 0.88) {
    const air = airTimeTo(rise);
    for (let i = 0; i < n; i++) {
      const t = lerp(t0, t1, n === 1 ? 0.5 : i / (n - 1)) * air;
      this.coin(x0 + speed * t, y0 - jumpHeightAt(t) - 36);
    }
  }
  coinLine(x0, x1, y, n) {
    for (let i = 0; i < n; i++) this.coin(lerp(x0, x1, n === 1 ? 0.5 : i / (n - 1)), y);
  }
}

// ---------------------------------------------------------------- patterns

const PATTERNS = [];
const def = (id, opts, make) => PATTERNS.push({ id, minTier: 0, kids: true, moving: false, ...opts, make });

function sized(c, skin, scale = 1) {
  const s = SKINS[skin];
  return {
    s,
    w: Math.round(lerp(s.w[0], s.w[1], c.rng())),
    h: Math.round(lerp(s.h[0], s.h[1], c.rng()) * scale),
  };
}

function placeLow(c, x, skin = pick(c.rng, c.stage.skins.low), coins = true) {
  const { s, w, h } = sized(c, skin, c.kids ? 0.88 : 1);
  c.b.obstacle({ kind: s.kind, skin, x, y: c.b.y - h, w, h });
  if (coins) c.b.coinArc(x + w / 2 - (c.speed * JUMP.air) / 2, c.b.y, c.speed, 5);
  return x + w;
}

function placeOver(c, x, skin = pick(c.rng, c.stage.skins.high)) {
  const { w, h } = sized(c, skin);
  const clear = c.kids ? 47 : 43;
  c.b.obstacle({ kind: 'over', skin, x, y: c.b.y - clear - h, w, h });
  const n = Math.max(3, Math.round((w + 40) / 34));
  c.b.coinLine(x - 20, x + w + 20, c.b.y - 16, n);
  return x + w;
}

/** Height change for terrain that varies (canyon ledges, rooftops), biased back toward the base line. */
function chooseDy(c) {
  const tv = c.stage.terrainVar;
  if (!tv) return 0;
  const up = c.kids ? Math.min(tv.up, 38) : tv.up;
  const lo = Math.max(-up, GROUND_Y - 210 - c.b.y);
  const hi = Math.min(tv.down, GROUND_Y + 20 - c.b.y);
  if (lo > hi) return 0;
  return Math.round(lerp(lo, hi, c.rng()) / 2) * 2;
}

def('coins', {}, (c) => {
  const { b, rng } = c;
  const n = 6 + Math.floor(rng() * 5);
  const wave = rng() < 0.5;
  const x0 = b.x + 60;
  for (let i = 0; i < n; i++) b.coin(x0 + i * 34, b.y - 34 - (wave ? Math.sin((i / (n - 1)) * Math.PI) * 42 : 0));
  b.x = x0 + n * 34 + 40;
});

def('hurdle', {}, (c) => {
  c.b.x = placeLow(c, c.b.x + c.speed * 0.3) + 30;
});

def('hurdle2', { minTier: 0.8 }, (c) => {
  const x1 = c.b.x + c.speed * 0.3;
  const skin = pick(c.rng, c.stage.skins.low);
  const e1 = placeLow(c, x1, skin);
  const c1 = (x1 + e1) / 2;
  const D = c.speed * (JUMP.air + lerp(0.36, 0.2, c.tier / 3));
  const { w } = sized(c, skin);
  c.b.x = placeLow(c, c1 + D - w / 2, skin) + 30;
});

def('overhead', {}, (c) => {
  c.b.x = placeOver(c, c.b.x + c.speed * 0.35) + 20;
});

def('combo', { minTier: 0.6 }, (c) => {
  const x1 = c.b.x + c.speed * 0.3;
  const e1 = placeLow(c, x1);
  const land = (x1 + e1) / 2 + (c.speed * JUMP.air) / 2;
  const x2 = land + c.speed * (c.kids ? 0.55 : lerp(0.4, 0.28, c.tier / 3));
  c.b.x = placeOver(c, x2) + 20;
});

def('combo2', { minTier: 0.9 }, (c) => {
  const x1 = c.b.x + c.speed * 0.35;
  const e1 = placeOver(c, x1);
  const skin = pick(c.rng, c.stage.skins.low);
  const { w } = sized(c, skin);
  const center = e1 + 26 + c.speed * (c.kids ? 0.5 : lerp(0.32, 0.18, c.tier / 3)) + (c.speed * JUMP.air) / 2;
  c.b.x = placeLow(c, center - w / 2, skin) + 30;
});

def('gap', {}, (c) => {
  const { b, rng, speed, tier } = c;
  const dy = chooseDy(c);
  const rise = -dy;
  const reach = speed * airTimeTo(rise);
  const f = lerp(0.34, 0.66, tier / 3) * (c.kids ? 0.8 : 1) * (0.9 + rng() * 0.2);
  const w = Math.round(clamp(reach * f, 70, reach * 0.74));
  b.x += speed * 0.3;
  const x0 = b.x;
  const y0 = b.y;
  b.gap(w, dy);
  b.coinArc(x0 + w / 2 - reach / 2, y0, speed, 5, rise);
  b.x += Math.max(150, speed * 0.42);
});

def('platforms', { minTier: 0.7 }, (c) => {
  const { b, rng, speed, tier } = c;
  const n = 2 + Math.floor(rng() * 3);
  for (let i = 0; i < n; i++) {
    const dy = chooseDy(c);
    const rise = -dy;
    const reach = speed * airTimeTo(rise);
    const f = lerp(0.3, 0.6, tier / 3) * (c.kids ? 0.8 : 1) * (0.9 + rng() * 0.2);
    const w = Math.round(clamp(reach * f, 60, reach * 0.72));
    b.x += speed * 0.2;
    const x0 = b.x;
    const y0 = b.y;
    b.gap(w, dy);
    b.coinArc(x0 + w / 2 - reach / 2, y0, speed, 4, rise);
    b.x += lerp(240, 460, rng());
  }
});

def('step', {}, (c) => {
  const { b, rng, speed } = c;
  const up = Math.round(c.kids ? lerp(24, 38, rng()) : lerp(30, 60, rng()));
  if (b.y - up < GROUND_Y - 210) {
    const down = Math.min(Math.round(lerp(40, 100, rng())), GROUND_Y + 20 - b.y);
    b.x += speed * 0.2;
    if (down > 0) b.step(down);
    b.x += 200;
    return;
  }
  b.x += speed * 0.3;
  const xs = b.x;
  b.step(-up);
  b.coinArc(xs - speed * JUMP.air * 0.32, b.y + up, speed, 4, up, 0.1, 0.62);
  b.x += lerp(280, 560, rng());
  if (rng() < 0.55) {
    const down = Math.min(Math.round(lerp(30, up + 40, rng())), GROUND_Y + 20 - b.y);
    if (down > 0) b.step(down);
    b.x += 140;
  }
});

def('tall', { minTier: 0.9 }, (c) => {
  const { b, rng, speed } = c;
  const skin = pick(rng, c.stage.skins.tall);
  const { w, h } = sized(c, skin, c.kids ? 0.85 : 1);
  const x = b.x + speed * 0.4;
  b.obstacle({ kind: 'solid', skin, x, y: b.y - h, w, h });
  b.coinArc(x - speed * JUMP.air * 0.42, b.y, speed, 4, h, 0.08, 0.55);
  for (let xi = x + 22; xi < x + w - 14; xi += 34) b.coin(xi, b.y - h - 34);
  if (c.heartOk() && rng() < 0.4) {
    c.L.pickups.push({ type: 'heart', x: Math.round(x + w / 2), y: Math.round(b.y - h - 150) });
  }
  b.x = x + w + 30;
});

def('stairs', { minTier: 1 }, (c) => {
  const { b, speed } = c;
  const [lowSkin, tallSkin] = c.stage.skins.stairs;
  const x = b.x + speed * 0.32;
  const lo = sized(c, lowSkin, c.kids ? 0.88 : 1);
  const hi = sized(c, tallSkin, c.kids ? 0.85 : 1);
  b.obstacle({ kind: 'solid', skin: lowSkin, x, y: b.y - lo.h, w: lo.w, h: lo.h });
  b.obstacle({ kind: 'solid', skin: tallSkin, x: x + lo.w, y: b.y - hi.h, w: hi.w, h: hi.h });
  b.coinArc(x - speed * JUMP.air * 0.4, b.y, speed, 3, lo.h, 0.1, 0.5);
  for (let xi = x + lo.w + 20; xi < x + lo.w + hi.w - 12; xi += 34) b.coin(xi, b.y - hi.h - 34);
  b.x = x + lo.w + hi.w + 30;
});

def('roller', { minTier: 0.9, moving: true }, (c) => {
  const { b, rng, speed } = c;
  const trigD = 760;
  const k = lerp(0.4, 0.6, c.tier / 3);
  const x0 = b.x + speed * 1.5;
  const r = Math.round(22 + rng() * 6);
  const meet = x0 - (k * trigD) / (1 + k);
  c.L.movers.push({ type: 'roller', skin: c.stage.skins.roller, x0, y: b.y, r, trigD, k, cx: meet, seed: (rng() * 1e9) | 0 });
  b.coinArc(meet - (speed * JUMP.air) / 2, b.y, speed, 5);
  b.x = x0 + 180;
});

def('swing', { minTier: 0.6 }, (c) => {
  const { b, rng, speed } = c;
  const ax = b.x + speed * 0.55;
  const L = 168;
  const A = lerp(0.6, 0.85, rng());
  const P = speed * lerp(1.9, 1.5, c.tier / 3) * (c.kids ? 1.3 : 1);
  c.L.movers.push({ type: 'swing', skin: c.stage.skins.swing || 'hook', ax, ay: b.y - 236, L, A, P, phase: rng() * P, r: 17, ground: b.y, cx: ax });
  b.coinLine(ax - 110, ax + 110, b.y - 16, 7);
  b.x = ax + 170;
});

def('icicles', { minTier: 0.8, moving: true }, (c) => {
  const { b, rng, speed } = c;
  const n = 2 + (rng() < 0.5 ? 1 : 0);
  const D = speed * (JUMP.air + lerp(0.42, 0.22, c.tier / 3));
  let x = b.x + speed * 0.9;
  for (let i = 0; i < n; i++) {
    c.L.movers.push({ type: 'icicle', skin: c.stage.skins.drop || 'icicle', x, y0: b.y - 290, ground: b.y, w: 16, h: 42, fallD: x - 640, vNom: speed, cx: x, seed: (rng() * 1e9) | 0 });
    b.coinArc(x - (speed * JUMP.air) / 2, b.y, speed, 4);
    x += D;
  }
  b.x = x - D + 60;
});

function choosePattern(c, recent) {
  const w = c.stage.weights;
  const pool = [];
  let total = 0;
  for (const p of PATTERNS) {
    const wt = w[p.id] || 0;
    if (wt <= 0 || p.minTier > c.tier) continue;
    if (c.kids && !p.kids) continue;
    if (p.moving && !c.diff.moving) continue;
    if (p.id === 'stairs' && !c.stage.skins.stairs) continue;
    const reps = recent.filter((id) => id === p.id).length;
    const adj = wt / (1 + reps * 1.5);
    pool.push([p, adj]);
    total += adj;
  }
  let r = c.rng() * total;
  for (const [p, wt] of pool) {
    r -= wt;
    if (r <= 0) return p;
  }
  return pool[pool.length - 1][0];
}

// ---------------------------------------------------------------- decor

/** Sprinkle ground decor over segments (from index `from`), skipping obstacle footprints. */
export function decorate(L, kindsFor, rng, from = 0, xMax = Infinity) {
  const obs = L.obstacles;
  for (let i = from; i < L.segments.length; i++) {
    const s = L.segments[i];
    const kinds = kindsFor(s);
    if (!kinds || !kinds.length) continue;
    let x = Math.max(s.x0 + 30, -600);
    while (x < Math.min(s.x1 - 30, xMax)) {
      x += lerp(70, 260, rng());
      if (x > s.x1 - 30) break;
      let near = false;
      for (let k = obstacleStart(L, x - 40); k < obs.length; k++) {
        const o = obs[k];
        if (o.x > x + 40) break;
        if (o.ground === s.y && x > o.x - 40 && x < o.x + o.w + 40) {
          near = true;
          break;
        }
      }
      if (near) continue;
      L.decor.push({ skin: pick(rng, kinds), x: Math.round(x), y: s.y, s: lerp(0.75, 1.25, rng()), seed: (rng() * 1e9) | 0, th: s.th });
    }
  }
}

/**
 * Place one hazard pattern (plus the breathing room after it) at the builder's position.
 * Shared by the fixed stages and the endless track so both play by the same rules.
 */
export function placePattern(b, rng, stage, diff, speed, tier, recent, heartOk) {
  const L = b.L;
  const nObs = L.obstacles.length;
  const nMov = L.movers.length;
  const c = { b, rng, speed, tier, diff, stage, L, kids: diff.id === 'kids', heartOk };
  const p = choosePattern(c, recent);
  p.make(c);
  recent.push(p.id);
  if (recent.length > 4) recent.shift();
  for (let i = nObs; i < L.obstacles.length; i++) L.obstacles[i].th = b.theme;
  for (let i = nMov; i < L.movers.length; i++) L.movers[i].th = b.theme;
  const restT = lerp(0.88, 0.44, tier / 3) / diff.density;
  b.x += speed * restT * (0.85 + rng() * 0.35);
  return p.id;
}

// ---------------------------------------------------------------- build

export function buildLevel(stage, diff) {
  const length = stageLength(stage, diff);
  const rng = mulberry32((stage.seed * 2654435761) ^ (diff.id === 'kids' ? 0x9e37 : 0x7f4a));
  const L = {
    stageId: stage.id,
    length,
    finishX: length,
    finishY: GROUND_Y,
    segments: [],
    obstacles: [],
    movers: [],
    coins: [],
    pickups: [],
    decor: [],
  };
  const b = new Builder(L, rng);
  b.coinLine(420, 900, GROUND_Y - 34, 7);
  b.x = 1150;
  const recent = [];
  while (b.x < length - 1300) {
    const speed = speedAt(stage, diff, b.x, length);
    const tier = clamp((stage.tier + (b.x / length) * 1.5) * diff.tierMul, 0, 3);
    const heartOk = () => diff.id !== 'kids' && tier > 1.2 && L.pickups.length < 2;
    placePattern(b, rng, stage, diff, speed, tier, recent, heartOk);
  }
  // A crash allowance is fixed, so there is no heart to win back. The generator still places (and
  // draws random numbers for) the hearts and then drops them, so the layout of every level stays the same.
  L.pickups = L.pickups.filter((p) => p.type !== 'heart');
  // A long pattern can run past the nominal length: the finish line always sits on the
  // final, hazard-free stretch of ground.
  L.length = L.finishX = Math.round(Math.max(length, b.x + 320));
  b.closeSeg(L.finishX + 4000);
  L.finishY = b.y;
  L.obstacles.sort((p, q) => p.x - q.x);
  L.coins.sort((p, q) => p.x - q.x);
  L.movers.sort((p, q) => p.cx - q.cx);
  decorate(L, () => stage.decor, rng, 0, L.length + 1200);
  L.decor.sort((p, q) => p.x - q.x);
  return L;
}

// ---------------------------------------------------------------- queries

/** Index of the first segment whose right edge is at or after x. */
export function segIndexAt(L, x) {
  const a = L.segments;
  let lo = 0;
  let hi = a.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid].x1 < x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** Index of the first obstacle that could overlap x (accounts for the widest obstacle). */
export function obstacleStart(L, x) {
  return lowerBound(L.obstacles, x - MAX_OB_W);
}

export function lowerBound(arr, x) {
  let lo = 0;
  let hi = arr.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (arr[mid].x < x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** Highest (smallest y) ground surface touching [xa, xb], or null if it is all pit. */
export function highestGround(L, xa, xb) {
  let best = null;
  const segs = L.segments;
  for (let i = segIndexAt(L, xa); i < segs.length; i++) {
    const s = segs[i];
    if (s.x0 > xb) break;
    if (best === null || s.y < best) best = s.y;
  }
  return best;
}

export function groundAt(L, x) {
  return highestGround(L, x, x);
}

/** Where a mover is when the lead runner has travelled d. */
export function moverState(m, d, out = {}) {
  if (m.type === 'roller') {
    const x = m.x0 - m.k * (d - (m.x0 - m.trigD));
    out.x = x;
    out.y = m.y - m.r;
    out.r = m.r;
    out.rot = -(x - m.x0) / m.r;
  } else if (m.type === 'swing') {
    const th = m.A * Math.sin((Math.PI * 2 * (d - m.phase)) / m.P);
    out.x = m.ax + m.L * Math.sin(th);
    out.y = m.ay + m.L * Math.cos(th);
    out.r = m.r;
    out.th = th;
  } else {
    const t = (d - m.fallD) / m.vNom;
    out.x = m.x;
    out.shake = t < 0 && t > -0.4 ? 1 + t / 0.4 : 0;
    out.y = t <= 0 ? m.y0 : Math.min(m.y0 + 800 * t * t, m.ground - m.h);
    out.landed = out.y >= m.ground - m.h;
  }
  return out;
}
