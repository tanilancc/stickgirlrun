// Chapter 12 world art: ground, pits, props, rollers and the last stop at night. Same contract as
// art.js (world coordinates, tone function T applied to every colour).

import { hash } from './rng.js';
import { rr, vg, blades, backPost, edgeShade } from './art.js';
import { body, topBand, pavers, grit, waterPit, darkPit, crate, glow, ball, crowd } from './art-kit.js';
import { mix, alpha, TAU, fract } from './util.js';

/** Railway ballast along the top: grey chips with sleeper ends showing. */
function ballast(ctx, s, sx0, sx1, T, col) {
  ctx.fillStyle = T(col);
  ctx.fillRect(sx0, s.y, sx1 - sx0, 7);
  ctx.fillStyle = alpha('#000000', 0.25);
  for (let x = Math.floor(sx0 / 5) * 5; x < sx1; x += 5) ctx.fillRect(x + hash(x) * 3, s.y + 1 + hash(x * 3) * 5, 2, 1.5);
  ctx.fillStyle = T('#5a4636');
  for (let x = Math.floor(sx0 / 30) * 30; x < sx1; x += 30) ctx.fillRect(x, s.y + 7, 14, 4);
}

/** A wooden deck of planks over dark beams. */
function deck(ctx, s, sx0, sx1, T, light, dark, h = 9) {
  ctx.fillStyle = vg(ctx, s.y, s.y + h, T(light), T(dark));
  ctx.fillRect(sx0, s.y, sx1 - sx0, h);
  ctx.fillStyle = alpha('#1a0e06', 0.45);
  for (let x = Math.floor(sx0 / 20) * 20; x < sx1; x += 20) ctx.fillRect(x, s.y, 1.2, h);
  ctx.fillStyle = alpha('#ffffff', 0.12);
  ctx.fillRect(sx0, s.y, sx1 - sx0, 1.4);
}

// ---------------------------------------------------------------- ground

