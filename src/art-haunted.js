// Chapter 25 world art: the pumpkin patch, the crooked lane, the old house, the attic, the
// graveyard of lost socks and the lantern party. Same contract as art.js (world coordinates, tone
// function T). Spooky, never scary.

import { hash } from './rng.js';
import { rr, vg, backPost, edgeShade, blades } from './art.js';
import { body, topBand, grit, darkPit, glow, ball, crowd, pavers } from './art-kit.js';
import { mix, alpha, TAU } from './util.js';

const PUMPKIN = '#e8782a';
const SOCKS = ['#e84a4a', '#3a7ae0', '#f0c030', '#4ab05a', '#a85ad0', '#ff8a3a', '#ffffff'];
const sock = (seed) => SOCKS[Math.floor(hash(seed) * SOCKS.length) % SOCKS.length];

// ---------------------------------------------------------------- ground

function plain(ctx, s, sx0, sx1, bottom, P, T, band = 8) {
  const G = P.ground;
  body(ctx, s, sx0, sx1, bottom, T, G, 120);
  grit(ctx, s, sx0, sx1, alpha('#000000', 0.14), 15, 90);
  topBand(ctx, s, sx0, sx1, T, G, band, 0.8);
}

/** Floorboards: seams across, nail heads, a dark gap under the top. */
function boards(ctx, s, sx0, sx1, col) {
  ctx.fillStyle = col;
  for (let x = Math.floor(sx0 / 70) * 70; x < sx1; x += 70) {
    if (x <= sx0) continue;
    ctx.fillRect(x, s.y + 2, 1.4, 60);
    ctx.fillRect(x - 6, s.y + 6, 2, 2);
    ctx.fillRect(x + 4, s.y + 6, 2, 2);
  }
  ctx.fillRect(sx0, s.y + 20, sx1 - sx0, 1.2);
}

