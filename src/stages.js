// The stages. Chapter 1 is the journey home; chapter 2 (stages-world.js) is a trip round the
// world; chapters 3 to 6 each live in their own stages-*.js. Everything visual about a stage
// is driven from its entry.

import { WORLD_STAGES } from './stages-world.js';
import { SKY_STAGES } from './stages-skies.js';
import { ALPINE_STAGES } from './stages-alpine.js';
import { SEA_STAGES } from './stages-sea.js';
import { RETURN_STAGES } from './stages-return.js';
import { FAIR_STAGES } from './stages-fair.js';
import { WINTER_STAGES } from './stages-winter.js';
import { KITE_STAGES } from './stages-kites.js';
import { DESERT_STAGES } from './stages-desert.js';
import { GREEN_STAGES } from './stages-green.js';
import { MED_STAGES } from './stages-med.js';
import { TRAIN_STAGES } from './stages-train.js';
import { CITY_STAGES } from './stages-city.js';
import { POLAR_STAGES } from './stages-polar.js';
import { CASTLE_STAGES } from './stages-castle.js';
import { OUTBACK_STAGES } from './stages-outback.js';
import { ISLAND_STAGES } from './stages-islands.js';
import { FAIRGROUND_STAGES } from './stages-fairground.js';
import { WHEELS_STAGES } from './stages-wheels.js';
import { OCEAN_STAGES } from './stages-ocean.js';
import { MOON_STAGES } from './stages-moon.js';
import { DINO_STAGES } from './stages-dino.js';
import { CANDY_STAGES } from './stages-candy.js';
import { TOY_STAGES } from './stages-toys.js';
import { HAUNTED_STAGES } from './stages-haunted.js';