export const SEG = {
  prairie(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    grit(ctx, s, sx0, sx1, alpha('#f0e0c0', 0.2), 21, 90);
    ballast(ctx, s, sx0, sx1, T, G.top);
    blades(ctx, s, sx0, sx1, T('#c8a868'), 2, 6, 6.1);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  station(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 140);
    pavers(ctx, s, sx0, sx1, T, G.top2, G.top, alpha('#2a2a2a', 0.4), 32, 10, 1);
    // the yellow line you must stand behind
    ctx.fillStyle = T('#f2c040');
    ctx.fillRect(sx0, s.y + 10, sx1 - sx0, 3);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.45));
  },
  trestle(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    // nothing under the deck but criss-cross timbers and the river a long way down
    ctx.fillStyle = vg(ctx, s.y, bottom, T(mix(P.mid, P.haze, 0.3)), T(mix(P.water, '#000000', 0.3)));
    ctx.fillRect(sx0, s.y, sx1 - sx0, bottom - s.y);
    ctx.strokeStyle = T(mix(G.body, '#000000', 0.2));
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let x = Math.floor(sx0 / 40) * 40; x < sx1; x += 40) {
      ctx.moveTo(x, s.y + 10);
      ctx.lineTo(x + 40, s.y + 70);
      ctx.moveTo(x + 40, s.y + 10);
      ctx.lineTo(x, s.y + 70);
      ctx.moveTo(x, s.y + 10);
      ctx.lineTo(x - 4, bottom);
    }
    ctx.stroke();
    deck(ctx, s, sx0, sx1, T, G.top2, G.top, 10);
  },
  tunnels(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    grit(ctx, s, sx0, sx1, alpha('#ffffff', 0.15), 19, 90);
    topBand(ctx, s, sx0, sx1, T, G, 9, 2);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  nightcity(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    // the viaduct's brick parapet, wet and shining
    ctx.fillStyle = alpha('#000000', 0.25);
    for (let y = s.y + 14; y < s.y + 110; y += 8) {
      const off = ((y / 8) | 0) % 2 ? 9 : 0;
      for (let x = Math.floor(sx0 / 18) * 18 + off; x < sx1; x += 18) ctx.fillRect(x, y, 1, 8);
      ctx.fillRect(sx0, y, sx1 - sx0, 1);
    }
    ballast(ctx, s, sx0, sx1, T, G.top);
    ctx.fillStyle = alpha('#ffd8a0', 0.12);
    ctx.fillRect(sx0, s.y, sx1 - sx0, 1.4);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
  terminus(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 110);
    deck(ctx, s, sx0, sx1, T, G.top2, G.top, 9);
    ctx.fillStyle = T('#e8e0c8');
    ctx.fillRect(sx0, s.y + 9, sx1 - sx0, 2);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
};

/** Pits for the chapter 12 terrains. Returns false when the terrain is not one of ours. */
export function pit(ctx, terr, P, T, a, b, bottom, t) {
  if (terr === 'trestle') {
    // a missing stretch of deck: the river far below
    const top = Math.max(a.y, b.y) + 1;
    ctx.fillStyle = vg(ctx, top, bottom, T(mix(P.mid, P.haze, 0.4)), T(mix(P.water, '#000000', 0.3)));
    ctx.fillRect(a.x1, top, b.x0 - a.x1, bottom - top);
    waterPit(ctx, T, a, b, bottom, t, 140, P.water, '#ffffff');
  } else if (terr === 'prairie' || terr === 'station' || terr === 'tunnels' || terr === 'nightcity' || terr === 'terminus') {
    darkPit(ctx, T, P, a, b, bottom, terr === 'station' ? 60 : 140);
    if (terr === 'station' || terr === 'terminus') {
      // down on the tracks: the rails shine
      const top = Math.max(a.y, b.y) + 1;
      ctx.fillStyle = alpha('#d8d8e0', 0.5);
      ctx.fillRect(a.x1, top + 50, b.x0 - a.x1, 2);
    }
  } else return false;
  return true;
}

// ---------------------------------------------------------------- props

export const OB = {
  // ---------- Prairie Halt
  luggageTrunks(ctx, o, T) {
    const { x, y, w, h } = o;
    // two steamer trunks waiting for the train, brass corners, labels from everywhere
    const tr = (tx, ty, tw, th, c) => {
      ctx.fillStyle = vg(ctx, ty, ty + th, T(c), T(mix(c, '#000000', 0.4)));
      rr(ctx, tx, ty, tw, th, 3);
      ctx.fill();
      ctx.fillStyle = T('#c8a050');
      ctx.fillRect(tx, ty + th * 0.3, tw, 2);
      ctx.fillRect(tx + tw * 0.48, ty + 2, 4, 5);
      ctx.fillStyle = T('#f4ecd8');
      ctx.fillRect(tx + 6, ty + th * 0.5, 10, 7);
    };
    tr(x, y + h * 0.4, w, h * 0.6, '#6a3a2a');
    tr(x + 6, y, w - 14, h * 0.42, '#2a4a6a');
  },
  barbedWire(ctx, o, T) {
    const { x, y, w, h } = o;
    // a sagging run of barbed wire on two posts: jump it
    ctx.fillStyle = T('#5a4636');
    ctx.fillRect(x + 4, y, 5, h);
    ctx.fillRect(x + w - 9, y + 4, 5, h - 4);
    ctx.strokeStyle = T('#4a4a50');
    ctx.lineWidth = 1;
    for (const k of [0.2, 0.5, 0.8]) {
      ctx.beginPath();
      ctx.moveTo(x + 6, y + h * k);
      ctx.quadraticCurveTo(x + w / 2, y + h * k + 6, x + w - 6, y + h * k + 2);
      ctx.stroke();
      for (let j = 1; j < 6; j++) {
        const px = x + 6 + j * ((w - 12) / 6);
        const py = y + h * k + 4;
        ctx.beginPath();
        ctx.moveTo(px - 3, py - 3);
        ctx.lineTo(px + 3, py + 3);
        ctx.moveTo(px + 3, py - 3);
        ctx.lineTo(px - 3, py + 3);
        ctx.stroke();
      }
    }
  },
  waterSpout(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // the water tower's spout swung out over the line: slide under it
    backPost(ctx, x - 20, y - 60, o.ground, 10, T('#6a5040'));
    ctx.fillStyle = T('#7a5a40');
    ctx.fillRect(x - 30, y - 74, 30, 24);
    ctx.fillStyle = T('#3a3a40');
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 56);
    ctx.lineTo(x + w, y + 2);
    ctx.lineTo(x + w - 2, y + h);
    ctx.lineTo(x + w - 14, y + h);
    ctx.lineTo(x - 16, y - 50);
    ctx.fill();
    ctx.fillStyle = alpha('#a8d0e8', 0.7);
    const drip = fract(t * 1.3 + o.seed);
    ctx.fillRect(x + w - 9, y + h + drip * 30, 2, 4);
    void P;
  },
  freightCar(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a boxcar left in the siding: climb up and run along its roof
    ctx.fillStyle = vg(ctx, y, y + h - 12, T('#a8482a'), T('#6a2a18'));
    ctx.fillRect(x, y, w, h - 12);
    ctx.strokeStyle = alpha('#2a0a04', 0.5);
    ctx.lineWidth = 1;
    for (let k = 8; k < w; k += 10) {
      ctx.beginPath();
      ctx.moveTo(x + k, y);
      ctx.lineTo(x + k, y + h - 12);
      ctx.stroke();
    }
    ctx.fillStyle = T('#5a2414');
    ctx.fillRect(x + w * 0.35, y + 10, w * 0.3, h - 26);
    ctx.fillStyle = T('#1a1a1e');
    for (const wx of [0.15, 0.3, 0.7, 0.85]) {
      ctx.beginPath();
      ctx.arc(x + w * wx, y + h - 6, 6, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = alpha(P.light, 0.3);
    ctx.fillRect(x, y, w, 1.4);
  },

  // ---------- Grand Station
  suitcaseStack(ctx, o, T) {
    const { x, y, w, h } = o;
    const cols = ['#8a5a3a', '#3a6a5a', '#c8a060', '#6a3a5a'];
    let cy = y + h;
    for (let k = 0; k < 3; k++) {
      const ch = h / 3;
      const cw = w - k * 8;
      cy -= ch;
      ctx.fillStyle = vg(ctx, cy, cy + ch, T(cols[k]), T(mix(cols[k], '#000000', 0.35)));
      rr(ctx, x + k * 4, cy, cw, ch - 1, 3);
      ctx.fill();
      ctx.fillStyle = T('#2a2420');
      ctx.fillRect(x + k * 4 + cw / 2 - 5, cy - 2, 10, 3);
    }
  },
  ticketGates(ctx, o, T) {
    const { x, y, w, h } = o;
    // a row of brass ticket gates with their arms locked across: jump them
    for (let k = 0; k < 2; k++) {
      const gx = x + k * (w * 0.55);
      ctx.fillStyle = vg(ctx, y, y + h, T('#5a5a60'), T('#2a2a30'));
      ctx.fillRect(gx, y + h * 0.2, w * 0.18, h * 0.8);
      ctx.fillStyle = T('#d8a840');
      ctx.fillRect(gx + 2, y + h * 0.25, w * 0.18 - 4, 4);
      ctx.fillStyle = T('#c8c0b0');
      for (let j = 0; j < 3; j++) ctx.fillRect(gx + w * 0.18, y + h * 0.4 + j * 6, w * 0.3, 2.4);
    }
  },
  departureBoard(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // the departures board hanging on chains over the concourse: slide under
    ctx.strokeStyle = T('#3a3a40');
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + 10, y - 120);
    ctx.lineTo(x + 10, y);
    ctx.moveTo(x + w - 10, y - 120);
    ctx.lineTo(x + w - 10, y);
    ctx.stroke();
    ctx.fillStyle = T('#141418');
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = T('#3a3a40');
    ctx.fillRect(x, y, w, 3);
    const rows = Math.floor((h - 6) / 7);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < Math.floor((w - 8) / 6); c++) {
        const flip = hash(c * 13 + r * 7 + Math.floor(t * 0.5 + r)) > 0.35;
        if (!flip) continue;
        ctx.fillStyle = c < 5 ? '#f2c040' : '#f4f0e4';
        ctx.fillRect(x + 4 + c * 6, y + 5 + r * 7, 4, 4);
      }
    }
    void P;
  },
  newsKiosk(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // the newspaper kiosk, papers pegged all round it, its flat roof good for running
    ctx.fillStyle = vg(ctx, y, y + h, T('#2a5a4a'), T('#163a30'));
    ctx.fillRect(x, y + 8, w, h - 8);
    ctx.fillStyle = T('#d8b860');
    ctx.fillRect(x - 4, y, w + 8, 8);
    ctx.fillStyle = T('#f4f0e4');
    for (let k = 0; k < 6; k++) {
      ctx.fillRect(x + 6 + k * ((w - 12) / 6), y + 18, (w - 12) / 6 - 3, 20);
      ctx.fillStyle = T('#2a2a2a');
      ctx.fillRect(x + 8 + k * ((w - 12) / 6), y + 21, (w - 12) / 6 - 8, 2);
      ctx.fillStyle = T('#f4f0e4');
    }
    ctx.fillStyle = glowStyle(ctx, x + w / 2, y + h * 0.65, P.lamp);
    ctx.fillRect(x + 10, y + 46, w - 20, h - 54);
    ctx.fillStyle = alpha(P.light, 0.3);
    ctx.fillRect(x - 4, y, w + 8, 1.4);
  },

  // ---------- Trestle Bridge
  toolChest(ctx, o, T) {
    const { x, y, w, h } = o;
    // the line gang's tool chest, a crowbar and a spike maul leaning on it
    crate(ctx, x, y + h * 0.25, w, h * 0.75, T, '#a87a4a', '#5a3a1a');
    ctx.fillStyle = T('#3a3a40');
    ctx.save();
    ctx.translate(x + w * 0.8, y + h);
    ctx.rotate(-0.4);
    ctx.fillRect(-1.5, -h * 1.1, 3, h * 1.1);
    ctx.fillRect(-6, -h * 1.1, 12, 5);
    ctx.restore();
  },
  railSpikes(ctx, o, T) {
    const { x, y, w, h } = o;
    // a keg of railway spikes knocked over, spikes everywhere, points up
    ctx.fillStyle = vg(ctx, y + h * 0.4, y + h, T('#8a6a44'), T('#4a3420'));
    ctx.beginPath();
    ctx.ellipse(x + w * 0.3, y + h * 0.7, w * 0.22, h * 0.3, 0.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#4a4a52');
    for (let k = 0; k < 12; k++) {
      const sx = x + w * 0.35 + hash(o.seed + k) * w * 0.6;
      const sh = h * (0.4 + hash(o.seed + k * 3) * 0.6);
      ctx.beginPath();
      ctx.moveTo(sx - 2, y + h);
      ctx.lineTo(sx, y + h - sh);
      ctx.lineTo(sx + 2, y + h);
      ctx.fill();
      ctx.fillRect(sx - 3, y + h - 3, 6, 3);
    }
  },
  signalArm(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a semaphore signal on a gantry over the line, its red arm down across your path
    backPost(ctx, x - 10, y - 90, o.ground, 7, T('#4a4a50'));
    backPost(ctx, x + w + 10, y - 90, o.ground, 7, T('#4a4a50'));
    ctx.fillStyle = T('#3a3a40');
    ctx.fillRect(x - 14, y - 92, w + 28, 6);
    ctx.fillStyle = T('#c8303a');
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = T('#f4f0e4');
    for (let k = 0; k < w; k += 24) ctx.fillRect(x + k + 8, y + 2, 6, h - 4);
    ctx.strokeStyle = T('#3a3a40');
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + 10, y);
    ctx.lineTo(x + 10, y - 86);
    ctx.moveTo(x + w - 10, y);
    ctx.lineTo(x + w - 10, y - 86);
    ctx.stroke();
    const blink = Math.sin(t * 4) > 0;
    glow(ctx, x + w / 2, y - 60, 16, blink ? '#ff4030' : '#ffb040', 0.7);
    void P;
  },
  sleeperStack(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a stack of new sleepers waiting to be laid, flat on top
    const rows = Math.max(4, Math.round(h / 14));
    for (let r = 0; r < rows; r++) {
      const ry = y + (r * h) / rows;
      ctx.fillStyle = vg(ctx, ry, ry + h / rows, T(r % 2 ? '#6a4a30' : '#7a5838'), T('#3a2414'));
      ctx.fillRect(x + (r % 2 ? 4 : 0), ry, w - 4, h / rows - 1.5);
      ctx.fillStyle = alpha('#1a0e06', 0.5);
      for (let k = 0; k < 4; k++) ctx.fillRect(x + (r % 2 ? 4 : 0) + k * ((w - 4) / 4), ry, 1, h / rows - 1.5);
    }
    ctx.fillStyle = alpha(P.light, 0.3);
    ctx.fillRect(x, y, w - 4, 1.4);
  },

  // ---------- Mountain Tunnels
  coalSacks(ctx, o, T) {
    const { x, y, w, h } = o;
    for (let k = 0; k < 3; k++) {
      const sx = x + k * (w / 3) - 2;
      const sy = y + (k === 1 ? 0 : h * 0.25);
      ctx.fillStyle = vg(ctx, sy, y + h, T('#8a7a60'), T('#4a3e30'));
      rr(ctx, sx, sy, w / 3 + 4, y + h - sy, 8);
      ctx.fill();
      ctx.fillStyle = T('#1a1a1e');
      ctx.fillRect(sx + 6, sy + 2, w / 3 - 8, 4);
    }
    ctx.fillStyle = alpha('#ffffff', 0.8);
    ctx.fillRect(x, y + h * 0.25 - 2, w, 3);
  },
  rockfall(ctx, o, T) {
    const { x, y, w, h } = o;
    // a rockfall on the line, sharp and fresh
    for (let k = 0; k < 6; k++) {
      const rx = x + hash(o.seed + k) * w * 0.8;
      const rs = 10 + hash(o.seed + k * 3) * 14;
      const ry = y + h - rs;
      ctx.fillStyle = vg(ctx, ry, y + h, T('#8a8a92'), T('#3a3a42'));
      ctx.beginPath();
      ctx.moveTo(rx, y + h);
      ctx.lineTo(rx + rs * 0.2, ry);
      ctx.lineTo(rx + rs * 0.8, ry + rs * 0.2);
      ctx.lineTo(rx + rs, y + h);
      ctx.fill();
    }
    ctx.fillStyle = T('#f4f8fc');
    ctx.fillRect(x + w * 0.2, y + h * 0.35, w * 0.5, 3);
  },
  snowShed(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // an avalanche shed: a heavy timber roof over the line, loaded with snow: slide under it
    backPost(ctx, x + 4, y, o.ground, 8, T('#4a3a2a'));
    backPost(ctx, x + w - 4, y, o.ground, 8, T('#4a3a2a'));
    ctx.fillStyle = vg(ctx, y, y + h, T('#7a5a3a'), T('#3a2a1a'));
    ctx.fillRect(x - 16, y, w + 32, h);
    ctx.fillStyle = alpha('#1a0e06', 0.4);
    for (let k = 0; k < w + 32; k += 14) ctx.fillRect(x - 16 + k, y, 1.2, h);
    ctx.fillStyle = T('#f4f8fc');
    ctx.beginPath();
    ctx.moveTo(x - 20, y + 2);
    ctx.quadraticCurveTo(x + w / 2, y - 26, x + w + 20, y + 2);
    ctx.fill();
    ctx.fillStyle = T('#d8e8f4');
    for (let k = 0; k < 7; k++) {
      ctx.beginPath();
      ctx.moveTo(x - 12 + k * ((w + 24) / 6), y + h);
      ctx.lineTo(x - 10 + k * ((w + 24) / 6), y + h + 6 + hash(o.seed + k) * 6);
      ctx.lineTo(x - 8 + k * ((w + 24) / 6), y + h);
      ctx.fill();
    }
    void P;
  },
  coalTender(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a coal tender in the siding, heaped level with coal: run along the top
    ctx.fillStyle = vg(ctx, y + 8, y + h - 12, T('#2a2a30'), T('#141418'));
    ctx.fillRect(x, y + 8, w, h - 20);
    ctx.fillStyle = T('#0e0e12');
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    for (let k = 0; k <= 10; k++) ctx.lineTo(x + (k / 10) * w, y + 1 + hash(o.seed + k) * 5);
    ctx.lineTo(x + w, y + 8);
    ctx.fill();
    ctx.fillStyle = T('#c8a050');
    ctx.fillRect(x, y + h * 0.4, w, 2);
    ctx.fillStyle = T('#0e0e10');
    for (const wx of [0.2, 0.4, 0.6, 0.8]) {
      ctx.beginPath();
      ctx.arc(x + w * wx, y + h - 6, 6, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = T('#f4f8fc');
    ctx.fillRect(x + w * 0.1, y + 2, w * 0.3, 3);
    void P;
  },

  // ---------- Sleeping City
  parcelPile(ctx, o, T) {
    const { x, y, w, h } = o;
    // parcels for the night mail, tied with string
    const cols = ['#c8a070', '#b08858', '#d8b880'];
    for (let k = 0; k < 3; k++) {
      const pw = w * (0.5 - k * 0.08);
      const ph = h / 3;
      const px = x + (k % 2) * w * 0.3 + k * 4;
      const py = y + h - (k + 1) * ph;
      ctx.fillStyle = T(cols[k]);
      ctx.fillRect(px, py, pw, ph - 1);
      ctx.fillStyle = T('#5a3a2a');
      ctx.fillRect(px + pw / 2 - 0.6, py, 1.2, ph - 1);
      ctx.fillRect(px, py + ph / 2 - 0.6, pw, 1.2);
    }
  },
  brokenTiles(ctx, o, T) {
    const { x, y, w, h } = o;
    // a heap of broken roof slates, edges like knives
    for (let k = 0; k < 9; k++) {
      const tx = x + hash(o.seed + k) * (w - 12);
      const ty = y + h * 0.3 + hash(o.seed + k * 3) * h * 0.6;
      ctx.fillStyle = T(k % 2 ? '#4a4a5a' : '#3a3a48');
      ctx.beginPath();
      ctx.moveTo(tx, ty + 12);
      ctx.lineTo(tx + 6, ty - 6 - hash(k) * 8);
      ctx.lineTo(tx + 14, ty + 12);
      ctx.fill();
    }
    ctx.fillStyle = alpha('#d8d8f0', 0.4);
    ctx.fillRect(x + 4, y + h * 0.4, w * 0.5, 1.4);
  },
  tramWires(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a tram crossing the viaduct below: its pole and the wires sparking: slide under
    backPost(ctx, x - 12, y - 40, o.ground, 6, T('#3a3a44'));
    backPost(ctx, x + w + 12, y - 40, o.ground, 6, T('#3a3a44'));
    ctx.strokeStyle = T('#2a2a30');
    ctx.lineWidth = 1.4;
    for (const dy of [0, h * 0.5, h]) {
      ctx.beginPath();
      ctx.moveTo(x - 12, y - 30 + dy);
      ctx.quadraticCurveTo(x + w / 2, y - 22 + dy, x + w + 12, y - 30 + dy);
      ctx.stroke();
    }
    const sp = fract(t * 0.7 + o.seed);
    if (sp < 0.15) glow(ctx, x + w * (0.2 + sp * 4), y - 22 + h * 0.5, 14, '#a8d8ff', 0.8);
    ctx.fillStyle = T('#2a2a30');
    ctx.fillRect(x, y + h - 4, w, 4);
    void P;
  },
  rooftopTank(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a wooden water tank on its stand, its lid flat enough to run across
    ctx.fillStyle = T('#2a2a30');
    for (const px of [0.15, 0.5, 0.85]) ctx.fillRect(x + w * px - 2, y + h * 0.55, 4, h * 0.45);
    ctx.fillStyle = vg(ctx, y, y + h * 0.55, T('#6a5040'), T('#3a2a20'));
    ctx.fillRect(x + 4, y + 6, w - 8, h * 0.5);
    ctx.fillStyle = T('#4a4a50');
    for (const ry of [0.2, 0.4]) ctx.fillRect(x + 4, y + 6 + h * ry, w - 8, 2);
    ctx.fillStyle = T('#5a4436');
    ctx.fillRect(x, y, w, 6);
    ctx.fillStyle = alpha(P.light, 0.25);
    ctx.fillRect(x, y, w, 1.4);
  },

  // ---------- Last Stop
  porterTrolley(ctx, o, T) {
    const { x, y, w, h } = o;
    // the porter's trolley with a trunk and a hatbox on it
    ctx.fillStyle = T('#4a4a50');
    ctx.fillRect(x, y + h - 10, w, 4);
    ctx.fillRect(x + w - 4, y, 3, h - 6);
    ctx.fillStyle = T('#1a1a1e');
    ctx.beginPath();
    ctx.arc(x + 10, y + h - 4, 4, 0, TAU);
    ctx.arc(x + w - 10, y + h - 4, 4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = vg(ctx, y + h * 0.35, y + h - 10, T('#7a3a2a'), T('#3a1a10'));
    ctx.fillRect(x + 4, y + h * 0.35, w - 14, h * 0.65 - 10);
    ctx.fillStyle = T('#c8a050');
    ctx.fillRect(x + 4, y + h * 0.55, w - 14, 2);
    ctx.fillStyle = T('#e8d8c0');
    ctx.fillRect(x + 10, y + h * 0.1, w * 0.3, h * 0.25);
  },
  steamGrate(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a vent in the platform where the engine's steam comes hissing up: jump it
    ctx.fillStyle = T('#2a2a30');
    ctx.fillRect(x, y + h - 6, w, 6);
    ctx.fillStyle = T('#5a5a60');
    for (let k = 2; k < w; k += 6) ctx.fillRect(x + k, y + h - 6, 2, 6);
    for (let k = 0; k < 7; k++) {
      const f = fract(t * 1.2 + k / 7 + o.seed);
      ctx.fillStyle = `rgba(240,240,245,${0.5 * (1 - f)})`;
      ctx.beginPath();
      ctx.arc(x + w * (0.2 + hash(k) * 0.6), y + h - 6 - f * h, 6 + f * 10, 0, TAU);
      ctx.fill();
    }
    void P;
  },
  platformCanopy(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // the platform canopy with its fretwork valance hanging low: slide under
    backPost(ctx, x + 6, y, o.ground, 6, T('#2a3a2a'));
    backPost(ctx, x + w - 6, y, o.ground, 6, T('#2a3a2a'));
    ctx.fillStyle = T('#2a4a3a');
    ctx.fillRect(x - 20, y - 10, w + 40, 10);
    ctx.fillStyle = T('#e8e0c8');
    for (let k = 0; k < w + 40; k += 10) {
      ctx.beginPath();
      ctx.moveTo(x - 20 + k, y);
      ctx.lineTo(x - 15 + k, y + h);
      ctx.lineTo(x - 10 + k, y);
      ctx.fill();
    }
    glow(ctx, x + w / 2, y + h + 10, 40, P.lamp, 0.35);
  },
  signalBox(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // the signal box: windows all round upstairs, a lamp lit inside, a flat roof
    ctx.fillStyle = vg(ctx, y + h * 0.45, y + h, T('#7a3a2a'), T('#3a1a10'));
    ctx.fillRect(x + 4, y + h * 0.45, w - 8, h * 0.55);
    ctx.fillStyle = T('#2a4a3a');
    ctx.fillRect(x, y + 6, w, h * 0.42);
    ctx.fillStyle = T('#ffd890');
    for (let k = 0; k < 4; k++) ctx.fillRect(x + 6 + k * ((w - 12) / 4), y + 12, (w - 12) / 4 - 4, h * 0.3);
    glow(ctx, x + w / 2, y + h * 0.3, w * 0.6, P.lamp, 0.35);
    ctx.fillStyle = T('#1a2a20');
    ctx.fillRect(x - 4, y, w + 8, 6);
    ctx.fillStyle = alpha(P.light, 0.3);
    ctx.fillRect(x - 4, y, w + 8, 1.4);
  },
};

function glowStyle(ctx, x, y, col) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, 60);
  g.addColorStop(0, alpha(col || '#ffd080', 0.5));
  g.addColorStop(1, alpha(col || '#ffd080', 0.1));
  return g;
}

