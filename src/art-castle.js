// Chapter 15 world art: ground, pits, props, rollers and the banquet on the battlements. Same
// contract as art.js (world coordinates, tone function T applied to every colour).

import { hash } from './rng.js';
import { rr, vg, backPost, edgeShade } from './art.js';
import { body, topBand, grit, pavers, waterPit, darkPit, crate, glow, ball, crowd } from './art-kit.js';
import { mix, alpha, TAU, fract } from './util.js';

/** Big squared blocks of castle masonry in the ground body. */
function masonry(ctx, s, sx0, sx1, col, w = 34, h = 18, depth = 110) {
  ctx.fillStyle = col;
  for (let r = 0; r * h < depth; r++) {
    const y = s.y + 10 + r * h;
    ctx.fillRect(sx0, y, sx1 - sx0, 1.4);
    const off = r % 2 ? w / 2 : 0;
    for (let x = Math.floor((sx0 - off) / w) * w + off; x < sx1; x += w) if (x >= sx0) ctx.fillRect(x, y, 1.4, h);
  }
}

// ---------------------------------------------------------------- ground

export const SEG = {
  castlegate(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    masonry(ctx, s, sx0, sx1, alpha('#000000', 0.18));
    pavers(ctx, s, sx0, sx1, T, G.top2, G.top, alpha('#2a2018', 0.5), 14, 6, 2);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.45));
  },
  joust(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    grit(ctx, s, sx0, sx1, alpha('#1a1208', 0.35), 13, 90);
    topBand(ctx, s, sx0, sx1, T, G, 10, 3);
    // hoof prints churned into the turf
    ctx.fillStyle = alpha('#3a2a18', 0.35);
    for (let x = Math.floor(sx0 / 23) * 23; x < sx1; x += 23) if (x > sx0 + 2 && x < sx1 - 6 && hash(x) > 0.5) ctx.fillRect(x, s.y + 3, 5, 2);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  enchantedwood(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 130);
    grit(ctx, s, sx0, sx1, alpha('#c8ff90', 0.12), 19, 100);
    topBand(ctx, s, sx0, sx1, T, G, 9, 2.4);
    // tiny glowing specks in the moss
    for (let x = Math.floor(sx0 / 31) * 31; x < sx1; x += 31) {
      if (x < sx0 + 4 || x > sx1 - 4 || hash(x) < 0.6) continue;
      ctx.fillStyle = alpha('#e0ffb0', 0.5 + 0.4 * Math.sin(t * 3 + x));
      ctx.fillRect(x, s.y + 1, 2, 2);
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
  moat(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 110);
    masonry(ctx, s, sx0, sx1, alpha('#000000', 0.2), 30, 16);
    topBand(ctx, s, sx0, sx1, T, G, 8, 1.4);
    // moss on the wet stones
    ctx.fillStyle = alpha('#5a8a3a', 0.6);
    for (let x = Math.floor(sx0 / 11) * 11; x < sx1; x += 11) if (x > sx0 && x < sx1 - 8 && hash(x) > 0.55) ctx.fillRect(x, s.y - 1, 8, 2.4);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.45));
  },
  greathall(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 110);
    // wide floorboards with rushes strewn on top
    ctx.fillStyle = vg(ctx, s.y, s.y + 12, T(G.top2), T(G.top));
    ctx.fillRect(sx0, s.y, sx1 - sx0, 12);
    ctx.fillStyle = alpha('#2a1808', 0.5);
    for (let x = Math.floor(sx0 / 60) * 60; x < sx1; x += 60) if (x >= sx0) ctx.fillRect(x, s.y, 1.4, 12);
    ctx.fillRect(sx0, s.y + 12, sx1 - sx0, 1.4);
    ctx.fillStyle = alpha('#d8c070', 0.6);
    for (let x = Math.floor(sx0 / 7) * 7; x < sx1; x += 7) if (x > sx0 && x < sx1 - 8 && hash(x) > 0.6) ctx.fillRect(x, s.y - 1, 7, 1.2);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
  battlements(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 130);
    masonry(ctx, s, sx0, sx1, alpha('#000000', 0.25), 40, 20, 130);
    pavers(ctx, s, sx0, sx1, T, G.top2, G.top, alpha('#000000', 0.4), 30, 8, 1);
    ctx.fillStyle = alpha('#ffb060', 0.12);
    ctx.fillRect(sx0, s.y, sx1 - sx0, 2);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.55));
  },
};

/** Pits for the chapter 15 terrains. Returns false when the terrain is not one of ours. */
export function pit(ctx, terr, P, T, a, b, bottom, t) {
  if (terr === 'moat') {
    // the moat itself, dark green-blue, a lily pad or two
    const top = Math.max(a.y, b.y) + 1;
    ctx.fillStyle = vg(ctx, top, bottom, T(mix(P.ground.body, '#000000', 0.3)), T(P.ground.deep));
    ctx.fillRect(a.x1, top, b.x0 - a.x1, bottom - top);
    waterPit(ctx, T, a, b, bottom, t, 26, mix(P.water, '#1a3a2a', 0.3), '#ffd0a0');
  } else if (terr === 'enchantedwood') {
    // a hollow full of green glow
    darkPit(ctx, T, P, a, b, bottom, 160);
    glow(ctx, (a.x1 + b.x0) / 2, Math.max(a.y, b.y) + 80, 60, '#b0ff80', 0.18);
  } else if (terr === 'castlegate' || terr === 'joust' || terr === 'greathall' || terr === 'battlements') {
    darkPit(ctx, T, P, a, b, bottom, 140);
  } else return false;
  return true;
}

