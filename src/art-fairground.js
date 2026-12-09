// Chapter 18 world art: ground, pits, props, rollers and the fireworks at the end of the pier. Same
// contract as art.js (world coordinates, tone function T applied to every colour).

import { hash } from './rng.js';
import { rr, vg, backPost, edgeShade } from './art.js';
import { body, topBand, grit, pavers, waterPit, darkPit, glow, ball, crowd } from './art-kit.js';
import { mix, alpha, TAU, fract } from './util.js';

const CANDY = ['#e84a6a', '#f0c030', '#3a9ae0', '#5ac86a', '#ff8a3a', '#a85ad8'];

/** Planks along the top of the ground, with dark joins. */
function planks(ctx, s, sx0, sx1, T, G, gap = 24) {
  ctx.fillStyle = vg(ctx, s.y, s.y + 12, T(G.top2), T(G.top));
  ctx.fillRect(sx0, s.y, sx1 - sx0, 12);
  ctx.fillStyle = alpha('#000000', 0.35);
  for (let x = Math.floor(sx0 / gap) * gap; x < sx1; x += gap) if (x >= sx0) ctx.fillRect(x, s.y, 1.4, 12);
  ctx.fillRect(sx0, s.y + 12, sx1 - sx0, 1.4);
}

/** Bits of popcorn and tickets dropped along the path. */
function litter(ctx, s, sx0, sx1) {
  for (let x = Math.floor(sx0 / 17) * 17; x < sx1; x += 17) {
    if (x < sx0 + 2 || x > sx1 - 6 || hash(x) < 0.7) continue;
    ctx.fillStyle = hash(x * 3) > 0.5 ? alpha('#fff4d0', 0.8) : alpha(CANDY[Math.floor(hash(x * 5) * 6)], 0.7);
    ctx.fillRect(x, s.y + 1 + hash(x * 7) * 3, 3, 2);
  }
}

// ---------------------------------------------------------------- ground

export const SEG = {
  fairgates(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 115);
    pavers(ctx, s, sx0, sx1, T, G.top2, G.top, alpha('#3a2a20', 0.45), 18, 7, 2);
    litter(ctx, s, sx0, sx1);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  gallopers(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 115);
    planks(ctx, s, sx0, sx1, T, G, 30);
    // a gold edge strip like the carousel's platform
    ctx.fillStyle = alpha('#f0c030', 0.5);
    ctx.fillRect(sx0, s.y + 13, sx1 - sx0, 2);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.42));
  },
  bigtop(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 115);
    grit(ctx, s, sx0, sx1, alpha('#1a1006', 0.3), 13, 90);
    topBand(ctx, s, sx0, sx1, T, G, 9, 2.4);
    // sawdust scattered on the grass
    ctx.fillStyle = alpha('#f0d8a0', 0.6);
    for (let x = Math.floor(sx0 / 6) * 6; x < sx1; x += 6) if (x > sx0 && x < sx1 - 3 && hash(x) > 0.65) ctx.fillRect(x, s.y - 1 + hash(x * 3) * 3, 2.4, 1.4);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  coaster(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    grit(ctx, s, sx0, sx1, alpha('#1a0c0c', 0.35), 9, 100);
    topBand(ctx, s, sx0, sx1, T, G, 8, 2);
    litter(ctx, s, sx0, sx1);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.45));
  },
  mirrormaze(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 110);
    // a black-and-white chequered funhouse floor
    for (let x = Math.floor(sx0 / 16) * 16; x < sx1; x += 16) {
      for (let r = 0; r < 2; r++) {
        if (((x / 16) + r) % 2) continue;
        const x0 = Math.max(sx0, x);
        const x1 = Math.min(sx1, x + 16);
        if (x1 > x0) {
          ctx.fillStyle = T('#f4ecf8');
          ctx.fillRect(x0, s.y + r * 7, x1 - x0, 7);
        }
      }
    }
    ctx.fillStyle = alpha('#ff9ad8', 0.25 + 0.15 * Math.sin(t * 2));
    ctx.fillRect(sx0, s.y, sx1 - sx0, 1.6);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
  fireworknight(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    // the pier deck: planks on top, iron legs going down to the sea
    planks(ctx, s, sx0, sx1, T, G, 20);
    ctx.fillStyle = T(G.deep);
    ctx.fillRect(sx0, s.y + 13, sx1 - sx0, 8);
    for (let x = Math.floor(sx0 / 60) * 60 + 14; x < sx1 - 8; x += 60) if (x >= sx0) ctx.fillRect(x, s.y + 20, 8, bottom - s.y - 20);
    ctx.fillStyle = alpha('#ffd890', 0.16);
    ctx.fillRect(sx0, s.y, sx1 - sx0, 2);
    edgeShade(ctx, s, sx0, sx1, s.y + 21, openL, openR, alpha('#000000', 0.45));
  },
};