const HOME_STAGES = [
  {
    id: 'meadow',
    name: 'Dawn Meadow',
    time: 'Sunrise',
    seed: 1103,
    length: 21000,
    speed: [400, 500],
    tier: 0,
    caption: 'Sunrise. The grass is still wet, and home is a long way off.',
    terrain: 'meadow',
    weather: 'pollen',
    terrainVar: null,
    surface: 'grass',
    music: { root: 50, scale: 'major', bpm: 86, prog: [0, 5, 3, 4] },
    skins: {
      low: ['log', 'haybale', 'rock', 'fence'],
      high: ['branch'],
      tall: ['bales'],
      stairs: ['haybale', 'bales'],
      roller: 'hayroll',
    },
    weights: { coins: 1, hurdle: 3, overhead: 2, gap: 1.4, hurdle2: 1, combo: 1, step: 1, tall: 0.7, roller: 0.7, stairs: 0.5 },
    decor: ['grass', 'flowers', 'grass', 'stone', 'flowers', 'post'],
    palette: {
      sky: ['#56688f', '#c99a8f', '#f3cf9f'],
      sun: { x: 0.66, y: 352, r: 30, core: '#fff1d2', glow: '#ffc58a', glowR: 420, glowA: 0.6 },
      haze: '#e2bc9c',
      far: '#8b89a6',
      mid: '#6c7a6f',
      near: '#3c533a',
      fore: '#18231a',
      ground: { top: '#56783a', top2: '#86a24f', body: '#4b3727', deep: '#24180f', edge: '#2f2218' },
      ink: '#1b1816',
      outline: null,
      light: '#ffd49a',
      cloud: '#f9dccb',
      cloudShade: '#a88d9e',
      water: '#7d97a3',
      grade: { top: 'rgba(255,200,140,0.10)', bottom: 'rgba(40,30,60,0.12)' },
      tint: { haze: 0.1, dark: 0.04 },
    },
  },
  {
    id: 'forest',
    name: 'Whispering Pines',
    time: 'Misty morning',
    seed: 2207,
    length: 25000,
    speed: [420, 530],
    tier: 0.55,
    caption: 'The fog sits low in the pines. Somewhere a woodpecker is keeping time.',
    terrain: 'forest',
    weather: 'leaves',
    terrainVar: null,
    surface: 'leaf',
    music: { root: 52, scale: 'dorian', bpm: 80, prog: [0, 3, 6, 4] },
    skins: {
      low: ['trunk', 'stump', 'rock'],
      high: ['fallen', 'branch'],
      tall: ['boulderBig'],
      stairs: ['stump', 'boulderBig'],
      roller: 'log',
    },
    weights: { coins: 0.8, hurdle: 3, overhead: 2.5, gap: 1.5, hurdle2: 1, combo: 1.5, combo2: 1, step: 1, tall: 1, roller: 1.2, stairs: 0.6 },
    decor: ['fern', 'mushroom', 'fern', 'stone', 'grass'],
    palette: {
      sky: ['#7f989c', '#c3ccbc', '#e1dfca'],
      sun: { x: 0.8, y: 92, r: 22, core: '#fffdf0', glow: '#fff4d2', glowR: 320, glowA: 0.55 },
      haze: '#cfd4c0',
      far: '#9aa597',
      mid: '#64776a',
      near: '#33473a',
      fore: '#121b14',
      ground: { top: '#4a6838', top2: '#6f8c46', body: '#352820', deep: '#17110c', edge: '#241a13' },
      ink: '#16140f',
      outline: null,
      light: '#fff3c9',
      leaves: ['#c8742c', '#dba63e', '#a8462a', '#8f9b3c'],
      water: '#6f8a86',
      rays: true,
      grade: { top: 'rgba(255,250,220,0.10)', bottom: 'rgba(20,40,30,0.14)' },
      tint: { haze: 0.12, dark: 0.08 },
    },
  },
  {
    id: 'canyon',
    name: 'Red Canyon',
    time: 'Midday',
    seed: 3301,
    length: 27000,
    speed: [440, 560],
    tier: 1.0,
    caption: 'Noon. The rock is hot enough to fry an egg. Keep moving.',
    terrain: 'canyon',
    weather: 'sand',
    terrainVar: { up: 50, down: 80 },
    surface: 'sand',
    music: { root: 45, scale: 'minorPent', bpm: 94, prog: [0, 3, 4, 0] },
    skins: {
      low: ['rock', 'cactus', 'rock'],
      high: ['timber'],
      tall: ['mesaBlock'],
      roller: 'boulder',
    },
    weights: { coins: 0.7, hurdle: 2.5, overhead: 1.2, gap: 2.5, hurdle2: 1, combo: 1.2, combo2: 1, platforms: 2, tall: 1.5, roller: 1.5 },
    decor: ['pebbles', 'bush', 'pebbles', 'cactusSmall'],
    palette: {
      sky: ['#3570b5', '#86b8dc', '#ecd6b2'],
      sun: { x: 0.24, y: 78, r: 22, core: '#ffffff', glow: '#fff3d0', glowR: 270, glowA: 0.6 },
      haze: '#e6c9a6',
      far: '#b5918f',
      mid: '#c26c3f',
      near: '#8c3b22',
      fore: '#33170d',
      ground: { top: '#d49a62', top2: '#e7b77e', body: '#a04f2c', deep: '#552615', edge: '#7a3a20' },
      ink: '#1e1410',
      outline: null,
      light: '#fff0cc',
      cloud: '#ffffff',
      cloudShade: '#b9c6d8',
      grade: { top: 'rgba(255,240,200,0.08)', bottom: 'rgba(120,40,20,0.10)' },
      tint: { haze: 0.06, dark: 0 },
    },
  },
  {
    id: 'roofs',
    name: 'Old Town Rooftops',
    time: 'Sunset',
    seed: 4409,
    length: 29000,
    speed: [450, 580],
    tier: 1.35,
    caption: 'The streets are jammed. The rooftops are not.',
    terrain: 'roof',
    weather: 'dusk',
    terrainVar: { up: 56, down: 90 },
    surface: 'roof',
    music: { root: 53, scale: 'lydian', bpm: 100, prog: [0, 1, 5, 4] },
    skins: {
      low: ['vent', 'acunit'],
      high: ['laundry', 'pipe'],
      tall: ['chimney'],
      stairs: ['acunit', 'chimney'],
    },
    weights: { coins: 0.6, hurdle: 2, overhead: 2, gap: 2.5, platforms: 3, tall: 1.5, combo: 1.5, combo2: 1.5, step: 1.5, stairs: 0.8 },
    decor: ['antenna', 'pots', 'dish', 'pots', 'skylight'],
    palette: {
      sky: ['#262c55', '#b25468', '#f19e58'],
      sun: { x: 0.72, y: 372, r: 44, core: '#ffe2aa', glow: '#ff9a5a', glowR: 470, glowA: 0.6 },
      haze: '#d98b77',
      far: '#76587a',
      mid: '#4a3851',
      near: '#2a2133',
      fore: '#110c14',
      ground: { top: '#5b4239', top2: '#7a5748', body: '#3b2b2f', deep: '#1b1219', edge: '#26191f' },
      ink: '#120e13',
      outline: null,
      light: '#ffbe78',
      window: '#ffcb78',
      cloud: '#ffc79a',
      cloudShade: '#8a4f74',
      grade: { top: 'rgba(255,170,110,0.10)', bottom: 'rgba(40,20,60,0.16)' },
      tint: { haze: 0.1, dark: 0.12 },
    },
  },
  {
    id: 'harbor',
    name: 'Harbor Storm',
    time: 'Night',
    seed: 5501,
    length: 31000,
    speed: [460, 600],
    tier: 1.7,
    caption: 'Rain like nails, and the last ferry long gone. Over the piers, then.',
    terrain: 'harbor',
    weather: 'rain',
    terrainVar: { up: 22, down: 22 },
    surface: 'wood',
    music: { root: 48, scale: 'minor', bpm: 104, prog: [0, 5, 2, 6] },
    skins: {
      low: ['crate', 'barrels'],
      high: ['pipe'],
      tall: ['crates2', 'container'],
      stairs: ['crate', 'crates2'],
      roller: 'barrel',
    },
    weights: { coins: 0.6, hurdle: 2.5, overhead: 1.5, gap: 2, platforms: 1.5, tall: 1.5, stairs: 1.5, swing: 2, roller: 1.5, combo: 1.5, combo2: 1.2 },
    decor: ['bollard', 'rope', 'bollard', 'lamp'],
    palette: {
      sky: ['#0a0f17', '#16202c', '#283442'],
      moon: { x: 0.28, y: 110, r: 16 },
      haze: '#36424f',
      far: '#1c2631',
      mid: '#141b24',
      near: '#0d1218',
      fore: '#05070a',
      ground: { top: '#4d4239', top2: '#5f5247', body: '#1d1a16', deep: '#0a0908', edge: '#120f0d' },
      ink: '#08090b',
      outline: 'rgba(190,210,235,0.42)',
      light: '#cdd8e6',
      lamp: '#ffb25a',
      water: '#14202a',
      cloud: '#2a3442',
      cloudShade: '#0c1118',
      grade: { top: 'rgba(120,150,190,0.06)', bottom: 'rgba(0,0,10,0.25)' },
      tint: { haze: 0.08, dark: 0.45 },
    },
  },
  {
    id: 'snow',
    name: 'Frozen Pass',
    time: 'Night into dawn',
    seed: 6607,
    length: 33000,
    speed: [470, 620],
    tier: 2.05,
    caption: 'The last climb. Over the pass the cabin lights are on.',
    terrain: 'snow',
    weather: 'snow',
    terrainVar: { up: 34, down: 44 },
    surface: 'snow',
    music: { root: 55, scale: 'major', bpm: 90, prog: [0, 4, 5, 3] },
    skins: {
      low: ['drift', 'iceblock', 'rock'],
      high: ['icebeam'],
      tall: ['rockSnow'],
      roller: 'snowball',
    },
    weights: { coins: 0.5, hurdle: 2.5, overhead: 1.5, gap: 2.2, icicles: 2, roller: 1.5, tall: 1.5, combo: 1.5, combo2: 1.5, hurdle2: 1.2, platforms: 1, step: 1 },
    decor: ['pine', 'snowRock', 'pine', 'post'],
    palette: {
      sky: ['#0b1530', '#263d68', '#7a92bb'],
      skyEnd: ['#3b4f86', '#d29a8e', '#f4cfa0'],
      sunEnd: { x: 0.7, y: 386, r: 30, core: '#fff0d8', glow: '#ffc08a', glowR: 400, glowA: 0.55 },
      haze: '#9db1cf',
      hazeEnd: '#e6c4b4',
      far: '#7c8fb5',
      mid: '#4c618e',
      near: '#2a395c',
      fore: '#0f1526',
      ground: { top: '#eef3fa', top2: '#c9d6e8', body: '#465068', deep: '#232a38', edge: '#323a4e' },
      ink: '#10131b',
      outline: 'rgba(225,238,255,0.32)',
      light: '#e9f1ff',
      aurora: true,
      grade: { top: 'rgba(140,170,255,0.08)', bottom: 'rgba(10,20,50,0.18)' },
      tint: { haze: 0.08, dark: 0.22 },
    },
  },
];

