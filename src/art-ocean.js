// Chapter 20 world art: the sea floor, trenches, props, rollers and the deep station at the end.
// Same contract as art.js (world coordinates, tone function T applied to every colour).

import { hash } from './rng.js';
import { rr, vg, backPost, edgeShade } from './art.js';
import { body, topBand, grit, darkPit, glow, ball, crowd, crate } from './art-kit.js';
import { mix, alpha, TAU, fract } from './util.js';

/** Sand ripples left by the swell, a soft wave line every few pixels. */
function ripples(ctx, s, sx0, sx1, col, every = 22) {
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let x = Math.floor(sx0 / every) * every; x < sx1; x += every) {
    if (x < sx0 || x > sx1 - every) continue;
    const y = s.y + 4 + hash(x) * 6;
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + every * 0.5, y - 3, x + every * 0.9, y);
  }
  ctx.stroke();
}

/** Little patches of caustic light dancing over the sand. */
function caustics(ctx, s, sx0, sx1, t, a) {
  if (a <= 0) return;
  ctx.fillStyle = alpha('#ffffff', a);
  for (let x = Math.floor(sx0 / 37) * 37; x < sx1; x += 37) {
    if (x < sx0 || x > sx1 - 14) continue;
    const w = 6 + 6 * (0.5 + 0.5 * Math.sin(t * 1.7 + x * 0.05));
    ctx.fillRect(x + Math.sin(t * 1.1 + x) * 4, s.y + 1 + hash(x * 7) * 3, w, 1.4);
  }
}

// ---------------------------------------------------------------- ground

function sand(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR, light, rip) {
  const G = P.ground;
  body(ctx, s, sx0, sx1, bottom, T, G, 120);
  grit(ctx, s, sx0, sx1, alpha('#000000', 0.22), 9, 90);
  topBand(ctx, s, sx0, sx1, T, G, 9, 1.6);
  ripples(ctx, s, sx0, sx1, alpha(rip, 0.5));
  caustics(ctx, s, sx0, sx1, t, light);
}

