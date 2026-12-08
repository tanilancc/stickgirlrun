// Chapter 11 world art: ground, pits, props, rollers and the festa finale on the quay. Same
// contract as art.js (world coordinates, tone function T applied to every colour).

import { hash } from './rng.js';
import { rr, vg, blades, backPost, edgeShade } from './art.js';
import { body, topBand, pavers, grit, waterPit, darkPit, crate, glow, ball, crowd } from './art-kit.js';
import { mix, alpha, TAU } from './util.js';

// ---------------------------------------------------------------- ground

export const SEG = {
  olives(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    grit(ctx, s, sx0, sx1, alpha('#f0e0c0', 0.3), 19, 90);
    topBand(ctx, s, sx0, sx1, T, G, 8, 1.2);
    blades(ctx, s, sx0, sx1, T(mix(G.top2, '#8a9a5a', 0.5)), 2, 5, 5.7);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  lemons(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    // a terracotta-tiled path on top of a dry-stone terrace wall
    ctx.fillStyle = alpha('#3a2a1a', 0.25);
    for (let y = s.y + 22; y < s.y + 110; y += 14) {
      const off = ((y / 14) | 0) % 2 ? 11 : 0;
      for (let x = Math.floor(sx0 / 22) * 22 + off; x < sx1; x += 22) ctx.fillRect(x, y, 1.2, 13);
      ctx.fillRect(sx0, y, sx1 - sx0, 1);
    }
    pavers(ctx, s, sx0, sx1, T, G.top2, G.top, alpha('#5a2a14', 0.5), 18, 8, 1);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  whitevillage(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 140);
    // whitewashed paving with its joints outlined in white, as the islanders paint them
    pavers(ctx, s, sx0, sx1, T, '#b8b0a4', '#8a847a', alpha('#ffffff', 0.9), 22, 9, 1);
    ctx.fillStyle = alpha('#2a6ac8', 0.15);
    ctx.fillRect(sx0, s.y + 9, sx1 - sx0, 3);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#203050', 0.3));
  },
  fishport(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 140);
    // the quay: big dressed stones, iron rings, weed at the waterline
    ctx.fillStyle = alpha('#000000', 0.2);
    for (let y = s.y + 12; y < s.y + 120; y += 24) {
      const off = ((y / 24) | 0) % 2 ? 30 : 0;
      for (let x = Math.floor(sx0 / 60) * 60 + off; x < sx1; x += 60) ctx.fillRect(x, y, 1.4, 23);
      ctx.fillRect(sx0, y, sx1 - sx0, 1.4);
    }
    pavers(ctx, s, sx0, sx1, T, G.top2, G.top, alpha('#2a2824', 0.5), 40, 10, 1);
    ctx.strokeStyle = T('#3a3632');
    ctx.lineWidth = 1.6;
    for (let x = Math.floor(sx0 / 150) * 150 + 70; x < sx1; x += 150) {
      ctx.beginPath();
      ctx.arc(x, s.y + 20, 4, 0, TAU);
      ctx.stroke();
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  grotto(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 130);
    // pale limestone bedding planes and pitted rock
    ctx.fillStyle = alpha('#ffe0b0', 0.12);
    for (let k = 0; k < 4; k++) ctx.fillRect(sx0, s.y + 22 + k * 20 + Math.sin(k) * 4, sx1 - sx0, 2);
    grit(ctx, s, sx0, sx1, alpha('#2a1408', 0.3), 17, 100);
    topBand(ctx, s, sx0, sx1, T, G, 7, 2);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.45));
  },
  festa(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    pavers(ctx, s, sx0, sx1, T, G.top2, G.top, alpha('#14101a', 0.6), 14, 7, 2);
    // confetti trodden into the cobbles
    const cols = ['#f2c040', '#e8402a', '#3a8ad0', '#f088b0', '#5ac878'];
    for (let x = Math.floor(sx0 / 11) * 11; x < sx1; x += 11) {
      if (hash(x * 3) < 0.6) continue;
      ctx.fillStyle = alpha(cols[Math.floor(hash(x) * 5)], 0.7);
      ctx.fillRect(x, s.y + 1 + hash(x * 7) * 10, 2.4, 1.6);
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
};

/** Pits for the chapter 11 terrains. Returns false when the terrain is not one of ours. */
export function pit(ctx, terr, P, T, a, b, bottom, t) {
  if (terr === 'olives' || terr === 'lemons') darkPit(ctx, T, P, a, b, bottom, 140);
  else if (terr === 'whitevillage') {
    // a gap in the lane: a glimpse of the sea far below
    darkPit(ctx, T, P, a, b, bottom, 40);
    waterPit(ctx, T, a, b, bottom, t, 50, P.water, '#ffffff');
  } else if (terr === 'fishport' || terr === 'grotto' || terr === 'festa') {
    darkPit(ctx, T, P, a, b, bottom, 30);
    waterPit(ctx, T, a, b, bottom, t, 24, P.water, P.seaGlint || '#ffffff');
  } else return false;
  return true;
}

// ---------------------------------------------------------------- props

export const OB = {
  // ---------- Olive Grove
  oliveCrates(ctx, o, T) {
    const { x, y, w, h } = o;
    // stacked crates of black and green olives from this morning's picking
    crate(ctx, x, y + h * 0.3, w * 0.55, h * 0.7, T);
    crate(ctx, x + w * 0.5, y + h * 0.45, w * 0.5, h * 0.55, T, '#b08a58', '#6a4a2a');
    for (let k = 0; k < 14; k++) {
      ctx.fillStyle = T(k % 3 ? '#2a2a1a' : '#6a7a2a');
      ctx.beginPath();
      ctx.ellipse(x + 4 + (k % 7) * (w * 0.07), y + h * 0.3 - 1 - (k > 6 ? 3 : 0), 2.6, 2, 0, 0, TAU);
      ctx.fill();
    }
  },
  pricklyPear(ctx, o, T) {
    const { x, y, w, h } = o;
    // a prickly pear: paddles on paddles, every one of them spiked, red fruit along the rims
    const pads = [[0.5, 0.75, 0.3, 0.26], [0.3, 0.45, 0.22, 0.22], [0.68, 0.42, 0.22, 0.2], [0.5, 0.16, 0.18, 0.17]];
    for (const [px, py, rw, rh] of pads) {
      ctx.fillStyle = T('#6a8a4a');
      ctx.beginPath();
      ctx.ellipse(x + px * w, y + py * h, rw * w, rh * h, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = T('#f0e8c0');
      for (let k = 0; k < 6; k++) ctx.fillRect(x + px * w + (hash(o.seed + k + px * 9) - 0.5) * rw * w * 1.4, y + py * h + (hash(o.seed + k * 3 + py) - 0.5) * rh * h * 1.4, 1.2, 1.2);
    }
    ctx.fillStyle = T('#c8304a');
    for (const [fx, fy] of [[0.36, 0.06], [0.6, 0.04], [0.82, 0.24]]) {
      ctx.beginPath();
      ctx.ellipse(x + fx * w, y + fy * h + 4, 3, 4, 0, 0, TAU);
      ctx.fill();
    }
  },
  harvestNets(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // harvest nets slung between two olive branches, sagging with fruit: duck under
    backPost(ctx, x - 12, y - 16, o.ground, 9, T('#5a4a36'));
    backPost(ctx, x + w + 12, y - 16, o.ground, 9, T('#5a4a36'));
    const sag = h * 0.9 + Math.sin(t * 0.8 + o.seed) * 2;
    ctx.fillStyle = alpha(T('#3a7a4a'), 0.75);
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 14);
    ctx.quadraticCurveTo(x + w / 2, y + sag * 1.6, x + w + 12, y - 14);
    ctx.lineTo(x + w + 12, y - 18);
    ctx.quadraticCurveTo(x + w / 2, y + sag * 0.9, x - 12, y - 18);
    ctx.fill();
    ctx.strokeStyle = alpha('#c8e0c0', 0.4);
    ctx.lineWidth = 0.6;
    for (let k = 0; k < w + 24; k += 7) {
      ctx.beginPath();
      ctx.moveTo(x - 12 + k, y - 16);
      ctx.lineTo(x - 12 + k, y - 16 + 4 * sag * 0.8 * ((k / (w + 24)) * (1 - k / (w + 24))));
      ctx.stroke();
    }
    ctx.fillStyle = T('#2a2a1a');
    for (let k = 0; k < 10; k++) {
      const u = 0.2 + hash(o.seed + k) * 0.6;
      ctx.beginPath();
      ctx.arc(x - 12 + u * (w + 24), y - 14 + 4 * sag * 0.75 * u * (1 - u), 2, 0, TAU);
      ctx.fill();
    }
  },
  dryStoneWall(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a terrace wall of dry stone, no mortar, flat along the top
    ctx.fillStyle = vg(ctx, y, y + h, T('#c8b090'), T('#7a6448'));
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = alpha('#3a2a18', 0.45);
    ctx.lineWidth = 1;
    for (let r = 0; r < h / 12; r++) {
      let cx = x + (r % 2 ? 0 : 8);
      while (cx < x + w) {
        const sw = 14 + hash(o.seed + r * 31 + cx) * 18;
        const bw = Math.min(sw, x + w - cx) - 1;
        if (bw > 8) {
          rr(ctx, cx, y + r * 12 + 1, bw, 11, 4);
          ctx.stroke();
        }
        cx += sw;
      }
    }
    ctx.fillStyle = T('#e0c8a0');
    ctx.fillRect(x - 2, y - 3, w + 4, 5);
    ctx.fillStyle = alpha(P.light, 0.3);
    ctx.fillRect(x - 2, y - 3, w + 4, 1.4);
  },

  // ---------- Lemon Terraces
  lemonCrates(ctx, o, T) {
    const { x, y, w, h } = o;
    crate(ctx, x, y + h * 0.3, w, h * 0.7, T, '#c8a878', '#8a6a44');
    for (let k = 0; k < 9; k++) {
      ctx.fillStyle = T(k % 4 ? '#f8d838' : '#a8c040');
      ctx.beginPath();
      ctx.ellipse(x + 6 + k * ((w - 12) / 8), y + h * 0.3 - 1 - (k % 2) * 3, 4.6, 3.6, 0.3, 0, TAU);
      ctx.fill();
    }
  },
  agave(ctx, o, T) {
    const { x, y, w, h } = o;
    // an agave: stiff blue-green swords, every tip a needle
    for (let k = 0; k < 9; k++) {
      const a = -Math.PI / 2 + (k / 8 - 0.5) * 2.6;
      const l = h * (0.65 + (1 - Math.abs(k / 8 - 0.5) * 2) * 0.4);
      ctx.fillStyle = T(k % 2 ? '#6a9a8a' : '#5a8a7a');
      ctx.beginPath();
      ctx.moveTo(x + w / 2 - 4, y + h);
      ctx.lineTo(x + w / 2 + Math.cos(a) * l, y + h + Math.sin(a) * l);
      ctx.lineTo(x + w / 2 + 4, y + h);
      ctx.fill();
      ctx.fillStyle = T('#3a2a1a');
      ctx.fillRect(x + w / 2 + Math.cos(a) * l - 1, y + h + Math.sin(a) * l - 1, 2, 2);
    }
  },
  pergola(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a pergola of chestnut poles with the lemon branches trained over it: slide underneath
    backPost(ctx, x + 4, y, o.ground, 6, T('#6a5238'));
    backPost(ctx, x + w - 4, y, o.ground, 6, T('#6a5238'));
    ctx.fillStyle = T('#7a5e40');
    ctx.fillRect(x - 10, y + h - 8, w + 20, 6);
    for (let k = 0; k < 7; k++) {
      const lx = x - 6 + k * ((w + 12) / 6);
      ctx.fillStyle = T(k % 2 ? '#3a6a2a' : '#2e5a24');
      ctx.beginPath();
      ctx.ellipse(lx, y + h * 0.45, 16, h * 0.5, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = T('#f8d838');
      const sw = Math.sin(t * 1.5 + k + o.seed) * 1.2;
      ctx.beginPath();
      ctx.ellipse(lx + 4 + sw, y + h - 4, 3.6, 4.6, 0, 0, TAU);
      ctx.fill();
    }
    void P;
  },
  terraceWall(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // the next terrace up, its wall of rough stone, a lemon tree's roots over the edge
    ctx.fillStyle = vg(ctx, y, y + h, T('#c8a888'), T('#7a5a40'));
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = alpha('#3a2414', 0.35);
    for (let r = 0; r < h / 10; r++) for (let c = 0; c < w / 16; c++) ctx.fillRect(x + c * 16 + (r % 2) * 8, y + r * 10, 1.2, 10);
    for (let r = 0; r < h / 10; r++) ctx.fillRect(x, y + r * 10, w, 1);
    ctx.fillStyle = T('#d89a68');
    ctx.fillRect(x - 2, y - 4, w + 4, 6);
    ctx.fillStyle = alpha(P.light, 0.3);
    ctx.fillRect(x - 2, y - 4, w + 4, 1.4);
    ctx.fillStyle = T('#3a6a2a');
    ctx.beginPath();
    ctx.ellipse(x + w * 0.2, y - 6, 16, 6, 0, Math.PI, 0);
    ctx.fill();
  },

  // ---------- The White Village
  flowerPots(ctx, o, T) {
    const { x, y, w, h } = o;
    // a whitewashed step crowded with pots of geraniums
    ctx.fillStyle = T('#f4f2ec');
    ctx.fillRect(x, y + h * 0.45, w, h * 0.55);
    ctx.fillStyle = alpha('#8aa0c0', 0.35);
    ctx.fillRect(x, y + h - 4, w, 4);
    for (let k = 0; k < 4; k++) {
      const px = x + 4 + k * ((w - 16) / 3);
      ctx.fillStyle = T(k % 2 ? '#2a6ac8' : '#c86a3a');
      ctx.beginPath();
      ctx.moveTo(px, y + h * 0.2);
      ctx.lineTo(px + 12, y + h * 0.2);
      ctx.lineTo(px + 10, y + h * 0.45);
      ctx.lineTo(px + 2, y + h * 0.45);
      ctx.fill();
      ctx.fillStyle = T('#3a7a2a');
      ctx.beginPath();
      ctx.arc(px + 6, y + h * 0.16, 6, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = T(k % 2 ? '#e8303a' : '#f088b0');
      for (let j = 0; j < 3; j++) ctx.fillRect(px + 2 + j * 3.4, y + 1 + (j % 2) * 2, 2.6, 2.6);
    }
  },
  bougainvillea(ctx, o, T) {
    const { x, y, w, h } = o;
    // a bougainvillea bush: magenta all over, and thorns as long as your finger underneath
    ctx.strokeStyle = T('#5a3a2a');
    ctx.lineWidth = 1.4;
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y + h);
      ctx.lineTo(x + hash(o.seed + k) * w, y + h * 0.2 + hash(o.seed + k * 3) * h * 0.5);
      ctx.stroke();
    }
    for (let k = 0; k < 22; k++) {
      ctx.fillStyle = T(k % 3 ? '#d8287a' : '#f048a0');
      ctx.beginPath();
      ctx.arc(x + 4 + hash(o.seed + k * 5) * (w - 8), y + 4 + hash(o.seed + k * 7) * h * 0.6, 3 + hash(k) * 3, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = T('#e8dcc0');
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    for (let k = 0; k < 12; k++) {
      const px = x + 4 + hash(o.seed + k * 11) * (w - 8);
      const py = y + h * 0.55 + hash(o.seed + k * 13) * h * 0.4;
      ctx.moveTo(px, py);
      ctx.lineTo(px + (k % 2 ? 5 : -5), py - 3);
    }
    ctx.stroke();
  },
  laundryLine(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // washing strung across the lane between two houses: duck under the sheets
    backPost(ctx, x - 10, y - 20, o.ground, 6, T('#e8e4dc'));
    backPost(ctx, x + w + 10, y - 20, o.ground, 6, T('#e8e4dc'));
    ctx.strokeStyle = T('#8a8a8a');
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 16);
    ctx.quadraticCurveTo(x + w / 2, y - 4, x + w + 10, y - 16);
    ctx.stroke();
    const cols = ['#ffffff', '#2a6ac8', '#f2c040', '#e8a0b8', '#ffffff', '#8ac8e8'];
    const n = Math.floor(w / 24);
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n;
      const lx = x - 10 + (w + 20) * u - 9;
      const ly = y - 16 + 12 * 4 * u * (1 - u) * 0.5;
      const flap = Math.sin(t * 2.2 + k + o.seed) * 2;
      ctx.fillStyle = T(cols[k % cols.length]);
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + 18, ly);
      ctx.lineTo(lx + 18 + flap, ly + h);
      ctx.lineTo(lx + flap, ly + h - 3);
      ctx.fill();
    }
    void P;
  },
  whiteHouse(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a whitewashed house with a flat roof you can run across, blue door, blue shutters
    ctx.fillStyle = T('#f6f4ee');
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = alpha('#8aa0c0', 0.3);
    ctx.fillRect(x + w * 0.75, y, w * 0.25, h);
    ctx.fillStyle = T('#2a6ac8');
    ctx.fillRect(x + w * 0.15, y + h - 40, 20, 40);
    ctx.fillRect(x + w * 0.5, y + h * 0.3, 14, 14);
    ctx.fillRect(x + w * 0.5 + 18, y + h * 0.3, 14, 14);
    ctx.fillStyle = T('#ffffff');
    ctx.fillRect(x - 2, y - 3, w + 4, 5);
    ctx.fillStyle = T('#d8287a');
    for (let k = 0; k < 8; k++) {
      ctx.beginPath();
      ctx.arc(x + w * 0.4 + hash(o.seed + k) * 16, y + h - 40 + hash(o.seed + k * 3) * 16, 3.5, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = alpha(P.light, 0.4);
    ctx.fillRect(x - 2, y - 3, w + 4, 1.4);
  },

  // ---------- Fishing Port
  fishCrates(ctx, o, T) {
    const { x, y, w, h } = o;
    // blue plastic fish boxes, iced, the day's catch glinting in them
    for (let k = 0; k < 2; k++) {
      const by = y + h - (k + 1) * (h / 2);
      const bx = x + k * 6;
      ctx.fillStyle = vg(ctx, by, by + h / 2, T('#3a8ad0'), T('#1e5a98'));
      ctx.fillRect(bx, by, w - 6, h / 2 - 1);
      ctx.fillStyle = alpha('#000000', 0.2);
      ctx.fillRect(bx + w * 0.4, by + 4, w * 0.16, 4);
    }
    for (let k = 0; k < 5; k++) {
      ctx.fillStyle = T('#c8d0d8');
      ctx.beginPath();
      ctx.ellipse(x + 10 + k * ((w - 20) / 4), y + 2, 7, 2.4, (k % 2 ? 0.3 : -0.3), 0, TAU);
      ctx.fill();
    }
  },
  urchinBucket(ctx, o, T) {
    const { x, y, w, h } = o;
    // a tipped-over basket of sea urchins, black spines everywhere
    for (let k = 0; k < 5; k++) {
      const cx = x + 8 + k * ((w - 16) / 4);
      const cy = y + h - 8 - (k % 2) * 8;
      ctx.strokeStyle = T('#141018');
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let j = 0; j < 14; j++) {
        const a = (j / 14) * TAU;
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * 11, cy + Math.sin(a) * 11);
      }
      ctx.stroke();
      ctx.fillStyle = T('#3a2a4a');
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, TAU);
      ctx.fill();
    }
  },
  dryingNets(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // orange nets hung up to dry on a pole across the quay, with cork floats: slide under
    backPost(ctx, x - 10, y - 14, o.ground, 7, T('#6a5a4a'));
    backPost(ctx, x + w + 10, y - 14, o.ground, 7, T('#6a5a4a'));
    ctx.fillStyle = T('#7a6a5a');
    ctx.fillRect(x - 14, y - 16, w + 28, 4);
    ctx.fillStyle = alpha(T('#e87a2a'), 0.85);
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 12);
    for (let k = 0; k <= 10; k++) ctx.lineTo(x - 10 + (k / 10) * (w + 20), y + h - (k % 2) * 6 + Math.sin(t * 1.4 + k + o.seed) * 1.5);
    ctx.lineTo(x + w + 10, y - 12);
    ctx.fill();
    ctx.strokeStyle = alpha('#5a2a0a', 0.45);
    ctx.lineWidth = 0.6;
    for (let k = 0; k < w + 20; k += 6) {
      ctx.beginPath();
      ctx.moveTo(x - 10 + k, y - 12);
      ctx.lineTo(x - 10 + k + 3, y + h - 6);
      ctx.stroke();
    }
    ctx.fillStyle = T('#c89a5a');
    for (let k = 0; k < 8; k++) ctx.fillRect(x - 8 + k * ((w + 16) / 7), y - 12, 5, 4);
    void P;
  },
  beachedBoat(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a fishing boat hauled up for painting, propped level on blocks: its deck is flat to run on
    ctx.fillStyle = T('#4a4440');
    ctx.fillRect(x + w * 0.2, y + h * 0.7, 14, h * 0.3);
    ctx.fillRect(x + w * 0.7, y + h * 0.7, 14, h * 0.3);
    ctx.fillStyle = vg(ctx, y, y + h * 0.75, T('#3a7ac8'), T('#1e4a88'));
    ctx.beginPath();
    ctx.moveTo(x - 6, y);
    ctx.lineTo(x + w + 8, y);
    ctx.quadraticCurveTo(x + w, y + h * 0.75, x + w * 0.5, y + h * 0.75);
    ctx.quadraticCurveTo(x + w * 0.1, y + h * 0.75, x - 6, y);
    ctx.fill();
    ctx.fillStyle = T('#f4f0e8');
    ctx.fillRect(x - 6, y, w + 14, 5);
    ctx.fillStyle = T('#e8402a');
    ctx.fillRect(x + 2, y + 9, w - 6, 3);
    ctx.fillStyle = T('#f2c040');
    ctx.beginPath();
    ctx.arc(x + w * 0.12, y + h * 0.3, 5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = alpha(P.light, 0.35);
    ctx.fillRect(x - 6, y, w + 14, 1.4);
  },

  // ---------- Sea Caves
  limestoneBlock(ctx, o, T) {
    const { x, y, w, h } = o;
    // a fallen block of pale limestone, honeycombed by the sea
    ctx.fillStyle = vg(ctx, y, y + h, T('#f0d8b0'), T('#a8885e'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + 4, y + 4);
    ctx.lineTo(x + w * 0.6, y);
    ctx.lineTo(x + w, y + 6);
    ctx.lineTo(x + w - 2, y + h);
    ctx.fill();
    ctx.fillStyle = alpha('#5a3a20', 0.45);
    for (let k = 0; k < 9; k++) {
      ctx.beginPath();
      ctx.arc(x + 6 + hash(o.seed + k) * (w - 12), y + 8 + hash(o.seed + k * 3) * (h - 14), 1.5 + hash(k) * 2, 0, TAU);
      ctx.fill();
    }
  },
  seaUrchins(ctx, o, T) {
    const { x, y, w, h } = o;
    // a rock pool full of sea urchins and sharp barnacled rock
    ctx.fillStyle = vg(ctx, y + h * 0.4, y + h, T('#8a6a50'), T('#4a3424'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + w * 0.1, y + h * 0.4);
    ctx.lineTo(x + w * 0.3, y + h * 0.5);
    ctx.lineTo(x + w * 0.5, y + h * 0.2);
    ctx.lineTo(x + w * 0.7, y + h * 0.45);
    ctx.lineTo(x + w * 0.9, y + h * 0.3);
    ctx.lineTo(x + w, y + h);
    ctx.fill();
    for (let k = 0; k < 4; k++) {
      const cx = x + w * (0.18 + k * 0.22);
      const cy = y + h * 0.45 - (k % 2) * 4;
      ctx.strokeStyle = T('#2a1430');
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let j = 0; j < 12; j++) {
        const a = Math.PI + (j / 11) * Math.PI;
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * 10, cy + Math.sin(a) * 10);
      }
      ctx.stroke();
    }
  },
  caveArch(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // the low mouth of a sea cave: the rock comes down to here, so slide
    const top = y - 80;
    ctx.fillStyle = vg(ctx, top, y + h, T('#c8946a'), T('#6a4430'));
    ctx.beginPath();
    ctx.moveTo(x - 24, o.ground);
    ctx.lineTo(x - 30, top);
    ctx.lineTo(x + w + 30, top);
    ctx.lineTo(x + w + 24, o.ground);
    ctx.lineTo(x + w - 4, o.ground);
    ctx.quadraticCurveTo(x + w - 4, y + h, x + w / 2, y + h);
    ctx.quadraticCurveTo(x + 4, y + h, x + 4, o.ground);
    ctx.fill();
    ctx.fillStyle = alpha('#5ac8ff', 0.18);
    ctx.fillRect(x + 4, y + h + 2, w - 8, o.ground - y - h - 2);
    ctx.fillStyle = T('#e8c090');
    for (let k = 0; k < 6; k++) {
      const sx = x + 8 + k * ((w - 16) / 5);
      ctx.beginPath();
      ctx.moveTo(sx - 3, y + h - 2);
      ctx.lineTo(sx, y + h + 6 + hash(o.seed + k) * 6);
      ctx.lineTo(sx + 3, y + h - 2);
      ctx.fill();
    }
    void P;
  },
  seaStack(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a stack of layered rock standing out of the shallows, flat-topped
    ctx.fillStyle = vg(ctx, y, y + h, T('#e0b080'), T('#7a5038'));
    ctx.beginPath();
    ctx.moveTo(x + 4, y + h);
    ctx.lineTo(x, y + 4);
    ctx.lineTo(x + 6, y);
    ctx.lineTo(x + w - 6, y);
    ctx.lineTo(x + w, y + 6);
    ctx.lineTo(x + w - 4, y + h);
    ctx.fill();
    ctx.fillStyle = alpha('#5a3020', 0.3);
    for (let k = 1; k < 5; k++) ctx.fillRect(x + 2, y + (k * h) / 5, w - 4, 2);
    ctx.fillStyle = alpha(P.light, 0.4);
    ctx.fillRect(x + 6, y, w - 12, 1.4);
  },

  // ---------- Festa on the Quay
  festaTable(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a long table with a checked cloth, jugs and bread for the feast
    ctx.fillStyle = T('#5a4230');
    ctx.fillRect(x + 4, y + 8, 4, h - 8);
    ctx.fillRect(x + w - 8, y + 8, 4, h - 8);
    ctx.fillStyle = T('#f4f0e8');
    ctx.fillRect(x, y + 4, w, h * 0.45);
    ctx.fillStyle = alpha('#c8303a', 0.6);
    for (let k = 0; k < w; k += 8) ctx.fillRect(x + k, y + 4, 4, h * 0.45);
    for (let r = 0; r < h * 0.45; r += 8) ctx.fillRect(x, y + 4 + r, w, 3);
    ctx.fillStyle = T('#d8a060');
    ctx.beginPath();
    ctx.ellipse(x + w * 0.3, y + 3, 9, 4, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = T('#e8e0d0');
    ctx.fillRect(x + w * 0.65, y - 5, 7, 9);
    glow(ctx, x + w * 0.5, y, 20, P.lamp, 0.25);
  },
  sparklers(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a bucket of lit sparklers fizzing: pretty, and hot
    ctx.fillStyle = T('#8a8a90');
    ctx.fillRect(x + w * 0.3, y + h * 0.6, w * 0.4, h * 0.4);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 6; k++) {
      const sx = x + w * 0.35 + k * (w * 0.06);
      const tipX = sx + (k - 2.5) * 4;
      const tipY = y + 4 + (k % 2) * 6;
      ctx.strokeStyle = T('#5a5a60');
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(sx, y + h * 0.6);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();
      glow(ctx, tipX, tipY, 12, '#ffe0a0', 0.6);
      ctx.strokeStyle = 'rgba(255,240,200,0.9)';
      ctx.beginPath();
      for (let j = 0; j < 6; j++) {
        const a = hash(Math.floor(t * 20) + k * 7 + j) * TAU;
        const r = 4 + hash(Math.floor(t * 20) * 3 + j + k) * 8;
        ctx.moveTo(tipX, tipY);
        ctx.lineTo(tipX + Math.cos(a) * r, tipY + Math.sin(a) * r);
      }
      ctx.stroke();
    }
    ctx.restore();
    void P;
  },
  lightArch(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a low arch of festa lights across the street: slide under the bottom row of bulbs
    backPost(ctx, x - 8, y - 40, o.ground, 6, T('#3a3040'));
    backPost(ctx, x + w + 8, y - 40, o.ground, 6, T('#3a3040'));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let row = 0; row < 3; row++) {
      const ry = y - 30 + row * 12 + (h - 6) * (row / 2);
      const n = Math.floor((w + 16) / 7);
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const by = ry - Math.sin(u * Math.PI) * 14 * (2 - row);
        const f = 0.5 + 0.5 * Math.sin(t * 5 - k * 0.5 + row * 2 + o.seed);
        ctx.fillStyle = `rgba(255,${210 - row * 40},${120 + row * 50},${0.4 + f * 0.6})`;
        ctx.fillRect(x - 8 + u * (w + 16) - 1.5, by - 1.5, 3, 3);
      }
    }
    ctx.restore();
    void P;
  },
  bandStand(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // the bandstand on the quay, its roof flat enough to run along, the band still playing
    ctx.fillStyle = T('#3a3040');
    for (const px of [0.06, 0.94]) ctx.fillRect(x + w * px - 3, y + 8, 6, h - 8);
    ctx.fillStyle = vg(ctx, y + h - 14, y + h, T('#8a7a6a'), T('#4a3e34'));
    ctx.fillRect(x - 4, y + h - 14, w + 8, 14);
    ctx.fillStyle = T('#e8e0d0');
    ctx.fillRect(x - 6, y, w + 12, 8);
    ctx.fillStyle = T('#c8303a');
    for (let k = 0; k < w + 12; k += 12) {
      ctx.beginPath();
      ctx.moveTo(x - 6 + k, y + 8);
      ctx.lineTo(x + k + 6, y + 8);
      ctx.lineTo(x + k, y + 14);
      ctx.fill();
    }
    glow(ctx, x + w / 2, y + h * 0.5, w * 0.6, P.lamp, 0.35);
    for (let k = 0; k < 4; k++) {
      const px = x + w * (0.2 + k * 0.2);
      const bob = Math.abs(Math.sin(t * 6 + k)) * 1.5;
      ctx.fillStyle = T('#1a1420');
      ctx.fillRect(px - 3, y + h - 34 - bob, 6, 20);
      ctx.beginPath();
      ctx.arc(px, y + h - 38 - bob, 3.4, 0, TAU);
      ctx.fill();
      ctx.fillStyle = T('#f2c040');
      ctx.fillRect(px + 2, y + h - 30 - bob, 7, 2);
    }
  },
};

