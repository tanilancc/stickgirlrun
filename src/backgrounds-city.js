// Chapter 13 backgrounds: one big city from dawn to night. The flower market under the old
// townhouses, the park with the towers peeping over its trees, the tiled subway, a tower going up
// floor by floor, the rooftops at sunset, and the whole city lit up below the tallest tower. Traffic,
// the subway train, the crane, kites, beacons and searchlights move, drawn each frame by dyn below.

import { TW, periodic, layer, each, ridge, hazeOver, cloudLayer, tree } from './backgrounds.js';
import { hash, mulberry32 } from './rng.js';
import { mix, alpha, TAU, fract } from './util.js';

// ---------------------------------------------------------------- silhouettes

/**
 * A row of towers filling the whole tile, flat tops, some with a step or a spire, windows lit by
 * `win(wx, wy)` (returns a colour or null). Deterministic, so it wraps cleanly at the seam.
 */
function towers(g, yb, hMin, hMax, col, seed, o = {}) {
  const wMin = o.wMin || 40;
  const wMax = o.wMax || 110;
  let x = 0;
  let k = 0;
  while (x < TW) {
    const w = Math.min(wMin + hash(seed + k) * (wMax - wMin), TW - x);
    const h = hMin + hash(seed + k * 3) ** 1.6 * (hMax - hMin);
    const gap = o.gap ? hash(seed + k * 5) * o.gap : 0;
    const c = mix(col, '#000000', hash(seed + k * 7) * (o.vary ?? 0.25));
    g.fillStyle = c;
    const bx = x + gap;
    const bw = Math.max(8, w - gap);
    g.fillRect(bx, yb - h, bw, h);
    const r = hash(seed + k * 13);
    if (r > 0.75 && bw > 40) {
      // a set-back top storey and an aerial
      g.fillRect(bx + bw * 0.2, yb - h - 24, bw * 0.6, 24);
      g.fillRect(bx + bw * 0.5 - 1, yb - h - 60, 2, 36);
    } else if (r > 0.6 && bw > 30) {
      g.beginPath();
      g.moveTo(bx, yb - h);
      g.lineTo(bx + bw / 2, yb - h - bw * 0.5);
      g.lineTo(bx + bw, yb - h);
      g.fill();
    }
    if (o.win) {
      const sx = o.winX || 8;
      const sy = o.winY || 10;
      for (let wy = yb - h + 6; wy < yb - 4; wy += sy) {
        for (let wx = bx + 4; wx < bx + bw - 5; wx += sx) {
          const wc = o.win(wx, wy, k);
          if (!wc) continue;
          g.fillStyle = wc;
          g.fillRect(wx, wy, sx * 0.5, sy * 0.55);
        }
      }
    }
    x += w;
    k++;
  }
}

/** A terrace of old townhouses: pitched roofs, chimneys, rows of windows, shopfronts at the foot. */
function townhouses(g, yb, col, seed, awnings) {
  let x = 0;
  let k = 0;
  while (x < TW) {
    const w = Math.min(70 + hash(seed + k) * 50, TW - x);
    const h = 120 + hash(seed + k * 3) * 70;
    const c = mix(col, k % 2 ? '#c8a088' : '#8a7a8a', 0.18 + hash(seed + k * 5) * 0.12);
    g.fillStyle = c;
    g.fillRect(x, yb - h, w, h);
    g.fillStyle = mix(c, '#000000', 0.3);
    g.beginPath();
    g.moveTo(x - 2, yb - h);
    g.lineTo(x + w * 0.5, yb - h - 26);
    g.lineTo(x + w + 2, yb - h);
    g.fill();
    g.fillRect(x + w * 0.72, yb - h - 30, 8, 22);
    g.fillStyle = mix(c, '#ffffff', 0.25);
    for (let wy = yb - h + 14; wy < yb - 50; wy += 30) {
      for (let wx = x + 10; wx < x + w - 16; wx += 22) g.fillRect(wx, wy, 10, 16);
    }
    if (awnings) {
      const ac = awnings[k % awnings.length];
      for (let s = 0; s < 6; s++) {
        g.fillStyle = s % 2 ? '#f4ece0' : ac;
        g.fillRect(x + 4 + s * ((w - 8) / 6), yb - 44, (w - 8) / 6, 12);
      }
      g.fillStyle = mix(c, '#000000', 0.45);
      g.fillRect(x + 8, yb - 32, w - 16, 32);
    }
    x += w;
    k++;
  }
}

