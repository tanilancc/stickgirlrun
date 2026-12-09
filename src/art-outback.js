// Chapter 16 world art: ground, pits, props, rollers and the camp under the big sky. Same contract
// as art.js (world coordinates, tone function T applied to every colour).

import { hash } from './rng.js';
import { rr, vg, backPost, edgeShade } from './art.js';
import { body, topBand, grit, waterPit, darkPit, glow, ball, crowd } from './art-kit.js';
import { mix, alpha, TAU, fract } from './util.js';

/** Wavy bands of red and ochre in the ground body, like the side of a road cutting. */
function strata(ctx, s, sx0, sx1, col, depth = 110) {
  ctx.fillStyle = col;
  for (let r = 0; r * 16 < depth; r++) {
    const y = s.y + 14 + r * 16;
    for (let x = Math.floor(sx0 / 12) * 12; x < sx1; x += 12) if (x >= sx0) ctx.fillRect(x, y + Math.sin(x * 0.03 + r) * 2.4, Math.min(12, sx1 - x), 2.2);
  }
}

/** A spray of grass blades from one point. */
function blades(ctx, x, yb, w, h, n, col) {
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let k = 0; k < n; k++) {
    const a = Math.PI * (0.1 + (k / (n - 1)) * 0.8);
    ctx.moveTo(x, yb);
    ctx.lineTo(x - Math.cos(a) * w, yb - Math.sin(a) * h);
  }
  ctx.stroke();
}

// ---------------------------------------------------------------- ground

export const SEG = {
  redroad(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    strata(ctx, s, sx0, sx1, alpha('#3a1006', 0.18));
    topBand(ctx, s, sx0, sx1, T, G, 9, 2);
    // corrugations in the dirt road
    ctx.fillStyle = alpha('#5a2010', 0.3);
    for (let x = Math.floor(sx0 / 9) * 9; x < sx1; x += 9) if (x > sx0 && x < sx1 - 4) ctx.fillRect(x, s.y + 2, 3, 1.4);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  billabong(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 110);
    grit(ctx, s, sx0, sx1, alpha('#1a1008', 0.3), 13, 90);
    topBand(ctx, s, sx0, sx1, T, G, 8, 2.4);
    // cracked mud drying at the edge of the water
    ctx.strokeStyle = alpha('#2a1a0a', 0.35);
    ctx.lineWidth = 1;
    for (let x = Math.floor(sx0 / 26) * 26; x < sx1 - 26; x += 26) {
      if (x < sx0) continue;
      ctx.beginPath();
      ctx.moveTo(x, s.y + 1);
      ctx.lineTo(x + 6 + hash(x) * 8, s.y + 6);
      ctx.lineTo(x + 2, s.y + 10);
      ctx.stroke();
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  termites(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    strata(ctx, s, sx0, sx1, alpha('#5a2008', 0.14));
    grit(ctx, s, sx0, sx1, alpha('#fff0c0', 0.12), 11, 80);
    topBand(ctx, s, sx0, sx1, T, G, 8, 2);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.38));
  },
  cattlestation(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 115);
    grit(ctx, s, sx0, sx1, alpha('#1a1006', 0.35), 9, 100);
    topBand(ctx, s, sx0, sx1, T, G, 8, 2);
    // gravel stones scattered on the track
    ctx.fillStyle = alpha('#e8d8b8', 0.45);
    for (let x = Math.floor(sx0 / 7) * 7; x < sx1; x += 7) if (x > sx0 && x < sx1 - 3 && hash(x) > 0.6) ctx.fillRect(x, s.y + 1 + hash(x * 3) * 4, 2.4, 1.6);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.42));
  },
  duststorm(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    strata(ctx, s, sx0, sx1, alpha('#2a0a04', 0.2));
    topBand(ctx, s, sx0, sx1, T, G, 9, 2.2);
    // sand streaming along the top in the wind
    ctx.fillStyle = alpha('#f0a070', 0.35);
    for (let x = Math.floor(sx0 / 17) * 17; x < sx1; x += 17) {
      const xx = x + fract(t * 1.4 + hash(x)) * 17;
      if (xx > sx0 && xx < sx1 - 10) ctx.fillRect(xx, s.y - 1, 10, 1.2);
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.48));
  },
  bigsky(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    grit(ctx, s, sx0, sx1, alpha('#c8d0ff', 0.08), 13, 90);
    topBand(ctx, s, sx0, sx1, T, G, 8, 2);
    ctx.fillStyle = alpha('#c8d4ff', 0.12);
    ctx.fillRect(sx0, s.y, sx1 - sx0, 1.4);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.55));
  },
};