export const SEG = {
  pumpkinpatch(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    // dark earth with straw along the top and a curl of vine
    plain(ctx, s, sx0, sx1, bottom, P, T);
    blades(ctx, s, sx0, sx1, T('#c8a050'), 3, 5, 5, 0.4);
    ctx.strokeStyle = T('#4a6a2a');
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let x = Math.floor(sx0 / 140) * 140 + 30; x < sx1 - 60; x += 140) {
      if (x < sx0) continue;
      ctx.moveTo(x, s.y + 4);
      ctx.bezierCurveTo(x + 15, s.y - 6, x + 30, s.y + 10, x + 50, s.y + 2);
    }
    ctx.stroke();
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.45));
  },
  crookedlane(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    plain(ctx, s, sx0, sx1, bottom, P, T, 4);
    pavers(ctx, s, sx0, sx1, T, P.ground.top2, P.ground.top, alpha('#000000', 0.35), 24, 9, 2);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.45));
  },
  oldhouse(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    // old boards and a long red runner down the middle of the hall
    plain(ctx, s, sx0, sx1, bottom, P, T);
    boards(ctx, s, sx0, sx1, alpha('#000000', 0.3));
    ctx.fillStyle = T('#7a2a34');
    ctx.fillRect(sx0, s.y - 1, sx1 - sx0, 4);
    ctx.fillStyle = T('#c8a050');
    ctx.fillRect(sx0, s.y + 3, sx1 - sx0, 1);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
  attic(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    plain(ctx, s, sx0, sx1, bottom, P, T);
    boards(ctx, s, sx0, sx1, alpha('#000000', 0.35));
    // dust along the boards
    ctx.fillStyle = alpha('#d8d0e8', 0.12);
    ctx.fillRect(sx0, s.y, sx1 - sx0, 2);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
  sockyard(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    plain(ctx, s, sx0, sx1, bottom, P, T);
    blades(ctx, s, sx0, sx1, T(P.ground.top2), 3, 6, 4, 0.2);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
  lanternparty(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    plain(ctx, s, sx0, sx1, bottom, P, T);
    blades(ctx, s, sx0, sx1, T(P.ground.top2), 3, 5, 4, 0.2);
    // sweet wrappers dropped in the grass
    for (let x = Math.floor(sx0 / 90) * 90 + 20; x < sx1 - 10; x += 90) {
      if (x < sx0) continue;
      ctx.fillStyle = T(sock(x));
      ctx.fillRect(x + hash(x) * 40, s.y + 1, 5, 2);
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
};

/** Gaps in the hill: a drop into the dark. */
export function pit(ctx, terr, P, T, a, b, bottom) {
  if (!(terr in SEG)) return false;
  darkPit(ctx, T, P, a, b, bottom, 110);
  return true;
}

// ---------------------------------------------------------------- props

/** A pumpkin of ribbed lobes, with an optional carved face lit from inside. */
function pumpkin(ctx, cx, yb, rx, ry, T, lit, t) {
  const col = PUMPKIN;
  for (const [dx, w] of [[-0.5, 0.55], [0.5, 0.55], [0, 0.6]]) {
    ctx.fillStyle = vg(ctx, yb - ry * 2, yb, T(mix(col, '#ffd080', 0.25)), T(mix(col, '#6a2a0a', 0.35)));
    ctx.beginPath();
    ctx.ellipse(cx + dx * rx, yb - ry, rx * w, ry, 0, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = T('#4a6a2a');
  ctx.fillRect(cx - rx * 0.08, yb - ry * 2 - ry * 0.3, rx * 0.16, ry * 0.4);
  if (!lit) return;
  const f = 0.85 + 0.15 * Math.sin((t || 0) * 11 + cx);
  ctx.fillStyle = `rgba(255,${Math.round(200 * f)},80,1)`;
  ctx.beginPath();
  ctx.moveTo(cx - rx * 0.5, yb - ry * 1.05);
  ctx.lineTo(cx - rx * 0.3, yb - ry * 1.4);
  ctx.lineTo(cx - rx * 0.1, yb - ry * 1.05);
  ctx.moveTo(cx + rx * 0.1, yb - ry * 1.05);
  ctx.lineTo(cx + rx * 0.3, yb - ry * 1.4);
  ctx.lineTo(cx + rx * 0.5, yb - ry * 1.05);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - rx * 0.55, yb - ry * 0.75);
  ctx.quadraticCurveTo(cx, yb - ry * 0.2, cx + rx * 0.55, yb - ry * 0.75);
  ctx.quadraticCurveTo(cx, yb - ry * 0.45, cx - rx * 0.55, yb - ry * 0.75);
  ctx.fill();
}

/** A row of sharp points. */
function points(ctx, x, y, w, h, n, T, light, dark, seed) {
  for (let k = 0; k < n; k++) {
    const cx = x + 6 + (k * (w - 12)) / (n - 1);
    const top = y + (k % 2 ? h * 0.2 : 0) + hash(seed + k) * 4;
    ctx.fillStyle = vg(ctx, top, y + h, T(light), T(dark));
    ctx.beginPath();
    ctx.moveTo(cx - 6, y + h);
    ctx.lineTo(cx, top);
    ctx.lineTo(cx + 6, y + h);
    ctx.fill();
  }
}

/** A sock, standing or lying, with a stripe and a heel. */
function drawSock(ctx, x, y, s, col, T, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = T(col);
  ctx.fillRect(-4 * s, -14 * s, 8 * s, 14 * s);
  ctx.beginPath();
  ctx.ellipse(1 * s, 0, 7 * s, 4 * s, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = T(mix(col, '#000000', 0.25));
  ctx.fillRect(-4 * s, -13 * s, 8 * s, 2.5 * s);
  ctx.restore();
}

export const OB = {
  // ---------- The Pumpkin Patch
  jackOLanterns(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a heap of three pumpkins, the top one carved and lit: jump on top
    pumpkin(ctx, x + w * 0.27, y + h, w * 0.27, h * 0.3, T, false);
    pumpkin(ctx, x + w * 0.73, y + h, w * 0.27, h * 0.3, T, false);
    pumpkin(ctx, x + w * 0.5, y + h * 0.48, w * 0.3, h * 0.24, T, true, t);
  },
  thornHedge(ctx, o, T) {
    const { x, y, w, h } = o;
    // a low bramble, all thorns and a few black berries: hop over
    ctx.fillStyle = vg(ctx, y, y + h, T('#3a4a2a'), T('#1a2414'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    for (let k = 0; k <= 10; k++) {
      const px = x + (k * w) / 10;
      ctx.lineTo(px, y + (k % 2 ? h * 0.35 : hash(o.seed + k) * 6));
    }
    ctx.lineTo(x + w, y + h);
    ctx.fill();
    ctx.fillStyle = T('#2a1a3a');
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.arc(x + w * (0.2 + k * 0.2), y + h * 0.55 + hash(o.seed * 3 + k) * 8, 3, 0, TAU);
      ctx.fill();
    }
  },
  scarecrowArm(ctx, o, T) {
    const { x, y, w, h } = o;
    // a scarecrow's long arm pole, his coat sleeve and straw hanging down: duck under
    backPost(ctx, x + w + 10, y - 50, o.ground, 10, T('#6a4a2a'));
    ctx.fillStyle = T('#8a6a3a');
    ctx.fillRect(x - 20, y + 2, w + 40, 8);
    ctx.fillStyle = vg(ctx, y, y + h, T('#5a6a8a'), T('#2a3450'));
    ctx.beginPath();
    ctx.moveTo(x + w * 0.15, y);
    ctx.lineTo(x + w + 18, y);
    ctx.lineTo(x + w + 18, y + h * 0.55);
    ctx.lineTo(x + w * 0.15, y + h * 0.5);
    ctx.fill();
    ctx.fillStyle = T('#a86a4a');
    ctx.fillRect(x + w * 0.45, y + 3, 14, h * 0.48);
    ctx.strokeStyle = T('#e8c060');
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const sx = x + w * 0.15 + k * 5 - 4;
      ctx.moveTo(sx, y + h * 0.5);
      ctx.lineTo(sx - 4 + hash(o.seed + k) * 8, y + h);
    }
    ctx.stroke();
  },
  giantPumpkin(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a prize-winning pumpkin as big as a shed, with a rosette: climb on top
    pumpkin(ctx, x + w / 2, y + h, w / 2, h / 2, T, false, t);
    ctx.fillStyle = T('#3a7ae0');
    ctx.beginPath();
    ctx.arc(x + w * 0.3, y + h * 0.45, 9, 0, TAU);
    ctx.fill();
    ctx.fillRect(x + w * 0.3 - 4, y + h * 0.45, 3, 14);
    ctx.fillRect(x + w * 0.3 + 1, y + h * 0.45, 3, 14);
    ctx.fillStyle = T('#f0c030');
    ctx.beginPath();
    ctx.arc(x + w * 0.3, y + h * 0.45, 4, 0, TAU);
    ctx.fill();
  },
  // ---------- The Crooked Lane
  leaningCrates(ctx, o, T) {
    const { x, y, w, h } = o;
    // two old crates, the top one leaning: jump on top
    for (const [bx, by, bw, bh, r] of [[x, y + h * 0.45, w, h * 0.55, 0], [x + w * 0.12, y + 2, w * 0.7, h * 0.45, -0.05]]) {
      ctx.save();
      ctx.translate(bx + bw / 2, by + bh / 2);
      ctx.rotate(r);
      ctx.fillStyle = vg(ctx, -bh / 2, bh / 2, T('#8a7058'), T('#4a3a2a'));
      ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
      ctx.strokeStyle = T('#3a2a1e');
      ctx.lineWidth = 2;
      ctx.strokeRect(-bw / 2 + 2, -bh / 2 + 2, bw - 4, bh - 4);
      ctx.beginPath();
      ctx.moveTo(-bw / 2 + 2, -bh / 2 + 2);
      ctx.lineTo(bw / 2 - 2, bh / 2 - 2);
      ctx.stroke();
      ctx.restore();
    }
  },
  ironRailings(ctx, o, T) {
    const { x, y, w, h } = o;
    // a short run of old iron railings, spear-topped: hop over
    ctx.fillStyle = T('#2a2a34');
    ctx.fillRect(x, y + h * 0.35, w, 4);
    ctx.fillRect(x, y + h - 6, w, 4);
    const n = Math.max(4, Math.floor(w / 11));
    for (let k = 0; k < n; k++) {
      const px = x + 4 + (k * (w - 8)) / (n - 1);
      ctx.fillRect(px - 1.5, y + 8, 3, h - 8);
      ctx.beginPath();
      ctx.moveTo(px - 4, y + 10);
      ctx.lineTo(px, y);
      ctx.lineTo(px + 4, y + 10);
      ctx.fill();
    }
  },
  crookedSign(ctx, o, T) {
    const { x, y, w, h } = o;
    // a crooked signpost arm, pointing up the hill: duck under
    backPost(ctx, x - 8, y - 40, o.ground, 10, T('#5a4030'));
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(0.04);
    ctx.fillStyle = vg(ctx, -h / 2, h / 2, T('#a88a68'), T('#5a4430'));
    ctx.beginPath();
    ctx.moveTo(-w / 2 - 16, -h / 2);
    ctx.lineTo(w / 2 + 6, -h / 2);
    ctx.lineTo(w / 2 + 26, 0);
    ctx.lineTo(w / 2 + 6, h / 2);
    ctx.lineTo(-w / 2 - 16, h / 2);
    ctx.fill();
    ctx.fillStyle = T('#2a1a10');
    for (let k = 0; k < 9; k++) ctx.fillRect(-w / 2 + k * (w / 9), -3, w / 14, 6);
    ctx.restore();
  },
  crookedCart(ctx, o, T) {
    const { x, y, w, h } = o;
    // an old handcart piled with pumpkins, one wheel bigger than the other: climb on top
    ctx.fillStyle = vg(ctx, y + h * 0.3, y + h * 0.75, T('#8a6a48'), T('#4a3624'));
    ctx.fillRect(x, y + h * 0.3, w, h * 0.45);
    ctx.fillStyle = T('#3a2a1c');
    for (let k = 1; k < 4; k++) ctx.fillRect(x + (k * w) / 4, y + h * 0.3, 2, h * 0.45);
    for (const [f, r] of [[0.22, 0.25], [0.78, 0.2]]) {
      ctx.strokeStyle = T('#2a1e14');
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x + w * f, y + h - h * r, h * r, 0, TAU);
      ctx.stroke();
    }
    for (let k = 0; k < 3; k++) pumpkin(ctx, x + w * (0.2 + k * 0.3), y + h * 0.32, w * 0.12, h * 0.14, T, false);
  },
  // ---------- The Old House
  trunkChest(ctx, o, T) {
    const { x, y, w, h } = o;
    // a big old travelling trunk with brass corners: jump on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#7a4a3a'), T('#3a2218'));
    rr(ctx, x, y, w, h, 6);
    ctx.fill();
    ctx.fillStyle = T('#c8a050');
    for (const [cx, cy] of [[x, y], [x + w - 8, y], [x, y + h - 8], [x + w - 8, y + h - 8]]) ctx.fillRect(cx, cy, 8, 8);
    ctx.fillRect(x, y + h * 0.35, w, 3);
    ctx.fillRect(x + w / 2 - 5, y + h * 0.3, 10, 12);
  },
  candelabra(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a row of tall candles dripping wax, all lit: hop over
    for (let k = 0; k < 4; k++) {
      const cx = x + 8 + (k * (w - 16)) / 3;
      const top = y + 10 + (k % 2 ? 6 : 0);
      ctx.fillStyle = T('#f4eedc');
      ctx.fillRect(cx - 4, top, 8, y + h - top);
      ctx.fillRect(cx - 4, top + 6, 10, 3);
      const f = 1 + 0.25 * Math.sin(t * 15 + k * 2);
      ctx.fillStyle = '#ffd060';
      ctx.beginPath();
      ctx.ellipse(cx, top - 5 * f, 3, 6 * f, 0, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = T('#a88a3a');
    ctx.fillRect(x, y + h - 5, w, 5);
    glow(ctx, x + w / 2, y + 6, w * 0.7, '#ffc870', 0.18);
  },
  cobwebSwag(ctx, o, T) {
    const { x, y, w, h } = o;
    // a great cobweb strung low across the hall, a little spider in it: duck under
    backPost(ctx, x - 12, y - 50, o.ground, 12, T('#3a2a22'));
    backPost(ctx, x + w + 12, y - 50, o.ground, 12, T('#3a2a22'));
    ctx.fillStyle = alpha('#e8e8f8', 0.12);
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 4);
    ctx.quadraticCurveTo(x + w / 2, y + h * 1.8, x + w + 12, y - 4);
    ctx.fill();
    ctx.strokeStyle = alpha('#f0f0ff', 0.7);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let k = 0; k < 4; k++) {
      const d = (k + 1) / 4;
      ctx.moveTo(x - 12, y - 4 + k * 2);
      ctx.quadraticCurveTo(x + w / 2, y + h * d * 1.6, x + w + 12, y - 4 + k * 2);
    }
    for (let k = 0; k <= 6; k++) {
      ctx.moveTo(x + w / 2, y - 6);
      ctx.lineTo(x - 12 + (k * (w + 24)) / 6, y + h * (1 - Math.abs(k - 3) / 4));
    }
    ctx.stroke();
    ctx.fillStyle = T('#1a1a1a');
    ctx.beginPath();
    ctx.arc(x + w * 0.62, y + h * 0.6, 4, 0, TAU);
    ctx.fill();
  },
  oldPiano(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // an old upright piano, its keys going up and down by themselves: climb on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#3a2430'), T('#140a10'));
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = T('#5a3a48');
    ctx.fillRect(x - 4, y, w + 8, 8);
    ctx.fillStyle = T('#f4eedc');
    ctx.fillRect(x + 6, y + h * 0.45, w - 12, h * 0.12);
    ctx.fillStyle = T('#140a10');
    const n = Math.floor((w - 12) / 7);
    for (let k = 0; k < n; k++) {
      const down = Math.sin(t * 6 + k * 1.7) > 0.85 ? 2 : 0;
      ctx.fillRect(x + 6 + k * 7, y + h * 0.45 + down, 1, h * 0.12);
      if (k % 7 !== 2 && k % 7 !== 6) ctx.fillRect(x + 10 + k * 7, y + h * 0.45, 4, h * 0.07);
    }
    ctx.fillStyle = T('#c8a050');
    for (const f of [0.25, 0.75]) {
      ctx.fillRect(x + w * f - 3, y + 14, 6, 14);
      ctx.fillStyle = '#ffd060';
      ctx.beginPath();
      ctx.ellipse(x + w * f, y + 10, 2.5, 5, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = T('#c8a050');
    }
  },
  // ---------- The Attic
  hatBoxes(ctx, o, T) {
    const { x, y, w, h } = o;
    // a stack of round hat boxes with ribbons: jump on top
    const bands = [[x, y + h * 0.5, w, h * 0.5, '#c86a8a'], [x + w * 0.12, y, w * 0.76, h * 0.5, '#5a8ab8']];
    for (const [bx, by, bw, bh, col] of bands) {
      ctx.fillStyle = vg(ctx, by, by + bh, T(mix(col, '#ffffff', 0.15)), T(mix(col, '#000000', 0.3)));
      ctx.fillRect(bx, by + 4, bw, bh - 4);
      ctx.fillStyle = T(mix(col, '#ffffff', 0.3));
      ctx.beginPath();
      ctx.ellipse(bx + bw / 2, by + 4, bw / 2, 4, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = T('#f0e0a0');
      ctx.fillRect(bx, by + bh * 0.55, bw, 3);
    }
  },
  knittingNeedles(ctx, o, T) {
    const { x, y, w, h } = o;
    // a ball of yarn with knitting needles stuck in it, and more standing up: hop over
    points(ctx, x, y, w, h, 6, T, '#d8d8e0', '#6a6a78', o.seed);
    ctx.fillStyle = vg(ctx, y + h * 0.5, y + h, T('#c84a6a'), T('#7a2a3a'));
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h - h * 0.24, h * 0.24, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = alpha('#ffffff', 0.35);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h - h * 0.24, h * 0.22, h * 0.1, 0.6, 0, TAU);
    ctx.stroke();
  },
  rafterBeam(ctx, o, T) {
    const { x, y, w, h } = o;
    // a low roof beam with an old lamp hanging off it: duck under
    backPost(ctx, x + w + 14, y - 60, o.ground, 18, T('#3a2a22'));
    ctx.fillStyle = vg(ctx, y, y + h * 0.7, T('#7a5a42'), T('#3a281c'));
    ctx.fillRect(x - 24, y, w + 48, h * 0.7);
    ctx.fillStyle = alpha('#000000', 0.25);
    ctx.fillRect(x - 24, y + h * 0.3, w + 48, 1.5);
    ctx.strokeStyle = T('#2a2a2a');
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.3, y + h * 0.7);
    ctx.lineTo(x + w * 0.3, y + h * 0.85);
    ctx.stroke();
    ctx.fillStyle = T('#c8a050');
    ctx.fillRect(x + w * 0.3 - 5, y + h * 0.85, 10, h * 0.15);
  },
  oldWardrobe(ctx, o, T) {
    const { x, y, w, h } = o;
    // a tall old wardrobe, one door ajar with a sleeve poking out: climb on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#6a4a38'), T('#2a1c14'));
    ctx.fillRect(x, y + 6, w, h - 6);
    ctx.fillStyle = T('#7a5a44');
    ctx.fillRect(x - 6, y, w + 12, 8);
    ctx.strokeStyle = T('#2a1c14');
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 6, y + 14, w / 2 - 9, h - 26);
    ctx.strokeRect(x + w / 2 + 3, y + 14, w / 2 - 9, h - 26);
    ctx.fillStyle = T('#c8a050');
    ctx.fillRect(x + w / 2 - 6, y + h / 2, 3, 8);
    ctx.fillRect(x + w / 2 + 3, y + h / 2, 3, 8);
    ctx.fillStyle = T('#a85ad0');
    ctx.fillRect(x + w / 2 - 1, y + h * 0.6, 8, 18);
  },
  // ---------- The Graveyard of Lost Socks
  sockStones(ctx, o, T) {
    const { x, y, w, h } = o;
    // a row of little round-topped stones with a sock carved on each: jump on top
    const n = 2;
    const sw = w / n;
    for (let k = 0; k < n; k++) {
      const sx = x + k * sw + 2;
      const sh = h - (k % 2 ? 6 : 0);
      ctx.fillStyle = vg(ctx, y + h - sh, y + h, T('#a8b0b8'), T('#5a626a'));
      ctx.beginPath();
      ctx.moveTo(sx, y + h);
      ctx.lineTo(sx, y + h - sh + sw / 2);
      ctx.arc(sx + sw / 2 - 2, y + h - sh + sw / 2, sw / 2 - 2, Math.PI, 0);
      ctx.lineTo(sx + sw - 4, y + h);
      ctx.fill();
      drawSock(ctx, sx + sw / 2 - 2, y + h - sh * 0.35, 1, '#7a828a', T);
    }
    ctx.fillStyle = alpha('#4a7a3a', 0.8);
    ctx.fillRect(x, y + h - 3, w, 3);
  },
  spikyHolly(ctx, o, T) {
    const { x, y, w, h } = o;
    // a low holly bush, sharp leaves and red berries: hop over
    for (let k = 0; k < 9; k++) {
      const lx = x + 6 + (k * (w - 12)) / 8;
      const ly = y + h * 0.15 + (k % 3) * h * 0.25;
      ctx.fillStyle = T(k % 2 ? '#2a5a3a' : '#1e4a2e');
      ctx.beginPath();
      ctx.moveTo(lx, ly - 10);
      ctx.lineTo(lx + 7, ly - 2);
      ctx.lineTo(lx + 4, ly + 2);
      ctx.lineTo(lx + 8, ly + 8);
      ctx.lineTo(lx, ly + 4);
      ctx.lineTo(lx - 8, ly + 8);
      ctx.lineTo(lx - 4, ly + 2);
      ctx.lineTo(lx - 7, ly - 2);
      ctx.fill();
    }
    ctx.fillStyle = T('#1a3a24');
    ctx.fillRect(x + 4, y + h * 0.6, w - 8, h * 0.4);
    ctx.fillStyle = T('#e83a3a');
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.arc(x + w * (0.15 + k * 0.18), y + h * 0.35 + hash(o.seed + k) * 10, 2.6, 0, TAU);
      ctx.fill();
    }
  },
  weepingBranch(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a willow bough hanging low, its strands swaying: duck under
    backPost(ctx, x + w + 16, y - 60, o.ground, 22, T('#2a2a24'));
    ctx.strokeStyle = T('#3a3a2a');
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x + w + 16, y - 10);
    ctx.quadraticCurveTo(x + w / 2, y - 6, x - 24, y + 4);
    ctx.stroke();
    ctx.strokeStyle = T('#5a7a4a');
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k < 16; k++) {
      const sx = x - 20 + (k * (w + 30)) / 15;
      const sy = y - 6 + (k / 15) * -4;
      const sway = Math.sin(t * 1.5 + k) * 3;
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo(sx + sway, sy + h * 0.6, sx + sway * 1.5, y + h * (0.85 + hash(o.seed + k) * 0.15));
    }
    ctx.stroke();
  },
  sockMonument(ctx, o, T) {
    const { x, y, w, h } = o;
    // a big stone monument to the odd sock, a stone sock on top: climb on top
    ctx.fillStyle = vg(ctx, y + h * 0.25, y + h, T('#b8c0c8'), T('#5a626a'));
    ctx.fillRect(x, y + h * 0.25, w, h * 0.75);
    ctx.fillStyle = T('#c8d0d8');
    ctx.fillRect(x - 5, y + h * 0.25, w + 10, 8);
    ctx.fillRect(x - 5, y + h - 8, w + 10, 8);
    ctx.fillStyle = alpha('#000000', 0.25);
    for (let k = 0; k < 3; k++) ctx.fillRect(x + w * 0.2, y + h * (0.45 + k * 0.12), w * 0.6, 3);
    drawSock(ctx, x + w / 2, y + h * 0.25, 1.7, '#a8b0b8', T);
    ctx.fillStyle = alpha('#4a7a3a', 0.6);
    ctx.fillRect(x, y + h * 0.4, 8, h * 0.5);
  },
  // ---------- The Lantern Party
  candyBuckets(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // two pumpkin buckets full to the brim with sweets: jump on top
    for (const f of [0.27, 0.73]) {
      pumpkin(ctx, x + w * f, y + h, w * 0.25, h * 0.42, T, true, t);
      ctx.strokeStyle = T('#2a2a2a');
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + w * f, y + h * 0.2, w * 0.18, Math.PI, 0);
      ctx.stroke();
      for (let k = 0; k < 4; k++) {
        ctx.fillStyle = T(sock(o.seed + k + f * 10));
        ctx.fillRect(x + w * f - w * 0.15 + k * w * 0.08, y + h * 0.12, 5, 4);
      }
    }
  },
  sparklerRow(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // sparklers stuck in the grass, fizzing: hop over
    for (let k = 0; k < 4; k++) {
      const cx = x + 8 + (k * (w - 16)) / 3;
      const top = y + 8 + (k % 2 ? 6 : 0);
      ctx.strokeStyle = T('#8a8a98');
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, y + h);
      ctx.lineTo(cx, top);
      ctx.stroke();
      ctx.strokeStyle = '#fff4c0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let j = 0; j < 8; j++) {
        const a = j * 0.8 + t * 9 + k;
        const r = 5 + 4 * Math.abs(Math.sin(t * 13 + j + k));
        ctx.moveTo(cx, top);
        ctx.lineTo(cx + Math.cos(a) * r, top + Math.sin(a) * r);
      }
      ctx.stroke();
    }
    glow(ctx, x + w / 2, y + 10, w * 0.6, '#fff0b0', 0.2);
  },
  pumpkinGarland(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a garland of little paper pumpkin lanterns, sagging low: duck under
    backPost(ctx, x - 10, y - 40, o.ground, 6, T('#4a3a4a'));
    backPost(ctx, x + w + 10, y - 40, o.ground, 6, T('#4a3a4a'));
    ctx.strokeStyle = T('#2a2a2a');
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x - 10, y);
    ctx.quadraticCurveTo(x + w / 2, y + h * 0.7, x + w + 10, y);
    ctx.stroke();
    for (let k = 1; k < 7; k++) {
      const f = k / 7;
      const lx = x - 10 + (w + 20) * f;
      const ly = y + 4 * f * (1 - f) * h * 0.35;
      ctx.fillStyle = T(k % 2 ? '#e8782a' : '#a85ad0');
      ctx.beginPath();
      ctx.ellipse(lx, ly + h * 0.45, 9, 10, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = `rgba(255,220,120,${0.6 + 0.3 * Math.sin(t * 5 + k)})`;
      ctx.fillRect(lx - 4, ly + h * 0.42, 3, 3);
      ctx.fillRect(lx + 1, ly + h * 0.42, 3, 3);
    }
  },
  bigCauldron(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a cauldron of pumpkin soup as big as a bath, steaming: climb on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#3a3a44'), T('#101014'));
    ctx.beginPath();
    ctx.moveTo(x, y + 8);
    ctx.quadraticCurveTo(x - 6, y + h * 0.9, x + w * 0.2, y + h - 6);
    ctx.lineTo(x + w * 0.8, y + h - 6);
    ctx.quadraticCurveTo(x + w + 6, y + h * 0.9, x + w, y + 8);
    ctx.fill();
    ctx.fillRect(x + w * 0.15, y + h - 8, 8, 8);
    ctx.fillRect(x + w * 0.85 - 8, y + h - 8, 8, 8);
    ctx.fillStyle = T('#4a4a54');
    rr(ctx, x - 6, y, w + 12, 12, 5);
    ctx.fill();
    ctx.fillStyle = T('#f0902a');
    ctx.fillRect(x + 2, y + 2, w - 4, 4);
    for (let k = 0; k < 4; k++) {
      const f = (t * 0.4 + k / 4) % 1;
      ctx.fillStyle = `rgba(255,240,220,${0.35 * (1 - f)})`;
      ctx.beginPath();
      ctx.arc(x + w * (0.25 + k * 0.17) + Math.sin(t + k) * 4, y - f * 40, 6 + f * 10, 0, TAU);
      ctx.fill();
    }
  },
};

