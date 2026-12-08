// Chapter 11 backgrounds: an olive grove on the hills at dawn, lemon terraces above the bay, a
// white village spilling down to the sea, a fishing port in pastel colours, cliffs full of sea
// caves at sunset, and the festa on the quay at night with fireworks over the bay. Gulls, sails,
// boats, a cat on a wall and the festa lights move, drawn each frame by dyn below.

import { TW, periodic, layer, each, ridge, litColumns, hazeOver, cloudLayer } from './backgrounds.js';
import { hash } from './rng.js';
import { mix, alpha, TAU } from './util.js';

// ---------------------------------------------------------------- silhouettes

/** An old olive tree: a split, twisted trunk under a few flat silvery clouds of leaves. */
function oliveTree(g, x, yb, h, col, seed, trunk) {
  g.fillStyle = trunk || col;
  g.beginPath();
  g.moveTo(x - h * 0.12, yb);
  g.quadraticCurveTo(x - h * 0.02, yb - h * 0.3, x - h * 0.14, yb - h * 0.55);
  g.lineTo(x - h * 0.06, yb - h * 0.55);
  g.quadraticCurveTo(x + h * 0.04, yb - h * 0.3, x + h * 0.02, yb - h * 0.2);
  g.quadraticCurveTo(x + h * 0.1, yb - h * 0.4, x + h * 0.12, yb - h * 0.56);
  g.lineTo(x + h * 0.18, yb - h * 0.55);
  g.quadraticCurveTo(x + h * 0.1, yb - h * 0.25, x + h * 0.12, yb);
  g.fill();
  g.fillStyle = col;
  for (let k = 0; k < 5; k++) {
    const u = (k - 2) / 2;
    g.beginPath();
    g.ellipse(x + u * h * 0.32, yb - h * (0.62 + (1 - Math.abs(u)) * 0.2) - hash(seed + k) * h * 0.06, h * (0.2 + hash(seed + k * 3) * 0.08), h * 0.13, 0, 0, TAU);
    g.fill();
  }
}

/** A cypress: a tall dark flame. */
function cypress(g, x, yb, h, col) {
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(x, yb - h);
  g.quadraticCurveTo(x + h * 0.13, yb - h * 0.5, x + h * 0.06, yb);
  g.lineTo(x - h * 0.06, yb);
  g.quadraticCurveTo(x - h * 0.13, yb - h * 0.5, x, yb - h);
  g.fill();
}

/** A lemon tree: a round dark crown dotted with lemons. */
function lemonTree(g, x, yb, h, col, seed, fruit) {
  g.fillStyle = mix(col, '#3a2a18', 0.4);
  g.fillRect(x - h * 0.04, yb - h * 0.45, h * 0.08, h * 0.45);
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(x, yb - h * 0.68, h * 0.36, h * 0.32, 0, 0, TAU);
  g.fill();
  g.fillStyle = fruit;
  for (let k = 0; k < 9; k++) {
    g.beginPath();
    g.arc(x + (hash(seed + k) - 0.5) * h * 0.56, yb - h * 0.68 + (hash(seed + k * 5) - 0.5) * h * 0.44, Math.max(1.2, h * 0.035), 0, TAU);
    g.fill();
  }
}

/** A whitewashed cube house, shaded on one side, with a blue door, a window and maybe a dome. */
function cubeHouse(g, x, yb, w, h, P, seed, o = {}) {
  const wall = o.wall || '#f8f6f0';
  g.fillStyle = mix(wall, P.haze, o.fade || 0);
  g.fillRect(x, yb - h, w, h);
  g.fillStyle = alpha('#8aa0c0', 0.35 * (1 - (o.fade || 0)));
  g.fillRect(x + w * 0.72, yb - h, w * 0.28, h);
  const blue = mix(o.blue || '#2a6ac8', P.haze, o.fade || 0);
  if (o.dome) {
    g.fillStyle = blue;
    g.beginPath();
    g.arc(x + w / 2, yb - h, w * 0.32, Math.PI, 0);
    g.fill();
    g.fillStyle = mix(wall, P.haze, o.fade || 0);
    g.fillRect(x + w / 2 - 1, yb - h - w * 0.32 - 7, 2, 7);
    g.fillRect(x + w / 2 - 3, yb - h - w * 0.32 - 5, 6, 1.6);
  }
  if (w > 14) {
    g.fillStyle = blue;
    g.fillRect(x + w * 0.2, yb - Math.min(h * 0.6, 14), Math.max(2, w * 0.14), Math.min(h * 0.6, 14));
    if (hash(seed) > 0.4) g.fillRect(x + w * 0.5, yb - h * 0.72, Math.max(2, w * 0.14), Math.max(2, h * 0.18));
  }
}

