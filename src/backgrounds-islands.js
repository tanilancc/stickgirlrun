// Chapter 17 backgrounds: Island Hopping. A coral atoll at sunrise, a beach where the outrigger race
// is on, a lagoon in the lap of a sleeping volcano, a turtle beach at sunset, a village on stilts on
// market night and the last lighthouse lit for the last time. Canoes, fish, parrots, smoke, steam,
// hatchlings, lantern boats and the lighthouse beam move, drawn each frame by dyn below.

import { TW, periodic, layer, each, ridge, litColumns, hazeOver, cloudLayer } from './backgrounds.js';
import { hash, mulberry32 } from './rng.js';
import { mix, alpha, TAU, fract } from './util.js';

// ---------------------------------------------------------------- silhouettes

/** A coconut palm: a curved ringed trunk and a burst of drooping fronds. */
function palm(g, x, yb, h, trunk, leaf, lean = 0.25) {
  const tx = x + h * lean;
  const ty = yb - h;
  g.strokeStyle = trunk;
  g.lineCap = 'round';
  g.lineWidth = Math.max(2, h * 0.06);
  g.beginPath();
  g.moveTo(x, yb);
  g.quadraticCurveTo(x + h * lean * 0.1, yb - h * 0.6, tx, ty);
  g.stroke();
  g.strokeStyle = leaf;
  g.lineWidth = Math.max(1.6, h * 0.035);
  for (let k = 0; k < 7; k++) {
    const a = -Math.PI * 0.95 + (k / 6) * Math.PI * 0.9;
    const len = h * (0.42 + 0.08 * Math.sin(k * 2.1));
    const ex = tx + Math.cos(a) * len;
    const ey = ty + Math.sin(a) * len * 0.5 + len * 0.45;
    g.beginPath();
    g.moveTo(tx, ty);
    g.quadraticCurveTo(tx + Math.cos(a) * len * 0.6, ty + Math.sin(a) * len * 0.6, ex, ey);
    g.stroke();
  }
  g.lineCap = 'butt';
  g.fillStyle = mix(trunk, '#3a2a10', 0.4);
  g.beginPath();
  g.arc(tx, ty + 3, h * 0.04, 0, TAU);
  g.fill();
}

/** A thatched hut on a low platform. */
function hut(g, x, yb, s, wall, roof, lit) {
  g.fillStyle = wall;
  g.fillRect(x, yb - 28 * s, 50 * s, 28 * s);
  g.fillStyle = roof;
  g.beginPath();
  g.moveTo(x - 14 * s, yb - 22 * s);
  g.lineTo(x + 25 * s, yb - 62 * s);
  g.lineTo(x + 64 * s, yb - 22 * s);
  g.fill();
  g.fillStyle = alpha('#000000', 0.15);
  for (let k = 0; k < 5; k++) g.fillRect(x - 10 * s + k * 15 * s, yb - 28 * s - k * 0, 1.4 * s, 6 * s);
  g.fillStyle = lit;
  g.fillRect(x + 18 * s, yb - 20 * s, 14 * s, 20 * s);
}

/** A house up on stilts over the water, with a lit window. */
function stiltHouse(g, x, yW, s, wall, roof, lit, stilt) {
  g.fillStyle = stilt;
  for (let k = 0; k < 4; k++) g.fillRect(x + k * 20 * s, yW - 30 * s, 3 * s, 34 * s);
  g.fillRect(x - 6 * s, yW - 32 * s, 74 * s, 4 * s);
  g.fillStyle = wall;
  g.fillRect(x, yW - 64 * s, 62 * s, 32 * s);
  g.fillStyle = roof;
  g.beginPath();
  g.moveTo(x - 12 * s, yW - 58 * s);
  g.lineTo(x + 31 * s, yW - 92 * s);
  g.lineTo(x + 74 * s, yW - 58 * s);
  g.fill();
  g.fillStyle = lit;
  g.fillRect(x + 10 * s, yW - 56 * s, 12 * s, 12 * s);
  g.fillRect(x + 40 * s, yW - 56 * s, 12 * s, 12 * s);
}