// ---------------------------------------------------------------- rollers

export function roller(ctx, m, r, T, P) {
  if (m.skin === 'amphora') {
    // an old clay oil jar rolling on its side down the terrace
    ctx.fillStyle = vg(ctx, -r, r, T('#d8946a'), T('#8a4a2a'));
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.8, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#b8704a');
    ctx.fillRect(r * 0.8, -r * 0.3, r * 0.4, r * 0.6);
    ctx.strokeStyle = alpha('#5a2a14', 0.5);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.5, r * 0.8, 0, 0, TAU);
    ctx.stroke();
  } else if (m.skin === 'lemon') {
    // a giant lemon, the kind they grow here
    ball(ctx, r, T, '#fff070', '#d8a818');
    ctx.fillStyle = T('#c89818');
    ctx.beginPath();
    ctx.arc(r * 0.95, 0, r * 0.15, 0, TAU);
    ctx.fill();
  } else if (m.skin === 'pomegranate') {
    ball(ctx, r, T, '#f0604a', '#8a1a20');
    ctx.fillStyle = T('#8a1a20');
    ctx.beginPath();
    ctx.moveTo(r * 0.7, -r * 0.3);
    ctx.lineTo(r * 1.15, -r * 0.2);
    ctx.lineTo(r * 1.05, 0);
    ctx.lineTo(r * 1.15, r * 0.2);
    ctx.lineTo(r * 0.7, r * 0.3);
    ctx.fill();
  } else if (m.skin === 'glassFloat') {
    // a green glass fishing float in its net of rope
    ball(ctx, r, T, '#a8f0c8', '#2a8a6a');
    ctx.strokeStyle = T('#c8a878');
    ctx.lineWidth = 1.2;
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * (0.25 + k * 0.25), 0, 0, TAU);
      ctx.stroke();
    }
  } else if (m.skin === 'conch') {
    // a big spiral shell tumbling out of a wave
    ball(ctx, r, T, '#fff0e0', '#d8a888');
    ctx.strokeStyle = T('#b8785a');
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let a = 0; a < TAU * 2.5; a += 0.2) {
      const rr2 = r * (1 - a / (TAU * 2.6));
      ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2);
    }
    ctx.stroke();
  } else if (m.skin === 'tambourine') {
    // a tambourine dropped by the band, rolling on its rim
    ctx.fillStyle = T('#f4ecd8');
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = T('#c8303a');
    ctx.lineWidth = r * 0.22;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.88, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = T('#e8c860');
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU;
      ctx.fillRect(Math.cos(a) * r * 0.88 - 2, Math.sin(a) * r * 0.88 - 2, 4, 4);
    }
  } else return false;
  void P;
  void hash;
  return true;
}

