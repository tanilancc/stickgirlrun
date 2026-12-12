// Chapters 11 onwards register their world art here, so art.js needs one hook per kind of
// drawing instead of one per chapter. Each chapter module exports SEG, OB, DECOR, FINALES and the
// pit, roller and foreground drawers, which return false for anything that is not theirs.

import * as med from './art-med.js';
import * as train from './art-train.js';
import * as city from './art-city.js';
import * as polar from './art-polar.js';
import * as castle from './art-castle.js';
import * as outback from './art-outback.js';
import * as islands from './art-islands.js';
import * as fairground from './art-fairground.js';
import * as wheels from './art-wheels.js';
import * as ocean from './art-ocean.js';
import * as moon from './art-moon.js';
import * as dino from './art-dino.js';
import * as candy from './art-candy.js';
import * as toys from './art-toys.js';
import * as haunted from './art-haunted.js';

const CHAPTERS = [med, train, city, polar, castle, outback, islands, fairground, wheels, ocean, moon, dino, candy, toys, haunted];

export const MORE_SEG = Object.assign({}, ...CHAPTERS.map((c) => c.SEG));
export const MORE_OB = Object.assign({}, ...CHAPTERS.map((c) => c.OB));
export const MORE_DECOR = Object.assign({}, ...CHAPTERS.map((c) => c.DECOR));
export const MORE_FINALES = Object.assign({}, ...CHAPTERS.map((c) => c.FINALES));
export const morePit = (...a) => CHAPTERS.some((c) => c.pit(...a));
export const moreRoller = (...a) => CHAPTERS.some((c) => c.roller(...a));
export const moreForeground = (...a) => CHAPTERS.some((c) => c.foreground(...a));
