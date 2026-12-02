// Chapter 9 world art: ground, pits, props, rollers, decor and the caravan camp at the end. Same
// contract as art.js (world coordinates, tone function T applied to every colour).

import { hash } from './rng.js';
import { rr, vg, edgeShade, blades, backPost } from './art.js';
import { mix, alpha, TAU, clamp } from './util.js';

// ---------------------------------------------------------------- ground

function body(ctx, s, sx0, sx1, bottom, T, G, depth = 130) {
  ctx.fillStyle = vg(ctx, s.y, s.y + depth, T(G.body), T(G.deep));
  ctx.fillRect(sx0, s.y, sx1 - sx0, bottom - s.y);
}

function topBand(ctx, s, sx0, sx1, T, G, h = 10, wobble = 1.2) {
  ctx.fillStyle = vg(ctx, s.y - 2, s.y + h, T(G.top2), T(G.top));
  ctx.beginPath();
  ctx.moveTo(sx0, s.y + h);
  for (let x = Math.floor(sx0 / 9) * 9; x <= sx1 + 9; x += 9) ctx.lineTo(clamp(x, sx0, sx1), s.y - 1 - hash(x) * wobble);
  ctx.lineTo(sx1, s.y + h);
  ctx.fill();
}

function strata(ctx, s, sx0, sx1, bottom, cols, step, a = 0.18) {
  for (let k = 0; k < 10; k++) {
    const yy = s.y + 14 + k * step;
    if (yy > bottom) break;
    ctx.fillStyle = alpha(cols[k % cols.length], a);
    ctx.fillRect(sx0, yy, sx1 - sx0, step * 0.45);
  }
}

/** Little stones and specks along the surface. */
function grit(ctx, s, sx0, sx1, cols, every, T) {
  for (let x = Math.floor(sx0 / every) * every; x < sx1; x += every) {
    if (hash(x * 7) < 0.55) continue;
    ctx.fillStyle = T(cols[Math.floor(hash(x * 3) * cols.length)]);
    ctx.fillRect(x, s.y + 2 + hash(x) * 6, 2 + hash(x * 5) * 2, 1.6);
  }
}

export const DESERT_SEG = {
  wadi(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 140);
    strata(ctx, s, sx0, sx1, bottom, ['#ffffff', '#6a3a1a'], 18, 0.14);
    topBand(ctx, s, sx0, sx1, T, G, 10, 0.8);
    // the dry river's floor, baked into plates of cracked mud
    ctx.strokeStyle = alpha('#5a3018', 0.35);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = Math.floor(sx0 / 23) * 23; x < sx1; x += 23) {
      const y = s.y + 1;
      ctx.moveTo(x, y);
      ctx.lineTo(x + 4 + hash(x) * 6, y + 7);
      ctx.lineTo(x + 2 + hash(x * 3) * 8, y + 12);
    }
    ctx.stroke();
    grit(ctx, s, sx0, sx1, ['#f0d8b0', '#8a5a34', '#c8a070'], 11, T);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#2a1408', 0.45));
  },

  oasis(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    topBand(ctx, s, sx0, sx1, T, G, 9, 0.6);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#2a1a08', 0.4));
    // tufts of green where the spring water reaches
    for (let x = Math.floor(sx0 / 31) * 31; x < sx1; x += 31) {
      if (hash(x * 5) < 0.45) continue;
      ctx.strokeStyle = T(mix('#4a8a3a', '#8ab04a', hash(x)));
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      for (let k = 0; k < 5; k++) {
        const bx = x + k * 2.4;
        ctx.moveTo(bx, s.y + 1);
        ctx.lineTo(bx + (k - 2) * 1.6, s.y - 5 - hash(x + k) * 6);
      }
      ctx.stroke();
    }
  },

  kasbah(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 140);
    // packed earth laid in courses, like the walls themselves
    ctx.fillStyle = alpha('#5a2a10', 0.16);
    for (let r = 0; r < 8; r++) {
      const yy = s.y + 16 + r * 13;
      if (yy > bottom) break;
      for (let x = Math.floor(sx0 / 26) * 26 + (r % 2) * 13; x < sx1; x += 26) ctx.fillRect(x, yy, 24, 1.4);
    }
    topBand(ctx, s, sx0, sx1, T, G, 9, 0.6);
    grit(ctx, s, sx0, sx1, ['#f0c898', '#7a3a18'], 13, T);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#2a0e04', 0.45));
  },

  arches(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 170);
    // slickrock: smooth red stone in bands of cream and rust
    strata(ctx, s, sx0, sx1, bottom, ['#ffe0c0', '#6a1a08', '#e89a6a'], 14, 0.22);
    topBand(ctx, s, sx0, sx1, T, G, 8, 0.4);
    ctx.fillStyle = alpha('#2a0804', 0.3);
    for (let x = Math.floor(sx0 / 53) * 53; x < sx1; x += 53) {
      if (hash(x * 3) < 0.5) continue;
      ctx.beginPath();
      ctx.ellipse(x + 10, s.y + 3, 8, 2, 0, 0, TAU);
      ctx.fill();
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#2a0804', 0.5));
  },

  whitedesert(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    strata(ctx, s, sx0, sx1, bottom, ['#ffffff', '#c8b090'], 16, 0.22);
    topBand(ctx, s, sx0, sx1, T, G, 10, 1);
    // chalk crumbs and black flints, the desert's two kinds of pebble
    grit(ctx, s, sx0, sx1, ['#ffffff', '#ffffff', '#2a2420'], 9, T);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#3a2a1a', 0.35));
  },

  souk(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 110);
    topBand(ctx, s, sx0, sx1, T, G, 9, 0.6);
    // pools of lamplight on the trodden earth
    for (let x = Math.floor(sx0 / 140) * 140; x < sx1; x += 140) {
      const cx = x + 40 + hash(x) * 60;
      const g = ctx.createRadialGradient(cx, s.y, 0, cx, s.y, 70);
      g.addColorStop(0, alpha(P.lamp, 0.22));
      g.addColorStop(1, alpha(P.lamp, 0));
      ctx.fillStyle = g;
      ctx.fillRect(cx - 70, s.y - 6, 140, 30);
    }
    grit(ctx, s, sx0, sx1, ['#c8a070', '#5a3a20'], 12, T);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
};

