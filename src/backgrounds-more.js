// Chapters 11 onwards register their landscapes and moving background parts here, so
// backgrounds.js needs one hook instead of one per chapter. Each chapter module exports THEMES
// and a dyn(ctx, d, x, y, t, P) drawer that returns false for parts that are not its own.

import * as med from './backgrounds-med.js';
import * as train from './backgrounds-train.js';

const CHAPTERS = [med, train];

export const MORE_THEMES = Object.assign({}, ...CHAPTERS.map((c) => c.THEMES));
export const moreDyn = (...a) => CHAPTERS.some((c) => c.dyn(...a));
