// Chapter 24 world art: the bookshelf, the train set, block city, the dollhouse, under the bed and
// the night-light party. Same contract as art.js (world coordinates, tone function T).

import { hash } from './rng.js';
import { rr, vg, backPost, edgeShade } from './art.js';
import { body, topBand, grit, darkPit, glow, ball, crowd } from './art-kit.js';
import { mix, alpha, TAU } from './util.js';

const PRIMARY = ['#e84a4a', '#3a7ae0', '#f0c030', '#4ab05a', '#a85ad0', '#ff8a3a'];
const toy = (seed) => PRIMARY[Math.floor(hash(seed) * PRIMARY.length) % PRIMARY.length];

// ---------------------------------------------------------------- ground

function plain(ctx, s, sx0, sx1, bottom, P, T, band = 8) {
  const G = P.ground;
  body(ctx, s, sx0, sx1, bottom, T, G, 120);
  grit(ctx, s, sx0, sx1, alpha('#000000', 0.12), 15, 90);
  topBand(ctx, s, sx0, sx1, T, G, band, 0.6);
}

/** Wood grain running along a plank. */
function grain(ctx, s, sx0, sx1, col) {
  ctx.strokeStyle = col;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let k = 0; k < 4; k++) {
    const y = s.y + 14 + k * 16;
    ctx.moveTo(sx0, y);
    for (let x = Math.floor(sx0 / 40) * 40; x < sx1; x += 40) if (x > sx0) ctx.lineTo(x, y + Math.sin(x * 0.03 + k) * 2);
    ctx.lineTo(sx1, y);
  }
  ctx.stroke();
}

