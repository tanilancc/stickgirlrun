// Chapter 16 backgrounds: The Outback. A red dust road at dawn with a road train on it, a billabong
// under paperbarks with pelicans, a plain of termite mounds at noon, a cattle station with its
// windpump, a dust storm rolling in at sunset and a night camp under the Milky Way. Road trains,
// windpumps, kangaroos, emus, pelicans, cattle, dust and campfires move, drawn each frame by dyn below.

import { TW, periodic, layer, each, ridge, litColumns, hazeOver, cloudLayer, tree } from './backgrounds.js';
import { milkyTile } from './backgrounds-skies.js';
import { hash, mulberry32 } from './rng.js';
import { mix, alpha, TAU, fract } from './util.js';

// ---------------------------------------------------------------- silhouettes

/** A flat-topped mesa with a lit face and a shadowed one. */
function mesa(g, x, yb, w, h, lit, dark) {
  g.fillStyle = dark;
  g.beginPath();
  g.moveTo(x - w * 0.62, yb);
  g.lineTo(x - w * 0.42, yb - h * 0.7);
  g.lineTo(x - w * 0.36, yb - h);
  g.lineTo(x + w * 0.4, yb - h);
  g.lineTo(x + w * 0.46, yb - h * 0.72);
  g.lineTo(x + w * 0.62, yb);
  g.fill();
  g.fillStyle = lit;
  g.beginPath();
  g.moveTo(x - w * 0.62, yb);
  g.lineTo(x - w * 0.42, yb - h * 0.7);
  g.lineTo(x - w * 0.36, yb - h);
  g.lineTo(x - w * 0.05, yb - h);
  g.lineTo(x + w * 0.02, yb);
  g.fill();
  // horizontal strata
  g.fillStyle = alpha('#000000', 0.12);
  for (let k = 1; k < 4; k++) g.fillRect(x - w * 0.5, yb - h * (k / 4), w, 2);
}

/** A gum tree: a pale crooked trunk and a few separate clumps of grey-green leaves. */
function gum(g, x, yb, h, trunk, leaf, rng) {
  g.strokeStyle = trunk;
  g.lineCap = 'round';
  g.lineWidth = h * 0.07;
  g.beginPath();
  g.moveTo(x, yb);
  g.quadraticCurveTo(x + h * 0.08, yb - h * 0.5, x - h * 0.05, yb - h * 0.72);
  g.stroke();
  const tips = [
    [x - h * 0.05, yb - h * 0.72],
    [x + h * 0.28, yb - h * 0.62],
    [x - h * 0.3, yb - h * 0.55],
  ];
  g.lineWidth = h * 0.035;
  for (const [tx, ty] of tips.slice(1)) {
    g.beginPath();
    g.moveTo(x + h * 0.03, yb - h * 0.45);
    g.quadraticCurveTo((x + tx) / 2, ty + h * 0.05, tx, ty);
    g.stroke();
  }
  g.lineCap = 'butt';
  g.fillStyle = leaf;
  for (const [tx, ty] of tips) {
    for (let k = 0; k < 4; k++) {
      g.beginPath();
      g.ellipse(tx + (rng() - 0.5) * h * 0.24, ty - h * 0.08 + (rng() - 0.5) * h * 0.12, h * 0.14, h * 0.08, 0, 0, TAU);
      g.fill();
    }
  }
}

/** A termite mound: a lumpy tall cone of red earth. */
function mound(g, x, yb, h, col, shade) {
  const w = h * 0.38;
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(x - w, yb);
  g.quadraticCurveTo(x - w * 0.8, yb - h * 0.5, x - w * 0.3, yb - h * 0.85);
  g.quadraticCurveTo(x - w * 0.1, yb - h * 1.04, x + w * 0.1, yb - h * 0.92);
  g.quadraticCurveTo(x + w * 0.3, yb - h * 0.78, x + w * 0.4, yb - h * 0.6);
  g.quadraticCurveTo(x + w * 0.75, yb - h * 0.55, x + w, yb);
  g.fill();
  g.fillStyle = shade;
  g.beginPath();
  g.moveTo(x + w * 0.1, yb - h * 0.92);
  g.quadraticCurveTo(x + w * 0.3, yb - h * 0.78, x + w * 0.4, yb - h * 0.6);
  g.quadraticCurveTo(x + w * 0.75, yb - h * 0.55, x + w, yb);
  g.lineTo(x + w * 0.2, yb);
  g.fill();
}

