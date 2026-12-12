// Chapter 23 backgrounds: Candy Land. Iced mountains and a wood of lollipops, the chocolate river
// with its waterfall, gingerbread houses with puffing chimneys, cotton candy clouds under a candy
// rainbow, a cave of glowing jelly and the cake castle with a candle on every tower. Spinning
// lollipops, falling chocolate, chimney puffs, glowing jellies and candle flames move, drawn each
// frame by dyn below.

import { TW, periodic, layer, ridge, hazeOver, cloudLayer } from './backgrounds.js';
import { hash } from './rng.js';
import { mix, alpha, TAU, fract } from './util.js';

const SWEETS = ['#ff6aa8', '#6ad0ff', '#ffd040', '#8ae08a', '#c88aff', '#ff8a4a'];

// ---------------------------------------------------------------- silhouettes

/** Candy mountains: pointed peaks with white icing dripping down from the tops. */
function icedPeaks(g, fn, yBot, col, icing) {
  ridge(g, fn, yBot, col);
  g.fillStyle = icing;
  g.beginPath();
  for (let x = 0; x <= TW; x += 8) (x ? g.lineTo : g.moveTo).call(g, x, fn(x));
  for (let x = TW; x >= 0; x -= 8) g.lineTo(x, fn(x) + 10 + 14 * Math.abs(Math.sin(x * 0.05)) + 10 * hash(x));
  g.closePath();
  g.fill();
}

/** A swirl lollipop: a stick and a round disc of coloured rings. */
function lollipop(g, x, yb, h, r, cols, a = 1) {
  g.fillStyle = alpha('#ffffff', a);
  g.fillRect(x - 2.5, yb - h, 5, h);
  swirl(g, x, yb - h, r, cols, 0, a);
}