// ---------------------------------------------------------------- rollers

export function roller(ctx, m, r, T, P) {
  if (m.skin === 'milkChurn') {
    // a milk churn off the morning train, rolling on its side
    ctx.fillStyle = vg(ctx, -r, r, T('#e0e4e8'), T('#8a9098'));
    rr(ctx, -r, -r * 0.75, r * 2, r * 1.5, r * 0.3);
    ctx.fill();
    ctx.fillStyle = T('#6a7078');
    ctx.fillRect(-r * 0.5, -r * 0.75, 2, r * 1.5);
    ctx.fillRect(r * 0.4, -r * 0.75, 2, r * 1.5);
  } else if (m.skin === 'hatBox') {
    // a striped hatbox, lid flying
    ctx.fillStyle = T('#f4e8d8');
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = T('#d8607a');
    ctx.lineWidth = r * 0.18;
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.moveTo(k * r * 0.4, -Math.sqrt(Math.max(0, r * r - (k * r * 0.4) ** 2)));
      ctx.lineTo(k * r * 0.4, Math.sqrt(Math.max(0, r * r - (k * r * 0.4) ** 2)));
      ctx.stroke();
    }
  } else if (m.skin === 'railWheel') {
    // a loose railway wheel with its flange, rolling free
    ball(ctx, r, T, '#8a8a92', '#3a3a42');
    ctx.strokeStyle = T('#2a2a30');
    ctx.lineWidth = r * 0.12;
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8);
      ctx.stroke();
    }
    ctx.fillStyle = T('#c8c8d0');
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.18, 0, TAU);
    ctx.fill();
  } else if (m.skin === 'coalLump') {
    // a big lump of coal bouncing off the tender
    ctx.fillStyle = T('#141418');
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      const rr2 = r * (0.8 + hash(k * 7) * 0.25);
      ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2);
    }
    ctx.fill();
    ctx.fillStyle = alpha('#8a8aa0', 0.5);
    ctx.fillRect(-r * 0.4, -r * 0.5, r * 0.5, 2);
  } else if (m.skin === 'paintCan') {
    // a pot of paint knocked off the roof, rolling and leaving a trail
    ctx.fillStyle = vg(ctx, -r, r, T('#c8ccd0'), T('#6a7078'));
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#2a8ac8');
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.65, 0, TAU);
    ctx.fill();
  } else if (m.skin === 'teaUrn') {
    // the station tea urn, rolling, steam and all
    ball(ctx, r, T, '#e8c878', '#8a6a28');
    ctx.fillStyle = T('#5a4020');
    ctx.fillRect(-r * 0.15, -r * 1.1, r * 0.3, r * 0.3);
  } else return false;
  void P;
  return true;
}

