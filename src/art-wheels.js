// Chapter 19 world art: ground, pits, props, rollers and the drive-in at the end. Same contract as
// art.js (world coordinates, tone function T applied to every colour).

import { hash } from './rng.js';
import { rr, vg, backPost, edgeShade } from './art.js';
import { body, topBand, grit, pavers, waterPit, darkPit, glow, ball, crowd, crate } from './art-kit.js';
import { mix, alpha, TAU, fract } from './util.js';

/** A painted line down the middle of a tarmac road. */
function roadLine(ctx, s, sx0, sx1, col, dash = 40, gap = 30) {
  ctx.fillStyle = col;
  const p = dash + gap;
  for (let x = Math.floor(sx0 / p) * p; x < sx1; x += p) {
    const x0 = Math.max(sx0, x);
    const x1 = Math.min(sx1, x + dash);
    if (x1 > x0) ctx.fillRect(x0, s.y + 5, x1 - x0, 2.4);
  }
}

/** Two pale wheel ruts along a farm track, with grass up the middle. */
function ruts(ctx, s, sx0, sx1, T, G) {
  ctx.fillStyle = T(G.top2);
  ctx.fillRect(sx0, s.y, sx1 - sx0, 3);
  ctx.fillRect(sx0, s.y + 7, sx1 - sx0, 3);
  ctx.fillStyle = alpha('#4a7a2a', 0.55);
  for (let x = Math.floor(sx0 / 5) * 5; x < sx1; x += 5) if (x > sx0 && x < sx1 - 3 && hash(x) > 0.4) ctx.fillRect(x, s.y + 3, 2, 4);
}

// ---------------------------------------------------------------- ground

export const SEG = {
  countrylane(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 115);
    grit(ctx, s, sx0, sx1, alpha('#2a1e14', 0.3), 11, 90);
    ruts(ctx, s, sx0, sx1, T, G);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  villagerace(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 115);
    // cobbles, with the riders' names chalked on the road
    pavers(ctx, s, sx0, sx1, T, G.top2, G.top, alpha('#2a2a2a', 0.45), 12, 6, 2);
    ctx.fillStyle = alpha('#ffffff', 0.55);
    for (let x = Math.floor(sx0 / 260) * 260 + 40; x < sx1 - 30; x += 260) {
      if (x < sx0) continue;
      ctx.fillRect(x, s.y + 3, 28, 1.6);
      ctx.fillRect(x + 4, s.y + 7, 20, 1.6);
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.42));
  },
  sunflowers(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 115);
    grit(ctx, s, sx0, sx1, alpha('#6a5a3a', 0.35), 9, 90);
    topBand(ctx, s, sx0, sx1, T, G, 9, 1.6);
    // fallen yellow petals in the white dust
    ctx.fillStyle = alpha('#ffc820', 0.7);
    for (let x = Math.floor(sx0 / 13) * 13; x < sx1; x += 13) if (x > sx0 && x < sx1 - 4 && hash(x) > 0.7) ctx.fillRect(x, s.y + 1 + hash(x * 3) * 4, 3, 1.6);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.38));
  },
  foresttrail(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    grit(ctx, s, sx0, sx1, alpha('#120a04', 0.35), 8, 100);
    topBand(ctx, s, sx0, sx1, T, G, 8, 2.4);
    // pine needles and the odd root crossing the trail
    ctx.strokeStyle = alpha('#3a2414', 0.7);
    ctx.lineWidth = 2;
    for (let x = Math.floor(sx0 / 90) * 90; x < sx1; x += 90) {
      if (x < sx0 + 10 || x > sx1 - 40 || hash(x) < 0.6) continue;
      ctx.beginPath();
      ctx.moveTo(x, s.y + 8);
      ctx.quadraticCurveTo(x + 14, s.y - 2, x + 30, s.y + 6);
      ctx.stroke();
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.45));
  },
  coastroad(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    grit(ctx, s, sx0, sx1, alpha('#000000', 0.25), 7, 90);
    ctx.fillStyle = T(G.top);
    ctx.fillRect(sx0, s.y, sx1 - sx0, 12);
    roadLine(ctx, s, sx0, sx1, alpha('#f4e8c0', 0.75));
    ctx.fillStyle = alpha('#ffc890', 0.18);
    ctx.fillRect(sx0, s.y, sx1 - sx0, 1.6);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.45));
  },
  drivein(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 115);
    grit(ctx, s, sx0, sx1, alpha('#000000', 0.3), 6, 90);
    topBand(ctx, s, sx0, sx1, T, G, 8, 1.4);
    // the white parking lines
    ctx.fillStyle = alpha('#e8e8f0', 0.5);
    for (let x = Math.floor(sx0 / 120) * 120; x < sx1; x += 120) if (x > sx0 && x < sx1 - 3) ctx.fillRect(x, s.y + 1, 3, 8);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
};