/** Pits for the chapter 16 terrains. Returns false when the terrain is not one of ours. */
export function pit(ctx, terr, P, T, a, b, bottom, t) {
  if (terr === 'billabong') {
    // a channel of the billabong, brown-green and still
    const top = Math.max(a.y, b.y) + 1;
    ctx.fillStyle = vg(ctx, top, bottom, T(mix(P.ground.body, '#000000', 0.3)), T(P.ground.deep));
    ctx.fillRect(a.x1, top, b.x0 - a.x1, bottom - top);
    waterPit(ctx, T, a, b, bottom, t, 24, mix(P.water, '#3a3a1a', 0.3), '#ffffff');
  } else if (terr === 'redroad' || terr === 'termites' || terr === 'cattlestation' || terr === 'duststorm' || terr === 'bigsky') {
    // a dry creek bed or a washed-out gully
    darkPit(ctx, T, P, a, b, bottom, 140);
  } else return false;
  return true;
}

// ---------------------------------------------------------------- props

export const OB = {
  // ---------- Red Dust Road
  swagRoll(ctx, o, T) {
    const { x, y, w, h } = o;
    // a canvas swag rolled up and strapped, lying across the road: jump on it
    ctx.fillStyle = vg(ctx, y, y + h, T('#5a7a4a'), T('#2e4426'));
    rr(ctx, x, y + h * 0.15, w, h * 0.85, h * 0.42);
    ctx.fill();
    ctx.fillStyle = alpha('#ffffff', 0.15);
    ctx.fillRect(x + 8, y + h * 0.22, w - 16, 3);
    ctx.fillStyle = T('#6a4020');
    for (const f of [0.25, 0.75]) ctx.fillRect(x + w * f - 3, y + h * 0.15, 6, h * 0.85);
    ctx.fillStyle = T('#c8a050');
    for (const f of [0.25, 0.75]) ctx.fillRect(x + w * f - 3, y + h * 0.5, 6, 4);
  },
  spinifex(ctx, o, T) {
    const { x, y, w, h } = o;
    // a spiky hummock of spinifex, sharp as needles: jump over
    for (let k = 0; k < 4; k++) blades(ctx, x + w * (0.2 + k * 0.2), y + h, w * 0.34, h * (0.8 + hash(o.seed + k) * 0.2), 9, T(k % 2 ? '#c8b060' : '#a8984a'));
    ctx.fillStyle = T('#7a6a30');
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h, w * 0.5, h * 0.2, 0, Math.PI, 0);
    ctx.fill();
  },
  signGantry(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a big green road sign on a gantry over the road: slide under it
    backPost(ctx, x + 3, y - 30, o.ground, 6, T('#8a8a90'));
    backPost(ctx, x + w - 3, y - 30, o.ground, 6, T('#8a8a90'));
    ctx.fillStyle = T('#1e6a3a');
    rr(ctx, x - 4, y, w + 8, h, 4);
    ctx.fill();
    ctx.strokeStyle = T('#f4f4f0');
    ctx.lineWidth = 2;
    rr(ctx, x, y + 4, w, h - 8, 3);
    ctx.stroke();
    // an arrow and some unreadable long distances
    ctx.fillStyle = T('#f4f4f0');
    ctx.fillRect(x + 12, y + h / 2 - 2, 24, 4);
    ctx.beginPath();
    ctx.moveTo(x + 36, y + h / 2 - 7);
    ctx.lineTo(x + 46, y + h / 2);
    ctx.lineTo(x + 36, y + h / 2 + 7);
    ctx.fill();
    for (let k = 0; k < 2; k++) ctx.fillRect(x + 56, y + 10 + k * (h - 24) / 1.6, w - 70, 4);
    ctx.fillStyle = alpha(P.light, 0.3);
    ctx.fillRect(x - 4, y, w + 8, 2);
  },
  waterTank(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a corrugated water tank on a low stand: climb on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#c8ccd0'), T('#7a7e84'));
    ctx.fillRect(x, y + 6, w, h - 6);
    ctx.fillStyle = alpha('#000000', 0.14);
    for (let k = 1; k < 10; k++) ctx.fillRect(x, y + 6 + (k * (h - 6)) / 10, w, 1.6);
    ctx.fillStyle = T('#a8acb0');
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 6, w / 2, 6, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = T('#5a5e64');
    ctx.fillRect(x + w * 0.15, y + h - 14, 8, 10);
    ctx.fillStyle = alpha(P.light, 0.35);
    ctx.fillRect(x + 4, y + 6, 4, h - 10);
  },

  // ---------- The Billabong
  paperbarkLog(ctx, o, T) {
    const { x, y, w, h } = o;
    // a fallen paperbark log, papery bark peeling: jump on it
    ctx.fillStyle = vg(ctx, y, y + h, T('#e8dcc8'), T('#a8987a'));
    rr(ctx, x, y + h * 0.2, w, h * 0.8, h * 0.4);
    ctx.fill();
    ctx.fillStyle = alpha('#5a4a3a', 0.3);
    for (let k = 0; k < 6; k++) ctx.fillRect(x + 6 + hash(o.seed + k) * (w - 14), y + h * 0.3 + hash(k) * h * 0.4, 10, 2);
    ctx.fillStyle = T('#c8b898');
    ctx.beginPath();
    ctx.ellipse(x + w - 4, y + h * 0.6, 5, h * 0.36, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = alpha('#6a5a40', 0.5);
    ctx.beginPath();
    ctx.ellipse(x + w - 4, y + h * 0.6, 2.4, h * 0.18, 0, 0, TAU);
    ctx.stroke();
  },
  pandanusSpikes(ctx, o, T) {
    const { x, y, w, h } = o;
    // a young pandanus with long saw-edged leaves: jump over
    ctx.strokeStyle = T('#5a8a3a');
    ctx.lineWidth = 3;
    for (let k = 0; k < 9; k++) {
      const a = Math.PI * (0.12 + (k / 8) * 0.76);
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y + h);
      ctx.quadraticCurveTo(x + w / 2 - Math.cos(a) * w * 0.3, y + h - Math.sin(a) * h * 0.8, x + w / 2 - Math.cos(a) * w * 0.55, y + h - Math.sin(a) * h * 0.9 + 6);
      ctx.stroke();
    }
    ctx.fillStyle = T('#6a4a2a');
    ctx.fillRect(x + w / 2 - 3, y + h - 10, 6, 10);
  },
  gumBranch(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a big river gum branch reaching out low over the bank: slide under
    ctx.fillStyle = vg(ctx, y - 200, y, T('#e8e0d4'), T('#b8ac98'));
    ctx.fillRect(x + w - 12, y - 200, 22, 200 + h * 0.3);
    ctx.strokeStyle = T('#d8ccb8');
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + w, y + 4);
    ctx.quadraticCurveTo(x + w / 2, y + 10, x - 6, y + 2);
    ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.fillStyle = T('#6a8a5a');
    for (let k = 0; k < 7; k++) {
      ctx.beginPath();
      ctx.ellipse(x + k * (w / 6), y + h * 0.65 + (k % 2) * 4, 16, 10, 0, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = alpha(P.light, 0.25);
    ctx.fillRect(x, y - 2, w, 2);
  },
  rockBar(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a slab of sandstone at the water's edge: climb it
    ctx.fillStyle = vg(ctx, y, y + h, T('#d8a070'), T('#8a5a3a'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + 6, y + 8);
    ctx.lineTo(x + 18, y);
    ctx.lineTo(x + w - 14, y);
    ctx.lineTo(x + w - 2, y + 10);
    ctx.lineTo(x + w, y + h);
    ctx.fill();
    ctx.fillStyle = alpha('#3a1a0a', 0.18);
    for (let k = 1; k < 5; k++) ctx.fillRect(x + 4, y + (k * h) / 5, w - 8, 2);
    ctx.fillStyle = alpha(P.light, 0.35);
    ctx.fillRect(x + 18, y, w - 32, 2);
  },

  // ---------- Termite Country
  smallMound(ctx, o, T) {
    const { x, y, w, h } = o;
    // a young termite mound, rounded and hard as brick: jump on it
    ctx.fillStyle = vg(ctx, y, y + h, T('#e08a50'), T('#9a4a24'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.quadraticCurveTo(x + 4, y, x + w / 2, y);
    ctx.quadraticCurveTo(x + w - 4, y, x + w, y + h);
    ctx.fill();
    ctx.fillStyle = alpha('#5a2010', 0.3);
    for (let k = 0; k < 5; k++) ctx.fillRect(x + 8 + hash(o.seed + k) * (w - 16), y + 8 + hash(k * 7) * (h - 14), 4, 3);
  },
  spinifexTussock(ctx, o, T) {
    const { x, y, w, h } = o;
    // a ring of old spinifex, dead in the middle and spiky round the edge: jump over
    for (let k = 0; k < 3; k++) blades(ctx, x + w * (0.2 + k * 0.3), y + h, w * 0.3, h * (0.85 + hash(o.seed + k) * 0.15), 10, T(k === 1 ? '#d8c070' : '#b8a050'));
  },
  mulgaBough(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a bough of a mulga tree hanging over the path: slide under
    ctx.fillStyle = T('#3a2a1a');
    ctx.fillRect(x - 10, y - 200, 14, 200 + h * 0.4);
    ctx.strokeStyle = T('#3a2a1a');
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x - 4, y);
    ctx.quadraticCurveTo(x + w / 2, y - 4, x + w + 6, y + 6);
    ctx.stroke();
    ctx.fillStyle = T('#8a9a6a');
    for (let k = 0; k < 9; k++) {
      ctx.beginPath();
      ctx.ellipse(x + 4 + k * (w / 8), y + h * 0.55 + Math.sin(k) * 4, 12, 7, 0.4, 0, TAU);
      ctx.fill();
    }
    void P;
  },
  termiteMound(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a cathedral termite mound with a flat-ish top worn by kangaroos: climb it
    ctx.fillStyle = vg(ctx, y, y + h, T('#e89a5a'), T('#8a4020'));
    ctx.beginPath();
    ctx.moveTo(x - 4, y + h);
    ctx.quadraticCurveTo(x + 2, y + h * 0.3, x + 12, y + 4);
    ctx.lineTo(x + w * 0.3, y);
    ctx.lineTo(x + w * 0.35, y - 16);
    ctx.lineTo(x + w * 0.45, y - 10);
    ctx.lineTo(x + w * 0.5, y);
    ctx.lineTo(x + w - 12, y + 4);
    ctx.quadraticCurveTo(x + w - 2, y + h * 0.3, x + w + 4, y + h);
    ctx.fill();
    ctx.fillStyle = alpha('#4a1a08', 0.22);
    for (let k = 0; k < 4; k++) {
      const fx = x + w * (0.2 + k * 0.2);
      ctx.fillRect(fx, y + 12, 4, h - 18);
    }
    ctx.fillStyle = alpha(P.light, 0.3);
    ctx.fillRect(x + 12, y, w - 24, 2);
  },

  // ---------- Cattle Station
  feedTrough(ctx, o, T) {
    const { x, y, w, h } = o;
    // a galvanised trough on legs: jump on its rim
    ctx.fillStyle = vg(ctx, y, y + h * 0.6, T('#c8ccd0'), T('#8a8e94'));
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w - 8, y + h * 0.65);
    ctx.lineTo(x + 8, y + h * 0.65);
    ctx.fill();
    ctx.fillStyle = T('#6a6e74');
    ctx.fillRect(x + 8, y + h * 0.65, 4, h * 0.35);
    ctx.fillRect(x + w - 12, y + h * 0.65, 4, h * 0.35);
    ctx.fillStyle = T('#7aa0b0');
    ctx.fillRect(x + 4, y + 3, w - 8, 4);
    ctx.fillStyle = alpha('#ffffff', 0.4);
    ctx.fillRect(x, y, w, 2);
  },
  starPickets(ctx, o, T) {
    const { x, y, w, h } = o;
    // a tangle of steel star pickets and barbed wire left by the fence crew: jump over
    ctx.fillStyle = T('#4a3a30');
    const n = 4;
    for (let k = 0; k < n; k++) {
      const px = x + 6 + (k * (w - 12)) / (n - 1);
      ctx.fillRect(px - 2, y + (k % 2) * 6, 4, h - (k % 2) * 6);
    }
    ctx.strokeStyle = T('#8a8a8a');
    ctx.lineWidth = 1.2;
    for (const f of [0.25, 0.55]) {
      ctx.beginPath();
      for (let xx = x; xx <= x + w; xx += 4) ctx.lineTo(xx, y + h * f + Math.sin(xx * 0.4) * 1.4);
      ctx.stroke();
      for (let xx = x + 4; xx < x + w; xx += 10) {
        ctx.beginPath();
        ctx.moveTo(xx - 2, y + h * f - 3);
        ctx.lineTo(xx + 2, y + h * f + 3);
        ctx.moveTo(xx + 2, y + h * f - 3);
        ctx.lineTo(xx - 2, y + h * f + 3);
        ctx.stroke();
      }
    }
  },
  gateBeam(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // the station gate: a high timber crossbeam with the brand hung on it: slide under
    backPost(ctx, x + 4, y - 40, o.ground, 10, T('#5a3a20'));
    backPost(ctx, x + w - 4, y - 40, o.ground, 10, T('#5a3a20'));
    ctx.fillStyle = vg(ctx, y, y + h, T('#8a6a44'), T('#4a3220'));
    ctx.fillRect(x - 10, y, w + 20, h * 0.45);
    ctx.fillStyle = alpha('#000000', 0.2);
    ctx.fillRect(x - 10, y + h * 0.2, w + 20, 1.4);
    // the brand, a horseshoe hung in the middle
    ctx.strokeStyle = T('#2a2a2a');
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h * 0.7, 9, 0.2, Math.PI - 0.2, true);
    ctx.stroke();
    ctx.fillStyle = alpha(P.light, 0.3);
    ctx.fillRect(x - 10, y, w + 20, 2);
  },
  woolBales(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // two wool bales stacked by the shed, stencilled: climb on top
    for (let k = 0; k < 2; k++) {
      const bx = x + (k * w) / 2;
      ctx.fillStyle = vg(ctx, y, y + h, T('#f0e8d8'), T('#b8ac98'));
      ctx.fillRect(bx + 1, y, w / 2 - 2, h);
      ctx.fillStyle = alpha('#3a3a5a', 0.5);
      ctx.fillRect(bx + w / 4 - 10, y + h * 0.35, 20, 3);
      ctx.fillRect(bx + w / 4 - 7, y + h * 0.45, 14, 3);
      ctx.fillStyle = alpha('#000000', 0.12);
      ctx.fillRect(bx + 1, y + h * 0.2, w / 2 - 2, 1.4);
      ctx.fillRect(bx + 1, y + h * 0.8, w / 2 - 2, 1.4);
    }
    ctx.fillStyle = alpha(P.light, 0.4);
    ctx.fillRect(x, y, w, 2);
  },

  // ---------- Dust Storm
  saltbush(ctx, o, T) {
    const { x, y, w, h } = o;
    // a round grey-green saltbush, dense enough to stand on: jump on it
    ctx.fillStyle = T('#7a8a6a');
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h * 0.55, w / 2, h * 0.55, 0, Math.PI, 0);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.fill();
    ctx.fillStyle = T('#a8b494');
    for (let k = 0; k < 10; k++) ctx.fillRect(x + 6 + hash(o.seed + k) * (w - 12), y + 4 + hash(k * 5) * h * 0.6, 4, 3);
  },
  deadBranches(ctx, o, T) {
    const { x, y, w, h } = o;
    // a heap of dead branches blown across the track, sharp ends up: jump over
    ctx.strokeStyle = T('#8a6a4a');
    ctx.lineCap = 'round';
    for (let k = 0; k < 6; k++) {
      ctx.lineWidth = 3 + (k % 2);
      const x0 = x + hash(o.seed + k) * w * 0.5;
      ctx.beginPath();
      ctx.moveTo(x0, y + h);
      ctx.lineTo(x0 + w * 0.5, y + hash(k * 3 + o.seed) * h * 0.3);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
  },
  blownTarp(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a tarp tied between two posts, flapping hard in the wind: slide under
    backPost(ctx, x + 3, y - 30, o.ground, 5, T('#5a4030'));
    backPost(ctx, x + w - 3, y - 30, o.ground, 5, T('#5a4030'));
    ctx.fillStyle = T('#3a6ab0');
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k <= 8; k++) ctx.lineTo(x + (k * w) / 8, y + Math.sin(t * 8 + k) * 3);
    for (let k = 8; k >= 0; k--) ctx.lineTo(x + (k * w) / 8, y + h * 0.8 + Math.sin(t * 8 + k + 1) * 5);
    ctx.fill();
    ctx.fillStyle = alpha('#000000', 0.15);
    for (let k = 1; k < 4; k++) ctx.fillRect(x + (k * w) / 4, y + 2, 1.4, h * 0.7);
    ctx.fillStyle = T('#f0f0f0');
    for (const ex of [x + 4, x + w - 6]) ctx.fillRect(ex, y + 2, 3, 3);
    void P;
  },
  utePickup(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a dusty ute pulled over with a load in the tray: climb into the tray and over the cab
    ctx.fillStyle = vg(ctx, y, y + h, T('#e8e4dc'), T('#9a958c'));
    ctx.fillRect(x, y + h * 0.35, w, h * 0.45);
    ctx.beginPath();
    ctx.moveTo(x + w * 0.58, y + h * 0.35);
    ctx.lineTo(x + w * 0.64, y);
    ctx.lineTo(x + w * 0.88, y);
    ctx.lineTo(x + w * 0.96, y + h * 0.35);
    ctx.fill();
    ctx.fillStyle = T('#2a3a4a');
    ctx.beginPath();
    ctx.moveTo(x + w * 0.66, y + h * 0.3);
    ctx.lineTo(x + w * 0.7, y + 6);
    ctx.lineTo(x + w * 0.86, y + 6);
    ctx.lineTo(x + w * 0.92, y + h * 0.3);
    ctx.fill();
    ctx.fillStyle = alpha('#c06a3a', 0.35);
    ctx.fillRect(x, y + h * 0.6, w, h * 0.2);
    ctx.fillStyle = T('#1a1a1a');
    for (const wx of [0.2, 0.8]) {
      ctx.beginPath();
      ctx.arc(x + w * wx, y + h * 0.82, h * 0.18, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = T('#8a8a8a');
    for (const wx of [0.2, 0.8]) {
      ctx.beginPath();
      ctx.arc(x + w * wx, y + h * 0.82, h * 0.07, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = alpha(P.light, 0.35);
    ctx.fillRect(x, y + h * 0.35, w * 0.58, 2);
  },

  // ---------- Big Sky Camp
  campSwag(ctx, o, T) {
    const { x, y, w, h } = o;
    // a swag laid out with a pillow and a blanket: jump on it (sorry)
    ctx.fillStyle = vg(ctx, y, y + h, T('#6a7a5a'), T('#3a4430'));
    rr(ctx, x, y + h * 0.3, w, h * 0.7, 8);
    ctx.fill();
    ctx.fillStyle = T('#a83a3a');
    rr(ctx, x + w * 0.3, y + h * 0.22, w * 0.7, h * 0.4, 6);
    ctx.fill();
    ctx.fillStyle = alpha('#000000', 0.2);
    for (let k = 1; k < 4; k++) ctx.fillRect(x + w * 0.3 + k * w * 0.17, y + h * 0.22, 1.4, h * 0.4);
    ctx.fillStyle = T('#e8e0d0');
    rr(ctx, x + 4, y + h * 0.18, w * 0.24, h * 0.36, 6);
    ctx.fill();
  },
  dryStakes(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // tent pegs and sharpened stakes around a firepit, glowing coals in the middle: jump over
    ctx.fillStyle = T('#6a5a4a');
    for (let k = 0; k < 5; k++) {
      const px = x + 4 + (k * (w - 8)) / 4;
      const ph = h * (0.6 + hash(o.seed + k) * 0.4);
      ctx.beginPath();
      ctx.moveTo(px - 3, y + h);
      ctx.lineTo(px, y + h - ph);
      ctx.lineTo(px + 3, y + h);
      ctx.fill();
    }
    glow(ctx, x + w / 2, y + h - 4, 20, P.lamp, 0.4);
    ctx.fillStyle = '#ff8a3a';
    for (let k = 0; k < 4; k++) ctx.fillRect(x + w / 2 - 8 + k * 4, y + h - 4, 3, 3);
  },
  stringLights(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a string of fairy lights hung between two poles, and a towel over it: slide under
    backPost(ctx, x + 3, y - 50, o.ground, 5, T('#4a4048'));
    backPost(ctx, x + w - 3, y - 50, o.ground, 5, T('#4a4048'));
    ctx.strokeStyle = T('#2a2430');
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y + h * 0.5, x + w, y);
    ctx.stroke();
    ctx.fillStyle = T('#3a6aa8');
    ctx.beginPath();
    ctx.moveTo(x + w * 0.3, y + h * 0.2);
    ctx.lineTo(x + w * 0.6, y + h * 0.22);
    ctx.lineTo(x + w * 0.58, y + h);
    ctx.lineTo(x + w * 0.32, y + h * 0.96);
    ctx.fill();
    for (let k = 0; k < 9; k++) {
      const f = (k + 0.5) / 9;
      const lx = x + f * w;
      const ly = y + Math.sin(f * Math.PI) * h * 0.25 + 4;
      const c = ['#ffd870', '#ff8a6a', '#8ad8ff'][k % 3];
      const on = 0.6 + 0.4 * Math.sin(t * 3 + k);
      glow(ctx, lx, ly, 12, c, 0.35 * on);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(lx, ly, 2.4, 0, TAU);
      ctx.fill();
    }
    void P;
  },
  campTrailer(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a little camper trailer with its awning folded: climb on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#d8d4cc'), T('#7a766e'));
    rr(ctx, x, y, w, h * 0.78, 14);
    ctx.fill();
    ctx.fillStyle = T('#5a6a8a');
    ctx.fillRect(x, y + h * 0.4, w, 6);
    ctx.fillStyle = T('#ffd890');
    rr(ctx, x + w * 0.15, y + h * 0.14, w * 0.22, h * 0.2, 4);
    ctx.fill();
    glow(ctx, x + w * 0.26, y + h * 0.24, 30, P.lamp, 0.3);
    ctx.fillStyle = T('#3a3a3a');
    rr(ctx, x + w * 0.6, y + h * 0.12, w * 0.16, h * 0.5, 3);
    ctx.fill();
    ctx.fillStyle = T('#1a1a1a');
    ctx.beginPath();
    ctx.arc(x + w * 0.5, y + h * 0.84, h * 0.16, 0, TAU);
    ctx.fill();
    ctx.fillRect(x - 14, y + h * 0.66, 14, 4);
    ctx.fillStyle = alpha(P.light, 0.3);
    ctx.fillRect(x + 10, y, w - 20, 2);
  },
};

// ---------------------------------------------------------------- rollers

export function roller(ctx, m, r, T, P) {
  if (m.skin === 'spinifexBall') {
    // a ball of dry spinifex rolling down the road
    ball(ctx, r, T, '#d8c070', '#8a7a3a');
    ctx.strokeStyle = T('#f0dc90');
    ctx.lineWidth = 1.2;
    for (let k = 0; k < 10; k++) {
      const a = (k * TAU) / 10;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3);
      ctx.lineTo(Math.cos(a) * r * 1.15, Math.sin(a) * r * 1.15);
      ctx.stroke();
    }
  } else if (m.skin === 'paddyMelon') {
    // a wild striped paddy melon
    ball(ctx, r, T, '#a8c860', '#4a6a2a');
    ctx.fillStyle = alpha('#2a4a1a', 0.5);
    for (let k = -2; k <= 2; k++) ctx.fillRect(k * r * 0.35 - r * 0.06, -r * 0.9, r * 0.12, r * 1.8);
  } else if (m.skin === 'emuEgg') {
    // an emu egg, dark green and glossy, rolling off its nest
    ctx.fillStyle = vg(ctx, -r, r, T('#3a6a5a'), T('#14302a'));
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.1, r * 0.9, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = alpha('#ffffff', 0.25);
    ctx.beginPath();
    ctx.ellipse(-r * 0.4, -r * 0.4, r * 0.3, r * 0.15, -0.5, 0, TAU);
    ctx.fill();
  } else if (m.skin === 'oilDrumRoll') {
    // a red oil drum rolling down from the shed
    ctx.fillStyle = vg(ctx, -r, r, T('#d84a3a'), T('#7a1a14'));
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = T('#5a1a14');
    ctx.lineWidth = Math.max(1.4, r * 0.1);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.65, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = T('#c8c8c8');
    ctx.beginPath();
    ctx.arc(r * 0.35, 0, r * 0.12, 0, TAU);
    ctx.fill();
  } else if (m.skin === 'tumbleRoll') {
    // a tumbleweed of dead saltbush bowling along in the gale
    ctx.strokeStyle = T('#b89060');
    ctx.lineWidth = 1.4;
    for (let k = 0; k < 7; k++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.45, (k / 7) * Math.PI, 0, TAU);
      ctx.stroke();
    }
    ctx.fillStyle = alpha('#8a6a40', 0.4);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.5, 0, TAU);
    ctx.fill();
  } else if (m.skin === 'billyCan') {
    // the billy, knocked off the fire, rolling and steaming
    ctx.fillStyle = vg(ctx, -r, r, T('#c8c8cc'), T('#5a5a60'));
    rr(ctx, -r, -r * 0.8, r * 2, r * 1.6, r * 0.3);
    ctx.fill();
    ctx.fillStyle = alpha('#000000', 0.4);
    ctx.fillRect(-r, r * 0.4, r * 2, r * 0.4);
    ctx.strokeStyle = T('#8a8a90');
    ctx.lineWidth = Math.max(1.2, r * 0.08);
    ctx.beginPath();
    ctx.arc(0, -r * 0.8, r * 0.8, Math.PI, 0);
    ctx.stroke();
  } else return false;
  void P;
  return true;
}

