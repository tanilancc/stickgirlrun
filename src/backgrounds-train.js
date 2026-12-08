// Chapter 12 backgrounds: a prairie halt at dawn with the grain elevator on the skyline, a grand
// iron-and-glass station, a wooden trestle over a green river, mountain tunnels in the snow, a
// city asleep under the viaduct, and the last stop at night. Trains, steam, the station clock and
// the platform lamps move, drawn each frame by dyn below.

import { TW, periodic, layer, each, ridge, litColumns, hazeOver, cloudLayer, pine } from './backgrounds.js';
import { hash, mulberry32 } from './rng.js';
import { mix, alpha, TAU, fract } from './util.js';

// ---------------------------------------------------------------- silhouettes

/** Telegraph poles marching along the line, wires sagging between them. */
function telegraph(g, fn, col, gap, h) {
  g.fillStyle = col;
  g.strokeStyle = col;
  g.lineWidth = 0.8;
  for (let x = 0; x < TW; x += gap) {
    const y = fn(x);
    g.fillRect(x - 1.2, y - h, 2.4, h);
    g.fillRect(x - 8, y - h + 4, 16, 2);
    const y2 = fn(x + gap);
    for (const dy of [5, 9]) {
      g.beginPath();
      g.moveTo(x - 6, y - h + dy);
      g.quadraticCurveTo(x + gap / 2, (y + y2) / 2 - h + dy + 10, x + gap - 6, y2 - h + dy);
      g.stroke();
    }
  }
}

/** A run of trestle: criss-cross timbers under a deck. */
function trestleSpan(g, x0, x1, yDeck, yFoot, col) {
  g.strokeStyle = col;
  g.fillStyle = col;
  g.fillRect(x0, yDeck, x1 - x0, 5);
  const bay = 26;
  g.lineWidth = 1.6;
  for (let x = x0; x < x1; x += bay) {
    g.beginPath();
    g.moveTo(x, yDeck + 5);
    g.lineTo(x - (yFoot - yDeck) * 0.06, yFoot);
    g.stroke();
  }
  g.lineWidth = 0.9;
  for (let y = yDeck + 5; y < yFoot; y += 24) {
    for (let x = x0; x < x1 - bay; x += bay) {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + bay, y + 24);
      g.moveTo(x + bay, y);
      g.lineTo(x, y + 24);
      g.stroke();
    }
    g.fillRect(x0, y, x1 - x0, 1.4);
  }
}

/** A city block row: flat-topped buildings with lit windows, chimneys and water tanks. */
function cityRow(g, yb, hMin, hMax, col, litA, seed, wMin = 30, tanks = false) {
  let x = 0;
  let k = 0;
  while (x < TW) {
    const w = Math.min(wMin + hash(seed + k) * 50, TW - x);
    const h = hMin + hash(seed + k * 3) * (hMax - hMin);
    g.fillStyle = mix(col, '#000000', hash(seed + k * 7) * 0.25);
    g.fillRect(x, yb - h, w, h);
    for (let wy = yb - h + 6; wy < yb - 6; wy += 9) {
      for (let wx = x + 4; wx < x + w - 5; wx += 8) {
        const lit = hash(wx * 3.1 + wy * 7.7 + seed) < litA;
        if (!lit) continue;
        g.fillStyle = `rgba(255,${200 + Math.floor(hash(wx + wy) * 40)},${130 + Math.floor(hash(wy + seed) * 60)},0.85)`;
        g.fillRect(wx, wy, 4, 5);
      }
    }
    if (tanks && hash(seed + k * 11) > 0.6 && w > 30) {
      g.fillStyle = mix(col, '#000000', 0.2);
      g.fillRect(x + w * 0.3, yb - h - 22, 3, 22);
      g.fillRect(x + w * 0.3 + 16, yb - h - 22, 3, 22);
      g.fillRect(x + w * 0.3 - 3, yb - h - 40, 25, 20);
      g.beginPath();
      g.moveTo(x + w * 0.3 - 4, yb - h - 40);
      g.lineTo(x + w * 0.3 + 9.5, yb - h - 50);
      g.lineTo(x + w * 0.3 + 23, yb - h - 40);
      g.fill();
    } else if (hash(seed + k * 13) > 0.5) {
      g.fillStyle = mix(col, '#000000', 0.15);
      g.fillRect(x + w * 0.7, yb - h - 12, 6, 12);
    }
    x += w;
    k++;
  }
}