/** A clump of spinifex: a spiky dome of grass. */
function tussock(g, x, yb, w, col) {
  g.strokeStyle = col;
  g.lineWidth = 1.4;
  g.beginPath();
  for (let k = 0; k < 11; k++) {
    const a = Math.PI * (0.08 + (k / 10) * 0.84);
    g.moveTo(x, yb);
    g.lineTo(x - Math.cos(a) * w, yb - Math.sin(a) * w * 0.7);
  }
  g.stroke();
}

/** A corrugated-iron homestead with a deep verandah. */
function homestead(g, x, yb, s, wall, roof, lit) {
  g.fillStyle = wall;
  g.fillRect(x, yb - 34 * s, 110 * s, 34 * s);
  g.fillStyle = roof;
  g.beginPath();
  g.moveTo(x - 16 * s, yb - 22 * s);
  g.lineTo(x + 10 * s, yb - 56 * s);
  g.lineTo(x + 100 * s, yb - 56 * s);
  g.lineTo(x + 126 * s, yb - 22 * s);
  g.fill();
  g.fillStyle = alpha('#000000', 0.18);
  for (let k = 0; k < 14; k++) g.fillRect(x - 10 * s + k * 9 * s, yb - 52 * s, 1.2 * s, 28 * s);
  g.fillStyle = mix(wall, '#000000', 0.5);
  for (let k = 0; k < 6; k++) g.fillRect(x - 12 * s + k * 26 * s, yb - 22 * s, 2.4 * s, 22 * s);
  g.fillStyle = lit;
  g.fillRect(x + 20 * s, yb - 26 * s, 14 * s, 12 * s);
  g.fillRect(x + 76 * s, yb - 26 * s, 14 * s, 12 * s);
  // a rainwater tank beside it
  g.fillStyle = mix(roof, '#ffffff', 0.15);
  g.fillRect(x + 128 * s, yb - 30 * s, 24 * s, 30 * s);
  g.fillStyle = alpha('#000000', 0.16);
  for (let k = 1; k < 6; k++) g.fillRect(x + 128 * s, yb - 30 * s + k * 5 * s, 24 * s, 1);
}

/** A post-and-wire fence line along a ridge function. */
function fence(g, fn, x0, x1, gap, h, col) {
  g.fillStyle = col;
  for (let x = x0; x < x1; x += gap) g.fillRect(x, fn(x) - h, 3, h);
  g.strokeStyle = col;
  g.lineWidth = 1;
  for (const f of [0.35, 0.7]) {
    g.beginPath();
    for (let x = x0; x <= x1; x += gap) g.lineTo(x + 1, fn(x) - h * f);
    g.stroke();
  }
}

// ---------------------------------------------------------------- themes

