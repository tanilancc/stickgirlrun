// Chapter 9 backgrounds: a dry riverbed with acacias and a camp at dawn, a palm oasis round a
// spring, a kasbah of mud-brick towers, a valley of red rock arches in a sand wind, the white
// chalk desert, and a night market under the stars. Painted with the same tools as
// backgrounds.js; camel caravans, a water wheel, dust devils and market lamps move, drawn each
// frame by desertDyn below.

import { TW, periodic, layer, each, ridge, litColumns, hazeOver, cloudLayer } from './backgrounds.js';
import { hash } from './rng.js';
import { mix, alpha, TAU, fract } from './util.js';

// ---------------------------------------------------------------- silhouettes

/** An acacia: a thin forked trunk under a wide, flat umbrella of a crown. */
function acacia(g, x, yb, h, col) {
  g.fillStyle = col;
  g.strokeStyle = col;
  g.lineWidth = Math.max(1, h * 0.05);
  g.beginPath();
  g.moveTo(x, yb);
  g.lineTo(x - h * 0.02, yb - h * 0.55);
  g.lineTo(x - h * 0.3, yb - h * 0.85);
  g.moveTo(x - h * 0.02, yb - h * 0.55);
  g.lineTo(x + h * 0.25, yb - h * 0.88);
  g.stroke();
  for (let k = 0; k < 5; k++) {
    g.beginPath();
    g.ellipse(x - h * 0.45 + k * h * 0.22, yb - h * (0.9 + Math.sin(k * 1.7) * 0.04), h * 0.2, h * 0.07, 0, 0, TAU);
    g.fill();
  }
}

/** A date palm: a leaning ringed trunk with a fountain of fronds and hanging dates. */
function palm(g, x, yb, h, col, lean, dates) {
  const tx = x + lean * h * 0.25;
  const ty = yb - h;
  g.strokeStyle = col;
  g.lineWidth = Math.max(1.2, h * 0.045);
  g.beginPath();
  g.moveTo(x, yb);
  g.quadraticCurveTo(x + lean * h * 0.02, yb - h * 0.5, tx, ty);
  g.stroke();
  g.fillStyle = col;
  for (let k = 0; k < 9; k++) {
    const a = -Math.PI / 2 + (k / 8 - 0.5) * 3.4;
    const l = h * (0.34 + (k % 2) * 0.06);
    const ex = tx + Math.cos(a) * l;
    const ey = ty + Math.sin(a) * l * 0.55 + l * 0.35;
    g.beginPath();
    g.moveTo(tx, ty);
    g.quadraticCurveTo(tx + Math.cos(a) * l * 0.55, ty + Math.sin(a) * l * 0.7 - l * 0.12, ex, ey);
    g.quadraticCurveTo(tx + Math.cos(a) * l * 0.5, ty + Math.sin(a) * l * 0.5, tx, ty + 2);
    g.fill();
  }
  if (dates) {
    g.fillStyle = dates;
    for (let k = -1; k <= 1; k++) {
      g.beginPath();
      g.ellipse(tx + k * h * 0.04, ty + h * 0.07, h * 0.022, h * 0.05, 0, 0, TAU);
      g.fill();
    }
  }
}

/** A camel, side on: long legs, one hump, neck bowed forward. */
export function camel(g, x, y, s, col, flip = false, step = 0) {
  const d = flip ? -1 : 1;
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(x, y - 15 * s, 9 * s, 4.6 * s, 0, 0, TAU);
  g.fill();
  g.beginPath();
  g.ellipse(x - 1 * d * s, y - 19 * s, 5 * s, 4 * s, 0, 0, TAU);
  g.fill();
  g.beginPath();
  g.moveTo(x + 7 * d * s, y - 17 * s);
  g.quadraticCurveTo(x + 13 * d * s, y - 16 * s, x + 13 * d * s, y - 24 * s);
  g.lineTo(x + 17 * d * s, y - 24 * s);
  g.lineTo(x + 17 * d * s, y - 22 * s);
  g.lineTo(x + 15 * d * s, y - 21 * s);
  g.quadraticCurveTo(x + 15 * d * s, y - 13 * s, x + 8 * d * s, y - 12 * s);
  g.fill();
  const sw = Math.sin(step) * 2.2 * s;
  for (const [lx, ph] of [
    [-6, 1],
    [-4, -1],
    [4, -1],
    [6, 1],
  ]) {
    g.fillRect(x + lx * d * s + ph * sw * 0.5, y - 12 * s, 1.3 * s, 12 * s);
  }
}