export const SEG = {
  harbourdive(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    sand(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR, 0.22, '#8a7a5a');
    // an old rope and a lost tyre half-buried in the sand
    ctx.strokeStyle = alpha('#6a5a40', 0.7);
    ctx.lineWidth = 2;
    for (let x = Math.floor(sx0 / 410) * 410 + 120; x < sx1 - 60; x += 410) {
      if (x < sx0) continue;
      ctx.beginPath();
      ctx.moveTo(x, s.y + 4);
      ctx.bezierCurveTo(x + 20, s.y - 2, x + 30, s.y + 8, x + 56, s.y + 3);
      ctx.stroke();
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  kelpforest(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    sand(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR, 0.2, '#6a6448');
    // rocky patches where the kelp holds on
    ctx.fillStyle = T(mix(P.ground.body, '#3a4a3a', 0.4));
    for (let x = Math.floor(sx0 / 150) * 150; x < sx1; x += 150) {
      if (x < sx0 + 6 || x > sx1 - 40 || hash(x) < 0.5) continue;
      ctx.beginPath();
      ctx.ellipse(x + 16, s.y + 3, 18, 5, 0, Math.PI, 0);
      ctx.fill();
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.42));
  },
  coralreef(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    sand(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR, 0.26, '#c8b088');
    // bits of broken coral in the white sand
    const cols = ['#ff8a8a', '#ffb860', '#c88af0', '#ffffff'];
    for (let x = Math.floor(sx0 / 17) * 17; x < sx1; x += 17) {
      if (x < sx0 || x > sx1 - 4 || hash(x) < 0.72) continue;
      ctx.fillStyle = alpha(cols[Math.floor(hash(x * 3) * 4)], 0.75);
      ctx.fillRect(x, s.y + 1 + hash(x * 5) * 5, 3, 1.8);
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.38));
  },
  shipwreck(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    sand(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR, 0.14, '#7a6448');
    // planks off the wreck, half in the sand
    ctx.fillStyle = T('#5a4028');
    for (let x = Math.floor(sx0 / 230) * 230 + 60; x < sx1 - 50; x += 230) {
      if (x < sx0 || hash(x) < 0.4) continue;
      ctx.save();
      ctx.translate(x, s.y + 3);
      ctx.rotate(-0.06 + hash(x * 3) * 0.12);
      ctx.fillRect(0, -3, 46, 4);
      ctx.restore();
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.45));
  },
  whalesong(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    sand(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR, 0.06, '#2a3242');
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
  deepstation(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    sand(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR, 0, '#1e222c');
    // the station's cable along the floor, with a little light blinking on it
    ctx.fillStyle = T('#14161c');
    ctx.fillRect(sx0, s.y + 6, sx1 - sx0, 3);
    for (let x = Math.floor(sx0 / 200) * 200 + 90; x < sx1 - 4; x += 200) {
      if (x < sx0) continue;
      const on = fract(t * 0.8 + x * 0.003) < 0.4;
      ctx.fillStyle = on ? '#7af0ff' : alpha('#7af0ff', 0.25);
      ctx.fillRect(x, s.y + 5, 3, 3);
      if (on) glow(ctx, x + 1.5, s.y + 6, 12, '#7af0ff', 0.3);
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
};

/** Trenches in the sea floor. Returns false when the terrain is not one of ours. */
export function pit(ctx, terr, P, T, a, b, bottom, t) {
  if (!(terr in SEG)) return false;
  darkPit(ctx, T, P, a, b, bottom, 110);
  // a few bubbles coming up out of the dark
  const top = Math.max(a.y, b.y);
  ctx.strokeStyle = alpha('#e0f8ff', 0.45);
  ctx.lineWidth = 1;
  const w = b.x0 - a.x1;
  for (let k = 0; k < 5; k++) {
    const f = fract(t * 0.35 + k * 0.23);
    const bx = a.x1 + w * (0.2 + 0.6 * hash(k * 13 + a.x1)) + Math.sin(t * 3 + k) * 3;
    ctx.beginPath();
    ctx.arc(bx, top + 90 - f * 90, 1.6 + k * 0.4, 0, TAU);
    ctx.stroke();
  }
  return true;
}

// ---------------------------------------------------------------- props

/** Wavy seaweed strands tied to a point, swaying with the swell. */
function weed(ctx, x, yb, h, col, seed, n = 3) {
  ctx.strokeStyle = col;
  ctx.lineWidth = 2.4;
  for (let k = 0; k < n; k++) {
    const sx = x + (k - (n - 1) / 2) * 4;
    const hh = h * (0.7 + hash(seed + k) * 0.3);
    ctx.beginPath();
    ctx.moveTo(sx, yb);
    ctx.bezierCurveTo(sx - 6, yb - hh * 0.33, sx + 6, yb - hh * 0.66, sx + (hash(seed * 3 + k) - 0.5) * 8, yb - hh);
    ctx.stroke();
  }
}

/** A rock with soft highlights: the base of boulders, blocks and arches. */
function rock(ctx, x, y, w, h, T, light, dark, seed) {
  ctx.fillStyle = vg(ctx, y, y + h, T(light), T(dark));
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x + w * 0.04, y + h * 0.3);
  ctx.quadraticCurveTo(x + w * 0.1, y + h * (0.05 + hash(seed) * 0.08), x + w * 0.35, y + h * 0.04);
  ctx.quadraticCurveTo(x + w * 0.7, y - h * 0.02, x + w * 0.92, y + h * 0.18);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
}

export const OB = {
  // ---------- The Harbour Dive
  creelPots(ctx, o, T) {
    const { x, y, w, h } = o;
    // two lobster pots dropped off a boat, ropes going up: land on top
    for (const [px, pw, py] of [[x, w * 0.55, y + 6], [x + w * 0.5, w * 0.5, y]]) {
      const ph = y + h - py;
      ctx.fillStyle = T('#7a5a3a');
      ctx.fillRect(px, y + h - 4, pw, 4);
      ctx.fillStyle = vg(ctx, py, y + h, T('#d8c098'), T('#8a6a48'));
      ctx.beginPath();
      ctx.moveTo(px, y + h - 4);
      ctx.lineTo(px, py + ph * 0.35);
      ctx.quadraticCurveTo(px + pw / 2, py - ph * 0.2, px + pw, py + ph * 0.35);
      ctx.lineTo(px + pw, y + h - 4);
      ctx.fill();
      ctx.strokeStyle = alpha('#3a2a1a', 0.55);
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let k = 1; k < 5; k++) {
        ctx.moveTo(px + (k * pw) / 5, y + h - 4);
        ctx.lineTo(px + (k * pw) / 5, py + ph * 0.15);
      }
      for (let k = 1; k < 4; k++) {
        ctx.moveTo(px, y + h - 4 - (k * (ph - 4)) / 4);
        ctx.lineTo(px + pw, y + h - 4 - (k * (ph - 4)) / 4);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = T('#c8a870');
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.75, y);
    ctx.lineTo(x + w * 0.8, y - 120);
    ctx.stroke();
  },
  urchinPatch(ctx, o, T) {
    const { x, y, w, h } = o;
    // a cluster of purple sea urchins, all spines: hop over
    for (let k = 0; k < 4; k++) {
      const cx = x + 8 + (k * (w - 16)) / 3;
      const r = (k % 2 ? 9 : 12) + hash(o.seed + k) * 3;
      const cy = y + h - r * 0.7;
      ctx.strokeStyle = T('#5a2a6a');
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let j = 0; j < 18; j++) {
        const a = Math.PI + (j * Math.PI) / 17;
        const l = r * (1.5 + hash(o.seed + j * 7) * 0.9) * (h / 46);
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l);
      }
      ctx.stroke();
      ctx.fillStyle = vg(ctx, cy - r, cy + r, T('#a85ac0'), T('#3a1a4a'));
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.fill();
    }
  },
  mooredKeel(ctx, o, T) {
    const { x, y, w, h } = o;
    // the hull of a fishing boat moored above, its keel down in the water: duck under
    ctx.strokeStyle = T('#5a4a3a');
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + w + 10, y + h * 0.4);
    ctx.lineTo(x + w + 50, o.ground);
    ctx.stroke();
    ctx.fillStyle = vg(ctx, y - 60, y + h, T('#3a6a9a'), T('#1a2a40'));
    ctx.beginPath();
    ctx.moveTo(x - 30, y - 80);
    ctx.lineTo(x + w + 30, y - 80);
    ctx.quadraticCurveTo(x + w + 20, y + h * 0.4, x + w * 0.7, y + h * 0.55);
    ctx.lineTo(x + w * 0.2, y + h * 0.55);
    ctx.quadraticCurveTo(x - 20, y + h * 0.4, x - 30, y - 80);
    ctx.fill();
    ctx.fillStyle = T('#c83a2a');
    ctx.fillRect(x - 24, y - 20, w + 48, 6);
    ctx.fillStyle = T('#2a2420');
    ctx.fillRect(x + w * 0.15, y + h * 0.5, w * 0.6, h * 0.5);
    ctx.fillStyle = alpha('#9ac8a0', 0.6);
    for (let k = 0; k < 9; k++) ctx.fillRect(x + w * 0.15 + (k * w * 0.6) / 9, y + h - 3, 4, 3 + hash(o.seed + k) * 6);
  },
  harbourBlocks(ctx, o, T) {
    const { x, y, w, h } = o;
    // concrete blocks from the harbour wall, stacked and weedy: climb on top
    const bw = w / 3;
    for (let r = 0; r < 2; r++) {
      const n = r ? 2 : 3;
      for (let k = 0; k < n; k++) {
        const bx = x + k * bw + (r ? bw / 2 : 0);
        const by = r ? y : y + h / 2;
        ctx.fillStyle = vg(ctx, by, by + h / 2, T('#a8aca8'), T('#5a605c'));
        ctx.fillRect(bx + 1, by, bw - 2, h / 2 - 1);
        ctx.fillStyle = alpha('#3a6a3a', 0.6);
        ctx.fillRect(bx + 1, by, bw - 2, 3);
      }
    }
    weed(ctx, x + w * 0.1, y + h, 40, T('#3a7a4a'), o.seed);
    weed(ctx, x + w * 0.9, y + h, 34, T('#3a7a4a'), o.seed + 5);
  },
  // ---------- The Kelp Forest
  pinkBoulder(ctx, o, T) {
    const { x, y, w, h } = o;
    // a boulder with pink coralline and a star on it: jump on top
    rock(ctx, x, y, w, h, T, '#8a9a88', '#3a4a40', o.seed);
    ctx.fillStyle = T('#e88aa8');
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.arc(x + 8 + hash(o.seed + k) * (w - 16), y + 8 + hash(o.seed * 3 + k) * (h - 16), 3, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = T('#ff8a3a');
    ctx.save();
    ctx.translate(x + w * 0.6, y + 6);
    for (let k = 0; k < 5; k++) {
      ctx.rotate(TAU / 5);
      ctx.fillRect(-1.4, 0, 2.8, 7);
    }
    ctx.restore();
  },
  jellyDrift(ctx, o, T, P, t = 0) {
    const { x, y, w, h } = o;
    // moon jellies drifting low over the sand: they sting, hop over
    for (let k = 0; k < 2; k++) {
      const cx = x + w * (0.3 + k * 0.4);
      const cy = y + 10 + Math.sin(t * 2 + k * 2) * 3;
      const r = w * 0.2;
      ctx.strokeStyle = alpha('#f0d8ff', 0.7);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let j = 0; j < 5; j++) {
        const tx = cx - r * 0.7 + (j * r * 1.4) / 4;
        ctx.moveTo(tx, cy);
        ctx.quadraticCurveTo(tx + Math.sin(t * 3 + j) * 4, cy + (y + h - cy) * 0.5, tx + Math.sin(t * 2 + j) * 3, y + h - 2);
      }
      ctx.stroke();
      ctx.fillStyle = alpha('#e8d0ff', 0.75);
      ctx.beginPath();
      ctx.ellipse(cx, cy, r, r * 0.6, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = alpha('#c88ae8', 0.8);
      ctx.beginPath();
      ctx.arc(cx, cy - r * 0.2, r * 0.25, 0, TAU);
      ctx.fill();
    }
    void T;
  },
  kelpArch(ctx, o, T) {
    const { x, y, w, h } = o;
    // a raft of kelp lying across the way, held up by two stalks: duck under
    backPost(ctx, x + 6, y + h / 2, o.ground, 6, T('#5a6a2a'));
    backPost(ctx, x + w - 6, y + h / 2, o.ground, 6, T('#5a6a2a'));
    ctx.fillStyle = vg(ctx, y, y + h, T('#a8a040'), T('#5a5a1a'));
    ctx.beginPath();
    ctx.moveTo(x - 16, y + h * 0.5);
    for (let k = 0; k <= 8; k++) ctx.lineTo(x - 16 + (k * (w + 32)) / 8, y + (k % 2 ? 0 : 6) + hash(o.seed + k) * 4);
    for (let k = 8; k >= 0; k--) ctx.lineTo(x - 16 + (k * (w + 32)) / 8, y + h - (k % 2 ? 2 : 8));
    ctx.fill();
    ctx.fillStyle = T('#c8b850');
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      ctx.arc(x + 6 + (k * w) / 6, y + h * 0.5, 3.2, 0, TAU);
      ctx.fill();
    }
  },
  kelpRock(ctx, o, T) {
    const { x, y, w, h } = o;
    // a big rock with a stand of kelp on top: climb it
    rock(ctx, x, y, w, h, T, '#7a8a78', '#2a3a30', o.seed);
    ctx.fillStyle = alpha('#e88aa8', 0.8);
    for (let k = 0; k < 8; k++) ctx.fillRect(x + 10 + hash(o.seed + k) * (w - 20), y + 14 + hash(o.seed * 5 + k) * (h - 24), 4, 3);
    weed(ctx, x + w * 0.3, y + 4, 90, T('#8a8a2a'), o.seed, 4);
    weed(ctx, x + w * 0.72, y + 6, 70, T('#7a7a24'), o.seed + 9, 3);
  },
  // ---------- The Coral Reef
  brainCoral(ctx, o, T) {
    const { x, y, w, h } = o;
    // a round brain coral, all wiggly grooves: jump on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#f0c070'), T('#a8783a'));
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h, w / 2, h, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = alpha('#7a4a1a', 0.55);
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    for (let k = 1; k < 5; k++) {
      const ry = (h * k) / 5;
      for (let j = 0; j < 10; j++) {
        const a0 = Math.PI + (j * Math.PI) / 10;
        const a1 = a0 + Math.PI / 10;
        const rx = (w / 2) * (1 - k / 6);
        ctx.moveTo(x + w / 2 + Math.cos(a0) * rx, y + h + Math.sin(a0) * (h - ry * 0.6));
        ctx.quadraticCurveTo(x + w / 2 + Math.cos((a0 + a1) / 2) * (rx + (j % 2 ? 3 : -3)), y + h + Math.sin((a0 + a1) / 2) * (h - ry * 0.6), x + w / 2 + Math.cos(a1) * rx, y + h + Math.sin(a1) * (h - ry * 0.6));
      }
    }
    ctx.stroke();
  },
  fireCoral(ctx, o, T) {
    const { x, y, w, h } = o;
    // fire coral, orange and stinging: hop over
    for (let k = 0; k < 5; k++) {
      const bx = x + 6 + (k * (w - 12)) / 4;
      const top = y + (k % 2 ? 10 : 0) + hash(o.seed + k) * 6;
      ctx.fillStyle = vg(ctx, top, y + h, T('#ffb040'), T('#c84a1a'));
      ctx.beginPath();
      ctx.moveTo(bx - 5, y + h);
      ctx.lineTo(bx - 3, top + 8);
      ctx.lineTo(bx - 7, top + 2);
      ctx.lineTo(bx, top);
      ctx.lineTo(bx + 6, top + 4);
      ctx.lineTo(bx + 3, top + 10);
      ctx.lineTo(bx + 5, y + h);
      ctx.fill();
      ctx.fillStyle = alpha('#fff0a0', 0.9);
      ctx.fillRect(bx - 1, top + 1, 2, 2);
    }
  },
  coralArch(ctx, o, T) {
    const { x, y, w, h } = o;
    // a natural arch of coral with fans on top: duck under
    backPost(ctx, x + 8, y + h / 2, o.ground, 14, T('#b86a7a'));
    backPost(ctx, x + w - 8, y + h / 2, o.ground, 14, T('#b86a7a'));
    rock(ctx, x - 10, y, w + 20, h, T, '#f08aa0', '#9a3a5a', o.seed);
    const cols = ['#ffd84a', '#c88af0', '#ffffff', '#5ae0d0'];
    for (let k = 0; k < 7; k++) {
      ctx.fillStyle = T(cols[k % 4]);
      ctx.beginPath();
      ctx.arc(x + (k * w) / 6, y + 4 + hash(o.seed + k) * 6, 4 + hash(k * 3) * 3, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = T('#e04a8a');
    ctx.beginPath();
    ctx.moveTo(x + w * 0.4, y + 4);
    ctx.quadraticCurveTo(x + w * 0.3, y - 26, x + w * 0.4, y - 34);
    ctx.quadraticCurveTo(x + w * 0.55, y - 24, x + w * 0.46, y + 4);
    ctx.fill();
  },
  tableCoral(ctx, o, T) {
    const { x, y, w, h } = o;
    // a great flat table coral on a thick stem: climb on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#c8a070'), T('#6a4a30'));
    ctx.beginPath();
    ctx.moveTo(x + w * 0.35, y + h);
    ctx.quadraticCurveTo(x + w * 0.42, y + h * 0.5, x + w * 0.3, y + 12);
    ctx.lineTo(x + w * 0.7, y + 12);
    ctx.quadraticCurveTo(x + w * 0.58, y + h * 0.5, x + w * 0.65, y + h);
    ctx.fill();
    ctx.fillStyle = vg(ctx, y, y + 16, T('#a8e0a0'), T('#4a8a5a'));
    rr(ctx, x, y, w, 16, 8);
    ctx.fill();
    ctx.fillStyle = alpha('#e8ffe0', 0.5);
    for (let k = 0; k < 14; k++) ctx.fillRect(x + 6 + (k * (w - 12)) / 13, y + 3, 2, 2);
    // a clownfish living underneath
    const fx = x + w * 0.2;
    const fy = y + 30;
    ctx.fillStyle = T('#ff8a2a');
    ctx.beginPath();
    ctx.ellipse(fx, fy, 8, 4.4, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#ffffff');
    ctx.fillRect(fx - 2, fy - 4, 2.4, 8);
    weed(ctx, x + w * 0.85, y + h, 30, T('#5ac8a0'), o.seed);
  },
  // ---------- The Shipwreck
  treasureChest(ctx, o, T) {
    const { x, y, w, h } = o;
    // a sea chest from the wreck, lid open a crack and a gold glint: jump on top
    crate(ctx, x, y + 10, w, h - 10, T, '#8a6038', '#4a3018');
    ctx.fillStyle = vg(ctx, y, y + 12, T('#9a7040'), T('#5a3a1a'));
    rr(ctx, x - 2, y, w + 4, 12, 5);
    ctx.fill();
    ctx.fillStyle = T('#c8a040');
    ctx.fillRect(x + 6, y, 4, h);
    ctx.fillRect(x + w - 10, y, 4, h);
    ctx.fillRect(x + w / 2 - 4, y + 9, 8, 9);
    glow(ctx, x + w / 2, y + 11, 18, '#ffd860', 0.3);
  },
  rustyAnchor(ctx, o, T) {
    const { x, y, w, h } = o;
    // a big rusty anchor stuck in the sand, flukes up: hop over
    const cx = x + w / 2;
    ctx.strokeStyle = T('#8a4a2a');
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, y + 8);
    ctx.lineTo(cx, y + h - 6);
    ctx.moveTo(cx - w * 0.4, y + h * 0.45);
    ctx.quadraticCurveTo(cx - w * 0.3, y + h - 4, cx, y + h - 4);
    ctx.quadraticCurveTo(cx + w * 0.3, y + h - 4, cx + w * 0.4, y + h * 0.45);
    ctx.moveTo(cx - 12, y + 14);
    ctx.lineTo(cx + 12, y + 14);
    ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx, y + 4, 5, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = T('#8a4a2a');
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * w * 0.4, y + h * 0.45 - 8);
      ctx.lineTo(cx + s * w * 0.48, y + h * 0.45 + 4);
      ctx.lineTo(cx + s * w * 0.32, y + h * 0.5);
      ctx.fill();
    }
  },
  fallenMast(ctx, o, T) {
    const { x, y, w, h } = o;
    // the ship's mast fallen across a rock, sail rags trailing: duck under
    backPost(ctx, x + w * 0.85, y + h / 2, o.ground, 20, T('#3a4048'));
    ctx.fillStyle = vg(ctx, y, y + h, T('#8a6a48'), T('#4a3420'));
    ctx.beginPath();
    ctx.moveTo(x - 40, y + h * 0.2);
    ctx.lineTo(x + w + 20, y + h * 0.1);
    ctx.lineTo(x + w + 20, y + h * 0.75);
    ctx.lineTo(x - 40, y + h * 0.85);
    ctx.fill();
    ctx.fillStyle = T('#5a3a20');
    ctx.fillRect(x + w * 0.3, y - 10, 6, h + 6);
    ctx.fillRect(x + w * 0.3 - 30, y - 6, 66, 5);
    ctx.fillStyle = alpha('#e8d8b8', 0.55);
    ctx.beginPath();
    ctx.moveTo(x + w * 0.3 - 28, y - 2);
    ctx.lineTo(x + w * 0.3 + 34, y - 2);
    ctx.lineTo(x + w * 0.3 + 20, y + h * 0.5);
    ctx.lineTo(x + w * 0.3 - 10, y + h * 0.6);
    ctx.fill();
  },
  wreckBow(ctx, o, T) {
    const { x, y, w, h } = o;
    // the bow of the old ship, sitting upright in the sand: climb onto the deck
    ctx.fillStyle = vg(ctx, y, y + h, T('#7a5a3a'), T('#3a2414'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + 8);
    ctx.lineTo(x + w * 0.8, y + 4);
    ctx.quadraticCurveTo(x + w + 18, y, x + w + 10, y + h * 0.45);
    ctx.quadraticCurveTo(x + w, y + h, x + w * 0.6, y + h);
    ctx.fill();
    ctx.strokeStyle = alpha('#1e1208', 0.55);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let k = 1; k < 6; k++) {
      ctx.moveTo(x, y + 8 + (k * (h - 8)) / 6);
      ctx.lineTo(x + w * 0.85, y + 6 + (k * (h - 8)) / 6);
    }
    ctx.stroke();
    ctx.fillStyle = T('#c8a040');
    ctx.fillRect(x - 2, y + 2, w * 0.85, 4);
    for (const f of [0.25, 0.55]) {
      ctx.fillStyle = T('#1e1610');
      ctx.beginPath();
      ctx.arc(x + w * f, y + h * 0.45, 6, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = T('#c8a040');
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
    ctx.fillStyle = alpha('#e88a5a', 0.6);
    for (let k = 0; k < 6; k++) ctx.fillRect(x + 8 + hash(o.seed + k) * (w - 20), y + h * 0.6 + hash(o.seed * 7 + k) * (h * 0.3), 5, 3);
  },
  // ---------- Whale Song
  giantClam(ctx, o, T, P, t = 0) {
    const { x, y, w, h } = o;
    // a giant clam, lips blue and gently opening: jump on top
    const open = 0.5 + 0.5 * Math.sin(t * 0.8 + o.seed);
    ctx.fillStyle = vg(ctx, y, y + h, T('#c8c0b0'), T('#6a6458'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    for (let k = 0; k <= 6; k++) ctx.lineTo(x + (k * w) / 6, y + (k % 2 ? 6 : 0) + Math.abs(k - 3) * 3);
    ctx.lineTo(x + w, y + h);
    ctx.fill();
    ctx.fillStyle = T(mix('#3a8ae0', '#2a2a6a', 0.2));
    ctx.fillRect(x + 6, y + h * 0.35, w - 12, 2 + open * 4);
    glow(ctx, x + w / 2, y + h * 0.4, 22, '#6ac8ff', 0.15 + open * 0.15);
  },
  anemones(ctx, o, T, P, t = 0) {
    const { x, y, w, h } = o;
    // a bed of anemones waving their tentacles: they sting, hop over
    for (let k = 0; k < 3; k++) {
      const cx = x + 10 + (k * (w - 20)) / 2;
      const col = ['#ff8ac8', '#ffb060', '#a8f0d0'][k];
      ctx.fillStyle = T('#8a4a6a');
      ctx.fillRect(cx - 6, y + h * 0.55, 12, h * 0.45);
      ctx.strokeStyle = T(col);
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let j = 0; j < 9; j++) {
        const a = Math.PI + 0.25 + (j * (Math.PI - 0.5)) / 8;
        const l = h * 0.5;
        const sx = cx + Math.cos(a) * 5;
        const sy = y + h * 0.55;
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(sx + Math.cos(a) * l * 0.5 + Math.sin(t * 3 + j) * 3, sy + Math.sin(a) * l * 0.5, sx + Math.cos(a) * l + Math.sin(t * 2 + j + k) * 4, sy + Math.sin(a) * l);
      }
      ctx.stroke();
    }
  },
  rockLedge(ctx, o, T) {
    const { x, y, w, h } = o;
    // an overhanging ledge of dark rock with sponges under it: duck under
    backPost(ctx, x + w + 6, y, o.ground, 24, T('#1a2236'));
    ctx.fillStyle = vg(ctx, y, y + h, T('#4a5670'), T('#1a2236'));
    ctx.beginPath();
    ctx.moveTo(x - 10, y + h * 0.2);
    ctx.quadraticCurveTo(x + w * 0.3, y - 10, x + w + 20, y);
    ctx.lineTo(x + w + 20, y + h * 0.9);
    ctx.quadraticCurveTo(x + w * 0.5, y + h * 1.05, x - 6, y + h * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = T('#e8a040');
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.ellipse(x + 10 + (k * w) / 5, y + h * 0.88, 4, 6, 0, 0, Math.PI);
      ctx.fill();
    }
  },
  basaltBlock(ctx, o, T) {
    const { x, y, w, h } = o;
    // hexagonal basalt columns: climb on top
    const n = 5;
    for (let k = 0; k < n; k++) {
      const cx = x + (k * w) / n;
      const top = y + (k % 2 ? 6 : 0);
      ctx.fillStyle = vg(ctx, top, y + h, T('#5a6478'), T('#1e2432'));
      ctx.fillRect(cx + 1, top, w / n - 2, y + h - top);
      ctx.fillStyle = T('#6e7890');
      ctx.fillRect(cx + 1, top, w / n - 2, 3);
    }
    ctx.fillStyle = alpha('#c8f0ff', 0.5);
    for (let k = 0; k < 4; k++) ctx.fillRect(x + hash(o.seed + k) * w, y + 10 + hash(o.seed * 3 + k) * (h - 20), 2, 2);
  },
  // ---------- The Deep Station
  cableReel(ctx, o, T) {
    const { x, y, w, h } = o;
    // a drum of cable for the station, on its side: jump on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#e8a030'), T('#8a5a18'));
    rr(ctx, x, y, w, h, 6);
    ctx.fill();
    ctx.fillStyle = T('#2a2a30');
    for (let k = 1; k < 6; k++) ctx.fillRect(x + 4, y + (k * h) / 6, w - 8, 2);
    ctx.fillStyle = '#7af0ff';
    ctx.fillRect(x + w - 10, y + 4, 4, 4);
    glow(ctx, x + w - 8, y + 6, 14, '#7af0ff', 0.3);
  },
  ventChimney(ctx, o, T, P, t = 0) {
    const { x, y, w, h } = o;
    // little vent chimneys puffing warm water: hop over
    for (let k = 0; k < 3; k++) {
      const cx = x + 10 + (k * (w - 20)) / 2;
      const top = y + 8 + (k === 1 ? 0 : 8);
      ctx.fillStyle = vg(ctx, top, y + h, T('#5a4a48'), T('#1e1614'));
      ctx.beginPath();
      ctx.moveTo(cx - 8, y + h);
      ctx.lineTo(cx - 4, top);
      ctx.lineTo(cx + 4, top);
      ctx.lineTo(cx + 8, y + h);
      ctx.fill();
      for (let j = 0; j < 3; j++) {
        const f = fract(t * 0.8 + j / 3 + k * 0.2);
        ctx.fillStyle = alpha('#c8b0a0', 0.4 * (1 - f));
        ctx.beginPath();
        ctx.arc(cx + Math.sin(t * 3 + j) * 2, top - f * 14, 3 + f * 3, 0, TAU);
        ctx.fill();
      }
      glow(ctx, cx, top, 10, '#ff8a3a', 0.3);
    }
  },
  airPipe(ctx, o, T) {
    const { x, y, w, h } = o;
    // a big pipe on legs carrying air out to the station: duck under
    backPost(ctx, x + 10, y + h / 2, o.ground, 6, T('#2a3040'));
    backPost(ctx, x + w - 10, y + h / 2, o.ground, 6, T('#2a3040'));
    ctx.fillStyle = vg(ctx, y, y + h, T('#a8b4c8'), T('#3a4458'));
    rr(ctx, x - 20, y + h * 0.15, w + 40, h * 0.7, h * 0.35);
    ctx.fill();
    ctx.fillStyle = T('#e8a030');
    for (let k = 0; k < 4; k++) ctx.fillRect(x + (k * w) / 3 - 3, y + h * 0.1, 6, h * 0.8);
    ctx.fillStyle = '#ff5a5a';
    ctx.fillRect(x + w / 2 - 2, y + h * 0.8, 4, 4);
    glow(ctx, x + w / 2, y + h * 0.82, 14, '#ff5a5a', 0.3);
  },
  stationPod(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a storage pod of the station, round windows lit: climb on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#c8d0dc'), T('#4a5468'));
    rr(ctx, x, y, w, h - 10, 18);
    ctx.fill();
    ctx.fillStyle = T('#2a3040');
    ctx.fillRect(x + 8, y + h - 12, 8, 12);
    ctx.fillRect(x + w - 16, y + h - 12, 8, 12);
    for (const f of [0.25, 0.5, 0.75]) {
      ctx.fillStyle = T('#3a4458');
      ctx.beginPath();
      ctx.arc(x + w * f, y + h * 0.42, 9, 0, TAU);
      ctx.fill();
      ctx.fillStyle = P.window;
      ctx.beginPath();
      ctx.arc(x + w * f, y + h * 0.42, 6, 0, TAU);
      ctx.fill();
      glow(ctx, x + w * f, y + h * 0.42, 26, P.window, 0.2);
    }
    ctx.fillStyle = T('#e8a030');
    ctx.fillRect(x, y + h * 0.7, w, 4);
  },
};

// ---------------------------------------------------------------- rollers

export function roller(ctx, m, r, T, P) {
  if (m.skin === 'mooringBuoy') {
    // a mooring buoy come loose, rolling along the bottom
    ball(ctx, r, T, '#ff9a5a', '#c84a1a');
    ctx.fillStyle = T('#ffffff');
    ctx.fillRect(-r, -r * 0.15, r * 2, r * 0.3);
  } else if (m.skin === 'rollingUrchin') {
    // a sea urchin bowling along on its spines
    ctx.strokeStyle = T('#5a2a6a');
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let k = 0; k < 20; k++) {
      const a = (k * TAU) / 20;
      ctx.moveTo(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.stroke();
    ball(ctx, r * 0.6, T, '#c87ae0', '#4a1a5a');
  } else if (m.skin === 'pufferfish') {
    // a puffed-up pufferfish, tumbling
    ball(ctx, r, T, '#f8e8a0', '#c8a040');
    ctx.fillStyle = T('#8a6a20');
    for (let k = 0; k < 14; k++) {
      const a = (k * TAU) / 14;
      ctx.fillRect(Math.cos(a) * r - 1, Math.sin(a) * r - 1, 2, 2);
    }
    ctx.fillStyle = T('#ffffff');
    ctx.beginPath();
    ctx.arc(r * 0.35, -r * 0.2, r * 0.22, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#101010');
    ctx.beginPath();
    ctx.arc(r * 0.4, -r * 0.2, r * 0.1, 0, TAU);
    ctx.fill();
  } else if (m.skin === 'cannonBall') {
    // an old cannonball rolling out of the wreck
    ball(ctx, r, T, '#6a6a72', '#1e1e24');
    ctx.fillStyle = alpha('#c87a4a', 0.5);
    ctx.beginPath();
    ctx.arc(-r * 0.2, r * 0.3, r * 0.3, 0, TAU);
    ctx.fill();
  } else if (m.skin === 'sandDollar') {
    // a big sand dollar rolling on its edge
    ball(ctx, r, T, '#e8dcc8', '#a8987a');
    ctx.strokeStyle = alpha('#8a7a5a', 0.8);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = (k * TAU) / 5;
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6);
    }
    ctx.stroke();
  } else if (m.skin === 'glowJelly') {
    // a round comb jelly rolling along, rainbow lights running down its rows
    ctx.fillStyle = alpha('#c8f0ff', 0.35);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    const cols = ['#ff5ac8', '#5af0ff', '#ffe85a', '#8aff8a'];
    for (let k = 0; k < 8; k++) {
      const a = (k * TAU) / 8;
      ctx.fillStyle = cols[k % 4];
      ctx.fillRect(Math.cos(a) * r * 0.7 - 1.5, Math.sin(a) * r * 0.7 - 1.5, 3, 3);
    }
    glow(ctx, 0, 0, r * 1.6, '#7af0ff', 0.25);
  } else return false;
  void P;
  return true;
}

// ---------------------------------------------------------------- decor

export const DECOR = {
  seagrass(ctx, d, T, P) {
    ctx.strokeStyle = T(mix(P.near, '#5ac870', 0.5));
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const h = (10 + hash(d.seed + k) * 12) * d.s;
      ctx.moveTo(d.x + k * 2, d.y);
      ctx.quadraticCurveTo(d.x + k * 2 - 3, d.y - h * 0.5, d.x + k * 2 + 2, d.y - h);
    }
    ctx.stroke();
  },
  kelpSprig(ctx, d, T) {
    weed(ctx, d.x, d.y, 26 * d.s, T('#8a8a2a'), d.seed, 2);
  },
  seaFan(ctx, d, T) {
    ctx.strokeStyle = T(['#e04a8a', '#c88af0', '#ff8a5a'][d.seed % 3]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI * 0.85 + (k * Math.PI * 0.7) / 6;
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x + Math.cos(a) * 16 * d.s, d.y + Math.sin(a) * 16 * d.s);
    }
    ctx.stroke();
  },
  bottle(ctx, d, T) {
    ctx.save();
    ctx.translate(d.x, d.y - 2);
    ctx.rotate(-0.3);
    ctx.fillStyle = alpha('#6ac890', 0.7);
    rr(ctx, -6, -3, 12, 6, 3);
    ctx.fill();
    ctx.fillRect(6, -1.5, 4, 3);
    ctx.fillStyle = T('#f0e0c0');
    ctx.fillRect(-3, -1.4, 6, 2.8);
    ctx.restore();
  },
  glowShell(ctx, d, T, P) {
    glow(ctx, d.x, d.y - 3, 14, '#7af0ff', 0.25);
    ctx.fillStyle = T('#c8f0ff');
    ctx.beginPath();
    ctx.arc(d.x, d.y, 3.4 * d.s, Math.PI, 0);
    ctx.fill();
    void P;
  },
};