/** Pits for the chapter 9 terrains. Returns false when the terrain is not one of ours. */
export function desertPit(ctx, terr, P, T, a, b, bottom, t) {
  const top = Math.max(a.y, b.y) + 1;
  const x0 = a.x1;
  const w = b.x0 - a.x1;
  const dark = (d = 120) => {
    ctx.fillStyle = vg(ctx, top, top + d, T(mix(P.ground.body, '#000000', 0.35)), T(P.ground.deep));
    ctx.fillRect(x0, top, w, bottom - top);
  };
  if (terr === 'oasis') {
    // a spring-fed pool, clear and green-blue, light wobbling on it
    dark(50);
    const wy = top + 34;
    ctx.fillStyle = vg(ctx, wy, wy + 70, T(mix(P.water, '#ffffff', 0.25)), T(mix(P.water, '#000000', 0.4)));
    ctx.fillRect(x0, wy, w, bottom - wy);
    ctx.strokeStyle = alpha(P.seaGlint, 0.45);
    ctx.lineWidth = 1;
    for (let k = 0; k < 4; k++) {
      const xx = x0 + ((hash(k + x0) + t * 0.1) % 1) * w;
      ctx.beginPath();
      ctx.moveTo(xx, wy + 3 + k * 6);
      ctx.lineTo(Math.min(x0 + w, xx + 12), wy + 3 + k * 6);
      ctx.stroke();
    }
  } else if (terr === 'arches') {
    // a slot canyon: narrow, deep and banded
    dark(240);
    ctx.fillStyle = alpha('#ffb080', 0.08);
    for (let k = 0; k < 6; k++) ctx.fillRect(x0, top + 20 + k * 24, w, 6);
  } else if (terr === 'wadi' || terr === 'kasbah' || terr === 'whitedesert' || terr === 'souk') {
    dark(terr === 'souk' ? 80 : 150);
    if (terr === 'wadi') {
      // the bottom of the riverbed: round stones the last flood left behind
      ctx.fillStyle = T('#8a6a4a');
      for (let k = 0; k < Math.floor(w / 10); k++) {
        ctx.beginPath();
        ctx.ellipse(x0 + 5 + k * 10, top + 90 + hash(k + x0) * 8, 4, 2.6, 0, 0, TAU);
        ctx.fill();
      }
    }
  } else return false;
  return true;
}

// ---------------------------------------------------------------- props

/** A fat clay jar with a rolled lip. */
function jar(ctx, x, yb, w, h, T, col = '#c8703a') {
  ctx.fillStyle = vg(ctx, yb - h, yb, T(mix(col, '#ffffff', 0.25)), T(mix(col, '#000000', 0.35)));
  ctx.beginPath();
  ctx.moveTo(x + w * 0.3, yb - h);
  ctx.quadraticCurveTo(x - w * 0.05, yb - h * 0.55, x + w * 0.25, yb);
  ctx.lineTo(x + w * 0.75, yb);
  ctx.quadraticCurveTo(x + w * 1.05, yb - h * 0.55, x + w * 0.7, yb - h);
  ctx.fill();
  ctx.fillStyle = T(mix(col, '#000000', 0.2));
  ctx.fillRect(x + w * 0.26, yb - h - 3, w * 0.48, 4);
}

/** A woven rug, striped and fringed, hanging or laid flat. */
function rug(ctx, x, y, w, h, T, cols) {
  ctx.fillStyle = T(cols[0]);
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = T(cols[1]);
  for (let k = 1; k < 5; k++) ctx.fillRect(x, y + (k / 5) * h - 1, w, 2);
  ctx.fillStyle = T(cols[2]);
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + h * 0.25);
  ctx.lineTo(x + w * 0.8, y + h / 2);
  ctx.lineTo(x + w / 2, y + h * 0.75);
  ctx.lineTo(x + w * 0.2, y + h / 2);
  ctx.fill();
  ctx.fillStyle = T('#f4ece0');
  for (let k = 0; k < w; k += 3) ctx.fillRect(x + k, y + h, 1, 3);
}

/** A soft lump of sandstone or chalk filling a box, its top rounded. */
function rockLump(ctx, x, y, w, h, light, dark, T, seed) {
  ctx.fillStyle = vg(ctx, y, y + h, T(light), T(dark));
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x + w * 0.04, y + h * 0.3);
  ctx.quadraticCurveTo(x + w * 0.1, y + hash(seed) * 4, x + w * 0.4, y);
  ctx.quadraticCurveTo(x + w * 0.8, y - 2, x + w * 0.96, y + h * 0.25);
  ctx.lineTo(x + w, y + h);
  ctx.fill();
}

const LAMP = ['#ffb860', '#ff8a50', '#ffd890', '#e8604a', '#8ad0a0'];