// ---------------------------------------------------------------- themes

export const THEMES = {
  prairie(P, rng) {
    const layers = [];
    layers.push(
      layer(220, 620, 0.04, 0.5, (g) => {
        // a long flat horizon, a grain elevator and a farm far off
        const fn = () => 352;
        g.fillStyle = mix(P.far, P.haze, 0.3);
        g.fillRect(0, fn(), TW, 620 - fn());
        for (let x = rng() * 500; x < TW; x += 900 + rng() * 300) {
          each(x, 60, (xx) => {
            g.fillStyle = mix(P.far, '#6a5a6a', 0.3);
            g.fillRect(xx, fn() - 70, 26, 70);
            g.fillRect(xx + 26, fn() - 50, 40, 50);
            g.beginPath();
            g.moveTo(xx - 2, fn() - 70);
            g.lineTo(xx + 13, fn() - 84);
            g.lineTo(xx + 28, fn() - 70);
            g.fill();
          });
        }
        hazeOver(g, P.haze, 220, 620, 0.3, 0.3, 220);
      })
    );
    layers.push(
      layer(200, 640, 0.14, 0.6, (g, dyn) => {
        // rolling grass, telegraph poles along the line, and the night train going by
        const n = periodic(rng, 3, 3, 0.5);
        const fn = (x) => 372 - n(x / TW) * 8;
        ridge(g, fn, 640, P.mid);
        telegraph(g, (x) => fn(x) - 2, mix(P.mid, '#3a2a1a', 0.55), 128, 40);
        for (let x = rng() * 600; x < TW; x += 1024) {
          each(x, 40, (xx) => {
            g.fillStyle = mix(P.mid, '#3a2a1a', 0.5);
            for (const dx of [-14, 14]) g.fillRect(xx + dx - 1.5, fn(xx) - 46, 3, 46);
            g.fillRect(xx - 18, fn(xx) - 80, 36, 36);
            g.beginPath();
            g.moveTo(xx - 20, fn(xx) - 80);
            g.lineTo(xx, fn(xx) - 94);
            g.lineTo(xx + 20, fn(xx) - 80);
            g.fill();
          });
        }
        dyn.push({ type: 'ntTrain', x: rng() * TW, y: fn(0) - 4, s: 0.55, cars: 7, vx: -60, lit: 0.4, span: 400 });
        hazeOver(g, P.haze, 260, 640, 0.15, 0.2, 200);
      })
    );
    layers.push(
      layer(240, 660, 0.4, 0.8, (g) => {
        // tall grass close up, seed heads catching the low sun
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 410 - n(x / TW) * 6;
        ridge(g, fn, 660, P.near);
        g.strokeStyle = mix(P.near, '#e8c080', 0.35);
        g.lineWidth = 1;
        for (let x = 0; x < TW; x += 5) {
          const h = 14 + hash(x) * 22;
          g.beginPath();
          g.moveTo(x, fn(x) + 2);
          g.lineTo(x + 3, fn(x) - h);
          g.stroke();
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 40, 200, true, 0.8), birds: true };
  },

  station(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 640, 0.04, 0.5, (g, dyn) => {
        // the far end of the hall: a great arched window full of morning, and the clock
        g.fillStyle = mix(P.far, '#5a6470', 0.4);
        g.fillRect(0, 0, TW, 640);
        for (let x = 0; x < TW; x += 512) {
          const cx = x + 256;
          g.fillStyle = mix(P.haze, '#ffffff', 0.4);
          g.beginPath();
          g.moveTo(cx - 180, 360);
          g.lineTo(cx - 180, 180);
          g.arc(cx, 180, 180, Math.PI, 0);
          g.lineTo(cx + 180, 360);
          g.fill();
          g.strokeStyle = mix(P.far, '#4a5460', 0.4);
          g.lineWidth = 3;
          for (let k = -4; k <= 4; k++) {
            g.beginPath();
            g.moveTo(cx + k * 40, 360);
            g.lineTo(cx + k * 40, 180 - Math.sqrt(Math.max(0, 180 * 180 - (k * 40) ** 2)));
            g.stroke();
          }
          for (let y = 200; y < 360; y += 40) {
            g.beginPath();
            g.moveTo(cx - 180, y);
            g.lineTo(cx + 180, y);
            g.stroke();
          }
          g.fillStyle = '#f4f0e4';
          g.beginPath();
          g.arc(cx, 120, 34, 0, TAU);
          g.fill();
          g.strokeStyle = '#2a2a2a';
          g.lineWidth = 3;
          g.stroke();
          dyn.push({ type: 'ntClock', x: cx, y: 120, r: 30, span: 60 });
        }
      })
    );
    layers.push(
      layer(0, 640, 0.14, 0.6, (g, dyn) => {
        // iron arches of the roof, and a train waiting at the next platform
        g.strokeStyle = mix(P.mid, '#2a3038', 0.3);
        g.lineWidth = 5;
        for (let x = 0; x < TW; x += 256) {
          g.beginPath();
          g.moveTo(x, 380);
          g.quadraticCurveTo(x + 128, -40, x + 256, 380);
          g.stroke();
        }
        g.lineWidth = 1.4;
        for (let x = 0; x < TW; x += 32) {
          g.beginPath();
          g.moveTo(x, 40 + Math.abs(((x % 256) - 128) / 128) ** 2 * 200);
          g.lineTo(x, 60 + Math.abs(((x % 256) - 128) / 128) ** 2 * 200);
          g.stroke();
        }
        g.fillStyle = mix(P.mid, '#4a5460', 0.3);
        g.fillRect(0, 372, TW, 10);
        dyn.push({ type: 'ntTrain', x: 200, y: 372, s: 1, cars: 9, vx: 0, lit: 0.9, span: 900 });
        dyn.push({ type: 'ntSteam', x: 140, y: 300, s: 1.4, span: 80 });
      })
    );
    layers.push(
      layer(60, 660, 0.4, 0.8, (g) => {
        // cast-iron columns and lamps along our platform
        const fn = () => 412;
        g.fillStyle = P.near;
        g.fillRect(0, fn(), TW, 660 - fn());
        for (let x = rng() * 100; x < TW; x += 220 + rng() * 80) {
          each(x, 40, (xx) => {
            g.fillStyle = P.near;
            g.fillRect(xx - 6, 60, 12, fn() - 60);
            g.fillRect(xx - 12, fn() - 16, 24, 16);
            g.beginPath();
            g.moveTo(xx - 6, 140);
            g.quadraticCurveTo(xx + 30, 100, xx + 90, 90);
            g.lineTo(xx + 90, 96);
            g.quadraticCurveTo(xx + 30, 108, xx + 6, 150);
            g.fill();
          });
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 0, 40, 100, true, 0), rays: true };
  },

  trestle(P, rng) {
    const layers = [];
    const SEA = 470;
    layers.push(
      layer(140, 620, 0.04, 0.5, (g) => {
        // canyon walls in sunlight, a long way off
        const n = periodic(rng, 2, 4, 0.5);
        litColumns(g, (x) => 280 - (0.5 + 0.5 * n(x / TW)) * 110, 620, { lit: mix(P.far, '#e8d0a8', 0.4), dark: mix(P.far, '#6a6a7a', 0.3), sunLeft: true, contrast: 1.6, smooth: 8 });
        hazeOver(g, P.haze, 160, 620, 0.25, 0.45, 140);
      })
    );
    layers.push(
      layer(200, 640, 0.14, 0.6, (g, dyn) => {
        // the far half of the trestle curving round the gorge, the train already on it
        const n = periodic(rng, 3, 3, 0.5);
        const fn = (x) => 390 - (0.5 + 0.5 * n(x / TW)) * 50;
        ridge(g, (x) => fn(x) + 60 + Math.abs(n(x / TW)) * 40, 640, P.mid);
        for (let k = 0; k < 4; k++) {
          const x0 = k * 512 + 40;
          trestleSpan(g, x0, x0 + 360, 300, 470, mix(P.mid, '#6a4a30', 0.55));
        }
        dyn.push({ type: 'ntTrain', x: rng() * TW, y: 300, s: 0.6, cars: 6, vx: 40, lit: 0.3, span: 400 });
        hazeOver(g, P.haze, 300, 640, 0.1, 0.25, 200);
      })
    );
    layers.push(
      layer(200, 660, 0.4, 0.8, (g) => {
        // pines on the near rim of the gorge
        const r2 = mulberry32(7);
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 412 - n(x / TW) * 6;
        ridge(g, fn, 660, P.near);
        for (let x = rng() * 100; x < TW; x += 120 + rng() * 140) {
          const h = 90 + rng() * 60;
          const sd = rng() * 1e4;
          each(x, h * 0.3, (xx) => pine(g, xx, fn(xx) + 4, h, mix(P.near, '#16301a', 0.3), mulberry32(sd | 0), false));
        }
        void r2;
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 5, 30, 160, false, 0.7), sea: { y: SEA }, birds: true };
  },

  tunnels(P, rng) {
    const layers = [];
    layers.push(
      layer(60, 620, 0.04, 0.5, (g) => {
        // snow peaks
        const n = periodic(rng, 2, 4, 0.55);
        litColumns(g, (x) => 260 - (0.5 + 0.5 * n(x / TW)) * 170, 620, {
          lit: mix(P.far, '#ffffff', 0.4), dark: mix(P.far, '#4a5a6a', 0.3), sunLeft: false, contrast: 1.8, smooth: 8,
          snowLine: 210, snowLit: '#ffffff', snowDark: '#b8c8dc',
        });
        hazeOver(g, P.haze, 160, 620, 0.2, 0.45, 60);
      })
    );
    layers.push(
      layer(120, 640, 0.14, 0.6, (g, dyn) => {
        // pine slopes, a tunnel mouth and a snow shed, the train coming out of the mountain
        const n = periodic(rng, 3, 3, 0.5);
        const fn = (x) => 360 - (0.5 + 0.5 * n(x / TW)) * 80;
        ridge(g, fn, 640, P.mid);
        for (let x = rng() * 40; x < TW; x += 26 + rng() * 30) {
          const h = 40 + rng() * 30;
          const sd = rng() * 1e4;
          each(x, h * 0.3, (xx) => pine(g, xx, fn(xx) + 10, h, mix(P.mid, '#1e3a34', 0.3), mulberry32(sd | 0), true));
        }
        const ty = 372;
        g.fillStyle = mix(P.mid, '#5a5a5a', 0.4);
        g.fillRect(0, ty, TW, 8);
        for (let x = 300; x < TW; x += 1024) {
          each(x, 80, (xx) => {
            g.fillStyle = mix('#8a8a8a', P.haze, 0.2);
            g.beginPath();
            g.moveTo(xx - 50, ty);
            g.lineTo(xx - 50, ty - 50);
            g.arc(xx, ty - 50, 50, Math.PI, 0);
            g.lineTo(xx + 50, ty);
            g.fill();
            g.fillStyle = '#0a0c10';
            g.beginPath();
            g.moveTo(xx - 32, ty);
            g.lineTo(xx - 32, ty - 42);
            g.arc(xx, ty - 42, 32, Math.PI, 0);
            g.lineTo(xx + 32, ty);
            g.fill();
          });
        }
        dyn.push({ type: 'ntTrain', x: rng() * TW, y: ty, s: 0.7, cars: 6, vx: -50, lit: 0.5, span: 450 });
        hazeOver(g, P.haze, 260, 640, 0.1, 0.2, 120);
      })
    );
    layers.push(
      layer(140, 660, 0.4, 0.8, (g) => {
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 410 - n(x / TW) * 6;
        ridge(g, fn, 660, P.near);
        for (let x = rng() * 100; x < TW; x += 140 + rng() * 160) {
          const h = 140 + rng() * 80;
          const sd = rng() * 1e4;
          each(x, h * 0.3, (xx) => pine(g, xx, fn(xx) + 4, h, mix(P.near, '#0e2020', 0.3), mulberry32(sd | 0), true));
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 5, 40, 160, true, 0.6), fogAfter: { 1: { color: P.haze, y: 330, a: 0.4 } } };
  },

  nightcity(P, rng) {
    const layers = [];
    layers.push(
      layer(160, 620, 0.04, 0.5, (g) => {
        // the far skyline, a few towers still lit
        cityRow(g, 380, 60, 200, P.far, 0.12, 11, 20);
        hazeOver(g, P.haze, 200, 620, 0.25, 0.3, 160);
      })
    );
    layers.push(
      layer(160, 640, 0.14, 0.6, (g, dyn) => {
        // rooftops: water tanks, chimneys, windows going dark one by one
        cityRow(g, 420, 50, 140, P.mid, 0.25, 23, 40, true);
        for (let x = 0; x < TW; x += 64) dyn.push({ type: 'ntWindow', x: x + hash(x) * 40, y: 300 + hash(x * 3) * 90, phase: hash(x * 7) * 100, span: 20 });
      })
    );
    layers.push(
      layer(240, 660, 0.4, 0.8, (g) => {
        // the brick arches of the viaduct the line runs along
        const fn = () => 412;
        g.fillStyle = P.near;
        g.fillRect(0, fn(), TW, 660 - fn());
        for (let x = 0; x < TW; x += 128) {
          g.fillStyle = P.near;
          g.fillRect(x, fn() - 8, 128, 8);
          g.fillStyle = mix(P.near, '#000000', 0.5);
          g.beginPath();
          g.moveTo(x + 18, 660);
          g.lineTo(x + 18, fn() + 60);
          g.arc(x + 64, fn() + 60, 46, Math.PI, 0);
          g.lineTo(x + 110, 660);
          g.fill();
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 4, 40, 160, true, 0.5), stars: true };
  },

  terminus(P, rng) {
    const layers = [];
    layers.push(
      layer(200, 620, 0.04, 0.5, (g) => {
        const n = periodic(rng, 2, 3, 0.5);
        ridge(g, (x) => 330 - (0.5 + 0.5 * n(x / TW)) * 60, 620, P.far);
        for (let x = 0; x < TW; x += 6) {
          if (hash(x * 5) < 0.97) continue;
          g.fillStyle = 'rgba(255,210,140,0.8)';
          g.fillRect(x, 330 - (0.5 + 0.5 * n(x / TW)) * 60 + 10 + hash(x) * 20, 2, 2);
        }
      })
    );
    layers.push(
      layer(180, 640, 0.14, 0.6, (g, dyn) => {
        // the night train standing at the platform, steam drifting, carriages lit
        const fn = () => 378;
        g.fillStyle = mix(P.mid, '#2a2a30', 0.3);
        g.fillRect(0, fn(), TW, 640 - fn());
        dyn.push({ type: 'ntTrain', x: 300, y: fn(), s: 0.9, cars: 10, vx: 0, lit: 1, span: 1100 });
        dyn.push({ type: 'ntSteam', x: 250, y: fn() - 70, s: 1.2, span: 80 });
      })
    );
    layers.push(
      layer(160, 660, 0.4, 0.8, (g, dyn) => {
        // platform lamps on cast-iron posts
        const fn = () => 412;
        g.fillStyle = P.near;
        g.fillRect(0, fn(), TW, 660 - fn());
        for (let x = 100; x < TW; x += 256) {
          g.fillRect(x - 2, fn() - 150, 4, 150);
          g.fillRect(x - 8, fn() - 156, 16, 6);
          dyn.push({ type: 'ntLamp', x, y: fn() - 146, span: 60 });
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 3, 40, 140, true, 0.3), stars: true };
  },
};

// ---------------------------------------------------------------- moving parts

/** Draw a chapter 12 moving part. Returns false when the part is not one of ours. */
export function dyn(ctx, d, x, y, t) {
  if (d.type === 'ntTrain') {
    // a locomotive and its carriages, windows lit, wheels turning, smoke trailing
    const s = d.s;
    const dir = d.vx < 0 ? -1 : 1;
    const carW = 64 * s;
    const H = 26 * s;
    const moving = d.vx !== 0;
    for (let c = 0; c < d.cars; c++) {
      const cx = x - dir * c * (carW + 3 * s) - (dir < 0 ? 0 : carW);
      ctx.fillStyle = c === 0 ? '#1a1a1e' : '#2a3a5a';
      ctx.fillRect(cx, y - H - 4 * s, carW, H);
      if (c === 0) {
        ctx.fillRect(cx + (dir > 0 ? carW - 12 * s : 4 * s), y - H - 16 * s, 8 * s, 12 * s);
        ctx.fillStyle = '#c8303a';
        ctx.fillRect(cx, y - 8 * s, carW, 3 * s);
      } else {
        ctx.fillStyle = '#c8a860';
        ctx.fillRect(cx, y - H - 4 * s, carW, 1.5 * s);
        for (let w = 0; w < 6; w++) {
          const lit = hash(c * 17 + w) < d.lit;
          ctx.fillStyle = lit ? '#ffd890' : '#141a28';
          ctx.fillRect(cx + 5 * s + w * 9.6 * s, y - H + 2 * s, 6 * s, 8 * s);
        }
      }
      ctx.fillStyle = '#0e0e10';
      for (const wx of [0.2, 0.8]) {
        ctx.beginPath();
        ctx.arc(cx + carW * wx, y - 3 * s, 3.4 * s, 0, TAU);
        ctx.fill();
      }
    }
    if (moving) {
      const head = x + (dir > 0 ? -12 * s : 4 * s) + 4 * s;
      for (let k = 0; k < 7; k++) {
        const f = fract(t * 0.8 + k / 7);
        ctx.fillStyle = `rgba(230,230,235,${0.35 * (1 - f)})`;
        ctx.beginPath();
        ctx.arc(head - dir * f * 140 * s, y - H - 18 * s - f * 30 * s, (5 + f * 16) * s, 0, TAU);
        ctx.fill();
      }
    }
    return true;
  }
  if (d.type === 'ntSteam') {
    // steam rising from an engine standing at the platform
    for (let k = 0; k < 8; k++) {
      const f = fract(t * 0.25 + k / 8);
      ctx.fillStyle = `rgba(240,240,245,${0.3 * (1 - f)})`;
      ctx.beginPath();
      ctx.arc(x + Math.sin(k * 3 + t * 0.5) * 10 * f, y - f * 120 * d.s, (8 + f * 26) * d.s, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'ntClock') {
    // the station clock, hands moving (quickly: everybody is late)
    const m = t * 0.4;
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineCap = 'round';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.sin(m / 12) * d.r * 0.5, y - Math.cos(m / 12) * d.r * 0.5);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.sin(m) * d.r * 0.8, y - Math.cos(m) * d.r * 0.8);
    ctx.stroke();
    ctx.lineCap = 'butt';
    return true;
  }
  if (d.type === 'ntWindow') {
    // a window going dark (or light) as someone goes to bed or gets up for a glass of water
    const on = fract(t * 0.03 + d.phase) < 0.6;
    if (!on) return true;
    ctx.fillStyle = 'rgba(255,214,140,0.9)';
    ctx.fillRect(x, y, 4, 5);
    return true;
  }
  if (d.type === 'ntLamp') {
    // a platform lamp, glowing, moths circling it
    const g = ctx.createRadialGradient(x, y, 0, x, y, 60);
    g.addColorStop(0, 'rgba(255,210,140,0.55)');
    g.addColorStop(1, 'rgba(255,210,140,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 60, y - 60, 120, 120);
    ctx.fillStyle = '#ffe8b0';
    ctx.fillRect(x - 4, y - 4, 8, 10);
    ctx.fillStyle = 'rgba(255,240,210,0.8)';
    for (let k = 0; k < 3; k++) {
      const a = t * (2 + k) + k * 2;
      ctx.fillRect(x + Math.cos(a) * (12 + k * 4), y + Math.sin(a * 1.3) * 10, 1.5, 1.5);
    }
    return true;
  }
  return false;
}

void alpha;