// ---------------------------------------------------------------- foreground

export function foreground(g, kind, x, H, rng) {
  if (kind === 'harbourdive') {
    // a harbour piling, green with weed
    g.fillRect(x - 18, 0, 36, H);
  } else if (kind === 'kelpforest') {
    // a kelp stalk right up close, swaying
    g.beginPath();
    g.moveTo(x - 6, H);
    g.quadraticCurveTo(x + 30, H * 0.5, x - 10, 0);
    g.lineTo(x + 8, 0);
    g.quadraticCurveTo(x + 46, H * 0.5, x + 8, H);
    g.fill();
    for (let k = 0; k < 6; k++) {
      g.beginPath();
      g.ellipse(x + 20, H * (0.15 + k * 0.14), 30, 7, 0.5, 0, TAU);
      g.fill();
    }
  } else if (kind === 'coralreef' || kind === 'whalesong') {
    // a stand of branching coral or rock close by
    g.beginPath();
    g.arc(x, H, 70 + rng() * 40, Math.PI, 0);
    g.fill();
    g.fillRect(x - 30, H - 200, 10, 140);
    g.fillRect(x + 16, H - 170, 10, 110);
  } else if (kind === 'shipwreck') {
    // a broken rib of the ship
    g.beginPath();
    g.moveTo(x - 10, H);
    g.quadraticCurveTo(x - 30, H * 0.4, x + 30, 40);
    g.lineTo(x + 46, 46);
    g.quadraticCurveTo(x - 6, H * 0.4, x + 14, H);
    g.fill();
  } else if (kind === 'deepstation') {
    // a mooring leg of the station
    g.fillRect(x - 10, 0, 20, H);
    g.fillRect(x - 30, H * 0.4, 60, 8);
  } else return false;
  return true;
}