export const DECOR = {};

// ---------------------------------------------------------------- foreground

export function foreground(g, kind, x, H, rng) {
  if (kind === 'prairie') {
    for (let k = 0; k < 14; k++) g.fillRect(x - 40 + k * 6, H - 40 - rng() * 50, 2, 90);
  } else if (kind === 'station' || kind === 'terminus') {
    // a bench and a lamp post close to the lens
    g.fillRect(x - 6, H - 200, 12, 200);
    g.fillRect(x + 30, H - 30, 80, 8);
    g.fillRect(x + 34, H - 22, 5, 22);
    g.fillRect(x + 100, H - 22, 5, 22);
  } else if (kind === 'trestle' || kind === 'tunnels') {
    g.beginPath();
    g.moveTo(x, H - 160 - rng() * 40);
    g.lineTo(x + 40, H);
    g.lineTo(x - 40, H);
    g.fill();
  } else if (kind === 'nightcity') {
    g.fillRect(x - 6, H - 80, 12, 80);
    g.fillRect(x - 30, H - 84, 60, 6);
  } else return false;
  return true;
}

// ---------------------------------------------------------------- finale

/** The end of the line: the station house with the kettle on, friends on the bench. */
function drawLastStop(ctx, x, y, T, P, t, open) {
  const bx = x + 140;
  ctx.fillStyle = vg(ctx, y - 160, y, T('#6a3a2a'), T('#2a1410'));
  ctx.fillRect(bx, y - 140, 260, 140);
  ctx.fillStyle = T('#2a1a14');
  ctx.beginPath();
  ctx.moveTo(bx - 20, y - 140);
  ctx.lineTo(bx + 130, y - 200);
  ctx.lineTo(bx + 280, y - 140);
  ctx.fill();
  ctx.fillStyle = T('#f4ecd8');
  ctx.fillRect(bx + 70, y - 178, 120, 24);
  ctx.fillStyle = T('#2a1a14');
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LAST STOP', bx + 130, y - 160);
  ctx.textAlign = 'left';
  const lit = open ? 1 : 0.6;
  for (const wx of [30, 110, 190]) {
    glow(ctx, bx + wx + 20, y - 80, 50, P.lamp, 0.4 * lit);
    ctx.fillStyle = `rgba(255,214,140,${0.9 * lit})`;
    ctx.fillRect(bx + wx, y - 110, 40, 50);
  }
  // steam from the kettle out of the chimney
  ctx.fillStyle = T('#2a1a14');
  ctx.fillRect(bx + 210, y - 200, 16, 40);
  for (let k = 0; k < 5; k++) {
    const f = fract(t * 0.3 + k / 5);
    ctx.fillStyle = `rgba(230,230,240,${0.3 * (1 - f)})`;
    ctx.beginPath();
    ctx.arc(bx + 218 + f * 30, y - 206 - f * 80, 6 + f * 16, 0, TAU);
    ctx.fill();
  }
  // the bench with everyone on it
  ctx.fillStyle = T('#5a3a24');
  ctx.fillRect(x - 10, y - 20, 130, 6);
  crowd(ctx, x, y - 14, 5, T, 26);
}

export const FINALES = { terminus: drawLastStop };

void topBand;
void mix;