// ---------------------------------------------------------------- props

export const OB = {
  // ---------- Castle Gate
  hayCart(ctx, o, T) {
    const { x, y, w, h } = o;
    // a hay cart with its shafts down, piled high: jump on top
    ctx.fillStyle = T('#6a4a2a');
    ctx.fillRect(x, y + h * 0.5, w, h * 0.22);
    ctx.fillRect(x + w - 2, y + h * 0.62, 16, 3);
    ctx.fillStyle = vg(ctx, y, y + h * 0.55, T('#f0d070'), T('#c8a040'));
    ctx.beginPath();
    ctx.moveTo(x - 2, y + h * 0.52);
    ctx.quadraticCurveTo(x + w / 2, y - h * 0.15, x + w + 2, y + h * 0.52);
    ctx.fill();
    ctx.strokeStyle = alpha('#8a6a20', 0.6);
    ctx.lineWidth = 1;
    for (let k = 0; k < 8; k++) {
      const sx = x + 6 + hash(o.seed + k) * (w - 12);
      ctx.beginPath();
      ctx.moveTo(sx, y + h * 0.15);
      ctx.lineTo(sx + 4, y + h * 0.48);
      ctx.stroke();
    }
    ctx.fillStyle = T('#3a2a1a');
    ctx.beginPath();
    ctx.arc(x + w * 0.3, y + h - 8, 8, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#8a6a4a');
    ctx.beginPath();
    ctx.arc(x + w * 0.3, y + h - 8, 3, 0, TAU);
    ctx.fill();
  },
  thistleBed(ctx, o, T) {
    const { x, y, w, h } = o;
    // a clump of purple thistles growing by the road, prickly all over: jump them
    ctx.strokeStyle = T('#4a6a3a');
    ctx.lineWidth = 2;
    for (let k = 0; k < 6; k++) {
      const sx = x + 5 + k * ((w - 10) / 5);
      const sh = h * (0.55 + hash(o.seed + k) * 0.45);
      ctx.beginPath();
      ctx.moveTo(sx, y + h);
      ctx.lineTo(sx + (hash(k) - 0.5) * 6, y + h - sh);
      ctx.stroke();
      ctx.fillStyle = T('#4a6a3a');
      ctx.beginPath();
      ctx.ellipse(sx, y + h - sh + 6, 5, 6, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = T('#a050c0');
      ctx.beginPath();
      ctx.moveTo(sx - 5, y + h - sh + 3);
      ctx.lineTo(sx, y + h - sh - 6);
      ctx.lineTo(sx + 5, y + h - sh + 3);
      ctx.fill();
      ctx.fillStyle = T('#6a8a4a');
      for (let j = 0; j < 3; j++) ctx.fillRect(sx - 7 + j * 6, y + h - sh * 0.5 + j * 3, 5, 1.4);
    }
  },
  portcullis(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // the gatehouse arch with the portcullis wound nearly all the way up: slide under its spikes
    ctx.fillStyle = vg(ctx, y - 160, y + h, T('#a89c88'), T('#6a6052'));
    ctx.fillRect(x - 24, y - 160, w + 48, 160 + h * 0.3);
    ctx.fillStyle = alpha('#000000', 0.18);
    for (let r = 0; r < 8; r++) ctx.fillRect(x - 24, y - 160 + r * 20, w + 48, 1.4);
    ctx.fillStyle = T('#2a2420');
    for (let k = 0; k <= 8; k++) ctx.fillRect(x + k * (w / 8) - 2, y - 20, 4, h + 10);
    for (let r = 0; r < 3; r++) ctx.fillRect(x, y - 16 + r * 14, w, 3);
    for (let k = 0; k <= 8; k++) {
      ctx.beginPath();
      ctx.moveTo(x + k * (w / 8) - 3, y + h - 10);
      ctx.lineTo(x + k * (w / 8), y + h - 2);
      ctx.lineTo(x + k * (w / 8) + 3, y + h - 10);
      ctx.fill();
    }
    ctx.fillStyle = alpha(P.light, 0.4);
    ctx.fillRect(x - 24, y - 160, w + 48, 2);
  },
  gatehouseWall(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a stretch of wall with merlons along the top: climb it and run along
    ctx.fillStyle = vg(ctx, y, y + h, T('#b8ac98'), T('#6a6052'));
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = alpha('#000000', 0.2);
    for (let r = 1; r < 5; r++) {
      ctx.fillRect(x, y + (r * h) / 5, w, 1.4);
      for (let k = r % 2 ? 14 : 0; k < w; k += 28) ctx.fillRect(x + k, y + ((r - 1) * h) / 5, 1.4, h / 5);
    }
    ctx.fillStyle = T('#2a2420');
    rr(ctx, x + w / 2 - 6, y + h * 0.35, 12, 22, 6);
    ctx.fill();
    ctx.fillStyle = alpha(P.light, 0.5);
    ctx.fillRect(x, y, w, 2);
  },

  // ---------- Jousting Fair
  strawStack(ctx, o, T) {
    const { x, y, w, h } = o;
    // straw bales stacked as a target for the archers, a painted ring on the front
    for (const [bx, by, bw, bh] of [[0, 0.5, 0.55, 0.5], [0.5, 0.5, 0.5, 0.5], [0.2, 0, 0.6, 0.5]]) {
      ctx.fillStyle = vg(ctx, y + h * by, y + h * (by + bh), T('#f0d070'), T('#b89030'));
      rr(ctx, x + w * bx, y + h * by, w * bw, h * bh, 3);
      ctx.fill();
      ctx.fillStyle = alpha('#8a6a20', 0.5);
      ctx.fillRect(x + w * bx + 3, y + h * (by + bh * 0.3), w * bw - 6, 1.2);
      ctx.fillRect(x + w * bx + 3, y + h * (by + bh * 0.7), w * bw - 6, 1.2);
    }
    for (const [r, c] of [[9, '#ffffff'], [6, '#c83a3a'], [3, '#f0c030']]) {
      ctx.fillStyle = T(c);
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h * 0.25, r, 0, TAU);
      ctx.fill();
    }
  },
  lanceRack(ctx, o, T) {
    const { x, y, w, h } = o;
    // a rack of striped lances stood on end, points up: jump them
    ctx.fillStyle = T('#6a4a2a');
    ctx.fillRect(x, y + h * 0.6, w, 4);
    ctx.fillRect(x + 2, y + h * 0.6, 4, h * 0.4);
    ctx.fillRect(x + w - 6, y + h * 0.6, 4, h * 0.4);
    const cols = ['#c83a3a', '#3a6ab0', '#f0c030', '#2a8a5a'];
    for (let k = 0; k < 5; k++) {
      const lx = x + 6 + k * ((w - 12) / 4);
      const lh = h * (0.8 + hash(o.seed + k) * 0.2);
      ctx.fillStyle = T('#f4ece0');
      ctx.beginPath();
      ctx.moveTo(lx - 3, y + h);
      ctx.lineTo(lx - 2, y + h - lh + 6);
      ctx.lineTo(lx, y + h - lh);
      ctx.lineTo(lx + 2, y + h - lh + 6);
      ctx.lineTo(lx + 3, y + h);
      ctx.fill();
      ctx.fillStyle = T(cols[k % cols.length]);
      for (let j = 0; j < 4; j++) ctx.fillRect(lx - 2.5, y + h - lh * 0.85 + j * (lh * 0.2), 5, lh * 0.08);
    }
  },
  bannerArch(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // an arch of poles with heraldic banners hanging from the crossbar: slide under them
    backPost(ctx, x + 3, y - 40, o.ground, 6, T('#5a3a2a'));
    backPost(ctx, x + w - 3, y - 40, o.ground, 6, T('#5a3a2a'));
    ctx.fillStyle = T('#6a4a2a');
    ctx.fillRect(x - 6, y - 4, w + 12, 6);
    const cols = [['#c83a3a', '#f0c030'], ['#3a6ab0', '#ffffff'], ['#2a8a5a', '#f0c030'], ['#8a3ab0', '#ffffff']];
    const n = 4;
    for (let k = 0; k < n; k++) {
      const bw = w / n - 6;
      const bx = x + 3 + k * (w / n);
      const sw = Math.sin(t * 3 + k) * 2;
      ctx.fillStyle = T(cols[k][0]);
      ctx.beginPath();
      ctx.moveTo(bx, y + 2);
      ctx.lineTo(bx + bw, y + 2);
      ctx.lineTo(bx + bw + sw, y + h);
      ctx.lineTo(bx + bw / 2 + sw, y + h - 8);
      ctx.lineTo(bx + sw, y + h);
      ctx.fill();
      ctx.fillStyle = T(cols[k][1]);
      ctx.fillRect(bx + bw / 2 - 3 + sw / 2, y + 8, 6, h - 22);
    }
    void P;
  },
  standTent(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a square pavilion with a flat wooden roof for the judges: climb it
    const cols = ['#c83a3a', '#f4ece0'];
    for (let k = 0; k < 8; k++) {
      ctx.fillStyle = vg(ctx, y + 14, y + h, T(cols[k % 2]), T(mix(cols[k % 2], '#000000', 0.25)));
      ctx.fillRect(x + (k * w) / 8, y + 14, w / 8 + 0.5, h - 14);
    }
    ctx.fillStyle = T('#c83a3a');
    for (let k = 0; k < 8; k++) {
      ctx.beginPath();
      ctx.arc(x + w / 16 + (k * w) / 8, y + 14, w / 16, 0, Math.PI);
      ctx.fill();
    }
    ctx.fillStyle = vg(ctx, y, y + 14, T('#a8845a'), T('#6a4a2a'));
    ctx.fillRect(x - 4, y, w + 8, 14);
    ctx.fillStyle = T('#2a1a10');
    ctx.fillRect(x + w * 0.42, y + h * 0.45, w * 0.16, h * 0.55);
    ctx.fillStyle = alpha(P.light, 0.5);
    ctx.fillRect(x - 4, y, w + 8, 2);
  },

  // ---------- Enchanted Wood
  toadstoolRing(ctx, o, T) {
    const { x, y, w, h } = o;
    // a fairy ring of fat toadstools, one big enough to stand on
    for (let k = 0; k < 4; k++) {
      const tx = x + 8 + k * ((w - 16) / 3);
      const th = h * (k === 1 ? 1 : 0.55 + hash(o.seed + k) * 0.25);
      ctx.fillStyle = T('#f4ecd8');
      ctx.fillRect(tx - 4, y + h - th * 0.7, 8, th * 0.7);
      ctx.fillStyle = vg(ctx, y + h - th, y + h - th * 0.6, T('#e84a3a'), T('#a82a1a'));
      ctx.beginPath();
      ctx.ellipse(tx, y + h - th * 0.68, k === 1 ? w * 0.3 : 12, th * 0.32, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = T('#ffffff');
      for (let j = 0; j < 3; j++) {
        ctx.beginPath();
        ctx.arc(tx - 6 + j * 6, y + h - th * 0.84 + (j % 2) * 4, 1.8, 0, TAU);
        ctx.fill();
      }
    }
  },
  bramblePatch(ctx, o, T) {
    const { x, y, w, h } = o;
    // a tangle of brambles with blackberries on it, thorns everywhere: jump it
    ctx.strokeStyle = T('#5a3a3a');
    ctx.lineWidth = 2;
    for (let k = 0; k < 7; k++) {
      ctx.beginPath();
      ctx.moveTo(x + hash(o.seed + k) * w, y + h);
      ctx.bezierCurveTo(x + hash(k * 3) * w, y - 4, x + hash(k * 5) * w, y + h * 0.2, x + hash(k * 7 + o.seed) * w, y + h * 0.6);
      ctx.stroke();
    }
    ctx.fillStyle = T('#3a6a2a');
    for (let k = 0; k < 10; k++) {
      ctx.beginPath();
      ctx.ellipse(x + hash(o.seed + k * 11) * w, y + h * 0.2 + hash(k * 13) * h * 0.7, 5, 3, hash(k) * 3, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = T('#2a1a3a');
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      ctx.arc(x + 6 + hash(o.seed + k * 17) * (w - 12), y + h * 0.3 + hash(k * 19) * h * 0.5, 2.6, 0, TAU);
      ctx.fill();
    }
  },
  archRoots(ctx, o, T) {
    const { x, y, w, h } = o;
    // two trees whose roots have grown together into an arch over the path: slide under it
    ctx.fillStyle = vg(ctx, y - 200, y + h, T('#4a3a2a'), T('#2a2014'));
    ctx.fillRect(x - 30, y - 220, 30, 220 + h);
    ctx.fillRect(x + w, y - 220, 30, 220 + h);
    ctx.beginPath();
    ctx.moveTo(x - 4, y + h);
    ctx.bezierCurveTo(x + w * 0.2, y + h * 0.2, x + w * 0.8, y + h * 0.2, x + w + 4, y + h);
    ctx.lineTo(x + w + 4, y - 20);
    ctx.lineTo(x - 4, y - 20);
    ctx.fill();
    ctx.strokeStyle = T('#5a4a32');
    ctx.lineWidth = 3;
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.moveTo(x + k * (w / 3), y - 10);
      ctx.quadraticCurveTo(x + k * (w / 3) + 10, y + h * 0.4, x + k * (w / 3) - 4, y + h * 0.75);
      ctx.stroke();
    }
    ctx.fillStyle = T('#3a6a2a');
    for (let k = 0; k < 8; k++) ctx.fillRect(x + hash(o.seed + k) * w, y - 10 + hash(k) * 10, 8, 4);
  },
  hollowStump(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a vast old stump, moss on top, a round door and a lit window in the side: climb it
    ctx.fillStyle = vg(ctx, y, y + h, T('#7a5a3a'), T('#3a2a1a'));
    ctx.beginPath();
    ctx.moveTo(x - 8, y + h);
    ctx.quadraticCurveTo(x + 2, y + h * 0.7, x + 4, y + 6);
    ctx.lineTo(x + w - 4, y + 6);
    ctx.quadraticCurveTo(x + w - 2, y + h * 0.7, x + w + 8, y + h);
    ctx.fill();
    ctx.strokeStyle = alpha('#2a1a0a', 0.4);
    ctx.lineWidth = 1.4;
    for (let k = 1; k < 6; k++) {
      ctx.beginPath();
      ctx.moveTo(x + (k * w) / 6, y + 8);
      ctx.lineTo(x + (k * w) / 6 + (hash(k) - 0.5) * 6, y + h);
      ctx.stroke();
    }
    ctx.fillStyle = T('#5a8a3a');
    ctx.fillRect(x + 2, y, w - 4, 8);
    ctx.fillStyle = T('#a8402a');
    ctx.beginPath();
    ctx.arc(x + w * 0.3, y + h - 14, 14, Math.PI, 0);
    ctx.fillRect(x + w * 0.3 - 14, y + h - 14, 28, 14);
    ctx.fill();
    ctx.fillStyle = T('#ffd890');
    ctx.beginPath();
    ctx.arc(x + w * 0.7, y + h * 0.4, 8, 0, TAU);
    ctx.fill();
    glow(ctx, x + w * 0.7, y + h * 0.4, 30, P.lamp, 0.3);
  },

  // ---------- The Moat
  mossyBlock(ctx, o, T) {
    const { x, y, w, h } = o;
    // a fallen block of castle stone, green with moss
    ctx.fillStyle = vg(ctx, y, y + h, T('#948a80'), T('#4a4440'));
    rr(ctx, x, y, w, h, 4);
    ctx.fill();
    ctx.fillStyle = alpha('#000000', 0.2);
    ctx.fillRect(x, y + h / 2, w, 1.4);
    ctx.fillRect(x + w / 2, y, 1.4, h / 2);
    ctx.fillStyle = T('#5a8a3a');
    ctx.beginPath();
    ctx.moveTo(x, y + 6);
    ctx.quadraticCurveTo(x + w / 2, y - 3, x + w, y + 4);
    ctx.lineTo(x + w, y + 9);
    ctx.quadraticCurveTo(x + w * 0.6, y + 5, x, y + 12);
    ctx.fill();
  },
  reedSpikes(ctx, o, T) {
    const { x, y, w, h } = o;
    // a stand of sharp-leaved reeds and bulrushes at the water's edge: jump them
    for (let k = 0; k < 12; k++) {
      const rx = x + 2 + k * ((w - 4) / 11);
      const rh = h * (0.5 + hash(o.seed + k) * 0.5);
      ctx.fillStyle = T(k % 2 ? '#6a8a3a' : '#4a6a2a');
      ctx.beginPath();
      ctx.moveTo(rx - 2.4, y + h);
      ctx.lineTo(rx + (hash(k) - 0.5) * 5, y + h - rh);
      ctx.lineTo(rx + 2.4, y + h);
      ctx.fill();
      if (k % 4 === 1) {
        ctx.fillStyle = T('#6a4020');
        rr(ctx, rx - 2.4, y + h - rh + 4, 5, 12, 2.4);
        ctx.fill();
      }
    }
  },
  chainBridge(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // the drawbridge half raised on its chains, the end hanging over the path: slide under it
    ctx.strokeStyle = T('#3a3a40');
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 200);
    ctx.lineTo(x + w * 0.9, y + h * 0.3);
    ctx.moveTo(x + 10, y - 200);
    ctx.lineTo(x + w, y + h * 0.4);
    ctx.stroke();
    ctx.save();
    ctx.translate(x - 20, y - 120);
    ctx.rotate(0.62);
    ctx.fillStyle = vg(ctx, 0, 30, T('#8a6a48'), T('#4a3420'));
    ctx.fillRect(0, 0, w * 1.4, 24);
    ctx.fillStyle = alpha('#000000', 0.25);
    for (let k = 1; k < 8; k++) ctx.fillRect((k * w * 1.4) / 8, 0, 1.4, 24);
    ctx.fillStyle = T('#3a3a40');
    ctx.fillRect(0, 4, w * 1.4, 3);
    ctx.fillRect(0, 17, w * 1.4, 3);
    ctx.restore();
    void P;
  },
  towerBase(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // the round foot of a corner tower, rising out of the moat: climb it
    ctx.fillStyle = vg(ctx, y, y + h, T('#948a80'), T('#3e3634'));
    ctx.beginPath();
    ctx.moveTo(x - 6, y + h);
    ctx.lineTo(x, y + 8);
    ctx.lineTo(x + w, y + 8);
    ctx.lineTo(x + w + 6, y + h);
    ctx.fill();
    ctx.fillStyle = T('#7a7068');
    for (let k = 0; k < w; k += 20) ctx.fillRect(x + k, y, 12, 10);
    ctx.fillStyle = alpha('#000000', 0.2);
    for (let r = 1; r < 4; r++) ctx.fillRect(x, y + 8 + (r * (h - 8)) / 4, w, 1.4);
    ctx.fillStyle = alpha('#5a8a3a', 0.7);
    ctx.fillRect(x - 6, y + h - 10, w + 12, 10);
    ctx.fillStyle = T('#141018');
    ctx.fillRect(x + w / 2 - 3, y + h * 0.35, 6, 18);
    ctx.fillStyle = alpha(P.light, 0.4);
    ctx.fillRect(x, y, w, 2);
  },

  // ---------- The Great Hall
  feastBench(ctx, o, T) {
    const { x, y, w, h } = o;
    // a heavy oak bench, a cushion and a forgotten lute on it
    ctx.fillStyle = vg(ctx, y + h * 0.3, y + h, T('#8a6a48'), T('#4a3420'));
    ctx.fillRect(x, y + h * 0.3, w, h * 0.18);
    ctx.fillRect(x + 4, y + h * 0.45, 6, h * 0.55);
    ctx.fillRect(x + w - 10, y + h * 0.45, 6, h * 0.55);
    ctx.fillStyle = T('#8a2a3a');
    rr(ctx, x + 4, y + h * 0.15, w * 0.45, h * 0.18, 4);
    ctx.fill();
    ctx.fillStyle = T('#c8904a');
    ctx.beginPath();
    ctx.ellipse(x + w * 0.72, y + h * 0.18, 9, 7, 0, 0, TAU);
    ctx.fill();
    ctx.fillRect(x + w * 0.72, y + h * 0.12, 18, 3);
  },
  candleRow(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a row of tall candles in iron holders across the floor: jump them, do not touch
    ctx.fillStyle = T('#2a2420');
    ctx.fillRect(x, y + h - 4, w, 4);
    for (let k = 0; k < 5; k++) {
      const cx = x + 6 + k * ((w - 12) / 4);
      const ch = h * (0.55 + hash(o.seed + k) * 0.3);
      ctx.fillStyle = T('#f4ecd0');
      ctx.fillRect(cx - 3, y + h - ch, 6, ch - 4);
      ctx.fillStyle = alpha('#ffffff', 0.4);
      ctx.fillRect(cx - 3, y + h - ch, 1.4, ch - 4);
      const fl = Math.sin(t * 12 + k * 1.7) * 1.2;
      ctx.fillStyle = T('#ffb040');
      ctx.beginPath();
      ctx.ellipse(cx + fl * 0.4, y + h - ch - 6, 2.6, 6 + fl, 0, 0, TAU);
      ctx.fill();
      glow(ctx, cx, y + h - ch - 6, 18, P.lamp, 0.4);
    }
  },
  chandelier(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a great iron wheel of candles hung low on its chain: slide under it
    ctx.strokeStyle = T('#2a2420');
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y - 300);
    ctx.lineTo(x + w / 2, y);
    ctx.moveTo(x + w / 2, y - 20);
    ctx.lineTo(x + 4, y + h * 0.5);
    ctx.moveTo(x + w / 2, y - 20);
    ctx.lineTo(x + w - 4, y + h * 0.5);
    ctx.stroke();
    ctx.fillStyle = T('#2a2420');
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h * 0.6, w / 2, h * 0.3, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#4a3a2a');
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h * 0.55, w / 2 - 6, h * 0.18, 0, 0, TAU);
    ctx.fill();
    for (let k = 0; k < 7; k++) {
      const cx = x + 8 + k * ((w - 16) / 6);
      ctx.fillStyle = T('#f4ecd0');
      ctx.fillRect(cx - 2, y + h * 0.15, 4, h * 0.35);
      ctx.fillStyle = T('#ffb040');
      ctx.beginPath();
      ctx.ellipse(cx, y + h * 0.08, 2, 4 + Math.sin(t * 11 + k) * 0.8, 0, 0, TAU);
      ctx.fill();
    }
    glow(ctx, x + w / 2, y, w * 0.7, P.lamp, 0.3);
  },
  feastTable(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // the high table, set for the banquet: a roast, a pie, jugs, apples, all on top for climbing over
    ctx.fillStyle = vg(ctx, y + 12, y + h, T('#a87a48'), T('#4a3020'));
    ctx.fillRect(x, y + 12, w, 10);
    ctx.fillRect(x + 6, y + 20, 10, h - 20);
    ctx.fillRect(x + w - 16, y + 20, 10, h - 20);
    ctx.fillStyle = T('#e8dcc0');
    ctx.fillRect(x - 4, y + 10, w + 8, 6);
    ctx.fillRect(x - 4, y + 10, 4, 26);
    ctx.fillRect(x + w, y + 10, 4, 26);
    ctx.fillStyle = T('#a85a2a');
    ctx.beginPath();
    ctx.ellipse(x + w * 0.3, y + 6, 20, 10, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = T('#d8a050');
    ctx.beginPath();
    ctx.ellipse(x + w * 0.6, y + 8, 14, 8, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = T('#c83a3a');
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.arc(x + w * 0.8 + k * 7, y + 7, 3.4, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = T('#8a8a98');
    ctx.fillRect(x + w * 0.12, y - 6, 8, 16);
    ctx.fillStyle = alpha(P.light, 0.4);
    ctx.fillRect(x - 4, y + 10, w + 8, 1.4);
  },

  // ---------- The Battlements
  cannonballs(ctx, o, T) {
    const { x, y, w, h } = o;
    // an old pyramid of cannonballs, long since used for nothing but sitting on
    const r = Math.min(w / 8, h / 5.2);
    const rows = [4, 3, 2, 1];
    rows.forEach((n, row) => {
      for (let k = 0; k < n; k++) {
        const bx = x + w / 2 + (k - (n - 1) / 2) * r * 2;
        const by = y + h - r - row * r * 1.7;
        ctx.fillStyle = vg(ctx, by - r, by + r, T('#5a5a64'), T('#1a1a20'));
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, TAU);
        ctx.fill();
        ctx.fillStyle = alpha('#ffffff', 0.2);
        ctx.beginPath();
        ctx.arc(bx - r * 0.35, by - r * 0.35, r * 0.25, 0, TAU);
        ctx.fill();
      }
    });
  },
  torchBraziers(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // two iron fire baskets on short legs, flames dancing: jump them
    for (const k of [0, 1]) {
      const bx = x + w * (0.25 + k * 0.5);
      ctx.fillStyle = T('#2a2420');
      ctx.fillRect(bx - 1.5, y + h * 0.5, 3, h * 0.5);
      ctx.fillRect(bx - 8, y + h - 2, 16, 2);
      ctx.beginPath();
      ctx.moveTo(bx - 12, y + h * 0.3);
      ctx.lineTo(bx + 12, y + h * 0.3);
      ctx.lineTo(bx + 6, y + h * 0.55);
      ctx.lineTo(bx - 6, y + h * 0.55);
      ctx.fill();
      glow(ctx, bx, y + h * 0.2, 40, P.lamp, 0.45);
      for (let j = 0; j < 4; j++) {
        const f = fract(t * 1.8 + j / 4 + k * 0.3);
        ctx.fillStyle = j % 2 ? T('#ffc850') : T('#ff7a2a');
        ctx.beginPath();
        ctx.ellipse(bx + Math.sin(j * 2 + t * 4) * 4, y + h * 0.28 - f * h * 0.35, 6 - f * 4, 9 - f * 4, 0, 0, TAU);
        ctx.fill();
      }
    }
  },
  bannerPole(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a long banner pole leaned across between two merlons, the banner hanging down: slide under it
    ctx.fillStyle = T('#5a3a2a');
    ctx.fillRect(x - 20, y, w + 40, 6);
    ctx.fillStyle = T('#4a4654');
    ctx.fillRect(x - 30, y - 10, 24, o.ground - y + 10);
    ctx.fillRect(x + w + 6, y - 10, 24, o.ground - y + 10);
    const sw = Math.sin(t * 2) * 2;
    ctx.fillStyle = T('#c83a3a');
    ctx.beginPath();
    ctx.moveTo(x + w * 0.2, y + 6);
    ctx.lineTo(x + w * 0.8, y + 6);
    ctx.lineTo(x + w * 0.8 + sw, y + h);
    ctx.lineTo(x + w * 0.5 + sw, y + h - 10);
    ctx.lineTo(x + w * 0.2 + sw, y + h);
    ctx.fill();
    ctx.fillStyle = T('#f0c030');
    ctx.beginPath();
    ctx.moveTo(x + w * 0.5 + sw / 2, y + 12);
    ctx.lineTo(x + w * 0.42 + sw / 2, y + h * 0.5);
    ctx.lineTo(x + w * 0.58 + sw / 2, y + h * 0.5);
    ctx.fill();
    void P;
  },
  turret(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a squat turret on the wall walk, flat roofed, an arrow slit glowing: climb it
    ctx.fillStyle = vg(ctx, y, y + h, T('#82788a'), T('#2a2632'));
    ctx.fillRect(x, y + 10, w, h - 10);
    ctx.fillStyle = T('#6a6474');
    for (let k = 0; k < w; k += 22) ctx.fillRect(x + k, y, 13, 12);
    ctx.fillStyle = alpha('#000000', 0.25);
    for (let r = 1; r < 4; r++) ctx.fillRect(x, y + 10 + (r * (h - 10)) / 4, w, 1.4);
    ctx.fillStyle = T('#ffc870');
    ctx.fillRect(x + w / 2 - 2.4, y + h * 0.35, 4.8, 18);
    glow(ctx, x + w / 2, y + h * 0.45, 24, P.lamp, 0.35);
    ctx.fillStyle = alpha(P.light, 0.4);
    ctx.fillRect(x, y, w, 2);
  },
};

// ---------------------------------------------------------------- rollers

export function roller(ctx, m, r, T, P) {
  if (m.skin === 'oxcartWheel') {
    // a wooden cart wheel that came off on the hill, rolling down to meet you
    ctx.strokeStyle = T('#4a3420');
    ctx.lineWidth = Math.max(2, r * 0.2);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.88, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = Math.max(1.4, r * 0.1);
    for (let k = 0; k < 8; k++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos((k * TAU) / 8) * r * 0.85, Math.sin((k * TAU) / 8) * r * 0.85);
      ctx.stroke();
    }
    ctx.fillStyle = T('#6a4a2a');
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.2, 0, TAU);
    ctx.fill();
  } else if (m.skin === 'shieldRoll') {
    // a round painted shield bowling along on its rim
    ball(ctx, r, T, '#e84a3a', '#8a1a1a');
    ctx.fillStyle = T('#f0c030');
    ctx.fillRect(-r * 0.12, -r, r * 0.24, r * 2);
    ctx.fillRect(-r, -r * 0.12, r * 2, r * 0.24);
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.25, 0, TAU);
    ctx.fill();
  } else if (m.skin === 'rollingAcorn') {
    // an acorn the size of a pumpkin, cap and all
    ball(ctx, r, T, '#c8904a', '#7a4a1a');
    ctx.fillStyle = T('#5a3a1a');
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.02, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
    ctx.fillStyle = alpha('#2a1a0a', 0.4);
    for (let k = 0; k < 6; k++) ctx.fillRect(-r * 0.7 + k * r * 0.25, -r * 0.7, 2, r * 0.3);
  } else if (m.skin === 'woodenBucket') {
    // a well bucket on its side, rolling and slopping
    ctx.fillStyle = vg(ctx, -r, r, T('#a8845a'), T('#5a3a20'));
    rr(ctx, -r, -r * 0.75, r * 2, r * 1.5, r * 0.3);
    ctx.fill();
    ctx.fillStyle = T('#3a3a40');
    ctx.fillRect(-r * 0.6, -r * 0.75, r * 0.14, r * 1.5);
    ctx.fillRect(r * 0.45, -r * 0.75, r * 0.14, r * 1.5);
  } else if (m.skin === 'rollingCheese') {
    // a whole wheel of cheese escaping from the kitchen
    ball(ctx, r, T, '#ffe080', '#d8a030');
    ctx.fillStyle = T('#f0c050');
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, -0.4, 0.4);
    ctx.fill();
    ctx.fillStyle = alpha('#a87010', 0.45);
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.arc(Math.cos(k * 1.9) * r * 0.55, Math.sin(k * 2.7) * r * 0.55, r * 0.12, 0, TAU);
      ctx.fill();
    }
  } else if (m.skin === 'rollingCrown') {
    // somebody's golden crown, rolling along the wall walk on its rim
    glow(ctx, 0, 0, r * 1.8, '#ffd870', 0.3);
    ctx.fillStyle = vg(ctx, -r, r, T('#ffe080'), T('#b88010'));
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = (k * TAU) / 10;
      const rad = k % 2 ? r * 0.7 : r;
      ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = T('#c83a3a');
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.3, 0, TAU);
    ctx.fill();
  } else return false;
  void P;
  return true;
}