/** The coloured spiral of a lollipop, turned by `rot`. */
function swirl(g, x, y, r, cols, rot, a = 1) {
  g.fillStyle = alpha('#ffffff', a);
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  g.strokeStyle = alpha(cols[0], a);
  g.lineWidth = r * 0.22;
  g.beginPath();
  for (let k = 0; k <= 60; k++) {
    const t = k / 60;
    const ang = rot + t * TAU * 2.2;
    const rr = r * 0.9 * t;
    const px = x + Math.cos(ang) * rr;
    const py = y + Math.sin(ang) * rr;
    if (k === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  g.stroke();
}

/** A gingerbread house: walls, an iced roof, windows and a door. */
function gingerHouse(g, x, yb, w, h, P, lit) {
  g.fillStyle = mix(P.mid, '#c87a3a', 0.5);
  g.fillRect(x, yb - h, w, h);
  g.fillStyle = mix(P.mid, '#8a4a20', 0.5);
  g.beginPath();
  g.moveTo(x - 10, yb - h);
  g.lineTo(x + w / 2, yb - h - w * 0.5);
  g.lineTo(x + w + 10, yb - h);
  g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.moveTo(x - 10, yb - h);
  g.lineTo(x + w / 2, yb - h - w * 0.5);
  g.lineTo(x + w + 10, yb - h);
  for (let k = 0; k <= 6; k++) {
    const px = x + w + 10 - (k * (w + 20)) / 6;
    g.lineTo(px, yb - h + (k % 2 ? 8 : 3));
  }
  g.closePath();
  g.fill();
  g.fillStyle = lit;
  g.fillRect(x + w * 0.15, yb - h * 0.7, w * 0.2, h * 0.25);
  g.fillRect(x + w * 0.65, yb - h * 0.7, w * 0.2, h * 0.25);
  g.fillStyle = mix(P.mid, '#5a2a10', 0.5);
  g.fillRect(x + w * 0.4, yb - h * 0.45, w * 0.2, h * 0.45);
  g.fillStyle = SWEETS[Math.floor(hash(x) * SWEETS.length)];
  for (let k = 0; k < 4; k++) {
    g.beginPath();
    g.arc(x + (k + 0.5) * (w / 4), yb - h + 3, 4, 0, TAU);
    g.fill();
  }
}

// ---------------------------------------------------------------- themes

export const THEMES = {
  lollipopwood(P, rng) {
    const layers = [];
    layers.push(
      layer(60, 620, 0.04, 0.5, (g) => {
        const n = periodic(rng, 3, 3, 0.5);
        icedPeaks(g, (x) => 330 - n(x / TW) * 130, 620, P.far, '#ffffff');
        hazeOver(g, P.haze, 100, 620, 0.35, 0.4, 0);
      })
    );
    layers.push(
      layer(100, 640, 0.14, 0.6, (g, dyn) => {
        // a wood of lollipops on a rolling pink hill
        const n = periodic(rng, 3, 2, 0.5);
        const fn = (x) => 400 - n(x / TW) * 30;
        ridge(g, fn, 640, P.mid);
        for (let x = 40; x < TW; x += 80 + rng() * 70) {
          const h = 80 + rng() * 90;
          const r = 22 + rng() * 18;
          const cols = [SWEETS[Math.floor(rng() * SWEETS.length)]];
          if (rng() < 0.25) {
            g.fillStyle = '#ffffff';
            g.fillRect(x - 2.5, fn(x) - h, 5, h + 4);
            dyn.push({ type: 'clSpin', x, y: fn(x) - h, s: 1, r, col: cols[0], span: r + 4 });
          } else lollipop(g, x, fn(x) + 4, h, r, cols, 0.85);
        }
        hazeOver(g, P.haze, 200, 640, 0.15, 0.2, 0);
      })
    );
    layers.push(
      layer(260, 660, 0.4, 0.8, (g) => {
        // candy canes and gumdrop bushes close by
        const n = periodic(rng, 4, 2, 0.5);
        const fn = (x) => 420 - n(x / TW) * 12;
        ridge(g, fn, 660, P.near);
        for (let x = 60; x < TW; x += 180 + rng() * 140) {
          const h = 60 + rng() * 40;
          g.strokeStyle = '#ffffff';
          g.lineWidth = 9;
          g.beginPath();
          g.moveTo(x, fn(x) + 4);
          g.lineTo(x, fn(x) - h);
          g.arc(x + 14, fn(x) - h, 14, Math.PI, 0);
          g.stroke();
          g.strokeStyle = '#e83a4a';
          g.lineWidth = 9;
          g.setLineDash([7, 9]);
          g.stroke();
          g.setLineDash([]);
          g.fillStyle = SWEETS[Math.floor(rng() * SWEETS.length)];
          g.beginPath();
          g.arc(x + 60, fn(x) + 4, 18 + rng() * 10, Math.PI, 0);
          g.fill();
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 7, 50, 200, false, 0.9) };
  },
  chocolateriver(P, rng) {
    const layers = [];
    layers.push(
      layer(60, 620, 0.04, 0.5, (g, dyn) => {
        const n = periodic(rng, 3, 3, 0.5);
        const fn = (x) => 320 - n(x / TW) * 110;
        icedPeaks(g, fn, 620, P.far, '#fff4e8');
        for (let x = 700; x < TW; x += 1024) {
          g.fillStyle = '#6a3a1e';
          g.fillRect(x, fn(x) + 30, 30, 400);
          dyn.push({ type: 'clChoc', x: x + 15, y: fn(x) + 30, s: 1, span: 40 });
        }
        hazeOver(g, P.haze, 100, 620, 0.3, 0.35, 0);
      })
    );
    layers.push(
      layer(120, 640, 0.14, 0.6, (g, dyn) => {
        // the far bank, the river of chocolate and a wafer bridge across it
        const n = periodic(rng, 3, 2, 0.5);
        const bank = (x) => 372 - n(x / TW) * 20;
        ridge(g, bank, 640, P.mid);
        for (let x = 40; x < TW; x += 110 + rng() * 80) lollipop(g, x, bank(x) + 4, 50 + rng() * 40, 14 + rng() * 8, [SWEETS[Math.floor(rng() * 6)]], 0.8);
        const water = g.createLinearGradient(0, 384, 0, 640);
        water.addColorStop(0, '#8a5430');
        water.addColorStop(1, '#3a1e0e');
        g.fillStyle = water;
        g.fillRect(0, 384, TW, 256);
        for (let x = 300; x < TW; x += 1024) {
          g.fillStyle = '#e8c088';
          g.fillRect(x, 360, 220, 14);
          g.strokeStyle = '#c8985a';
          g.lineWidth = 1.4;
          for (let k = 0; k < 22; k++) {
            g.beginPath();
            g.moveTo(x + k * 10, 360);
            g.lineTo(x + k * 10 + 10, 374);
            g.stroke();
          }
          g.fillStyle = '#c8985a';
          g.fillRect(x + 10, 374, 12, 30);
          g.fillRect(x + 198, 374, 12, 30);
        }
        dyn.push({ type: 'clRipple', x: 0, y: 392, s: 1, span: TW });
      })
    );
    layers.push(
      layer(280, 660, 0.4, 0.8, (g) => {
        const n = periodic(rng, 4, 2, 0.5);
        const fn = (x) => 422 - n(x / TW) * 10;
        ridge(g, fn, 660, P.near);
        for (let x = 30; x < TW; x += 120 + rng() * 80) {
          g.fillStyle = mix(P.near, '#000000', 0.2);
          g.fillRect(x, fn(x) - 24, 34, 28);
          g.fillStyle = alpha('#ffffff', 0.15);
          g.fillRect(x + 4, fn(x) - 20, 12, 10);
          g.fillRect(x + 18, fn(x) - 20, 12, 10);
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 50, 200, false, 0.9) };
  },
  gingerbread(P, rng) {
    const layers = [];
    layers.push(
      layer(60, 620, 0.04, 0.5, (g) => {
        const n = periodic(rng, 3, 3, 0.5);
        icedPeaks(g, (x) => 330 - n(x / TW) * 100, 620, P.far, '#ffffff');
        hazeOver(g, P.haze, 100, 620, 0.35, 0.4, 0);
      })
    );
    layers.push(
      layer(100, 640, 0.14, 0.6, (g, dyn) => {
        // the village street: gingerbread houses with gumdrop chimneys
        const fn = () => 402;
        g.fillStyle = P.mid;
        g.fillRect(0, fn(), TW, 640 - fn());
        let x = 30;
        while (x < TW - 140) {
          const w = 90 + rng() * 50;
          const h = 70 + rng() * 40;
          gingerHouse(g, x, fn() + 2, w, h, P, '#ffe8a0');
          const cx = x + w * 0.72;
          const cy = fn() + 2 - h - w * 0.32;
          g.fillStyle = SWEETS[Math.floor(rng() * 6)];
          g.fillRect(cx - 7, cy - 14, 14, 20);
          g.beginPath();
          g.arc(cx, cy - 14, 8, Math.PI, 0);
          g.fill();
          dyn.push({ type: 'clPuff', x: cx, y: cy - 22, s: 1, seed: x, span: 60 });
          x += w + 40 + rng() * 60;
        }
      })
    );
    layers.push(
      layer(280, 660, 0.4, 0.8, (g) => {
        // a peppermint fence along the street
        const n = periodic(rng, 4, 2, 0.5);
        const fn = (x) => 422 - n(x / TW) * 8;
        ridge(g, fn, 660, P.near);
        for (let x = 0; x < TW; x += 26) {
          g.fillStyle = '#ffffff';
          g.fillRect(x, fn(x) - 34, 10, 36);
          g.fillStyle = '#e83a4a';
          for (let k = 0; k < 3; k++) g.fillRect(x, fn(x) - 30 + k * 11, 10, 4);
          g.fillStyle = '#ffffff';
          g.beginPath();
          g.arc(x + 5, fn(x) - 34, 5, Math.PI, 0);
          g.fill();
        }
        g.fillStyle = '#ffffff';
        g.fillRect(0, fn(0) - 24, TW, 4);
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 50, 200, false, 0.9) };
  },
  cottoncandy(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.03, 0.5, (g) => {
        // a rainbow of hard candy, and great far banks of floss
        for (let x = 1000; x < TW + 1000; x += 2048) {
          const cols = ['#ff6a6a', '#ffa84a', '#ffe060', '#8ae08a', '#6ac0ff', '#a88aff'];
          for (let k = 0; k < 6; k++) {
            g.strokeStyle = alpha(cols[k], 0.75);
            g.lineWidth = 16;
            g.beginPath();
            g.arc(x, 440, 380 - k * 16, Math.PI, 0);
            g.stroke();
          }
        }
        for (let x = 0; x < TW; x += 40) {
          g.fillStyle = hash(x) < 0.5 ? '#ffe0f0' : '#e0e8ff';
          g.beginPath();
          g.arc(x, 380 + hash(x * 3) * 30, 50 + hash(x * 5) * 40, 0, TAU);
          g.fill();
        }
        g.fillStyle = '#ffe4f2';
        g.fillRect(0, 420, TW, 200);
      })
    );
    layers.push(
      layer(160, 640, 0.14, 0.6, (g) => {
        for (let x = 0; x < TW; x += 50) {
          g.fillStyle = hash(x + 1) < 0.5 ? P.mid : '#d0e0ff';
          g.beginPath();
          g.arc(x, 400 + hash(x * 7) * 20, 40 + hash(x * 9) * 30, 0, TAU);
          g.fill();
        }
        g.fillStyle = P.mid;
        g.fillRect(0, 420, TW, 220);
      })
    );
    layers.push(
      layer(300, 660, 0.4, 0.8, (g) => {
        for (let x = 0; x < TW; x += 60) {
          g.fillStyle = hash(x + 2) < 0.5 ? P.near : '#ffd0e8';
          g.beginPath();
          g.arc(x, 432 + hash(x * 11) * 10, 34 + hash(x * 13) * 20, Math.PI, 0);
          g.fill();
        }
        g.fillStyle = P.near;
        g.fillRect(0, 432, TW, 230);
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 8, 40, 220, false, 1) };
  },
  gummycave(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.04, 0.5, (g, dyn) => {
        // the far wall of the cave, studded with glowing jellies
        g.fillStyle = P.far;
        g.fillRect(0, 0, TW, 620);
        for (let k = 0; k < 40; k++) {
          const x = rng() * TW;
          const y = 80 + rng() * 300;
          const col = SWEETS[Math.floor(rng() * 6)];
          dyn.push({ type: 'clJelly', x, y, s: 0.5 + rng() * 0.7, col, seed: k, span: 40 });
        }
      })
    );
    layers.push(
      layer(0, 640, 0.14, 0.6, (g) => {
        // stalactites of jelly hanging from the roof, and a floor of mounds
        for (let x = 0; x < TW; x += 40 + rng() * 40) {
          const col = alpha(SWEETS[Math.floor(rng() * 6)], 0.55);
          const h = 60 + rng() * 140;
          g.fillStyle = col;
          g.beginPath();
          g.moveTo(x - 16, 0);
          g.quadraticCurveTo(x - 6, h * 0.6, x, h);
          g.quadraticCurveTo(x + 6, h * 0.6, x + 16, 0);
          g.fill();
        }
        const n = periodic(rng, 3, 2, 0.5);
        ridge(g, (x) => 400 - n(x / TW) * 40, 640, P.mid);
        for (let x = 30; x < TW; x += 70 + rng() * 60) {
          g.fillStyle = alpha(SWEETS[Math.floor(rng() * 6)], 0.5);
          g.beginPath();
          g.arc(x, 404 - n(x / TW) * 40, 14 + rng() * 14, Math.PI, 0);
          g.fill();
        }
      })
    );
    layers.push(
      layer(0, 660, 0.4, 0.8, (g) => {
        g.fillStyle = P.near;
        for (let x = 0; x < TW; x += 90 + rng() * 80) {
          const h = 40 + rng() * 60;
          g.beginPath();
          g.moveTo(x - 24, 0);
          g.quadraticCurveTo(x - 8, h * 0.6, x, h);
          g.quadraticCurveTo(x + 8, h * 0.6, x + 24, 0);
          g.fill();
        }
        g.fillRect(0, 0, TW, 12);
        const n = periodic(rng, 4, 2, 0.5);
        ridge(g, (x) => 422 - n(x / TW) * 10, 660, P.near);
      })
    );
    return { layers };
  },
  cakecastle(P, rng) {
    const layers = [];
    layers.push(
      layer(60, 620, 0.04, 0.5, (g) => {
        const n = periodic(rng, 3, 3, 0.5);
        icedPeaks(g, (x) => 340 - n(x / TW) * 90, 620, P.far, mix(P.far, '#ffffff', 0.4));
      })
    );
    layers.push(
      layer(40, 640, 0.14, 0.6, (g, dyn) => {
        // the cake castle on its hill: tiers of sponge and icing, towers with a candle each
        const n = periodic(rng, 3, 2, 0.5);
        const fn = (x) => 404 - n(x / TW) * 20;
        ridge(g, fn, 640, P.mid);
        for (let cx = 900; cx < TW + 900; cx += 2048) {
          const yb = fn(cx % TW) + 4;
          const tiers = [[340, 90], [250, 80], [160, 70]];
          let y = yb;
          for (const [w, h] of tiers) {
            g.fillStyle = mix(P.mid, '#f0d8c0', 0.5);
            g.fillRect(cx - w / 2, y - h, w, h);
            g.fillStyle = mix(P.mid, '#ffffff', 0.6);
            g.fillRect(cx - w / 2 - 4, y - h - 4, w + 8, 12);
            for (let k = 0; k < w / 20; k++) {
              g.beginPath();
              g.arc(cx - w / 2 + 10 + k * 20, y - h + 8, 6, 0, Math.PI);
              g.fill();
            }
            g.fillStyle = '#ffe8a0';
            for (let k = 0; k < w / 50; k++) g.fillRect(cx - w / 2 + 20 + k * 50, y - h * 0.6, 12, 18);
            y -= h;
          }
          for (const tx of [-200, -120, 120, 200]) {
            const th = 140 + (Math.abs(tx) < 150 ? 120 : 0);
            g.fillStyle = mix(P.mid, '#f0c8d8', 0.45);
            g.fillRect(cx + tx - 18, yb - th, 36, th);
            g.fillStyle = mix(P.mid, '#ffffff', 0.6);
            g.fillRect(cx + tx - 22, yb - th - 6, 44, 10);
            g.fillStyle = SWEETS[(tx + 400) % 6 | 0];
            g.fillRect(cx + tx - 3, yb - th - 26, 6, 20);
            dyn.push({ type: 'clCandle', x: cx + tx, y: yb - th - 28, s: 1, seed: tx, span: 40 });
          }
          g.fillStyle = mix(P.mid, '#ff6a8a', 0.5);
          g.beginPath();
          g.arc(cx, y - 12, 14, 0, TAU);
          g.fill();
        }
      })
    );
    layers.push(
      layer(280, 660, 0.4, 0.8, (g) => {
        // hedges of piped icing
        const n = periodic(rng, 4, 2, 0.5);
        const fn = (x) => 422 - n(x / TW) * 10;
        ridge(g, fn, 660, P.near);
        g.fillStyle = mix(P.near, '#ffffff', 0.12);
        for (let x = 0; x < TW; x += 22) {
          g.beginPath();
          g.arc(x, fn(x) - 2, 11, Math.PI, 0);
          g.fill();
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 3, 40, 160, true, 0.3), stars: true };
  },
};

// ---------------------------------------------------------------- moving parts

export function dyn(ctx, d, x, y, t) {
  if (d.type === 'clSpin') {
    swirl(ctx, x, y, d.r, [d.col], t * 0.8);
    return true;
  }
  if (d.type === 'clChoc') {
    ctx.fillStyle = 'rgba(160,100,60,0.7)';
    for (let k = 0; k < 6; k++) {
      const f = fract(t * 0.7 + k / 6);
      ctx.fillRect(x - 12 + hash(k) * 20, y + f * 300, 3, 22);
    }
    return true;
  }
  if (d.type === 'clRipple') {
    ctx.fillStyle = 'rgba(200,150,100,0.5)';
    for (let k = 0; k < 30; k++) {
      const gx = x + ((k * 71 + t * 12) % TW);
      const gy = y + 8 + hash(k) * 220;
      ctx.beginPath();
      ctx.ellipse(gx, gy, 14 + 6 * Math.sin(t + k), 2, 0, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'clPuff') {
    for (let k = 0; k < 4; k++) {
      const f = fract(t * 0.25 + k / 4 + hash(d.seed));
      ctx.fillStyle = `rgba(255,240,250,${0.6 * (1 - f)})`;
      ctx.beginPath();
      ctx.arc(x + f * 20 + Math.sin(t + k) * 3, y - f * 50, 5 + f * 10, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'clJelly') {
    // a jelly crystal glowing from inside, softly pulsing
    const a = 0.5 + 0.3 * Math.sin(t * 1.2 + d.seed);
    const r = 14 * d.s;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
    g.addColorStop(0, alpha(d.col, 0.35 * a));
    g.addColorStop(1, alpha(d.col, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
    ctx.fillStyle = alpha(d.col, 0.6 + 0.3 * a);
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r * 0.6, y);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r * 0.6, y);
    ctx.fill();
    return true;
  }
  if (d.type === 'clCandle') {
    const f = 0.85 + 0.15 * Math.sin(t * 9 + d.seed);
    const g = ctx.createRadialGradient(x, y, 0, x, y, 30);
    g.addColorStop(0, 'rgba(255,210,120,0.5)');
    g.addColorStop(1, 'rgba(255,210,120,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 30, y - 30, 60, 60);
    ctx.fillStyle = '#ffd060';
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 4);
    ctx.quadraticCurveTo(x, y - 12 * f, x + 4, y + 4);
    ctx.fill();
    return true;
  }
  return false;
}