export const THEMES = {
  redroad(P, rng) {
    const layers = [];
    layers.push(
      layer(160, 620, 0.04, 0.5, (g) => {
        // a long low range with a couple of mesas, purple in the dawn
        const n = periodic(rng, 2, 3, 0.5);
        const fn = (x) => 352 - (0.5 + 0.5 * n(x / TW)) * 40;
        ridge(g, fn, 620, P.far);
        for (let x = 300; x < TW; x += 1024) mesa(g, x, fn(x) + 6, 260, 70, mix(P.far, '#e8a07a', 0.35), mix(P.far, '#5a3a5a', 0.25));
        hazeOver(g, P.haze, 220, 620, 0.25, 0.4, 0);
      })
    );
    layers.push(
      layer(260, 640, 0.14, 0.6, (g, dyn) => {
        // the flat red plain, the road running across it, a road train on the road
        const fn = () => 396;
        g.fillStyle = P.mid;
        g.fillRect(0, fn(), TW, 640 - fn());
        g.fillStyle = mix(P.mid, '#5a2a14', 0.3);
        g.fillRect(0, 384, TW, 8);
        g.fillStyle = alpha('#fff0c0', 0.5);
        for (let x = 0; x < TW; x += 64) g.fillRect(x, 387, 26, 1.4);
        const r = mulberry32(3);
        for (let x = 20; x < TW; x += 40 + r() * 90) tussock(g, x, fn() - 2 + r() * 4, 6 + r() * 8, mix(P.mid, '#c8b060', 0.45));
        for (let x = 160; x < TW; x += 700) gum(g, x, fn(), 60 + hash(x) * 30, mix(P.mid, '#e8d8c8', 0.55), mix(P.mid, '#7a8a5a', 0.55), r);
        dyn.push({ type: 'obTrain', x: 400, y: 391, s: 0.7, vx: 70, span: 240 });
        dyn.push({ type: 'obDust', x: 300, y: 386, s: 0.8, span: 120 });
        hazeOver(g, P.haze, 300, 640, 0.08, 0.14, 100);
      })
    );
    layers.push(
      layer(300, 660, 0.4, 0.8, (g, dyn) => {
        // the road verge: spinifex, a few rocks, kangaroos bounding alongside
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 414 - n(x / TW) * 6;
        ridge(g, fn, 660, P.near);
        const r = mulberry32(5);
        for (let x = 10; x < TW; x += 30 + r() * 60) tussock(g, x, fn(x) + 1, 10 + r() * 12, mix(P.near, '#c8b060', 0.5));
        for (let k = 0; k < 3; k++) dyn.push({ type: 'obRoo', x: 200 + k * 60, y: fn(200 + k * 60) + 1, s: 0.8 + k * 0.1, vx: 34, phase: k * 0.6, span: 60 });
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 4, 60, 220, true, 0.7), birds: true };
  },

  billabong(P, rng) {
    const layers = [];
    const W = 386;
    layers.push(
      layer(120, 620, 0.04, 0.5, (g) => {
        // a far line of river red gums
        const fn = (x) => 340 + Math.sin(x * 0.003) * 6;
        g.fillStyle = mix(P.far, '#7a8a6a', 0.3);
        g.fillRect(0, 340, TW, 50);
        const r = mulberry32(11);
        for (let x = 0; x < TW; x += 50 + r() * 60) gum(g, x, fn(x) + 10, 80 + r() * 50, mix(P.far, '#e0d8d0', 0.4), mix(P.far, '#7a8a6a', 0.45), r);
        hazeOver(g, P.haze, 160, 620, 0.25, 0.35, 0);
      })
    );
    layers.push(
      layer(300, 640, 0.14, 0.6, (g, dyn) => {
        // water lilies across the billabong, pelicans and a heron
        const r = mulberry32(13);
        for (let k = 0; k < 70; k++) {
          const x = r() * TW;
          const y = W + 4 + r() * 28;
          const s = 0.5 + ((y - W) / 28) * 0.8;
          each(x, 20, (xx) => {
            g.fillStyle = mix('#4a7a4a', P.haze, 0.3);
            g.beginPath();
            g.ellipse(xx, y, 9 * s, 3 * s, 0, 0.3, TAU - 0.3);
            g.lineTo(xx, y);
            g.fill();
            if (r() > 0.6) {
              g.fillStyle = '#b8a0e8';
              g.beginPath();
              g.arc(xx + 2, y - 3 * s, 2.6 * s, 0, TAU);
              g.fill();
            }
          });
        }
        for (let k = 0; k < 4; k++) dyn.push({ type: 'obPelican', x: k * 520 + 200, y: W + 10 + (k % 2) * 10, s: 1 + (k % 2) * 0.3, vx: k % 2 ? -7 : 5, span: 60 });
      })
    );
    layers.push(
      layer(200, 660, 0.4, 0.8, (g) => {
        // paperbarks leaning over the near bank, pandanus fronds
        const fn = (x) => 418 - Math.sin(x * 0.01) * 2;
        ridge(g, fn, 660, P.near);
        const r = mulberry32(17);
        for (let x = 120; x < TW; x += 380 + r() * 200) gum(g, x, fn(x) + 2, 200 + r() * 60, mix(P.near, '#f0e8dc', 0.6), mix(P.near, '#5a7a3a', 0.4), r);
        g.strokeStyle = mix(P.near, '#7a9a4a', 0.3);
        g.lineWidth = 3;
        for (let x = 40; x < TW; x += 260) {
          for (let k = 0; k < 7; k++) {
            const a = -Math.PI * (0.15 + (k / 6) * 0.7);
            g.beginPath();
            g.moveTo(x, fn(x) - 20);
            g.quadraticCurveTo(x + Math.cos(a) * 20, fn(x) - 20 + Math.sin(a) * 30, x + Math.cos(a) * 34, fn(x) - 14 + Math.sin(a) * 20);
            g.stroke();
          }
          g.fillStyle = mix(P.near, '#000000', 0.2);
          g.fillRect(x - 2, fn(x) - 22, 4, 22);
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 40, 200, false, 0.9), sea: { y: W }, birds: true };
  },

  termites(P, rng) {
    const layers = [];
    layers.push(
      layer(200, 620, 0.04, 0.5, (g) => {
        // a far, flat horizon with heat shimmer and a lone rock
        const fn = (x) => 370 + Math.sin(x * 0.002) * 3;
        ridge(g, fn, 620, P.far);
        for (let x = 900; x < TW; x += 2048) mesa(g, x, fn(x) + 4, 340, 46, mix(P.far, '#e8905a', 0.35), mix(P.far, '#7a4a3a', 0.3));
        hazeOver(g, P.haze, 260, 620, 0.3, 0.4, 0);
      })
    );
    layers.push(
      layer(260, 640, 0.14, 0.6, (g, dyn) => {
        // a whole plain of termite mounds, emus wandering between them
        const fn = () => 394;
        g.fillStyle = P.mid;
        g.fillRect(0, fn(), TW, 640 - fn());
        const r = mulberry32(19);
        for (let x = 20; x < TW; x += 50 + r() * 80) mound(g, x, fn() + 2, 30 + r() * 60, mix(P.mid, '#e09060', 0.2), mix(P.mid, '#5a2a14', 0.3));
        for (let k = 0; k < 3; k++) dyn.push({ type: 'obEmu', x: k * 680 + 260, y: fn() + 2, s: 0.8, vx: k % 2 ? -14 : 12, span: 60 });
        hazeOver(g, P.haze, 300, 640, 0.1, 0.16, 100);
      })
    );
    layers.push(
      layer(240, 660, 0.4, 0.8, (g) => {
        // big mounds close to the track, taller than a person
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 414 - n(x / TW) * 6;
        ridge(g, fn, 660, P.near);
        const r = mulberry32(23);
        for (let x = 140; x < TW; x += 420 + r() * 200) mound(g, x, fn(x) + 4, 120 + r() * 60, mix(P.near, '#d07a40', 0.25), mix(P.near, '#3a1a0a', 0.35));
        for (let x = 10; x < TW; x += 40 + r() * 60) tussock(g, x, fn(x) + 1, 10 + r() * 10, mix(P.near, '#d8c070', 0.5));
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 3, 60, 200, true, 0.6), shimmer: true };
  },

  cattlestation(P, rng) {
    const layers = [];
    layers.push(
      layer(160, 620, 0.04, 0.5, (g) => {
        // low brown hills, a scatter of trees on them
        const n = periodic(rng, 2, 3, 0.5);
        const fn = (x) => 352 - (0.5 + 0.5 * n(x / TW)) * 50;
        litColumns(g, fn, 620, { lit: mix(P.far, '#e8c890', 0.3), dark: mix(P.far, '#5a4a3a', 0.3), sunLeft: false, contrast: 1, smooth: 18 });
        const r = mulberry32(29);
        for (let x = 0; x < TW; x += 30 + r() * 80) tree(g, x, fn(x) + 4, 12 + r() * 10, mix(P.far, '#6a7a4a', 0.4), r);
        hazeOver(g, P.haze, 200, 620, 0.22, 0.32, 0);
      })
    );
    layers.push(
      layer(220, 640, 0.14, 0.6, (g, dyn) => {
        // the homestead, the windpump over the trough, cattle in the paddock
        const fn = () => 394;
        g.fillStyle = P.mid;
        g.fillRect(0, fn(), TW, 640 - fn());
        for (let x = 200; x < TW; x += 1024) {
          homestead(g, x, fn(), 1, mix(P.mid, '#f0e8d8', 0.6), mix(P.mid, '#a8b0b8', 0.6), '#f4e8c0');
          const wx = x + 300;
          g.strokeStyle = mix(P.mid, '#3a3a3a', 0.6);
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(wx - 18, fn());
          g.lineTo(wx - 2, fn() - 120);
          g.moveTo(wx + 18, fn());
          g.lineTo(wx + 2, fn() - 120);
          for (let k = 1; k < 5; k++) {
            g.moveTo(wx - 18 + k * 4, fn() - k * 24);
            g.lineTo(wx + 18 - k * 4, fn() - k * 24);
          }
          g.stroke();
          dyn.push({ type: 'obWindpump', x: wx, y: fn() - 124, s: 1, span: 40 });
          g.fillStyle = mix(P.mid, '#7a8a9a', 0.5);
          g.fillRect(wx + 30, fn() - 10, 60, 10);
        }
        fence(g, fn, 0, TW, 40, 18, mix(P.mid, '#3a2a1a', 0.5));
        for (let k = 0; k < 6; k++) dyn.push({ type: 'obCow', x: 520 + k * 300, y: fn() + 4, s: 0.7, vx: (k % 3 - 1) * 3, col: ['#7a3a20', '#e8dcc8', '#3a2a20'][k % 3], span: 40 });
        hazeOver(g, P.haze, 280, 640, 0.08, 0.14, 100);
      })
    );
    layers.push(
      layer(300, 660, 0.4, 0.8, (g) => {
        // the stockyard rails close by
        const fn = (x) => 414 - Math.sin(x * 0.005) * 3;
        ridge(g, fn, 660, P.near);
        g.fillStyle = mix(P.near, '#c8a070', 0.3);
        for (let x = 0; x < TW; x += 256) {
          for (let k = 0; k < 4; k++) g.fillRect(x + k * 40, fn(x) - 40, 5, 40);
          for (const y of [12, 24, 36]) g.fillRect(x - 2, fn(x) - y, 128, 4);
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 7, 40, 200, false, 0.9), birds: true };
  },

  duststorm(P, rng) {
    const layers = [];
    layers.push(
      layer(60, 620, 0.04, 0.5, (g, dyn) => {
        // the wall of dust itself, piled up taller than the hills, lit orange from the west
        const n = periodic(rng, 3, 4, 0.6);
        const fn = (x) => 210 - n(x / TW) * 70;
        g.fillStyle = mix(P.far, '#c87a4a', 0.4);
        g.beginPath();
        g.moveTo(0, 620);
        for (let x = 0; x <= TW; x += 16) g.lineTo(x, fn(x));
        g.lineTo(TW, 620);
        g.fill();
        g.fillStyle = alpha('#f0b070', 0.12);
        for (let x = 0; x < TW; x += 40) {
          g.beginPath();
          g.arc(x, fn(x) + 18, 26 + hash(x) * 20, 0, TAU);
          g.fill();
        }
        for (let k = 0; k < 6; k++) dyn.push({ type: 'obDust', x: k * 340, y: fn(k * 340) + 60, s: 2.4, span: 200 });
        hazeOver(g, P.haze, 100, 620, 0.3, 0.45, 0);
      })
    );
    layers.push(
      layer(240, 640, 0.14, 0.6, (g, dyn) => {
        // dead trees bending in the wind, tumbleweeds rolling past
        const fn = () => 396;
        g.fillStyle = P.mid;
        g.fillRect(0, fn(), TW, 640 - fn());
        g.strokeStyle = mix(P.mid, '#2a1408', 0.5);
        g.lineCap = 'round';
        for (let x = 80; x < TW; x += 360) {
          g.lineWidth = 6;
          g.beginPath();
          g.moveTo(x, fn());
          g.quadraticCurveTo(x - 10, fn() - 50, x - 30, fn() - 90);
          g.stroke();
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(x - 12, fn() - 50);
          g.lineTo(x - 46, fn() - 70);
          g.moveTo(x - 22, fn() - 72);
          g.lineTo(x - 10, fn() - 108);
          g.stroke();
        }
        g.lineCap = 'butt';
        for (let k = 0; k < 4; k++) dyn.push({ type: 'obTumble', x: k * 500, y: fn() + 2, s: 0.7 + (k % 2) * 0.3, vx: -80 - k * 10, span: 60 });
        hazeOver(g, P.haze, 260, 640, 0.18, 0.26, 100);
      })
    );
    layers.push(
      layer(300, 660, 0.4, 0.8, (g) => {
        // saltbush and sand drifts at the edge of the track
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 414 - n(x / TW) * 8;
        ridge(g, fn, 660, P.near);
        const r = mulberry32(37);
        g.fillStyle = mix(P.near, '#8a8a6a', 0.35);
        for (let x = 30; x < TW; x += 60 + r() * 80) {
          g.beginPath();
          g.ellipse(x, fn(x), 14 + r() * 10, 8 + r() * 6, 0, Math.PI, 0);
          g.fill();
        }
      })
    );
    return { layers, fogAfter: { 1: { color: P.haze, y: 360, a: 0.35 } } };
  },

  bigsky(P, rng) {
    const layers = [];
    layers.push(
      layer(250, 620, 0.04, 0.5, (g) => {
        // the black line of a far range against the stars
        const n = periodic(rng, 2, 3, 0.5);
        const fn = (x) => 372 - (0.5 + 0.5 * n(x / TW)) * 30;
        ridge(g, fn, 620, P.far);
        for (let x = 700; x < TW; x += 2048) mesa(g, x, fn(x) + 4, 300, 50, P.far, P.far);
      })
    );
    layers.push(
      layer(260, 640, 0.14, 0.6, (g, dyn) => {
        // a ghost gum glowing pale in the starlight, the swag and the ute by a far fire
        const fn = () => 396;
        g.fillStyle = P.mid;
        g.fillRect(0, fn(), TW, 640 - fn());
        const r = mulberry32(43);
        for (let x = 300; x < TW; x += 900) gum(g, x, fn(), 110, '#d8d8e0', mix(P.mid, '#4a5a5a', 0.5), r);
        for (let x = 700; x < TW; x += 1024) dyn.push({ type: 'obFire', x, y: fn(), s: 0.7, span: 60 });
        dyn.push({ type: 'obSat', x: 0, y: 80, s: 1, span: 10 });
      })
    );
    layers.push(
      layer(300, 660, 0.4, 0.8, (g) => {
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 414 - n(x / TW) * 6;
        ridge(g, fn, 660, P.near);
        const r = mulberry32(47);
        for (let x = 10; x < TW; x += 40 + r() * 60) tussock(g, x, fn(x) + 1, 10 + r() * 12, mix(P.near, '#3a3a4a', 0.5));
      })
    );
    return { layers, stars: true, milkyTile: milkyTile(rng() * 1e6), meteors: true };
  },
};

// ---------------------------------------------------------------- moving parts

export function dyn(ctx, d, x, y, t) {
  const s = d.s;
  if (d.type === 'obTrain') {
    // a road train: a prime mover and three trailers, dust behind
    ctx.fillStyle = 'rgba(200,110,60,0.35)';
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.arc(x - 250 * s - k * 22 * s, y - 8 * s - k * 3 * s, (10 + k * 5) * s, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#c83a2a';
    ctx.fillRect(x - 4 * s, y - 30 * s, 34 * s, 24 * s);
    ctx.fillStyle = '#1a1a20';
    ctx.fillRect(x + 18 * s, y - 26 * s, 10 * s, 9 * s);
    ctx.fillStyle = '#d8d8d8';
    ctx.fillRect(x + 30 * s, y - 14 * s, 4 * s, 8 * s);
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(x + 2 * s, y - 40 * s, 3 * s, 12 * s);
    for (let k = 0; k < 3; k++) {
      const tx = x - 10 * s - (k + 1) * 76 * s;
      ctx.fillStyle = ['#d8d4cc', '#b8b4ac', '#d8d4cc'][k];
      ctx.fillRect(tx, y - 32 * s, 72 * s, 24 * s);
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      for (let j = 1; j < 8; j++) ctx.fillRect(tx + j * 9 * s, y - 32 * s, 1, 24 * s);
    }
    ctx.fillStyle = '#141418';
    for (let k = 0; k < 9; k++) {
      ctx.beginPath();
      ctx.arc(x + 22 * s - k * 30 * s, y - 5 * s, 5 * s, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'obWindpump') {
    // a many-bladed windpump turning, with its tail vane
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(x - 3 * s, y - 3 * s, 26 * s, 4 * s);
    ctx.beginPath();
    ctx.moveTo(x + 22 * s, y - 1 * s);
    ctx.lineTo(x + 40 * s, y - 10 * s);
    ctx.lineTo(x + 40 * s, y + 8 * s);
    ctx.fill();
    ctx.fillStyle = '#d8d8d0';
    const a0 = t * 2.2;
    for (let k = 0; k < 16; k++) {
      const a = a0 + (k / 16) * TAU;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.fillRect(3 * s, -1.6 * s, 20 * s, 3.2 * s);
      ctx.restore();
    }
    ctx.fillStyle = '#3a3a3a';
    ctx.beginPath();
    ctx.arc(x, y, 3.5 * s, 0, TAU);
    ctx.fill();
    return true;
  }
  if (d.type === 'obRoo') {
    // a kangaroo bounding along
    const ph = fract(t * 1.6 + (d.phase || 0));
    const hop = Math.sin(ph * Math.PI) * 18 * s;
    ctx.save();
    ctx.translate(x, y - hop);
    ctx.fillStyle = '#8a5a3a';
    ctx.beginPath();
    ctx.ellipse(0, -14 * s, 10 * s, 7 * s, -0.5, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(9 * s, -24 * s, 4 * s, 3 * s, 0.3, 0, TAU);
    ctx.fill();
    ctx.fillRect(7 * s, -30 * s, 1.6 * s, 5 * s);
    ctx.fillRect(10 * s, -30 * s, 1.6 * s, 5 * s);
    ctx.strokeStyle = '#8a5a3a';
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(-8 * s, -10 * s);
    ctx.quadraticCurveTo(-18 * s, -4 * s, -26 * s, -4 * s + hop * 0.2);
    ctx.stroke();
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    const leg = ph < 0.5 ? 1 : -1;
    ctx.moveTo(-2 * s, -8 * s);
    ctx.lineTo(4 * s * leg, 0);
    ctx.lineTo(10 * s, 0);
    ctx.stroke();
    ctx.restore();
    return true;
  }
  if (d.type === 'obEmu') {
    // an emu strolling, neck bobbing
    const dir = d.vx < 0 ? -1 : 1;
    const step = Math.sin(t * 6 + d.x);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.strokeStyle = '#3a2a20';
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.moveTo(-2 * s, -20 * s);
    ctx.lineTo(-2 * s + step * 5 * s, 0);
    ctx.moveTo(2 * s, -20 * s);
    ctx.lineTo(2 * s - step * 5 * s, 0);
    ctx.stroke();
    ctx.fillStyle = '#4a3a2e';
    ctx.beginPath();
    ctx.ellipse(0, -26 * s, 12 * s, 9 * s, 0, 0, TAU);
    ctx.fill();
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.moveTo(8 * s, -30 * s);
    ctx.quadraticCurveTo(12 * s, -38 * s, 10 * s + Math.sin(t * 3) * s, -46 * s);
    ctx.stroke();
    ctx.fillRect(9 * s, -48 * s, 6 * s, 3 * s);
    ctx.restore();
    return true;
  }
  if (d.type === 'obPelican') {
    // a pelican floating, big pale bill
    const dir = d.vx < 0 ? -1 : 1;
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 1.5 + d.x) * 0.8);
    ctx.scale(dir, 1);
    ctx.fillStyle = '#f4f2ec';
    ctx.beginPath();
    ctx.ellipse(0, -4 * s, 12 * s, 5 * s, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.ellipse(-4 * s, -5 * s, 7 * s, 3 * s, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#f4f2ec';
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.moveTo(8 * s, -6 * s);
    ctx.quadraticCurveTo(12 * s, -14 * s, 8 * s, -18 * s);
    ctx.stroke();
    ctx.fillStyle = '#f0b880';
    ctx.beginPath();
    ctx.moveTo(9 * s, -19 * s);
    ctx.lineTo(22 * s, -13 * s);
    ctx.lineTo(9 * s, -15 * s);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    for (let k = 1; k < 3; k++) ctx.fillRect(-12 * s - k * 8 * s, 1 * s, 6 * s, 0.8 * s);
    ctx.restore();
    return true;
  }
  if (d.type === 'obCow') {
    // a beef cow grazing, head going up and down
    const dir = d.vx < 0 ? -1 : 1;
    const graze = Math.max(0, Math.sin(t * 0.7 + d.x)) * 6 * s;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.fillStyle = d.col;
    ctx.fillRect(-14 * s, -22 * s, 28 * s, 12 * s);
    for (const lx of [-12, -6, 6, 11]) ctx.fillRect(lx * s, -10 * s, 3 * s, 10 * s);
    ctx.beginPath();
    ctx.ellipse(18 * s, -20 * s + graze, 5 * s, 4 * s, 0.4, 0, TAU);
    ctx.fill();
    ctx.fillRect(12 * s, -22 * s, 6 * s, 6 * s);
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(15 * s, -26 * s + graze, 6 * s, 1.4 * s);
    ctx.restore();
    return true;
  }
  if (d.type === 'obDust') {
    // billows of red dust rolling slowly
    for (let k = 0; k < 4; k++) {
      const f = fract(t * 0.15 + k / 4);
      ctx.fillStyle = `rgba(210,120,70,${0.28 * Math.sin(f * Math.PI)})`;
      ctx.beginPath();
      ctx.arc(x + k * 30 * s - f * 40 * s, y - f * 30 * s, (18 + f * 22) * s, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'obTumble') {
    // a tumbleweed bouncing in the wind
    const yy = y - 8 * s - Math.abs(Math.sin(t * 4 + d.x)) * 12 * s;
    ctx.strokeStyle = '#a8804a';
    ctx.lineWidth = 1.2;
    ctx.save();
    ctx.translate(x, yy);
    ctx.rotate(-t * 4);
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, 8 * s, 4 * s, (k / 6) * Math.PI, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
    return true;
  }
  if (d.type === 'obFire') {
    // a campfire far off across the plain
    const glowG = ctx.createRadialGradient(x, y - 8 * s, 0, x, y - 8 * s, 70 * s);
    glowG.addColorStop(0, 'rgba(255,170,80,0.4)');
    glowG.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = glowG;
    ctx.fillRect(x - 70 * s, y - 78 * s, 140 * s, 140 * s);
    for (let k = 0; k < 4; k++) {
      const f = fract(t * 1.6 + k / 4);
      ctx.fillStyle = k % 2 ? 'rgba(255,200,80,0.85)' : 'rgba(255,110,40,0.8)';
      ctx.beginPath();
      ctx.ellipse(x + Math.sin(k * 2.3 + t * 3) * 4 * s, y - 6 * s - f * 18 * s, (5 - f * 3) * s, (8 - f * 4) * s, 0, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'obSat') {
    // a satellite crawling across the stars
    const f = fract(t / 60);
    ctx.fillStyle = `rgba(255,255,255,${0.8 * Math.sin(f * Math.PI)})`;
    ctx.fillRect(x + f * 1400, y + f * 40, 2, 2);
    return true;
  }
  return false;
}