// ---------------------------------------------------------------- rollers

export function roller(ctx, m, r, T, P) {
  if (m.skin === 'rollingPumpkin') {
    ctx.fillStyle = T(PUMPKIN);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = T('#a84a1a');
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (const k of [-0.5, 0, 0.5]) ctx.ellipse(0, 0, r * Math.abs(k) + 1, r, 0, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = T('#4a6a2a');
    ctx.fillRect(-2, -r - 4, 4, 6);
  } else if (m.skin === 'oldWheel') {
    ball(ctx, r, T, '#8a6a48', '#4a3624');
    ctx.strokeStyle = T('#2a1e14');
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r - 2, 0, TAU);
    for (let k = 0; k < 6; k++) {
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos((k * TAU) / 6) * r, Math.sin((k * TAU) / 6) * r);
    }
    ctx.stroke();
  } else if (m.skin === 'crystalBall') {
    ctx.fillStyle = alpha('#c8b8ff', 0.6);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.fillStyle = alpha('#ffffff', 0.35);
    ctx.beginPath();
    ctx.arc(r * 0.2, r * 0.1, r * 0.45, 0, TAU);
    ctx.fill();
    ctx.fillStyle = alpha('#ffffff', 0.8);
    ctx.beginPath();
    ctx.arc(-r * 0.35, -r * 0.4, r * 0.16, 0, TAU);
    ctx.fill();
    glow(ctx, 0, 0, r * 1.7, '#b8a8ff', 0.2);
  } else if (m.skin === 'oldGlobe') {
    ball(ctx, r, T, '#6a9ac8', '#2a4a7a');
    ctx.fillStyle = T('#c8a868');
    ctx.beginPath();
    ctx.ellipse(-r * 0.2, -r * 0.2, r * 0.35, r * 0.25, 0.5, 0, TAU);
    ctx.ellipse(r * 0.35, r * 0.3, r * 0.25, r * 0.3, -0.3, 0, TAU);
    ctx.fill();
  } else if (m.skin === 'sockBall') {
    // a pair of socks balled up together, tumbling
    ball(ctx, r, T, '#ff9a9a', '#c84a4a');
    ctx.fillStyle = T('#ffffff');
    ctx.fillRect(-r, -r * 0.15, r * 2, r * 0.3);
    ctx.fillStyle = T('#3a7ae0');
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.6, r * 0.5, r * 0.22, 0, 0, TAU);
    ctx.fill();
  } else if (m.skin === 'rollingLantern') {
    // a paper lantern blown loose, rolling and glowing
    ctx.fillStyle = T('#e8782a');
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.9, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = T('#a84a1a');
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (const k of [-0.6, -0.2, 0.2, 0.6]) {
      ctx.moveTo(-r * Math.sqrt(1 - k * k), r * k * 0.9);
      ctx.lineTo(r * Math.sqrt(1 - k * k), r * k * 0.9);
    }
    ctx.stroke();
    glow(ctx, 0, 0, r * 2, '#ffb050', 0.3);
  } else return false;
  void P;
  return true;
}