export const STAGES = [...HOME_STAGES, ...WORLD_STAGES, ...SKY_STAGES, ...ALPINE_STAGES, ...SEA_STAGES, ...RETURN_STAGES, ...FAIR_STAGES, ...WINTER_STAGES, ...KITE_STAGES, ...DESERT_STAGES, ...GREEN_STAGES, ...MED_STAGES, ...TRAIN_STAGES, ...CITY_STAGES, ...POLAR_STAGES, ...CASTLE_STAGES, ...OUTBACK_STAGES, ...ISLAND_STAGES, ...FAIRGROUND_STAGES, ...WHEELS_STAGES, ...OCEAN_STAGES, ...MOON_STAGES, ...DINO_STAGES, ...CANDY_STAGES, ...TOY_STAGES, ...HAUNTED_STAGES];

/** Chapters group stages on the map; the last stage of each has its own ending. */
const PARTS = [
  { name: 'The Long Run Home', subtitle: 'One day, six places, one cabin', stages: HOME_STAGES },
  { name: 'Postcards from Away', subtitle: 'Six places round the world', stages: WORLD_STAGES },
  { name: 'Under Open Skies', subtitle: 'Nine wild places, a night of falling stars, and the long way down', stages: [...SKY_STAGES, ...ALPINE_STAGES] },
  { name: 'Down to the Sea', subtitle: 'Six shores, and a fire on the beach', stages: SEA_STAGES },
  { name: 'Home Again', subtitle: 'Six last places, and the porch light on', stages: RETURN_STAGES },
  { name: 'The Harvest Fair', subtitle: 'Six autumn places, and the lights of the fair', stages: FAIR_STAGES },
  { name: 'First Snow', subtitle: 'Six winter places, and the longest night', stages: WINTER_STAGES },
  { name: 'Where the Kites Fly', subtitle: 'Six places east, and a sky full of kites', stages: KITE_STAGES },
  { name: 'The Desert Road', subtitle: 'Six desert places, and a market under the stars', stages: DESERT_STAGES },
  { name: 'Into the Green', subtitle: 'Six rainforest places, and the Great Tree lit up at night', stages: GREEN_STAGES },
  { name: 'The Blue Coast', subtitle: 'Six summer places by the sea, and the festa on the quay at midnight', stages: MED_STAGES },
  { name: 'Night Train', subtitle: 'A ticket found under a plate, a sleeper berth, and six stops through the night', stages: TRAIN_STAGES },
  { name: 'Big City', subtitle: 'A bus into town, and one long day from the flower market to the top of the tallest tower', stages: CITY_STAGES },
  { name: 'Polar Expedition', subtitle: 'A ship with a red hull, the bottom of the world, and the sun that never sets', stages: POLAR_STAGES },
  { name: 'Castle Country', subtitle: 'A castle on a green hill, a fair in its meadow, and a banquet on the battlements', stages: CASTLE_STAGES },
  { name: 'The Outback', subtitle: 'A red dust road, a billabong, a cattle station, a dust storm and a camp under the biggest sky', stages: OUTBACK_STAGES },
  { name: 'Island Hopping', subtitle: 'A coral atoll, a canoe race, a volcano, turtles, a market on stilts and the last lighthouse', stages: ISLAND_STAGES },
  { name: 'Fairground', subtitle: 'The gates, the gallopers, the big top, the coaster, the hall of mirrors and fireworks over the pier', stages: FAIRGROUND_STAGES },
  { name: 'Two Wheels', subtitle: 'A bicycle won in a raffle, a village race, the sunflower hills, a forest trail, a sidecar on the coast road and the drive-in at night', stages: WHEELS_STAGES },
  { name: 'Ocean Deep', subtitle: 'A little yellow submarine, down past the harbour wall, through the kelp and over the reef, by an old wreck and the singing whales to a station on the sea floor', stages: OCEAN_STAGES },
  { name: 'To the Moon', subtitle: 'A little rocket off the launch pad at dawn, up through the clouds, past the space station and the asteroids to the moon, and a base with every window lit', stages: MOON_STAGES },
  { name: 'Dinosaur Valley', subtitle: 'A baby long-neck in a hidden valley of ferns, past the herd, the tar pits, a river crossing and a nest of eggs to the volcano at sunset', stages: DINO_STAGES },
  { name: 'Candy Land', subtitle: 'A wood of lollipops, a chocolate river, a gingerbread village, cotton candy clouds, a glowing gummy cave and a cake castle with every candle lit', stages: CANDY_STAGES },
  { name: 'Toy Town', subtitle: 'Shrunk to the size of a toy: along the bookshelf, round the train set, through block city and the dollhouse, under the bed and home to a party by the night-light', stages: TOY_STAGES },
  { name: 'Haunted Hill', subtitle: 'Halloween on the hill: a pumpkin patch, a crooked lane, a friendly old house and its attic, the graveyard of lost socks and a lantern party at midnight', stages: HAUNTED_STAGES },
];

/** Chapters as runs of stage indices; each one ends on its own ending screen. */
export const CHAPTERS = [];
for (let i = 0, from = 0; i < PARTS.length; i++) {
  const { name, subtitle, stages } = PARTS[i];
  CHAPTERS.push({ name, subtitle, from, to: from + stages.length - 1 });
  from += stages.length;
}

/**
 * Stages added in the middle of the game after people already had saves, oldest first. A save
 * without a stage order was made before these existed; see storage.js.
 */
export const INSERTED_STAGES = ALPINE_STAGES.map((s) => s.id);

/** Everyone who can run lives in cast.js; CHARACTERS is kept as the old name for it. */
export { ROSTER as CHARACTERS } from './cast.js';