/** A mud-brick tower with tapering walls, crenellations and little slit windows. */
function mudTower(g, x, yb, w, h, col, dark) {
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(x, yb);
  g.lineTo(x + w * 0.08, yb - h);
  g.lineTo(x + w * 0.92, yb - h);
  g.lineTo(x + w, yb);
  g.fill();
  const n = Math.max(3, Math.round(w / 7));
  for (let k = 0; k < n; k++) {
    if (k % 2) continue;
    g.fillRect(x + w * 0.08 + (k / n) * w * 0.84, yb - h - 4, (w * 0.84) / n, 4);
  }
  g.fillStyle = dark;
  for (let r = 0; r < 3; r++) {
    for (let k = 0; k < 3; k++) {
      if (hash(x + r * 7 + k) < 0.4) continue;
      g.fillRect(x + w * (0.25 + k * 0.22), yb - h * (0.3 + r * 0.22), Math.max(1, w * 0.04), Math.max(2, h * 0.07));
    }
  }
}

/** A sandstone fin with a hole worn right through it. */
function rockArch(g, x, yb, w, h, col, sky) {
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(x, yb);
  g.lineTo(x + w * 0.06, yb - h * 0.8);
  g.quadraticCurveTo(x + w * 0.5, yb - h * 1.08, x + w * 0.94, yb - h * 0.8);
  g.lineTo(x + w, yb);
  g.fill();
  g.fillStyle = sky;
  g.beginPath();
  g.moveTo(x + w * 0.22, yb);
  g.lineTo(x + w * 0.22, yb - h * 0.45);
  g.quadraticCurveTo(x + w * 0.5, yb - h * 0.86, x + w * 0.78, yb - h * 0.45);
  g.lineTo(x + w * 0.78, yb);
  g.fill();
}

/** A chalk "mushroom": a narrow worn stem under a wide white cap. */
function chalkMushroom(g, x, yb, h, col, shade) {
  const cw = h * (0.6 + hash(x) * 0.4);
  g.fillStyle = shade;
  g.beginPath();
  g.moveTo(x - cw * 0.18, yb);
  g.quadraticCurveTo(x - cw * 0.08, yb - h * 0.4, x - cw * 0.16, yb - h * 0.7);
  g.lineTo(x + cw * 0.16, yb - h * 0.7);
  g.quadraticCurveTo(x + cw * 0.08, yb - h * 0.4, x + cw * 0.2, yb);
  g.fill();
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(x, yb - h * 0.78, cw * 0.5, h * 0.2, 0, 0, TAU);
  g.fill();
}

/** A market tent: a peaked awning on two poles, striped. */
function tent(g, x, yb, w, h, col, stripe) {
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(x, yb - h * 0.55);
  g.lineTo(x + w / 2, yb - h);
  g.lineTo(x + w, yb - h * 0.55);
  g.lineTo(x + w, yb);
  g.lineTo(x, yb);
  g.fill();
  g.fillStyle = stripe;
  for (let k = 1; k < 4; k++) {
    const u = k / 4;
    g.beginPath();
    g.moveTo(x + w / 2, yb - h);
    g.lineTo(x + w * u - 2, yb - h * 0.55);
    g.lineTo(x + w * u + 2, yb - h * 0.55);
    g.fill();
  }
}

// ---------------------------------------------------------------- themes