export const DESERT_OB = {
  // ---------- Dry Riverbed
  camelSaddle(ctx, o, T) {
    const { x, y, w, h } = o;
    // a camel saddle set down for the night, rugs and saddlebags heaped over its wooden frame
    rug(ctx, x + 2, y + h * 0.35, w - 4, h * 0.65 - 3, T, ['#a8282a', '#f2c040', '#2a3a6a']);
    ctx.fillStyle = T('#6a4424');
    ctx.fillRect(x + w * 0.15, y + 4, 5, h * 0.4);
    ctx.fillRect(x + w * 0.8, y + 4, 5, h * 0.4);
    ctx.fillRect(x + w * 0.12, y + 2, w * 0.76, 5);
    ctx.fillStyle = vg(ctx, y + 6, y + h * 0.5, T('#d8b078'), T('#8a6a3a'));
    rr(ctx, x + w * 0.24, y + 8, w * 0.22, h * 0.36, 5);
    ctx.fill();
    rr(ctx, x + w * 0.52, y + 8, w * 0.22, h * 0.36, 5);
    ctx.fill();
    ctx.fillStyle = T('#3a2a1a');
    ctx.fillRect(x, y + h - 3, w, 3);
  },
  acaciaThorn(ctx, o, T) {
    const { x, y, w, h } = o;
    // a low thorn bush: tangled grey branches bristling with long white thorns
    ctx.strokeStyle = T('#5a4a3a');
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k < 7; k++) {
      const bx = x + w * (0.1 + k * 0.13);
      ctx.moveTo(x + w / 2, y + h);
      ctx.quadraticCurveTo(bx, y + h * 0.6, bx + (hash(o.seed + k) - 0.5) * 10, y + 4 + hash(k + o.seed) * h * 0.3);
    }
    ctx.stroke();
    ctx.strokeStyle = T('#f4ece0');
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let k = 0; k < 26; k++) {
      const tx = x + 4 + hash(o.seed + k * 3) * (w - 8);
      const ty = y + 4 + hash(o.seed + k * 7) * (h - 10);
      const a = hash(k) * TAU;
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx + Math.cos(a) * 6, ty + Math.sin(a) * 6);
    }
    ctx.stroke();
    ctx.fillStyle = T('#7a8a4a');
    for (let k = 0; k < 9; k++) {
      ctx.beginPath();
      ctx.ellipse(x + hash(o.seed + k) * w, y + 6 + hash(k * 5 + o.seed) * h * 0.4, 5, 2, 0, 0, TAU);
      ctx.fill();
    }
  },
  acaciaBough(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // an acacia leaning over the track, its flat crown low enough to duck under
    backPost(ctx, x - 6, y + h * 0.5, o.ground, 9, T('#4a3a2a'));
    ctx.strokeStyle = T('#4a3a2a');
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x - 6, y + h * 0.6);
    ctx.quadraticCurveTo(x + w * 0.3, y + h * 0.4, x + w * 0.9, y + h * 0.55);
    ctx.stroke();
    for (let k = 0; k < 6; k++) {
      ctx.fillStyle = T(mix('#5a6a2a', '#8a9a4a', hash(o.seed + k)));
      ctx.beginPath();
      ctx.ellipse(x + w * (0.08 + k * 0.17), y + h * (0.3 + Math.sin(k * 2.1) * 0.08), w * 0.13, h * 0.32, 0, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = alpha(P.light, 0.25);
    for (let k = 0; k < 6; k++) ctx.fillRect(x + w * (0.02 + k * 0.17), y + h * 0.12, w * 0.12, 2);
  },
  campTent(ctx, o, T) {
    const { x, y, w, h } = o;
    // a black goat-hair tent, long and low, its front open on rugs and cushions; you can run over its roof
    ctx.fillStyle = vg(ctx, y, y + h, T('#4a3a30'), T('#1e1612'));
    ctx.beginPath();
    ctx.moveTo(x - 6, y + h);
    ctx.lineTo(x, y + 6);
    for (let k = 1; k < 4; k++) ctx.quadraticCurveTo(x + w * (k - 0.5) / 3, y + 12, x + (w * k) / 3, y);
    ctx.lineTo(x + w + 6, y + h);
    ctx.fill();
    ctx.fillStyle = T('#e8d8b8');
    for (let k = 0; k < w; k += 9) ctx.fillRect(x + k, y + h * 0.18, 4, 1.4);
    ctx.fillStyle = T('#2a1a12');
    ctx.fillRect(x + w * 0.2, y + h * 0.4, w * 0.6, h * 0.6);
    rug(ctx, x + w * 0.24, y + h * 0.72, w * 0.52, h * 0.24, T, ['#a8282a', '#f2c040', '#f4ece0']);
    ctx.fillStyle = T('#c8883a');
    rr(ctx, x + w * 0.28, y + h * 0.6, 16, 10, 4);
    ctx.fill();
    rr(ctx, x + w * 0.6, y + h * 0.6, 16, 10, 4);
    ctx.fill();
    ctx.strokeStyle = T('#8a6a4a');
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y + 6);
    ctx.lineTo(x - 22, o.ground);
    ctx.moveTo(x + w, y + 6);
    ctx.lineTo(x + w + 22, o.ground);
    ctx.stroke();
  },

  // ---------- Palm Oasis
  waterJars(ctx, o, T) {
    const { x, y, w, h } = o;
    // a row of big water jars carried up from the spring, one with a brass cup on top
    const n = 3;
    for (let k = 0; k < n; k++) jar(ctx, x + (k * w) / n, y + h, w / n + 2, h - 3 - (k % 2) * 4, T, ['#c8703a', '#b85a30', '#d8884a'][k]);
    ctx.fillStyle = T('#e0b040');
    ctx.fillRect(x + w * 0.42, y - 2, 7, 4);
  },
  reedFence(ctx, o, T) {
    const { x, y, w, h } = o;
    // a windbreak of palm-rib stakes, sharpened at the top
    ctx.fillStyle = T('#8a6a3a');
    ctx.fillRect(x, y + h * 0.3, w, 3);
    ctx.fillRect(x, y + h * 0.7, w, 3);
    for (let k = 0; k < w; k += 6) {
      ctx.fillStyle = T(mix('#b8925a', '#7a5a30', hash(o.seed + k)));
      ctx.beginPath();
      const top = y + hash(k + o.seed) * 6;
      ctx.moveTo(x + k, y + h);
      ctx.lineTo(x + k, top + 6);
      ctx.lineTo(x + k + 2, top);
      ctx.lineTo(x + k + 4, top + 6);
      ctx.lineTo(x + k + 4, y + h);
      ctx.fill();
    }
  },
  palmFronds(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a date palm leaning right over the path, fronds hanging down to duck under, dates in bunches
    ctx.strokeStyle = T('#6a4a2a');
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x - 30, o.ground);
    ctx.quadraticCurveTo(x - 10, y + h, x + w * 0.4, y + h * 0.3);
    ctx.stroke();
    ctx.strokeStyle = alpha('#3a2410', 0.5);
    ctx.lineWidth = 1;
    for (let k = 0; k < 8; k++) {
      const u = k / 8;
      const px = x - 30 + u * (w * 0.4 + 30);
      const py = o.ground + u * (y + h * 0.3 - o.ground);
      ctx.beginPath();
      ctx.moveTo(px - 4, py);
      ctx.lineTo(px + 4, py - 2);
      ctx.stroke();
    }
    const cx = x + w * 0.4;
    const cy = y + h * 0.3;
    for (let k = 0; k < 9; k++) {
      const a = -0.2 + (k / 8) * Math.PI + 0.2;
      const l = w * 0.42;
      ctx.fillStyle = T(mix('#3a6a2a', '#6a9a3a', hash(o.seed + k)));
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo(cx + Math.cos(a - 0.6) * l * 0.6, cy - h * 0.4, cx + Math.cos(a) * l, cy + Math.max(0, Math.sin(a)) * h * 0.7);
      ctx.quadraticCurveTo(cx + Math.cos(a - 0.6) * l * 0.5, cy - h * 0.1, cx, cy + 3);
      ctx.fill();
    }
    ctx.fillStyle = T('#9a4a1a');
    for (let k = 0; k < 2; k++) {
      ctx.beginPath();
      ctx.ellipse(cx + (k ? 10 : -8), cy + 10, 5, 8, 0, 0, TAU);
      ctx.fill();
    }
    void P;
  },
  wellHouse(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a whitewashed well house with a little dome and a blue door; flat roof either side of the dome
    ctx.fillStyle = vg(ctx, y, y + h, T('#fbf6ec'), T('#d8ccb8'));
    ctx.fillRect(x, y + h * 0.12, w, h * 0.88);
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h * 0.14, w * 0.18, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = T('#d8ccb8');
    ctx.fillRect(x - 2, y + h * 0.12, w + 4, 4);
    ctx.fillStyle = T('#2a6ab0');
    rr(ctx, x + w * 0.4, y + h * 0.48, w * 0.2, h * 0.52, w * 0.1);
    ctx.fill();
    ctx.fillStyle = T('#1a3a6a');
    for (const fx of [0.15, 0.75]) {
      rr(ctx, x + w * fx, y + h * 0.4, 12, 16, 6);
      ctx.fill();
    }
    ctx.fillStyle = alpha(P.light, 0.35);
    ctx.fillRect(x, y + h * 0.16, w, 2);
  },

  // ---------- Mud-Brick Kasbah
  mudBricks(ctx, o, T) {
    const { x, y, w, h } = o;
    // fresh mud bricks stacked to dry, a few with straw sticking out
    const rows = 3;
    const bh = h / rows;
    for (let r = 0; r < rows; r++) {
      const n = 3 - (r === 0 ? 1 : 0);
      const off = r === 0 ? w / 6 : 0;
      for (let k = 0; k < n; k++) {
        const bx = x + off + (k * (w - off * 2)) / n;
        const by = y + r * bh;
        ctx.fillStyle = vg(ctx, by, by + bh, T('#c8905a'), T('#8a5a34'));
        ctx.fillRect(bx + 1, by + 1, (w - off * 2) / n - 2, bh - 2);
        ctx.fillStyle = T('#e8c87a');
        ctx.fillRect(bx + 4 + hash(o.seed + k + r) * 8, by + bh * 0.4, 4, 1);
      }
    }
  },
  clayOven(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a round clay bread oven with its fire going: hot, keep clear
    ctx.fillStyle = vg(ctx, y, y + h, T('#c8804a'), T('#7a4422'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.quadraticCurveTo(x - 2, y + h * 0.2, x + w / 2, y);
    ctx.quadraticCurveTo(x + w + 2, y + h * 0.2, x + w, y + h);
    ctx.fill();
    const f = 0.7 + 0.3 * Math.sin(t * 9 + o.seed);
    ctx.fillStyle = T('#2a0e04');
    rr(ctx, x + w * 0.3, y + h * 0.5, w * 0.4, h * 0.5, w * 0.2);
    ctx.fill();
    ctx.fillStyle = `rgba(255,${Math.round(140 + 60 * f)},60,${0.9 * f})`;
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h * 0.85, w * 0.15, h * 0.18 * f, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = alpha('#d0d0d0', 0.25);
    ctx.beginPath();
    ctx.arc(x + w / 2 + Math.sin(t * 2) * 3, y - 6 - ((t * 10) % 12), 4, 0, TAU);
    ctx.fill();
    void P;
  },
  carpetLine(ctx, o, T) {
    const { x, y, w, h } = o;
    // a rope across the lane with carpets thrown over it to air
    backPost(ctx, x - 8, y - 6, o.ground, 5, T('#6a4424'));
    backPost(ctx, x + w + 8, y - 6, o.ground, 5, T('#6a4424'));
    ctx.strokeStyle = T('#d8c8a0');
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 4);
    ctx.lineTo(x + w + 8, y - 4);
    ctx.stroke();
    const sets = [
      ['#a8282a', '#f2c040', '#2a3a6a'],
      ['#2a3a6a', '#e8d8b8', '#a8282a'],
      ['#c8883a', '#5a1a14', '#f4ece0'],
      ['#3a6a4a', '#f2c040', '#a8282a'],
    ];
    const n = Math.max(2, Math.floor(w / 40));
    for (let k = 0; k < n; k++) rug(ctx, x + k * (w / n) + 2, y - 3, w / n - 6, h - 3, T, sets[(k + o.seed) % sets.length]);
  },
  kasbahTower(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a section of kasbah wall with a tower: tapering earth, crenellations, a carved window
    ctx.fillStyle = vg(ctx, y, y + h, T('#d8985e'), T('#9a5a32'));
    ctx.beginPath();
    ctx.moveTo(x - 4, y + h);
    ctx.lineTo(x, y + 6);
    ctx.lineTo(x + w, y + 6);
    ctx.lineTo(x + w + 4, y + h);
    ctx.fill();
    ctx.fillStyle = T('#c8884e');
    for (let k = 0; k < w; k += 14) ctx.fillRect(x + k, y, 8, 7);
    ctx.fillStyle = T('#8a4a24');
    // the carved diamond frieze under the top
    for (let k = 6; k < w - 6; k += 10) {
      ctx.beginPath();
      ctx.moveTo(x + k, y + 16);
      ctx.lineTo(x + k + 4, y + 12);
      ctx.lineTo(x + k + 8, y + 16);
      ctx.lineTo(x + k + 4, y + 20);
      ctx.fill();
    }
    ctx.fillStyle = T('#2a1408');
    rr(ctx, x + w * 0.4, y + h * 0.4, w * 0.2, h * 0.3, w * 0.1);
    ctx.fill();
    ctx.strokeStyle = T('#e8c890');
    ctx.lineWidth = 1;
    ctx.strokeRect(x + w * 0.4 - 3, y + h * 0.4 - 3, w * 0.2 + 6, h * 0.3 + 6);
    ctx.fillStyle = alpha(P.light, 0.25);
    ctx.fillRect(x, y + 6, w, 2);
  },

  // ---------- Valley of Arches
  sandstoneSlab(ctx, o, T) {
    const { x, y, w, h } = o;
    // a fallen slab of banded red sandstone
    rockLump(ctx, x, y, w, h, '#e8885a', '#8a3a1a', T, o.seed);
    ctx.fillStyle = alpha('#ffe0c0', 0.25);
    ctx.fillRect(x + 4, y + h * 0.35, w - 8, 3);
    ctx.fillStyle = alpha('#4a1004', 0.25);
    ctx.fillRect(x + 3, y + h * 0.62, w - 6, 3);
  },
  yucca(ctx, o, T) {
    const { x, y, w, h } = o;
    // a yucca: a fountain of stiff, needle-tipped leaves
    const cx = x + w / 2;
    for (let k = 0; k < 13; k++) {
      const a = -Math.PI / 2 + (k / 12 - 0.5) * 2.4;
      const l = h * (0.7 + hash(o.seed + k) * 0.3);
      ctx.strokeStyle = T(mix('#4a6a3a', '#8aa05a', hash(k + o.seed)));
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx, y + h);
      ctx.lineTo(cx + Math.cos(a) * l * (w / h), y + h + Math.sin(a) * l);
      ctx.stroke();
    }
    ctx.fillStyle = T('#5a4a2a');
    ctx.fillRect(cx - 4, y + h - 6, 8, 6);
  },
  rockArch(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a small natural arch right across the trail: run underneath it, low
    ctx.fillStyle = vg(ctx, y, o.ground, T('#d8784a'), T('#7a2e14'));
    ctx.beginPath();
    ctx.moveTo(x - 20, o.ground);
    ctx.lineTo(x - 16, y + h * 0.3);
    ctx.quadraticCurveTo(x + w / 2, y - h * 0.4, x + w + 16, y + h * 0.3);
    ctx.lineTo(x + w + 20, o.ground);
    ctx.lineTo(x + w, o.ground);
    ctx.lineTo(x + w, y + h);
    ctx.quadraticCurveTo(x + w / 2, y + h * 0.7, x, y + h);
    ctx.lineTo(x, o.ground);
    ctx.fill();
    ctx.fillStyle = alpha('#ffe0c0', 0.22);
    ctx.fillRect(x - 10, y + h * 0.25, w + 20, 2.4);
    ctx.fillStyle = alpha(P.light, 0.2);
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h * 0.05, w * 0.4, 3, 0, 0, TAU);
    ctx.fill();
  },
  balancedRock(ctx, o, T) {
    const { x, y, w, h } = o;
    // a huge boulder perched on a stack of softer rock; flat on top
    ctx.fillStyle = vg(ctx, y + h * 0.45, y + h, T('#c8683a'), T('#7a2e14'));
    ctx.beginPath();
    ctx.moveTo(x + w * 0.1, y + h);
    ctx.lineTo(x + w * 0.2, y + h * 0.45);
    ctx.lineTo(x + w * 0.8, y + h * 0.45);
    ctx.lineTo(x + w * 0.9, y + h);
    ctx.fill();
    ctx.fillStyle = vg(ctx, y, y + h * 0.5, T('#ec9a64'), T('#9a4220'));
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.42);
    ctx.quadraticCurveTo(x - 2, y + 2, x + w * 0.2, y);
    ctx.lineTo(x + w * 0.8, y);
    ctx.quadraticCurveTo(x + w + 2, y + 2, x + w, y + h * 0.42);
    ctx.quadraticCurveTo(x + w / 2, y + h * 0.56, x, y + h * 0.42);
    ctx.fill();
    ctx.fillStyle = alpha('#ffe0c0', 0.2);
    ctx.fillRect(x + 6, y + h * 0.65, w - 12, 3);
    ctx.fillRect(x + 6, y + h * 0.8, w - 12, 2);
  },

  // ---------- The White Desert
  chalkBlock(ctx, o, T) {
    const { x, y, w, h } = o;
    // a lump of white chalk, eroded into soft folds
    rockLump(ctx, x, y, w, h, '#ffffff', '#c8b8a0', T, o.seed);
    ctx.fillStyle = alpha('#a89878', 0.3);
    for (let k = 0; k < 3; k++) ctx.fillRect(x + 6 + k * w * 0.25, y + h * 0.4 + k * 4, w * 0.2, 2);
  },
  chalkSpire(ctx, o, T) {
    const { x, y, w, h } = o;
    // a cluster of sharp chalk spires
    for (let k = 0; k < 3; k++) {
      const bx = x + (k * w) / 3;
      const top = y + (k === 1 ? 0 : h * 0.3);
      ctx.fillStyle = vg(ctx, top, y + h, T('#ffffff'), T('#c0ae94'));
      ctx.beginPath();
      ctx.moveTo(bx, y + h);
      ctx.lineTo(bx + w / 6, top);
      ctx.lineTo(bx + w / 3, y + h);
      ctx.fill();
    }
  },
  chalkLedge(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // the wide cap of a chalk mushroom reaching over the track: slide beneath it
    ctx.fillStyle = vg(ctx, y + h, o.ground, T('#e0d0b8'), T('#a8987e'));
    ctx.beginPath();
    ctx.moveTo(x + w * 0.7, y + h);
    ctx.quadraticCurveTo(x + w * 0.78, o.ground - 30, x + w * 0.72, o.ground);
    ctx.lineTo(x + w + 30, o.ground);
    ctx.quadraticCurveTo(x + w + 10, o.ground - 30, x + w + 14, y + h);
    ctx.fill();
    ctx.fillStyle = vg(ctx, y, y + h, T('#ffffff'), T('#d8c8b0'));
    ctx.beginPath();
    ctx.moveTo(x - 10, y + h * 0.7);
    ctx.quadraticCurveTo(x, y - 4, x + w * 0.5, y);
    ctx.quadraticCurveTo(x + w + 30, y - 6, x + w + 30, y + h * 0.6);
    ctx.quadraticCurveTo(x + w * 0.5, y + h + 4, x - 10, y + h * 0.7);
    ctx.fill();
    ctx.fillStyle = alpha(P.light, 0.4);
    ctx.fillRect(x + 10, y + 4, w * 0.6, 2);
  },
  mushroomRock(ctx, o, T) {
    const { x, y, w, h } = o;
    // a great chalk mushroom: a thick white stem and a broad cap you can run across
    ctx.fillStyle = vg(ctx, y + h * 0.3, y + h, T('#f0e6d6'), T('#b8a68c'));
    ctx.beginPath();
    ctx.moveTo(x + w * 0.2, y + h);
    ctx.quadraticCurveTo(x + w * 0.32, y + h * 0.6, x + w * 0.26, y + h * 0.3);
    ctx.lineTo(x + w * 0.74, y + h * 0.3);
    ctx.quadraticCurveTo(x + w * 0.68, y + h * 0.6, x + w * 0.8, y + h);
    ctx.fill();
    ctx.fillStyle = vg(ctx, y, y + h * 0.4, T('#ffffff'), T('#d8c8ae'));
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.3);
    ctx.quadraticCurveTo(x - 2, y + 2, x + w * 0.25, y);
    ctx.lineTo(x + w * 0.75, y);
    ctx.quadraticCurveTo(x + w + 2, y + 2, x + w, y + h * 0.3);
    ctx.quadraticCurveTo(x + w / 2, y + h * 0.42, x, y + h * 0.3);
    ctx.fill();
    ctx.fillStyle = alpha('#a89878', 0.3);
    ctx.fillRect(x + w * 0.3, y + h * 0.55, w * 0.4, 2);
    ctx.fillRect(x + w * 0.28, y + h * 0.75, w * 0.44, 2);
  },

  // ---------- Star Market
  spiceSacks(ctx, o, T) {
    const { x, y, w, h } = o;
    // open sacks of spices heaped into cones: saffron, paprika, cumin, turmeric
    const cols = ['#e8a020', '#c8381a', '#8a5a24', '#f2c040'];
    const n = 3;
    for (let k = 0; k < n; k++) {
      const sx = x + (k * w) / n;
      const sw = w / n;
      ctx.fillStyle = vg(ctx, y + h * 0.35, y + h, T('#d8c09a'), T('#8a7050'));
      rr(ctx, sx + 1, y + h * 0.35, sw - 2, h * 0.65, 5);
      ctx.fill();
      ctx.fillStyle = T(cols[(k + o.seed) % cols.length]);
      ctx.beginPath();
      ctx.moveTo(sx + 3, y + h * 0.4);
      ctx.quadraticCurveTo(sx + sw / 2, y - 2, sx + sw - 3, y + h * 0.4);
      ctx.fill();
    }
  },
  lampRack(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a rack of pierced brass lamps, all lit: hot metal and glass, keep off
    ctx.fillStyle = T('#5a3a1a');
    ctx.fillRect(x + 2, y, 3, h);
    ctx.fillRect(x + w - 5, y, 3, h);
    ctx.fillRect(x, y, w, 3);
    const n = Math.max(3, Math.floor(w / 13));
    for (let k = 0; k < n; k++) {
      const lx = x + 8 + (k * (w - 16)) / (n - 1);
      const ly = y + 8 + (k % 2) * 10;
      ctx.strokeStyle = T('#8a6a3a');
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(lx, y + 3);
      ctx.lineTo(lx, ly);
      ctx.stroke();
      const f = 0.75 + 0.25 * Math.sin(t * 4 + k + o.seed);
      const g = ctx.createRadialGradient(lx, ly + 8, 0, lx, ly + 8, 16);
      g.addColorStop(0, alpha(LAMP[k % LAMP.length], 0.45 * f));
      g.addColorStop(1, alpha(LAMP[k % LAMP.length], 0));
      ctx.fillStyle = g;
      ctx.fillRect(lx - 16, ly - 8, 32, 32);
      ctx.fillStyle = T('#c8983a');
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + 5, ly + 8);
      ctx.lineTo(lx, ly + 16);
      ctx.lineTo(lx - 5, ly + 8);
      ctx.fill();
      ctx.fillStyle = mix(LAMP[k % LAMP.length], '#ffffff', 0.3 * f);
      ctx.fillRect(lx - 2, ly + 6, 4, 4);
    }
    void P;
  },
  lanternString(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a string of coloured lanterns sagging across the lane
    backPost(ctx, x - 10, y - 10, o.ground, 4, T('#3a2a1a'));
    backPost(ctx, x + w + 10, y - 10, o.ground, 4, T('#3a2a1a'));
    ctx.strokeStyle = T('#5a4a3a');
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 8);
    ctx.quadraticCurveTo(x + w / 2, y + h * 0.35, x + w + 10, y - 8);
    ctx.stroke();
    const n = Math.floor((w + 20) / 16);
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n;
      const lx = x - 10 + (w + 20) * u;
      const ly = y - 8 + Math.sin(u * Math.PI) * h * 0.35 * 0.95;
      const col = LAMP[k % LAMP.length];
      const f = 0.75 + 0.25 * Math.sin(t * 3 + k * 1.3 + o.seed);
      const g = ctx.createRadialGradient(lx, ly + h * 0.35, 0, lx, ly + h * 0.35, 18);
      g.addColorStop(0, alpha(col, 0.4 * f));
      g.addColorStop(1, alpha(col, 0));
      ctx.fillStyle = g;
      ctx.fillRect(lx - 18, ly, 36, h);
      ctx.fillStyle = mix(col, '#ffffff', 0.25 * f);
      rr(ctx, lx - 5, ly + 2, 10, h * 0.55, 4);
      ctx.fill();
      ctx.fillStyle = T('#5a3a1a');
      ctx.fillRect(lx - 5, ly + 1, 10, 2);
      ctx.fillRect(lx - 3, ly + 2 + h * 0.55, 6, 2);
    }
    void P;
  },
  marketStall(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a market stall under a striped awning; you can run across the awning's frame
    ctx.fillStyle = T('#5a3a1a');
    ctx.fillRect(x + 4, y + 8, 5, h - 8);
    ctx.fillRect(x + w - 9, y + 8, 5, h - 8);
    ctx.fillStyle = T('#a8282a');
    ctx.fillRect(x - 4, y, w + 8, 12);
    ctx.fillStyle = T('#f4ece0');
    for (let k = 0; k < w + 8; k += 16) ctx.fillRect(x - 4 + k, y, 8, 12);
    for (let k = 0; k < w + 8; k += 8) {
      ctx.fillStyle = T(k % 16 ? '#f4ece0' : '#a8282a');
      ctx.beginPath();
      ctx.moveTo(x - 4 + k, y + 12);
      ctx.lineTo(x + k, y + 17);
      ctx.lineTo(x + 4 + k, y + 12);
      ctx.fill();
    }
    // the counter: teapots, glasses of mint tea, a pyramid of oranges
    ctx.fillStyle = vg(ctx, y + h * 0.55, y + h, T('#8a5a30'), T('#4a2a14'));
    ctx.fillRect(x, y + h * 0.55, w, h * 0.45);
    for (let k = 0; k < 4; k++) {
      ctx.fillStyle = T('#d8a840');
      ctx.beginPath();
      ctx.ellipse(x + 16 + k * 18, y + h * 0.5, 6, 5, 0, 0, TAU);
      ctx.fill();
      ctx.fillRect(x + 20 + k * 18, y + h * 0.46, 5, 2);
    }
    ctx.fillStyle = T('#f08a1a');
    for (let r = 0; r < 3; r++) for (let k = 0; k <= r; k++) {
      ctx.beginPath();
      ctx.arc(x + w - 30 + k * 7 - r * 3.5, y + h * 0.53 - (2 - r) * 6, 3.4, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = alpha(P.lamp, 0.25);
    ctx.fillRect(x + 4, y + 17, w - 8, h * 0.38);
  },
};

// ---------------------------------------------------------------- rollers

export function desertRoller(ctx, m, r, T, P) {
  if (m.skin === 'melon') {
    // a watermelon that got away from the fruit cart
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 0, 0, 0, r * 1.1);
    g.addColorStop(0, T('#7ab04a'));
    g.addColorStop(1, T('#2a5a1a'));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = T('#1a3a10');
    ctx.lineWidth = 2;
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.95, r * (0.2 + k * 0.18), 0, 0, TAU);
      ctx.stroke();
    }
  } else if (m.skin === 'rugRoll') {
    // a rolled-up carpet bowling down the lane, its pattern spiralling
    ctx.fillStyle = T('#a8282a');
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = T('#f2c040');
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let a = 0; a < 6 * TAU; a += 0.2) {
      const rr2 = (a / (6 * TAU)) * r * 0.95;
      ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2);
    }
    ctx.stroke();
    ctx.strokeStyle = T('#2a3a6a');
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r - 1, 0, TAU);
    ctx.stroke();
  } else if (m.skin === 'chalkBall') {
    // a round lump of chalk broken off a mushroom, rolling and leaving a white trail of dust
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 0, 0, 0, r * 1.1);
    g.addColorStop(0, T('#ffffff'));
    g.addColorStop(1, T('#b8a88e'));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.fillStyle = alpha('#8a7a60', 0.35);
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.arc(Math.cos(k * 1.3) * r * 0.5, Math.sin(k * 2.1) * r * 0.5, r * 0.12, 0, TAU);
      ctx.fill();
    }
  } else if (m.skin === 'drum') {
    // a goblet drum knocked off a stall, rolling on its side
    ctx.fillStyle = T('#c8983a');
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#f0e4c8');
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.78, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = T('#7a4a1a');
    ctx.lineWidth = 1.2;
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.fillStyle = alpha('#a8282a', 0.5);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.25, 0, TAU);
    ctx.fill();
  } else return false;
  void P;
  return true;
}

