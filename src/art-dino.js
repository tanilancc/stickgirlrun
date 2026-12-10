// Chapter 22 world art: the fern valley, the herd's plain, the tar pits, the river crossing, the
// nest and the volcano at sunset. Same contract as art.js (world coordinates, tone function T).

import { hash } from './rng.js';
import { rr, vg, backPost, edgeShade } from './art.js';
import { body, topBand, grit, darkPit, waterPit, glow, ball, crowd } from './art-kit.js';
import { mix, alpha, TAU, fract } from './util.js';

// ---------------------------------------------------------------- ground

function plain(ctx, s, sx0, sx1, bottom, P, T, band = 9) {
  const G = P.ground;
  body(ctx, s, sx0, sx1, bottom, T, G, 120);
  grit(ctx, s, sx0, sx1, alpha('#000000', 0.22), 10, 90);
  topBand(ctx, s, sx0, sx1, T, G, band, 1.4);
}

/** Blades of grass along the top edge. */
function blades(ctx, s, sx0, sx1, col, every = 6, hgt = 8) {
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let x = Math.floor(sx0 / every) * every; x < sx1; x += every) {
    if (x < sx0 + 2 || x > sx1 - 2) continue;
    ctx.moveTo(x, s.y + 2);
    ctx.lineTo(x + (hash(x) - 0.5) * 5, s.y - 2 - hash(x * 3) * hgt);
  }
  ctx.stroke();
}