export const DECOR = {};

// ---------------------------------------------------------------- foreground

export function foreground(g, kind, x, H, rng) {
  if (kind === 'castlegate' || kind === 'joust') {
    // a fence post and a tuft of long grass close to the lens
    g.fillRect(x - 5, H - 120, 10, 120);
    g.beginPath();
    g.moveTo(x + 20, H);
    g.quadraticCurveTo(x + 30, H - 80 - rng() * 30, x + 50, H - 90);
    g.lineTo(x + 40, H);
    g.fill();
  } else if (kind === 'enchantedwood') {
    // a twisted root arching right past
    g.beginPath();
    g.moveTo(x - 60, H);
    g.bezierCurveTo(x - 40, H - 160 - rng() * 60, x + 40, H - 160, x + 60, H);
    g.lineTo(x + 40, H);
    g.bezierCurveTo(x + 20, H - 120, x - 20, H - 120, x - 40, H);
    g.fill();
  } else if (kind === 'moat') {
    // bulrushes
    for (let k = 0; k < 5; k++) g.fillRect(x + k * 9, H - 100 - rng() * 60, 3, 200);
  } else if (kind === 'greathall') {
    // a stone pillar
    g.fillRect(x - 30, 0, 60, H);
  } else if (kind === 'battlements') {
    // a merlon
    g.fillRect(x - 40, H - 140, 80, 140);
  } else return false;
  return true;
}