// ---------------------------------------------------------------- decor

export const DESERT_DECOR = {
  tracks(ctx, d, T) {
    // a camel's footprints, wide and two-toed, wandering along the sand
    ctx.fillStyle = alpha('#4a2a14', 0.25);
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.ellipse(d.x + k * 9, d.y - 1 + (k % 2) * 2, 3 * d.s, 1.2 * d.s, 0, 0, TAU);
      ctx.fill();
    }
    void T;
  },
  palmLeaf(ctx, d, T) {
    // a dry palm frond fallen on the ground
    ctx.strokeStyle = T('#a8884a');
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(d.x, d.y - 1);
    ctx.lineTo(d.x + 22 * d.s, d.y - 3);
    for (let k = 2; k < 20; k += 3) {
      ctx.moveTo(d.x + k * d.s, d.y - 1 - k * 0.1);
      ctx.lineTo(d.x + (k + 3) * d.s, d.y - 6 * d.s);
    }
    ctx.stroke();
  },
  lampSmall(ctx, d, T, P) {
    // a little oil lamp set down on the ground, glowing
    const g = ctx.createRadialGradient(d.x, d.y - 4, 0, d.x, d.y - 4, 14);
    g.addColorStop(0, alpha(P.lamp || '#ffb860', 0.5));
    g.addColorStop(1, alpha(P.lamp || '#ffb860', 0));
    ctx.fillStyle = g;
    ctx.fillRect(d.x - 14, d.y - 18, 28, 20);
    ctx.fillStyle = T('#c8983a');
    ctx.beginPath();
    ctx.ellipse(d.x, d.y - 2, 4, 2, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffe0a0';
    ctx.fillRect(d.x + 3, d.y - 5, 1.6, 3);
  },
};

