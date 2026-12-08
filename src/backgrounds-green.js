// Chapter 10 backgrounds: rope walkways among the treetops at dawn, a great waterfall with its
// rainbow, a wide brown river with a steamer, a forest standing in black water, a creek at dusk,
// and the Great Tree lit up at night. Painted with the same tools as backgrounds.js; toucans,
// the falling water, the steamer, dolphins, parrots and the tree's lanterns move, drawn each
// frame by greenDyn below.

import { TW, periodic, layer, each, ridge, litColumns, hazeOver, cloudLayer } from './backgrounds.js';
import { hash } from './rng.js';
import { mix, alpha, TAU, fract } from './util.js';

// ---------------------------------------------------------------- silhouettes

/** A rainforest tree: a straight pale trunk and a crown of several lumpy clouds of leaves. */
function rainTree(g, x, yb, h, col, seed, trunk) {
  const tw = Math.max(1.4, h * 0.035);
  g.fillStyle = trunk || col;
  g.fillRect(x - tw / 2, yb - h * 0.75, tw, h * 0.75 + 2);
  g.fillStyle = col;
  const cw = h * (0.3 + hash(seed) * 0.15);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI;
    g.beginPath();
    g.ellipse(x + Math.cos(a) * cw * 0.6, yb - h * 0.82 - Math.sin(a) * h * 0.1, cw * 0.42, h * 0.11, 0, 0, TAU);
    g.fill();
  }
  g.beginPath();
  g.ellipse(x, yb - h * 0.92, cw * 0.5, h * 0.12, 0, 0, TAU);
  g.fill();
}

/** A wall of jungle: a lumpy canopy line filled down to the bottom. */
function canopyWall(g, fn, yBot, col, bump = 14) {
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(0, yBot);
  for (let x = 0; x <= TW; x += 4) g.lineTo(x, fn(x) - Math.abs(Math.sin((TAU * 228 * x) / TW + hash(Math.floor(x / 32) % 64) * 6)) * bump);
  g.lineTo(TW, yBot);
  g.fill();
}

/** A rope-and-plank bridge slung between two points, sagging in the middle. */
function slungBridge(g, x0, y0, x1, y1, col) {
  const mx = (x0 + x1) / 2;
  const my = Math.max(y0, y1) + (x1 - x0) * 0.08;
  g.strokeStyle = col;
  g.lineWidth = 1.2;
  for (const dy of [0, -6]) {
    g.beginPath();
    g.moveTo(x0, y0 + dy);
    g.quadraticCurveTo(mx, my + dy, x1, y1 + dy);
    g.stroke();
  }
  g.lineWidth = 0.8;
  for (let k = 1; k < 12; k++) {
    const u = k / 12;
    const px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1;
    const py = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1;
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(px, py - 6);
    g.stroke();
  }
}

// ---------------------------------------------------------------- themes

