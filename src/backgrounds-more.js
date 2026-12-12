// Chapters 11 onwards register their landscapes and moving background parts here, so
// backgrounds.js needs one hook instead of one per chapter. Each chapter module exports THEMES
// and a dyn(ctx, d, x, y, t, P) drawer that returns false for parts that are not its own.

import * as med from './backgrounds-med.js';
import * as train from './backgrounds-train.js';
import * as city from './backgrounds-city.js';
import * as polar from './backgrounds-polar.js';
import * as castle from './backgrounds-castle.js';
import * as outback from './backgrounds-outback.js';
import * as islands from './backgrounds-islands.js';
import * as fairground from './backgrounds-fairground.js';
import * as wheels from './backgrounds-wheels.js';
import * as ocean from './backgrounds-ocean.js';
import * as moon from './backgrounds-moon.js';
import * as dino from './backgrounds-dino.js';
import * as candy from './backgrounds-candy.js';
import * as toys from './backgrounds-toys.js';
import * as haunted from './backgrounds-haunted.js';

const CHAPTERS = [med, train, city, polar, castle, outback, islands, fairground, wheels, ocean, moon, dino, candy, toys, haunted];

export const MORE_THEMES = Object.assign({}, ...CHAPTERS.map((c) => c.THEMES));
export const moreDyn = (...a) => CHAPTERS.some((c) => c.dyn(...a));