/** A low island on the horizon: a sand lump with a few palms. */
function islet(g, x, y, w, sandCol, palmCol) {
  g.fillStyle = sandCol;
  g.beginPath();
  g.ellipse(x, y, w / 2, w * 0.06, 0, Math.PI, 0);
  g.fill();
  for (let k = 0; k < 3; k++) palm(g, x - w * 0.25 + k * w * 0.22, y - 1, w * (0.18 + hash(x + k) * 0.1), palmCol, palmCol, 0.15 + k * 0.1);
}

// ---------------------------------------------------------------- themes

export const THEMES = {
  atoll(P, rng) {
    const layers = [];
    const W = 372;
    layers.push(
      layer(200, W + 2, 0.04, 0.5, (g) => {
        // little palm islets dotted round the far side of the ring
        for (let x = 120; x < TW; x += 380 + hash(x) * 200) islet(g, x, W + 1, 120 + hash(x * 3) * 80, mix(P.far, '#fff0d8', 0.5), mix(P.far, '#2a4a4a', 0.3));
      })
    );
    layers.push(
      layer(300, 640, 0.14, 0.6, (g, dyn) => {
        // the turquoise lagoon over the reef, a sailing canoe, fish jumping
        g.fillStyle = alpha('#7af0e0', 0.25);
        g.fillRect(0, W + 18, TW, 30);
        const r = mulberry32(7);
        g.fillStyle = alpha('#f8a080', 0.35);
        for (let k = 0; k < 60; k++) {
          const x = r() * TW;
          each(x, 20, (xx) => {
            g.beginPath();
            g.ellipse(xx, W + 26 + r() * 16, 8 + r() * 8, 2, 0, 0, TAU);
            g.fill();
          });
        }
        dyn.push({ type: 'isCanoe', x: 300, y: W + 14, s: 0.8, vx: 14, sail: true, span: 80 });
        for (let k = 0; k < 4; k++) dyn.push({ type: 'isFish', x: 200 + k * 480, y: W + 20, s: 1, phase: k * 0.37, span: 40 });
      })
    );
    layers.push(
      layer(60, 660, 0.4, 0.8, (g) => {
        // the near shore: white sand and leaning palms
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 416 - n(x / TW) * 6;
        ridge(g, fn, 660, P.near);
        g.fillStyle = mix(P.near, '#f4ead0', 0.6);
        g.beginPath();
        for (let x = 0; x <= TW; x += 16) g.lineTo(x, fn(x) - 2);
        for (let x = TW; x >= 0; x -= 16) g.lineTo(x, fn(x) + 4);
        g.fill();
        for (let x = 80; x < TW; x += 340 + hash(x) * 160) palm(g, x, fn(x), 150 + hash(x * 5) * 60, mix(P.near, '#8a6a4a', 0.3), P.near, 0.2 + hash(x) * 0.25);
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 40, 220, false, 0.85), sea: { y: W }, birds: true };
  },

  outrigger(P, rng) {
    const layers = [];
    const W = 376;
    layers.push(
      layer(140, W + 2, 0.04, 0.5, (g) => {
        // a tall green island across the strait, cloud caught on its peak
        const n = periodic(rng, 2, 3, 0.55);
        const fn = (x) => W - Math.max(0, (0.5 + 0.5 * n(x / TW)) * 190 - 60);
        litColumns(g, fn, W + 2, { lit: mix(P.far, '#a8d890', 0.3), dark: mix(P.far, '#1a4a3a', 0.4), sunLeft: false, contrast: 1.2, smooth: 14 });
        hazeOver(g, P.haze, 160, W + 2, 0.3, 0.4, 0);
      })
    );
    layers.push(
      layer(330, 640, 0.14, 0.6, (g, dyn) => {
        // the race: canoes full of paddlers out on the water
        for (let k = 0; k < 4; k++) dyn.push({ type: 'isCanoe', x: k * 520 + 100, y: W + 10 + (k % 2) * 12, s: 0.9 + (k % 2) * 0.2, vx: 36 + k * 4, crew: 4, col: ['#c83a2a', '#2a6ab0', '#f0c030', '#2a8a5a'][k], span: 120 });
        g.fillStyle = alpha('#ffffff', 0.3);
        for (let x = 0; x < TW; x += 90) g.fillRect(x, W + 40, 50, 1.4);
      })
    );
    layers.push(
      layer(60, 660, 0.4, 0.8, (g, dyn) => {
        // the beach: huts, palms, the drummers and a crowd cheering
        const fn = (x) => 414 - Math.sin(x * 0.004) * 3;
        ridge(g, fn, 660, P.near);
        g.fillStyle = mix(P.near, '#f0e2bc', 0.55);
        g.beginPath();
        for (let x = 0; x <= TW; x += 16) g.lineTo(x, fn(x) - 2);
        for (let x = TW; x >= 0; x -= 16) g.lineTo(x, fn(x) + 4);
        g.fill();
        for (let x = 200; x < TW; x += 680) {
          hut(g, x, fn(x), 1.2, mix(P.near, '#c8a070', 0.4), mix(P.near, '#c8a050', 0.55), mix(P.near, '#000000', 0.5));
          dyn.push({ type: 'isDrum', x: x + 110, y: fn(x + 110), s: 1, span: 30 });
        }
        for (let x = 60; x < TW; x += 300 + hash(x) * 140) palm(g, x, fn(x), 140 + hash(x * 7) * 60, mix(P.near, '#8a6a4a', 0.3), P.near, -0.15 - hash(x) * 0.2);
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 7, 40, 200, false, 0.9), sea: { y: W }, birds: true };
  },

  volcanolagoon(P, rng) {
    const layers = [];
    const W = 392;
    layers.push(
      layer(40, W + 2, 0.04, 0.5, (g, dyn) => {
        // the volcano: a big blue-grey cone with a plume coming off the top
        for (let cx = 700; cx < TW + 700; cx += 2048) {
          each(cx, 900, (xx) => {
            g.fillStyle = mix(P.far, '#3a4a4a', 0.2);
            g.beginPath();
            g.moveTo(xx - 820, W + 2);
            g.quadraticCurveTo(xx - 200, W - 60, xx - 50, 150);
            g.lineTo(xx + 50, 150);
            g.quadraticCurveTo(xx + 200, W - 60, xx + 820, W + 2);
            g.fill();
            g.fillStyle = alpha('#2a6a3a', 0.5);
            g.beginPath();
            g.moveTo(xx - 820, W + 2);
            g.quadraticCurveTo(xx - 300, W - 40, xx - 140, 300);
            g.lineTo(xx + 150, 310);
            g.quadraticCurveTo(xx + 420, W - 80, xx + 820, W + 2);
            g.fill();
          });
          dyn.push({ type: 'isSmoke', x: cx % TW, y: 150, s: 1.6, span: 200 });
        }
        hazeOver(g, P.haze, 100, W + 2, 0.25, 0.3, 0);
      })
    );
    layers.push(
      layer(250, 640, 0.14, 0.6, (g, dyn) => {
        // the black-sand rim of the lagoon, steam vents, parrots
        const n = periodic(rng, 4, 3, 0.5);
        const fn = (x) => W - 4 - n(x / TW) * 22;
        g.fillStyle = mix(P.mid, '#1a1a1e', 0.4);
        g.beginPath();
        g.moveTo(0, W + 30);
        for (let x = 0; x <= TW; x += 16) g.lineTo(x, Math.min(W + 30, fn(x) + 26));
        g.lineTo(TW, W + 30);
        g.fill();
        const r = mulberry32(13);
        for (let x = 30; x < TW; x += 120 + r() * 100) palm(g, x, fn(x) + 26, 70 + r() * 40, mix(P.mid, '#6a5a4a', 0.3), mix(P.mid, '#3a8a4a', 0.3), (r() - 0.5) * 0.5);
        for (let x = 150; x < TW; x += 512) dyn.push({ type: 'isSteam', x, y: fn(x) + 26, s: 1, span: 40 });
        for (let k = 0; k < 4; k++) dyn.push({ type: 'isParrot', x: k * 512 + 60, y: 200 + k * 30, s: 1, vx: 50 + k * 8, col: ['#e83a2a', '#2a9ae8', '#3ac84a', '#f0c030'][k], span: 30 });
      })
    );
    layers.push(
      layer(200, 660, 0.4, 0.8, (g) => {
        // big jungle leaves right at the edge of the path
        const fn = (x) => 416 - Math.sin(x * 0.007) * 3;
        ridge(g, fn, 660, P.near);
        g.fillStyle = mix(P.near, '#2a7a3a', 0.25);
        for (let x = 30; x < TW; x += 140 + hash(x) * 80) {
          for (let k = 0; k < 4; k++) {
            const a = -Math.PI * (0.25 + k * 0.17);
            g.save();
            g.translate(x, fn(x) + 2);
            g.rotate(a + Math.PI / 2);
            g.beginPath();
            g.ellipse(0, -30, 12, 32, 0, 0, TAU);
            g.fill();
            g.restore();
          }
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 5, 40, 160, false, 0.8), sea: { y: W }, fogAfter: { 0: { color: P.haze, y: 300, a: 0.25 } } };
  },

  turtlebeach(P, rng) {
    const layers = [];
    const W = 380;
    layers.push(
      layer(220, W + 2, 0.04, 0.5, (g) => {
        // a rocky headland at each end of the bay, black against the sunset
        for (let x = 0; x < TW; x += 1024) {
          each(x, 500, (xx) => {
            g.fillStyle = mix(P.far, '#2a1a2a', 0.3);
            g.beginPath();
            g.moveTo(xx - 60, W + 2);
            g.quadraticCurveTo(xx + 20, W - 110, xx + 160, W - 120);
            g.quadraticCurveTo(xx + 300, W - 90, xx + 420, W + 2);
            g.fill();
          });
          for (let k = 0; k < 4; k++) palm(g, x + 80 + k * 60, W - 100 + Math.abs(k - 1.5) * 20, 50, mix(P.far, '#1a0a1a', 0.4), mix(P.far, '#1a0a1a', 0.4), 0.2);
        }
      })
    );
    layers.push(
      layer(300, 640, 0.14, 0.6, (g, dyn) => {
        // the wet sand shining with the sky, the tide coming in, hatchlings running for the sea
        g.fillStyle = alpha('#ffd0a0', 0.25);
        g.fillRect(0, W + 22, TW, 8);
        g.fillStyle = mix(P.mid, '#e8c8a8', 0.5);
        g.fillRect(0, W + 30, TW, 640 - W - 30);
        for (let k = 0; k < 30; k++) dyn.push({ type: 'isHatchling', x: hash(k * 5) * TW, y: W + 40 + hash(k * 9) * 14, s: 0.8, phase: hash(k), span: 10 });
        for (let k = 0; k < 4; k++) dyn.push({ type: 'isWave', x: k * 512, y: W + 24, s: 1, span: 260 });
      })
    );
    layers.push(
      layer(60, 660, 0.4, 0.8, (g) => {
        // dunes and dune grass and leaning palms
        const n = periodic(rng, 4, 3, 0.5);
        const fn = (x) => 414 - n(x / TW) * 12;
        ridge(g, fn, 660, P.near);
        g.strokeStyle = mix(P.near, '#c8a070', 0.3);
        g.lineWidth = 1.4;
        for (let x = 0; x < TW; x += 6) {
          if (hash(x) < 0.5) continue;
          const h = 8 + hash(x * 3) * 20;
          g.beginPath();
          g.moveTo(x, fn(x));
          g.quadraticCurveTo(x + 3, fn(x) - h / 2, x + 8, fn(x) - h);
          g.stroke();
        }
        for (let x = 300; x < TW; x += 520 + hash(x) * 200) palm(g, x, fn(x), 170 + hash(x) * 40, P.near, P.near, 0.4);
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 40, 220, true, 0.8), sea: { y: W }, birds: true };
  },

  stiltmarket(P, rng) {
    const layers = [];
    const W = 380;
    layers.push(
      layer(240, W + 2, 0.04, 0.5, (g) => {
        // another stilt village across the bay, all its windows lit
        const r = mulberry32(19);
        for (let x = 0; x < TW; x += 70 + r() * 60) stiltHouse(g, x, W, 0.55 + r() * 0.2, mix(P.far, '#3a2a3a', 0.2), mix(P.far, '#000000', 0.2), r() > 0.3 ? '#ffd890' : mix(P.far, '#000000', 0.3), mix(P.far, '#000000', 0.3));
        hazeOver(g, P.haze, 260, W + 2, 0.15, 0.25, 0);
      })
    );
    layers.push(
      layer(250, 640, 0.14, 0.6, (g, dyn) => {
        // the market houses up close, strings of lanterns between them, boats with lamps
        for (let x = 0; x < TW; x += 256) {
          stiltHouse(g, x + 20, W + 20, 1.2, mix(P.mid, '#6a4a3a', 0.4), mix(P.mid, '#2a1a1a', 0.3), '#ffd890', mix(P.mid, '#000000', 0.3));
          dyn.push({ type: 'isLanterns', x: x + 110, y: W - 70, w: 160, s: 1, span: 200 });
        }
        for (let k = 0; k < 4; k++) dyn.push({ type: 'isBoat', x: k * 520 + 160, y: W + 36, s: 1, vx: k % 2 ? -10 : 8, span: 60 });
      })
    );
    layers.push(
      layer(300, 660, 0.4, 0.8, (g, dyn) => {
        // the boardwalk rail with a lantern on every other post
        const fn = () => 414;
        g.fillStyle = P.near;
        g.fillRect(0, fn(), TW, 660 - fn());
        g.fillStyle = mix(P.near, '#6a4a30', 0.3);
        g.fillRect(0, fn() - 34, TW, 5);
        g.fillRect(0, fn() - 18, TW, 3);
        for (let x = 0; x < TW; x += 64) {
          g.fillRect(x, fn() - 40, 6, 40);
          if ((x / 64) % 2 === 0) dyn.push({ type: 'isLamp', x: x + 3, y: fn() - 44, s: 1, span: 30 });
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 3, 40, 140, true, 0.3), sea: { y: W }, stars: true };
  },

  lastlight(P, rng) {
    const layers = [];
    const W = 382;
    layers.push(
      layer(260, W + 2, 0.04, 0.5, (g) => {
        // the other islands, low and dark, a light or two on each
        const r = mulberry32(23);
        for (let x = 80; x < TW; x += 300 + r() * 300) {
          const w = 160 + r() * 200;
          g.fillStyle = mix(P.far, '#000000', 0.1);
          g.beginPath();
          g.ellipse(x, W + 1, w / 2, 18 + r() * 24, 0, Math.PI, 0);
          g.fill();
          g.fillStyle = '#ffd890';
          for (let k = 0; k < 3; k++) g.fillRect(x - w * 0.3 + r() * w * 0.6, W - 4 - r() * 8, 1.6, 1.6);
        }
      })
    );
    layers.push(
      layer(100, 640, 0.14, 0.6, (g, dyn) => {
        // boats from every island coming in with their lamps lit; the lighthouse far ahead on its head
        for (let k = 0; k < 6; k++) dyn.push({ type: 'isBoat', x: k * 340 + 100, y: W + 14 + (k % 3) * 10, s: 0.7 + (k % 3) * 0.2, vx: 10 + k, span: 60 });
        for (let x = 1400; x < TW + 1400; x += 2048) {
          const hx = x % TW;
          g.fillStyle = mix(P.mid, '#000000', 0.1);
          g.beginPath();
          g.moveTo(hx - 260, W + 2);
          g.quadraticCurveTo(hx - 120, W - 60, hx, W - 70);
          g.quadraticCurveTo(hx + 120, W - 60, hx + 260, W + 2);
          g.fill();
          g.fillStyle = mix(P.mid, '#d8dce8', 0.5);
          g.beginPath();
          g.moveTo(hx - 14, W - 66);
          g.lineTo(hx - 9, W - 200);
          g.lineTo(hx + 9, W - 200);
          g.lineTo(hx + 14, W - 66);
          g.fill();
          g.fillStyle = alpha('#c83a3a', 0.6);
          for (let k = 0; k < 3; k++) g.fillRect(hx - 13 + k * 1.6, W - 100 - k * 40, 26 - k * 3.2, 16);
          g.fillStyle = mix(P.mid, '#000000', 0.2);
          g.fillRect(hx - 12, W - 222, 24, 22);
          g.fillRect(hx - 14, W - 202, 28, 3);
          g.beginPath();
          g.moveTo(hx - 13, W - 222);
          g.lineTo(hx, W - 236);
          g.lineTo(hx + 13, W - 222);
          g.fill();
          dyn.push({ type: 'lighthouse', x: hx, y: W - 211 });
        }
      })
    );
    layers.push(
      layer(260, 660, 0.4, 0.8, (g) => {
        // the headland path: tussock grass and rocks
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 414 - n(x / TW) * 10;
        ridge(g, fn, 660, P.near);
        g.strokeStyle = mix(P.near, '#3a4a5a', 0.4);
        g.lineWidth = 1.4;
        for (let x = 0; x < TW; x += 5) {
          if (hash(x) < 0.55) continue;
          const h = 8 + hash(x * 3) * 18;
          g.beginPath();
          g.moveTo(x, fn(x));
          g.lineTo(x + (hash(x * 7) - 0.3) * 8, fn(x) - h);
          g.stroke();
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 3, 40, 140, true, 0.3), sea: { y: W }, stars: true };
  },
};

// ---------------------------------------------------------------- moving parts

export function dyn(ctx, d, x, y, t) {
  const s = d.s;
  if (d.type === 'isCanoe') {
    // an outrigger canoe: a long hull, a float on struts, paddlers or a sail
    const bob = Math.sin(t * 2 + d.x) * 1.2 * s;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.fillStyle = d.col || '#6a3a20';
    ctx.beginPath();
    ctx.moveTo(-40 * s, -6 * s);
    ctx.lineTo(44 * s, -6 * s);
    ctx.quadraticCurveTo(40 * s, 0, 30 * s, 0);
    ctx.lineTo(-32 * s, 0);
    ctx.quadraticCurveTo(-40 * s, 0, -40 * s, -6 * s);
    ctx.fill();
    ctx.fillStyle = '#4a2a14';
    ctx.fillRect(-20 * s, -12 * s, 2 * s, 8 * s);
    ctx.fillRect(16 * s, -12 * s, 2 * s, 8 * s);
    ctx.fillRect(-22 * s, -12 * s, 42 * s, 2 * s);
    ctx.fillRect(-26 * s, -14 * s, 50 * s, 3 * s);
    if (d.sail) {
      ctx.fillStyle = '#f4ece0';
      ctx.beginPath();
      ctx.moveTo(0, -8 * s);
      ctx.lineTo(4 * s, -52 * s);
      ctx.lineTo(30 * s, -12 * s);
      ctx.fill();
    }
    for (let k = 0; k < (d.crew || 0); k++) {
      const px = -26 * s + k * 18 * s;
      const sw = Math.sin(t * 7 + k * 0.4);
      ctx.fillStyle = '#2a1a14';
      ctx.beginPath();
      ctx.arc(px, -16 * s, 3 * s, 0, TAU);
      ctx.fill();
      ctx.fillRect(px - 2 * s, -13 * s, 4 * s, 8 * s);
      ctx.strokeStyle = '#8a6a3a';
      ctx.lineWidth = 1.4 * s;
      ctx.beginPath();
      ctx.moveTo(px + sw * 4 * s, -14 * s);
      ctx.lineTo(px - sw * 10 * s, 4 * s);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let k = 1; k < 4; k++) ctx.fillRect(-40 * s - k * 10 * s, 1 * s, 7 * s, 1);
    ctx.restore();
    return true;
  }
  if (d.type === 'isFish') {
    // a fish leaping out of the lagoon in an arc and splashing back
    const f = fract(t * 0.35 + d.phase);
    if (f < 0.25) {
      const p = f / 0.25;
      const fx = x + p * 40 * s;
      const fy = y - Math.sin(p * Math.PI) * 26 * s;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(-Math.cos(p * Math.PI) * 0.8);
      ctx.fillStyle = '#c8e0f0';
      ctx.beginPath();
      ctx.ellipse(0, 0, 6 * s, 2.4 * s, 0, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-5 * s, 0);
      ctx.lineTo(-9 * s, -3 * s);
      ctx.lineTo(-9 * s, 3 * s);
      ctx.fill();
      ctx.restore();
    } else if (f < 0.35) {
      const p = (f - 0.25) / 0.1;
      ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - p)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(x + 40 * s, y, 4 + p * 10, 1 + p * 2, 0, 0, TAU);
      ctx.stroke();
    }
    return true;
  }
  if (d.type === 'isDrum') {
    // a drummer at a big log drum on the sand
    const hit = Math.abs(Math.sin(t * 8));
    ctx.fillStyle = '#6a3a20';
    ctx.fillRect(x - 8 * s, y - 22 * s, 16 * s, 22 * s);
    ctx.fillStyle = '#e8d8b8';
    ctx.beginPath();
    ctx.ellipse(x, y - 22 * s, 8 * s, 2.4 * s, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#2a1a14';
    ctx.beginPath();
    ctx.arc(x + 16 * s, y - 34 * s, 4 * s, 0, TAU);
    ctx.fill();
    ctx.fillRect(x + 13 * s, y - 30 * s, 6 * s, 16 * s);
    ctx.fillRect(x + 13 * s, y - 14 * s, 2 * s, 14 * s);
    ctx.fillRect(x + 17 * s, y - 14 * s, 2 * s, 14 * s);
    ctx.strokeStyle = '#2a1a14';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(x + 14 * s, y - 27 * s);
    ctx.lineTo(x + 2 * s, y - 24 * s - hit * 8 * s);
    ctx.stroke();
    return true;
  }
  if (d.type === 'isSmoke') {
    // a lazy plume of smoke drifting off the crater
    for (let k = 0; k < 7; k++) {
      const f = fract(t * 0.04 + k / 7);
      ctx.fillStyle = `rgba(230,230,225,${0.35 * (1 - f)})`;
      ctx.beginPath();
      ctx.arc(x + f * 140 * s, y - 10 - f * 90 * s, (14 + f * 40) * s, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'isSteam') {
    // steam puffing out of a crack in the rocks
    for (let k = 0; k < 5; k++) {
      const f = fract(t * 0.4 + k / 5);
      ctx.fillStyle = `rgba(255,255,255,${0.3 * Math.sin(f * Math.PI)})`;
      ctx.beginPath();
      ctx.arc(x + Math.sin(f * 4 + k) * 6 * s, y - f * 60 * s, (6 + f * 12) * s, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'isParrot') {
    // a parrot flapping across, long tail streaming
    const flap = Math.sin(t * 12 + d.x) * 6 * s;
    const yy = y + Math.sin(t * 1.4 + d.x) * 10;
    ctx.fillStyle = d.col;
    ctx.beginPath();
    ctx.ellipse(x, yy, 6 * s, 3 * s, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 4 * s, yy);
    ctx.lineTo(x - 16 * s, yy + 2 * s);
    ctx.lineTo(x - 4 * s, yy + 2 * s);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 2 * s, yy - 1 * s);
    ctx.lineTo(x + 2 * s, yy - 1 * s - flap);
    ctx.lineTo(x + 5 * s, yy - 1 * s);
    ctx.fill();
    return true;
  }
  if (d.type === 'isHatchling') {
    // a baby turtle scuttling down to the waterline
    const f = fract(t * 0.08 + d.phase);
    const hx = x;
    const hy = y - f * 14;
    const step = Math.sin(t * 14 + d.phase * 10);
    ctx.fillStyle = '#3a2a20';
    ctx.beginPath();
    ctx.ellipse(hx, hy, 3 * s, 2.2 * s, 0, 0, TAU);
    ctx.fill();
    ctx.fillRect(hx - 4 * s, hy - 1 * s + step * s, 2 * s, 1.2 * s);
    ctx.fillRect(hx + 2 * s, hy - 1 * s - step * s, 2 * s, 1.2 * s);
    ctx.fillRect(hx - 0.8 * s, hy - 4 * s, 1.6 * s, 1.6 * s);
    return true;
  }
  if (d.type === 'isWave') {
    // a thin sheet of wave sliding up the sand and back
    const f = 0.5 + 0.5 * Math.sin(t * 0.7 + d.x * 0.01);
    ctx.fillStyle = 'rgba(255,240,230,0.5)';
    ctx.beginPath();
    ctx.ellipse(x + 128, y + f * 8, 220, 3, 0, 0, TAU);
    ctx.fill();
    return true;
  }
  if (d.type === 'isLanterns') {
    // a sagging string of paper lanterns swaying between two houses
    ctx.strokeStyle = 'rgba(40,30,30,0.8)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + d.w / 2, y + 30, x + d.w, y);
    ctx.stroke();
    for (let k = 0; k < 7; k++) {
      const f = (k + 0.5) / 7;
      const lx = x + f * d.w + Math.sin(t * 2 + k) * 1.4;
      const ly = y + Math.sin(f * Math.PI) * 15 + 6;
      const c = ['#ff7a5a', '#ffd060', '#ff5a8a'][k % 3];
      const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, 18);
      g.addColorStop(0, alpha(c, 0.4));
      g.addColorStop(1, alpha(c, 0));
      ctx.fillStyle = g;
      ctx.fillRect(lx - 18, ly - 18, 36, 36);
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 4, 5.4, 0, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'isBoat') {
    // a little boat with a lamp on a pole, its light trembling on the water
    const dir = d.vx < 0 ? -1 : 1;
    const bob = Math.sin(t * 1.8 + d.x) * 1.4 * s;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(dir, 1);
    const g = ctx.createRadialGradient(10 * s, -26 * s, 0, 10 * s, -26 * s, 40 * s);
    g.addColorStop(0, 'rgba(255,200,120,0.45)');
    g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-30 * s, -66 * s, 80 * s, 80 * s);
    ctx.fillStyle = 'rgba(255,210,140,0.35)';
    for (let k = 0; k < 4; k++) ctx.fillRect(4 * s + Math.sin(t * 3 + k) * 3, 4 * s + k * 4 * s, 12 * s - k * 2 * s, 1.2);
    ctx.fillStyle = '#1a1410';
    ctx.beginPath();
    ctx.moveTo(-24 * s, -8 * s);
    ctx.lineTo(26 * s, -8 * s);
    ctx.lineTo(18 * s, 0);
    ctx.lineTo(-18 * s, 0);
    ctx.fill();
    ctx.fillRect(9 * s, -28 * s, 2 * s, 20 * s);
    ctx.fillStyle = '#ffd890';
    ctx.fillRect(7 * s, -32 * s, 6 * s, 6 * s);
    ctx.fillStyle = '#1a1410';
    ctx.beginPath();
    ctx.arc(-8 * s, -14 * s, 3.4 * s, 0, TAU);
    ctx.fill();
    ctx.fillRect(-11 * s, -11 * s, 6 * s, 4 * s);
    ctx.restore();
    return true;
  }
  if (d.type === 'isLamp') {
    // a hurricane lamp on a boardwalk post
    const a = 0.85 + Math.sin(t * 5 + d.x) * 0.15;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 36);
    g.addColorStop(0, `rgba(255,200,120,${0.45 * a})`);
    g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 36, y - 36, 72, 72);
    ctx.fillStyle = '#ffd890';
    ctx.fillRect(x - 3, y - 4, 6, 8);
    ctx.fillStyle = '#2a2020';
    ctx.fillRect(x - 4, y - 6, 8, 2);
    return true;
  }
  return false;
}