export const DESERT_THEMES = {
  wadi(P, rng) {
    const layers = [];
    layers.push(
      layer(200, 620, 0.04, 0.5, (g) => {
        // far table mountains, lit pink from the left by the rising sun
        const n = periodic(rng, 2, 3, 0.4);
        const fn = (x) => 360 - Math.max(0.15, 0.6 + n(x / TW) * 0.5) * 90;
        litColumns(g, fn, 620, { lit: mix(P.far, '#ffc8b0', 0.4), dark: mix(P.far, '#6a5070', 0.35), sunLeft: true, contrast: 2, smooth: 12 });
        hazeOver(g, P.haze, 220, 620, 0.3, 0.5);
      })
    );
    layers.push(
      layer(200, 640, 0.14, 0.6, (g, dyn) => {
        // the far bank of the wadi with its acacias, and a caravan setting off along it
        const n = periodic(rng, 4, 3, 0.5);
        const fn = (x) => 396 - Math.abs(n(x / TW)) * 22;
        ridge(g, fn, 640, P.mid);
        for (let x = rng() * 120; x < TW; x += 90 + rng() * 160) each(x, 40, (xx) => acacia(g, xx, fn(xx) + 3, 26 + rng() * 22, mix('#5a4a2a', P.mid, 0.35)));
        dyn.push({ type: 'caravan', x: rng() * TW, y: 392, s: 0.55, n: 7, vx: 6, col: mix('#4a3020', P.mid, 0.35), span: 160 });
        hazeOver(g, P.haze, 240, 640, 0.12, 0.2, 200);
      })
    );
    layers.push(
      layer(200, 660, 0.36, 0.8, (g) => {
        // the near bank: bigger acacias and the camp being packed up
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 408 - n(x / TW) * 8;
        ridge(g, fn, 660, P.near);
        for (let x = rng() * 200; x < TW; x += 260 + rng() * 320) each(x, 90, (xx) => acacia(g, xx, fn(xx) + 4, 90 + rng() * 50, mix('#2a2010', P.near, 0.35)));
        for (let i = 0; i < 4; i++) {
          const x = rng() * TW;
          each(x, 60, (xx) => {
            tent(g, xx, fn(xx) + 3, 54, 28, mix('#3a2a20', P.near, 0.3), mix('#e8d8b8', P.near, 0.45));
            camel(g, xx + 80, fn(xx + 80) + 3, 1.3, mix('#5a3a24', P.near, 0.25), false, 0);
            camel(g, xx + 110, fn(xx + 110) + 3, 1.2, mix('#5a3a24', P.near, 0.3), true, 1);
          });
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 4, 40, 170, true, 0.6), birds: true };
  },

  oasis(P, rng) {
    const layers = [];
    const W = 392;
    layers.push(
      layer(200, W + 2, 0.04, 0.5, (g) => {
        // golden dunes all round the oasis, a soft lit side and a shadow side
        const n = periodic(rng, 3, 2, 0.4);
        const fn = (x) => W - 10 - (0.5 + 0.5 * n(x / TW)) * 80;
        litColumns(g, fn, W + 2, { lit: mix(P.far, '#fff0d0', 0.4), dark: mix(P.far, '#a07a58', 0.4), sunLeft: false, contrast: 2.4, smooth: 20 });
        hazeOver(g, P.haze, 200, W + 2, 0.2, 0.4, 200);
      })
    );
    layers.push(
      layer(120, W + 60, 0.14, 0.6, (g, dyn) => {
        // the palm grove round the spring, mirrored in the water, and the water wheel
        for (let i = 0; i < 60; i++) {
          const x = rng() * TW;
          each(x, 40, (xx) => palm(g, xx, W + 2, 60 + rng() * 70, mix('#2a4a24', P.mid, 0.35 + rng() * 0.2), (rng() - 0.5) * 1.4, null));
        }
        for (let i = 0; i < 2; i++) dyn.push({ type: 'noria', x: rng() * TW, y: W - 4, s: 1, col: mix('#5a3a20', P.mid, 0.3), span: 60 });
        hazeOver(g, P.haze, 120, W + 60, 0.08, 0.14, 120);
      })
    );
    layers.push(
      layer(160, 660, 0.4, 0.8, (g) => {
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 410 - n(x / TW) * 6;
        ridge(g, fn, 660, P.near);
        for (let x = rng() * 160; x < TW; x += 200 + rng() * 260) each(x, 80, (xx) => palm(g, xx, fn(xx) + 4, 130 + rng() * 60, mix('#18301a', P.near, 0.25), (rng() - 0.5) * 1.6, mix('#8a4a1a', P.near, 0.2)));
        // donkeys and people carrying water from the spring
        for (let i = 0; i < 10; i++) {
          const x = rng() * TW;
          const y = fn(x) + 3;
          g.fillStyle = mix(['#f4ece0', '#3a6ab0', '#c8483a', '#e8b040'][i % 4], P.near, 0.3);
          g.beginPath();
          g.moveTo(x - 4, y);
          g.lineTo(x - 2, y - 15);
          g.lineTo(x + 2, y - 15);
          g.lineTo(x + 4, y);
          g.fill();
          g.fillStyle = mix('#2a1a10', P.near, 0.2);
          g.beginPath();
          g.arc(x, y - 17, 2.4, 0, TAU);
          g.fill();
          g.fillStyle = mix('#b8703a', P.near, 0.2);
          g.beginPath();
          g.ellipse(x + 5, y - 9, 2.4, 3.2, 0, 0, TAU);
          g.fill();
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 4, 30, 150, true, 0.6), sea: { y: W }, birds: true };
  },

  kasbah(P, rng) {
    const layers = [];
    layers.push(
      layer(200, 620, 0.04, 0.5, (g) => {
        // bare mountains in the heat haze
        const n = periodic(rng, 3, 3, 0.55);
        const fn = (x) => 350 - (0.3 + 0.7 * Math.abs(n(x / TW))) * 80;
        litColumns(g, fn, 620, { lit: mix(P.far, '#ffe8c8', 0.3), dark: mix(P.far, '#8a6a70', 0.3), sunLeft: false, contrast: 1.6, smooth: 10 });
        hazeOver(g, P.haze, 220, 620, 0.35, 0.55);
      })
    );
    layers.push(
      layer(160, 640, 0.14, 0.6, (g) => {
        // the kasbah climbing its hill, tower behind tower
        const n = periodic(rng, 3, 3, 0.5);
        const fn = (x) => 398 - Math.max(0, n(x / TW)) * 40;
        ridge(g, fn, 640, P.mid);
        for (let x = 0; x < TW; x += 18 + hash(x) * 26) {
          const w = 22 + hash(x * 3) * 26;
          const h = 30 + hash(x * 5) * 60;
          mudTower(g, x, fn(x) + 4, w, h, mix(P.mid, hash(x * 7) > 0.5 ? '#e8b080' : '#8a4a28', 0.25), mix('#3a1a0a', P.mid, 0.3));
        }
        for (let i = 0; i < 10; i++) {
          const x = rng() * TW;
          each(x, 30, (xx) => palm(g, xx, fn(xx) + 6, 30 + rng() * 20, mix('#3a4a24', P.mid, 0.4), (rng() - 0.5), null));
        }
        hazeOver(g, P.haze, 220, 640, 0.1, 0.18, 160);
      })
    );
    layers.push(
      layer(200, 660, 0.4, 0.8, (g) => {
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 408 - n(x / TW) * 6;
        ridge(g, fn, 660, P.near);
        for (let x = rng() * 200; x < TW; x += 240 + rng() * 300) {
          each(x, 120, (xx) => {
            mudTower(g, xx, fn(xx) + 4, 60 + rng() * 30, 120 + rng() * 60, mix('#c07a48', P.near, 0.3), mix('#2a0e04', P.near, 0.2));
            // a carpet hung over the wall to air
            g.fillStyle = mix(['#a8282a', '#2a4a8a', '#c8883a'][Math.floor(rng() * 3)], P.near, 0.25);
            g.fillRect(xx + 14, fn(xx) - 90, 18, 34);
          });
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 3, 40, 150, true, 0.5), birds: true, shimmer: true };
  },

  arches(P, rng) {
    const layers = [];
    layers.push(
      layer(160, 620, 0.04, 0.5, (g) => {
        // far mesas and buttes, banded red
        const n = periodic(rng, 3, 2, 0.4);
        const fn = (x) => {
          const v = n(x / TW);
          return v > 0.1 ? 300 - v * 60 : 370 - (v + 1) * 10;
        };
        litColumns(g, fn, 620, { lit: mix(P.far, '#ffd0a8', 0.3), dark: mix(P.far, '#7a3a40', 0.35), sunLeft: false, contrast: 1.8, smooth: 3 });
        hazeOver(g, P.haze, 180, 620, 0.3, 0.55, 160);
      })
    );
    layers.push(
      layer(120, 640, 0.14, 0.6, (g, dyn) => {
        const n = periodic(rng, 4, 3, 0.5);
        const fn = (x) => 400 - Math.abs(n(x / TW)) * 18;
        ridge(g, fn, 640, P.mid);
        for (let i = 0; i < 9; i++) {
          const x = rng() * TW;
          const w = 90 + rng() * 90;
          each(x, w, (xx) => rockArch(g, xx, fn(xx) + 4, w, 90 + rng() * 80, mix(P.mid, '#e08a5a', 0.15 + rng() * 0.15), mix(P.sky[2], P.haze, 0.5)));
        }
        for (let i = 0; i < 3; i++) dyn.push({ type: 'dustdevil', x: rng() * TW, y: 404, s: 0.8 + rng() * 0.5, phase: rng() * 10, vx: 14, col: P.haze, span: 120 });
        hazeOver(g, P.haze, 200, 640, 0.12, 0.2, 160);
      })
    );
    layers.push(
      layer(140, 660, 0.4, 0.8, (g) => {
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 408 - n(x / TW) * 8;
        ridge(g, fn, 660, P.near);
        // great arches close by, and balanced rocks on thin stalks
        for (let x = rng() * 300; x < TW; x += 420 + rng() * 380) {
          const w = 200 + rng() * 120;
          each(x, w, (xx) => rockArch(g, xx, fn(xx) + 4, w, 190 + rng() * 60, mix(P.near, '#c05a32', 0.25), mix(P.sky[2], P.haze, 0.4)));
        }
        for (let x = rng() * 200; x < TW; x += 300 + rng() * 300) {
          each(x, 40, (xx) => {
            const h = 50 + rng() * 40;
            g.fillStyle = mix('#5a200e', P.near, 0.3);
            g.fillRect(xx - 5, fn(xx) - h, 10, h + 4);
            g.beginPath();
            g.ellipse(xx, fn(xx) - h - 12, 22, 14, 0, 0, TAU);
            g.fill();
          });
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 4, 40, 160, true, 0.6) };
  },

  whitedesert(P, rng) {
    const layers = [];
    layers.push(
      layer(200, 620, 0.04, 0.5, (g) => {
        // low golden dunes far off, under a soft evening sky
        const n = periodic(rng, 3, 2, 0.4);
        const fn = (x) => 376 - (0.5 + 0.5 * n(x / TW)) * 40;
        litColumns(g, fn, 620, { lit: mix(P.far, '#ffe0c0', 0.35), dark: mix(P.far, '#a08898', 0.35), sunLeft: false, contrast: 2.2, smooth: 20 });
        hazeOver(g, P.haze, 220, 620, 0.3, 0.5);
      })
    );
    layers.push(
      layer(160, 640, 0.14, 0.6, (g, dyn) => {
        // a field of chalk mushrooms and pillars, white as snow
        const n = periodic(rng, 4, 3, 0.5);
        const fn = (x) => 402 - Math.abs(n(x / TW)) * 10;
        ridge(g, fn, 640, mix(P.mid, '#e8c8a0', 0.4));
        for (let x = 0; x < TW; x += 30 + hash(x) * 70) chalkMushroom(g, x, fn(x) + 4, 24 + hash(x * 3) * 46, mix(P.mid, '#ffffff', 0.4), mix(P.mid, '#b8a898', 0.35));
        for (let i = 0; i < 2; i++) dyn.push({ type: 'fennec', x: rng() * TW, y: 400, s: 0.8, phase: rng() * 10, span: 40 });
        hazeOver(g, P.haze, 200, 640, 0.08, 0.16, 160);
      })
    );
    layers.push(
      layer(160, 660, 0.4, 0.8, (g) => {
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 410 - n(x / TW) * 6;
        ridge(g, fn, 660, mix(P.near, '#e0c8a0', 0.35));
        for (let x = rng() * 200; x < TW; x += 260 + rng() * 280) each(x, 80, (xx) => chalkMushroom(g, xx, fn(xx) + 5, 110 + rng() * 70, mix(P.near, '#ffffff', 0.45), mix(P.near, '#9a8a7a', 0.3)));
        // a jeep and a little camp where the tour stops for the sunset
        for (let i = 0; i < 2; i++) {
          const x = rng() * TW;
          each(x, 60, (xx) => {
            const y = fn(xx) + 4;
            g.fillStyle = mix('#e8e0d0', P.near, 0.3);
            g.fillRect(xx, y - 16, 40, 10);
            g.fillRect(xx + 8, y - 24, 22, 9);
            g.fillStyle = mix('#2a2420', P.near, 0.2);
            g.beginPath();
            g.arc(xx + 9, y - 5, 5, 0, TAU);
            g.arc(xx + 32, y - 5, 5, 0, TAU);
            g.fill();
          });
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 5, 40, 170, true, 0.7) };
  },

  souk(P, rng) {
    const layers = [];
    layers.push(
      layer(200, 620, 0.04, 0.5, (g) => {
        // dunes black against the starry sky
        const n = periodic(rng, 3, 2, 0.4);
        const fn = (x) => 380 - (0.5 + 0.5 * n(x / TW)) * 50;
        ridge(g, fn, 620, P.far);
        hazeOver(g, P.haze, 260, 620, 0.12, 0.3, 240);
      })
    );
    layers.push(
      layer(160, 640, 0.14, 0.6, (g, dyn) => {
        // the old town behind the market: domes, a minaret, lit windows
        const n = periodic(rng, 3, 3, 0.5);
        const fn = (x) => 398 - Math.max(0, n(x / TW)) * 24;
        ridge(g, fn, 640, P.mid);
        for (let x = 0; x < TW; x += 20 + hash(x) * 30) {
          const w = 24 + hash(x * 3) * 30;
          const h = 20 + hash(x * 5) * 40;
          g.fillStyle = mix(P.mid, '#3a2a3a', 0.3);
          g.fillRect(x, fn(x) + 4 - h, w, h);
          if (hash(x * 9) > 0.6) {
            g.beginPath();
            g.arc(x + w / 2, fn(x) + 4 - h, w * 0.32, Math.PI, 0);
            g.fill();
          }
          g.fillStyle = alpha(P.window, 0.8);
          for (let k = 0; k < 3; k++) if (hash(x * 13 + k) > 0.55) g.fillRect(x + 4 + k * (w / 3), fn(x) + 4 - h * 0.6, 2.4, 3.4);
        }
        for (let i = 0; i < 3; i++) {
          const x = rng() * TW;
          each(x, 20, (xx) => {
            const yb = fn(xx) + 4;
            g.fillStyle = mix(P.mid, '#3a2a3a', 0.3);
            g.fillRect(xx - 6, yb - 110, 12, 110);
            g.fillRect(xx - 9, yb - 86, 18, 4);
            g.beginPath();
            g.arc(xx, yb - 110, 6, Math.PI, 0);
            g.fill();
            g.fillStyle = alpha(P.window, 0.9);
            g.fillRect(xx - 1.5, yb - 100, 3, 5);
          });
        }
        for (let i = 0; i < 30; i++) dyn.push({ type: 'soukLamp', x: rng() * TW, y: 340 + rng() * 50, s: 0.5 + rng() * 0.4, phase: rng() * 10, col: ['#ffb860', '#ff8a50', '#ffd890', '#e8604a'][i % 4], span: 20 });
      })
    );
    layers.push(
      layer(240, 660, 0.4, 0.8, (g, dyn) => {
        // the market itself: rows of awnings, each with its lamps
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 408 - n(x / TW) * 4;
        ridge(g, fn, 660, P.near);
        for (let x = rng() * 100; x < TW; x += 120 + rng() * 160) {
          const w = 70 + rng() * 40;
          each(x, w, (xx) => {
            tent(g, xx, fn(xx) + 4, w, 70, mix(['#5a1a2a', '#1a2a5a', '#5a3a14'][Math.floor(rng() * 3)], P.near, 0.4), mix('#c8a060', P.near, 0.55));
            g.fillStyle = alpha(P.lamp, 0.22);
            g.fillRect(xx + 4, fn(xx) - 34, w - 8, 36);
          });
          dyn.push({ type: 'soukLamp', x: x + w * 0.3, y: fn(x) - 40, s: 1.1, phase: rng() * 10, col: '#ffb860', span: 30 });
          dyn.push({ type: 'soukLamp', x: x + w * 0.7, y: fn(x) - 40, s: 1, phase: rng() * 10, col: '#ff9a50', span: 30 });
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 3, 40, 140, true, 0.35), stars: true };
  },
};

// ---------------------------------------------------------------- moving parts

/** Draw a chapter 9 moving part. Returns false when the part is not one of ours. */
export function desertDyn(ctx, d, x, y, t) {
  if (d.type === 'caravan') {
    // a line of camels walking slowly along the far bank, heads nodding
    for (let k = 0; k < d.n; k++) camel(ctx, x - k * 22 * d.s * 1.6, y, d.s, d.col, false, t * 3 + k * 1.3);
    return true;
  }
  if (d.type === 'noria') {
    // an old wooden wheel turning in the spring, buckets tipping
    const r = 20 * d.s;
    const a0 = t * 0.6;
    ctx.strokeStyle = d.col;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y - r, r, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = 1.2;
    for (let k = 0; k < 8; k++) {
      const a = a0 + (k / 8) * TAU;
      ctx.beginPath();
      ctx.moveTo(x, y - r);
      ctx.lineTo(x + Math.cos(a) * r, y - r + Math.sin(a) * r);
      ctx.stroke();
      ctx.fillStyle = d.col;
      ctx.fillRect(x + Math.cos(a) * r - 2, y - r + Math.sin(a) * r - 2, 4, 4);
    }
    ctx.fillRect(x - 2, y - r, 4, r);
    return true;
  }
  if (d.type === 'dustdevil') {
    // a little whirl of sand skating across the valley floor
    const s = d.s;
    const sway = Math.sin(t * 1.3 + d.phase) * 6;
    for (let k = 0; k < 9; k++) {
      const u = k / 8;
      const w = (4 + u * 18) * s;
      const yy = y - u * 60 * s;
      const xx = x + sway * u + Math.sin(t * 6 + k + d.phase) * w * 0.3;
      ctx.fillStyle = alpha(d.col, 0.22 * (1 - u * 0.6));
      ctx.beginPath();
      ctx.ellipse(xx, yy, w, 3 * s, 0, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'fennec') {
    // a fennec fox with enormous ears, sitting up, then darting a few steps
    const hop = fract(t * 0.15 + d.phase);
    const dx = hop > 0.8 ? (hop - 0.8) * 5 * 30 : 0;
    const by = y - (hop > 0.8 ? Math.abs(Math.sin((hop - 0.8) * 15)) * 3 : 0);
    const fx = x + dx;
    ctx.fillStyle = '#d8b088';
    ctx.beginPath();
    ctx.ellipse(fx, by - 4, 4.4 * d.s, 3 * d.s, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(fx + 4 * d.s, by - 7 * d.s, 2.4 * d.s, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fx + 3 * d.s, by - 8 * d.s);
    ctx.lineTo(fx + 1.6 * d.s, by - 14 * d.s);
    ctx.lineTo(fx + 4.4 * d.s, by - 9 * d.s);
    ctx.moveTo(fx + 5 * d.s, by - 8.6 * d.s);
    ctx.lineTo(fx + 7 * d.s, by - 14 * d.s);
    ctx.lineTo(fx + 6.4 * d.s, by - 8 * d.s);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fx - 4 * d.s, by - 4 * d.s);
    ctx.quadraticCurveTo(fx - 9 * d.s, by - 3 * d.s, fx - 10 * d.s, by - 7 * d.s);
    ctx.lineWidth = 2 * d.s;
    ctx.strokeStyle = '#c89a70';
    ctx.stroke();
    return true;
  }
  if (d.type === 'soukLamp') {
    // a pierced brass lamp, its light breathing
    const s = d.s;
    const f = 0.75 + 0.25 * Math.sin(t * 3 + d.phase) * Math.sin(t * 1.7 + d.phase * 2);
    const gl = ctx.createRadialGradient(x, y, 0, x, y, 18 * s);
    gl.addColorStop(0, alpha(d.col, 0.5 * f));
    gl.addColorStop(1, alpha(d.col, 0));
    ctx.fillStyle = gl;
    ctx.fillRect(x - 18 * s, y - 18 * s, 36 * s, 36 * s);
    ctx.fillStyle = mix(d.col, '#ffffff', 0.3 * f);
    ctx.beginPath();
    ctx.moveTo(x, y - 5 * s);
    ctx.lineTo(x + 3 * s, y);
    ctx.lineTo(x, y + 4 * s);
    ctx.lineTo(x - 3 * s, y);
    ctx.fill();
    return true;
  }
  return false;
}