/** Pits for the chapter 19 terrains. Returns false when the terrain is not one of ours. */
export function pit(ctx, terr, P, T, a, b, bottom, t) {
  if (terr === 'countrylane') {
    // a brook running under the lane where the bridge has gone
    const top = Math.max(a.y, b.y) + 1;
    ctx.fillStyle = vg(ctx, top, bottom, T(mix(P.water, '#000000', 0.2)), T(mix(P.water, '#000000', 0.7)));
    ctx.fillRect(a.x1, top, b.x0 - a.x1, bottom - top);
    waterPit(ctx, T, a, b, bottom, t, 40, P.water, P.seaGlint);
  } else if (terr === 'coastroad') {
    // a gap in the road above the sea
    const top = Math.max(a.y, b.y) + 1;
    ctx.fillStyle = vg(ctx, top, bottom, T(mix(P.water, '#000000', 0.3)), T(mix(P.water, '#000000', 0.7)));
    ctx.fillRect(a.x1, top, b.x0 - a.x1, bottom - top);
    waterPit(ctx, T, a, b, bottom, t, 60, P.water, P.seaGlint);
  } else if (terr === 'villagerace' || terr === 'sunflowers' || terr === 'foresttrail' || terr === 'drivein') {
    darkPit(ctx, T, P, a, b, bottom, 140);
  } else return false;
  return true;
}

// ---------------------------------------------------------------- props

