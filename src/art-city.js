// Chapter 13 world art: ground, pits, props, rollers and the party at the top of the tower. Same
// contract as art.js (world coordinates, tone function T applied to every colour).

import { hash } from './rng.js';
import { rr, vg, blades, backPost, edgeShade } from './art.js';
import { body, topBand, pavers, grit, darkPit, crate, glow, ball, crowd } from './art-kit.js';
import { mix, alpha, TAU, fract } from './util.js';

// ---------------------------------------------------------------- ground

export const SEG = {
  flowermarket(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 130);
    // cobbles: little rounded stones in rows
    pavers(ctx, s, sx0, sx1, T, G.top2, G.top, alpha('#2a2020', 0.45), 14, 7, 2);
    grit(ctx, s, sx0, sx1, alpha('#f0d8d0', 0.15), 23, 90);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  citypark(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    grit(ctx, s, sx0, sx1, alpha('#c8b088', 0.2), 21, 90);
    topBand(ctx, s, sx0, sx1, T, G, 10, 1.5);
    blades(ctx, s, sx0, sx1, T(G.top2), 2, 5, 5.3);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  subway(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    pavers(ctx, s, sx0, sx1, T, G.top2, G.top, alpha('#2a2a2a', 0.35), 24, 9, 1);
    // the platform edge: a yellow strip with raised dots
    ctx.fillStyle = T('#e8c040');
    ctx.fillRect(sx0, s.y + 9, sx1 - sx0, 4);
    ctx.fillStyle = T('#c8a030');
    for (let x = Math.floor(sx0 / 6) * 6; x < sx1; x += 6) ctx.fillRect(x, s.y + 10, 2, 2);
    // white tiles down the platform face
    ctx.fillStyle = alpha('#ffffff', 0.06);
    for (let y = s.y + 20; y < s.y + 90; y += 10) ctx.fillRect(sx0, y, sx1 - sx0, 1);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
  buildsite(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    grit(ctx, s, sx0, sx1, alpha('#3a2a1a', 0.35), 13, 100);
    // scaffold boards laid over the mud
    ctx.fillStyle = vg(ctx, s.y, s.y + 8, T('#c8a068'), T('#8a6a40'));
    ctx.fillRect(sx0, s.y, sx1 - sx0, 8);
    ctx.fillStyle = alpha('#2a1a0a', 0.5);
    for (let x = Math.floor(sx0 / 90) * 90; x < sx1; x += 90) ctx.fillRect(x, s.y, 1.5, 8);
    ctx.fillStyle = T('#8a8a90');
    for (let x = Math.floor(sx0 / 90) * 90 + 6; x < sx1; x += 90) ctx.fillRect(x, s.y + 3, 3, 3);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  highrise(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    // the tower itself under the roof: windows all the way down, catching the sunset
    ctx.fillStyle = vg(ctx, s.y, s.y + 200, T(G.body), T(G.deep));
    ctx.fillRect(sx0, s.y, sx1 - sx0, bottom - s.y);
    for (let y = s.y + 24; y < bottom; y += 22) {
      for (let x = Math.floor(sx0 / 20) * 20 + 4; x < sx1 - 8; x += 20) {
        if (x < sx0 + 4) continue;
        ctx.fillStyle = hash(x * 1.7 + y) < 0.5 ? alpha('#ffb070', 0.35) : alpha('#000000', 0.25);
        ctx.fillRect(x, y, 10, 12);
      }
    }
    // gravel roof and a parapet coping
    ctx.fillStyle = T(G.top);
    ctx.fillRect(sx0, s.y, sx1 - sx0, 10);
    grit(ctx, { y: s.y - 12 }, sx0, sx1, alpha('#000000', 0.25), 7, 6);
    ctx.fillStyle = T(G.top2);
    ctx.fillRect(sx0, s.y, sx1 - sx0, 2);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
  towertop(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 110);
    pavers(ctx, s, sx0, sx1, T, G.top2, G.top, alpha('#0a0a14', 0.5), 40, 8, 1);
    // a strip of little floor lights along the deck
    for (let x = Math.floor(sx0 / 48) * 48 + 20; x < sx1; x += 48) {
      if (x < sx0 + 2 || x > sx1 - 4) continue;
      ctx.fillStyle = '#ffe0a0';
      ctx.fillRect(x, s.y + 12, 3, 2);
      glow(ctx, x + 1.5, s.y + 13, 8, '#ffd890', 0.3);
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
};

/** Pits for the chapter 13 terrains. Returns false when the terrain is not one of ours. */
export function pit(ctx, terr, P, T, a, b, bottom, t) {
  if (terr === 'subway') {
    // down on the tracks: the rails shine, and the third rail has its cover on
    darkPit(ctx, T, P, a, b, bottom, 60);
    const top = Math.max(a.y, b.y) + 1;
    ctx.fillStyle = alpha('#d8d8e0', 0.5);
    ctx.fillRect(a.x1, top + 60, b.x0 - a.x1, 2);
    ctx.fillRect(a.x1, top + 72, b.x0 - a.x1, 2);
  } else if (terr === 'highrise' || terr === 'towertop') {
    // the gap between two towers: the street a very long way down, its lights twinkling
    const top = Math.max(a.y, b.y) + 1;
    ctx.fillStyle = vg(ctx, top, bottom, T(mix(P.mid, '#000000', 0.3)), T(mix(P.near, '#000000', 0.6)));
    ctx.fillRect(a.x1, top, b.x0 - a.x1, bottom - top);
    for (let k = 0; k < 6; k++) {
      const x = a.x1 + hash(k + a.x1) * (b.x0 - a.x1);
      ctx.fillStyle = alpha('#ffd890', 0.25 + 0.2 * Math.sin(t * 2 + k));
      ctx.fillRect(x, top + 160 + k * 14, 2, 2);
    }
  } else if (terr === 'flowermarket' || terr === 'citypark' || terr === 'buildsite') {
    darkPit(ctx, T, P, a, b, bottom, 140);
  } else return false;
  return true;
}

// ---------------------------------------------------------------- props

export const OB = {
  // ---------- Flower Market
  flowerBuckets(ctx, o, T) {
    const { x, y, w, h } = o;
    // zinc buckets crammed with tulips, roses and sunflowers
    const cols = ['#e84a6a', '#f0c040', '#f4ece0', '#d85a2a', '#a85ac8'];
    for (let k = 0; k < 3; k++) {
      const bx = x + k * (w / 3);
      const bw = w / 3 - 2;
      ctx.fillStyle = vg(ctx, y + h * 0.45, y + h, T('#b8c0c8'), T('#6a7078'));
      ctx.beginPath();
      ctx.moveTo(bx, y + h * 0.45);
      ctx.lineTo(bx + bw, y + h * 0.45);
      ctx.lineTo(bx + bw - 3, y + h);
      ctx.lineTo(bx + 3, y + h);
      ctx.fill();
      for (let f = 0; f < 5; f++) {
        const fx = bx + 3 + f * ((bw - 6) / 4);
        const fy = y + hash(o.seed + k * 7 + f) * h * 0.2;
        ctx.strokeStyle = T('#3a7a3a');
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(fx, y + h * 0.45);
        ctx.lineTo(fx, fy + 4);
        ctx.stroke();
        ctx.fillStyle = T(cols[(k + f) % cols.length]);
        ctx.beginPath();
        ctx.arc(fx, fy + 3, 4, 0, TAU);
        ctx.fill();
      }
    }
  },
  thornyRoses(ctx, o, T) {
    const { x, y, w, h } = o;
    // a wheelbarrow of cut rose stems, thorns and all: jump it
    ctx.fillStyle = T('#3a3a40');
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.5);
    ctx.lineTo(x + w * 0.85, y + h * 0.5);
    ctx.lineTo(x + w * 0.7, y + h * 0.85);
    ctx.lineTo(x + w * 0.15, y + h * 0.85);
    ctx.fill();
    ctx.fillStyle = T('#1a1a1e');
    ctx.beginPath();
    ctx.arc(x + w * 0.42, y + h - 5, 5, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = T('#2a5a2a');
    ctx.lineWidth = 1.4;
    for (let k = 0; k < 9; k++) {
      const sx = x + 6 + k * ((w * 0.75) / 9);
      const top = y + hash(o.seed + k) * h * 0.25;
      ctx.beginPath();
      ctx.moveTo(sx, y + h * 0.5);
      ctx.lineTo(sx + (hash(k) - 0.5) * 8, top + 4);
      ctx.stroke();
      for (let j = 0; j < 3; j++) {
        const ty = top + 8 + j * ((h * 0.4) / 3);
        ctx.beginPath();
        ctx.moveTo(sx, ty);
        ctx.lineTo(sx + 4, ty - 2);
        ctx.stroke();
      }
      ctx.fillStyle = T(k % 2 ? '#c8203a' : '#e84a6a');
      ctx.beginPath();
      ctx.arc(sx + (hash(k) - 0.5) * 8, top + 3, 4, 0, TAU);
      ctx.fill();
    }
  },
  marketAwning(ctx, o, T) {
    const { x, y, w, h } = o;
    // a striped awning sticking far out over the pavement: slide under it
    backPost(ctx, x + 6, y, o.ground, 5, T('#3a3a40'));
    backPost(ctx, x + w - 6, y, o.ground, 5, T('#3a3a40'));
    const n = 8;
    for (let k = 0; k < n; k++) {
      ctx.fillStyle = T(k % 2 ? '#f4ece0' : '#3a8a5a');
      ctx.fillRect(x - 10 + k * ((w + 20) / n), y, (w + 20) / n, h - 8);
      ctx.beginPath();
      ctx.arc(x - 10 + (k + 0.5) * ((w + 20) / n), y + h - 8, (w + 20) / n / 2, 0, Math.PI);
      ctx.fill();
    }
    ctx.fillStyle = alpha('#000000', 0.2);
    ctx.fillRect(x - 10, y, w + 20, 3);
  },
  deliveryVan(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // the florist's van, back doors open, roof flat for running on
    ctx.fillStyle = vg(ctx, y, y + h - 12, T('#f4ece0'), T('#b8b0a4'));
    rr(ctx, x, y, w * 0.75, h - 12, 4);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + w * 0.75, y + 18);
    ctx.lineTo(x + w * 0.92, y + 24);
    ctx.lineTo(x + w, y + h * 0.55);
    ctx.lineTo(x + w, y + h - 12);
    ctx.lineTo(x + w * 0.75, y + h - 12);
    ctx.fill();
    ctx.fillStyle = T('#8ab8d8');
    ctx.beginPath();
    ctx.moveTo(x + w * 0.78, y + 24);
    ctx.lineTo(x + w * 0.9, y + 28);
    ctx.lineTo(x + w * 0.96, y + h * 0.5);
    ctx.lineTo(x + w * 0.78, y + h * 0.5);
    ctx.fill();
    ctx.fillStyle = T('#3a8a5a');
    ctx.fillRect(x, y + h * 0.35, w * 0.75, 10);
    for (let k = 0; k < 5; k++) {
      ctx.fillStyle = T(['#e84a6a', '#f0c040', '#a85ac8', '#f4ece0', '#d85a2a'][k]);
      ctx.beginPath();
      ctx.arc(x + 14 + k * 16, y + h * 0.6, 5, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = T('#1a1a1e');
    for (const wx of [0.2, 0.85]) {
      ctx.beginPath();
      ctx.arc(x + w * wx, y + h - 8, 8, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = alpha(P.light, 0.35);
    ctx.fillRect(x + 2, y, w * 0.75 - 4, 1.4);
  },

  // ---------- City Park
  parkBench(ctx, o, T) {
    const { x, y, w, h } = o;
    // a park bench with a little brass plaque
    ctx.fillStyle = T('#2a3a2a');
    ctx.fillRect(x + 4, y + h * 0.5, 4, h * 0.5);
    ctx.fillRect(x + w - 8, y + h * 0.5, 4, h * 0.5);
    ctx.fillStyle = vg(ctx, y, y + h * 0.6, T('#8a5a34'), T('#5a3a1e'));
    for (let k = 0; k < 3; k++) ctx.fillRect(x, y + k * 7, w, 5);
    ctx.fillRect(x - 2, y + h * 0.45, w + 4, 6);
    ctx.fillStyle = T('#d8b050');
    ctx.fillRect(x + w / 2 - 5, y + 7, 10, 4);
  },
  sprinklers(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a lawn sprinkler going round, spraying everything: jump it
    ctx.fillStyle = T('#3a3a40');
    ctx.fillRect(x + w / 2 - 4, y + h - 8, 8, 8);
    const a = t * 3;
    for (let k = 0; k < 14; k++) {
      const f = fract(k / 14 + t * 0.8);
      const ang = a + k * 0.45;
      const dx = Math.cos(ang) * f * w * 0.55;
      const dy = -Math.sin(f * Math.PI) * h * 0.9;
      ctx.fillStyle = `rgba(190,225,255,${0.8 * (1 - f * 0.5)})`;
      ctx.beginPath();
      ctx.arc(x + w / 2 + dx, y + h - 8 + dy, 2.4, 0, TAU);
      ctx.fill();
    }
    void P;
  },
  monkeyBars(ctx, o, T) {
    const { x, y, w, h } = o;
    // the playground climbing frame: slide under the bars
    ctx.fillStyle = T('#c84a3a');
    ctx.fillRect(x + 2, y, 6, o.ground - y);
    ctx.fillRect(x + w - 8, y, 6, o.ground - y);
    ctx.fillStyle = T('#e8b030');
    ctx.fillRect(x, y, w, 6);
    ctx.fillRect(x, y + h - 6, w, 6);
    for (let k = 1; k < 8; k++) ctx.fillRect(x + k * (w / 8) - 1.5, y, 3, h);
  },
  fountainBasin(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // the park fountain: a wide stone basin with a broad rim, and water leaping out of the top
    ctx.fillStyle = vg(ctx, y, y + h, T('#c8c0b0'), T('#7a7468'));
    ctx.fillRect(x, y + 6, w, h - 6);
    ctx.fillStyle = T('#d8d0c0');
    ctx.fillRect(x - 4, y, w + 8, 8);
    ctx.fillStyle = alpha('#000000', 0.15);
    for (let k = 1; k < 5; k++) ctx.fillRect(x + (k * w) / 5, y + 8, 1.2, h - 8);
    for (let k = 0; k < 10; k++) {
      const f = fract(t * 0.9 + k / 10);
      ctx.fillStyle = `rgba(200,230,255,${0.7 * (1 - f)})`;
      const side = k % 2 ? 1 : -1;
      ctx.beginPath();
      ctx.arc(x + w / 2 + side * f * w * 0.4, y - 8 - Math.sin(f * Math.PI) * 40, 3, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = alpha(P.light, 0.35);
    ctx.fillRect(x - 4, y, w + 8, 1.4);
  },

  // ---------- Subway
  newsBundles(ctx, o, T) {
    const { x, y, w, h } = o;
    // bundles of the afternoon papers, tied with string
    for (let k = 0; k < 3; k++) {
      const bh = h / 3;
      const bx = x + (k % 2) * 6;
      const by = y + h - (k + 1) * bh;
      ctx.fillStyle = vg(ctx, by, by + bh, T('#f0ece0'), T('#b8b4a8'));
      ctx.fillRect(bx, by, w - 6, bh - 1);
      ctx.fillStyle = alpha('#000000', 0.2);
      for (let l = 2; l < bh - 2; l += 2) ctx.fillRect(bx, by + l, w - 6, 0.6);
      ctx.fillStyle = T('#8a6a40');
      ctx.fillRect(bx + (w - 6) * 0.3, by, 1.4, bh - 1);
      ctx.fillRect(bx + (w - 6) * 0.7, by, 1.4, bh - 1);
    }
  },
  sparkingCable(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a loose cable on the platform, fizzing with sparks: jump it
    ctx.strokeStyle = T('#1a1a1e');
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, y + h - 2);
    ctx.bezierCurveTo(x + w * 0.3, y + h - 14, x + w * 0.6, y + h + 4, x + w * 0.8, y + h - 8);
    ctx.stroke();
    ctx.fillStyle = T('#c8a040');
    ctx.fillRect(x + w * 0.8 - 2, y + h - 12, 6, 6);
    for (let k = 0; k < 12; k++) {
      const f = fract(t * 2.2 + hash(k + o.seed));
      const a = -Math.PI / 2 + (hash(k * 3) - 0.5) * 2.2;
      ctx.fillStyle = `rgba(255,${220 - Math.floor(f * 100)},120,${1 - f})`;
      ctx.fillRect(x + w * 0.82 + Math.cos(a) * f * h * 0.9, y + h - 10 + Math.sin(a) * f * h, 2, 2);
    }
    glow(ctx, x + w * 0.82, y + h - 10, 26, '#ffd060', 0.4 + 0.2 * Math.sin(t * 20));
    void P;
  },
  subwaySign(ctx, o, T) {
    const { x, y, w, h } = o;
    // a hanging enamel sign pointing to the exits: slide under it
    ctx.strokeStyle = T('#2a2a30');
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + 14, y - 200);
    ctx.lineTo(x + 14, y);
    ctx.moveTo(x + w - 14, y - 200);
    ctx.lineTo(x + w - 14, y);
    ctx.stroke();
    ctx.fillStyle = T('#1a3a6a');
    rr(ctx, x, y, w, h, 4);
    ctx.fill();
    ctx.fillStyle = T('#f4ece0');
    ctx.font = `bold ${Math.round(h * 0.45)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('WAY OUT →', x + w / 2, y + h * 0.66);
    ctx.textAlign = 'left';
  },
  subwayCar(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // an old subway car in the siding, its curved roof good for running on
    ctx.fillStyle = vg(ctx, y, y + h - 10, T('#c8ccd4'), T('#7a8088'));
    rr(ctx, x, y, w, h - 10, 10);
    ctx.fill();
    ctx.fillStyle = T('#c84a3a');
    ctx.fillRect(x, y + h * 0.6, w, 5);
    ctx.fillStyle = T('#2a3038');
    for (let k = 0; k < Math.floor(w / 26); k++) ctx.fillRect(x + 8 + k * 26, y + 12, 16, h * 0.3);
    ctx.fillStyle = T('#141418');
    for (const wx of [0.15, 0.3, 0.7, 0.85]) {
      ctx.beginPath();
      ctx.arc(x + w * wx, y + h - 6, 6, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = alpha(P.light, 0.35);
    ctx.fillRect(x + 8, y, w - 16, 1.4);
  },

  // ---------- Construction Site
  cementBags(ctx, o, T) {
    const { x, y, w, h } = o;
    // a pallet of cement bags
    ctx.fillStyle = T('#8a6a40');
    ctx.fillRect(x, y + h - 6, w, 6);
    for (let r = 0; r < 3; r++) {
      const by = y + r * ((h - 6) / 3);
      for (let k = 0; k < 2; k++) {
        ctx.fillStyle = vg(ctx, by, by + (h - 6) / 3, T('#d8d0c0'), T('#9a9284'));
        rr(ctx, x + 2 + k * (w / 2) + (r % 2) * 4, by, w / 2 - 6, (h - 6) / 3 - 1, 4);
        ctx.fill();
        ctx.fillStyle = T('#c84a3a');
        ctx.fillRect(x + 8 + k * (w / 2) + (r % 2) * 4, by + 3, 10, 3);
      }
    }
  },
  rebarSpikes(ctx, o, T) {
    const { x, y, w, h } = o;
    // steel rebar sticking up out of a fresh footing, orange safety caps on top: jump it
    ctx.fillStyle = vg(ctx, y + h - 12, y + h, T('#b8b4ac'), T('#7a766e'));
    ctx.fillRect(x, y + h - 12, w, 12);
    for (let k = 0; k < 6; k++) {
      const rx = x + 6 + k * ((w - 12) / 5);
      const rh = h * (0.7 + hash(o.seed + k) * 0.3);
      ctx.fillStyle = T('#6a4a3a');
      ctx.fillRect(rx - 1.5, y + h - rh, 3, rh - 10);
      ctx.fillStyle = T('#f07a20');
      ctx.beginPath();
      ctx.arc(rx, y + h - rh, 4, 0, TAU);
      ctx.fill();
    }
  },
  craneBeam(ctx, o, T) {
    const { x, y, w, h } = o;
    // a steel beam hanging off the crane hook, swinging slightly: slide under it
    ctx.strokeStyle = T('#3a3a40');
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y - 260);
    ctx.lineTo(x + w / 2, y - 12);
    ctx.lineTo(x + 10, y);
    ctx.moveTo(x + w / 2, y - 12);
    ctx.lineTo(x + w - 10, y);
    ctx.stroke();
    ctx.fillStyle = T('#e8b030');
    ctx.beginPath();
    ctx.arc(x + w / 2, y - 14, 4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = vg(ctx, y, y + h, T('#c85a2a'), T('#7a3418'));
    ctx.fillRect(x, y, w, 5);
    ctx.fillRect(x + 4, y + 5, w - 8, h - 10);
    ctx.fillRect(x, y + h - 5, w, 5);
  },
  portaCabin(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // the site office: a stacked cabin, a lit window, hard hats on the step
    ctx.fillStyle = vg(ctx, y, y + h, T('#4a7aa8'), T('#284a6a'));
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = alpha('#000000', 0.18);
    for (let k = 6; k < w; k += 8) ctx.fillRect(x + k, y + 6, 1, h - 6);
    ctx.fillStyle = T('#ffe0a0');
    ctx.fillRect(x + 12, y + h * 0.25, w * 0.35, h * 0.3);
    ctx.fillStyle = T('#e8e4dc');
    ctx.fillRect(x - 2, y, w + 4, 6);
    ctx.fillStyle = T('#3a3a40');
    ctx.fillRect(x + w * 0.65, y + h * 0.3, w * 0.2, h * 0.7);
    ctx.fillStyle = T('#f0c020');
    ctx.font = 'bold 10px Georgia, serif';
    ctx.fillText('SITE OFFICE', x + 12, y + h * 0.75);
    ctx.fillStyle = alpha(P.light, 0.35);
    ctx.fillRect(x - 2, y, w + 4, 1.4);
  },

  // ---------- Skyscraper Rooftops
  acUnit(ctx, o, T) {
    const { x, y, w, h } = o;
    // an air-conditioning unit with its fan going round
    ctx.fillStyle = vg(ctx, y, y + h, T('#b8bcc0'), T('#6a6e72'));
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = alpha('#000000', 0.25);
    for (let k = 4; k < w * 0.45; k += 4) ctx.fillRect(x + k, y + 6, 1.4, h - 12);
    ctx.fillStyle = T('#2a2a30');
    ctx.beginPath();
    ctx.arc(x + w * 0.72, y + h / 2, Math.min(w, h) * 0.32, 0, TAU);
    ctx.fill();
    ctx.fillStyle = alpha('#ffffff', 0.15);
    ctx.fillRect(x, y, w, 1.4);
  },
  pigeonSpikes(ctx, o, T) {
    const { x, y, w, h } = o;
    // a ledge bristling with anti-pigeon spikes (a pigeon sitting on it anyway): jump it
    ctx.fillStyle = T('#7a7478');
    ctx.fillRect(x, y + h - 10, w, 10);
    ctx.strokeStyle = T('#d8dce0');
    ctx.lineWidth = 1.2;
    for (let k = 0; k < 18; k++) {
      const sx = x + 2 + k * ((w - 4) / 17);
      const a = (hash(o.seed + k) - 0.5) * 0.8;
      ctx.beginPath();
      ctx.moveTo(sx, y + h - 10);
      ctx.lineTo(sx + Math.sin(a) * h * 0.7, y + h - 10 - Math.cos(a) * h * 0.7);
      ctx.stroke();
    }
    ctx.fillStyle = T('#8a8a9a');
    ctx.beginPath();
    ctx.ellipse(x + w * 0.6, y + h * 0.2, 7, 5, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + w * 0.6 + 6, y + h * 0.2 - 5, 3.4, 0, TAU);
    ctx.fill();
  },
  windowCradle(ctx, o, T) {
    const { x, y, w, h } = o;
    // a window cleaner's cradle on its cables, buckets and squeegees aboard: slide under it
    ctx.strokeStyle = T('#2a2a30');
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x + 6, y - 300);
    ctx.lineTo(x + 6, y);
    ctx.moveTo(x + w - 6, y - 300);
    ctx.lineTo(x + w - 6, y);
    ctx.stroke();
    ctx.fillStyle = T('#d8dce0');
    ctx.fillRect(x, y + h - 10, w, 10);
    ctx.fillStyle = T('#9aa0a8');
    ctx.fillRect(x, y, w, 3);
    for (let k = 0; k <= 6; k++) ctx.fillRect(x + k * (w / 6) - 1, y, 2, h - 10);
    ctx.fillStyle = T('#3a7ac8');
    ctx.fillRect(x + w * 0.3, y + h - 22, 12, 12);
  },
  liftHouse(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // the lift machine room on the roof, a door and a vent, flat on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#8a7a82'), T('#4a3e46'));
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = T('#3a3038');
    ctx.fillRect(x + w * 0.15, y + h * 0.35, w * 0.25, h * 0.65);
    ctx.fillStyle = alpha('#000000', 0.3);
    for (let k = 0; k < 5; k++) ctx.fillRect(x + w * 0.6, y + h * 0.35 + k * 5, w * 0.25, 2);
    ctx.fillStyle = T('#5a5058');
    ctx.fillRect(x - 3, y, w + 6, 6);
    ctx.fillStyle = alpha(P.light, 0.4);
    ctx.fillRect(x - 3, y, w + 6, 1.4);
  },

  // ---------- Top of the Tower
  telescopeViewer(ctx, o, T) {
    const { x, y, w, h } = o;
    // the coin-operated binoculars on a post, and a step to stand on
    ctx.fillStyle = vg(ctx, y + h * 0.7, y + h, T('#5a5a6e'), T('#2a2a38'));
    ctx.fillRect(x, y + h * 0.7, w, h * 0.3);
    ctx.fillStyle = T('#3a6a8a');
    ctx.fillRect(x + w / 2 - 3, y + h * 0.35, 6, h * 0.35);
    rr(ctx, x + w / 2 - 14, y + h * 0.05, 28, h * 0.32, 5);
    ctx.fill();
    ctx.fillStyle = T('#1a1a22');
    ctx.beginPath();
    ctx.arc(x + w / 2 + 10, y + h * 0.2, 5, 0, TAU);
    ctx.arc(x + w / 2 - 2, y + h * 0.2, 5, 0, TAU);
    ctx.fill();
  },
  lightningRods(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a row of lightning rods, little lights blinking on the tips: jump them
    ctx.fillStyle = T('#4a4a58');
    ctx.fillRect(x, y + h - 6, w, 6);
    for (let k = 0; k < 5; k++) {
      const rx = x + 6 + k * ((w - 12) / 4);
      ctx.fillStyle = T('#a8a8b8');
      ctx.beginPath();
      ctx.moveTo(rx - 2, y + h - 6);
      ctx.lineTo(rx, y);
      ctx.lineTo(rx + 2, y + h - 6);
      ctx.fill();
      const on = fract(t * 0.8 + k * 0.2) < 0.3;
      if (on) glow(ctx, rx, y + 2, 8, '#ff4030', 0.8);
    }
    void P;
  },
  neonSign(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a neon sign hung across the deck, buzzing pink and blue: slide under it
    ctx.strokeStyle = T('#2a2a30');
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x + 10, y - 220);
    ctx.lineTo(x + 10, y);
    ctx.moveTo(x + w - 10, y - 220);
    ctx.lineTo(x + w - 10, y);
    ctx.stroke();
    ctx.fillStyle = '#0e0e18';
    rr(ctx, x, y, w, h, 6);
    ctx.fill();
    const flick = Math.sin(t * 40) > -0.9 ? 1 : 0.4;
    glow(ctx, x + w / 2, y + h / 2, w * 0.6, '#ff60b0', 0.35 * flick);
    ctx.strokeStyle = `rgba(255,120,200,${flick})`;
    ctx.lineWidth = 2.4;
    rr(ctx, x + 4, y + 4, w - 8, h - 8, 4);
    ctx.stroke();
    ctx.fillStyle = `rgba(150,220,255,${flick})`;
    ctx.font = `bold ${Math.round(h * 0.5)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('SKY DECK', x + w / 2, y + h * 0.68);
    ctx.textAlign = 'left';
    void P;
  },
  spireBase(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // the foot of the tower's spire: a stepped plinth with a flat top, the mast going up out of sight
    ctx.fillStyle = T('#8a8aa0');
    ctx.fillRect(x + w / 2 - 5, y - 300, 10, 300);
    ctx.fillStyle = vg(ctx, y, y + h, T('#5a5a70'), T('#2a2a38'));
    ctx.fillRect(x, y + 10, w, h - 10);
    ctx.fillRect(x + 8, y, w - 16, 12);
    ctx.fillStyle = T('#ffe0a0');
    for (let k = 0; k < 4; k++) ctx.fillRect(x + 10 + k * ((w - 20) / 4), y + h * 0.4, (w - 20) / 4 - 6, 4);
    glow(ctx, x + w / 2, y - 300, 30, '#ff4030', 0.5);
    ctx.fillStyle = alpha(P.light, 0.35);
    ctx.fillRect(x + 8, y, w - 16, 1.4);
  },
};

// ---------------------------------------------------------------- rollers

export function roller(ctx, m, r, T, P) {
  if (m.skin === 'cabbage') {
    // a cabbage off the greengrocer's barrow
    ball(ctx, r, T, '#b8e080', '#4a8a3a');
    ctx.strokeStyle = T('#e0f0c0');
    ctx.lineWidth = 1.2;
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(Math.cos(a + 0.4) * r * 0.6, Math.sin(a + 0.4) * r * 0.6, Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95);
      ctx.stroke();
    }
  } else if (m.skin === 'football') {
    ball(ctx, r, T, '#ffffff', '#b8b8b8');
    ctx.fillStyle = T('#1a1a1e');
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.22, 0, TAU);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.24, 0, TAU);
    ctx.fill();
  } else if (m.skin === 'bigToken') {
    // a giant brass subway token, rolling on its edge
    ball(ctx, r, T, '#f0d070', '#9a7020');
    ctx.strokeStyle = T('#7a5810');
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.75, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = T('#7a5810');
    ctx.fillRect(-r * 0.15, -r * 0.4, r * 0.3, r * 0.8);
  } else if (m.skin === 'wireReel') {
    // a wooden reel of cable, unspooling
    ball(ctx, r, T, '#c8a068', '#6a4a24');
    ctx.fillStyle = T('#2a2a30');
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#8a6a40');
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.22, 0, TAU);
    ctx.fill();
  } else if (m.skin === 'basketball') {
    ball(ctx, r, T, '#f08a3a', '#a84a14');
    ctx.strokeStyle = T('#2a1408');
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-r, 0);
    ctx.lineTo(r, 0);
    ctx.moveTo(0, -r);
    ctx.lineTo(0, r);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-r * 0.6, 0, r * 0.4, r * 0.95, 0, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(r * 0.6, 0, r * 0.4, r * 0.95, 0, Math.PI / 2, Math.PI * 1.5);
    ctx.stroke();
  } else if (m.skin === 'globeLamp') {
    // a glass globe lamp come loose from the railing, glowing as it rolls
    glow(ctx, 0, 0, r * 2.2, '#ffd890', 0.4);
    ball(ctx, r, T, '#fff4d0', '#e0a850');
    ctx.fillStyle = T('#3a3a48');
    ctx.fillRect(-r * 0.3, -r * 1.05, r * 0.6, r * 0.25);
  } else return false;
  void P;
  return true;
}

export const DECOR = {};

// ---------------------------------------------------------------- foreground

export function foreground(g, kind, x, H, rng) {
  if (kind === 'flowermarket' || kind === 'citypark') {
    // a lamp post and a litter bin close to the lens
    g.fillRect(x - 6, H - 220, 12, 220);
    g.fillRect(x + 40, H - 50, 30, 50);
  } else if (kind === 'subway') {
    g.fillRect(x - 14, 0, 28, H);
  } else if (kind === 'buildsite') {
    // a traffic cone and barrier
    g.beginPath();
    g.moveTo(x, H - 70);
    g.lineTo(x + 20, H);
    g.lineTo(x - 20, H);
    g.fill();
    g.fillRect(x + 40, H - 50, 120, 10);
  } else if (kind === 'highrise' || kind === 'towertop') {
    g.fillRect(x - 4, H - 140 - rng() * 40, 8, 200);
    g.fillRect(x - 40, H - 60, 80, 4);
  } else return false;
  return true;
}

// ---------------------------------------------------------------- finale

/** The top of the tower: a party on the deck, the city below, the flag on the spire. */
function drawTowerParty(ctx, x, y, T, P, t, open) {
  // the spire going up, and a flag flying from it
  const sx = x + 300;
  ctx.fillStyle = T('#5a5a70');
  ctx.beginPath();
  ctx.moveTo(sx - 30, y);
  ctx.lineTo(sx - 8, y - 320);
  ctx.lineTo(sx + 8, y - 320);
  ctx.lineTo(sx + 30, y);
  ctx.fill();
  ctx.fillStyle = T('#8a8aa0');
  ctx.fillRect(sx - 2, y - 420, 4, 100);
  ctx.fillStyle = T('#e84a5a');
  ctx.beginPath();
  ctx.moveTo(sx + 2, y - 420);
  for (let k = 0; k <= 6; k++) ctx.lineTo(sx + 2 + k * 8, y - 418 + Math.sin(t * 4 + k) * 3);
  ctx.lineTo(sx + 50, y - 400 + Math.sin(t * 4 + 6) * 3);
  for (let k = 6; k >= 0; k--) ctx.lineTo(sx + 2 + k * 8, y - 398 + Math.sin(t * 4 + k) * 3);
  ctx.fill();
  glow(ctx, sx, y - 422, 20, '#ff4030', fract(t * 0.6) < 0.4 ? 0.8 : 0.2);
  // windows in the spire lit for the party
  for (let k = 0; k < 8; k++) {
    ctx.fillStyle = open ? '#ffe0a0' : alpha('#ffe0a0', 0.4);
    ctx.fillRect(sx - 5, y - 40 - k * 34, 10, 14);
  }
  // strings of bulbs from the spire to the railing
  for (const side of [-1, 1]) {
    ctx.strokeStyle = alpha('#2a2a30', 0.8);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(sx, y - 200);
    ctx.quadraticCurveTo(sx + side * 120, y - 120, sx + side * 240, y - 60);
    ctx.stroke();
    for (let k = 1; k < 10; k++) {
      const f = k / 10;
      const bx = (1 - f) * (1 - f) * sx + 2 * f * (1 - f) * (sx + side * 120) + f * f * (sx + side * 240);
      const by = (1 - f) * (1 - f) * (y - 200) + 2 * f * (1 - f) * (y - 120) + f * f * (y - 60);
      const c = ['#ff6a6a', '#ffd860', '#6ad8ff', '#a8ff8a'][k % 4];
      glow(ctx, bx, by, 8, c, 0.6);
      ctx.fillStyle = c;
      ctx.fillRect(bx - 1.5, by - 1.5, 3, 3);
    }
  }
  // the long table and everyone waiting
  ctx.fillStyle = T('#f4ece0');
  ctx.fillRect(x - 20, y - 22, 180, 6);
  ctx.fillStyle = T('#3a3040');
  ctx.fillRect(x - 14, y - 16, 4, 16);
  ctx.fillRect(x + 150, y - 16, 4, 16);
  crowd(ctx, x - 4, y - 2, 6, T, 28);
}

export const FINALES = { towertop: drawTowerParty };

void topBand;