// Chapter 11 decor reuses props drawn by earlier chapters.
export const DECOR = {};

// ---------------------------------------------------------------- foreground

/** Chapter 11 silhouettes for the foreground strip. False if the terrain is not ours. */
export function foreground(g, kind, x, H, rng) {
  if (kind === 'olives' || kind === 'lemons') {
    // a low olive or lemon branch close to the lens
    g.beginPath();
    g.ellipse(x, H - 10, 70 + rng() * 40, 26 + rng() * 12, 0, Math.PI, 0);
    g.fill();
    g.fillRect(x - 4, H - 14, 8, 14);
  } else if (kind === 'whitevillage' || kind === 'festa') {
    // a wall end and a big pot of geraniums
    g.fillRect(x - 30, H - 60, 60, 60);
    g.beginPath();
    g.moveTo(x + 40, H - 40);
    g.lineTo(x + 70, H - 40);
    g.lineTo(x + 66, H);
    g.lineTo(x + 44, H);
    g.fill();
  } else if (kind === 'fishport') {
    // a bollard and a coil of rope
    g.fillRect(x - 12, H - 40, 24, 40);
    g.beginPath();
    g.ellipse(x, H - 40, 16, 6, 0, 0, TAU);
    g.fill();
    g.beginPath();
    g.ellipse(x + 50, H - 6, 30, 9, 0, 0, TAU);
    g.fill();
  } else if (kind === 'grotto') {
    // a jagged rock close up
    g.beginPath();
    g.moveTo(x - 60, H);
    g.lineTo(x - 20, H - 70 - rng() * 30);
    g.lineTo(x + 10, H - 50);
    g.lineTo(x + 50, H);
    g.fill();
  } else return false;
  return true;
}

