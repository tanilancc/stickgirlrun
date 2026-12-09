// Chapter 17 world art: ground, pits, props, rollers and the lighthouse party. Same contract as
// art.js (world coordinates, tone function T applied to every colour).

import { hash } from './rng.js';
import { rr, vg, backPost, edgeShade } from './art.js';
import { body, topBand, grit, pavers, waterPit, glow, ball, crowd } from './art-kit.js';
import { mix, alpha, TAU, fract } from './util.js';

/** Bits of shell and coral scattered along the top of the sand. */
function shells(ctx, s, sx0, sx1, step, cols) {
  for (let x = Math.floor(sx0 / step) * step; x < sx1; x += step) {
    if (x < sx0 + 2 || x > sx1 - 6 || hash(x) < 0.55) continue;
    ctx.fillStyle = cols[Math.floor(hash(x * 3) * cols.length)];
    ctx.fillRect(x, s.y + 1 + hash(x * 7) * 4, 3, 2);
  }
}

// ---------------------------------------------------------------- ground

export const SEG = {
  atoll(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 110);
    grit(ctx, s, sx0, sx1, alpha('#8a7448', 0.25), 11, 90);
    topBand(ctx, s, sx0, sx1, T, G, 8, 2);
    shells(ctx, s, sx0, sx1, 13, [alpha('#ffb0a0', 0.8), alpha('#ffffff', 0.8), alpha('#f0d0a0', 0.8)]);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.3));
  },
  outrigger(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 110);
    grit(ctx, s, sx0, sx1, alpha('#8a6e40', 0.25), 12, 90);
    topBand(ctx, s, sx0, sx1, T, G, 8, 2);
    // footprints from the crowd
    ctx.fillStyle = alpha('#8a6e40', 0.3);
    for (let x = Math.floor(sx0 / 19) * 19; x < sx1; x += 19) if (x > sx0 + 2 && x < sx1 - 6 && hash(x) > 0.5) ctx.fillRect(x, s.y + 2 + (x % 2) * 2, 4, 2);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.32));
  },
  volcanolagoon(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    grit(ctx, s, sx0, sx1, alpha('#8a8a90', 0.25), 9, 100);
    topBand(ctx, s, sx0, sx1, T, G, 8, 2);
    // glints in the black sand
    for (let x = Math.floor(sx0 / 11) * 11; x < sx1; x += 11) {
      if (x < sx0 + 2 || x > sx1 - 3 || hash(x) < 0.7) continue;
      ctx.fillStyle = alpha('#ffffff', 0.3 + 0.3 * Math.sin(t * 2 + x));
      ctx.fillRect(x, s.y + 1 + hash(x * 3) * 3, 1.4, 1.4);
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
  turtlebeach(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 110);
    grit(ctx, s, sx0, sx1, alpha('#6a5040', 0.25), 11, 90);
    topBand(ctx, s, sx0, sx1, T, G, 8, 2);
    // little flipper tracks running to the sea
    ctx.fillStyle = alpha('#6a5040', 0.35);
    for (let x = Math.floor(sx0 / 41) * 41; x < sx1; x += 41) {
      if (x < sx0 + 2 || x > sx1 - 14) continue;
      for (let k = 0; k < 4; k++) ctx.fillRect(x + k * 3, s.y + 2 + (k % 2) * 3, 2, 1.4);
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.38));
  },
  stiltmarket(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    // a boardwalk: planks on top, open stilts underneath
    ctx.fillStyle = vg(ctx, s.y, s.y + 16, T(G.top2), T(G.body));
    ctx.fillRect(sx0, s.y, sx1 - sx0, 16);
    ctx.fillStyle = alpha('#000000', 0.35);
    for (let x = Math.floor(sx0 / 22) * 22; x < sx1; x += 22) if (x >= sx0) ctx.fillRect(x, s.y, 1.4, 16);
    ctx.fillStyle = T(G.deep);
    for (let x = Math.floor(sx0 / 48) * 48 + 10; x < sx1 - 6; x += 48) if (x >= sx0) ctx.fillRect(x, s.y + 16, 7, bottom - s.y - 16);
    ctx.fillStyle = alpha('#ffd890', 0.14);
    ctx.fillRect(sx0, s.y, sx1 - sx0, 2);
    edgeShade(ctx, s, sx0, sx1, s.y + 16, openL, openR, alpha('#000000', 0.45));
  },
  lastlight(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    pavers(ctx, s, sx0, sx1, T, G.top2, G.top, alpha('#000000', 0.4), 26, 7, 1);
    grit(ctx, s, sx0, sx1, alpha('#c8d4ff', 0.06), 13, 90);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.55));
  },
};