export const DECOR = {};

// ---------------------------------------------------------------- foreground

export function foreground(g, kind, x, H, rng) {
  if (kind === 'redroad' || kind === 'termites' || kind === 'bigsky') {
    // a spinifex clump right by the lens
    g.beginPath();
    for (let k = 0; k < 9; k++) {
      const a = Math.PI * (0.1 + (k / 8) * 0.8);
      const len = 80 + rng() * 40;
      g.moveTo(x - 4, H);
      g.lineTo(x - Math.cos(a) * len, H - Math.sin(a) * len);
      g.lineTo(x + 4, H);
    }
    g.fill();
  } else if (kind === 'billabong') {
    // a paperbark trunk
    g.fillRect(x - 22, 0, 44, H);
  } else if (kind === 'cattlestation') {
    // a fence post and its wires
    g.fillRect(x - 6, H - 150, 12, 150);
    g.fillRect(x - 200, H - 110, 400, 2);
    g.fillRect(x - 200, H - 70, 400, 2);
  } else if (kind === 'duststorm') {
    // a dead tree snag
    g.beginPath();
    g.moveTo(x - 10, H);
    g.lineTo(x - 4, H - 260 - rng() * 60);
    g.lineTo(x + 4, H - 200);
    g.lineTo(x + 30, H - 240);
    g.lineTo(x + 10, H - 160);
    g.lineTo(x + 14, H);
    g.fill();
  } else return false;
  return true;
}