// ---------------------------------------------------------------- finale

/** The end of the coast: the quay at midnight, the whole town out, fireworks over the bay. */
function drawFestaQuay(ctx, x, y, T, P, t, open) {
  // the harbour wall, and a fishing boat dressed overall with bulbs
  ctx.fillStyle = vg(ctx, y - 30, y, T('#5a5060'), T('#2a2430'));
  ctx.fillRect(x - 40, y - 30, 560, 30);
  const bx = x + 300;
  const by = y - 30;
  ctx.fillStyle = T('#2a5ab0');
  ctx.beginPath();
  ctx.moveTo(bx - 90, by - 20);
  ctx.lineTo(bx + 90, by - 24);
  ctx.quadraticCurveTo(bx + 70, by + 4, bx, by + 4);
  ctx.quadraticCurveTo(bx - 70, by + 4, bx - 90, by - 20);
  ctx.fill();
  ctx.fillStyle = T('#f4f0e8');
  ctx.fillRect(bx - 30, by - 50, 50, 28);
  ctx.fillStyle = T('#5a4a3a');
  ctx.fillRect(bx - 2, by - 130, 4, 110);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const cols = ['#ffd890', '#ff8a8a', '#8ad8ff', '#a8ff9a', '#ffe060'];
  for (const end of [-90, 90]) {
    for (let k = 0; k <= 14; k++) {
      const u = k / 14;
      const lx = bx + end * u;
      const ly = by - 130 + u * (106 + (end > 0 ? -4 : 0)) + Math.sin(u * Math.PI) * 12;
      const f = 0.6 + 0.4 * Math.sin(t * 4 + k + end);
      glow(ctx, lx, ly, 8, cols[k % 5], 0.5 * f);
      ctx.fillStyle = cols[k % 5];
      ctx.fillRect(lx - 1.5, ly - 1.5, 3, 3);
    }
  }
  ctx.restore();
  // the town on the quay, watching the sky
  crowd(ctx, x + 10, y - 30, 7, T, 24);
  // a long table of food, glasses raised, candles
  ctx.fillStyle = T('#f4f0e8');
  ctx.fillRect(x + 20, y - 50, 150, 6);
  for (let k = 0; k < 6; k++) glow(ctx, x + 30 + k * 26, y - 56, 12, P.lamp, open ? 0.6 : 0.35);
}

export const FINALES = { festa: drawFestaQuay };