/** A terraced hillside: steps of dry-stone wall with a strip of green on each. */
function terraces(g, fn, yBot, wallCol, topCol, rows, rowH) {
  for (let r = rows - 1; r >= 0; r--) {
    const off = r * rowH;
    g.fillStyle = wallCol;
    g.beginPath();
    g.moveTo(0, yBot);
    for (let x = 0; x <= TW; x += 8) g.lineTo(x, fn(x) + off);
    g.lineTo(TW, yBot);
    g.fill();
    g.fillStyle = topCol;
    g.beginPath();
    for (let x = 0; x <= TW; x += 8) g.lineTo(x, fn(x) + off);
    for (let x = TW; x >= 0; x -= 8) g.lineTo(x, fn(x) + off + rowH * 0.3);
    g.fill();
  }
}

// ---------------------------------------------------------------- themes

export const THEMES = {
  olives(P, rng) {
    const layers = [];
    layers.push(
      layer(160, 620, 0.04, 0.5, (g) => {
        // far mountains going pink in the dawn, a hilltop village with its bell tower
        const n = periodic(rng, 2, 4, 0.5);
        const fn = (x) => 300 - (0.5 + 0.5 * n(x / TW)) * 90;
        litColumns(g, fn, 620, { lit: mix(P.far, '#f0c8b0', 0.4), dark: mix(P.far, '#7a7a90', 0.3), sunLeft: true, contrast: 1.4, smooth: 10 });
        for (let x = rng() * 400; x < TW; x += 700 + rng() * 400) {
          const top = fn(x);
          each(x, 80, (xx) => {
            for (let k = 0; k < 7; k++) cubeHouse(g, xx - 40 + k * 12, top + 6 + (k % 3) * 3, 12, 8 + (k % 2) * 4, P, k, { wall: '#e8dccc', fade: 0.5 });
            g.fillStyle = mix('#d8c8b0', P.haze, 0.5);
            g.fillRect(xx - 4, top - 18, 7, 24);
          });
        }
        hazeOver(g, P.haze, 200, 620, 0.25, 0.5, 160);
      })
    );
    layers.push(
      layer(120, 640, 0.14, 0.6, (g) => {
        // terraced slopes in rows of olives, the odd cypress standing guard
        const n = periodic(rng, 3, 3, 0.5);
        const fn = (x) => 350 - (0.5 + 0.5 * n(x / TW)) * 40;
        terraces(g, fn, 640, mix(P.mid, '#a89070', 0.4), mix(P.mid, '#c8b880', 0.3), 3, 22);
        for (let r = 0; r < 3; r++) {
          for (let x = rng() * 60; x < TW; x += 50 + rng() * 40) {
            const h = 34 + r * 8 + rng() * 8;
            const sd = rng() * 1e4;
            each(x, h * 0.5, (xx) => oliveTree(g, xx, fn(xx) + r * 22 + 2, h, mix(P.mid, '#9aa890', 0.3 - r * 0.08), sd, mix(P.mid, '#5a4a3a', 0.4)));
          }
        }
        for (let x = rng() * 300; x < TW; x += 300 + rng() * 300) each(x, 10, (xx) => cypress(g, xx, fn(xx) + 4, 70 + hash(xx) * 30, mix(P.mid, '#2a3a24', 0.5)));
        hazeOver(g, P.haze, 220, 640, 0.15, 0.3, 120);
      })
    );
    layers.push(
      layer(60, 660, 0.4, 0.8, (g) => {
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 410 - n(x / TW) * 6;
        ridge(g, fn, 660, P.near);
        for (let x = rng() * 200; x < TW; x += 260 + rng() * 260) {
          const h = 170 + rng() * 60;
          const sd = rng() * 1e4;
          each(x, h * 0.6, (xx) => oliveTree(g, xx, fn(xx) + 4, h, mix(P.near, '#8a9a7a', 0.25), sd, mix(P.near, '#3a2e22', 0.4)));
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 5, 40, 160, true, 0.6), birds: true };
  },

  lemons(P, rng) {
    const layers = [];
    const SEA = 330;
    layers.push(
      layer(160, SEA + 40, 0.04, 0.5, (g, dyn) => {
        // the far side of the bay: a headland, a little town at its foot, sails on the water
        const n = periodic(rng, 2, 3, 0.5);
        ridge(g, (x) => SEA - Math.max(0, n(x / TW)) * 120 - 4, SEA + 2, P.far);
        for (let x = rng() * 300; x < TW; x += 500 + rng() * 300) {
          if (n(x / TW) < 0.15) continue;
          each(x, 60, (xx) => {
            for (let k = 0; k < 8; k++) cubeHouse(g, xx - 40 + k * 10, SEA + 1, 10, 6 + (k % 3) * 3, P, k, { wall: '#f0e8dc', fade: 0.45 });
          });
        }
        for (let i = 0; i < 5; i++) dyn.push({ type: 'medSail', x: rng() * TW, y: SEA + 10 + rng() * 26, s: 0.6 + rng() * 0.4, phase: rng() * 10, vx: 6 + rng() * 6, span: 40 });
        hazeOver(g, P.haze, 160, SEA, 0.3, 0.45, 160);
      })
    );
    layers.push(
      layer(140, 640, 0.14, 0.6, (g) => {
        // the terraces stepping down, a lemon tree on every step
        const n = periodic(rng, 3, 3, 0.5);
        const fn = (x) => 340 - (0.5 + 0.5 * n(x / TW)) * 30;
        terraces(g, fn, 640, mix(P.mid, '#b8a888', 0.45), mix(P.mid, '#8aa850', 0.2), 3, 24);
        for (let r = 0; r < 3; r++) {
          for (let x = rng() * 40; x < TW; x += 36 + rng() * 30) {
            const h = 30 + r * 7 + rng() * 6;
            const sd = rng() * 1e4;
            each(x, h * 0.4, (xx) => lemonTree(g, xx, fn(xx) + r * 24 + 2, h, mix(P.mid, '#2a5a20', 0.3 - r * 0.1), sd, mix('#f8d838', P.haze, 0.25 - r * 0.08)));
          }
        }
        hazeOver(g, P.haze, 220, 640, 0.12, 0.25, 140);
      })
    );
    layers.push(
      layer(100, 660, 0.4, 0.8, (g) => {
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 410 - n(x / TW) * 6;
        ridge(g, fn, 660, P.near);
        for (let x = rng() * 120; x < TW; x += 160 + rng() * 160) {
          const h = 110 + rng() * 40;
          const sd = rng() * 1e4;
          each(x, h * 0.4, (xx) => lemonTree(g, xx, fn(xx) + 4, h, mix(P.near, '#1e3a18', 0.3), sd, mix('#f2d030', P.near, 0.25)));
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 5, 30, 150, false, 0.7), sea: { y: SEA }, birds: true };
  },

  whitevillage(P, rng) {
    const layers = [];
    const SEA = 360;
    layers.push(
      layer(180, SEA + 40, 0.04, 0.5, (g, dyn) => {
        // islands lying on the sea, a ferry crossing between them
        const n = periodic(rng, 3, 3, 0.5);
        ridge(g, (x) => SEA - Math.max(0, n(x / TW) - 0.1) * 110 - 2, SEA + 2, P.far);
        hazeOver(g, P.haze, 180, SEA, 0.35, 0.5, 180);
        dyn.push({ type: 'medFerry', x: rng() * TW, y: SEA + 18, s: 1, phase: 0, vx: 9, span: 80 });
        for (let i = 0; i < 4; i++) dyn.push({ type: 'medSail', x: rng() * TW, y: SEA + 8 + rng() * 30, s: 0.5 + rng() * 0.4, phase: rng() * 10, vx: 5 + rng() * 5, span: 40 });
      })
    );
    layers.push(
      layer(120, 640, 0.14, 0.6, (g, dyn) => {
        // the village tumbling down the hill: cube on cube, blue domes, a windmill on the ridge
        const n = periodic(rng, 2, 3, 0.5);
        const fn = (x) => 320 - (0.5 + 0.5 * n(x / TW)) * 60;
        ridge(g, fn, 640, mix(P.near, '#c8b8a0', 0.5));
        for (let x = 0; x < TW; x += 14) {
          const top = fn(x);
          for (let r = 0; r < 6; r++) {
            if (hash(x * 7 + r) < 0.25) continue;
            const w = 18 + hash(x + r) * 16;
            const h = 14 + hash(x * 3 + r) * 12;
            cubeHouse(g, x - 4, top + 16 + r * 20, w, h, P, x + r, { fade: 0.15, dome: hash(x * 11 + r) > 0.94 });
          }
        }
        for (let x = rng() * 500; x < TW; x += 700 + rng() * 500) {
          each(x, 40, (xx) => {
            g.fillStyle = '#f4f2ec';
            g.fillRect(xx - 9, fn(xx) - 34, 18, 34);
            g.fillStyle = '#b89a6a';
            g.beginPath();
            g.moveTo(xx - 11, fn(xx) - 34);
            g.lineTo(xx, fn(xx) - 44);
            g.lineTo(xx + 11, fn(xx) - 34);
            g.fill();
          });
          dyn.push({ type: 'windmill', x, y: fn(x) - 36, r: 26, color: '#8a7a6a' });
        }
      })
    );
    layers.push(
      layer(160, 660, 0.4, 0.8, (g, dyn) => {
        // the near lane: walls with a cat on them, bougainvillea spilling over
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 410 - n(x / TW) * 6;
        ridge(g, fn, 660, P.near);
        for (let x = rng() * 200; x < TW; x += 220 + rng() * 260) {
          const w = 80 + rng() * 60;
          const h = 90 + rng() * 60;
          const sd = rng() * 1e4;
          each(x, w, (xx) => {
            cubeHouse(g, xx, fn(xx) + 4, w, h, P, sd, { wall: mix('#f8f6f0', P.near, 0.25), dome: hash(sd) > 0.7 });
            g.fillStyle = mix('#d8287a', P.near, 0.15);
            for (let k = 0; k < 14; k++) {
              g.beginPath();
              g.arc(xx + w * 0.75 + hash(sd + k) * w * 0.3, fn(xx) + 4 - h + hash(sd + k * 3) * h * 0.5, 5 + hash(sd + k * 7) * 5, 0, TAU);
              g.fill();
            }
          });
          if (hash(sd * 3) > 0.5) dyn.push({ type: 'medCat', x: x + w * 0.3, y: fn(x) + 4 - h, s: 1, phase: rng() * 10, span: 30 });
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 3, 30, 140, true, 0.5), sea: { y: SEA }, birds: true };
  },

  fishport(P, rng) {
    const layers = [];
    const SEA = 378;
    layers.push(
      layer(160, SEA + 40, 0.04, 0.5, (g) => {
        // hills round the harbour, and a lighthouse out on the point
        const n = periodic(rng, 2, 3, 0.5);
        ridge(g, (x) => SEA - 20 - Math.max(0, n(x / TW) + 0.2) * 100, SEA + 2, P.far);
        for (let x = rng() * 600; x < TW; x += 1000) {
          each(x, 20, (xx) => {
            const by = SEA - 20 - Math.max(0, n(xx / TW) + 0.2) * 100;
            g.fillStyle = mix('#f4f0e8', P.haze, 0.3);
            g.fillRect(xx - 4, by - 34, 8, 36);
            g.fillStyle = mix('#c83a2a', P.haze, 0.3);
            g.fillRect(xx - 4, by - 22, 8, 6);
            g.fillRect(xx - 5, by - 38, 10, 5);
          });
        }
        hazeOver(g, P.haze, 160, SEA, 0.3, 0.45, 160);
      })
    );
    layers.push(
      layer(160, 640, 0.14, 0.6, (g, dyn) => {
        // the waterfront: tall narrow houses in every pastel there is, boats moored in front
        const fn = () => 372;
        const cols = ['#f0c8a0', '#e8a088', '#f4e0a0', '#a8c8d8', '#c8d8b0', '#f0b8b8', '#e8d0c0'];
        for (let x = 0; x < TW; x += 26) {
          const h = 50 + hash(x) * 40;
          const c = mix(cols[Math.floor(hash(x * 3) * cols.length)], P.haze, 0.2);
          g.fillStyle = c;
          g.fillRect(x, fn() - h, 26, h);
          g.fillStyle = mix('#a8583a', P.haze, 0.25);
          g.fillRect(x - 1, fn() - h - 3, 28, 4);
          g.fillStyle = mix('#4a5a6a', P.haze, 0.3);
          for (let r = 0; r < 3; r++) for (let c2 = 0; c2 < 2; c2++) if (fn() - h + 8 + r * 14 < fn() - 10) g.fillRect(x + 5 + c2 * 11, fn() - h + 8 + r * 14, 5, 7);
        }
        g.fillStyle = mix('#a8a49a', P.haze, 0.2);
        g.fillRect(0, fn(), TW, 8);
        for (let i = 0; i < 9; i++) dyn.push({ type: 'medBoat', x: (i + rng() * 0.6) * (TW / 9), y: fn() + 16, s: 0.8 + rng() * 0.4, phase: rng() * 10, col: ['#2a6ac8', '#c83a2a', '#f2c040', '#3a9a5a', '#f4f0e8'][i % 5], span: 60 });
      })
    );
    layers.push(
      layer(200, 660, 0.4, 0.8, (g) => {
        // the quay: mooring posts, stacked crates and a mast or two close up
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 412 - n(x / TW) * 3;
        ridge(g, fn, 660, P.near);
        for (let x = rng() * 200; x < TW; x += 240 + rng() * 260) {
          each(x, 40, (xx) => {
            g.fillStyle = mix('#5a4a3a', P.near, 0.3);
            g.fillRect(xx - 2, fn(xx) - 170, 4, 170);
            g.strokeStyle = mix('#5a4a3a', P.near, 0.3);
            g.lineWidth = 1;
            g.beginPath();
            g.moveTo(xx, fn(xx) - 170);
            g.lineTo(xx + 60, fn(xx));
            g.moveTo(xx, fn(xx) - 170);
            g.lineTo(xx - 50, fn(xx));
            g.stroke();
          });
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 5, 30, 160, false, 0.7), sea: { y: SEA }, birds: true };
  },

  grotto(P, rng) {
    const layers = [];
    const SEA = 360;
    layers.push(
      layer(140, SEA + 40, 0.04, 0.5, (g, dyn) => {
        // sea cliffs going orange in the sunset, holed with caves glowing blue at the waterline
        const n = periodic(rng, 2, 4, 0.5);
        const fn = (x) => SEA - 30 - Math.max(0, n(x / TW) + 0.3) * 130;
        litColumns(g, fn, SEA + 2, { lit: mix(P.far, '#ffb878', 0.4), dark: mix(P.far, '#5a3a4a', 0.4), sunLeft: false, contrast: 1.6, smooth: 8 });
        for (let x = rng() * 200; x < TW; x += 260 + rng() * 260) {
          if (fn(x) > SEA - 60) continue;
          each(x, 40, (xx) => {
            const gr = g.createRadialGradient(xx, SEA, 0, xx, SEA, 30);
            gr.addColorStop(0, 'rgba(90,200,255,0.9)');
            gr.addColorStop(1, 'rgba(20,40,80,0.9)');
            g.fillStyle = gr;
            g.beginPath();
            g.ellipse(xx, SEA + 2, 18 + hash(xx) * 12, 22 + hash(xx * 3) * 10, 0, Math.PI, 0);
            g.fill();
          });
        }
        for (let i = 0; i < 3; i++) dyn.push({ type: 'medSail', x: rng() * TW, y: SEA + 16 + rng() * 26, s: 0.7 + rng() * 0.3, phase: rng() * 10, vx: 6, span: 40, dusk: true });
        hazeOver(g, P.haze, 140, SEA, 0.2, 0.3, 140);
      })
    );
    layers.push(
      layer(160, 640, 0.14, 0.6, (g) => {
        // sea stacks and a great natural arch standing in the water
        const fn = () => 384;
        for (let x = rng() * 300; x < TW; x += 380 + rng() * 300) {
          const h = 80 + rng() * 80;
          const w = 50 + rng() * 40;
          const arch = rng() > 0.5;
          each(x, w * 1.6, (xx) => {
            g.fillStyle = mix(P.mid, '#5a3a3a', 0.4);
            g.beginPath();
            g.moveTo(xx - w / 2, fn());
            g.lineTo(xx - w * 0.4, fn() - h);
            g.lineTo(xx + w * (arch ? 1.4 : 0.4), fn() - h * (arch ? 0.85 : 1.05));
            g.lineTo(xx + w * (arch ? 1.5 : 0.5), fn());
            g.fill();
            if (arch) {
              g.fillStyle = mix(P.haze, P.water, 0.4);
              g.beginPath();
              g.ellipse(xx + w * 0.5, fn(), w * 0.55, h * 0.55, 0, Math.PI, 0);
              g.fill();
            }
            g.fillStyle = alpha('#ffd8a0', 0.35);
            g.fillRect(xx - w * 0.4, fn() - h, w * 0.5, 2);
          });
        }
      })
    );
    layers.push(
      layer(160, 660, 0.4, 0.8, (g) => {
        const n = periodic(rng, 6, 3, 0.5);
        const fn = (x) => 412 - n(x / TW) * 10;
        ridge(g, fn, 660, P.near);
        for (let x = rng() * 200; x < TW; x += 300 + rng() * 300) {
          const h = 60 + rng() * 60;
          each(x, 50, (xx) => {
            g.fillStyle = mix(P.near, '#3a2420', 0.3);
            g.beginPath();
            g.moveTo(xx - 40, fn(xx) + 2);
            g.lineTo(xx - 10, fn(xx) - h);
            g.lineTo(xx + 20, fn(xx) - h * 0.7);
            g.lineTo(xx + 44, fn(xx) + 2);
            g.fill();
          });
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 40, 200, true, 0.9), sea: { y: SEA }, birds: true };
  },

  festa(P, rng) {
    const layers = [];
    const SEA = 372;
    layers.push(
      layer(140, SEA + 40, 0.04, 0.5, (g) => {
        // the town climbing the hill behind the bay, every window lit
        const n = periodic(rng, 2, 3, 0.5);
        const fn = (x) => SEA - 30 - Math.max(0, n(x / TW) + 0.4) * 120;
        ridge(g, fn, SEA + 2, P.far);
        for (let x = 0; x < TW; x += 5) {
          const top = fn(x);
          for (let y = top + 6; y < SEA - 4; y += 7) {
            if (hash(x * 13 + y) < 0.82) continue;
            g.fillStyle = `rgba(255,${200 + Math.floor(hash(x + y) * 40)},140,${0.5 + hash(y * 3 + x) * 0.5})`;
            g.fillRect(x, y, 2, 2);
          }
        }
      })
    );
    layers.push(
      layer(120, 640, 0.14, 0.6, (g, dyn) => {
        // the church with its dome and bell tower, lit from below, over the roofs of the old town
        const fn = () => 376;
        for (let x = 0; x < TW; x += 30) {
          const h = 40 + hash(x) * 40;
          g.fillStyle = mix('#3a3450', '#1a1830', hash(x * 7));
          g.fillRect(x, fn() - h, 30, h);
          for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) {
            if (hash(x + r * 9 + c) < 0.5 || fn() - h + 8 + r * 12 > fn() - 8) continue;
            g.fillStyle = 'rgba(255,214,150,0.85)';
            g.fillRect(x + 6 + c * 12, fn() - h + 8 + r * 12, 5, 6);
          }
        }
        for (let x = rng() * 600; x < TW; x += 1024) {
          each(x, 80, (xx) => {
            const gr = g.createLinearGradient(0, fn() - 170, 0, fn());
            gr.addColorStop(0, '#5a4a5a');
            gr.addColorStop(1, '#c8a080');
            g.fillStyle = gr;
            g.fillRect(xx - 40, fn() - 90, 80, 90);
            g.beginPath();
            g.arc(xx, fn() - 90, 34, Math.PI, 0);
            g.fill();
            g.fillRect(xx + 46, fn() - 170, 22, 170);
            g.fillStyle = '#2a2030';
            g.fillRect(xx + 51, fn() - 160, 12, 16);
          });
        }
        for (let x = 0; x < TW; x += 128) dyn.push({ type: 'medBulbs', x, y: fn() - 90 - hash(x) * 30, w: 128, sag: 18, phase: hash(x * 3) * 10, span: 140 });
      })
    );
    layers.push(
      layer(180, 660, 0.4, 0.8, (g, dyn) => {
        // arches of lights over the quay, and the dark shapes of boats dressed with bulbs
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 412 - n(x / TW) * 3;
        ridge(g, fn, 660, P.near);
        for (let x = rng() * 200; x < TW; x += 300 + rng() * 260) dyn.push({ type: 'medArch', x, y: fn(x) - 200, w: 120, h: 200, phase: rng() * 10, span: 140 });
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 3, 40, 140, true, 0.3), sea: { y: SEA }, stars: true, fireworks: true };
  },
};

// ---------------------------------------------------------------- moving parts

/** Draw a chapter 11 moving part. Returns false when the part is not one of ours. */
export function dyn(ctx, d, x, y, t, P) {
  if (d.type === 'medSail') {
    // a little sailing boat heeling over in the breeze
    const s = d.s;
    const by = y + Math.sin(t * 1.2 + d.phase) * 1.2;
    ctx.fillStyle = d.dusk ? '#3a2430' : '#f8f6f0';
    ctx.beginPath();
    ctx.moveTo(x, by - 22 * s);
    ctx.lineTo(x + 11 * s, by - 2 * s);
    ctx.lineTo(x, by - 2 * s);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 1, by - 18 * s);
    ctx.lineTo(x - 8 * s, by - 2 * s);
    ctx.lineTo(x - 1, by - 2 * s);
    ctx.fill();
    ctx.fillStyle = d.dusk ? '#1a1018' : '#2a3a5a';
    ctx.fillRect(x - 10 * s, by - 2 * s, 22 * s, 3 * s);
    return true;
  }
  if (d.type === 'medFerry') {
    // the island ferry: white hull, a blue stripe and a trail of foam
    const by = y + Math.sin(t * 0.8) * 0.8;
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.fillRect(x - 80, by + 1, 50, 1.5);
    ctx.fillStyle = '#f8f8f4';
    ctx.beginPath();
    ctx.moveTo(x - 30, by - 6);
    ctx.lineTo(x + 34, by - 6);
    ctx.lineTo(x + 28, by + 3);
    ctx.lineTo(x - 28, by + 3);
    ctx.fill();
    ctx.fillRect(x - 18, by - 13, 30, 7);
    ctx.fillStyle = '#2a5ab0';
    ctx.fillRect(x - 30, by - 2, 62, 2);
    ctx.fillRect(x + 4, by - 18, 5, 5);
    return true;
  }
  if (d.type === 'medBoat') {
    // a painted fishing boat rocking at its mooring
    const s = d.s;
    const rock = Math.sin(t * 1.4 + d.phase) * 0.05;
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 1.1 + d.phase) * 1.5);
    ctx.rotate(rock);
    ctx.fillStyle = d.col;
    ctx.beginPath();
    ctx.moveTo(-26 * s, -8 * s);
    ctx.lineTo(26 * s, -10 * s);
    ctx.quadraticCurveTo(20 * s, 4 * s, 0, 4 * s);
    ctx.quadraticCurveTo(-20 * s, 4 * s, -26 * s, -8 * s);
    ctx.fill();
    ctx.fillStyle = '#f4f0e8';
    ctx.fillRect(-26 * s, -9 * s, 52 * s, 2 * s);
    ctx.fillStyle = '#5a4a3a';
    ctx.fillRect(-1, -36 * s, 2, 28 * s);
    ctx.restore();
    ctx.fillStyle = alpha('#ffffff', 0.25);
    ctx.fillRect(x - 24 * s, y + 6, 48 * s, 1);
    return true;
  }
  if (d.type === 'medCat') {
    // a cat asleep on the wall, its tail flicking now and then
    ctx.fillStyle = '#2a2420';
    ctx.beginPath();
    ctx.ellipse(x, y - 4, 8, 4.5, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 7, y - 7, 3.6, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 5, y - 9);
    ctx.lineTo(x + 6, y - 13);
    ctx.lineTo(x + 8, y - 10);
    ctx.moveTo(x + 8, y - 10);
    ctx.lineTo(x + 10, y - 13);
    ctx.lineTo(x + 10.5, y - 8);
    ctx.fill();
    const flick = Math.max(0, Math.sin(t * 0.9 + d.phase)) ** 6;
    ctx.strokeStyle = '#2a2420';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 7, y - 2);
    ctx.quadraticCurveTo(x - 14, y + 2, x - 12 - flick * 4, y + 9 - flick * 10);
    ctx.stroke();
    return true;
  }
  if (d.type === 'medBulbs') {
    // a string of festa bulbs swagged between the roofs, twinkling
    const n = 10;
    ctx.strokeStyle = 'rgba(40,30,30,0.6)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + d.w / 2, y + d.sag * 2, x + d.w, y);
    ctx.stroke();
    for (let k = 0; k <= n; k++) {
      const u = k / n;
      const bx = x + u * d.w;
      const by = y + 4 * d.sag * u * (1 - u);
      const f = 0.65 + 0.35 * Math.sin(t * 3 + k * 1.7 + d.phase);
      ctx.fillStyle = `rgba(255,${190 + (k % 3) * 25},${120 + (k % 2) * 60},${f})`;
      ctx.beginPath();
      ctx.arc(bx, by + 2, 1.8, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'medArch') {
    // a luminaria: a tall arch built of hundreds of bulbs, the patterns chasing round it
    const { w, h } = d;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let ring = 0; ring < 3; ring++) {
      const r = w / 2 - ring * 14;
      const n = 22 - ring * 4;
      for (let k = 0; k <= n; k++) {
        const a = Math.PI + (k / n) * Math.PI;
        const bx = x + w / 2 + Math.cos(a) * r;
        const by = y + w / 2 + Math.sin(a) * r * 0.9;
        const f = 0.5 + 0.5 * Math.sin(t * 4 - k * 0.6 + ring * 2 + d.phase);
        ctx.fillStyle = `rgba(255,${200 - ring * 30},${120 + ring * 40},${0.35 + f * 0.55})`;
        ctx.fillRect(bx - 1.4, by - 1.4, 2.8, 2.8);
      }
    }
    for (const side of [0, w]) {
      for (let k = 0; k < 14; k++) {
        const f = 0.5 + 0.5 * Math.sin(t * 4 - k * 0.5 + d.phase);
        ctx.fillStyle = `rgba(255,210,140,${0.35 + f * 0.55})`;
        ctx.fillRect(x + side - 1.4, y + w / 2 + k * ((h - w / 2) / 14), 2.8, 2.8);
      }
    }
    ctx.restore();
    void P;
    return true;
  }
  return false;
}