// ---------------------------------------------------------------- decor

export const DECOR = {
  fallenLeaf(ctx, d) {
    ctx.save();
    ctx.translate(d.x, d.y - 1);
    ctx.rotate(hash(d.seed) * 3);
    ctx.fillStyle = ['#e8782a', '#c84a1a', '#f0b030'][d.seed % 3];
    ctx.beginPath();
    ctx.ellipse(0, 0, 5 * d.s, 2.6 * d.s, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  },
  acorns(ctx, d) {
    for (let k = 0; k < 2; k++) {
      ctx.fillStyle = '#a8783a';
      ctx.beginPath();
      ctx.ellipse(d.x - 3 + k * 6, d.y - 3, 2.4, 3, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#6a4a2a';
      ctx.fillRect(d.x - 5.4 + k * 6, d.y - 6.5, 4.8, 2);
    }
  },
  candyCorn(ctx, d) {
    const x = d.x;
    const y = d.y;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(x - 1.5, y - 7);
    ctx.lineTo(x + 1.5, y - 7);
    ctx.lineTo(x, y - 9);
    ctx.fill();
    ctx.fillStyle = '#ff8a2a';
    ctx.fillRect(x - 2.5, y - 7, 5, 3);
    ctx.fillStyle = '#f0c030';
    ctx.fillRect(x - 3.5, y - 4, 7, 3);
  },
  cobwebBit(ctx, d) {
    ctx.strokeStyle = 'rgba(230,230,255,0.35)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let k = 0; k < 4; k++) {
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 8 + k * 5, d.y - 7 * d.s);
    }
    ctx.moveTo(d.x - 6, d.y - 3);
    ctx.quadraticCurveTo(d.x, d.y - 1, d.x + 6, d.y - 3);
    ctx.stroke();
  },
};