export const GREEN_THEMES = {
  canopy(P, rng) {
    const layers = [];
    layers.push(
      layer(160, 620, 0.04, 0.5, (g) => {
        // far ridges of forest fading into the dawn mist
        const n = periodic(rng, 2, 3, 0.5);
        canopyWall(g, (x) => 330 - (0.5 + 0.5 * n(x / TW)) * 60, 620, P.far, 10);
        hazeOver(g, P.haze, 200, 620, 0.35, 0.6, 160);
      })
    );
    layers.push(
      layer(100, 640, 0.14, 0.6, (g, dyn) => {
        // emergent giants standing above the canopy, joined by walkways, and toucans crossing
        const n = periodic(rng, 3, 3, 0.5);
        const fn = (x) => 380 - Math.abs(n(x / TW)) * 30;
        canopyWall(g, fn, 640, P.mid, 16);
        const tops = [];
        for (let x = rng() * 150; x < TW; x += 180 + rng() * 220) {
          const h = 150 + rng() * 90;
          tops.push([x, fn(x) + 10 - h * 0.75]);
          const sd = rng() * 1e4;
          each(x, h * 0.5, (xx) => rainTree(g, xx, fn(xx) + 10, h, mix(P.mid, '#2a4a2e', 0.3), sd, mix(P.mid, '#c8c0a8', 0.35)));
        }
        for (let i = 0; i + 1 < tops.length; i++) if (rng() < 0.6) slungBridge(g, tops[i][0] + 4, tops[i][1] + 30, tops[i + 1][0] - 4, tops[i + 1][1] + 30, mix(P.mid, '#5a4a30', 0.4));
        for (let i = 0; i < 4; i++) dyn.push({ type: 'toucan', x: rng() * TW, y: 150 + rng() * 120, s: 0.8 + rng() * 0.4, phase: rng() * 10, vx: 30 + rng() * 20, span: 60 });
        hazeOver(g, P.haze, 160, 640, 0.15, 0.3, 140);
      })
    );
    layers.push(
      layer(120, 660, 0.4, 0.8, (g) => {
        // the near trunks the walkway is tied to, hung with mosses and bromeliads
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 410 - n(x / TW) * 6;
        canopyWall(g, fn, 660, P.near, 10);
        for (let x = rng() * 200; x < TW; x += 280 + rng() * 300) {
          each(x, 40, (xx) => {
            g.fillStyle = mix('#6a5a40', P.near, 0.35);
            g.fillRect(xx - 12, 120, 24, fn(xx) - 116);
            g.fillStyle = mix('#a8b870', P.near, 0.4);
            for (let k = 0; k < 5; k++) g.fillRect(xx - 12 + hash(xx + k) * 18, 160 + k * 50, 10, 4);
            g.fillStyle = mix('#c8484a', P.near, 0.3);
            g.beginPath();
            g.ellipse(xx + 12, 220 + hash(xx) * 80, 8, 5, 0, 0, TAU);
            g.fill();
          });
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 4, 60, 200, true, 0.5), fogAfter: { 0: { color: P.haze, y: 300, a: 0.5 }, 1: { color: P.haze, y: 360, a: 0.35 } } };
  },

  falls(P, rng) {
    const layers = [];
    const fx = 900;
    layers.push(
      layer(80, 640, 0.06, 0.5, (g, dyn) => {
        // the escarpment and the great falls dropping off it, with a rainbow in the spray
        const n = periodic(rng, 2, 3, 0.4);
        const fn = (x) => 170 - (0.5 + 0.5 * n(x / TW)) * 40;
        litColumns(g, fn, 640, { lit: mix(P.far, '#c8d8b8', 0.3), dark: mix(P.far, '#2a3a30', 0.35), sunLeft: false, contrast: 1.6, smooth: 8 });
        g.fillStyle = mix(P.far, '#3a5a3a', 0.4);
        canopyWall(g, (x) => fn(x) + 6, fn(0) + 30, mix(P.far, '#3a5a3a', 0.4), 6);
        // three streams pouring off the lip, widening as they fall, with dark wet rock between
        const lip = fn(fx) - 2;
        const streams = [[0, 70], [84, 150], [164, 220]];
        g.fillStyle = mix(P.far, '#1a2a24', 0.5);
        g.fillRect(fx - 6, lip + 4, 232, 640 - lip);
        for (const [a, b] of streams) {
          const gr = g.createLinearGradient(0, lip, 0, 640);
          gr.addColorStop(0, 'rgba(235,245,248,0.95)');
          gr.addColorStop(0.5, 'rgba(215,232,238,0.9)');
          gr.addColorStop(1, 'rgba(250,252,252,0.95)');
          g.fillStyle = gr;
          g.beginPath();
          g.moveTo(fx + a, lip);
          g.quadraticCurveTo(fx + a - 4, lip + 6, fx + a - 10, 640);
          g.lineTo(fx + b + 10, 640);
          g.quadraticCurveTo(fx + b + 4, lip + 6, fx + b, lip);
          g.fill();
          g.strokeStyle = 'rgba(150,185,195,0.35)';
          g.lineWidth = 1;
          for (let k = 0; k < (b - a) / 6; k++) {
            const sx = fx + a + 3 + k * 6 + hash(fx + a + k) * 3;
            g.beginPath();
            g.moveTo(sx, lip + 10 + hash(k + a) * 40);
            g.lineTo(sx + (sx - fx - 110) * 0.04, 640);
            g.stroke();
          }
        }
        // the lip itself catching light, and mist hanging at the foot
        g.fillStyle = 'rgba(255,255,255,0.9)';
        g.fillRect(fx - 2, lip - 1, 224, 3);
        const mist = g.createLinearGradient(0, 430, 0, 560);
        mist.addColorStop(0, 'rgba(255,255,255,0)');
        mist.addColorStop(1, 'rgba(255,255,255,0.7)');
        g.fillStyle = mist;
        g.fillRect(fx - 80, 430, 380, 210);
        dyn.push({ type: 'cascade', x: fx + 110, y: fn(fx), w: 220, h: 640 - fn(fx), span: 140 });
        g.lineWidth = 9;
        const cols = ['#ff6a6a', '#ffb060', '#fff080', '#80e080', '#70b0ff', '#a080e0'];
        for (let k = 0; k < cols.length; k++) {
          g.strokeStyle = alpha(cols[k], 0.22);
          g.beginPath();
          g.arc(fx + 110, 520, 200 - k * 9, Math.PI * 1.1, Math.PI * 1.9);
          g.stroke();
        }
        hazeOver(g, P.haze, 200, 640, 0.25, 0.5, 100);
      })
    );
    layers.push(
      layer(160, 640, 0.16, 0.6, (g) => {
        const n = periodic(rng, 4, 3, 0.5);
        const fn = (x) => 392 - Math.abs(n(x / TW)) * 26;
        canopyWall(g, fn, 640, P.mid, 14);
        for (let x = rng() * 100; x < TW; x += 120 + rng() * 160) {
          const h = 80 + rng() * 60;
          const sd = rng() * 1e4;
          each(x, h * 0.5, (xx) => rainTree(g, xx, fn(xx) + 8, h, mix(P.mid, '#244a2a', 0.3), sd, null));
        }
        hazeOver(g, P.haze, 200, 640, 0.15, 0.25, 160);
      })
    );
    layers.push(
      layer(200, 660, 0.4, 0.8, (g) => {
        // wet black rocks and ferns by the plunge pool
        const n = periodic(rng, 6, 3, 0.5);
        const fn = (x) => 410 - n(x / TW) * 8;
        ridge(g, fn, 660, P.near);
        for (let x = rng() * 80; x < TW; x += 60 + rng() * 120) {
          const rw = 20 + rng() * 30;
          const rh = 10 + rng() * 12;
          each(x, rw, (xx) => {
            g.fillStyle = mix('#2a2e2a', P.near, 0.3);
            g.beginPath();
            g.ellipse(xx, fn(xx) + 2, rw, rh, 0, Math.PI, 0);
            g.fill();
            g.fillStyle = alpha('#ffffff', 0.2);
            g.fillRect(xx - 10, fn(xx) - 8, 14, 1.4);
          });
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 5, 30, 150, false, 0.8), birds: true };
  },

  riverboat(P, rng) {
    const layers = [];
    const W = 394;
    layers.push(
      layer(240, W + 2, 0.04, 0.5, (g) => {
        // the far bank, low and endless, a green line under a big sky
        const n = periodic(rng, 3, 2, 0.4);
        canopyWall(g, (x) => W - 14 - (0.5 + 0.5 * n(x / TW)) * 18, W + 2, P.far, 8);
        hazeOver(g, P.haze, 240, W + 2, 0.3, 0.5, 240);
      })
    );
    layers.push(
      layer(240, W + 40, 0.1, 0.6, (g, dyn) => {
        // a paddle steamer working upstream, and canoes out on the water
        dyn.push({ type: 'steamer', x: rng() * TW, y: W + 6, s: 1, vx: -12, span: 120 });
        for (let i = 0; i < 6; i++) {
          const x = rng() * TW;
          g.fillStyle = mix('#3a2a1a', P.haze, 0.3);
          g.fillRect(x - 12, W + 14 + rng() * 14, 24, 2);
          g.fillRect(x - 1, W + 6, 2, 9);
        }
      })
    );
    layers.push(
      layer(200, 660, 0.4, 0.8, (g) => {
        // the landing: tin-roofed sheds on stilts and piles of cargo, palms between them
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 410 - n(x / TW) * 4;
        ridge(g, fn, 660, P.near);
        for (let x = rng() * 150; x < TW; x += 260 + rng() * 260) {
          each(x, 110, (xx) => {
            const y = fn(xx) + 2;
            g.fillStyle = mix('#5a3e24', P.near, 0.3);
            for (const px of [6, 46, 86]) g.fillRect(xx + px, y - 30, 4, 32);
            g.fillStyle = mix('#8a6a44', P.near, 0.35);
            g.fillRect(xx, y - 66, 96, 38);
            g.fillStyle = mix('#a8aab0', P.near, 0.3);
            g.beginPath();
            g.moveTo(xx - 8, y - 64);
            g.lineTo(xx + 48, y - 86);
            g.lineTo(xx + 104, y - 64);
            g.fill();
            g.fillStyle = mix('#2a1a10', P.near, 0.2);
            g.fillRect(xx + 38, y - 56, 18, 28);
          });
        }
        for (let x = rng() * 200; x < TW; x += 200 + rng() * 240) {
          each(x, 40, (xx) => {
            g.strokeStyle = mix('#4a3a24', P.near, 0.3);
            g.lineWidth = 4;
            g.beginPath();
            g.moveTo(xx, fn(xx) + 2);
            g.quadraticCurveTo(xx + 6, fn(xx) - 60, xx + 14, fn(xx) - 120);
            g.stroke();
            g.fillStyle = mix('#2a5a24', P.near, 0.3);
            for (let k = 0; k < 7; k++) {
              const a = -Math.PI / 2 + (k / 6 - 0.5) * 3;
              g.beginPath();
              g.ellipse(xx + 14 + Math.cos(a) * 22, fn(xx) - 120 + Math.sin(a) * 10 + 10, 24, 5, a, 0, TAU);
              g.fill();
            }
          });
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 30, 170, false, 0.85), sea: { y: W }, birds: true, shimmer: true };
  },

  igapo(P, rng) {
    const layers = [];
    const W = 396;
    const trees = (g, n, hMin, hMax, col, trunk, mirror) => {
      for (let i = 0; i < n; i++) {
        const x = rng() * TW;
        const h = hMin + rng() * (hMax - hMin);
        const sd = rng() * 1e4;
        each(x, h * 0.5, (xx) => {
          rainTree(g, xx, W + 2, h, col, sd, trunk);
          if (mirror) {
            g.save();
            g.globalAlpha = 0.28;
            g.translate(0, (W + 2) * 2);
            g.scale(1, -1);
            rainTree(g, xx, W + 2, h, col, sd, trunk);
            g.restore();
          }
        });
      }
    };
    layers.push(
      layer(160, W + 2, 0.04, 0.5, (g) => {
        canopyWall(g, (x) => W - 40 - Math.abs(Math.sin(x * 0.004)) * 30, W + 2, P.far, 10);
        hazeOver(g, P.haze, 160, W + 2, 0.3, 0.5, 160);
      })
    );
    layers.push(
      layer(100, 640, 0.14, 0.6, (g, dyn) => {
        // trees standing in still black water, each with its double underneath
        trees(g, 40, 120, 220, mix(P.mid, '#244a28', 0.25), mix(P.mid, '#a8a088', 0.4), true);
        for (let i = 0; i < 3; i++) dyn.push({ type: 'dolphin', x: rng() * TW, y: W + 20, s: 0.8 + rng() * 0.3, phase: rng() * 20, span: 40 });
        hazeOver(g, P.haze, 100, 560, 0.08, 0.15, 100);
      })
    );
    layers.push(
      layer(60, 660, 0.4, 0.8, (g) => {
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 412 - n(x / TW) * 4;
        ridge(g, fn, 660, P.near);
        for (let x = rng() * 200; x < TW; x += 300 + rng() * 300) {
          const h = 240 + rng() * 60;
          const sd = rng() * 1e4;
          each(x, h * 0.5, (xx) => rainTree(g, xx, fn(xx) + 4, h, mix('#122a16', P.near, 0.3), sd, mix('#6a6050', P.near, 0.4)));
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 5, 40, 180, true, 0.7), sea: { y: W } };
  },

  firefly(P, rng) {
    const layers = [];
    const W = 398;
    layers.push(
      layer(160, W + 2, 0.04, 0.5, (g) => {
        canopyWall(g, (x) => W - 30 - Math.abs(Math.sin(x * 0.005 + 1)) * 50, W + 2, P.far, 12);
        hazeOver(g, P.haze, 200, W + 2, 0.2, 0.4, 200);
      })
    );
    layers.push(
      layer(80, 640, 0.14, 0.6, (g, dyn) => {
        // the creek's trees black against the sunset, parrots going home to roost
        const n = periodic(rng, 4, 3, 0.5);
        const fn = (x) => W - Math.abs(n(x / TW)) * 6;
        for (let x = rng() * 80; x < TW; x += 90 + rng() * 140) {
          const h = 140 + rng() * 120;
          const sd = rng() * 1e4;
          each(x, h * 0.5, (xx) => rainTree(g, xx, fn(xx) + 4, h, P.mid, sd, null));
        }
        for (let i = 0; i < 3; i++) dyn.push({ type: 'parrotFlock', x: rng() * TW, y: 120 + rng() * 80, s: 1, phase: rng() * 10, vx: -26, span: 120 });
      })
    );
    layers.push(
      layer(160, 660, 0.4, 0.8, (g) => {
        // huge leaves and heliconia along the bank
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 410 - n(x / TW) * 6;
        ridge(g, fn, 660, P.near);
        for (let x = rng() * 60; x < TW; x += 50 + rng() * 80) {
          const h = 40 + rng() * 60;
          const a = (rng() - 0.5) * 1.2;
          g.fillStyle = mix('#183a1c', P.near, 0.25);
          each(x, h, (xx) => {
            g.save();
            g.translate(xx, fn(xx) + 2);
            g.rotate(a);
            g.beginPath();
            g.ellipse(0, -h * 0.55, h * 0.28, h * 0.55, 0, 0, TAU);
            g.fill();
            g.restore();
          });
        }
        for (let x = rng() * 200; x < TW; x += 180 + rng() * 200) {
          for (let k = 0; k < 4; k++) {
            g.fillStyle = mix(k % 2 ? '#e8402a' : '#f2c040', P.near, 0.35);
            g.beginPath();
            g.moveTo(x + k * 3, fn(x) - 20 - k * 8);
            g.lineTo(x + 10 + k * 3, fn(x) - 24 - k * 8);
            g.lineTo(x + k * 3, fn(x) - 14 - k * 8);
            g.fill();
          }
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 5, 40, 200, true, 0.8), sea: { y: W } };
  },

  greattree(P, rng) {
    const layers = [];
    layers.push(
      layer(160, 620, 0.04, 0.5, (g) => {
        const n = periodic(rng, 3, 3, 0.5);
        canopyWall(g, (x) => 340 - (0.5 + 0.5 * n(x / TW)) * 50, 620, P.far, 14);
      })
    );
    layers.push(
      layer(0, 640, 0.12, 0.6, (g, dyn) => {
        // the Great Tree itself, far bigger than the rest, a village of lit platforms in it
        const n = periodic(rng, 3, 3, 0.5);
        const fn = (x) => 396 - Math.abs(n(x / TW)) * 20;
        canopyWall(g, fn, 640, P.mid, 16);
        for (let t = 0; t < 2; t++) {
          const cx = 500 + t * 1024;
          each(cx, 400, (xx) => {
            g.fillStyle = mix(P.mid, '#2a3a2a', 0.2);
            g.beginPath();
            g.moveTo(xx - 90, fn(xx) + 10);
            g.quadraticCurveTo(xx - 40, fn(xx) - 60, xx - 34, 120);
            g.lineTo(xx + 34, 120);
            g.quadraticCurveTo(xx + 40, fn(xx) - 60, xx + 90, fn(xx) + 10);
            g.fill();
            for (let k = 0; k < 9; k++) {
              g.beginPath();
              g.ellipse(xx + Math.cos(k) * 170, 90 + Math.sin(k * 1.7) * 40, 120, 50, 0, 0, TAU);
              g.fill();
            }
            for (let k = 0; k < 7; k++) {
              const py = 150 + k * 32;
              const pw = 60 + hash(xx + k) * 70;
              const px = xx - pw / 2 + (k % 2 ? 50 : -50);
              g.fillStyle = mix('#3a2a1a', P.mid, 0.2);
              g.fillRect(px, py, pw, 4);
              g.fillStyle = alpha(P.window, 0.75);
              g.fillRect(px + 8, py - 10, 6, 7);
              g.fillRect(px + pw - 14, py - 10, 6, 7);
              dyn.push({ type: 'treeLantern', x: px + pw / 2, y: py - 4, s: 0.9, phase: hash(xx + k * 7) * 10, span: 30 });
            }
          });
        }
      })
    );
    layers.push(
      layer(60, 660, 0.4, 0.8, (g) => {
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 410 - n(x / TW) * 6;
        ridge(g, fn, 660, P.near);
        for (let x = rng() * 200; x < TW; x += 240 + rng() * 260) {
          const h = 220 + rng() * 80;
          const sd = rng() * 1e4;
          each(x, h * 0.5, (xx) => rainTree(g, xx, fn(xx) + 4, h, mix('#061008', P.near, 0.3), sd, null));
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 3, 40, 140, true, 0.3), stars: true };
  },
};

// ---------------------------------------------------------------- moving parts

/** Draw a chapter 10 moving part. Returns false when the part is not one of ours. */
export function greenDyn(ctx, d, x, y, t) {
  if (d.type === 'toucan') {
    // a toucan flapping across, big orange bill first
    const s = d.s;
    const flap = Math.sin(t * 9 + d.phase);
    const by = y + Math.sin(t * 1.4 + d.phase) * 8;
    ctx.fillStyle = '#141414';
    ctx.beginPath();
    ctx.ellipse(x, by, 7 * s, 3.4 * s, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 2 * s, by - 1 * s);
    ctx.lineTo(x - 8 * s, by - 9 * s * flap);
    ctx.lineTo(x + 3 * s, by - 1 * s);
    ctx.fill();
    ctx.fillStyle = '#f4f0d8';
    ctx.beginPath();
    ctx.arc(x + 6 * s, by - 0.6 * s, 2.2 * s, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f08a1a';
    ctx.beginPath();
    ctx.moveTo(x + 7.5 * s, by - 2 * s);
    ctx.quadraticCurveTo(x + 15 * s, by - 2 * s, x + 16 * s, by + 0.5 * s);
    ctx.lineTo(x + 7.5 * s, by + 0.8 * s);
    ctx.fill();
    return true;
  }
  if (d.type === 'cascade') {
    // streaks of falling water racing down the face of the falls, spray boiling at the foot
    ctx.strokeStyle = 'rgba(200,225,235,0.5)';
    ctx.lineWidth = 1.2;
    for (let k = 0; k < 26; k++) {
      const xx = x - d.w / 2 + hash(k * 3) * d.w;
      const f = fract(t * (0.5 + hash(k) * 0.4) + hash(k * 7));
      const yy = y + f * d.h;
      ctx.beginPath();
      ctx.moveTo(xx, yy);
      ctx.lineTo(xx, yy + 40);
      ctx.stroke();
    }
    for (let k = 0; k < 10; k++) {
      const f = fract(t * 0.3 + hash(k * 11));
      ctx.fillStyle = `rgba(255,255,255,${0.25 * (1 - f)})`;
      ctx.beginPath();
      ctx.arc(x - d.w / 2 + hash(k * 5) * d.w, y + d.h - 40 - f * 120, 20 + f * 40, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'steamer') {
    // a white paddle steamer, its stern wheel turning, smoke from the stack
    ctx.fillStyle = '#f4f0e8';
    ctx.fillRect(x - 60, y - 14, 120, 12);
    ctx.fillRect(x - 40, y - 26, 80, 12);
    ctx.fillStyle = '#c84a3a';
    ctx.fillRect(x - 62, y - 3, 124, 4);
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(x + 10, y - 46, 6, 20);
    for (let k = 0; k < 6; k++) ctx.fillRect(x - 34 + k * 12, y - 22, 6, 5);
    ctx.strokeStyle = '#6a3a2a';
    ctx.lineWidth = 1.4;
    const a = t * 2;
    ctx.beginPath();
    ctx.arc(x + 66, y - 6, 9, 0, TAU);
    for (let k = 0; k < 6; k++) {
      ctx.moveTo(x + 66, y - 6);
      ctx.lineTo(x + 66 + Math.cos(a + k) * 9, y - 6 + Math.sin(a + k) * 9);
    }
    ctx.stroke();
    for (let k = 0; k < 5; k++) {
      const f = fract(t * 0.25 + k / 5);
      ctx.fillStyle = `rgba(90,90,90,${0.35 * (1 - f)})`;
      ctx.beginPath();
      ctx.arc(x + 13 + f * 40, y - 50 - f * 50, 5 + f * 12, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'dolphin') {
    // a pink river dolphin surfacing now and then in an arc
    const f = fract(t * 0.12 + d.phase);
    if (f > 0.25) return true;
    const u = f / 0.25;
    const s = d.s;
    const dx = (u - 0.5) * 50 * s;
    const dy = -Math.sin(u * Math.PI) * 14 * s;
    ctx.save();
    ctx.translate(x + dx, y + dy);
    ctx.rotate((u - 0.5) * 1.4);
    ctx.fillStyle = '#e8a0a8';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12 * s, 3.6 * s, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(12 * s, 0);
    ctx.lineTo(18 * s, -0.5 * s);
    ctx.lineTo(12 * s, 1.2 * s);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(x - 30 * s, y + 2, 60 * s * Math.sin(u * Math.PI), 1);
    return true;
  }
  if (d.type === 'parrotFlock') {
    // a ragged line of parrots flying home to roost, squabbling
    for (let k = 0; k < 7; k++) {
      const px = x + k * 14;
      const py = y + Math.sin(k * 1.7) * 8 + Math.sin(t * 2 + k) * 2;
      const flap = Math.sin(t * 12 + k * 1.3 + d.phase) * 4;
      ctx.strokeStyle = k % 3 ? '#1a2a1a' : '#5a1a14';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(px - 5, py - flap);
      ctx.lineTo(px, py);
      ctx.lineTo(px + 5, py - flap);
      ctx.stroke();
    }
    return true;
  }
  if (d.type === 'treeLantern') {
    // a lantern on one of the Great Tree's platforms, glowing and swaying
    const s = d.s;
    const f = 0.75 + 0.25 * Math.sin(t * 2.4 + d.phase);
    const sx = x + Math.sin(t * 1.1 + d.phase) * 1.5;
    const gl = ctx.createRadialGradient(sx, y, 0, sx, y, 26 * s);
    gl.addColorStop(0, `rgba(255,200,120,${0.45 * f})`);
    gl.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = gl;
    ctx.fillRect(sx - 26 * s, y - 26 * s, 52 * s, 52 * s);
    ctx.fillStyle = `rgba(255,${Math.round(200 + 40 * f)},150,0.95)`;
    ctx.fillRect(sx - 2.4 * s, y - 3 * s, 4.8 * s, 6 * s);
    return true;
  }
  return false;
}
