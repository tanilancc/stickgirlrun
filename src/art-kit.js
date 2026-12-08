// Shared drawing helpers for the chapter 11+ world art: ground bodies, paving, pits, crates and
// glows. Same contract as art.js (world coordinates, tone function T applied to colours).

import { hash } from './rng.js';
import { vg } from './art.js';
import { mix, alpha, TAU, fract, clamp } from './util.js';

/** The ground block under a segment, shaded down into the dark. */
export function body(ctx, s, sx0, sx1, bottom, T, G, depth = 130) {
  ctx.fillStyle = vg(ctx, s.y, s.y + depth, T(G.body), T(G.deep));
  ctx.fillRect(sx0, s.y, sx1 - sx0, bottom - s.y);
}

/** A slightly lumpy band of top colour along the running surface. */
export function topBand(ctx, s, sx0, sx1, T, G, h = 10, wobble = 1.2) {
  ctx.fillStyle = vg(ctx, s.y - 2, s.y + h, T(G.top2), T(G.top));
  ctx.beginPath();
  ctx.moveTo(sx0, s.y + h);
  for (let x = Math.floor(sx0 / 9) * 9; x <= sx1 + 9; x += 9) ctx.lineTo(clamp(x, sx0, sx1), s.y - 1 - hash(x) * wobble);
  ctx.lineTo(sx1, s.y + h);
  ctx.fill();
}

/** Paving: courses of stones or tiles of the given size, joints drawn in a darker tone. */
export function pavers(ctx, s, sx0, sx1, T, light, dark, joint, w = 26, h = 9, rows = 2) {
  for (let r = 0; r < rows; r++) {
    const y = s.y + r * h;
    ctx.fillStyle = vg(ctx, y, y + h, T(mix(light, dark, r * 0.3)), T(mix(light, dark, r * 0.3 + 0.3)));
    ctx.fillRect(sx0, y, sx1 - sx0, h);
    ctx.fillStyle = joint;
    const off = r % 2 ? w / 2 : 0;
    for (let x = Math.floor((sx0 - off) / w) * w + off; x < sx1; x += w) if (x >= sx0) ctx.fillRect(x, y, 1.2, h);
    ctx.fillRect(sx0, y + h - 1, sx1 - sx0, 1);
  }
  ctx.fillStyle = alpha('#ffffff', 0.14);
  ctx.fillRect(sx0, s.y, sx1 - sx0, 1.4);
}

/** Scattered small stones or specks in the ground body. */
export function grit(ctx, s, sx0, sx1, col, every = 23, depth = 80) {
  ctx.fillStyle = col;
  for (let x = Math.floor(sx0 / every) * every; x < sx1; x += every) {
    ctx.fillRect(x + hash(x) * 10, s.y + 14 + hash(x * 3) * depth, 2 + hash(x * 5) * 4, 2 + hash(x * 7) * 2);
  }
}

/** Shade the open ends of a segment so pits read as drops. */
export { edgeShade } from './art.js';

/** Water filling a pit from `depth` below its top, with moving glints. */
export function waterPit(ctx, T, a, b, bottom, t, depth, col, glint) {
  const top = Math.max(a.y, b.y) + 1;
  const x0 = a.x1;
  const w = b.x0 - a.x1;
  const wy = top + depth;
  ctx.fillStyle = vg(ctx, wy, wy + 70, T(mix(col, '#ffffff', 0.12)), T(mix(col, '#000000', 0.55)));
  ctx.fillRect(x0, wy, w, bottom - wy);
  ctx.strokeStyle = alpha(glint, 0.4);
  ctx.lineWidth = 1;
  for (let k = 0; k < 4; k++) {
    const xx = x0 + fract(hash(k + x0) + t * 0.1) * w;
    ctx.beginPath();
    ctx.moveTo(xx, wy + 3 + k * 6);
    ctx.lineTo(Math.min(x0 + w, xx + 12), wy + 3 + k * 6);
    ctx.stroke();
  }
}

/** A plain dark drop between two segments. */
export function darkPit(ctx, T, P, a, b, bottom, d = 120) {
  const top = Math.max(a.y, b.y) + 1;
  ctx.fillStyle = vg(ctx, top, top + d, T(mix(P.ground.body, '#000000', 0.35)), T(P.ground.deep));
  ctx.fillRect(a.x1, top, b.x0 - a.x1, bottom - top);
}

/** A slatted wooden crate. */
export function crate(ctx, x, y, w, h, T, light = '#c09a64', dark = '#7a5a34') {
  ctx.fillStyle = vg(ctx, y, y + h, T(light), T(dark));
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = alpha('#2a1a0a', 0.45);
  for (let k = 1; k < 3; k++) ctx.fillRect(x, y + (k * h) / 3, w, 1.2);
  ctx.fillRect(x, y, 1.4, h);
  ctx.fillRect(x + w - 1.4, y, 1.4, h);
  ctx.fillStyle = alpha('#ffffff', 0.15);
  ctx.fillRect(x, y, w, 1.2);
}

/** A soft round glow (for lamps, bulbs, windows). */
export function glow(ctx, x, y, r, col, a = 0.5) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, alpha(col, a));
  g.addColorStop(1, alpha(col, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

/** A ball rolling on the ground (roller), with a highlight and optional stripes. */
export function ball(ctx, r, T, light, dark, stripe) {
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, 0, 0, 0, r * 1.1);
  g.addColorStop(0, T(light));
  g.addColorStop(1, T(dark));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  if (stripe) {
    ctx.strokeStyle = T(stripe);
    ctx.lineWidth = Math.max(1.5, r * 0.14);
    for (const a of [0, Math.PI / 2]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.95, r * 0.35, a, 0, TAU);
      ctx.stroke();
    }
  }
}

/** A row of little figures (friends waiting at a finale), each a dress shape and a head. */
export function crowd(ctx, x, y, n, T, gap = 26) {
  const cols = ['#f4ece0', '#3a6ab0', '#c8483a', '#e8b040', '#3a8a5a', '#a85ac8'];
  for (let k = 0; k < n; k++) {
    const px = x + k * gap;
    ctx.fillStyle = T(cols[k % cols.length]);
    ctx.beginPath();
    ctx.moveTo(px - 5, y);
    ctx.lineTo(px - 3, y - 14);
    ctx.lineTo(px + 3, y - 14);
    ctx.lineTo(px + 5, y);
    ctx.fill();
    ctx.fillStyle = T('#2a1a10');
    ctx.beginPath();
    ctx.arc(px, y - 17, 3.2, 0, TAU);
    ctx.fill();
  }
}