// ---------------------------------------------------------------- foreground

export function foreground(g, kind, x, H, rng) {
  if (kind === 'pumpkinpatch' || kind === 'sockyard' || kind === 'lanternparty') {
    // a twisty bare tree trunk, very close
    g.beginPath();
    g.moveTo(x - 24, H);
    g.lineTo(x - 14, H * 0.2);
    g.quadraticCurveTo(x - 30 - rng() * 30, H * 0.05, x - 50, 0);
    g.lineTo(x - 30, 0);
    g.quadraticCurveTo(x, H * 0.05, x + 14, H * 0.2);
    g.lineTo(x + 26, H);
    g.fill();
  } else if (kind === 'crookedlane') {
    // a leaning lamp post
    g.save();
    g.translate(x, H);
    g.rotate(0.07);
    g.fillRect(-8, -H, 16, H);
    g.restore();
  } else if (kind === 'oldhouse' || kind === 'attic') {
    // a heavy curtain hanging close by
    g.fillRect(x - 40, 0, 80, H);
  } else return false;
  return true;
}

// ---------------------------------------------------------------- finale

/** The lantern party on the hilltop: the cauldron, a long table, a friendly ghost and everyone there. */
function drawLanternFinale(ctx, x, y, T, P, t, open) {
  // a string of lanterns over the square
  ctx.strokeStyle = T('#2a2a2a');
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y - 220);
  ctx.quadraticCurveTo(x + 300, y - 150, x + 600, y - 220);
  ctx.stroke();
  for (let k = 1; k < 12; k++) {
    const f = k / 12;
    const lx = x + f * 600;
    const ly = y - 220 + 4 * f * (1 - f) * 35;
    ctx.fillStyle = ['#ff8a3a', '#ffd060', '#a86ad8', '#6ad87a'][k % 4];
    ctx.beginPath();
    ctx.ellipse(lx, ly + 12, 9, 12, 0, 0, TAU);
    ctx.fill();
    if (open) glow(ctx, lx, ly + 12, 34, '#ffc070', 0.25 + 0.1 * Math.sin(t * 3 + k));
  }
  // the cauldron of soup, bubbling
  ctx.fillStyle = T('#1a1a20');
  ctx.beginPath();
  ctx.ellipse(x + 120, y - 34, 60, 36, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillRect(x + 60, y - 40, 120, 8);
  ctx.fillStyle = '#f0902a';
  ctx.beginPath();
  ctx.ellipse(x + 120, y - 38, 56, 7, 0, 0, TAU);
  ctx.fill();
  glow(ctx, x + 120, y - 6, 60, '#ff7a30', 0.4);
  for (let k = 0; k < 5; k++) {
    const f = (t * 0.4 + k / 5) % 1;
    ctx.fillStyle = `rgba(255,240,220,${0.3 * (1 - f)})`;
    ctx.beginPath();
    ctx.arc(x + 90 + k * 15 + Math.sin(t + k) * 6, y - 48 - f * 70, 8 + f * 14, 0, TAU);
    ctx.fill();
  }
  // a long table with pumpkins lit along it
  ctx.fillStyle = T('#6a4a3a');
  ctx.fillRect(x + 230, y - 34, 200, 8);
  ctx.fillRect(x + 236, y - 26, 6, 26);
  ctx.fillRect(x + 418, y - 26, 6, 26);
  for (let k = 0; k < 4; k++) pumpkin(ctx, x + 255 + k * 50, y - 34, 12, 10, T, true, t);
  // a friendly ghost waving everyone in
  const bob = Math.sin(t * 1.6) * 6;
  const gx = x + 500;
  const gy = y - 70 + bob;
  ctx.fillStyle = 'rgba(245,245,255,0.9)';
  ctx.beginPath();
  ctx.moveTo(gx - 26, gy + 34);
  ctx.lineTo(gx - 26, gy - 10);
  ctx.arc(gx, gy - 10, 26, Math.PI, 0);
  ctx.lineTo(gx + 26, gy + 34);
  for (let k = 0; k < 4; k++) {
    const hx = gx + 26 - (k + 0.5) * 13;
    ctx.quadraticCurveTo(hx, gy + 34 + 8 * Math.sin(t * 4 + k), hx - 6.5, gy + 34);
  }
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(gx + 30, gy - 10, 7, 13, -0.8 + Math.sin(t * 5) * (open ? 0.6 : 0.2), 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#1a1a2a';
  for (const dx of [-9, 9]) {
    ctx.beginPath();
    ctx.ellipse(gx + dx, gy - 14, 3.4, 4.6, 0, 0, TAU);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(gx, gy - 2, 4, 0, Math.PI);
  ctx.fill();
  crowd(ctx, x + 560, y - 8, open ? 4 : 2, T, 26);
}

export const FINALES = { lanternparty: drawLanternFinale };