// ---------------------------------------------------------------- foreground

/** Chapter 9 silhouettes for the foreground strip. False if the terrain is not ours. */
export function desertForeground(g, kind, x, H, rng) {
  if (kind === 'oasis') {
    // palm fronds dipping into the bottom of the view
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI / 2 + (k / 6 - 0.5) * 2.4;
      const l = 80 + rng() * 40;
      g.beginPath();
      g.moveTo(x, H + 10);
      g.quadraticCurveTo(x + Math.cos(a) * l * 0.6, H + Math.sin(a) * l, x + Math.cos(a) * l, H + Math.sin(a) * l * 0.5);
      g.quadraticCurveTo(x + Math.cos(a) * l * 0.5, H + Math.sin(a) * l * 0.7, x + 4, H + 10);
      g.fill();
    }
  } else if (kind === 'wadi') {
    // dry grass and a thorn branch
    for (let k = 0; k < 14; k++) {
      const a = -Math.PI / 2 + (rng() - 0.5) * 1.3;
      const l = 40 + rng() * 60;
      g.lineWidth = 2 + rng() * 2;
      g.beginPath();
      g.moveTo(x + (rng() - 0.5) * 40, H);
      g.lineTo(x + Math.cos(a) * l, H + Math.sin(a) * l);
      g.stroke();
    }
  } else if (kind === 'arches' || kind === 'whitedesert' || kind === 'kasbah') {
    // a rounded rock (or a wall corner, in the kasbah) close to the lens
    g.beginPath();
    g.moveTo(x - 90, H);
    g.quadraticCurveTo(x - 70, H - 70 - rng() * 30, x, H - 74 - rng() * 20);
    g.quadraticCurveTo(x + 70, H - 60, x + 90, H);
    g.fill();
  } else if (kind === 'souk') {
    // big jars and a crate of goods close to the lens, black against the lamplight
    g.fillRect(x - 70, H - 46, 60, 46);
    for (const [jx, jh] of [
      [x + 10, 70 + rng() * 20],
      [x + 52, 52 + rng() * 16],
    ]) {
      g.beginPath();
      g.moveTo(jx, H);
      g.quadraticCurveTo(jx - 18, H - jh * 0.5, jx + 4, H - jh);
      g.lineTo(jx + 22, H - jh);
      g.quadraticCurveTo(jx + 44, H - jh * 0.5, jx + 26, H);
      g.fill();
      g.fillRect(jx + 1, H - jh - 6, 24, 7);
    }
  } else return false;
  return true;
}