// ---------------------------------------------------------------- finale

/** The camp at the end of the track: a fire, the billy on, a ute, a lantern and everyone waiting. */
function drawOutbackCamp(ctx, x, y, T, P, t, open) {
  // a ghost gum over the camp with a lantern hung on a branch
  ctx.fillStyle = T('#d8d8e0');
  ctx.beginPath();
  ctx.moveTo(x + 40, y);
  ctx.quadraticCurveTo(x + 60, y - 120, x + 30, y - 220);
  ctx.lineTo(x + 44, y - 222);
  ctx.quadraticCurveTo(x + 76, y - 120, x + 62, y);
  ctx.fill();
  ctx.strokeStyle = T('#d8d8e0');
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 50, y - 150);
  ctx.quadraticCurveTo(x + 110, y - 170, x + 170, y - 160);
  ctx.stroke();
  ctx.fillStyle = T('#3a4a4a');
  for (let k = 0; k < 8; k++) {
    ctx.beginPath();
    ctx.ellipse(x + 20 + k * 22, y - 210 + Math.sin(k * 2) * 20, 22, 12, 0, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = T('#2a2420');
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 150, y - 162);
  ctx.lineTo(x + 150, y - 140);
  ctx.stroke();
  ctx.fillStyle = '#ffd870';
  rr(ctx, x + 144, y - 140, 12, 16, 4);
  ctx.fill();
  glow(ctx, x + 150, y - 132, 60, P.lamp, open ? 0.5 : 0.3);
  // the ute with its tailgate down
  ctx.fillStyle = vg(ctx, y - 50, y, T('#b8b4ac'), T('#5a5650'));
  ctx.fillRect(x + 200, y - 40, 150, 26);
  ctx.beginPath();
  ctx.moveTo(x + 290, y - 40);
  ctx.lineTo(x + 300, y - 66);
  ctx.lineTo(x + 340, y - 66);
  ctx.lineTo(x + 350, y - 40);
  ctx.fill();
  ctx.fillStyle = T('#1a1a1a');
  for (const wx of [230, 320]) {
    ctx.beginPath();
    ctx.arc(x + wx, y - 12, 12, 0, TAU);
    ctx.fill();
  }
  // the campfire with the billy hanging over it on a tripod
  const fx = x + 440;
  glow(ctx, fx, y - 20, 140, '#ff9a4a', open ? 0.55 : 0.4);
  ctx.fillStyle = T('#4a3a2a');
  for (let k = 0; k < 3; k++) {
    ctx.save();
    ctx.translate(fx, y - 4);
    ctx.rotate(-0.6 + k * 0.6);
    ctx.fillRect(-18, -3, 36, 6);
    ctx.restore();
  }
  for (let k = 0; k < 6; k++) {
    const f = fract(t * 1.6 + k / 6);
    ctx.fillStyle = k % 2 ? 'rgba(255,200,80,0.9)' : 'rgba(255,110,40,0.85)';
    ctx.beginPath();
    ctx.ellipse(fx + Math.sin(k * 2.3 + t * 3) * 6, y - 10 - f * 30, 8 - f * 5, 12 - f * 6, 0, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = T('#3a3a3a');
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(fx - 30, y);
  ctx.lineTo(fx, y - 70);
  ctx.lineTo(fx + 30, y);
  ctx.moveTo(fx, y - 70);
  ctx.lineTo(fx, y - 52);
  ctx.stroke();
  ctx.fillStyle = T('#8a8a90');
  ctx.fillRect(fx - 9, y - 52, 18, 16);
  // sparks drifting up, and a shooting star once the gate is open
  for (let k = 0; k < 8; k++) {
    const f = fract(t * 0.5 + k / 8);
    ctx.fillStyle = alpha('#ffb060', 1 - f);
    ctx.fillRect(fx + Math.sin(k * 3 + t) * 20 * f, y - 40 - f * 120, 2, 2);
  }
  if (open) {
    const f = fract(t * 0.25);
    ctx.strokeStyle = alpha('#ffffff', 1 - f);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 200 + f * 300, y - 320 + f * 80);
    ctx.lineTo(x + 160 + f * 300, y - 330 + f * 80);
    ctx.stroke();
  }
  crowd(ctx, x + 520, y - 2, 6, T, 26);
}

export const FINALES = { bigsky: drawOutbackCamp };