// ---------------------------------------------------------------- finale

/** The deep station on the sea floor: a dome with round windows, a moon pool and everyone waving. */
function drawStationFinale(ctx, x, y, T, P, t, open) {
  // legs and the main dome
  ctx.fillStyle = T('#2a3040');
  for (const f of [40, 180, 320]) ctx.fillRect(x + f, y - 40, 10, 40);
  ctx.fillStyle = vg(ctx, y - 220, y - 30, T('#d8e0ec'), T('#5a6478'));
  ctx.beginPath();
  ctx.ellipse(x + 185, y - 40, 190, 170, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = T('#e8a030');
  ctx.fillRect(x - 5, y - 48, 380, 8);
  // two rows of round windows, lit
  for (let row = 0; row < 2; row++) {
    const n = row ? 4 : 6;
    for (let k = 0; k < n; k++) {
      const wx = x + 185 + (k - (n - 1) / 2) * (row ? 62 : 52);
      const wy = y - 90 - row * 60;
      ctx.fillStyle = T('#3a4458');
      ctx.beginPath();
      ctx.arc(wx, wy, 15, 0, TAU);
      ctx.fill();
      const lit = open || fract(t * 0.3 + k * 0.17 + row * 0.5) < 0.85;
      ctx.fillStyle = lit ? P.window : alpha(P.window, 0.3);
      ctx.beginPath();
      ctx.arc(wx, wy, 11, 0, TAU);
      ctx.fill();
      if (lit) glow(ctx, wx, wy, 44, P.window, 0.22);
    }
  }
  // the beacon on top, turning
  ctx.fillStyle = T('#3a4458');
  ctx.fillRect(x + 180, y - 228, 10, 20);
  const on = fract(t * 0.6) < 0.5;
  ctx.fillStyle = on ? '#7af0ff' : alpha('#7af0ff', 0.3);
  ctx.beginPath();
  ctx.arc(x + 185, y - 232, 6, 0, TAU);
  ctx.fill();
  glow(ctx, x + 185, y - 232, open ? 120 : 70, '#7af0ff', on ? 0.35 : 0.12);
  // the moon pool, where submarines come in, and everyone waiting along the edge
  ctx.fillStyle = alpha('#7af0ff', 0.35);
  ctx.fillRect(x + 390, y - 6, 150, 6);
  ctx.fillStyle = T('#a8b4c8');
  ctx.fillRect(x + 380, y - 8, 10, 8);
  ctx.fillRect(x + 540, y - 8, 10, 8);
  crowd(ctx, x + 400, y - 8, open ? 6 : 3, T, 24);
  // lantern fish circling the dome
  for (let k = 0; k < (open ? 12 : 6); k++) {
    const a = t * 0.4 + (k * TAU) / 12;
    const fx = x + 185 + Math.cos(a) * 240;
    const fy = y - 140 + Math.sin(a) * 90;
    ctx.fillStyle = alpha('#c8ff9a', 0.6 + 0.4 * Math.sin(t * 3 + k));
    ctx.fillRect(fx, fy, 3, 3);
  }
}

export const FINALES = { deepstation: drawStationFinale };