/** Pits for the chapter 18 terrains. Returns false when the terrain is not one of ours. */
export function pit(ctx, terr, P, T, a, b, bottom, t) {
  if (terr === 'fireworknight') {
    // a gap in the pier deck, the sea underneath
    const top = Math.max(a.y, b.y) + 1;
    ctx.fillStyle = vg(ctx, top, bottom, T(mix(P.water, '#000000', 0.3)), T(mix(P.water, '#000000', 0.7)));
    ctx.fillRect(a.x1, top, b.x0 - a.x1, bottom - top);
    waterPit(ctx, T, a, b, bottom, t, 34, P.water, P.seaGlint);
  } else if (terr === 'mirrormaze') {
    // a trapdoor in the funhouse floor, glowing pink
    darkPit(ctx, T, P, a, b, bottom, 150);
    glow(ctx, (a.x1 + b.x0) / 2, Math.max(a.y, b.y) + 70, 60, '#ff7ad0', 0.2);
  } else if (terr === 'fairgates' || terr === 'gallopers' || terr === 'bigtop' || terr === 'coaster') {
    darkPit(ctx, T, P, a, b, bottom, 140);
  } else return false;
  return true;
}

// ---------------------------------------------------------------- props

export const OB = {
  // ---------- The Gates
  popcornCart(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a red popcorn cart with a glass case heaped full: jump on its roof
    ctx.fillStyle = T('#c83a3a');
    ctx.fillRect(x, y + h * 0.45, w, h * 0.4);
    ctx.fillStyle = T('#f0c030');
    ctx.fillRect(x, y + h * 0.45, w, 3);
    ctx.fillStyle = alpha('#ffffff', 0.35);
    ctx.fillRect(x + 4, y + 4, w - 8, h * 0.41);
    ctx.fillStyle = T('#fff4c8');
    for (let k = 0; k < 14; k++) {
      ctx.beginPath();
      ctx.arc(x + 8 + hash(o.seed + k) * (w - 16), y + h * 0.25 + hash(k * 3) * h * 0.18, 3, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = T('#c83a3a');
    ctx.fillRect(x - 2, y, w + 4, 5);
    ctx.fillStyle = T('#2a2a2a');
    for (const f of [0.22, 0.78]) {
      ctx.beginPath();
      ctx.arc(x + w * f, y + h - 6, 6, 0, TAU);
      ctx.fill();
    }
    glow(ctx, x + w / 2, y + h * 0.25, 26, P.lamp, 0.15);
  },
  turnstileArms(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a row of turnstiles, their metal arms sticking out and turning: jump over
    for (let k = 0; k < 2; k++) {
      const cx = x + w * (0.25 + k * 0.5);
      ctx.fillStyle = T('#8a8e98');
      ctx.fillRect(cx - 5, y + h * 0.35, 10, h * 0.65);
      ctx.strokeStyle = T('#c8ccd4');
      ctx.lineWidth = 3;
      for (let j = 0; j < 3; j++) {
        const a = t * 1.5 + k + (j * TAU) / 3;
        ctx.beginPath();
        ctx.moveTo(cx, y + h * 0.4);
        ctx.lineTo(cx + Math.cos(a) * w * 0.22, y + h * 0.4 + Math.sin(a) * h * 0.3);
        ctx.stroke();
      }
      ctx.fillStyle = T('#5a5e68');
      ctx.beginPath();
      ctx.arc(cx, y + h * 0.4, 5, 0, TAU);
      ctx.fill();
    }
    void P;
  },
  welcomeArch(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a painted entrance arch, its bulbs chasing: slide under it
    backPost(ctx, x + 4, y - 60, o.ground, 10, T('#c83a3a'));
    backPost(ctx, x + w - 4, y - 60, o.ground, 10, T('#c83a3a'));
    ctx.fillStyle = vg(ctx, y - 30, y + h, T('#f0c030'), T('#c8901a'));
    ctx.beginPath();
    ctx.moveTo(x - 10, y + h);
    ctx.lineTo(x - 10, y);
    ctx.quadraticCurveTo(x + w / 2, y - 40, x + w + 10, y);
    ctx.lineTo(x + w + 10, y + h);
    ctx.quadraticCurveTo(x + w / 2, y + h - 36, x - 10, y + h);
    ctx.fill();
    for (let k = 0; k < 4; k++) {
      ctx.fillStyle = T(CANDY[k]);
      ctx.beginPath();
      ctx.arc(x + w * (0.2 + k * 0.2), y + h * 0.35 - Math.sin((0.2 + k * 0.2) * Math.PI) * 14, 6, 0, TAU);
      ctx.fill();
    }
    for (let k = 0; k < 12; k++) {
      const f = k / 11;
      const on = fract(t * 1.5 - k / 6) < 0.6;
      ctx.fillStyle = on ? '#fff4c0' : alpha('#ffffff', 0.3);
      ctx.beginPath();
      ctx.arc(x - 6 + f * (w + 12), y + h - 4 - Math.sin(f * Math.PI) * 30, 2.4, 0, TAU);
      ctx.fill();
    }
    void P;
  },
  ticketKiosk(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a round ticket booth with a striped roof: climb on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#3a9ae0'), T('#1a5a90'));
    ctx.fillRect(x + 6, y + 16, w - 12, h - 16);
    for (let k = 0; k < 8; k++) {
      ctx.fillStyle = T(k % 2 ? '#e84a6a' : '#ffffff');
      ctx.beginPath();
      ctx.moveTo(x + (k * w) / 8, y + 18);
      ctx.lineTo(x + w / 2, y);
      ctx.lineTo(x + ((k + 1) * w) / 8, y + 18);
      ctx.fill();
    }
    ctx.fillStyle = T('#ffe8b0');
    rr(ctx, x + w * 0.25, y + h * 0.3, w * 0.5, h * 0.28, 6);
    ctx.fill();
    glow(ctx, x + w / 2, y + h * 0.44, 40, P.lamp, 0.25);
    ctx.fillStyle = T('#f0c030');
    ctx.fillRect(x + 6, y + h * 0.62, w - 12, 4);
  },

  // ---------- The Gallopers
  galloperHorse(ctx, o, T) {
    const { x, y, w, h } = o;
    // a carousel horse taken off for painting, on its stand: jump on its back
    ctx.fillStyle = T('#7a5a3a');
    ctx.fillRect(x + 4, y + h - 6, w - 8, 6);
    ctx.fillStyle = T('#e8c860');
    ctx.fillRect(x + w / 2 - 2, y + h * 0.5, 4, h * 0.5);
    ctx.fillStyle = vg(ctx, y, y + h * 0.6, T('#ffffff'), T('#d8d0c4'));
    ctx.beginPath();
    ctx.ellipse(x + w * 0.45, y + h * 0.32, w * 0.36, h * 0.2, 0, 0, TAU);
    ctx.fill();
    ctx.fillRect(x + w * 0.7, y + h * 0.02, w * 0.1, h * 0.3);
    ctx.beginPath();
    ctx.ellipse(x + w * 0.83, y + h * 0.06, w * 0.12, h * 0.08, 0.4, 0, TAU);
    ctx.fill();
    ctx.fillRect(x + w * 0.15, y + h * 0.45, 4, h * 0.3);
    ctx.fillRect(x + w * 0.7, y + h * 0.45, 4, h * 0.25);
    ctx.fillStyle = T('#c83a3a');
    ctx.fillRect(x + w * 0.35, y + h * 0.12, w * 0.2, h * 0.12);
    ctx.fillStyle = T('#f0c030');
    ctx.fillRect(x + w * 0.35, y + h * 0.24, w * 0.2, 3);
    ctx.fillStyle = T('#5a3a20');
    ctx.fillRect(x + w * 0.68, y, w * 0.06, h * 0.2);
  },
  twistedPoles(ctx, o, T) {
    const { x, y, w, h } = o;
    // a bundle of spare barley-sugar brass poles stood on end: jump over
    for (let k = 0; k < 4; k++) {
      const px = x + 8 + (k * (w - 16)) / 3;
      const ph = h * (0.75 + hash(o.seed + k) * 0.25);
      ctx.fillStyle = T('#d8b040');
      ctx.fillRect(px - 3, y + h - ph, 6, ph);
      ctx.fillStyle = T('#fff0a0');
      for (let j = 0; j < ph / 6; j++) ctx.fillRect(px - 3, y + h - ph + j * 6, 6, 2);
      ctx.fillStyle = T('#c8901a');
      ctx.beginPath();
      ctx.arc(px, y + h - ph, 4, 0, TAU);
      ctx.fill();
    }
  },
  carouselCanopy(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // the edge of a carousel canopy, scalloped and mirrored: slide under
    backPost(ctx, x + 4, y - 50, o.ground, 6, T('#e8c860'));
    backPost(ctx, x + w - 4, y - 50, o.ground, 6, T('#e8c860'));
    ctx.fillStyle = T('#8a1a2a');
    ctx.fillRect(x - 6, y, w + 12, h * 0.55);
    ctx.fillStyle = T('#f0c030');
    ctx.fillRect(x - 6, y, w + 12, 3);
    const n = Math.max(4, Math.floor(w / 20));
    for (let k = 0; k < n; k++) {
      ctx.fillStyle = T(k % 2 ? '#c83a3a' : '#f0c030');
      ctx.beginPath();
      ctx.arc(x - 6 + ((k + 0.5) * (w + 12)) / n, y + h * 0.55, (w + 12) / n / 2, 0, Math.PI);
      ctx.fill();
    }
    for (let k = 0; k < 5; k++) {
      ctx.fillStyle = alpha('#d8e0f0', 0.7 + 0.2 * Math.sin(t * 2 + k));
      ctx.fillRect(x + 6 + (k * (w - 12)) / 5, y + 6, (w - 12) / 5 - 6, h * 0.3);
    }
    void P;
  },
  steamOrgan(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // the fair organ: a painted front, pipes, and little figures that strike bells: climb on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#c83a3a'), T('#6a1a1a'));
    ctx.fillRect(x, y + 10, w, h - 10);
    ctx.fillStyle = T('#f0c030');
    ctx.fillRect(x, y + 6, w, 6);
    for (let k = 0; k < 9; k++) {
      const ph = h * (0.25 + Math.abs(4 - k) * 0.05);
      ctx.fillStyle = T('#e8d8a0');
      ctx.fillRect(x + w * 0.2 + k * (w * 0.6) / 9, y + h * 0.55 - ph, w * 0.05, ph);
    }
    for (const f of [0.1, 0.9]) {
      const bob = Math.abs(Math.sin(t * 4 + f * 5)) * 4;
      ctx.fillStyle = T('#f4ece0');
      ctx.fillRect(x + w * f - 4, y + h * 0.35 - bob, 8, 14);
      ctx.beginPath();
      ctx.arc(x + w * f, y + h * 0.33 - bob, 4, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = T('#2a1a1a');
    for (const f of [0.15, 0.85]) {
      ctx.beginPath();
      ctx.arc(x + w * f, y + h - 8, 8, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = alpha(P.light, 0.35);
    ctx.fillRect(x + 4, y + 6, w - 8, 2);
  },

  // ---------- The Big Top
  circusDrum(ctx, o, T) {
    const { x, y, w, h } = o;
    // a star-painted circus pedestal: jump on it
    ctx.fillStyle = vg(ctx, y, y + h, T('#3a6ab0'), T('#1a3a6a'));
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 6);
    ctx.lineTo(x + w - 4, y + 6);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.fill();
    ctx.fillStyle = T('#c83a3a');
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 6, w / 2 - 4, 6, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#f0c030');
    ctx.fillRect(x + 2, y + h - 8, w - 4, 4);
    const cx = x + w / 2;
    const cy = y + h * 0.55;
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const r = k % 2 ? 4 : 10;
      const a = -Math.PI / 2 + (k * TAU) / 10;
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    ctx.fill();
  },
  juggleClubs(ctx, o, T) {
    const { x, y, w, h } = o;
    // juggling clubs stood up in a row on the grass: jump over
    for (let k = 0; k < 5; k++) {
      const cx = x + 6 + (k * (w - 12)) / 4;
      ctx.fillStyle = T(CANDY[k % CANDY.length]);
      ctx.beginPath();
      ctx.moveTo(cx - 2, y + h);
      ctx.quadraticCurveTo(cx - 9, y + h * 0.35, cx - 2, y + 4);
      ctx.lineTo(cx + 2, y + 4);
      ctx.quadraticCurveTo(cx + 9, y + h * 0.35, cx + 2, y + h);
      ctx.fill();
      ctx.fillStyle = T('#ffffff');
      ctx.fillRect(cx - 4, y + h * 0.55, 8, 3);
      ctx.beginPath();
      ctx.arc(cx, y + 4, 3, 0, TAU);
      ctx.fill();
    }
  },
  trapezeBar(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a practice trapeze rig, the safety net slung low: slide under
    backPost(ctx, x + 3, y - 80, o.ground, 6, T('#c8c8d0'));
    backPost(ctx, x + w - 3, y - 80, o.ground, 6, T('#c8c8d0'));
    ctx.strokeStyle = T('#4a4a5a');
    ctx.lineWidth = 1;
    for (let k = 0; k <= 10; k++) {
      ctx.beginPath();
      ctx.moveTo(x + (k * w) / 10, y);
      ctx.lineTo(x + (k * w) / 10, y + h * 0.7 + Math.sin((k / 10) * Math.PI) * h * 0.3);
      ctx.stroke();
    }
    for (let r = 0; r <= 3; r++) {
      ctx.beginPath();
      for (let k = 0; k <= 10; k++) ctx.lineTo(x + (k * w) / 10, y + ((h * 0.7) * r) / 3 + Math.sin((k / 10) * Math.PI) * ((h * 0.3) * r) / 3);
      ctx.stroke();
    }
    ctx.fillStyle = T('#c83a3a');
    ctx.fillRect(x - 4, y - 2, w + 8, 4);
    const sw = Math.sin(t * 1.6) * 10;
    ctx.strokeStyle = T('#d8d0c0');
    ctx.beginPath();
    ctx.moveTo(x + w * 0.4, y - 80);
    ctx.lineTo(x + w * 0.4 + sw, y - 30);
    ctx.moveTo(x + w * 0.6, y - 80);
    ctx.lineTo(x + w * 0.6 + sw, y - 30);
    ctx.stroke();
    ctx.fillStyle = T('#f0c030');
    ctx.fillRect(x + w * 0.4 + sw, y - 31, w * 0.2, 3);
    void P;
  },
  clownCar(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a tiny round clown car with enormous wheels: climb on its roof
    ctx.fillStyle = vg(ctx, y, y + h, T('#f0c030'), T('#c8801a'));
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.75);
    ctx.lineTo(x + 4, y + h * 0.4);
    ctx.quadraticCurveTo(x + w * 0.2, y, x + w * 0.5, y);
    ctx.quadraticCurveTo(x + w * 0.8, y, x + w - 4, y + h * 0.4);
    ctx.lineTo(x + w, y + h * 0.75);
    ctx.fill();
    ctx.fillStyle = T('#9ad8f0');
    rr(ctx, x + w * 0.3, y + h * 0.12, w * 0.4, h * 0.25, 8);
    ctx.fill();
    ctx.fillStyle = T('#e84a6a');
    for (const f of [0.2, 0.5, 0.8]) {
      ctx.beginPath();
      ctx.arc(x + w * f, y + h * 0.55, 6, 0, TAU);
      ctx.fill();
    }
    for (const f of [0.2, 0.8]) {
      ctx.fillStyle = T('#2a2a2a');
      ctx.beginPath();
      ctx.arc(x + w * f, y + h * 0.78, h * 0.22, 0, TAU);
      ctx.fill();
      ctx.fillStyle = T('#e84a6a');
      ctx.beginPath();
      ctx.arc(x + w * f, y + h * 0.78, h * 0.08, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = T('#e84a3a');
    ctx.beginPath();
    ctx.arc(x + w - 2, y + h * 0.5, 5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = alpha(P.light, 0.35);
    ctx.fillRect(x + w * 0.3, y, w * 0.4, 2);
  },

  // ---------- Coaster Hill
  railCrate(ctx, o, T) {
    const { x, y, w, h } = o;
    // a crate of track bolts stencilled with a coaster: jump on it
    ctx.fillStyle = vg(ctx, y, y + h, T('#b8905a'), T('#6a4a2a'));
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = alpha('#3a2410', 0.5);
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 2);
    ctx.lineTo(x + w - 2, y + h - 2);
    ctx.stroke();
    ctx.strokeStyle = alpha('#c83a3a', 0.7);
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k <= 10; k++) ctx.lineTo(x + w * 0.2 + (k * w * 0.6) / 10, y + h * 0.5 - Math.sin((k / 10) * Math.PI * 1.5) * h * 0.2);
    ctx.stroke();
  },
  spareRails(ctx, o, T) {
    const { x, y, w, h } = o;
    // spare lengths of track propped against each other in a tent shape: jump over
    ctx.strokeStyle = T('#8a8e98');
    ctx.lineWidth = 4;
    for (let k = 0; k < 3; k++) {
      const cx = x + w * (0.2 + k * 0.3);
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.15, y + h);
      ctx.lineTo(cx, y + (k % 2) * 6);
      ctx.lineTo(cx + w * 0.15, y + h);
      ctx.stroke();
    }
    ctx.strokeStyle = T('#5a3a20');
    ctx.lineWidth = 3;
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.moveTo(x + 4, y + h * (0.4 + k * 0.15));
      ctx.lineTo(x + w - 4, y + h * (0.4 + k * 0.15));
      ctx.stroke();
    }
  },
  coasterTrack(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a low dip of the coaster track crossing the path: slide under the sleepers
    ctx.fillStyle = T('#e8dcc0');
    for (let k = 0; k < 3; k++) ctx.fillRect(x - 10 + k * ((w + 14) / 2), y - 160, 8, 160 + h * 0.3);
    ctx.fillStyle = vg(ctx, y, y + h, T('#d8c8a8'), T('#8a7a5a'));
    ctx.fillRect(x - 14, y + h * 0.2, w + 28, h * 0.5);
    ctx.fillStyle = T('#c83a3a');
    ctx.fillRect(x - 14, y + h * 0.2, w + 28, 4);
    ctx.fillRect(x - 14, y + h * 0.62, w + 28, 4);
    ctx.fillStyle = alpha('#000000', 0.3);
    for (let k = 0; k < w / 10 + 2; k++) ctx.fillRect(x - 14 + k * 10, y + h * 0.2, 2, h * 0.5);
    ctx.fillStyle = alpha(P.light, 0.3);
    ctx.fillRect(x - 14, y + h * 0.2, w + 28, 1.4);
  },
  liftHill(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // the foot of the lift hill: a lattice of white timber, boarded on top: climb it
    ctx.fillStyle = alpha('#000000', 0.25);
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = T('#e8dcc0');
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
    const n = 4;
    ctx.lineWidth = 2.4;
    for (let k = 0; k < n; k++) {
      const x0 = x + (k * w) / n;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x0 + w / n, y + h);
      ctx.moveTo(x0 + w / n, y);
      ctx.lineTo(x0, y + h);
      ctx.moveTo(x0 + w / n, y);
      ctx.lineTo(x0 + w / n, y + h);
      ctx.stroke();
    }
    ctx.fillStyle = vg(ctx, y, y + 10, T('#d8c8a8'), T('#8a7a5a'));
    ctx.fillRect(x - 4, y, w + 8, 10);
    ctx.fillStyle = alpha(P.light, 0.35);
    ctx.fillRect(x - 4, y, w + 8, 2);
  },

  // ---------- Hall of Mirrors
  mirrorFrame(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a mirror laid flat in a gold frame, catching the neon: jump on it
    ctx.fillStyle = vg(ctx, y, y + h, T('#f0c030'), T('#a8701a'));
    rr(ctx, x, y, w, h, 6);
    ctx.fill();
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#b8c8e8');
    g.addColorStop(0.5 + 0.3 * Math.sin(t), '#ffffff');
    g.addColorStop(1, '#9aa8d0');
    ctx.fillStyle = g;
    rr(ctx, x + 5, y + 5, w - 10, h - 10, 4);
    ctx.fill();
    ctx.fillStyle = alpha(P.lamp, 0.3);
    ctx.fillRect(x + 10, y + 8, 4, h - 16);
  },
  prismCones(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a row of glass prisms throwing little rainbows: jump over
    for (let k = 0; k < 3; k++) {
      const cx = x + w * (0.18 + k * 0.32);
      ctx.fillStyle = alpha('#d8f0ff', 0.75);
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.14, y + h);
      ctx.lineTo(cx, y + (k % 2) * 6);
      ctx.lineTo(cx + w * 0.14, y + h);
      ctx.fill();
      ctx.fillStyle = alpha('#ffffff', 0.6);
      ctx.beginPath();
      ctx.moveTo(cx - 2, y + h);
      ctx.lineTo(cx, y + (k % 2) * 6 + 4);
      ctx.lineTo(cx + 3, y + h);
      ctx.fill();
      for (let j = 0; j < 5; j++) {
        ctx.fillStyle = alpha(['#ff5a5a', '#ffd040', '#5ae06a', '#5ab0ff', '#b05aff'][j], 0.4 + 0.2 * Math.sin(t * 3 + k));
        ctx.fillRect(cx + w * 0.1 + j * 3, y + h - 6, 3, 6);
      }
    }
    void P;
  },
  neonArch(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a doorway with a neon arch over it, flickering: slide under
    backPost(ctx, x + 4, y - 50, o.ground, 8, T('#2a1a3a'));
    backPost(ctx, x + w - 4, y - 50, o.ground, 8, T('#2a1a3a'));
    ctx.fillStyle = T('#2a1a3a');
    ctx.fillRect(x - 8, y, w + 16, h);
    const on = !(fract(t * 2.3) < 0.05);
    ctx.strokeStyle = on ? '#ff5ab8' : alpha('#ff5ab8', 0.3);
    ctx.lineWidth = 3;
    if (on) {
      ctx.shadowColor = '#ff5ab8';
      ctx.shadowBlur = 12;
    }
    ctx.beginPath();
    ctx.moveTo(x, y + h - 6);
    ctx.quadraticCurveTo(x + w / 2, y + 2, x + w, y + h - 6);
    ctx.stroke();
    ctx.strokeStyle = on ? '#5ae0ff' : alpha('#5ae0ff', 0.3);
    if (on) ctx.shadowColor = '#5ae0ff';
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const sx = x + 14 + (k * (w - 28)) / 5;
      ctx.moveTo(sx, y + h * 0.6);
      ctx.lineTo(sx + 5, y + h * 0.8);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
    void P;
  },
  mirrorWall(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a freestanding wall of mirror panels on a gold plinth: climb on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#f0c030'), T('#a8701a'));
    ctx.fillRect(x, y, w, h);
    const n = 3;
    for (let k = 0; k < n; k++) {
      const px = x + 6 + (k * (w - 12)) / n;
      const pw = (w - 12) / n - 6;
      const g = ctx.createLinearGradient(px, y, px + pw, y + h);
      g.addColorStop(0, '#a8b8e0');
      g.addColorStop(fract(0.3 + t * 0.1 + k * 0.3), '#ffffff');
      g.addColorStop(1, '#8a98c8');
      ctx.fillStyle = g;
      ctx.fillRect(px + 3, y + 8, pw, h - 20);
    }
    ctx.fillStyle = alpha(P.light, 0.4);
    ctx.fillRect(x, y, w, 2);
  },

  // ---------- Fireworks Night
  duckStall(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // the hook-a-duck tank, little ducks bobbing round: jump on its rim
    ctx.fillStyle = vg(ctx, y, y + h, T('#3a9ae0'), T('#1a4a80'));
    ctx.fillRect(x, y + 6, w, h - 6);
    ctx.fillStyle = T('#f4ece0');
    ctx.fillRect(x - 2, y + 4, w + 4, 5);
    ctx.fillStyle = T('#5ac8f0');
    ctx.fillRect(x + 4, y + 9, w - 8, 6);
    for (let k = 0; k < 4; k++) {
      const dx = x + 8 + fract(k / 4 + t * 0.08) * (w - 20);
      const dy = y + 6 + Math.sin(t * 3 + k) * 1.2;
      ctx.fillStyle = T('#ffd030');
      ctx.beginPath();
      ctx.ellipse(dx, dy, 5, 3.4, 0, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(dx + 4, dy - 4, 2.6, 0, TAU);
      ctx.fill();
      ctx.fillStyle = T('#ff8a2a');
      ctx.fillRect(dx + 6, dy - 4, 2.4, 1.4);
    }
    glow(ctx, x + w / 2, y + h * 0.5, 34, P.lamp, 0.15);
  },
  rocketRack(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a rack of fireworks rockets waiting for the show, fuses fizzing: jump over
    ctx.fillStyle = T('#5a4030');
    ctx.fillRect(x, y + h - 8, w, 8);
    ctx.fillRect(x + 4, y + h * 0.5, w - 8, 3);
    for (let k = 0; k < 5; k++) {
      const rx = x + 6 + (k * (w - 12)) / 4;
      ctx.fillStyle = T(CANDY[k % CANDY.length]);
      ctx.fillRect(rx - 3, y + 10, 6, h - 18);
      ctx.beginPath();
      ctx.moveTo(rx - 4, y + 10);
      ctx.lineTo(rx, y);
      ctx.lineTo(rx + 4, y + 10);
      ctx.fill();
      ctx.fillStyle = T('#c8b898');
      ctx.fillRect(rx - 0.6, y + h - 8, 1.2, 8);
    }
    for (let k = 0; k < 4; k++) {
      const f = fract(t * 2 + k / 4);
      ctx.fillStyle = alpha('#ffd870', 1 - f);
      ctx.fillRect(x + w / 2 + Math.cos(k * 2) * f * 8, y + h - 10 - f * 8, 1.6, 1.6);
    }
    void P;
  },
  bulbGarland(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // big round bulbs strung low between two posts: slide under
    backPost(ctx, x + 3, y - 50, o.ground, 6, T('#3a3040'));
    backPost(ctx, x + w - 3, y - 50, o.ground, 6, T('#3a3040'));
    ctx.strokeStyle = T('#1a1420');
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y + h * 0.7, x + w, y);
    ctx.stroke();
    const n = Math.floor(w / 16);
    for (let k = 0; k < n; k++) {
      const f = (k + 0.5) / n;
      const bx = x + f * w;
      const by = y + Math.sin(f * Math.PI) * h * 0.35 + 6;
      const c = CANDY[k % CANDY.length];
      const on = fract(t * 1.4 - k / 5) < 0.7;
      if (on) glow(ctx, bx, by, 14, c, 0.45);
      ctx.fillStyle = on ? c : alpha(c, 0.4);
      ctx.beginPath();
      ctx.arc(bx, by, 4.4, 0, TAU);
      ctx.fill();
    }
    void P;
  },
  wheelCabin(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a big-wheel gondola down on the pier for repainting: climb on its roof
    ctx.fillStyle = vg(ctx, y, y + h, T('#e84a6a'), T('#8a1a3a'));
    rr(ctx, x, y + 10, w, h - 18, 14);
    ctx.fill();
    ctx.fillStyle = T('#f0c030');
    ctx.fillRect(x - 4, y + 6, w + 8, 8);
    ctx.fillStyle = T('#ffe0b0');
    rr(ctx, x + w * 0.12, y + h * 0.3, w * 0.76, h * 0.3, 8);
    ctx.fill();
    glow(ctx, x + w / 2, y + h * 0.45, 50, P.lamp, 0.25);
    ctx.fillStyle = alpha('#000000', 0.3);
    ctx.fillRect(x + w * 0.5 - 1, y + h * 0.3, 2, h * 0.3);
    ctx.fillStyle = T('#5a5060');
    ctx.fillRect(x + 10, y + h - 8, w - 20, 8);
    ctx.fillStyle = alpha(P.light, 0.35);
    ctx.fillRect(x, y + 6, w, 2);
  },
};

// ---------------------------------------------------------------- rollers

export function roller(ctx, m, r, T, P) {
  if (m.skin === 'cottonCandy') {
    // a pink cloud of candy floss on its stick, rolling away from its owner
    ctx.fillStyle = T('#ffb0d8');
    for (let k = 0; k < 7; k++) {
      ctx.beginPath();
      ctx.arc(Math.cos(k * 0.9) * r * 0.45, Math.sin(k * 0.9) * r * 0.45, r * 0.6, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = alpha('#ffffff', 0.4);
    ctx.beginPath();
    ctx.arc(-r * 0.3, -r * 0.3, r * 0.3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#f4ece0');
    ctx.fillRect(-r * 0.06, 0, r * 0.12, r * 1.1);
  } else if (m.skin === 'brassRing') {
    // the brass ring, off its arm and away
    glow(ctx, 0, 0, r * 1.6, '#ffd870', 0.25);
    ctx.strokeStyle = vg(ctx, -r, r, T('#fff0a0'), T('#b88010'));
    ctx.lineWidth = r * 0.35;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.8, 0, TAU);
    ctx.stroke();
  } else if (m.skin === 'circusBall') {
    // a big star-spangled balancing ball
    ball(ctx, r, T, '#e84a3a', '#8a1a1a');
    ctx.fillStyle = T('#3a6ab0');
    ctx.fillRect(-r, -r * 0.25, r * 2, r * 0.5);
    ctx.fillStyle = T('#ffffff');
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.arc(-r * 0.6 + k * r * 0.4, 0, r * 0.08, 0, TAU);
      ctx.fill();
    }
  } else if (m.skin === 'coasterWheel') {
    // a spare coaster wheel bowling down the hill
    ctx.fillStyle = T('#2a2a2e');
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#a8acb4');
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#5a5e66');
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.arc(Math.cos((k * TAU) / 5) * r * 0.35, Math.sin((k * TAU) / 5) * r * 0.35, r * 0.08, 0, TAU);
      ctx.fill();
    }
  } else if (m.skin === 'discoBall') {
    // a mirror ball, loose from its hook, scattering light
    glow(ctx, 0, 0, r * 2, '#ff9ad8', 0.25);
    ball(ctx, r, T, '#e8eef8', '#7a88a8');
    ctx.fillStyle = alpha('#2a2a4a', 0.3);
    for (let k = -3; k <= 3; k++) {
      ctx.fillRect(-r, k * r * 0.28, r * 2, 1);
      ctx.fillRect(k * r * 0.28, -r, 1, r * 2);
    }
    ctx.fillStyle = alpha('#ffffff', 0.9);
    ctx.fillRect(-r * 0.4, -r * 0.5, r * 0.2, r * 0.2);
  } else if (m.skin === 'toffeeApple') {
    // a toffee apple on its stick, glossy and rolling
    ball(ctx, r, T, '#d84a1a', '#7a1a08');
    ctx.fillStyle = alpha('#ffffff', 0.35);
    ctx.beginPath();
    ctx.ellipse(-r * 0.35, -r * 0.35, r * 0.25, r * 0.14, -0.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#e8d8b8');
    ctx.fillRect(-r * 0.06, -r * 1.5, r * 0.12, r * 0.7);
  } else return false;
  void P;
  return true;
}

export const DECOR = {};

// ---------------------------------------------------------------- foreground

export function foreground(g, kind, x, H, rng) {
  if (kind === 'fairgates' || kind === 'gallopers' || kind === 'fireworknight') {
    // a lamp post with a hanging basket
    g.fillRect(x - 6, H - 300, 12, 300);
    g.beginPath();
    g.ellipse(x + 30, H - 250, 26, 18 + rng() * 6, 0, 0, TAU);
    g.fill();
  } else if (kind === 'bigtop') {
    // a guy rope and its peg
    g.beginPath();
    g.moveTo(x - 200, H - 400);
    g.lineTo(x, H);
    g.lineTo(x + 4, H);
    g.lineTo(x - 196, H - 400);
    g.fill();
    g.fillRect(x - 6, H - 30, 14, 30);
  } else if (kind === 'coaster') {
    // a coaster leg
    g.fillRect(x - 14, 0, 28, H);
  } else if (kind === 'mirrormaze') {
    // a mirror frame edge
    g.fillRect(x - 24, 0, 48, H);
  } else return false;
  return true;
}

// ---------------------------------------------------------------- finale

/** The end of the pier: a stage, a banner of bulbs, the fireworks show, and everyone together. */
function drawPierFinale(ctx, x, y, T, P, t, open) {
  // a bandstand with a striped roof
  ctx.fillStyle = vg(ctx, y - 30, y, T('#a87a48'), T('#4a3020'));
  ctx.fillRect(x + 40, y - 24, 260, 24);
  ctx.fillStyle = T('#f4ece0');
  for (const f of [0, 0.5, 1]) ctx.fillRect(x + 50 + f * 236, y - 160, 6, 136);
  for (let k = 0; k < 10; k++) {
    ctx.fillStyle = T(k % 2 ? '#c83a3a' : '#f4ece0');
    ctx.beginPath();
    ctx.moveTo(x + 30 + k * 28, y - 160);
    ctx.lineTo(x + 170, y - 220);
    ctx.lineTo(x + 30 + (k + 1) * 28, y - 160);
    ctx.fill();
  }
  for (let k = 0; k < 14; k++) {
    const on = open ? fract(t * 1.6 - k / 7) < 0.6 : k % 2 === 0;
    ctx.fillStyle = on ? '#fff0b0' : alpha('#fff0b0', 0.3);
    ctx.beginPath();
    ctx.arc(x + 34 + k * 20, y - 156, 3, 0, TAU);
    ctx.fill();
  }
  glow(ctx, x + 170, y - 90, 160, P.lamp, open ? 0.35 : 0.2);
  // a band on the stand: a drum and two players
  ctx.fillStyle = T('#c83a3a');
  ctx.beginPath();
  ctx.arc(x + 130, y - 40, 14, 0, TAU);
  ctx.fill();
  ctx.fillStyle = T('#f4ece0');
  ctx.beginPath();
  ctx.arc(x + 130, y - 40, 9, 0, TAU);
  ctx.fill();
  for (const bx of [180, 230]) {
    const bob = Math.abs(Math.sin(t * 4 + bx)) * 2;
    ctx.fillStyle = T('#2a1a2a');
    ctx.fillRect(bx + x - 4, y - 64 - bob, 8, 40);
    ctx.beginPath();
    ctx.arc(bx + x, y - 70 - bob, 6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#f0c030');
    ctx.fillRect(bx + x + 4, y - 58 - bob, 14, 3);
  }
  // the show: lots of bursts once everyone is in, a few before
  const n = open ? 6 : 2;
  for (let k = 0; k < n; k++) {
    const f = fract(t * 0.32 + k / n);
    const fx = x + 120 + ((k * 97) % 420);
    const fy = y - 300 - ((k * 53) % 120);
    const c = CANDY[k % CANDY.length];
    if (f < 0.2) {
      ctx.fillStyle = alpha('#fff0c0', 0.9);
      ctx.fillRect(fx, y - 40 - (f / 0.2) * (y - 40 - fy), 2, 6);
    } else {
      const p = (f - 0.2) / 0.8;
      for (let j = 0; j < 16; j++) {
        const a = (j * TAU) / 16;
        ctx.fillStyle = alpha(c, 1 - p);
        ctx.fillRect(fx + Math.cos(a) * p * 70, fy + Math.sin(a) * p * 70 + p * p * 30, 3, 3);
      }
      glow(ctx, fx, fy, 80 * p, c, 0.25 * (1 - p));
    }
  }
  crowd(ctx, x + 340, y - 2, 8, T, 26);
}

export const FINALES = { fireworknight: drawPierFinale };