// ---------------------------------------------------------------- finale

/** The banquet on top of the tallest tower: a long table, lanterns, minstrels, everyone waiting. */
function drawBanquet(ctx, x, y, T, P, t, open) {
  // strings of lanterns between two flagpoles
  ctx.fillStyle = T('#3a3040');
  ctx.fillRect(x + 10, y - 200, 4, 200);
  ctx.fillRect(x + 680, y - 200, 4, 200);
  ctx.strokeStyle = T('#2a2430');
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x + 12, y - 190);
  ctx.quadraticCurveTo(x + 346, y - 120, x + 682, y - 190);
  ctx.stroke();
  for (let k = 0; k < 14; k++) {
    const f = (k + 0.5) / 14;
    const lx = x + 12 + f * 670;
    const ly = y - 190 + Math.sin(f * Math.PI) * 35 + 6;
    ctx.fillStyle = ['#ffb040', '#ff7050', '#ffd870'][k % 3];
    rr(ctx, lx - 5, ly, 10, 14, 4);
    ctx.fill();
    glow(ctx, lx, ly + 7, 24, P.lamp, open ? 0.45 : 0.25);
  }
  // the long table, candles and a great pie
  ctx.fillStyle = vg(ctx, y - 40, y, T('#a87a48'), T('#4a3020'));
  ctx.fillRect(x + 160, y - 40, 380, 10);
  ctx.fillRect(x + 170, y - 30, 10, 30);
  ctx.fillRect(x + 520, y - 30, 10, 30);
  ctx.fillStyle = T('#e8dcc0');
  ctx.fillRect(x + 156, y - 44, 388, 6);
  ctx.fillStyle = T('#d8a050');
  ctx.beginPath();
  ctx.ellipse(x + 350, y - 46, 30, 16, 0, Math.PI, 0);
  ctx.fill();
  for (let k = 0; k < 6; k++) {
    const cx = x + 190 + k * 64;
    ctx.fillStyle = T('#f4ecd0');
    ctx.fillRect(cx - 2, y - 64, 4, 20);
    ctx.fillStyle = '#ffb040';
    ctx.beginPath();
    ctx.ellipse(cx, y - 68, 2.4, 5 + Math.sin(t * 11 + k), 0, 0, TAU);
    ctx.fill();
  }
  // fireworks going up over the valley, once the gate is open
  if (open) {
    for (let k = 0; k < 3; k++) {
      const f = fract(t * 0.35 + k / 3);
      const fx = x + 200 + k * 160;
      const fy = y - 260 - k * 30;
      const cols = ['#ffd870', '#ff7a9a', '#9ad8ff'];
      for (let j = 0; j < 12; j++) {
        const a = (j * TAU) / 12;
        ctx.fillStyle = alpha(cols[k], 1 - f);
        ctx.fillRect(fx + Math.cos(a) * f * 60, fy + Math.sin(a) * f * 60 + f * f * 20, 3, 3);
      }
    }
  }
  crowd(ctx, x + 570, y - 2, 6, T, 26);
}

export const FINALES = { battlements: drawBanquet };