// ---------------------------------------------------------------- finale

/** The end of the desert road: the caravan's camp under the stars, a fire going and tea on. */
export function drawCaravanCamp(ctx, x, y, T, P, t, open) {
  // the big tent, its front rolled up and glowing from inside
  const tx = x + 150;
  ctx.fillStyle = T('#2a1e18');
  ctx.beginPath();
  ctx.moveTo(tx - 10, y);
  ctx.lineTo(tx, y - 70);
  ctx.quadraticCurveTo(tx + 80, y - 92, tx + 160, y - 70);
  ctx.quadraticCurveTo(tx + 240, y - 92, tx + 320, y - 70);
  ctx.lineTo(tx + 330, y);
  ctx.fill();
  const glow = open ? 1 : 0.6;
  ctx.fillStyle = `rgba(255,190,110,${0.55 * glow})`;
  ctx.fillRect(tx + 40, y - 58, 240, 58);
  ctx.fillStyle = T('#a8282a');
  ctx.fillRect(tx + 50, y - 10, 220, 10);
  ctx.fillStyle = T('#f2c040');
  for (let k = 0; k < 220; k += 22) ctx.fillRect(tx + 52 + k, y - 7, 10, 3);
  // lamps hung along the tent's edge
  for (let k = 0; k < 7; k++) {
    const lx = tx + 30 + k * 45;
    const f = 0.75 + 0.25 * Math.sin(t * 3 + k);
    const g = ctx.createRadialGradient(lx, y - 62, 0, lx, y - 62, 22);
    g.addColorStop(0, alpha(LAMP[k % LAMP.length], 0.5 * f));
    g.addColorStop(1, alpha(LAMP[k % LAMP.length], 0));
    ctx.fillStyle = g;
    ctx.fillRect(lx - 22, y - 84, 44, 44);
    ctx.fillStyle = mix(LAMP[k % LAMP.length], '#ffffff', 0.3 * f);
    ctx.beginPath();
    ctx.moveTo(lx, y - 70);
    ctx.lineTo(lx + 4, y - 62);
    ctx.lineTo(lx, y - 54);
    ctx.lineTo(lx - 4, y - 62);
    ctx.fill();
  }
  // the fire, sparks going up to join the stars
  const fx = x + 80;
  const fl = 0.8 + 0.2 * Math.sin(t * 11) * Math.sin(t * 7);
  const fg = ctx.createRadialGradient(fx, y - 10, 0, fx, y - 10, 90);
  fg.addColorStop(0, `rgba(255,170,80,${0.45 * fl})`);
  fg.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = fg;
  ctx.fillRect(fx - 90, y - 100, 180, 100);
  ctx.fillStyle = T('#4a2a14');
  ctx.fillRect(fx - 14, y - 4, 28, 4);
  ctx.fillStyle = `rgba(255,${Math.round(150 + 60 * fl)},60,0.95)`;
  ctx.beginPath();
  ctx.moveTo(fx - 10, y - 3);
  ctx.quadraticCurveTo(fx - 6, y - 22 * fl, fx, y - 30 * fl);
  ctx.quadraticCurveTo(fx + 6, y - 22 * fl, fx + 10, y - 3);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,220,140,0.9)';
  for (let k = 0; k < 6; k++) {
    const sy = y - 30 - ((t * 40 + k * 23) % 90);
    ctx.fillRect(fx + Math.sin(t * 2 + k * 1.7) * 10, sy, 1.6, 1.6);
  }
  // a teapot on the embers and glasses set out on a tray
  ctx.fillStyle = T('#d8a840');
  ctx.beginPath();
  ctx.ellipse(fx + 32, y - 7, 7, 6, 0, 0, TAU);
  ctx.fill();
  ctx.fillRect(fx + 38, y - 10, 6, 2);
  ctx.fillStyle = T('#c8983a');
  ctx.fillRect(fx + 50, y - 3, 34, 3);
  for (let k = 0; k < 4; k++) {
    ctx.fillStyle = alpha('#f8e8b0', 0.8);
    ctx.fillRect(fx + 53 + k * 8, y - 9, 4, 6);
  }
  // the caravan resting: camels folded down on their knees, and their people round the fire
  for (let k = 0; k < 3; k++) {
    const cx = x - 40 - k * 60;
    ctx.fillStyle = T('#3a2418');
    ctx.beginPath();
    ctx.ellipse(cx, y - 9, 16, 9, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx - 2, y - 16, 8, 6, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + 12, y - 12);
    ctx.quadraticCurveTo(cx + 24, y - 14, cx + 24, y - 26);
    ctx.lineTo(cx + 31, y - 26);
    ctx.lineTo(cx + 30, y - 22);
    ctx.quadraticCurveTo(cx + 28, y - 8, cx + 14, y - 6);
    ctx.fill();
  }
  for (let k = 0; k < 5; k++) {
    const px = fx - 50 + k * 26 + (k > 2 ? 30 : 0);
    ctx.fillStyle = T(['#f4ece0', '#2a3a6a', '#a8282a', '#c8883a', '#3a6a4a'][k]);
    ctx.beginPath();
    ctx.moveTo(px - 6, y);
    ctx.lineTo(px - 4, y - 14);
    ctx.lineTo(px + 4, y - 14);
    ctx.lineTo(px + 6, y);
    ctx.fill();
    ctx.fillStyle = T('#2a1a10');
    ctx.beginPath();
    ctx.arc(px, y - 17, 3.4, 0, TAU);
    ctx.fill();
  }
}