/** A steel frame going up: columns, floors and diagonal bracing, open to the sky. */
function steelFrame(g, x, yb, w, h, col, floors) {
  g.strokeStyle = col;
  g.fillStyle = col;
  const fh = h / floors;
  for (let f = 0; f <= floors; f++) g.fillRect(x, yb - f * fh - 3, w, 4);
  const bays = Math.max(2, Math.round(w / 40));
  const bw = w / bays;
  for (let b = 0; b <= bays; b++) g.fillRect(x + b * bw - 2, yb - h, 4, h);
  g.lineWidth = 1.2;
  for (let f = 0; f < floors; f++) {
    for (let b = 0; b < bays; b++) {
      if ((f + b) % 3) continue;
      g.beginPath();
      g.moveTo(x + b * bw, yb - f * fh);
      g.lineTo(x + (b + 1) * bw, yb - (f + 1) * fh);
      g.stroke();
    }
  }
}

// ---------------------------------------------------------------- themes

const goldWin = (litA, seed) => (wx, wy) => (hash(wx * 3.1 + wy * 7.7 + seed) < litA ? `rgba(255,${210 + Math.floor(hash(wx + wy) * 30)},${140 + Math.floor(hash(wy + seed) * 60)},0.85)` : null);

export const THEMES = {
  flowermarket(P, rng) {
    const layers = [];
    layers.push(
      layer(60, 620, 0.04, 0.5, (g) => {
        // the towers of downtown, pale in the morning haze
        towers(g, 380, 80, 300, P.far, 31, { wMin: 30, wMax: 90, gap: 20, vary: 0.12 });
        hazeOver(g, P.haze, 100, 620, 0.35, 0.4, 0);
      })
    );
    layers.push(
      layer(140, 640, 0.14, 0.6, (g, dyn) => {
        // the old street: townhouses, shop awnings, and the morning traffic going by
        townhouses(g, 396, P.mid, 43, ['#c84a5a', '#3a7a5a', '#3a5a9a', '#e8a040']);
        g.fillStyle = mix(P.mid, '#3a3438', 0.5);
        g.fillRect(0, 396, TW, 640 - 396);
        for (let k = 0; k < 6; k++) dyn.push({ type: 'bcCar', x: k * 340 + hash(k) * 100, y: 404, s: 0.7, c: k, vx: k % 2 ? 70 : -55, span: 60 });
        hazeOver(g, P.haze, 200, 640, 0.15, 0.2, 140);
      })
    );
    layers.push(
      layer(220, 660, 0.4, 0.8, (g) => {
        // market stalls with striped umbrellas, buckets of flowers in front
        const fn = () => 414;
        g.fillStyle = P.near;
        g.fillRect(0, fn(), TW, 660 - fn());
        const cols = ['#d85a6a', '#f0c040', '#5a9ad8', '#f4ece0', '#e87a3a'];
        for (let x = 40; x < TW; x += 200) {
          const sx = x + hash(x) * 60;
          each(sx, 80, (xx) => {
            g.fillStyle = P.near;
            g.fillRect(xx - 2, fn() - 90, 4, 90);
            g.fillRect(xx - 50, fn() - 40, 100, 40);
            const c = cols[Math.floor(hash(x * 3) * cols.length)];
            for (let s = 0; s < 6; s++) {
              g.fillStyle = s % 2 ? mix(c, P.near, 0.4) : mix('#f4ece0', P.near, 0.4);
              g.beginPath();
              g.moveTo(xx, fn() - 110);
              g.lineTo(xx - 70 + s * (140 / 6), fn() - 86);
              g.lineTo(xx - 70 + (s + 1) * (140 / 6), fn() - 86);
              g.fill();
            }
            for (let b = 0; b < 5; b++) {
              g.fillStyle = mix(cols[(b + Math.floor(hash(x) * 5)) % cols.length], P.near, 0.35);
              g.beginPath();
              g.arc(xx - 40 + b * 20, fn() - 44, 9, 0, TAU);
              g.fill();
            }
          });
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 30, 160, true, 0.7), birds: true };
  },

  citypark(P, rng) {
    const layers = [];
    layers.push(
      layer(40, 620, 0.04, 0.5, (g) => {
        towers(g, 370, 100, 320, P.far, 57, { wMin: 34, wMax: 100, gap: 30, vary: 0.15 });
        hazeOver(g, P.haze, 80, 620, 0.3, 0.4, 0);
      })
    );
    layers.push(
      layer(180, 640, 0.14, 0.6, (g, dyn) => {
        // round park trees, a pond with a rowing boat, and a kite up over them
        const fn = (x) => 370 + Math.sin((x / TW) * TAU * 3) * 6;
        ridge(g, fn, 640, P.mid);
        g.fillStyle = mix(P.water, P.haze, 0.3);
        g.beginPath();
        g.ellipse(700, 392, 260, 14, 0, 0, TAU);
        g.fill();
        for (let x = 0; x < TW; x += 70) {
          if (x > 420 && x < 980) continue;
          const h = 90 + hash(x) * 60;
          const sd = hash(x * 3) * 1e4;
          each(x + hash(x * 5) * 30, h * 0.4, (xx) => tree(g, xx, fn(xx) + 4, h, mix(P.mid, '#2a4a20', 0.3 + hash(x) * 0.2), mulberry32(sd | 0), { c: mix(P.mid, '#c8e070', 0.3), dir: 1 }));
        }
        dyn.push({ type: 'bcKite', x: 640, y: 200, c: '#e84a5a', span: 80 });
        dyn.push({ type: 'bcKite', x: 1600, y: 240, c: '#f0c040', span: 80 });
        hazeOver(g, P.haze, 200, 640, 0.12, 0.15, 100);
      })
    );
    layers.push(
      layer(160, 660, 0.4, 0.8, (g) => {
        // big plane trees and park lamps along the path
        const fn = (x) => 412 - Math.sin((x / TW) * TAU * 5) * 4;
        ridge(g, fn, 660, P.near);
        for (let x = 120; x < TW; x += 300) {
          const h = 220 + hash(x) * 60;
          const sd = hash(x * 7) * 1e4;
          each(x, h * 0.4, (xx) => tree(g, xx, fn(xx) + 4, h, mix(P.near, '#16300e', 0.3), mulberry32(sd | 0), { c: mix(P.near, '#7ab84a', 0.35), dir: 1 }));
        }
        g.fillStyle = mix(P.near, '#000000', 0.3);
        for (let x = 270; x < TW; x += 300) {
          g.fillRect(x - 2, fn(x) - 110, 4, 110);
          g.fillRect(x - 7, fn(x) - 120, 14, 12);
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 7, 30, 180, false, 0.8), birds: true };
  },

  subway(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 640, 0.04, 0.5, (g) => {
        // the far wall across the tracks: white tiles, a name band, posters
        g.fillStyle = P.far;
        g.fillRect(0, 0, TW, 640);
        g.fillStyle = alpha('#000000', 0.08);
        for (let y = 0; y < 400; y += 12) g.fillRect(0, y, TW, 1);
        for (let x = 0; x < TW; x += 24) g.fillRect(x, 0, 1, 400);
        g.fillStyle = mix(P.near, '#000000', 0.3);
        g.fillRect(0, 0, TW, 90);
        g.fillStyle = '#2a6a5a';
        g.fillRect(0, 170, TW, 34);
        g.fillStyle = '#f4ece0';
        g.font = 'bold 20px Georgia, serif';
        for (let x = 60; x < TW; x += 512) g.fillText('CENTRAL', x, 194);
        const pc = ['#e8a040', '#3a6ab0', '#c84a5a', '#5a9a5a'];
        for (let x = 220; x < TW; x += 256) {
          g.fillStyle = '#2a2a2a';
          g.fillRect(x - 2, 236, 104, 124);
          g.fillStyle = pc[(x / 256) % pc.length | 0];
          g.fillRect(x, 238, 100, 120);
          g.fillStyle = alpha('#ffffff', 0.7);
          g.beginPath();
          g.arc(x + 50, 290, 26, 0, TAU);
          g.fill();
          g.fillRect(x + 14, 330, 72, 6);
        }
        g.fillStyle = P.mid;
        g.fillRect(0, 380, TW, 260);
      })
    );
    layers.push(
      layer(200, 640, 0.14, 0.6, (g, dyn) => {
        // the tracks, and a train rushing through without stopping
        g.fillStyle = mix(P.mid, '#000000', 0.4);
        g.fillRect(0, 392, TW, 248);
        g.fillStyle = '#8a8a90';
        g.fillRect(0, 396, TW, 2);
        g.fillRect(0, 404, TW, 2);
        dyn.push({ type: 'bcSubway', x: 0, y: 398, cars: 6, vx: -900, span: 1400 });
      })
    );
    layers.push(
      layer(0, 660, 0.4, 0.8, (g, dyn) => {
        // riveted girders holding up the street, and lamps between them
        const fn = () => 412;
        g.fillStyle = P.near;
        g.fillRect(0, 0, TW, 40);
        g.fillRect(0, fn(), TW, 660 - fn());
        for (let x = 80; x < TW; x += 256) {
          g.fillStyle = P.near;
          g.fillRect(x - 10, 0, 20, fn());
          g.fillRect(x - 18, 34, 36, 10);
          g.fillStyle = alpha('#ffffff', 0.12);
          for (let y = 60; y < fn(); y += 20) g.fillRect(x - 6, y, 2, 2);
          dyn.push({ type: 'bcLamp', x: x + 128, y: 52, span: 60 });
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 0, 40, 100, true, 0) };
  },

  buildsite(P, rng) {
    const layers = [];
    layers.push(
      layer(40, 620, 0.04, 0.5, (g) => {
        towers(g, 380, 100, 300, P.far, 71, { wMin: 34, wMax: 110, gap: 24, vary: 0.12 });
        hazeOver(g, P.haze, 80, 620, 0.3, 0.4, 0);
      })
    );
    layers.push(
      layer(20, 640, 0.14, 0.6, (g, dyn) => {
        // the new tower going up, and tower cranes over it swinging their loads
        g.fillStyle = mix(P.mid, P.haze, 0.2);
        g.fillRect(0, 390, TW, 250);
        for (let x = 100; x < TW; x += 1024) {
          // the finished floors at the bottom, glass going in
          g.fillStyle = mix(P.mid, '#5a7a9a', 0.35);
          g.fillRect(x, 300, 300, 92);
          steelFrame(g, x, 300, 300, 160, mix(P.mid, '#c85a2a', 0.45), 5);
          // the crane: mast, jib, counterweight, cab
          const cx = x + 380;
          g.fillStyle = mix(P.mid, '#e8b030', 0.6);
          for (let y = 60; y < 392; y += 16) {
            g.fillRect(cx - 7, y, 2, 16);
            g.fillRect(cx + 5, y, 2, 16);
            g.fillRect(cx - 7, y, 14, 1.5);
          }
          dyn.push({ type: 'bcCrane', x: cx, y: 60, len: 300, back: 90, phase: x * 0.001, span: 340 });
          // a second, smaller one far off
          const c2 = x + 760;
          for (let y = 160; y < 392; y += 14) {
            g.fillRect(c2 - 5, y, 1.5, 14);
            g.fillRect(c2 + 4, y, 1.5, 14);
            g.fillRect(c2 - 5, y, 10, 1.2);
          }
          dyn.push({ type: 'bcCrane', x: c2, y: 160, len: 200, back: 60, phase: 2 + x * 0.001, span: 240 });
        }
        hazeOver(g, P.haze, 100, 640, 0.1, 0.15, 0);
      })
    );
    layers.push(
      layer(240, 660, 0.4, 0.8, (g) => {
        // the site hoarding, plastered with posters, and floodlights on poles
        const fn = () => 414;
        g.fillStyle = P.near;
        g.fillRect(0, fn() - 70, TW, 660 - fn() + 70);
        const pc = ['#e8a040', '#3a6ab0', '#c84a5a', '#f4ece0', '#5a9a5a'];
        for (let x = 0; x < TW; x += 64) {
          g.fillStyle = alpha('#000000', 0.25);
          g.fillRect(x, fn() - 70, 1.5, 70);
          if (hash(x) > 0.5) {
            g.fillStyle = mix(pc[Math.floor(hash(x * 3) * pc.length)], P.near, 0.45);
            g.fillRect(x + 8, fn() - 60, 44, 50);
          }
        }
        for (let x = 200; x < TW; x += 512) {
          g.fillStyle = P.near;
          g.fillRect(x - 2, fn() - 170, 4, 100);
          g.fillRect(x - 14, fn() - 178, 28, 10);
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 20, 160, false, 0.8), birds: true };
  },

  highrise(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.04, 0.5, (g) => {
        // far towers against the sunset, their windows catching the sun
        towers(g, 400, 120, 380, P.far, 83, { wMin: 34, wMax: 90, gap: 26, vary: 0.15, win: (wx, wy) => (hash(wx * 1.3 + wy) < 0.35 ? 'rgba(255,200,120,0.6)' : null) });
        hazeOver(g, P.haze, 60, 620, 0.25, 0.4, 0);
      })
    );
    layers.push(
      layer(40, 640, 0.14, 0.6, (g, dyn) => {
        // nearer towers, glass gone gold, red lights blinking on top
        let x = 0;
        let k = 0;
        while (x < TW) {
          const w = Math.min(70 + hash(91 + k) * 80, TW - x);
          const h = 160 + hash(91 + k * 3) * 230;
          const gap = 20 + hash(91 + k * 5) * 30;
          const bx = x + gap;
          const bw = Math.max(20, w - gap);
          const c = mix(P.mid, '#000000', hash(91 + k * 7) * 0.2);
          g.fillStyle = c;
          g.fillRect(bx, 440 - h, bw, h);
          g.fillStyle = 'rgba(255,190,110,0.5)';
          for (let wy = 440 - h + 8; wy < 440; wy += 12) g.fillRect(bx + 4, wy, bw * 0.4, 5);
          g.fillStyle = 'rgba(255,230,190,0.18)';
          g.fillRect(bx, 440 - h, 3, h);
          if (bw > 40) dyn.push({ type: 'bcBeacon', x: bx + bw / 2, y: 440 - h - 4, phase: hash(k) * 3, span: 20 });
          x += w;
          k++;
        }
        hazeOver(g, P.haze, 100, 640, 0.12, 0.2, 0);
      })
    );
    layers.push(
      layer(200, 660, 0.4, 0.8, (g) => {
        // neighbouring roofs: parapets, water tanks, a billboard frame
        const fn = () => 414;
        g.fillStyle = P.near;
        g.fillRect(0, fn(), TW, 660 - fn());
        for (let x = 0; x < TW; x += 256) {
          const kind = Math.floor(hash(x) * 3);
          const xx = x + 40 + hash(x * 3) * 120;
          g.fillStyle = P.near;
          if (kind === 0) {
            g.fillRect(xx, fn() - 40, 3, 40);
            g.fillRect(xx + 30, fn() - 40, 3, 40);
            g.fillRect(xx - 6, fn() - 90, 46, 50);
            g.beginPath();
            g.moveTo(xx - 8, fn() - 90);
            g.lineTo(xx + 17, fn() - 108);
            g.lineTo(xx + 42, fn() - 90);
            g.fill();
          } else if (kind === 1) {
            g.fillRect(xx, fn() - 150, 4, 150);
            g.fillRect(xx + 120, fn() - 150, 4, 150);
            g.strokeStyle = P.near;
            g.lineWidth = 2;
            g.strokeRect(xx, fn() - 150, 124, 60);
          } else {
            g.fillRect(xx, fn() - 30, 80, 30);
          }
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 40, 220, true, 0.8), birds: true };
  },

  towertop(P, rng) {
    const layers = [];
    layers.push(
      layer(160, 620, 0.04, 0.5, (g) => {
        // the whole city spread out far below, a carpet of lights to the edge of the dark
        g.fillStyle = mix(P.far, '#000000', 0.2);
        g.fillRect(0, 230, TW, 390);
        const r = mulberry32(5);
        for (let k = 0; k < 4200; k++) {
          const y = 230 + r() ** 0.8 * 390;
          const x = r() * TW;
          const near = (y - 230) / 390;
          g.fillStyle = r() < 0.8 ? `rgba(255,${200 + Math.floor(r() * 40)},${120 + Math.floor(r() * 60)},${0.7 + near * 0.3})` : `rgba(200,230,255,${0.7 + near * 0.3})`;
          const s = 2.2 + near * 2.4;
          g.fillRect(x, y, s, s);
        }
        // avenues: long lines of street lights running away
        for (let k = 0; k < 7; k++) {
          const y = 246 + k * k * 7;
          for (let x = (k * 37) % 9; x < TW; x += 9 - k * 0.6) {
            g.fillStyle = `rgba(255,214,150,${0.6 + k * 0.05})`;
            g.fillRect(x, y, 2.4, 2.4);
          }
        }
        // a river, dark, with a bridge of lights over it
        g.fillStyle = mix(P.far, '#000000', 0.5);
        g.beginPath();
        g.moveTo(0, 280);
        g.bezierCurveTo(700, 300, 1300, 270, TW, 284);
        g.lineTo(TW, 298);
        g.bezierCurveTo(1300, 284, 700, 314, 0, 294);
        g.fill();
        g.fillStyle = 'rgba(255,230,180,0.8)';
        for (let x = 1100; x < 1180; x += 4) g.fillRect(x, 282 + (x - 1100) * 0.02, 2, 2);
      })
    );
    layers.push(
      layer(60, 640, 0.14, 0.6, (g, dyn) => {
        // the tops of the other tall towers, beacons blinking, searchlights sweeping
        for (let x = 160; x < TW; x += 420) {
          const w = 40 + hash(x) * 40;
          const h = 160 + hash(x * 3) * 160;
          const xx = x + hash(x * 5) * 100;
          each(xx, w + 20, (bx) => {
            g.fillStyle = P.mid;
            g.fillRect(bx, 420 - h, w, h);
            g.fillRect(bx + w / 2 - 1, 420 - h - 50, 2, 50);
            g.fillStyle = 'rgba(255,214,150,0.6)';
            for (let wy = 420 - h + 8; wy < 420; wy += 10) {
              for (let wx = bx + 4; wx < bx + w - 4; wx += 7) if (hash(wx * 3 + wy) < 0.3) g.fillRect(wx, wy, 3, 4);
            }
          });
          dyn.push({ type: 'bcBeacon', x: xx + w / 2, y: 420 - h - 52, phase: hash(x) * 3, span: 20 });
        }
        dyn.push({ type: 'bcSearch', x: 500, y: 620, phase: 0, span: 400 });
        dyn.push({ type: 'bcSearch', x: 1500, y: 620, phase: 2.2, span: 400 });
        dyn.push({ type: 'bcPlane', x: 0, y: 120, vx: 40, span: 60 });
      })
    );
    layers.push(
      layer(280, 660, 0.4, 0.8, (g) => {
        // the deck's railing and its posts
        const fn = () => 414;
        g.fillStyle = P.near;
        g.fillRect(0, fn(), TW, 660 - fn());
        g.fillRect(0, fn() - 60, TW, 4);
        g.fillRect(0, fn() - 30, TW, 2);
        for (let x = 0; x < TW; x += 64) g.fillRect(x, fn() - 60, 4, 60);
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 3, 60, 200, true, 0.3), stars: true };
  },
};

// ---------------------------------------------------------------- moving parts

const CAR_COLS = ['#e8c030', '#c84a3a', '#3a6ab0', '#f4ece0', '#2a2a30', '#5a9a5a'];

/** Draw a chapter 13 moving part. Returns false when the part is not one of ours. */
export function dyn(ctx, d, x, y, t) {
  if (d.type === 'bcCar') {
    // a car or a yellow taxi in the morning traffic
    const s = d.s;
    const c = CAR_COLS[d.c % CAR_COLS.length];
    ctx.fillStyle = c;
    ctx.fillRect(x - 22 * s, y - 12 * s, 44 * s, 9 * s);
    ctx.fillRect(x - 12 * s, y - 19 * s, 24 * s, 8 * s);
    ctx.fillStyle = 'rgba(200,230,255,0.7)';
    ctx.fillRect(x - 10 * s, y - 18 * s, 9 * s, 6 * s);
    ctx.fillRect(x + 1 * s, y - 18 * s, 9 * s, 6 * s);
    ctx.fillStyle = '#141414';
    for (const wx of [-13, 13]) {
      ctx.beginPath();
      ctx.arc(x + wx * s, y - 3 * s, 4 * s, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'bcKite') {
    // a diamond kite dancing on its string, tail swinging
    const kx = x + Math.sin(t * 0.7 + d.x) * 14;
    const ky = y + Math.sin(t * 1.1 + d.x) * 10;
    ctx.strokeStyle = 'rgba(40,40,40,0.5)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(kx, ky + 14);
    ctx.quadraticCurveTo(kx - 40, ky + 120, kx - 60, y + 200);
    ctx.stroke();
    ctx.fillStyle = d.c;
    ctx.beginPath();
    ctx.moveTo(kx, ky - 16);
    ctx.lineTo(kx + 11, ky);
    ctx.lineTo(kx, ky + 14);
    ctx.lineTo(kx - 11, ky);
    ctx.fill();
    ctx.strokeStyle = d.c;
    ctx.beginPath();
    ctx.moveTo(kx, ky + 14);
    for (let k = 1; k < 6; k++) ctx.lineTo(kx + Math.sin(t * 3 + k) * 5, ky + 14 + k * 7);
    ctx.stroke();
    return true;
  }
  if (d.type === 'bcSubway') {
    // a train roaring through the station: a blur of silver cars and lit windows
    const carW = 150;
    for (let c = 0; c < d.cars; c++) {
      const cx = x + c * (carW + 4);
      ctx.fillStyle = '#b8bcc4';
      ctx.fillRect(cx, y - 64, carW, 60);
      ctx.fillStyle = '#c84a3a';
      ctx.fillRect(cx, y - 30, carW, 4);
      ctx.fillStyle = '#fff0c0';
      for (let w = 0; w < 6; w++) ctx.fillRect(cx + 8 + w * 24, y - 56, 16, 18);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(cx, y - 64, carW, 2);
    }
    // motion streaks behind it
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (let k = 0; k < 4; k++) ctx.fillRect(x + d.cars * (carW + 4), y - 58 + k * 14, 120 + k * 30, 2);
    return true;
  }
  if (d.type === 'bcLamp') {
    // a caged tunnel lamp, buzzing
    const f = 0.85 + Math.sin(t * 31) * 0.05;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 70);
    g.addColorStop(0, `rgba(255,236,190,${0.45 * f})`);
    g.addColorStop(1, 'rgba(255,236,190,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 70, y - 70, 140, 140);
    ctx.fillStyle = '#fff4d0';
    ctx.fillRect(x - 5, y - 4, 10, 8);
    return true;
  }
  if (d.type === 'bcCrane') {
    // a tower crane: the jib slowly swinging (drawn foreshortened), a load hanging from the hook
    const sw = Math.sin(t * 0.15 + d.phase);
    const L = d.len * sw;
    const B = -d.back * sw;
    ctx.fillStyle = '#d8a030';
    ctx.strokeStyle = '#d8a030';
    ctx.fillRect(Math.min(x, x + L), y - 3, Math.abs(L) + 1, 5);
    ctx.fillRect(Math.min(x, x + B), y - 3, Math.abs(B) + 1, 6);
    ctx.fillStyle = '#5a5a5a';
    ctx.fillRect(x + B - 10 * Math.abs(sw), y + 2, 20 * Math.abs(sw) + 2, 14);
    ctx.fillStyle = '#d8a030';
    ctx.beginPath();
    ctx.moveTo(x - 4, y - 3);
    ctx.lineTo(x, y - 30);
    ctx.lineTo(x + 4, y - 3);
    ctx.fill();
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y - 30);
    ctx.lineTo(x + L, y - 2);
    ctx.moveTo(x, y - 30);
    ctx.lineTo(x + B, y - 2);
    ctx.stroke();
    ctx.fillStyle = '#3a3a40';
    ctx.fillRect(x - 8, y + 2, 16, 10);
    // trolley, cable and the load (a bundle of steel beams)
    const tx = x + L * 0.75;
    const drop = 70 + Math.sin(t * 0.3 + d.phase) * 30;
    ctx.strokeStyle = '#3a3a40';
    ctx.beginPath();
    ctx.moveTo(tx, y + 2);
    ctx.lineTo(tx, y + drop);
    ctx.stroke();
    ctx.fillStyle = '#a84a2a';
    ctx.fillRect(tx - 22, y + drop, 44, 5);
    ctx.fillRect(tx - 22, y + drop + 6, 44, 5);
    return true;
  }
  if (d.type === 'bcBeacon') {
    // an aircraft warning light on a tower top, blinking red
    const on = fract(t * 0.6 + d.phase) < 0.4;
    ctx.fillStyle = on ? '#ff3a2a' : '#5a1a14';
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, TAU);
    ctx.fill();
    if (on) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, 14);
      g.addColorStop(0, 'rgba(255,60,40,0.5)');
      g.addColorStop(1, 'rgba(255,60,40,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 14, y - 14, 28, 28);
    }
    return true;
  }
  if (d.type === 'bcSearch') {
    // a searchlight beam sweeping the sky
    const a = -Math.PI / 2 + Math.sin(t * 0.25 + d.phase) * 0.6;
    const len = 700;
    const g = ctx.createLinearGradient(x, y, x + Math.cos(a) * len, y + Math.sin(a) * len);
    g.addColorStop(0, 'rgba(220,230,255,0.22)');
    g.addColorStop(1, 'rgba(220,230,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - 4, y);
    ctx.lineTo(x + Math.cos(a - 0.06) * len, y + Math.sin(a - 0.06) * len);
    ctx.lineTo(x + Math.cos(a + 0.06) * len, y + Math.sin(a + 0.06) * len);
    ctx.lineTo(x + 4, y);
    ctx.fill();
    return true;
  }
  if (d.type === 'bcPlane') {
    // a plane crossing high over the city, wing lights blinking
    ctx.fillStyle = '#1a1a2a';
    ctx.fillRect(x - 10, y - 1, 20, 2);
    const on = fract(t * 1.2) < 0.2;
    ctx.fillStyle = on ? '#ff4040' : 'rgba(255,255,255,0.7)';
    ctx.fillRect(x - 11, y - 1, 2, 2);
    ctx.fillStyle = on ? '#40ff80' : 'rgba(255,255,255,0.7)';
    ctx.fillRect(x + 9, y - 1, 2, 2);
    return true;
  }
  return false;
}

void ridge;
void periodic;