export const SEG = {
  fernvalley(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    plain(ctx, s, sx0, sx1, bottom, P, T);
    blades(ctx, s, sx0, sx1, T(P.ground.top2), 7, 7);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  herdplain(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    plain(ctx, s, sx0, sx1, bottom, P, T);
    blades(ctx, s, sx0, sx1, T(P.ground.top2), 5, 9);
    // big three-toed footprints pressed into the turf
    ctx.fillStyle = T(mix(P.ground.top, '#000000', 0.2));
    for (let x = Math.floor(sx0 / 260) * 260 + 80; x < sx1 - 30; x += 260) {
      if (x < sx0) continue;
      ctx.beginPath();
      ctx.ellipse(x, s.y + 6, 9, 2.6, 0, 0, TAU);
      ctx.fill();
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  tarpits(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    plain(ctx, s, sx0, sx1, bottom, P, T);
    // dark seeps of tar in the mud
    ctx.fillStyle = T('#1a1610');
    for (let x = Math.floor(sx0 / 140) * 140; x < sx1; x += 140) {
      if (x < sx0 + 6 || x > sx1 - 50 || hash(x) < 0.5) continue;
      ctx.beginPath();
      ctx.ellipse(x + 20, s.y + 10, 20, 3, 0, 0, TAU);
      ctx.fill();
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.45));
  },
  rivercrossing(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    plain(ctx, s, sx0, sx1, bottom, P, T, 7);
    // rounded river stones and wet moss on the top
    for (let x = Math.floor(sx0 / 26) * 26; x < sx1; x += 26) {
      if (x < sx0 || x > sx1 - 20) continue;
      ctx.fillStyle = T(mix(P.ground.top, '#ffffff', hash(x) * 0.2));
      ctx.beginPath();
      ctx.ellipse(x + 12, s.y + 4, 11, 4, 0, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = alpha('#4a7a3a', 0.6);
    for (let x = Math.floor(sx0 / 70) * 70; x < sx1; x += 70) {
      if (x < sx0 || x > sx1 - 20 || hash(x * 3) < 0.5) continue;
      ctx.fillRect(x, s.y + 1, 16, 2);
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.42));
  },
  eggnest(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    plain(ctx, s, sx0, sx1, bottom, P, T);
    // bits of eggshell and twigs in the sand
    for (let x = Math.floor(sx0 / 19) * 19; x < sx1; x += 19) {
      if (x < sx0 || x > sx1 - 6 || hash(x) < 0.75) continue;
      ctx.fillStyle = hash(x * 3) < 0.5 ? T('#f0e8d8') : T('#6a4a2a');
      ctx.fillRect(x, s.y + 2 + hash(x * 5) * 6, hash(x * 3) < 0.5 ? 3 : 7, 1.6);
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  volcanosunset(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    plain(ctx, s, sx0, sx1, bottom, P, T);
    // glowing cracks in the black rock
    ctx.strokeStyle = alpha('#ff7a2a', 0.55 + 0.2 * Math.sin(t * 1.5));
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let x = Math.floor(sx0 / 110) * 110; x < sx1 - 30; x += 110) {
      if (x < sx0 || hash(x) < 0.4) continue;
      ctx.moveTo(x, s.y + 14);
      ctx.lineTo(x + 10, s.y + 26);
      ctx.lineTo(x + 4, s.y + 42);
      ctx.moveTo(x + 10, s.y + 26);
      ctx.lineTo(x + 24, s.y + 30);
    }
    ctx.stroke();
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
};

/** Gaps: a tar pool, the river, a lava crack, or just a drop between the banks. */
export function pit(ctx, terr, P, T, a, b, bottom, t) {
  if (!(terr in SEG)) return false;
  if (terr === 'tarpits') {
    waterPit(ctx, T, a, b, bottom, t, 26, '#18140e', '#8a8070');
    return true;
  }
  if (terr === 'rivercrossing') {
    waterPit(ctx, T, a, b, bottom, t, 22, mix(P.water, '#8a7050', 0.35), P.seaGlint);
    return true;
  }
  darkPit(ctx, T, P, a, b, bottom, 110);
  if (terr === 'volcanosunset') {
    const top = Math.max(a.y, b.y);
    glow(ctx, (a.x1 + b.x0) / 2, top + 140, (b.x0 - a.x1) * 0.8, '#ff6a1a', 0.35 + 0.1 * Math.sin(t * 2));
  }
  return true;
}

// ---------------------------------------------------------------- props

/** A rounded boulder: the base of stones, tar lumps and cinder heaps. */
function rock(ctx, x, y, w, h, T, light, dark, seed) {
  ctx.fillStyle = vg(ctx, y, y + h, T(light), T(dark));
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x + w * 0.04, y + h * 0.35);
  ctx.quadraticCurveTo(x + w * 0.1, y + h * (0.04 + hash(seed) * 0.1), x + w * 0.4, y + h * 0.02);
  ctx.quadraticCurveTo(x + w * 0.78, y - h * 0.02, x + w * 0.95, y + h * 0.3);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
}

/** A fan of pointed leaves from one spot, like a cycad or a bush. */
function fronds(ctx, cx, yb, r, n, col, spread = Math.PI * 0.9) {
  ctx.fillStyle = col;
  for (let k = 0; k < n; k++) {
    const a = -Math.PI / 2 - spread / 2 + (k * spread) / (n - 1);
    ctx.beginPath();
    ctx.moveTo(cx - 3, yb);
    ctx.quadraticCurveTo(cx + Math.cos(a - 0.3) * r * 0.6, yb + Math.sin(a - 0.3) * r * 0.6, cx + Math.cos(a) * r, yb + Math.sin(a) * r);
    ctx.quadraticCurveTo(cx + Math.cos(a + 0.3) * r * 0.6, yb + Math.sin(a + 0.3) * r * 0.6, cx + 3, yb);
    ctx.fill();
  }
}

/** A speckled egg standing on end. */
function egg(ctx, x, yb, w, h, T, base, spot, seed) {
  ctx.fillStyle = vg(ctx, yb - h, yb, T(base), T(mix(base, '#000000', 0.25)));
  ctx.beginPath();
  ctx.ellipse(x, yb - h * 0.45, w / 2, h * 0.55, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = T(spot);
  for (let k = 0; k < 5; k++) {
    ctx.beginPath();
    ctx.arc(x + (hash(seed + k) - 0.5) * w * 0.6, yb - h * (0.2 + hash(seed * 3 + k) * 0.6), 1.4 + hash(seed * 7 + k) * 1.6, 0, TAU);
    ctx.fill();
  }
}

/** A bone: a shaft with knobbly ends. */
function bone(ctx, x0, y0, x1, y1, r, col) {
  ctx.strokeStyle = col;
  ctx.lineWidth = r;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.fillStyle = col;
  for (const [bx, by] of [[x0, y0], [x1, y1]]) {
    ctx.beginPath();
    ctx.arc(bx - r * 0.4, by - r * 0.3, r * 0.75, 0, TAU);
    ctx.arc(bx + r * 0.4, by + r * 0.3, r * 0.75, 0, TAU);
    ctx.fill();
  }
}

export const OB = {
  // ---------- The Hidden Valley
  cycadClump(ctx, o, T) {
    const { x, y, w, h } = o;
    // a squat cycad, its stump scaly and its leaves stiff: jump on top
    ctx.fillStyle = vg(ctx, y + h * 0.3, y + h, T('#8a6a40'), T('#4a3420'));
    rr(ctx, x + w * 0.15, y + h * 0.3, w * 0.7, h * 0.7, 8);
    ctx.fill();
    ctx.strokeStyle = alpha('#2a1a0a', 0.5);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let k = 0; k < 4; k++) {
      ctx.moveTo(x + w * 0.15, y + h * (0.4 + k * 0.15));
      ctx.lineTo(x + w * 0.85, y + h * (0.48 + k * 0.15));
    }
    ctx.stroke();
    ctx.fillStyle = T('#4a8a3a');
    ctx.fillRect(x, y, w, h * 0.32);
    for (let k = 0; k < 7; k++) {
      ctx.beginPath();
      ctx.ellipse(x + (k * w) / 6, y + h * 0.18, w * 0.1, h * 0.2, (k - 3) * 0.3, 0, TAU);
      ctx.fill();
    }
  },
  thornBush(ctx, o, T) {
    const { x, y, w, h } = o;
    // a spiky bush with little red berries: hop over
    fronds(ctx, x + w / 2, y + h, h * 1.05, 9, T('#3a6a2a'), Math.PI * 0.95);
    fronds(ctx, x + w / 2, y + h, h * 0.75, 7, T('#5a8a3a'), Math.PI * 0.8);
    ctx.fillStyle = T('#d83a2a');
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      ctx.arc(x + 8 + hash(o.seed + k) * (w - 16), y + h * (0.3 + hash(o.seed * 3 + k) * 0.5), 2.4, 0, TAU);
      ctx.fill();
    }
  },
  hangingVines(ctx, o, T) {
    const { x, y, w, h } = o;
    // a thick branch across the path with vines dangling: duck under
    backPost(ctx, x + w + 10, y, o.ground, 18, T('#4a3420'));
    ctx.fillStyle = vg(ctx, y, y + h * 0.5, T('#7a5a38'), T('#3a2814'));
    rr(ctx, x - 20, y, w + 40, h * 0.45, h * 0.2);
    ctx.fill();
    ctx.strokeStyle = T('#3a7a2a');
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k < 9; k++) {
      const vx = x - 10 + (k * (w + 20)) / 8;
      ctx.moveTo(vx, y + h * 0.4);
      ctx.quadraticCurveTo(vx + 4, y + h * 0.7, vx - 2, y + h * (0.8 + hash(o.seed + k) * 0.2));
    }
    ctx.stroke();
    ctx.fillStyle = T('#5aa03a');
    for (let k = 0; k < 9; k++) {
      ctx.beginPath();
      ctx.ellipse(x - 10 + (k * (w + 20)) / 8, y + h * 0.35, 7, 4, 0.4, 0, TAU);
      ctx.fill();
    }
  },
  mossyLog(ctx, o, T) {
    const { x, y, w, h } = o;
    // a huge fallen tree trunk, moss on top: climb on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#8a6a48'), T('#3a2818'));
    rr(ctx, x, y + 6, w, h - 6, h * 0.35);
    ctx.fill();
    ctx.fillStyle = T('#c8a878');
    ctx.beginPath();
    ctx.ellipse(x + w - h * 0.2, y + h * 0.55, h * 0.18, h * 0.42, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = alpha('#6a4a28', 0.8);
    ctx.lineWidth = 1.4;
    for (let k = 1; k < 4; k++) {
      ctx.beginPath();
      ctx.ellipse(x + w - h * 0.2, y + h * 0.55, h * 0.045 * k, h * 0.1 * k, 0, 0, TAU);
      ctx.stroke();
    }
    ctx.fillStyle = T('#5a9a3a');
    rr(ctx, x + 6, y, w - h * 0.4, 12, 6);
    ctx.fill();
  },
  // ---------- The Long-Neck Herd
  grassTussock(ctx, o, T) {
    const { x, y, w, h } = o;
    // a great tussock of tough grass: bounce on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#a8c060'), T('#5a7a2a'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.quadraticCurveTo(x + 2, y + 4, x + w / 2, y);
    ctx.quadraticCurveTo(x + w - 2, y + 4, x + w, y + h);
    ctx.fill();
    ctx.strokeStyle = T('#c8d880');
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let k = 0; k < 9; k++) {
      const bx = x + 6 + (k * (w - 12)) / 8;
      ctx.moveTo(bx, y + h * 0.5);
      ctx.lineTo(bx + (k - 4) * 1.4, y - 4 - hash(o.seed + k) * 6);
    }
    ctx.stroke();
  },
  bonePile(ctx, o, T) {
    const { x, y, w, h } = o;
    // a heap of old bones, pointy ends up: hop over
    for (let k = 0; k < 5; k++) {
      const bx = x + 6 + (k * (w - 12)) / 4;
      bone(ctx, bx - 6, y + h - 2, bx + 6 * (k % 2 ? 1 : -1), y + (k % 2 ? h * 0.25 : 2), 5, T('#e8dcc4'));
    }
  },
  dinoNeck(ctx, o, T) {
    const { x, y, w, h } = o;
    // a grown-up long-neck bending its neck right down across the path to say hello: duck under
    ctx.strokeStyle = vg(ctx, y - 200, y + h, T('#7a8a6a'), T('#4a5a3a'));
    ctx.lineCap = 'round';
    ctx.lineWidth = h * 0.62;
    ctx.beginPath();
    ctx.moveTo(x + w + 80, y - 260);
    ctx.quadraticCurveTo(x + w + 30, y + h * 0.35, x + w * 0.2, y + h * 0.4);
    ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.fillStyle = T('#6a7a5a');
    ctx.beginPath();
    ctx.ellipse(x + w * 0.08, y + h * 0.45, h * 0.6, h * 0.42, 0.1, 0, TAU);
    ctx.fill();
    // a kind eye and a smile
    ctx.fillStyle = T('#ffffff');
    ctx.beginPath();
    ctx.arc(x + w * 0.08 - h * 0.15, y + h * 0.3, 4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#101010');
    ctx.beginPath();
    ctx.arc(x + w * 0.08 - h * 0.17, y + h * 0.3, 2, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = T('#2a3420');
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(x + w * 0.08 - h * 0.25, y + h * 0.5, 8, 0.2, 1.2);
    ctx.stroke();
    ctx.fillStyle = alpha('#3a4a2a', 0.5);
    for (let k = 0; k < 5; k++) ctx.fillRect(x + w * 0.3 + k * w * 0.14, y + h * 0.2, 6, 4);
  },
  sleepingDino(ctx, o, T) {
    const { x, y, w, h } = o;
    // a big three-horned dinosaur fast asleep, its back like a hill: climb on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#c8986a'), T('#6a4a2a'));
    ctx.beginPath();
    ctx.moveTo(x - 20, y + h);
    ctx.quadraticCurveTo(x + w * 0.05, y, x + w * 0.5, y);
    ctx.quadraticCurveTo(x + w * 0.95, y, x + w, y + h * 0.5);
    ctx.lineTo(x + w, y + h);
    ctx.fill();
    // the frill and head, eyes shut
    ctx.fillStyle = T('#d8a070');
    ctx.beginPath();
    ctx.ellipse(x + w - 4, y + h * 0.45, h * 0.2, h * 0.36, -0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#b8885a');
    ctx.beginPath();
    ctx.ellipse(x + w + h * 0.16, y + h * 0.7, h * 0.26, h * 0.2, 0.1, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#f0e8d0');
    for (const [hx, hy, l] of [[0.1, 0.5, 0.3], [0.22, 0.6, 0.22]]) {
      ctx.beginPath();
      ctx.moveTo(x + w + h * hx, y + h * hy);
      ctx.lineTo(x + w + h * (hx + l), y + h * (hy - 0.2));
      ctx.lineTo(x + w + h * (hx + 0.06), y + h * (hy + 0.06));
      ctx.fill();
    }
    ctx.strokeStyle = T('#3a2414');
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x + w + h * 0.06, y + h * 0.62, 4, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.fillStyle = alpha('#6a4a2a', 0.4);
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      ctx.arc(x + w * (0.15 + k * 0.13), y + h * 0.35 + hash(o.seed + k) * h * 0.3, 5, 0, TAU);
      ctx.fill();
    }
  },
  // ---------- The Tar Pits
  tarBubbles(ctx, o, T, P, t = 0) {
    const { x, y, w, h } = o;
    // a sticky blob of tar heaving up in bubbles: hop over
    ctx.fillStyle = vg(ctx, y, y + h, T('#3a342a'), T('#0e0c08'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    for (let k = 0; k <= 4; k++) {
      const bx = x + (k * w) / 4;
      const r = h * (0.35 + 0.12 * Math.sin(t * 2 + k + o.seed));
      ctx.arc(bx, y + h - r * 0.8, r, Math.PI, 0);
    }
    ctx.lineTo(x + w, y + h);
    ctx.fill();
    ctx.fillStyle = alpha('#ffffff', 0.25);
    for (let k = 0; k < 4; k++) ctx.fillRect(x + 6 + (k * w) / 4, y + h * 0.35, 3, 2);
  },
  oldBones(ctx, o, T) {
    const { x, y, w, h } = o;
    // a giant thigh bone lying in the mud: jump on top
    bone(ctx, x + h * 0.3, y + h * 0.6, x + w - h * 0.3, y + h * 0.55, h * 0.34, T('#e0d4b8'));
    ctx.fillStyle = alpha('#3a2a1a', 0.35);
    ctx.fillRect(x, y + h * 0.8, w, h * 0.2);
  },
  ribArch(ctx, o, T) {
    const { x, y, w, h } = o;
    // the ribcage of something enormous, arching over the path: duck under
    ctx.strokeStyle = T('#e8dcc4');
    ctx.lineWidth = 8;
    ctx.fillStyle = T('#e8dcc4');
    rr(ctx, x - 16, y, w + 32, h * 0.38, h * 0.18);
    ctx.fill();
    for (let k = 0; k < 6; k++) {
      const rx = x - 6 + (k * (w + 12)) / 5;
      ctx.beginPath();
      ctx.moveTo(rx, y + h * 0.3);
      ctx.quadraticCurveTo(rx + 16, y + h * 0.6, rx + 8, y + h);
      ctx.stroke();
    }
    backPost(ctx, x + w + 20, y, o.ground, 10, T('#c8b898'));
  },
  tarBoulder(ctx, o, T) {
    const { x, y, w, h } = o;
    // a big rock streaked with tar: climb on top
    rock(ctx, x, y, w, h, T, '#9a8a68', '#3a3020', o.seed);
    // tar dribbling down from the top in thin streaks
    ctx.fillStyle = T('#14100a');
    for (let k = 0; k < 4; k++) {
      const dx = x + w * (0.2 + k * 0.2);
      const len = h * (0.3 + hash(o.seed + k) * 0.4);
      rr(ctx, dx, y + h * 0.06, 6, len, 3);
      ctx.fill();
    }
  },
  // ---------- The River Crossing
  riverStones(ctx, o, T) {
    const { x, y, w, h } = o;
    // two round stones smoothed by the river: jump on top
    rock(ctx, x, y + h * 0.2, w * 0.6, h * 0.8, T, '#c8c0b0', '#6a6458', o.seed);
    rock(ctx, x + w * 0.4, y, w * 0.6, h, T, '#b8b0a0', '#5a5448', o.seed + 3);
    ctx.fillStyle = alpha('#4a8a3a', 0.6);
    ctx.fillRect(x + w * 0.5, y + 2, w * 0.3, 3);
  },
  reedBed(ctx, o, T) {
    const { x, y, w, h } = o;
    // a stand of tall reeds with brown heads: hop over
    ctx.strokeStyle = T('#6a8a3a');
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const rx = x + 4 + (k * (w - 8)) / 7;
      ctx.moveTo(rx, y + h);
      ctx.lineTo(rx + (k - 4) * 0.8, y + 4 + hash(o.seed + k) * 8);
    }
    ctx.stroke();
    ctx.fillStyle = T('#6a4a2a');
    for (let k = 0; k < 8; k += 2) {
      const rx = x + 4 + (k * (w - 8)) / 7 + (k - 4) * 0.8;
      rr(ctx, rx - 2.5, y + 2 + hash(o.seed + k) * 8, 5, 14, 2.5);
      ctx.fill();
    }
  },
  mossTrunk(ctx, o, T) {
    const { x, y, w, h } = o;
    // a tree fallen across the river, propped on the far bank: duck under
    backPost(ctx, x - 6, y + h / 2, o.ground, 10, T('#4a3420'));
    ctx.fillStyle = vg(ctx, y, y + h, T('#8a6a48'), T('#3a2818'));
    rr(ctx, x - 30, y + 2, w + 60, h - 4, h * 0.45);
    ctx.fill();
    ctx.fillStyle = T('#5a9a3a');
    rr(ctx, x - 20, y, w + 30, 7, 3.5);
    ctx.fill();
    ctx.strokeStyle = T('#3a7a2a');
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const vx = x + (k * w) / 4;
      ctx.moveTo(vx, y + h - 4);
      ctx.lineTo(vx + 2, y + h + 8 + hash(o.seed + k) * 10);
    }
    ctx.stroke();
  },
  bigTurtle(ctx, o, T) {
    const { x, y, w, h } = o;
    // an ancient turtle the size of a car, dozing: climb onto its shell
    ctx.fillStyle = T('#7a8a5a');
    for (const f of [0.15, 0.8]) {
      rr(ctx, x + w * f - 10, y + h * 0.7, 20, h * 0.3, 8);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.ellipse(x + w + 12, y + h * 0.65, 22, 14, 0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#101010');
    ctx.beginPath();
    ctx.arc(x + w + 22, y + h * 0.6, 2.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = vg(ctx, y, y + h * 0.8, T('#8a7a48'), T('#3a3018'));
    ctx.beginPath();
    ctx.moveTo(x - 4, y + h * 0.8);
    ctx.quadraticCurveTo(x + w * 0.05, y, x + w / 2, y);
    ctx.quadraticCurveTo(x + w * 0.95, y, x + w + 4, y + h * 0.8);
    ctx.fill();
    ctx.strokeStyle = alpha('#2a2010', 0.6);
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k < 3; k++) {
      const cx = x + w * (0.25 + k * 0.25);
      ctx.moveTo(cx - 14, y + h * 0.3);
      ctx.lineTo(cx, y + h * 0.18);
      ctx.lineTo(cx + 14, y + h * 0.3);
      ctx.lineTo(cx + 10, y + h * 0.6);
      ctx.lineTo(cx - 10, y + h * 0.6);
      ctx.closePath();
    }
    ctx.stroke();
  },
  // ---------- The Nest
  eggClutch(ctx, o, T) {
    const { x, y, w, h } = o;
    // three big speckled eggs side by side: jump on top, gently
    for (let k = 0; k < 3; k++) egg(ctx, x + w * (0.18 + k * 0.32), y + h, w * 0.32, h, T, ['#f0e8d0', '#d8e8d0', '#f0dcc8'][k], '#8a6a4a', o.seed + k);
  },
  twigPile(ctx, o, T) {
    const { x, y, w, h } = o;
    // a prickly heap of twigs for the nest: hop over
    ctx.strokeStyle = T('#6a4a2a');
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let k = 0; k < 14; k++) {
      const a = -0.4 - hash(o.seed + k) * 2.4;
      const cx = x + w * (0.2 + hash(o.seed * 3 + k) * 0.6);
      const cy = y + h * (0.6 + hash(o.seed * 5 + k) * 0.4);
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * h * 0.7, cy + Math.sin(a) * h * 0.9);
    }
    ctx.stroke();
  },
  nestBranch(ctx, o, T) {
    const { x, y, w, h } = o;
    // a low branch with a little nest in it, a baby peering out: duck under
    backPost(ctx, x + w + 12, y, o.ground, 16, T('#5a3e24'));
    ctx.fillStyle = vg(ctx, y, y + h, T('#8a6a48'), T('#4a3420'));
    rr(ctx, x - 20, y + h * 0.45, w + 40, h * 0.4, h * 0.2);
    ctx.fill();
    ctx.fillStyle = T('#7a5a34');
    ctx.beginPath();
    ctx.ellipse(x + w * 0.4, y + h * 0.42, 22, 10, 0, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = T('#9ab870');
    ctx.beginPath();
    ctx.arc(x + w * 0.4, y + h * 0.3, 8, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#101010');
    ctx.fillRect(x + w * 0.4 + 2, y + h * 0.26, 2, 2);
    ctx.fillStyle = T('#5a9a3a');
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.ellipse(x - 10 + (k * (w + 20)) / 4, y + h * 0.5, 9, 4, 0.5, 0, TAU);
      ctx.fill();
    }
  },
  nestMound(ctx, o, T) {
    const { x, y, w, h } = o;
    // a great mound of a nest with eggs on top: climb on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#9a7448'), T('#4a3420'));
    ctx.beginPath();
    ctx.moveTo(x - 6, y + h);
    ctx.quadraticCurveTo(x, y + 8, x + w / 2, y + 6);
    ctx.quadraticCurveTo(x + w, y + 8, x + w + 6, y + h);
    ctx.fill();
    ctx.strokeStyle = alpha('#3a2414', 0.6);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let k = 0; k < 16; k++) {
      const sx = x + hash(o.seed + k) * w;
      const sy = y + 14 + hash(o.seed * 3 + k) * (h - 20);
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 14, sy + (hash(k) - 0.5) * 8);
    }
    ctx.stroke();
    for (let k = 0; k < 3; k++) egg(ctx, x + w * (0.3 + k * 0.2), y + 10, 12, 16, T, '#f0e8d0', '#8a6a4a', o.seed + k);
  },
  // ---------- The Volcano at Sunset
  cinderHeap(ctx, o, T) {
    const { x, y, w, h } = o;
    // a heap of black cinders, still warm: jump on top
    rock(ctx, x, y, w, h, T, '#5a4a4a', '#1a1010', o.seed);
    ctx.fillStyle = alpha('#ff7a2a', 0.6);
    for (let k = 0; k < 5; k++) ctx.fillRect(x + 6 + hash(o.seed + k) * (w - 12), y + h * (0.4 + hash(o.seed * 3 + k) * 0.5), 2, 2);
  },
  fumarole(ctx, o, T, P, t = 0) {
    const { x, y, w, h } = o;
    // a hissing yellow vent puffing steam: hop over
    ctx.fillStyle = vg(ctx, y + h * 0.4, y + h, T('#c8b040'), T('#5a4a18'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + w * 0.35, y + h * 0.4);
    ctx.lineTo(x + w * 0.65, y + h * 0.4);
    ctx.lineTo(x + w, y + h);
    ctx.fill();
    for (let k = 0; k < 4; k++) {
      const f = fract(t * 0.9 + k / 4);
      ctx.fillStyle = alpha('#f0e8e0', 0.5 * (1 - f));
      ctx.beginPath();
      ctx.arc(x + w / 2 + Math.sin(t * 2 + k) * 4, y + h * 0.4 - f * h * 0.6, 5 + f * 8, 0, TAU);
      ctx.fill();
    }
    glow(ctx, x + w / 2, y + h * 0.45, 20, '#ff9a3a', 0.25);
  },
  obsidianArch(ctx, o, T) {
    const { x, y, w, h } = o;
    // a shiny black overhang of cooled lava: duck under
    backPost(ctx, x + w + 10, y, o.ground, 22, T('#1a1014'));
    ctx.fillStyle = vg(ctx, y, y + h, T('#4a3a4a'), T('#140c10'));
    ctx.beginPath();
    ctx.moveTo(x - 14, y + h * 0.4);
    ctx.lineTo(x + w * 0.2, y);
    ctx.lineTo(x + w + 24, y + 2);
    ctx.lineTo(x + w + 24, y + h * 0.9);
    ctx.lineTo(x + w * 0.5, y + h);
    ctx.lineTo(x - 6, y + h * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = alpha('#ffffff', 0.25);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.2, y + 4);
    ctx.lineTo(x + w * 0.6, y + h * 0.5);
    ctx.stroke();
  },
  ashCone(ctx, o, T) {
    const { x, y, w, h } = o;
    // a little cone of ash and rock, a glowing crack down one side: climb on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#6a5458'), T('#241418'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + w * 0.25, y + 4);
    ctx.quadraticCurveTo(x + w / 2, y - 2, x + w * 0.75, y + 4);
    ctx.lineTo(x + w, y + h);
    ctx.fill();
    ctx.strokeStyle = '#ff7a2a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.6, y + 8);
    ctx.lineTo(x + w * 0.66, y + h * 0.4);
    ctx.lineTo(x + w * 0.62, y + h * 0.7);
    ctx.lineTo(x + w * 0.72, y + h);
    ctx.stroke();
    glow(ctx, x + w * 0.65, y + h * 0.5, 30, '#ff7a2a', 0.25);
  },
};

// ---------------------------------------------------------------- rollers

export function roller(ctx, m, r, T, P) {
  if (m.skin === 'bigPinecone') {
    ball(ctx, r, T, '#a87a48', '#4a2e18');
    ctx.strokeStyle = alpha('#2a1a0a', 0.7);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let k = 0; k < 4; k++) {
      ctx.moveTo(-r, (k - 1.5) * r * 0.45);
      ctx.lineTo(r, (k - 1.5) * r * 0.45 + r * 0.3);
      ctx.moveTo(-r, (k - 1.5) * r * 0.45 + r * 0.3);
      ctx.lineTo(r, (k - 1.5) * r * 0.45);
    }
    ctx.stroke();
  } else if (m.skin === 'seedPod') {
    // a round spiky seed pod off a cycad
    ball(ctx, r, T, '#e8a040', '#8a4a18');
    ctx.fillStyle = T('#5a2a0a');
    for (let k = 0; k < 10; k++) {
      const a = (k * TAU) / 10;
      ctx.fillRect(Math.cos(a) * r * 0.7 - 1.5, Math.sin(a) * r * 0.7 - 1.5, 3, 3);
    }
  } else if (m.skin === 'tarBall') {
    ball(ctx, r, T, '#4a4234', '#0a0806');
    ctx.fillStyle = alpha('#ffffff', 0.35);
    ctx.fillRect(-r * 0.4, -r * 0.5, r * 0.3, r * 0.15);
  } else if (m.skin === 'riverPebble') {
    ball(ctx, r, T, '#d8d0c0', '#6a6458');
    ctx.strokeStyle = alpha('#ffffff', 0.5);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-r * 0.8, 0);
    ctx.lineTo(r * 0.8, r * 0.2);
    ctx.stroke();
  } else if (m.skin === 'rollingEgg') {
    // an egg rolling out of the nest, wobbling
    ball(ctx, r, T, '#f8f0e0', '#c8b898');
    ctx.fillStyle = T('#8a6a4a');
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      ctx.arc(Math.cos(k * 1.9) * r * 0.55, Math.sin(k * 1.9) * r * 0.55, 1.8, 0, TAU);
      ctx.fill();
    }
  } else if (m.skin === 'emberRock') {
    // a lump of rock still glowing in its cracks
    ball(ctx, r, T, '#5a4440', '#1a0c0a');
    ctx.strokeStyle = '#ff7a2a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-r * 0.6, -r * 0.2);
    ctx.lineTo(0, r * 0.1);
    ctx.lineTo(r * 0.5, -r * 0.4);
    ctx.moveTo(0, r * 0.1);
    ctx.lineTo(r * 0.1, r * 0.7);
    ctx.stroke();
    glow(ctx, 0, 0, r * 1.5, '#ff6a1a', 0.2);
  } else return false;
  void P;
  return true;
}

// ---------------------------------------------------------------- decor

export const DECOR = {
  fernSprig(ctx, d, T, P) {
    ctx.fillStyle = T(mix(P.near, '#6aaa4a', 0.5));
    for (let k = 0; k < 3; k++) {
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(-0.6 + k * 0.6);
      ctx.beginPath();
      ctx.ellipse(0, -9 * d.s, 3, 9 * d.s, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  },
  dinoPrint(ctx, d, T, P) {
    // a three-toed footprint
    ctx.fillStyle = T(mix(P.ground.top, '#000000', 0.25));
    ctx.beginPath();
    ctx.ellipse(d.x, d.y + 2, 4, 1.6, 0, 0, TAU);
    ctx.fill();
    for (const dx of [-6, 0, 6]) {
      ctx.beginPath();
      ctx.ellipse(d.x + dx * 1.2, d.y + 1, 1.2, 1, 0, 0, TAU);
      ctx.fill();
    }
  },
  smallBones(ctx, d, T) {
    bone(ctx, d.x - 6 * d.s, d.y - 1, d.x + 6 * d.s, d.y - 2, 2, T('#e8dcc4'));
  },
};

// ---------------------------------------------------------------- foreground

export function foreground(g, kind, x, H, rng) {
  if (kind === 'fernvalley' || kind === 'rivercrossing' || kind === 'eggnest') {
    // a big fern frond right up close
    for (let k = 0; k < 5; k++) {
      g.save();
      g.translate(x, H);
      g.rotate(-1.2 + k * 0.4 + (rng() - 0.5) * 0.2);
      g.beginPath();
      g.ellipse(0, -90, 16, 90, 0, 0, TAU);
      g.fill();
      g.restore();
    }
  } else if (kind === 'herdplain') {
    // the leg of a grown-up long-neck walking past
    g.fillRect(x - 30, 0, 60, H);
    g.beginPath();
    g.ellipse(x, H - 6, 40, 16, 0, 0, TAU);
    g.fill();
  } else if (kind === 'tarpits') {
    // a dead tree trunk
    g.fillRect(x - 14, 0, 28, H);
    g.fillRect(x, H * 0.3, 70, 10);
  } else if (kind === 'volcanosunset') {
    // a black rock spire
    g.beginPath();
    g.moveTo(x - 60, H);
    g.lineTo(x - 10, H * 0.2);
    g.lineTo(x + 20, H * 0.35);
    g.lineTo(x + 50, H);
    g.fill();
  } else return false;
  return true;
}

// ---------------------------------------------------------------- finale

/** The herd's hill at sunset: a campfire, everyone sitting round it, the grown-ups' necks above. */
function drawHerdFinale(ctx, x, y, T, P, t, open) {
  // two grown-up long-necks standing guard, necks curved down over the camp
  for (const [bx, s, flip] of [[x + 40, 1.3, 1], [x + 520, 1.1, -1]]) {
    ctx.save();
    ctx.translate(bx, y);
    ctx.scale(flip * s, s);
    ctx.fillStyle = T('#5a6a4a');
    ctx.beginPath();
    ctx.ellipse(0, -70, 70, 38, 0, 0, TAU);
    ctx.fill();
    for (const lx of [-44, -22, 26, 46]) ctx.fillRect(lx - 8, -70, 16, 70);
    ctx.beginPath();
    ctx.moveTo(-60, -90);
    ctx.quadraticCurveTo(-140, -70, -190, -30);
    ctx.quadraticCurveTo(-130, -50, -60, -50);
    ctx.fill();
    const sw = Math.sin(t * 0.6 + bx) * 0.15;
    ctx.strokeStyle = T('#5a6a4a');
    ctx.lineCap = 'round';
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(50, -90);
    ctx.quadraticCurveTo(110, -260, 170 + sw * 40, -200);
    ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.ellipse(180 + sw * 40, -190, 20, 11, 0.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#ffffff');
    ctx.beginPath();
    ctx.arc(184 + sw * 40, -196, 3, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  // the campfire in the middle, and everyone round it
  const fx = x + 300;
  ctx.fillStyle = T('#4a3020');
  ctx.fillRect(fx - 20, y - 6, 40, 6);
  for (let k = 0; k < 3; k++) {
    const f = 0.8 + 0.2 * Math.sin(t * 8 + k * 2);
    ctx.fillStyle = ['#ff5a1a', '#ff9a2a', '#ffe06a'][k];
    ctx.beginPath();
    ctx.moveTo(fx - 14 + k * 5, y - 6);
    ctx.quadraticCurveTo(fx, y - (40 - k * 10) * f, fx + 14 - k * 5, y - 6);
    ctx.fill();
  }
  glow(ctx, fx, y - 20, open ? 160 : 100, '#ff9a3a', 0.35);
  crowd(ctx, fx - 120, y - 8, open ? 4 : 2, T, 26);
  crowd(ctx, fx + 44, y - 8, open ? 3 : 1, T, 26);
  // a new baby just hatched, sitting in its shell
  ctx.fillStyle = T('#f0e8d0');
  ctx.beginPath();
  ctx.ellipse(x + 420, y - 8, 12, 9, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = T('#9ab870');
  ctx.beginPath();
  ctx.arc(x + 420, y - 14 - Math.abs(Math.sin(t * 2)) * 2, 7, 0, TAU);
  ctx.fill();
  // sparks going up into the dusk
  for (let k = 0; k < (open ? 14 : 6); k++) {
    const f = fract(t * 0.3 + k / 14);
    ctx.fillStyle = alpha('#ffb060', 1 - f);
    ctx.fillRect(fx + Math.sin(t + k * 3) * 20 * f, y - 30 - f * 160, 2, 2);
  }
}

export const FINALES = { volcanosunset: drawHerdFinale };