export const OB = {
  // ---------- The Country Lane
  churnStand(ctx, o, T) {
    const { x, y, w, h } = o;
    // a wooden stand by the gate with the milk churns waiting on it: jump on top
    ctx.fillStyle = T('#7a5a34');
    ctx.fillRect(x, y + h * 0.55, w, 5);
    ctx.fillRect(x + 3, y + h * 0.55, 5, h * 0.45);
    ctx.fillRect(x + w - 8, y + h * 0.55, 5, h * 0.45);
    for (let k = 0; k < 3; k++) {
      const cx = x + 6 + k * ((w - 12) / 3);
      const cw = (w - 12) / 3 - 3;
      ctx.fillStyle = vg(ctx, y, y + h * 0.55, T('#e8ecf0'), T('#8a929a'));
      ctx.beginPath();
      ctx.moveTo(cx + cw * 0.3, y);
      ctx.lineTo(cx + cw * 0.7, y);
      ctx.lineTo(cx + cw * 0.72, y + 5);
      ctx.lineTo(cx + cw, y + 12);
      ctx.lineTo(cx + cw, y + h * 0.55);
      ctx.lineTo(cx, y + h * 0.55);
      ctx.lineTo(cx, y + 12);
      ctx.lineTo(cx + cw * 0.28, y + 5);
      ctx.fill();
      ctx.fillStyle = alpha('#5a626a', 0.6);
      ctx.fillRect(cx, y + h * 0.32, cw, 2);
    }
  },
  thistleVerge(ctx, o, T) {
    const { x, y, w, h } = o;
    // thistles and nettles grown into the lane: hop over, they sting
    for (let k = 0; k < 6; k++) {
      const sx = x + 4 + (k * (w - 8)) / 5;
      const top = y + (k % 2 ? 8 : 0) + hash(o.seed + k) * 6;
      ctx.strokeStyle = T('#4a6a2a');
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(sx, y + h);
      ctx.lineTo(sx + 2, top + 8);
      ctx.stroke();
      ctx.fillStyle = T('#5a7a2a');
      for (let j = 0; j < 3; j++) {
        const ly = y + h - 10 - j * ((h - top + y) / 4);
        ctx.beginPath();
        ctx.moveTo(sx, ly);
        ctx.lineTo(sx - 9, ly - 6);
        ctx.lineTo(sx - 5, ly - 1);
        ctx.lineTo(sx + 9, ly - 6);
        ctx.fill();
      }
      ctx.fillStyle = T('#a85ac8');
      ctx.beginPath();
      ctx.arc(sx + 2, top + 4, 4, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = T('#3a5a2a');
      ctx.beginPath();
      ctx.ellipse(sx + 2, top + 7, 4, 3.4, 0, 0, TAU);
      ctx.fill();
    }
  },
  lowBough(ctx, o, T) {
    const { x, y, w, h } = o;
    // an oak bough grown right across the lane: duck under it
    backPost(ctx, x - 6, y - 40, o.ground, 18, T('#3a2a1a'));
    ctx.fillStyle = vg(ctx, y, y + h, T('#5a4028'), T('#2e2014'));
    ctx.beginPath();
    ctx.moveTo(x - 14, y + 4);
    ctx.quadraticCurveTo(x + w * 0.5, y + h * 0.4, x + w + 20, y + h * 0.6);
    ctx.lineTo(x + w + 20, y + h * 0.85);
    ctx.quadraticCurveTo(x + w * 0.5, y + h * 0.85, x - 14, y + h * 0.7);
    ctx.fill();
    ctx.fillStyle = T('#3a6a2a');
    for (let k = 0; k < 9; k++) {
      ctx.beginPath();
      ctx.arc(x + (k * w) / 8, y + h * 0.2 + hash(o.seed + k) * 10, 10 + hash(k * 7) * 6, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = T('#5a8a3a');
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.arc(x + 10 + (k * w) / 5, y + h * 0.15, 6, 0, TAU);
      ctx.fill();
    }
  },
  balesTrailer(ctx, o, T) {
    const { x, y, w, h } = o;
    // a farm trailer stacked with square bales: climb aboard
    ctx.fillStyle = T('#a83a2a');
    ctx.fillRect(x, y + h - 26, w, 10);
    ctx.fillStyle = T('#2a2a2a');
    for (const f of [0.25, 0.75]) {
      ctx.beginPath();
      ctx.arc(x + w * f, y + h - 10, 10, 0, TAU);
      ctx.fill();
    }
    ctx.fillRect(x - 18, y + h - 22, 20, 3);
    const rows = 3;
    const bh = (h - 26) / rows;
    for (let r = 0; r < rows; r++) {
      // the top row is one bale shorter, set back from each end
      const bw = w / 4;
      const n = r === 0 ? 3 : 4;
      for (let k = 0; k < n; k++) {
        const bx = x + k * bw + (r === 0 ? bw / 2 : 0);
        crate(ctx, bx + 1, y + r * bh, bw - 2, bh - 1, T, '#f0d890', '#c0a050');
      }
    }
  },
  // ---------- The Village Race
  raceBarrier(ctx, o, T) {
    const { x, y, w, h } = o;
    // a metal crowd barrier with a sponsor's banner: jump on top
    ctx.fillStyle = T('#b8bcc4');
    ctx.fillRect(x, y, w, 4);
    ctx.fillRect(x, y + h - 6, w, 3);
    for (let k = 0; k <= 8; k++) ctx.fillRect(x + (k * (w - 3)) / 8, y, 2, h - 4);
    ctx.fillStyle = T('#f0c030');
    ctx.fillRect(x + 4, y + 8, w - 8, h * 0.45);
    ctx.fillStyle = T('#2a2a2a');
    ctx.fillRect(x + 12, y + 8 + h * 0.18, w - 24, 3);
    ctx.fillStyle = T('#6a6e76');
    ctx.fillRect(x - 4, y + h - 3, 14, 3);
    ctx.fillRect(x + w - 10, y + h - 3, 14, 3);
  },
  trafficCones(ctx, o, T) {
    const { x, y, w, h } = o;
    // cones marking a pothole: hop over them
    const n = 3;
    for (let k = 0; k < n; k++) {
      const cx = x + w * ((k + 0.5) / n);
      const ch = h - (k % 2) * 8;
      ctx.fillStyle = T('#ff6a2a');
      ctx.beginPath();
      ctx.moveTo(cx - 9, y + h - 4);
      ctx.lineTo(cx - 2, y + h - ch);
      ctx.lineTo(cx + 2, y + h - ch);
      ctx.lineTo(cx + 9, y + h - 4);
      ctx.fill();
      ctx.fillStyle = T('#ffffff');
      ctx.fillRect(cx - 5.5, y + h - ch * 0.6, 11, 4);
      ctx.fillStyle = T('#2a2a2a');
      ctx.fillRect(cx - 12, y + h - 4, 24, 4);
    }
  },
  kmBanner(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // the inflatable red "1 km to go" arch over the road: duck under it
    const sw = Math.sin(t * 2) * 1.5;
    ctx.fillStyle = vg(ctx, y - 20, o.ground, T('#b82a2a'), T('#7a1010'));
    rr(ctx, x - 14, y - 20, 22, o.ground - y + 20, 10);
    ctx.fill();
    rr(ctx, x + w - 8, y - 20, 22, o.ground - y + 20, 10);
    ctx.fill();
    ctx.fillStyle = vg(ctx, y, y + h, T('#f04a4a'), T('#b82020'));
    rr(ctx, x - 14, y + sw * 0.3, w + 28, h, h / 2);
    ctx.fill();
    ctx.fillStyle = T('#ffffff');
    ctx.font = `bold ${Math.round(h * 0.42)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('1 KM', x + w / 2, y + h / 2 + 1);
    ctx.fillStyle = alpha('#ffffff', 0.25);
    ctx.fillRect(x - 4, y + 4, w + 8, 3);
  },
  teamCar(ctx, o, T) {
    const { x, y, w, h } = o;
    // a team car parked on the verge, spare bicycles on the roof: climb on top
    const bodyY = y + 22;
    ctx.fillStyle = vg(ctx, bodyY, y + h, T('#f4f4f4'), T('#b8bcc4'));
    rr(ctx, x, bodyY + (h - 22) * 0.35, w, (h - 22) * 0.5, 8);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + w * 0.18, bodyY + (h - 22) * 0.36);
    ctx.lineTo(x + w * 0.28, bodyY);
    ctx.lineTo(x + w * 0.78, bodyY);
    ctx.lineTo(x + w * 0.9, bodyY + (h - 22) * 0.36);
    ctx.fill();
    ctx.fillStyle = T('#5a7a9a');
    ctx.fillRect(x + w * 0.31, bodyY + 4, w * 0.2, (h - 22) * 0.28);
    ctx.fillRect(x + w * 0.54, bodyY + 4, w * 0.2, (h - 22) * 0.28);
    ctx.fillStyle = T('#3a8ae0');
    ctx.fillRect(x, bodyY + (h - 22) * 0.55, w, 6);
    ctx.fillStyle = T('#1a1a1a');
    for (const f of [0.2, 0.8]) {
      ctx.beginPath();
      ctx.arc(x + w * f, y + h - 8, 9, 0, TAU);
      ctx.fill();
    }
    // the roof rack and two bicycles on it
    ctx.fillStyle = T('#3a3a3a');
    ctx.fillRect(x + w * 0.24, bodyY - 3, w * 0.58, 3);
    ctx.strokeStyle = T('#2a2a2a');
    ctx.lineWidth = 1.6;
    for (const bx of [x + w * 0.34, x + w * 0.62]) {
      ctx.beginPath();
      ctx.arc(bx - 9, y + 9, 8, 0, TAU);
      ctx.arc(bx + 9, y + 9, 8, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(bx - 9, y + 9);
      ctx.lineTo(bx - 2, y + 2);
      ctx.lineTo(bx + 6, y + 2);
      ctx.lineTo(bx + 9, y + 9);
      ctx.lineTo(bx - 1, y + 10);
      ctx.lineTo(bx - 2, y + 2);
      ctx.stroke();
    }
  },
  // ---------- The Sunflower Hills
  beeHives(ctx, o, T) {
    const { x, y, w, h } = o;
    // white hives on a bench, the bees busy: jump on top
    ctx.fillStyle = T('#7a5a34');
    ctx.fillRect(x, y + h - 10, w, 4);
    ctx.fillRect(x + 4, y + h - 10, 4, 10);
    ctx.fillRect(x + w - 8, y + h - 10, 4, 10);
    const n = 2;
    for (let k = 0; k < n; k++) {
      const hx = x + 3 + k * (w / n);
      const hw = w / n - 6;
      ctx.fillStyle = vg(ctx, y, y + h - 10, T('#f8f4ea'), T('#c8c0b0'));
      ctx.fillRect(hx, y + 6, hw, h - 16);
      ctx.fillStyle = T('#d8d0c0');
      ctx.fillRect(hx - 3, y, hw + 6, 7);
      ctx.fillStyle = alpha('#8a7a60', 0.5);
      ctx.fillRect(hx, y + 6 + (h - 16) / 2, hw, 1.4);
      ctx.fillStyle = T('#2a2010');
      ctx.fillRect(hx + hw / 2 - 5, y + h - 14, 10, 2.4);
    }
    ctx.fillStyle = T('#2a1a08');
    for (let k = 0; k < 6; k++) ctx.fillRect(x + w * hash(o.seed + k), y - 6 - hash(k * 3) * 14, 2.4, 1.8);
  },
  beanCanes(ctx, o, T) {
    const { x, y, w, h } = o;
    // a row of sharp bean canes tied in wigwams: hop over
    ctx.strokeStyle = T('#c8a870');
    ctx.lineWidth = 2.4;
    for (let k = 0; k < 2; k++) {
      const cx = x + w * (0.27 + k * 0.46);
      for (const dx of [-14, -5, 5, 14]) {
        ctx.beginPath();
        ctx.moveTo(cx + dx, y + h);
        ctx.lineTo(cx - dx * 0.15, y);
        ctx.stroke();
      }
      ctx.fillStyle = T('#5a8a2a');
      for (let j = 0; j < 6; j++) {
        ctx.beginPath();
        ctx.ellipse(cx + Math.sin(j * 2.1) * 9, y + 12 + j * ((h - 16) / 6), 5, 3, j, 0, TAU);
        ctx.fill();
      }
    }
  },
  vinePergola(ctx, o, T) {
    const { x, y, w, h } = o;
    // a vine pergola over the farm track, bunches of grapes hanging: duck under
    backPost(ctx, x + 2, y, o.ground, 8, T('#8a7a6a'));
    backPost(ctx, x + w - 2, y, o.ground, 8, T('#8a7a6a'));
    ctx.fillStyle = T('#6a5038');
    ctx.fillRect(x - 10, y + h - 10, w + 20, 6);
    ctx.fillStyle = T('#4a7a2a');
    for (let k = 0; k < 12; k++) {
      ctx.beginPath();
      ctx.arc(x - 6 + (k * (w + 12)) / 11, y + h * 0.35 + hash(o.seed + k) * 8, 9 + hash(k) * 4, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = T('#6a3a8a');
    for (let k = 0; k < 5; k++) {
      const gx = x + 12 + (k * (w - 24)) / 4;
      for (let j = 0; j < 4; j++) {
        ctx.beginPath();
        ctx.arc(gx + (j % 2) * 3 - 1.5, y + h - 4 + j * 2.4, 2.4, 0, TAU);
        ctx.fill();
      }
    }
  },
  oldTractor(ctx, o, T) {
    const { x, y, w, h } = o;
    // an old red tractor with a big back wheel: climb up onto it
    const R = h * 0.42;
    ctx.fillStyle = vg(ctx, y, y + h, T('#d84a2a'), T('#8a2a14'));
    ctx.fillRect(x + w * 0.35, y + h * 0.35, w * 0.6, h * 0.3);
    rr(ctx, x + w * 0.05, y, w * 0.4, h * 0.6, 6);
    ctx.fill();
    ctx.fillStyle = T('#c8d8e0');
    ctx.fillRect(x + w * 0.1, y + 6, w * 0.28, h * 0.22);
    ctx.fillStyle = T('#3a3a3a');
    ctx.fillRect(x + w * 0.8, y + h * 0.1, 5, h * 0.27);
    ctx.fillStyle = T('#1a1a1a');
    ctx.beginPath();
    ctx.arc(x + w * 0.25, y + h - R, R, 0, TAU);
    ctx.arc(x + w * 0.82, y + h - R * 0.55, R * 0.55, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#e8c040');
    ctx.beginPath();
    ctx.arc(x + w * 0.25, y + h - R, R * 0.45, 0, TAU);
    ctx.arc(x + w * 0.82, y + h - R * 0.55, R * 0.25, 0, TAU);
    ctx.fill();
  },
  // ---------- The Forest Trail
  stackedLogs(ctx, o, T) {
    const { x, y, w, h } = o;
    // a stack of cut logs by the trail: jump on top
    const r = h / 4;
    for (let row = 0; row < 2; row++) {
      const n = row === 0 ? 3 : 4;
      for (let k = 0; k < n; k++) {
        // three logs on four, the ends showing their rings
        const cx = x + r + (row === 0 ? r : 0) + k * ((w - 2 * r) / 3);
        const cy = y + r + row * r * 2;
        ctx.fillStyle = T('#8a6a40');
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, TAU);
        ctx.fill();
        ctx.fillStyle = T('#d8b880');
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.75, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = alpha('#8a6a40', 0.7);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.4, 0, TAU);
        ctx.stroke();
      }
    }
    ctx.fillStyle = T('#5a3e24');
    ctx.fillRect(x, y + h - 4, w, 4);
  },
  rootTangle(ctx, o, T) {
    const { x, y, w, h } = o;
    // a tangle of roots and a jagged stump: jump clear
    ctx.fillStyle = T('#4a3020');
    ctx.beginPath();
    ctx.moveTo(x + w * 0.3, y + h);
    ctx.lineTo(x + w * 0.34, y + 6);
    ctx.lineTo(x + w * 0.42, y + 14);
    ctx.lineTo(x + w * 0.5, y);
    ctx.lineTo(x + w * 0.58, y + 12);
    ctx.lineTo(x + w * 0.66, y + 4);
    ctx.lineTo(x + w * 0.7, y + h);
    ctx.fill();
    ctx.strokeStyle = T('#5a3a24');
    ctx.lineWidth = 4;
    for (const [a, b] of [[0, 0.3], [0.08, 0.36], [1, 0.7], [0.9, 0.64]]) {
      ctx.beginPath();
      ctx.moveTo(x + w * a, y + h);
      ctx.quadraticCurveTo(x + w * ((a + b) / 2), y + h * 0.6, x + w * b, y + h * 0.75);
      ctx.stroke();
    }
    ctx.fillStyle = T('#c8a070');
    ctx.fillRect(x + w * 0.36, y + 10, w * 0.28, 2);
  },
  fallenTrunk(ctx, o, T) {
    const { x, y, w, h } = o;
    // a pine that came down in the storm, propped on a boulder across the trail: duck under
    ctx.fillStyle = T('#3e3e3c');
    ctx.beginPath();
    ctx.ellipse(x + w + 10, o.ground - 22, 26, 24, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(x + w - 16, o.ground - 22, 52, 22);
    backPost(ctx, x - 4, y + h - 4, o.ground, 10, T('#3a2a1a'));
    ctx.fillStyle = vg(ctx, y, y + h, T('#8a6a48'), T('#4a3422'));
    rr(ctx, x - 24, y + 4, w + 40, h - 8, (h - 8) / 2);
    ctx.fill();
    ctx.strokeStyle = alpha('#2a1a0a', 0.5);
    ctx.lineWidth = 1.2;
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      ctx.moveTo(x - 10 + k * (w / 5), y + 8);
      ctx.lineTo(x + k * (w / 5), y + h - 8);
      ctx.stroke();
    }
    ctx.fillStyle = T('#e0c090');
    ctx.beginPath();
    ctx.ellipse(x - 24, y + h / 2, 5, (h - 8) / 2, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#4a7a3a');
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.arc(x + hash(o.seed + k) * w, y + 6, 5, 0, TAU);
      ctx.fill();
    }
  },
  rangerHut(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a ranger's log hut with a lit window: climb up on the roof
    const roofH = h * 0.32;
    ctx.fillStyle = T('#7a5232');
    ctx.fillRect(x + 6, y + roofH, w - 12, h - roofH);
    ctx.fillStyle = alpha('#2a1a0a', 0.5);
    for (let k = 1; k < 6; k++) ctx.fillRect(x + 6, y + roofH + (k * (h - roofH)) / 6, w - 12, 1.4);
    ctx.fillStyle = T('#3a4a2a');
    ctx.beginPath();
    ctx.moveTo(x - 4, y + roofH + 2);
    ctx.lineTo(x + w * 0.2, y);
    ctx.lineTo(x + w * 0.8, y);
    ctx.lineTo(x + w + 4, y + roofH + 2);
    ctx.fill();
    ctx.fillStyle = T(P.window);
    ctx.fillRect(x + w * 0.62, y + roofH + 12, w * 0.18, h * 0.22);
    ctx.fillStyle = T('#3a2414');
    ctx.fillRect(x + w * 0.2, y + h - h * 0.45, w * 0.2, h * 0.45);
    glow(ctx, x + w * 0.71, y + roofH + 22, 30, P.lamp, 0.2);
  },
  // ---------- The Coast Road
  fuelCans(ctx, o, T) {
    const { x, y, w, h } = o;
    // a stack of jerry cans by the garage: jump on top
    const n = 3;
    for (let k = 0; k < n; k++) {
      const cx = x + k * (w / n);
      const cw = w / n - 3;
      ctx.fillStyle = vg(ctx, y, y + h, T(k === 1 ? '#3a7a3a' : '#c83a2a'), T(k === 1 ? '#1a4a1a' : '#7a1a10'));
      rr(ctx, cx, y + 8, cw, h - 8, 3);
      ctx.fill();
      ctx.fillStyle = T('#2a2a2a');
      ctx.fillRect(cx + cw * 0.15, y + 2, cw * 0.35, 7);
      ctx.fillStyle = alpha('#000000', 0.3);
      ctx.beginPath();
      ctx.moveTo(cx + 3, y + 14);
      ctx.lineTo(cx + cw - 3, y + h - 6);
      ctx.moveTo(cx + cw - 3, y + 14);
      ctx.lineTo(cx + 3, y + h - 6);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = alpha('#000000', 0.3);
      ctx.stroke();
    }
  },
  gorseBush(ctx, o, T) {
    const { x, y, w, h } = o;
    // a gorse bush, all yellow flowers and prickles: jump clear
    ctx.fillStyle = T('#3a4a20');
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    for (let k = 0; k <= 14; k++) {
      const f = k / 14;
      const r = Math.sin(f * Math.PI) * h * (k % 2 ? 0.8 : 1);
      ctx.lineTo(x + f * w, y + h - r);
    }
    ctx.fill();
    ctx.fillStyle = T('#ffd020');
    for (let k = 0; k < 16; k++) {
      const fx = x + 6 + hash(o.seed + k) * (w - 12);
      const fy = y + h - Math.sin(((fx - x) / w) * Math.PI) * h * (0.3 + hash(k * 5) * 0.6);
      ctx.fillRect(fx, fy, 3, 3);
    }
  },
  railBridge(ctx, o, T) {
    const { x, y, w, h } = o;
    // an old stone railway bridge across the road, its far abutments in shadow: duck under the deck
    backPost(ctx, x + 2, y, o.ground, 16, T('#3a3230'));
    backPost(ctx, x + w - 2, y, o.ground, 16, T('#3a3230'));
    const top = y - 26;
    ctx.fillStyle = vg(ctx, top, y + h, T('#9a8a82'), T('#5a4c46'));
    ctx.fillRect(x - 30, top, w + 60, y + h - top);
    ctx.fillStyle = alpha('#000000', 0.22);
    const rows = 4;
    const rh = (y + h - top) / rows;
    for (let r = 0; r < rows; r++) {
      ctx.fillRect(x - 30, top + r * rh, w + 60, 1.2);
      for (let k = 0; k < (w + 60) / 20; k++) ctx.fillRect(x - 30 + k * 20 + (r % 2) * 10, top + r * rh, 1.4, rh);
    }
    ctx.fillStyle = alpha('#000000', 0.35);
    ctx.fillRect(x - 30, y + h - 4, w + 60, 4);
    ctx.fillStyle = T('#3a3230');
    ctx.fillRect(x - 34, top - 7, w + 68, 7);
    ctx.fillRect(x - 30, top - 16, 4, 9);
    for (let k = 0; k < 8; k++) ctx.fillRect(x - 30 + (k * (w + 56)) / 7, top - 16, 3, 9);
    ctx.fillRect(x - 30, top - 16, w + 60, 2);
  },
  petrolPump(ctx, o, T) {
    const { x, y, w, h } = o;
    // an old garage forecourt: two round-topped petrol pumps on an island: climb up
    ctx.fillStyle = T('#d8d0c4');
    ctx.fillRect(x, y + h - 12, w, 12);
    for (const f of [0.08, 0.56]) {
      const px = x + w * f;
      const pw = w * 0.36;
      ctx.fillStyle = vg(ctx, y, y + h, T(f < 0.5 ? '#e83a2a' : '#2a7ad0'), T(f < 0.5 ? '#8a1a10' : '#14407a'));
      rr(ctx, px, y + 18, pw, h - 30, 4);
      ctx.fill();
      ctx.fillStyle = T('#fff4d8');
      ctx.beginPath();
      ctx.arc(px + pw / 2, y + 12, pw * 0.38, 0, TAU);
      ctx.fill();
      ctx.fillStyle = T('#f4f0e8');
      ctx.fillRect(px + pw * 0.18, y + 30, pw * 0.64, 16);
      ctx.strokeStyle = T('#1a1a1a');
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(px + pw, y + 50);
      ctx.quadraticCurveTo(px + pw + 12, y + h - 30, px + pw + 4, y + h - 16);
      ctx.stroke();
    }
  },
  // ---------- The Drive-In
  snackCrates(ctx, o, T) {
    const { x, y, w, h } = o;
    // crates of popcorn and fizzy drinks for the snack bar: jump on top
    crate(ctx, x, y + 8, w * 0.5 - 2, h - 8, T, '#d8b070', '#8a6a3a');
    crate(ctx, x + w * 0.5, y + 14, w * 0.5, h - 14, T, '#c8a060', '#7a5a30');
    for (let k = 0; k < 3; k++) {
      const bx = x + 6 + k * ((w * 0.5 - 12) / 3);
      ctx.fillStyle = T('#e83a3a');
      ctx.fillRect(bx, y - 2, 10, 12);
      ctx.fillStyle = T('#ffffff');
      ctx.fillRect(bx + 3, y - 2, 3, 12);
      ctx.fillStyle = T('#fff4c8');
      ctx.beginPath();
      ctx.arc(bx + 5, y - 3, 5, Math.PI, 0);
      ctx.fill();
    }
  },
  speakerPosts(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // the speaker posts you hang on the car window, their cables in loops: hop over
    for (const f of [0.25, 0.75]) {
      const px = x + w * f;
      ctx.fillStyle = T('#5a5e66');
      ctx.fillRect(px - 2, y + 12, 4, h - 12);
      ctx.fillStyle = T('#8a8e96');
      rr(ctx, px - 12, y, 10, 14, 2);
      ctx.fill();
      rr(ctx, px + 2, y, 10, 14, 2);
      ctx.fill();
      ctx.fillStyle = T('#2a2e36');
      for (const sx of [px - 7, px + 7]) {
        ctx.beginPath();
        ctx.arc(sx, y + 7, 3, 0, TAU);
        ctx.fill();
      }
      ctx.strokeStyle = T('#1a1a1a');
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(px - 8, y + 14);
      ctx.quadraticCurveTo(px - 16, y + h * 0.7, px - 2, y + h * 0.6);
      ctx.stroke();
    }
    glow(ctx, x + w / 2, y + 6, 26, P.lamp, 0.12);
  },
  heightBar(ctx, o, T) {
    const { x, y, w, h } = o;
    // the striped height barrier at the entrance: duck under it
    backPost(ctx, x - 4, y, o.ground, 8, T('#3a3a3a'));
    backPost(ctx, x + w + 4, y, o.ground, 8, T('#3a3a3a'));
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 10, y + 4, w + 20, h - 8);
    ctx.clip();
    for (let k = -2; k < (w + 20) / 16 + 2; k++) {
      ctx.fillStyle = T(k % 2 ? '#f4f0e8' : '#e8a020');
      ctx.beginPath();
      ctx.moveTo(x - 10 + k * 16, y + h);
      ctx.lineTo(x - 10 + k * 16 + 16, y + h);
      ctx.lineTo(x - 10 + k * 16 + 16 + h, y);
      ctx.lineTo(x - 10 + k * 16 + h, y);
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = T('#e83a3a');
    ctx.beginPath();
    ctx.arc(x + w / 2, y - 6, 8, 0, TAU);
    ctx.fill();
  },
  classicCar(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a big old car with fins, parked for the film: climb onto the roof
    const c = ['#5ac8b0', '#e86a8a', '#f0d080'][Math.floor(hash(o.seed) * 3)];
    const mid = y + h * 0.42;
    ctx.fillStyle = vg(ctx, y, y + h, T(c), T(mix(c, '#000000', 0.45)));
    ctx.beginPath();
    ctx.moveTo(x, mid + 6);
    ctx.lineTo(x + w * 0.04, mid - 6);
    ctx.lineTo(x + w * 0.24, mid);
    ctx.lineTo(x + w * 0.32, y);
    ctx.lineTo(x + w * 0.7, y);
    ctx.lineTo(x + w * 0.8, mid);
    ctx.lineTo(x + w, mid + 4);
    ctx.lineTo(x + w, y + h - 14);
    ctx.lineTo(x, y + h - 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = alpha('#a8c8f0', 0.55);
    ctx.fillRect(x + w * 0.34, y + 5, w * 0.16, mid - y - 6);
    ctx.fillRect(x + w * 0.53, y + 5, w * 0.16, mid - y - 6);
    ctx.fillStyle = T('#e8e8f0');
    ctx.fillRect(x, y + h - 22, w, 4);
    ctx.fillStyle = T('#0a0a0e');
    for (const f of [0.2, 0.8]) {
      ctx.beginPath();
      ctx.arc(x + w * f, y + h - 12, 12, 0, TAU);
      ctx.fill();
      ctx.fillStyle = T('#c8c8d0');
      ctx.beginPath();
      ctx.arc(x + w * f, y + h - 12, 5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = T('#0a0a0e');
    }
    ctx.fillStyle = '#ff4a3a';
    ctx.fillRect(x + 2, mid + 2, 5, 6);
    glow(ctx, x + 4, mid + 5, 14, '#ff4a3a', 0.3);
    void P;
  },
};

// ---------------------------------------------------------------- rollers

export function roller(ctx, m, r, T, P) {
  if (m.skin === 'hayRoll') {
    // a round bale come loose from the field, rolling down the lane
    ball(ctx, r, T, '#f0d890', '#b89a50');
    ctx.strokeStyle = alpha('#8a6a30', 0.7);
    ctx.lineWidth = 1.2;
    for (let k = 1; k < 4; k++) {
      ctx.beginPath();
      ctx.arc(0, 0, (r * k) / 4, 0, TAU);
      ctx.stroke();
    }
  } else if (m.skin === 'drinkBottle') {
    // a rider's dropped water bottle bouncing along
    ctx.fillStyle = T('#3a8ae0');
    rr(ctx, -r * 0.45, -r, r * 0.9, r * 2, r * 0.3);
    ctx.fill();
    ctx.fillStyle = T('#f4f4f4');
    ctx.fillRect(-r * 0.45, -r * 0.2, r * 0.9, r * 0.4);
    ctx.fillStyle = T('#2a2a2a');
    ctx.fillRect(-r * 0.2, -r * 1.25, r * 0.4, r * 0.3);
  } else if (m.skin === 'sunflowerHead') {
    // a sunflower head, snapped off and bowling down the hill
    ctx.fillStyle = T('#ffc820');
    for (let k = 0; k < 14; k++) {
      const a = (k * TAU) / 14;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7, r * 0.32, r * 0.13, a, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = T('#4a2a10');
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.55, 0, TAU);
    ctx.fill();
    ctx.fillStyle = alpha('#8a5a20', 0.6);
    for (let k = 0; k < 10; k++) ctx.fillRect(Math.cos(k * 2.4) * r * 0.35, Math.sin(k * 2.4) * r * 0.35, 1.6, 1.6);
  } else if (m.skin === 'pineCone') {
    // a huge pine cone rolling down the trail
    ctx.fillStyle = T('#7a5030');
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.8, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#a87048');
    for (let k = 0; k < 12; k++) {
      const a = (k * TAU) / 12;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.45, r * 0.22, r * 0.14, a, 0, TAU);
      ctx.fill();
    }
  } else if (m.skin === 'spareTyre') {
    // a spare tyre escaped from the garage
    ctx.fillStyle = T('#1a1a1e');
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#a8acb4');
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.5, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = alpha('#5a5a60', 0.9);
    ctx.lineWidth = 1.4;
    for (let k = 0; k < 10; k++) {
      const a = (k * TAU) / 10;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.65, Math.sin(a) * r * 0.65);
      ctx.lineTo(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95);
      ctx.stroke();
    }
  } else if (m.skin === 'filmReel') {
    // a film reel off the projector, unspooling as it rolls
    ctx.fillStyle = T('#b8bcc8');
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#2a2a30');
    for (let k = 0; k < 3; k++) {
      const a = (k * TAU) / 3;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, r * 0.26, 0, TAU);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.1, 0, TAU);
    ctx.fill();
  } else return false;
  void P;
  return true;
}

export const DECOR = {};

// ---------------------------------------------------------------- foreground

export function foreground(g, kind, x, H, rng) {
  if (kind === 'countrylane' || kind === 'sunflowers') {
    // a gate post with a sunflower or a foxglove nodding
    g.fillRect(x - 7, H - 160, 14, 160);
    g.beginPath();
    g.arc(x + 26, H - 180 - rng() * 40, 18, 0, TAU);
    g.fill();
    g.fillRect(x + 24, H - 180, 4, 180);
  } else if (kind === 'villagerace') {
    // a crowd barrier and a spectator's flag
    g.fillRect(x - 100, H - 60, 200, 8);
    g.fillRect(x - 4, H - 220, 6, 220);
    g.fillRect(x + 2, H - 220, 46, 30);
  } else if (kind === 'foresttrail') {
    // a pine trunk close by
    g.fillRect(x - 22, 0, 44, H);
  } else if (kind === 'coastroad') {
    // a telegraph pole
    g.fillRect(x - 8, 0, 16, H);
    g.fillRect(x - 40, 60, 80, 8);
  } else if (kind === 'drivein') {
    // a speaker post
    g.fillRect(x - 5, H - 200, 10, 200);
    g.fillRect(x - 24, H - 220, 48, 28);
  } else return false;
  return true;
}

// ---------------------------------------------------------------- finale

/** The front row of the drive-in: the screen lit, a snack bar, cars, and everyone on blankets. */
function drawDriveInFinale(ctx, x, y, T, P, t, open) {
  // the snack bar with its striped awning and a neon sign
  ctx.fillStyle = vg(ctx, y - 110, y, T('#f4ece0'), T('#a89a88'));
  ctx.fillRect(x + 20, y - 100, 200, 100);
  for (let k = 0; k < 10; k++) {
    ctx.fillStyle = T(k % 2 ? '#e83a3a' : '#f4f0e8');
    ctx.fillRect(x + 12 + k * 21.6, y - 118, 21.6, 18);
  }
  ctx.fillStyle = T('#ffd890');
  ctx.fillRect(x + 40, y - 80, 160, 40);
  glow(ctx, x + 120, y - 60, 120, P.lamp, open ? 0.35 : 0.22);
  const on = open || fract(t * 0.7) < 0.8;
  ctx.fillStyle = on ? '#ff6ab0' : alpha('#ff6ab0', 0.3);
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SNACKS', x + 120, y - 140);
  if (on) glow(ctx, x + 120, y - 140, 70, '#ff6ab0', 0.2);
  // popcorn boxes on the counter
  for (let k = 0; k < 4; k++) {
    ctx.fillStyle = T('#e83a3a');
    ctx.fillRect(x + 56 + k * 34, y - 48, 12, 14);
    ctx.fillStyle = T('#fff4c8');
    ctx.beginPath();
    ctx.arc(x + 62 + k * 34, y - 49, 6, Math.PI, 0);
    ctx.fill();
  }
  // bunting of bulbs from the snack bar out to a pole
  for (let k = 0; k < 16; k++) {
    const f = k / 15;
    const lit = open ? fract(t * 1.4 - k / 6) < 0.6 : k % 2 === 0;
    ctx.fillStyle = lit ? '#fff0b0' : alpha('#fff0b0', 0.3);
    ctx.beginPath();
    ctx.arc(x + 220 + f * 260, y - 110 + Math.sin(f * Math.PI) * 24, 2.6, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = T('#2a2a30');
  ctx.fillRect(x + 478, y - 112, 5, 112);
  // everyone on blankets in front of the screen, and fireflies over the field
  ctx.fillStyle = T('#c83a3a');
  ctx.fillRect(x + 250, y - 4, 140, 4);
  ctx.fillStyle = T('#3a6ab0');
  ctx.fillRect(x + 400, y - 4, 120, 4);
  crowd(ctx, x + 262, y - 4, open ? 10 : 5, T, 26);
  for (let k = 0; k < (open ? 14 : 6); k++) {
    const fx = x + 200 + ((k * 73) % 380) + Math.sin(t * 0.9 + k) * 14;
    const fy = y - 60 - ((k * 37) % 120) + Math.cos(t * 1.2 + k) * 10;
    ctx.fillStyle = alpha('#e8ff9a', 0.5 + 0.5 * Math.sin(t * 3 + k * 2));
    ctx.fillRect(fx, fy, 2.4, 2.4);
  }
}

export const FINALES = { drivein: drawDriveInFinale };