/** Pits for the chapter 17 terrains: sea water in every gap. Returns false when not ours. */
export function pit(ctx, terr, P, T, a, b, bottom, t) {
  const W = { atoll: 26, outrigger: 26, volcanolagoon: 26, turtlebeach: 24, stiltmarket: 30, lastlight: 30 }[terr];
  if (!W) return false;
  const top = Math.max(a.y, b.y) + 1;
  ctx.fillStyle = vg(ctx, top, bottom, T(mix(P.water, '#000000', 0.3)), T(mix(P.water, '#000000', 0.7)));
  ctx.fillRect(a.x1, top, b.x0 - a.x1, bottom - top);
  waterPit(ctx, T, a, b, bottom, t, W, P.water, P.seaGlint || '#ffffff');
  return true;
}

// ---------------------------------------------------------------- props

export const OB = {
  // ---------- Coral Atoll
  coralHead(ctx, o, T) {
    const { x, y, w, h } = o;
    // a dome of brain coral washed up dry and bleached: jump on it
    ctx.fillStyle = vg(ctx, y, y + h, T('#f4e8d8'), T('#c8b498'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.quadraticCurveTo(x, y, x + w / 2, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + h);
    ctx.fill();
    ctx.strokeStyle = alpha('#8a7458', 0.4);
    ctx.lineWidth = 1.2;
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      for (let xx = x + 8; xx < x + w - 8; xx += 4) ctx.lineTo(xx, y + 8 + k * (h / 5) + Math.sin(xx * 0.5 + k) * 2);
      ctx.stroke();
    }
  },
  urchinBed(ctx, o, T) {
    const { x, y, w, h } = o;
    // a rock pool full of black sea urchins, all spines: jump over
    ctx.fillStyle = T('#5a6a6a');
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h, w / 2, h * 0.28, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = T('#1a1420');
    ctx.lineWidth = 1.2;
    for (let k = 0; k < 4; k++) {
      const cx = x + w * (0.18 + k * 0.21);
      const cy = y + h - 8 - (k % 2) * 4;
      const r = h * (0.5 + hash(o.seed + k) * 0.2);
      ctx.beginPath();
      for (let j = 0; j < 14; j++) {
        const a = Math.PI + (j / 13) * Math.PI;
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r);
      }
      ctx.stroke();
      ctx.fillStyle = T('#2a1a30');
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, TAU);
      ctx.fill();
    }
  },
  palmFrond(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a leaning palm trunk, its fronds hanging right across the path: slide under
    ctx.strokeStyle = T('#8a6a44');
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(x + w + 60, o.ground);
    ctx.quadraticCurveTo(x + w + 30, y - 60, x + w * 0.6, y - 20);
    ctx.stroke();
    ctx.strokeStyle = T('#3a8a3a');
    ctx.lineWidth = 4;
    for (let k = 0; k < 7; k++) {
      const ex = x + (k * w) / 6;
      const sw = Math.sin(t * 2 + k) * 2;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.6, y - 20);
      ctx.quadraticCurveTo((x + w * 0.6 + ex) / 2, y - 26, ex + sw, y + h * (0.6 + (k % 2) * 0.35));
      ctx.stroke();
    }
    ctx.fillStyle = T('#6a4a20');
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.arc(x + w * 0.6 - 6 + k * 6, y - 14, 5, 0, TAU);
      ctx.fill();
    }
    void P;
  },
  coralBlock(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a block of old coral rock, pitted all over, with a little pool on top: climb it
    ctx.fillStyle = vg(ctx, y, y + h, T('#e8dcc4'), T('#a89878'));
    rr(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.fillStyle = alpha('#6a5a40', 0.3);
    for (let k = 0; k < 14; k++) {
      ctx.beginPath();
      ctx.arc(x + 8 + hash(o.seed + k) * (w - 16), y + 10 + hash(k * 7 + o.seed) * (h - 20), 2 + hash(k) * 3, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = T('#5ac8d0');
    ctx.fillRect(x + w * 0.3, y + 2, w * 0.3, 3);
    ctx.fillStyle = alpha(P.light, 0.4);
    ctx.fillRect(x + 8, y, w - 16, 2);
  },

  // ---------- Outrigger Race
  canoeHull(ctx, o, T) {
    const { x, y, w, h } = o;
    // a canoe pulled up on the sand, upside down: jump on its keel
    ctx.fillStyle = vg(ctx, y, y + h, T('#a85a30'), T('#5a2a14'));
    ctx.beginPath();
    ctx.moveTo(x - 6, y + h);
    ctx.quadraticCurveTo(x, y + h * 0.2, x + w / 2, y + h * 0.2);
    ctx.quadraticCurveTo(x + w, y + h * 0.2, x + w + 6, y + h);
    ctx.fill();
    ctx.fillStyle = T('#f0e0c0');
    for (let k = 0; k < 5; k++) ctx.fillRect(x + 8 + k * ((w - 20) / 4), y + h * 0.45, 5, 5);
    ctx.fillStyle = alpha('#ffffff', 0.25);
    ctx.fillRect(x + w * 0.2, y + h * 0.22, w * 0.6, 2);
  },
  paddleRack(ctx, o, T) {
    const { x, y, w, h } = o;
    // paddles stuck blade-up in the sand in a row: jump over
    for (let k = 0; k < 5; k++) {
      const px = x + 4 + (k * (w - 8)) / 4;
      const lean = (k - 2) * 2;
      ctx.fillStyle = T('#8a5a30');
      ctx.fillRect(px - 1.5 + lean / 2, y + h * 0.4, 3, h * 0.6);
      ctx.fillStyle = T(['#c83a2a', '#f0c030', '#2a6ab0'][k % 3]);
      ctx.beginPath();
      ctx.ellipse(px + lean, y + h * 0.25, 5, h * 0.25, lean * 0.03, 0, TAU);
      ctx.fill();
    }
  },
  sailBoom(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a sail drying on its boom between two poles: slide under
    backPost(ctx, x + 3, y - 30, o.ground, 5, T('#6a4a2a'));
    backPost(ctx, x + w - 3, y - 30, o.ground, 5, T('#6a4a2a'));
    ctx.fillStyle = T('#5a3a20');
    ctx.fillRect(x - 4, y, w + 8, 5);
    ctx.fillStyle = T('#f4ece0');
    ctx.beginPath();
    ctx.moveTo(x, y + 4);
    for (let k = 0; k <= 6; k++) ctx.lineTo(x + (k * w) / 6, y + h - 4 + Math.sin(t * 3 + k) * 2);
    ctx.lineTo(x + w, y + 4);
    ctx.fill();
    ctx.fillStyle = alpha('#c83a2a', 0.8);
    ctx.fillRect(x, y + h * 0.45, w, 4);
    void P;
  },
  boatShed(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a canoe shed of poles and thatch: climb its low roof
    ctx.fillStyle = T('#5a3a20');
    for (const f of [0.08, 0.5, 0.92]) ctx.fillRect(x + w * f - 3, y + 10, 6, h - 10);
    ctx.fillStyle = vg(ctx, y, y + 20, T('#d8b060'), T('#9a7a30'));
    ctx.beginPath();
    ctx.moveTo(x - 10, y + 22);
    ctx.lineTo(x + 6, y);
    ctx.lineTo(x + w - 6, y);
    ctx.lineTo(x + w + 10, y + 22);
    ctx.fill();
    ctx.fillStyle = alpha('#5a4010', 0.4);
    for (let k = 0; k < w / 6; k++) ctx.fillRect(x - 6 + k * 6, y + 14, 1.4, 8);
    ctx.fillStyle = T('#a85a30');
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h * 0.72, w * 0.4, 8, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = alpha(P.light, 0.35);
    ctx.fillRect(x + 6, y, w - 12, 2);
  },

  // ---------- Volcano Lagoon
  lavaRocks(ctx, o, T) {
    const { x, y, w, h } = o;
    // a heap of old cooled lava, black and bubbly: jump on it
    ctx.fillStyle = vg(ctx, y, y + h, T('#4a4a50'), T('#1a1a1e'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + 6, y + h * 0.3);
    ctx.lineTo(x + w * 0.35, y);
    ctx.lineTo(x + w * 0.7, y + 4);
    ctx.lineTo(x + w - 4, y + h * 0.35);
    ctx.lineTo(x + w, y + h);
    ctx.fill();
    ctx.fillStyle = alpha('#000000', 0.4);
    for (let k = 0; k < 8; k++) {
      ctx.beginPath();
      ctx.arc(x + 8 + hash(o.seed + k) * (w - 16), y + 10 + hash(k * 3) * (h - 16), 2, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = alpha('#ffffff', 0.2);
    ctx.fillRect(x + w * 0.35, y, w * 0.3, 2);
  },
  sulphurVent(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a yellow-crusted vent hissing out hot steam: jump over
    ctx.fillStyle = T('#d8c040');
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h, w / 2, h * 0.3, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = T('#2a2a20');
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h - 2, w * 0.18, 4, 0, 0, TAU);
    ctx.fill();
    for (let k = 0; k < 5; k++) {
      const f = fract(t * 1.2 + k / 5);
      ctx.fillStyle = `rgba(255,255,240,${0.55 * (1 - f)})`;
      ctx.beginPath();
      ctx.arc(x + w / 2 + Math.sin(k * 2 + t * 3) * 6, y + h - 6 - f * h * 0.9, 6 + f * 10, 0, TAU);
      ctx.fill();
    }
    void P;
  },
  vineSwing(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a curtain of jungle vines hanging from a big branch: slide under
    ctx.fillStyle = T('#4a3a24');
    ctx.fillRect(x - 20, y - 14, w + 40, 12);
    ctx.strokeStyle = T('#3a7a2a');
    ctx.lineWidth = 2.4;
    for (let k = 0; k < 10; k++) {
      const vx = x + (k * w) / 9;
      const sw = Math.sin(t * 1.6 + k) * 3;
      ctx.beginPath();
      ctx.moveTo(vx, y - 4);
      ctx.quadraticCurveTo(vx + sw, y + h * 0.5, vx + sw * 1.5, y + h * (0.7 + (k % 3) * 0.15));
      ctx.stroke();
    }
    ctx.fillStyle = T('#5aa040');
    for (let k = 0; k < 14; k++) {
      ctx.beginPath();
      ctx.ellipse(x + hash(o.seed + k) * w, y + hash(k * 3) * h * 0.7, 5, 3, hash(k) * 3, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = T('#e83a5a');
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.arc(x + w * (0.2 + k * 0.3), y + h * 0.4, 3.4, 0, TAU);
      ctx.fill();
    }
    void P;
  },
  basaltColumn(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a clump of six-sided basalt columns, flat on top like steps: climb it
    const n = 4;
    for (let k = 0; k < n; k++) {
      const cx = x + (k * w) / n;
      const ch = h - (k === 0 || k === n - 1 ? 0 : 0);
      ctx.fillStyle = vg(ctx, y, y + h, T(k % 2 ? '#4a4a54' : '#5a5a64'), T('#1e1e24'));
      ctx.fillRect(cx + 1, y + (h - ch), w / n - 2, ch);
      ctx.fillStyle = T('#6a6a74');
      ctx.fillRect(cx + 1, y + (h - ch), w / n - 2, 4);
    }
    ctx.fillStyle = alpha('#000000', 0.25);
    for (let r = 1; r < 4; r++) ctx.fillRect(x, y + (r * h) / 4 + hash(o.seed + r) * 6, w, 1.4);
    ctx.fillStyle = alpha(P.light, 0.3);
    ctx.fillRect(x, y, w, 1.6);
  },

  // ---------- Turtle Beach
  turtleNest(ctx, o, T) {
    const { x, y, w, h } = o;
    // a nest mound roped off with a little sign (empty now, they have all gone): jump on it
    ctx.fillStyle = vg(ctx, y, y + h, T('#f0d4b4'), T('#b89878'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.quadraticCurveTo(x + w / 2, y - h * 0.15, x + w, y + h);
    ctx.fill();
    ctx.fillStyle = T('#8a6a4a');
    ctx.fillRect(x + w * 0.7, y - 6, 3, h * 0.5);
    ctx.fillStyle = T('#f4ece0');
    ctx.fillRect(x + w * 0.7 - 8, y - 12, 18, 10);
    ctx.fillStyle = T('#3a8a5a');
    ctx.beginPath();
    ctx.ellipse(x + w * 0.7 + 1, y - 7, 4, 2.6, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = alpha('#ffffff', 0.7);
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.arc(x + w * 0.25 + k * 6, y + h * 0.5 + (k % 2) * 3, 2.4, 0, TAU);
      ctx.fill();
    }
  },
  crabClaws(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a gang of big red crabs, claws up and snapping: jump over
    for (let k = 0; k < 3; k++) {
      const cx = x + w * (0.18 + k * 0.32);
      const cy = y + h - 8;
      const snap = Math.abs(Math.sin(t * 6 + k)) * 4;
      ctx.fillStyle = T('#d84a2a');
      ctx.beginPath();
      ctx.ellipse(cx, cy, 10, 6, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = T('#d84a2a');
      ctx.lineWidth = 2;
      for (const sd of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + sd * 6, cy - 2);
        ctx.lineTo(cx + sd * 10, cy - h * 0.6);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cx + sd * 10, cy - h * 0.6);
        ctx.lineTo(cx + sd * (12 + snap), cy - h * 0.85);
        ctx.moveTo(cx + sd * 10, cy - h * 0.6);
        ctx.lineTo(cx + sd * (6 - snap), cy - h * 0.85);
        ctx.stroke();
        for (let j = 0; j < 3; j++) {
          ctx.beginPath();
          ctx.moveTo(cx + sd * 6, cy + 2);
          ctx.lineTo(cx + sd * 14, cy + 4 + j * 2);
          ctx.stroke();
        }
      }
      ctx.fillStyle = T('#1a1a1a');
      ctx.fillRect(cx - 4, cy - 8, 2, 3);
      ctx.fillRect(cx + 2, cy - 8, 2, 3);
    }
    void P;
  },
  netLine(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a fishing net hung up to dry between two poles, floats along the top: slide under
    backPost(ctx, x + 3, y - 30, o.ground, 5, T('#6a5040'));
    backPost(ctx, x + w - 3, y - 30, o.ground, 5, T('#6a5040'));
    ctx.strokeStyle = T('#4a3a3a');
    ctx.lineWidth = 1;
    for (let k = 0; k <= 10; k++) {
      ctx.beginPath();
      ctx.moveTo(x + (k * w) / 10, y);
      ctx.lineTo(x + (k * w) / 10 + 6, y + h);
      ctx.stroke();
    }
    for (let r = 0; r <= 4; r++) {
      ctx.beginPath();
      ctx.moveTo(x, y + (r * h) / 4);
      ctx.lineTo(x + w + 6, y + (r * h) / 4);
      ctx.stroke();
    }
    ctx.fillStyle = T('#f08a30');
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      ctx.arc(x + 8 + (k * (w - 16)) / 5, y, 4, 0, TAU);
      ctx.fill();
    }
    void P;
  },
  nestingDune(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a tall dune held together by vines and grass: climb up over it
    ctx.fillStyle = vg(ctx, y, y + h, T('#f4dcc0'), T('#b89878'));
    ctx.beginPath();
    ctx.moveTo(x - 8, y + h);
    ctx.quadraticCurveTo(x, y, x + 20, y);
    ctx.lineTo(x + w - 20, y);
    ctx.quadraticCurveTo(x + w, y, x + w + 8, y + h);
    ctx.fill();
    ctx.strokeStyle = T('#7a9a4a');
    ctx.lineWidth = 1.6;
    for (let k = 0; k < 10; k++) {
      const gx = x + 14 + (k * (w - 28)) / 9;
      ctx.beginPath();
      ctx.moveTo(gx, y + 2);
      ctx.lineTo(gx + 4, y - 10 - hash(o.seed + k) * 8);
      ctx.stroke();
    }
    ctx.fillStyle = T('#e870b0');
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.arc(x + w * (0.2 + k * 0.2), y + h * 0.4 + (k % 2) * 10, 3, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = alpha(P.light, 0.35);
    ctx.fillRect(x + 20, y, w - 40, 2);
  },

  // ---------- Night Market
  fruitCrates(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // crates of mangoes and pineapples at a stall: jump on them
    ctx.fillStyle = vg(ctx, y + h * 0.3, y + h, T('#a87a48'), T('#5a3a20'));
    ctx.fillRect(x, y + h * 0.3, w, h * 0.7);
    ctx.fillStyle = alpha('#000000', 0.3);
    ctx.fillRect(x + w / 2 - 1, y + h * 0.3, 2, h * 0.7);
    ctx.fillRect(x, y + h * 0.62, w, 1.4);
    for (let k = 0; k < 6; k++) {
      ctx.fillStyle = T(k < 3 ? '#f0a030' : '#e8c830');
      ctx.beginPath();
      ctx.arc(x + 8 + k * ((w - 16) / 5), y + h * 0.3 - 2, 6, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = T('#3a8a3a');
    for (let k = 3; k < 6; k++) ctx.fillRect(x + 6 + k * ((w - 16) / 5), y + h * 0.3 - 14, 4, 6);
    glow(ctx, x + w / 2, y + h * 0.3, 30, P.lamp, 0.15);
  },
  fishHooks(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a rack of fish-hooks and spears left on the boards: jump over
    ctx.fillStyle = T('#5a3a20');
    ctx.fillRect(x, y + h - 6, w, 6);
    ctx.strokeStyle = T('#c8c8d0');
    ctx.lineWidth = 2;
    for (let k = 0; k < 6; k++) {
      const px = x + 6 + (k * (w - 12)) / 5;
      ctx.beginPath();
      ctx.moveTo(px, y + h - 6);
      ctx.lineTo(px, y + 4);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px, y + 4);
      ctx.lineTo(px - 4, y + 10);
      ctx.moveTo(px, y + 4);
      ctx.lineTo(px + 4, y + 10);
      ctx.stroke();
    }
    ctx.fillStyle = alpha(P.lamp, 0.4);
    for (let k = 0; k < 6; k++) ctx.fillRect(x + 5 + (k * (w - 12)) / 5, y + 4, 2, 2);
  },
  lanternLine(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a market awning with paper lanterns hanging below it: slide under
    backPost(ctx, x + 3, y - 40, o.ground, 5, T('#4a3020'));
    backPost(ctx, x + w - 3, y - 40, o.ground, 5, T('#4a3020'));
    const cols = ['#c83a3a', '#f4ece0'];
    for (let k = 0; k < 8; k++) {
      ctx.fillStyle = T(cols[k % 2]);
      ctx.fillRect(x - 6 + (k * (w + 12)) / 8, y, (w + 12) / 8 + 0.5, h * 0.4);
    }
    for (let k = 0; k < 5; k++) {
      const lx = x + 10 + (k * (w - 20)) / 4;
      const ly = y + h * 0.4 + 8 + Math.sin(t * 2 + k) * 1.4;
      const c = ['#ff7a5a', '#ffd060', '#ff5a8a'][k % 3];
      glow(ctx, lx, ly, 18, c, 0.4);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 5, h * 0.25, 0, 0, TAU);
      ctx.fill();
    }
    void P;
  },
  stallStack(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a stall stacked high with baskets and sacks under a lamp: climb on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#8a6a44'), T('#3a2a18'));
    ctx.fillRect(x, y + h * 0.3, w, h * 0.7);
    for (let k = 0; k < 4; k++) {
      ctx.fillStyle = T(['#c8a060', '#a8804a', '#d8b070', '#b89058'][k]);
      rr(ctx, x + 2 + (k * w) / 4, y, w / 4 - 4, h * 0.3 + 2, 6);
      ctx.fill();
      ctx.fillStyle = alpha('#3a2a10', 0.3);
      for (let j = 0; j < 3; j++) ctx.fillRect(x + 4 + (k * w) / 4, y + 5 + j * 7, w / 4 - 8, 1.2);
    }
    ctx.fillStyle = T('#ffd890');
    ctx.fillRect(x + w * 0.2, y + h * 0.5, w * 0.6, h * 0.2);
    glow(ctx, x + w / 2, y + h * 0.6, 50, P.lamp, 0.3);
    ctx.fillStyle = alpha(P.light, 0.3);
    ctx.fillRect(x + 4, y, w - 8, 2);
  },

  // ---------- The Last Lighthouse
  crayPots(ctx, o, T) {
    const { x, y, w, h } = o;
    // two cane cray pots stacked by the path: jump on them
    for (let k = 0; k < 2; k++) {
      const px = x + (k * w) / 2;
      ctx.fillStyle = vg(ctx, y, y + h, T('#c8a068'), T('#6a5030'));
      ctx.beginPath();
      ctx.moveTo(px + 2, y + h);
      ctx.lineTo(px + 6, y + 4);
      ctx.quadraticCurveTo(px + w / 4, y - 4, px + w / 2 - 6, y + 4);
      ctx.lineTo(px + w / 2 - 2, y + h);
      ctx.fill();
      ctx.strokeStyle = alpha('#3a2a10', 0.45);
      ctx.lineWidth = 1;
      for (let j = 1; j < 5; j++) {
        ctx.beginPath();
        ctx.moveTo(px + 4, y + (j * h) / 5);
        ctx.lineTo(px + w / 2 - 4, y + (j * h) / 5);
        ctx.stroke();
      }
      ctx.fillStyle = T('#1a1410');
      ctx.beginPath();
      ctx.ellipse(px + w / 4, y + 4, 5, 2.4, 0, 0, TAU);
      ctx.fill();
    }
  },
  barnacleRocks(ctx, o, T) {
    const { x, y, w, h } = o;
    // sharp rocks crusted with barnacles and mussels: jump over
    ctx.fillStyle = vg(ctx, y, y + h, T('#5a6070'), T('#22262e'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + w * 0.15, y + h * 0.2);
    ctx.lineTo(x + w * 0.3, y + h * 0.5);
    ctx.lineTo(x + w * 0.5, y);
    ctx.lineTo(x + w * 0.7, y + h * 0.4);
    ctx.lineTo(x + w * 0.85, y + h * 0.15);
    ctx.lineTo(x + w, y + h);
    ctx.fill();
    ctx.fillStyle = T('#d8d4c8');
    for (let k = 0; k < 12; k++) {
      ctx.beginPath();
      ctx.arc(x + 6 + hash(o.seed + k) * (w - 12), y + h * 0.5 + hash(k * 5) * h * 0.45, 1.8, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = T('#1a1a3a');
    for (let k = 0; k < 5; k++) ctx.fillRect(x + 8 + hash(k * 9 + o.seed) * (w - 16), y + h - 8, 5, 3);
  },
  signalFlags(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a line of signal flags strung across the headland path: slide under
    backPost(ctx, x + 3, y - 50, o.ground, 5, T('#d8dce8'));
    backPost(ctx, x + w - 3, y - 50, o.ground, 5, T('#d8dce8'));
    ctx.strokeStyle = T('#8a8a9a');
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.stroke();
    const n = Math.floor(w / 22);
    const pats = [['#f0c030', '#2a4ab0'], ['#c83a3a', '#ffffff'], ['#2a4ab0', '#ffffff'], ['#f0c030', '#c83a3a']];
    for (let k = 0; k < n; k++) {
      const fx = x + 4 + k * 22;
      const sw = Math.sin(t * 4 + k) * 1.5;
      const [a, b] = pats[k % 4];
      ctx.fillStyle = T(a);
      ctx.fillRect(fx + sw, y + 2, 16, h - 4);
      ctx.fillStyle = T(b);
      if (k % 2) ctx.fillRect(fx + sw + 5, y + 2, 6, h - 4);
      else ctx.fillRect(fx + sw, y + h / 2 - 3, 16, 6);
    }
    void P;
  },
  keeperHut(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // the keeper's whitewashed store hut with a red roof: climb on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#e8ecf4'), T('#8a909c'));
    ctx.fillRect(x, y + 12, w, h - 12);
    ctx.fillStyle = T('#a83a3a');
    ctx.beginPath();
    ctx.moveTo(x - 6, y + 14);
    ctx.lineTo(x + 10, y);
    ctx.lineTo(x + w - 10, y);
    ctx.lineTo(x + w + 6, y + 14);
    ctx.fill();
    ctx.fillStyle = T('#2a3a5a');
    ctx.fillRect(x + w * 0.6, y + h * 0.45, w * 0.2, h * 0.55);
    ctx.fillStyle = T('#ffd890');
    ctx.fillRect(x + w * 0.15, y + h * 0.4, w * 0.22, h * 0.22);
    glow(ctx, x + w * 0.26, y + h * 0.5, 40, P.lamp, 0.3);
    ctx.fillStyle = alpha(P.light, 0.3);
    ctx.fillRect(x + 10, y, w - 20, 2);
  },
};

// ---------------------------------------------------------------- rollers

export function roller(ctx, m, r, T, P) {
  if (m.skin === 'coconutRoll') {
    // a coconut dropped off a palm, rolling down the beach
    ball(ctx, r, T, '#8a5a30', '#3a2210');
    ctx.strokeStyle = alpha('#2a1408', 0.5);
    ctx.lineWidth = 1;
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      ctx.arc(0, 0, r * (0.4 + k * 0.1), k, k + 1.4);
      ctx.stroke();
    }
    ctx.fillStyle = T('#1a0a04');
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.arc(Math.cos(k * 2.1) * r * 0.3, Math.sin(k * 2.1) * r * 0.3, r * 0.1, 0, TAU);
      ctx.fill();
    }
  } else if (m.skin === 'floatBall') {
    // a big orange float off the race buoy line
    ball(ctx, r, T, '#ff8a3a', '#b84a10');
    ctx.fillStyle = T('#f4ece0');
    ctx.fillRect(-r, -r * 0.12, r * 2, r * 0.24);
  } else if (m.skin === 'pumiceRoll') {
    // a lump of pumice, light as air, bouncing down from the crater
    ball(ctx, r, T, '#c8c0b0', '#7a7468');
    ctx.fillStyle = alpha('#4a4438', 0.5);
    for (let k = 0; k < 9; k++) {
      ctx.beginPath();
      ctx.arc(Math.cos(k * 1.7) * r * 0.6, Math.sin(k * 2.3) * r * 0.6, r * 0.08, 0, TAU);
      ctx.fill();
    }
  } else if (m.skin === 'sandBucket') {
    // somebody's bucket, upside down, still full of sand, rolling
    ctx.fillStyle = vg(ctx, -r, r, T('#40a8e8'), T('#1a5a9a'));
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, -r);
    ctx.lineTo(r * 0.7, -r);
    ctx.lineTo(r * 0.95, r * 0.9);
    ctx.lineTo(-r * 0.95, r * 0.9);
    ctx.fill();
    ctx.fillStyle = T('#e8d0a8');
    ctx.fillRect(-r * 0.95, r * 0.6, r * 1.9, r * 0.3);
    ctx.strokeStyle = T('#f0c030');
    ctx.lineWidth = Math.max(1.2, r * 0.08);
    ctx.beginPath();
    ctx.arc(0, r * 0.2, r * 0.9, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else if (m.skin === 'mangoRoll') {
    // a ripe mango escaped from the fruit stall
    ctx.fillStyle = vg(ctx, -r, r, T('#ffb030'), T('#d84a20'));
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.05, r * 0.9, 0.3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#5aa030');
    ctx.beginPath();
    ctx.ellipse(r * 0.4, -r * 0.8, r * 0.3, r * 0.12, -0.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = alpha('#ffffff', 0.25);
    ctx.beginPath();
    ctx.ellipse(-r * 0.35, -r * 0.35, r * 0.25, r * 0.12, -0.5, 0, TAU);
    ctx.fill();
  } else if (m.skin === 'buoyRoll') {
    // a red and white mooring buoy rolling down the slipway
    ball(ctx, r, T, '#e84a3a', '#8a1a14');
    ctx.fillStyle = T('#f4f4f4');
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, -Math.PI / 4, Math.PI / 4);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, (3 * Math.PI) / 4, (5 * Math.PI) / 4);
    ctx.fill();
  } else return false;
  void P;
  return true;
}

export const DECOR = {};

// ---------------------------------------------------------------- foreground

export function foreground(g, kind, x, H, rng) {
  if (kind === 'atoll' || kind === 'outrigger' || kind === 'turtlebeach') {
    // a palm trunk leaning right through the shot
    g.beginPath();
    g.moveTo(x - 20, H);
    g.quadraticCurveTo(x + 10, H - 200, x + 90 + rng() * 40, H - 420);
    g.lineTo(x + 116, H - 410);
    g.quadraticCurveTo(x + 36, H - 200, x + 14, H);
    g.fill();
  } else if (kind === 'volcanolagoon') {
    // a big monstera leaf
    g.beginPath();
    g.ellipse(x, H - 40, 70, 110 + rng() * 30, 0.4, 0, TAU);
    g.fill();
  } else if (kind === 'stiltmarket') {
    // a stilt post
    g.fillRect(x - 16, 0, 32, H);
  } else if (kind === 'lastlight') {
    // a boulder
    g.beginPath();
    g.ellipse(x, H, 90, 60 + rng() * 30, 0, Math.PI, 0);
    g.fill();
  } else return false;
  return true;
}

// ---------------------------------------------------------------- finale

/** The lighthouse at the end of the headland, lit for the last time, and every island there. */
function drawLighthouseParty(ctx, x, y, T, P, t, open) {
  // the tower: white with red bands, a gallery and a lamp room
  const tx = x + 150;
  ctx.fillStyle = vg(ctx, y - 300, y, T('#f0f2f8'), T('#8a909c'));
  ctx.beginPath();
  ctx.moveTo(tx - 40, y);
  ctx.lineTo(tx - 26, y - 280);
  ctx.lineTo(tx + 26, y - 280);
  ctx.lineTo(tx + 40, y);
  ctx.fill();
  ctx.fillStyle = T('#c83a3a');
  for (let k = 0; k < 3; k++) {
    const yb = y - 60 - k * 80;
    const half = 40 - ((y - yb) / 280) * 14;
    ctx.fillRect(tx - half, yb - 30, half * 2, 30);
  }
  ctx.fillStyle = T('#2a2a34');
  ctx.fillRect(tx - 34, y - 286, 68, 6);
  ctx.fillRect(tx - 22, y - 322, 44, 36);
  ctx.beginPath();
  ctx.moveTo(tx - 26, y - 322);
  ctx.lineTo(tx, y - 348);
  ctx.lineTo(tx + 26, y - 322);
  ctx.fill();
  // the lamp, with a sweeping beam once the last runner is in
  const lit = open ? 1 : 0.5;
  ctx.fillStyle = '#fff4c8';
  ctx.fillRect(tx - 16, y - 318, 32, 28);
  glow(ctx, tx, y - 304, 90, '#fff0b0', 0.5 * lit);
  if (open) {
    const th = t * 1.1;
    const dir = Math.sin(th) > 0 ? 1 : -1;
    const len = 700 * Math.abs(Math.sin(th));
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(tx, 0, tx + dir * len, 0);
    g.addColorStop(0, 'rgba(255,240,190,0.4)');
    g.addColorStop(1, 'rgba(255,240,190,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(tx, y - 304);
    ctx.lineTo(tx + dir * len, y - 340);
    ctx.lineTo(tx + dir * len, y - 268);
    ctx.fill();
    ctx.restore();
  }
  // the door, bunting from the gallery down to a flagpole, a table of food
  ctx.fillStyle = T('#2a3a5a');
  rr(ctx, tx - 10, y - 34, 20, 34, 8);
  ctx.fill();
  ctx.fillStyle = T('#d8dce8');
  ctx.fillRect(x + 460, y - 180, 4, 180);
  for (let k = 0; k < 12; k++) {
    const f = (k + 0.5) / 12;
    const bx = tx + 34 + f * (x + 460 - tx - 34);
    const by = y - 284 + f * 104 + Math.sin(f * Math.PI) * 30;
    ctx.fillStyle = ['#f0c030', '#c83a3a', '#2a6ab0', '#ffffff'][k % 4];
    ctx.beginPath();
    ctx.moveTo(bx - 5, by);
    ctx.lineTo(bx + 5, by);
    ctx.lineTo(bx, by + 10);
    ctx.fill();
  }
  ctx.fillStyle = vg(ctx, y - 34, y, T('#a87a48'), T('#4a3020'));
  ctx.fillRect(x + 240, y - 30, 180, 8);
  ctx.fillRect(x + 250, y - 22, 6, 22);
  ctx.fillRect(x + 404, y - 22, 6, 22);
  for (let k = 0; k < 5; k++) {
    ctx.fillStyle = T(['#f0a030', '#e8c830', '#d84a2a', '#5aa040', '#ffffff'][k]);
    ctx.beginPath();
    ctx.ellipse(x + 270 + k * 32, y - 34, 10, 5, 0, Math.PI, 0);
    ctx.fill();
  }
  for (let k = 0; k < 4; k++) {
    const lx = x + 250 + k * 50;
    glow(ctx, lx, y - 60, 22, P.lamp, open ? 0.45 : 0.3);
    ctx.fillStyle = '#ffd890';
    ctx.fillRect(lx - 3, y - 64, 6, 8);
  }
  // fireflies of sparklers once everyone is in
  if (open) {
    for (let k = 0; k < 10; k++) {
      const f = fract(t * 0.7 + k / 10);
      ctx.fillStyle = alpha('#fff0a0', 1 - f);
      ctx.fillRect(x + 480 + Math.cos(k * 2.4) * f * 40, y - 70 + Math.sin(k * 2.4) * f * 40, 2, 2);
    }
  }
  crowd(ctx, x + 490, y - 2, 6, T, 26);
}

export const FINALES = { lastlight: drawLighthouseParty };