export const SEG = {
  toyshelf(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    plain(ctx, s, sx0, sx1, bottom, P, T);
    grain(ctx, s, sx0, sx1, alpha('#3a2010', 0.25));
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  trainset(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    // the wooden track: two grooves along the top of a red rug
    plain(ctx, s, sx0, sx1, bottom, P, T);
    ctx.fillStyle = T('#d8a060');
    ctx.fillRect(sx0, s.y, sx1 - sx0, 12);
    ctx.fillStyle = T('#8a5a30');
    ctx.fillRect(sx0, s.y + 3, sx1 - sx0, 2);
    ctx.fillRect(sx0, s.y + 8, sx1 - sx0, 2);
    ctx.fillStyle = alpha('#ffffff', 0.18);
    for (let x = Math.floor(sx0 / 30) * 30; x < sx1; x += 30) {
      if (x < sx0 || x > sx1 - 14) continue;
      ctx.fillRect(x, s.y + 18 + hash(x) * 50, 14, 2);
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  blockcity(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    // a green baseplate with rows of round studs
    plain(ctx, s, sx0, sx1, bottom, P, T, 6);
    ctx.fillStyle = T(P.ground.top2);
    for (let x = Math.floor(sx0 / 16) * 16 + 4; x < sx1 - 8; x += 16) {
      if (x < sx0) continue;
      ctx.fillRect(x, s.y - 3, 9, 4);
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  dollhouse(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    plain(ctx, s, sx0, sx1, bottom, P, T);
    // little floorboards, and a doll-size rug here and there
    ctx.fillStyle = alpha('#000000', 0.2);
    for (let x = Math.floor(sx0 / 50) * 50; x < sx1; x += 50) if (x > sx0) ctx.fillRect(x, s.y + 2, 1.4, 12);
    for (let x = Math.floor(sx0 / 300) * 300 + 60; x < sx1 - 90; x += 300) {
      if (x < sx0) continue;
      ctx.fillStyle = T(toy(x));
      ctx.fillRect(x, s.y - 1, 80, 3);
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  underbed(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    // dusty carpet: tufts along the top, fluff here and there
    plain(ctx, s, sx0, sx1, bottom, P, T);
    ctx.strokeStyle = T(P.ground.top2);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let x = Math.floor(sx0 / 4) * 4; x < sx1; x += 4) {
      if (x < sx0 + 1 || x > sx1 - 1) continue;
      ctx.moveTo(x, s.y + 2);
      ctx.lineTo(x + (hash(x) - 0.5) * 2, s.y - 2 - hash(x * 3) * 3);
    }
    ctx.stroke();
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
  nightlight(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    plain(ctx, s, sx0, sx1, bottom, P, T);
    grain(ctx, s, sx0, sx1, alpha('#000000', 0.25));
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
};

/** Gaps between shelves and toys: a long drop into the dark. */
export function pit(ctx, terr, P, T, a, b, bottom) {
  if (!(terr in SEG)) return false;
  darkPit(ctx, T, P, a, b, bottom, 110);
  return true;
}

// ---------------------------------------------------------------- props

/** A toy building block with a raised square on its face. */
function block(ctx, x, y, s, T, col) {
  ctx.fillStyle = vg(ctx, y, y + s, T(mix(col, '#ffffff', 0.2)), T(mix(col, '#000000', 0.15)));
  ctx.fillRect(x, y, s, s);
  ctx.strokeStyle = alpha('#ffffff', 0.6);
  ctx.lineWidth = 2;
  ctx.strokeRect(x + s * 0.22, y + s * 0.22, s * 0.56, s * 0.56);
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

export const OB = {
  // ---------- The Bookshelf
  toyBlocks(ctx, o, T) {
    const { x, y, w, h } = o;
    // three blocks in a row with two more on top: jump on top
    const s = Math.min(w / 3, h / 2);
    const x0 = x + (w - 3 * s) / 2;
    for (let k = 0; k < 3; k++) block(ctx, x0 + k * s, y + h - s, s, T, toy(o.seed + k));
    for (let k = 0; k < 2; k++) block(ctx, x0 + s * 0.5 + k * s, y + h - 2 * s, s, T, toy(o.seed + 5 + k));
  },
  pencilPoints(ctx, o, T) {
    const { x, y, w, h } = o;
    // sharpened pencils standing in a row: hop over
    for (let k = 0; k < 4; k++) {
      const px = x + 4 + (k * (w - 16)) / 3;
      const top = y + (k % 2 ? 8 : 0);
      ctx.fillStyle = T(toy(o.seed + k));
      ctx.fillRect(px, top + 14, 9, y + h - top - 14);
      ctx.fillStyle = T('#f0c890');
      ctx.beginPath();
      ctx.moveTo(px, top + 14);
      ctx.lineTo(px + 4.5, top);
      ctx.lineTo(px + 9, top + 14);
      ctx.fill();
      ctx.fillStyle = T('#2a2a2a');
      ctx.beginPath();
      ctx.moveTo(px + 3, top + 4);
      ctx.lineTo(px + 4.5, top);
      ctx.lineTo(px + 6, top + 4);
      ctx.fill();
    }
  },
  bookLean(ctx, o, T) {
    const { x, y, w, h } = o;
    // a big book fallen across against the next one: duck under
    backPost(ctx, x + w + 14, y - 40, o.ground, 26, T(toy(o.seed + 3)));
    ctx.fillStyle = vg(ctx, y, y + h, T(toy(o.seed)), T(mix(toy(o.seed), '#000000', 0.3)));
    ctx.fillRect(x - 16, y, w + 30, h);
    ctx.fillStyle = T('#fff8ec');
    ctx.fillRect(x - 16, y + h - 6, w + 30, 4);
    ctx.fillStyle = alpha('#ffffff', 0.5);
    ctx.fillRect(x + w * 0.3, y + h * 0.3, w * 0.4, 3);
  },
  bookStack(ctx, o, T) {
    const { x, y, w, h } = o;
    // a pile of fat books lying flat: climb on top
    const n = 4;
    for (let k = 0; k < n; k++) {
      const by = y + (k * h) / n;
      const off = (hash(o.seed + k) - 0.5) * 12;
      ctx.fillStyle = T(toy(o.seed + k));
      ctx.fillRect(x + off, by, w, h / n - 1);
      ctx.fillStyle = T('#fff8ec');
      ctx.fillRect(x + off + w - 8, by + 3, 6, h / n - 7);
      ctx.fillStyle = alpha('#ffffff', 0.4);
      ctx.fillRect(x + off + 10, by + h / n / 2 - 1, w * 0.4, 2);
    }
  },
  // ---------- The Train Set
  woodenWagon(ctx, o, T) {
    const { x, y, w, h } = o;
    // a wooden goods wagon off the train: jump on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#4ab05a'), T('#2a6a34'));
    ctx.fillRect(x, y, w, h - 10);
    ctx.fillStyle = T('#d8a060');
    ctx.fillRect(x, y, w, 5);
    ctx.fillStyle = T('#2a2a2a');
    for (const f of [0.22, 0.78]) {
      ctx.beginPath();
      ctx.arc(x + w * f, y + h - 8, 8, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = T('#c8c8c8');
    for (const f of [0.22, 0.78]) {
      ctx.beginPath();
      ctx.arc(x + w * f, y + h - 8, 3, 0, TAU);
      ctx.fill();
    }
  },
  jacks(ctx, o, T) {
    const { x, y, w, h } = o;
    // metal jacks scattered on the rug, all points: hop over
    ctx.strokeStyle = T('#c8ccd4');
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      const cx = x + w * (0.2 + k * 0.3);
      const cy = y + h - h * 0.4;
      const r = h * 0.42;
      ctx.beginPath();
      for (let j = 0; j < 3; j++) {
        const a = j * (Math.PI / 3) + hash(o.seed + k) + Math.PI / 2;
        ctx.moveTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r);
        ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      }
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
  },
  toyBridge(ctx, o, T) {
    const { x, y, w, h } = o;
    // an arched wooden bridge for the track to go over: duck under
    backPost(ctx, x - 6, y + h / 2, o.ground, 14, T('#b8803e'));
    backPost(ctx, x + w + 6, y + h / 2, o.ground, 14, T('#b8803e'));
    ctx.fillStyle = vg(ctx, y, y + h, T('#e8b070'), T('#a8703a'));
    ctx.fillRect(x - 18, y, w + 36, h);
    ctx.fillStyle = T('#8a5a30');
    ctx.fillRect(x - 18, y + 3, w + 36, 2);
    ctx.fillRect(x - 18, y + 9, w + 36, 2);
  },
  toyEngine(ctx, o, T) {
    const { x, y, w, h } = o;
    // a big wind-up engine, parked: climb on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#e84a4a'), T('#8a1a1a'));
    ctx.fillRect(x, y + h * 0.3, w, h * 0.55);
    ctx.fillRect(x, y, w * 0.35, h * 0.32);
    ctx.fillStyle = T('#2a2a2a');
    ctx.fillRect(x + w * 0.72, y + 4, w * 0.12, h * 0.28);
    ctx.fillStyle = T('#f0c030');
    ctx.fillRect(x + 6, y + 6, w * 0.35 - 12, h * 0.18);
    for (const f of [0.2, 0.5, 0.8]) {
      ctx.fillStyle = T('#2a2a2a');
      ctx.beginPath();
      ctx.arc(x + w * f, y + h - h * 0.14, h * 0.14, 0, TAU);
      ctx.fill();
      ctx.fillStyle = T('#f0c030');
      ctx.beginPath();
      ctx.arc(x + w * f, y + h - h * 0.14, h * 0.05, 0, TAU);
      ctx.fill();
    }
    // the wind-up key on the side
    ctx.fillStyle = T('#c8a040');
    ctx.fillRect(x + w * 0.55, y + h * 0.12, 4, h * 0.2);
    ctx.beginPath();
    ctx.ellipse(x + w * 0.55 + 2, y + h * 0.1, 10, 5, 0, 0, TAU);
    ctx.fill();
  },
  // ---------- Block City
  studBricks(ctx, o, T) {
    const { x, y, w, h } = o;
    // two building bricks clicked together, studs on top: jump on top
    for (const [bx, by, bw, col] of [[x, y + h / 2, w, toy(o.seed)], [x + w * 0.2, y + 4, w * 0.6, toy(o.seed + 1)]]) {
      const bh = by === y + 4 ? h / 2 - 4 : h / 2;
      ctx.fillStyle = vg(ctx, by, by + bh, T(mix(col, '#ffffff', 0.2)), T(mix(col, '#000000', 0.15)));
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = T(mix(col, '#ffffff', 0.15));
      for (let k = 0; k < Math.floor(bw / 14); k++) ctx.fillRect(bx + 4 + k * 14, by - 4, 8, 4);
    }
  },
  blockArch(ctx, o, T) {
    const { x, y, w, h } = o;
    // a long plank across two block towers: duck under
    for (const px of [x - 20, x + w - 4]) {
      for (let yy = y + h; yy < o.ground; yy += 24) block(ctx, px, yy, 24, T, toy(o.seed + yy));
    }
    ctx.fillStyle = vg(ctx, y, y + h, T('#e8b070'), T('#a8703a'));
    ctx.fillRect(x - 24, y, w + 48, h);
    ctx.fillStyle = alpha('#8a5a30', 0.6);
    ctx.fillRect(x - 24, y + h / 2, w + 48, 2);
  },
  blockTower(ctx, o, T) {
    const { x, y, w, h } = o;
    // a wall of blocks four wide, stacked as high as it goes: climb on top
    const cols = 4;
    const s = w / cols;
    const rows = Math.max(1, Math.round(h / s));
    const sh = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const bx = x + c * s;
        const by = y + h - (r + 1) * sh;
        const col = toy(o.seed + r * cols + c);
        ctx.fillStyle = vg(ctx, by, by + sh, T(mix(col, '#ffffff', 0.2)), T(mix(col, '#000000', 0.15)));
        ctx.fillRect(bx, by, s - 1, sh - 1);
        ctx.strokeStyle = alpha('#ffffff', 0.6);
        ctx.lineWidth = 2;
        ctx.strokeRect(bx + s * 0.22, by + sh * 0.22, s * 0.56, sh * 0.56);
      }
    }
  },
  // ---------- The Dollhouse
  teaSet(ctx, o, T) {
    const { x, y, w, h } = o;
    // a tiny table laid with a teapot and cups: jump on top
    ctx.fillStyle = T('#ffffff');
    ctx.fillRect(x, y + h * 0.45, w, 6);
    ctx.fillStyle = T('#e8a0b0');
    ctx.fillRect(x - 2, y + h * 0.45, w + 4, 3);
    ctx.fillStyle = T('#a87048');
    ctx.fillRect(x + 4, y + h * 0.45 + 6, 5, h * 0.55 - 6);
    ctx.fillRect(x + w - 9, y + h * 0.45 + 6, 5, h * 0.55 - 6);
    ctx.fillStyle = T('#ffffff');
    ctx.beginPath();
    ctx.ellipse(x + w * 0.35, y + h * 0.3, w * 0.16, h * 0.16, 0, 0, TAU);
    ctx.fill();
    ctx.fillRect(x + w * 0.35 + w * 0.12, y + h * 0.22, w * 0.14, 3);
    ctx.fillStyle = T('#5a8ad8');
    ctx.fillRect(x + w * 0.35 - 3, y + h * 0.08, 6, 4);
    for (const f of [0.68, 0.86]) {
      ctx.fillStyle = T('#ffffff');
      ctx.fillRect(x + w * f - 5, y + h * 0.33, 10, 8);
    }
  },
  hairbrush(ctx, o, T) {
    const { x, y, w, h } = o;
    // a hairbrush lying bristles up: hop over
    ctx.fillStyle = T('#c86a9a');
    rr(ctx, x, y + h * 0.7, w, h * 0.3, h * 0.1);
    ctx.fill();
    ctx.strokeStyle = T('#2a2a2a');
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let k = 0; k < 12; k++) {
      const bx = x + 4 + (k * (w - 8)) / 11;
      ctx.moveTo(bx, y + h * 0.72);
      ctx.lineTo(bx, y + (k % 2 ? h * 0.1 : 0));
    }
    ctx.stroke();
    ctx.fillStyle = T('#2a2a2a');
    for (let k = 0; k < 12; k++) {
      const bx = x + 4 + (k * (w - 8)) / 11;
      ctx.beginPath();
      ctx.arc(bx, y + (k % 2 ? h * 0.1 : 0), 2, 0, TAU);
      ctx.fill();
    }
  },
  curtainSwag(ctx, o, T) {
    const { x, y, w, h } = o;
    // a curtain pole with a gathered curtain hanging low: duck under
    backPost(ctx, x + w + 12, y - 30, o.ground, 10, T('#8a5a30'));
    ctx.fillStyle = T('#c8a050');
    ctx.fillRect(x - 20, y, w + 40, 6);
    ctx.fillStyle = vg(ctx, y, y + h, T('#e86a8a'), T('#a83a5a'));
    ctx.beginPath();
    ctx.moveTo(x - 16, y + 6);
    for (let k = 0; k <= 6; k++) {
      const px = x - 16 + (k * (w + 32)) / 6;
      ctx.quadraticCurveTo(px - (w + 32) / 12, y + h + 4, px, y + h * 0.7);
    }
    ctx.lineTo(x + w + 16, y + 6);
    ctx.fill();
  },
  dollBed(ctx, o, T) {
    const { x, y, w, h } = o;
    // a four-poster doll's bed with a patchwork quilt: climb on top
    ctx.fillStyle = T('#a87048');
    for (const px of [x, x + w - 8]) ctx.fillRect(px, y - 14, 8, h + 14);
    ctx.fillStyle = T('#ffffff');
    ctx.fillRect(x + 8, y + 4, w - 16, h * 0.45);
    for (let k = 0; k < 5; k++) {
      ctx.fillStyle = T(toy(o.seed + k));
      ctx.fillRect(x + 8 + (k * (w - 16)) / 5, y + 4, (w - 16) / 5 - 1, 14);
    }
    ctx.fillStyle = T('#fff0f4');
    rr(ctx, x + 12, y - 6, 26, 12, 5);
    ctx.fill();
    ctx.fillStyle = T('#8a5a30');
    ctx.fillRect(x + 8, y + h * 0.5, w - 16, h * 0.15);
  },
  // ---------- Under the Bed
  lostSlipper(ctx, o, T) {
    const { x, y, w, h } = o;
    // a fluffy slipper someone lost: jump on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#c8a0e0'), T('#6a4a8a'));
    rr(ctx, x, y + h * 0.25, w, h * 0.75, h * 0.35);
    ctx.fill();
    ctx.fillStyle = T('#f0e8ff');
    ctx.beginPath();
    ctx.ellipse(x + w * 0.3, y + h * 0.3, w * 0.22, h * 0.24, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#2a2a2a');
    for (const dx of [-5, 5]) {
      ctx.beginPath();
      ctx.arc(x + w * 0.3 + dx, y + h * 0.26, 2, 0, TAU);
      ctx.fill();
    }
  },
  combTeeth(ctx, o, T) {
    const { x, y, w, h } = o;
    // an old comb, teeth up: hop over
    points(ctx, x, y + 4, w, h - 4, 7, T, '#a8a0b8', '#5a5068', o.seed);
    ctx.fillStyle = T('#5a5068');
    ctx.fillRect(x, y + h - 8, w, 8);
  },
  shoeBox(ctx, o, T) {
    const { x, y, w, h } = o;
    // a dusty old shoebox, lid a bit askew: climb on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#c8a888'), T('#6a5040'));
    ctx.fillRect(x, y + 8, w, h - 8);
    ctx.fillStyle = T('#e8c8a8');
    ctx.save();
    ctx.translate(x + w / 2, y + 6);
    ctx.rotate(-0.03);
    ctx.fillRect(-w / 2 - 4, -6, w + 8, 12);
    ctx.restore();
    ctx.fillStyle = alpha('#ffffff', 0.25);
    for (let k = 0; k < 8; k++) ctx.fillRect(x + hash(o.seed + k) * w, y + 2 + hash(o.seed * 3 + k) * 6, 3, 1.4);
  },
  // ---------- The Night-Light Party
  toyDrum(ctx, o, T) {
    const { x, y, w, h } = o;
    // a toy drum with zigzag cords: jump on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#e84a4a'), T('#8a1a1a'));
    ctx.fillRect(x, y + 6, w, h - 6);
    ctx.fillStyle = T('#fff8ec');
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 6, w / 2, 6, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = T('#f0c030');
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k <= 6; k++) ctx.lineTo(x + (k * w) / 6, k % 2 ? y + h - 4 : y + 10);
    ctx.stroke();
    ctx.fillStyle = T('#f0c030');
    ctx.fillRect(x, y + 6, w, 3);
    ctx.fillRect(x, y + h - 4, w, 4);
  },
  crayonPoints(ctx, o, T) {
    const { x, y, w, h } = o;
    // crayons standing on end, points up: hop over
    for (let k = 0; k < 4; k++) {
      const px = x + 4 + (k * (w - 18)) / 3;
      const top = y + (k % 2 ? 6 : 0);
      const col = toy(o.seed + k);
      ctx.fillStyle = T(col);
      ctx.fillRect(px, top + 12, 10, y + h - top - 12);
      ctx.beginPath();
      ctx.moveTo(px, top + 12);
      ctx.lineTo(px + 5, top);
      ctx.lineTo(px + 10, top + 12);
      ctx.fill();
      ctx.fillStyle = alpha('#000000', 0.3);
      ctx.fillRect(px, top + 18, 10, 3);
      ctx.fillRect(px, y + h - 8, 10, 3);
    }
  },
  paperChain(ctx, o, T) {
    const { x, y, w, h } = o;
    // a sagging paper chain strung across: duck under
    backPost(ctx, x - 10, y - 40, o.ground, 6, T('#8a8aa8'));
    backPost(ctx, x + w + 10, y - 40, o.ground, 6, T('#8a8aa8'));
    ctx.lineWidth = 4;
    const n = 12;
    for (let k = 0; k < n; k++) {
      const f = (k + 0.5) / n;
      const cx = x - 10 + (w + 20) * f;
      const cy = y + h * 0.2 + Math.sin(f * Math.PI) * h * 0.5;
      ctx.strokeStyle = T(PRIMARY[k % 6]);
      ctx.beginPath();
      ctx.ellipse(cx, cy, k % 2 ? 4 : 9, k % 2 ? 9 : 6, 0, 0, TAU);
      ctx.stroke();
    }
  },
  toyBox(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // the big toy box with its lid shut and stars painted on: climb on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#3a7ae0'), T('#1a3a7a'));
    ctx.fillRect(x, y + 10, w, h - 10);
    ctx.fillStyle = T('#5a9af0');
    rr(ctx, x - 4, y, w + 8, 14, 5);
    ctx.fill();
    ctx.fillStyle = T('#f0c030');
    for (let k = 0; k < 4; k++) {
      const sx = x + w * (0.15 + k * 0.23);
      const sy = y + h * 0.5 + (k % 2 ? 10 : -6);
      ctx.beginPath();
      for (let j = 0; j < 10; j++) {
        const a = -Math.PI / 2 + (j * Math.PI) / 5;
        const r = j % 2 ? 3.5 : 8;
        (j ? ctx.lineTo : ctx.moveTo).call(ctx, sx + Math.cos(a) * r, sy + Math.sin(a) * r);
      }
      ctx.fill();
    }
    void P;
  },
};

OB.pushPins = function pushPins(ctx, o, T) {
  const { x, y, w, h } = o;
  // drawing pins dropped point up: hop over
  for (let k = 0; k < 3; k++) {
    const cx = x + 10 + (k * (w - 20)) / 2;
    const col = toy(o.seed + k);
    ctx.fillStyle = T('#c8ccd4');
    ctx.beginPath();
    ctx.moveTo(cx - 2, y + h * 0.55);
    ctx.lineTo(cx, y + (k === 1 ? 0 : 6));
    ctx.lineTo(cx + 2, y + h * 0.55);
    ctx.fill();
    ctx.fillStyle = vg(ctx, y + h * 0.55, y + h, T(mix(col, '#ffffff', 0.3)), T(mix(col, '#000000', 0.2)));
    ctx.beginPath();
    ctx.ellipse(cx, y + h - 4, 11, 5, 0, 0, TAU);
    ctx.fill();
    ctx.fillRect(cx - 5, y + h * 0.55, 10, h * 0.45 - 6);
  }
};

OB.bedSlat = function bedSlat(ctx, o, T) {
  const { x, y, w, h } = o;
  // a slat of the bed frame low overhead, a spring and some fluff hanging off it: duck under
  backPost(ctx, x + w + 14, y - 60, o.ground, 18, T('#3a2e2a'));
  ctx.fillStyle = vg(ctx, y, y + h, T('#6a5040'), T('#2a1e18'));
  ctx.fillRect(x - 20, y, w + 40, h * 0.6);
  ctx.strokeStyle = T('#8a8a98');
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let k = 0; k < 5; k++) ctx.ellipse(x + w * 0.4, y + h * 0.6 + k * 3, 6, 2, 0, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = alpha('#a8a0b0', 0.6);
  ctx.beginPath();
  ctx.arc(x + w * 0.75, y + h * 0.75, 8, 0, TAU);
  ctx.fill();
};

// ---------------------------------------------------------------- rollers

export function roller(ctx, m, r, T, P) {
  if (m.skin === 'marble') {
    // a glass marble with a twist of colour inside
    ctx.fillStyle = alpha('#c8e8ff', 0.6);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#e84a4a';
    ctx.lineWidth = r * 0.25;
    ctx.beginPath();
    ctx.moveTo(-r * 0.6, -r * 0.2);
    ctx.quadraticCurveTo(0, r * 0.6, r * 0.6, -r * 0.2);
    ctx.stroke();
    ctx.fillStyle = alpha('#ffffff', 0.7);
    ctx.beginPath();
    ctx.arc(-r * 0.35, -r * 0.4, r * 0.18, 0, TAU);
    ctx.fill();
  } else if (m.skin === 'woodWheel') {
    ball(ctx, r, T, '#e8b070', '#8a5a30');
    ctx.fillStyle = T('#5a3a1a');
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.25, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = alpha('#5a3a1a', 0.6);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.65, 0, TAU);
    ctx.stroke();
  } else if (m.skin === 'bouncyBall') {
    ball(ctx, r, T, '#ff8a6a', '#c82a2a');
    ctx.fillStyle = T('#f0c030');
    ctx.fillRect(-r, -r * 0.15, r * 2, r * 0.3);
  } else if (m.skin === 'yarnBall') {
    ball(ctx, r, T, '#ff9ac8', '#c84a8a');
    ctx.strokeStyle = alpha('#ffffff', 0.45);
    ctx.lineWidth = 1.4;
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.95, r * (0.3 + k * 0.18), k * 0.8, 0, TAU);
      ctx.stroke();
    }
  } else if (m.skin === 'fluffBall') {
    // a big ball of dust and fluff, tumbling
    ctx.fillStyle = alpha('#a8a0b0', 0.85);
    for (let k = 0; k < 9; k++) {
      ctx.beginPath();
      ctx.arc(Math.cos(k * 0.7) * r * 0.45, Math.sin(k * 0.7) * r * 0.45, r * 0.55, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = alpha('#ffffff', 0.25);
    ctx.beginPath();
    ctx.arc(-r * 0.3, -r * 0.3, r * 0.3, 0, TAU);
    ctx.fill();
  } else if (m.skin === 'glowBall') {
    ball(ctx, r, T, '#c8ffb0', '#4aa06a');
    glow(ctx, 0, 0, r * 1.8, '#a8ff90', 0.3);
  } else return false;
  void P;
  return true;
}

// ---------------------------------------------------------------- decor

export const DECOR = {
  buttons(ctx, d) {
    const col = toy(d.seed);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(d.x, d.y - 1, 5 * d.s, 2, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = alpha('#000000', 0.4);
    ctx.fillRect(d.x - 2, d.y - 1.5, 1.4, 1.4);
    ctx.fillRect(d.x + 1, d.y - 1.5, 1.4, 1.4);
  },
  beads(ctx, d) {
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = toy(d.seed + k);
      ctx.beginPath();
      ctx.arc(d.x - 6 + k * 6, d.y - 2, 2.4, 0, TAU);
      ctx.fill();
    }
  },
  crayonBit(ctx, d) {
    ctx.save();
    ctx.translate(d.x, d.y - 2);
    ctx.rotate(-0.2);
    ctx.fillStyle = toy(d.seed);
    ctx.fillRect(-7 * d.s, -2, 12 * d.s, 4);
    ctx.beginPath();
    ctx.moveTo(5 * d.s, -2);
    ctx.lineTo(9 * d.s, 0);
    ctx.lineTo(5 * d.s, 2);
    ctx.fill();
    ctx.restore();
  },
};

// ---------------------------------------------------------------- foreground

export function foreground(g, kind, x, H, rng) {
  if (kind === 'toyshelf' || kind === 'dollhouse') {
    // a book standing upright, very close
    g.fillRect(x - 30, H * 0.15, 60 + rng() * 20, H);
  } else if (kind === 'trainset' || kind === 'nightlight') {
    // a chair leg
    g.fillRect(x - 16, 0, 32, H);
    g.fillRect(x - 24, H * 0.35, 48, 10);
  } else if (kind === 'blockcity') {
    g.fillRect(x - 40, H * 0.4, 80, H);
    g.fillRect(x - 40, H * 0.4 - 80, 80, 76);
  } else if (kind === 'underbed') {
    // the bed leg
    g.fillRect(x - 22, 0, 44, H);
  } else return false;
  return true;
}

// ---------------------------------------------------------------- finale

/** The night-light party: the lamp glowing, the teddy bear's table, the toys and everyone there. */
function drawPartyFinale(ctx, x, y, T, P, t, open) {
  // the night-light: a little moon-shaped lamp, glowing
  glow(ctx, x + 300, y - 150, open ? 260 : 170, '#ffd890', 0.35);
  ctx.fillStyle = T('#ffffff');
  ctx.fillRect(x + 285, y - 60, 30, 60);
  ctx.fillStyle = '#ffe8a0';
  ctx.beginPath();
  ctx.arc(x + 300, y - 110, 50, Math.PI * 0.5, Math.PI * 1.5);
  ctx.arc(x + 320, y - 110, 38, Math.PI * 1.5, Math.PI * 0.5, true);
  ctx.fill();
  // the teddy bear at the head of a little table with cups
  ctx.fillStyle = T('#a8784a');
  ctx.beginPath();
  ctx.ellipse(x + 110, y - 40, 34, 40, 0, 0, TAU);
  ctx.arc(x + 110, y - 98, 28, 0, TAU);
  ctx.arc(x + 88, y - 120, 10, 0, TAU);
  ctx.arc(x + 132, y - 120, 10, 0, TAU);
  ctx.fill();
  ctx.fillStyle = T('#d8b088');
  ctx.beginPath();
  ctx.ellipse(x + 110, y - 90, 12, 9, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = T('#101010');
  for (const dx of [-9, 9]) {
    ctx.beginPath();
    ctx.arc(x + 110 + dx, y - 104, 3, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = T('#e84a4a');
  ctx.beginPath();
  ctx.moveTo(x + 100, y - 72);
  ctx.lineTo(x + 120, y - 72);
  ctx.lineTo(x + 110, y - 64);
  ctx.fill();
  ctx.fillStyle = T('#ffffff');
  ctx.fillRect(x + 150, y - 30, 110, 6);
  ctx.fillStyle = T('#a87048');
  ctx.fillRect(x + 156, y - 24, 6, 24);
  ctx.fillRect(x + 248, y - 24, 6, 24);
  for (let k = 0; k < 4; k++) {
    ctx.fillStyle = T(PRIMARY[k]);
    ctx.fillRect(x + 160 + k * 24, y - 40, 12, 10);
  }
  // the drum keeping time, and toys dancing
  const beat = Math.abs(Math.sin(t * 4));
  ctx.fillStyle = T('#e84a4a');
  ctx.fillRect(x + 420, y - 40, 50, 40);
  ctx.fillStyle = T('#fff8ec');
  ctx.beginPath();
  ctx.ellipse(x + 445, y - 40, 25, 6, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = T('#8a5a30');
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 440, y - 46 - beat * 10);
  ctx.lineTo(x + 420, y - 80 - beat * 10);
  ctx.stroke();
  crowd(ctx, x + 490, y - 8, open ? 4 : 2, T, 26);
  // star stickers twinkling brighter when you arrive
  for (let k = 0; k < (open ? 14 : 6); k++) {
    const sx = x + 40 + hash(k) * 520;
    const sy = y - 200 - hash(k * 3) * 120;
    ctx.fillStyle = alpha('#c8ffc8', 0.4 + 0.4 * Math.sin(t * 2 + k));
    ctx.fillRect(sx, sy, 3, 3);
  }
}

export const FINALES = { nightlight: drawPartyFinale };
