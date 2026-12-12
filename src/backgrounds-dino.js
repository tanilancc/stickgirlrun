// Chapter 22 backgrounds: Dinosaur Valley. Misty cliffs and tree ferns, the herd on the open
// plain, the tar pits under dead trees, the wide river, the nesting bank and the volcano at sunset.
// Pterosaurs, swinging necks, tar bubbles, the river's glints, a watchful mum and the volcano's
// smoke move, drawn each frame by dyn below.

import { TW, periodic, layer, ridge, hazeOver, cloudLayer } from './backgrounds.js';
import { hash } from './rng.js';
import { mix, alpha, TAU, fract } from './util.js';

// ---------------------------------------------------------------- silhouettes

/** A tree fern: a thin curving trunk with a crown of drooping fronds. */
function treeFern(g, x, yb, h, col, rng) {
  const lean = (rng() - 0.5) * h * 0.2;
  g.strokeStyle = col;
  g.lineWidth = Math.max(3, h * 0.05);
  g.beginPath();
  g.moveTo(x, yb);
  g.quadraticCurveTo(x + lean * 0.2, yb - h * 0.5, x + lean, yb - h);
  g.stroke();
  g.fillStyle = col;
  const cx = x + lean;
  const cy = yb - h;
  for (let k = 0; k < 9; k++) {
    const a = -Math.PI + (k * Math.PI) / 8;
    const l = h * (0.35 + rng() * 0.15);
    g.beginPath();
    g.moveTo(cx, cy);
    g.quadraticCurveTo(cx + Math.cos(a) * l * 0.6, cy + Math.sin(a) * l * 0.6 - l * 0.15, cx + Math.cos(a) * l, cy + Math.sin(a) * l * 0.3 + l * 0.35);
    g.quadraticCurveTo(cx + Math.cos(a) * l * 0.5, cy + Math.sin(a) * l * 0.4, cx, cy + 3);
    g.fill();
  }
}

/** A conifer from the age of the dinosaurs: tall and ragged. */
function araucaria(g, x, yb, h, col) {
  g.fillStyle = col;
  g.fillRect(x - h * 0.02, yb - h, h * 0.04, h);
  for (let k = 0; k < 6; k++) {
    const y = yb - h * (0.45 + k * 0.1);
    const w = h * (0.22 - k * 0.025);
    g.beginPath();
    g.ellipse(x, y, w, h * 0.04, 0, 0, TAU);
    g.fill();
  }
}

/** A long-neck dinosaur seen side-on: body, tail, four legs; the neck is drawn by the caller. */
function longNeckBody(g, x, yb, s, col) {
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(x, yb - 70 * s, 70 * s, 38 * s, 0, 0, TAU);
  g.fill();
  for (const lx of [-44, -22, 26, 46]) g.fillRect(x + lx * s - 8 * s, yb - 70 * s, 16 * s, 70 * s);
  g.beginPath();
  g.moveTo(x - 60 * s, yb - 90 * s);
  g.quadraticCurveTo(x - 140 * s, yb - 70 * s, x - 190 * s, yb - 30 * s);
  g.quadraticCurveTo(x - 130 * s, yb - 50 * s, x - 60 * s, yb - 50 * s);
  g.fill();
}

/** The long neck and little head, swinging gently from the shoulder. */
function longNeck(ctx, x, yb, s, col, swing) {
  const sx = x + 50 * s;
  const sy = yb - 90 * s;
  const hx = sx + (60 + swing * 30) * s;
  const hy = sy - (150 - Math.abs(swing) * 40) * s;
  ctx.strokeStyle = col;
  ctx.lineCap = 'round';
  ctx.lineWidth = 22 * s;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.quadraticCurveTo(sx + 50 * s, sy - 60 * s, hx, hy);
  ctx.stroke();
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.ellipse(hx + 10 * s, hy, 18 * s, 10 * s, 0.2, 0, TAU);
  ctx.fill();
  ctx.lineCap = 'butt';
}

/** A volcano cone with a notched crater. */
function volcano(g, x, yb, w, h, col) {
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(x - w / 2, yb);
  g.quadraticCurveTo(x - w * 0.2, yb - h * 0.5, x - w * 0.09, yb - h);
  g.lineTo(x - w * 0.03, yb - h * 0.94);
  g.lineTo(x + w * 0.03, yb - h * 0.97);
  g.lineTo(x + w * 0.09, yb - h);
  g.quadraticCurveTo(x + w * 0.2, yb - h * 0.5, x + w / 2, yb);
  g.fill();
}

// ---------------------------------------------------------------- themes

export const THEMES = {
  fernvalley(P, rng) {
    const layers = [];
    layers.push(
      layer(40, 620, 0.04, 0.5, (g, dyn) => {
        // tall cliffs on both sides of the valley, a waterfall down one of them
        const n = periodic(rng, 3, 3, 0.6);
        ridge(g, (x) => 300 - n(x / TW) * 140, 620, P.far);
        for (let x = 500; x < TW; x += 1024) {
          g.fillStyle = alpha('#ffffff', 0.55);
          g.fillRect(x, 300 - n(x / TW) * 140, 14, 400);
          dyn.push({ type: 'dvFall', x: x + 7, y: 400, s: 1, span: 40 });
        }
        hazeOver(g, P.haze, 100, 620, 0.45, 0.55, 0);
        dyn.push({ type: 'dvPtero', x: 300, y: 160, s: 0.8, vx: 30, seed: 1, span: 80 });
        dyn.push({ type: 'dvPtero', x: 1300, y: 210, s: 0.5, vx: 22, seed: 2, span: 60 });
      })
    );
    layers.push(
      layer(120, 640, 0.14, 0.6, (g) => {
        const n = periodic(rng, 3, 2, 0.5);
        const fn = (x) => 400 - n(x / TW) * 30;
        ridge(g, fn, 640, P.mid);
        for (let x = 40; x < TW; x += 90 + rng() * 80) treeFern(g, x, fn(x) + 4, 120 + rng() * 90, P.mid, rng);
        hazeOver(g, P.haze, 200, 640, 0.25, 0.3, 0);
      })
    );
    layers.push(
      layer(220, 660, 0.4, 0.8, (g) => {
        const n = periodic(rng, 4, 2, 0.5);
        const fn = (x) => 418 - n(x / TW) * 14;
        ridge(g, fn, 660, P.near);
        for (let x = 80; x < TW; x += 240 + rng() * 160) treeFern(g, x, fn(x) + 4, 150 + rng() * 60, P.near, rng);
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 5, 60, 160, true, 0.6) };
  },
  herdplain(P, rng) {
    const layers = [];
    layers.push(
      layer(60, 620, 0.04, 0.5, (g) => {
        const n = periodic(rng, 2, 3, 0.5);
        ridge(g, (x) => 330 - n(x / TW) * 70, 620, P.far);
        hazeOver(g, P.haze, 100, 620, 0.35, 0.4, 0);
      })
    );
    layers.push(
      layer(60, 640, 0.14, 0.6, (g, dyn) => {
        // the herd grazing among the conifers, their necks swinging
        const fn = () => 402;
        g.fillStyle = P.mid;
        g.fillRect(0, fn(), TW, 640 - fn());
        for (let x = 80; x < TW; x += 200 + rng() * 140) araucaria(g, x, fn() + 2, 140 + rng() * 80, mix(P.mid, '#000000', 0.15));
        const col = mix(P.mid, '#3a4a3a', 0.45);
        for (let k = 0; k < 4; k++) {
          const x = 260 + k * 512 + rng() * 80;
          const s = 0.7 + rng() * 0.4;
          longNeckBody(g, x, fn() + 2, s, col);
          dyn.push({ type: 'dvNeck', x, y: fn() + 2, s, col, seed: k, span: 200 * s });
        }
        dyn.push({ type: 'dvPtero', x: 700, y: 140, s: 0.7, vx: 26, seed: 3, span: 80 });
      })
    );
    layers.push(
      layer(260, 660, 0.4, 0.8, (g) => {
        const n = periodic(rng, 4, 2, 0.5);
        const fn = (x) => 420 - n(x / TW) * 10;
        ridge(g, fn, 660, P.near);
        g.strokeStyle = mix(P.near, '#8ab850', 0.3);
        g.lineWidth = 2;
        g.beginPath();
        for (let x = 0; x < TW; x += 7) {
          g.moveTo(x, fn(x) + 2);
          g.lineTo(x + (hash(x) - 0.5) * 6, fn(x) - 6 - hash(x * 3) * 10);
        }
        g.stroke();
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 7, 50, 200, false, 0.9) };
  },
  tarpits(P, rng) {
    const layers = [];
    layers.push(
      layer(60, 620, 0.04, 0.5, (g) => {
        const n = periodic(rng, 2, 3, 0.5);
        ridge(g, (x) => 350 - n(x / TW) * 60, 620, P.far);
        hazeOver(g, P.haze, 100, 620, 0.4, 0.4, 0);
      })
    );
    layers.push(
      layer(120, 640, 0.14, 0.6, (g, dyn) => {
        // flat mud with black pools, bare dead trees, a skeleton half sunk
        const fn = () => 404;
        g.fillStyle = P.mid;
        g.fillRect(0, fn(), TW, 640 - fn());
        for (let x = 120; x < TW; x += 380) {
          g.fillStyle = '#14120e';
          g.beginPath();
          g.ellipse(x + 100, fn() + 10, 90, 10, 0, 0, TAU);
          g.fill();
          dyn.push({ type: 'dvTar', x: x + 100, y: fn() + 8, s: 1, seed: x, span: 90 });
          // a dead tree
          g.strokeStyle = mix(P.mid, '#000000', 0.3);
          g.lineWidth = 5;
          g.beginPath();
          g.moveTo(x, fn());
          g.lineTo(x + 6, fn() - 110);
          g.moveTo(x + 4, fn() - 60);
          g.lineTo(x - 26, fn() - 96);
          g.moveTo(x + 5, fn() - 84);
          g.lineTo(x + 34, fn() - 118);
          g.stroke();
        }
        for (let x = 700; x < TW; x += 1024) {
          // ribs of something very big
          g.strokeStyle = mix(P.mid, '#f0e8d0', 0.5);
          g.lineWidth = 5;
          for (let k = 0; k < 6; k++) {
            g.beginPath();
            g.arc(x + k * 18, fn() + 4, 30 - k * 2, Math.PI, Math.PI * 1.6);
            g.stroke();
          }
        }
      })
    );
    layers.push(
      layer(260, 660, 0.4, 0.8, (g) => {
        const n = periodic(rng, 4, 2, 0.5);
        const fn = (x) => 420 - n(x / TW) * 10;
        ridge(g, fn, 660, P.near);
        g.fillStyle = mix(P.near, '#8a8a4a', 0.4);
        for (let x = 30; x < TW; x += 60 + rng() * 60) {
          for (let k = 0; k < 4; k++) g.fillRect(x + k * 3, fn(x) - 14 - rng() * 10, 1.6, 20);
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 5, 60, 200, true, 0.7) };
  },
  rivercrossing(P, rng) {
    const layers = [];
    layers.push(
      layer(60, 620, 0.04, 0.5, (g) => {
        const n = periodic(rng, 2, 3, 0.5);
        ridge(g, (x) => 320 - n(x / TW) * 70, 620, P.far);
        hazeOver(g, P.haze, 100, 620, 0.35, 0.4, 0);
      })
    );
    layers.push(
      layer(120, 640, 0.14, 0.6, (g, dyn) => {
        // the far bank of trees, then the wide brown river with glints and turtles on rocks
        const n = periodic(rng, 3, 2, 0.5);
        const bank = (x) => 370 - n(x / TW) * 20;
        ridge(g, bank, 640, P.mid);
        for (let x = 30; x < TW; x += 60 + rng() * 80) treeFern(g, x, bank(x) + 4, 70 + rng() * 60, P.mid, rng);
        const water = g.createLinearGradient(0, 380, 0, 640);
        water.addColorStop(0, mix(P.water, '#c8b088', 0.4));
        water.addColorStop(1, mix(P.water, '#000000', 0.3));
        g.fillStyle = water;
        g.fillRect(0, 380, TW, 260);
        for (let x = 200; x < TW; x += 460) {
          g.fillStyle = mix(P.mid, '#6a6458', 0.5);
          g.beginPath();
          g.ellipse(x, 398, 40, 12, 0, Math.PI, 0);
          g.fill();
          g.fillStyle = mix(P.mid, '#4a6a3a', 0.6);
          g.beginPath();
          g.ellipse(x - 4, 386, 16, 8, 0, Math.PI, 0);
          g.fill();
          g.fillRect(x + 10, 382, 8, 4);
        }
        dyn.push({ type: 'dvGlints', x: 0, y: 390, s: 1, span: TW });
        dyn.push({ type: 'dvPtero', x: 900, y: 170, s: 0.9, vx: 34, seed: 4, span: 90 });
      })
    );
    layers.push(
      layer(280, 660, 0.4, 0.8, (g) => {
        const n = periodic(rng, 4, 2, 0.5);
        const fn = (x) => 422 - n(x / TW) * 8;
        ridge(g, fn, 660, P.near);
        g.strokeStyle = mix(P.near, '#8a9a4a', 0.3);
        g.lineWidth = 2;
        g.beginPath();
        for (let x = 20; x < TW; x += 50 + hash(x) * 40) {
          for (let k = 0; k < 5; k++) {
            g.moveTo(x + k * 3, fn(x) + 2);
            g.lineTo(x + k * 3 + (k - 2) * 2, fn(x) - 26 - hash(x + k) * 18);
          }
        }
        g.stroke();
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 60, 200, false, 0.8) };
  },
  eggnest(P, rng) {
    const layers = [];
    layers.push(
      layer(60, 620, 0.04, 0.5, (g) => {
        const n = periodic(rng, 2, 3, 0.5);
        ridge(g, (x) => 340 - n(x / TW) * 60, 620, P.far);
        hazeOver(g, P.haze, 100, 620, 0.4, 0.45, 0);
      })
    );
    layers.push(
      layer(140, 640, 0.14, 0.6, (g, dyn) => {
        // the sandy bank with nests along it, and a mum keeping watch over them
        const n = periodic(rng, 3, 2, 0.5);
        const fn = (x) => 400 - n(x / TW) * 18;
        ridge(g, fn, 640, P.mid);
        for (let x = 150; x < TW; x += 300 + rng() * 100) {
          g.fillStyle = mix(P.mid, '#3a2a1a', 0.3);
          g.beginPath();
          g.ellipse(x, fn(x) + 2, 40, 12, 0, Math.PI, 0);
          g.fill();
          g.fillStyle = mix(P.mid, '#f0e8d8', 0.55);
          for (let k = 0; k < 3; k++) {
            g.beginPath();
            g.ellipse(x - 14 + k * 14, fn(x) - 8, 6, 8, 0, 0, TAU);
            g.fill();
          }
        }
        for (let x = 600; x < TW; x += 1024) {
          const col = mix(P.mid, '#3a2a30', 0.45);
          longNeckBody(g, x, fn(x) + 4, 1, col);
          dyn.push({ type: 'dvNeck', x, y: fn(x) + 4, s: 1, col, seed: 9, span: 220 });
        }
      })
    );
    layers.push(
      layer(260, 660, 0.4, 0.8, (g) => {
        const n = periodic(rng, 4, 2, 0.5);
        ridge(g, (x) => 420 - n(x / TW) * 12, 660, P.near);
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 7, 60, 220, true, 0.9) };
  },
  volcanosunset(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.03, 0.5, (g, dyn) => {
        // the great volcano, glowing at the top, its smoke drifting across the sunset
        const n = periodic(rng, 2, 3, 0.5);
        for (let x = 900; x < TW + 900; x += 2048) {
          volcano(g, x, 420, 900, 330, P.far);
          g.fillStyle = alpha('#ff6a2a', 0.7);
          g.beginPath();
          g.moveTo(x - 30, 96);
          g.lineTo(x - 50, 160);
          g.lineTo(x - 40, 160);
          g.lineTo(x - 20, 100);
          g.fill();
          dyn.push({ type: 'dvSmoke', x, y: 90, s: 1, span: 300 });
        }
        ridge(g, (x) => 380 - n(x / TW) * 30, 620, mix(P.far, P.mid, 0.5));
      })
    );
    layers.push(
      layer(160, 640, 0.14, 0.6, (g) => {
        // the herd's hill, their shapes black against the sky
        const n = periodic(rng, 3, 2, 0.5);
        const fn = (x) => 404 - n(x / TW) * 26;
        ridge(g, fn, 640, P.mid);
        for (let x = 400; x < TW; x += 700) {
          longNeckBody(g, x, fn(x) + 4, 0.7, P.mid);
          longNeck(g, x, fn(x) + 4, 0.7, P.mid, 0.3);
        }
      })
    );
    layers.push(
      layer(260, 660, 0.4, 0.8, (g) => {
        const n = periodic(rng, 4, 2, 0.5);
        const fn = (x) => 420 - n(x / TW) * 12;
        ridge(g, fn, 660, P.near);
        // cracks of lava in the black rock
        g.strokeStyle = alpha('#ff7a3a', 0.6);
        g.lineWidth = 1.6;
        g.beginPath();
        for (let x = 60; x < TW; x += 170 + hash(x) * 80) {
          g.moveTo(x, fn(x) + 10);
          g.lineTo(x + 14, fn(x) + 22);
          g.lineTo(x + 8, fn(x) + 40);
        }
        g.stroke();
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 7, 60, 240, true, 0.9) };
  },
};

// ---------------------------------------------------------------- moving parts

export function dyn(ctx, d, x, y, t) {
  const s = d.s;
  if (d.type === 'dvPtero') {
    // a pterosaur gliding, flapping now and then
    const flap = Math.sin(t * 3 + d.seed) * (fract(t * 0.2 + d.seed * 0.3) < 0.3 ? 1 : 0.15);
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 0.6 + d.seed) * 10);
    ctx.scale(s, s);
    ctx.fillStyle = '#5a4a5a';
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.quadraticCurveTo(-30, -20 - flap * 20, -60, -6 - flap * 26);
    ctx.quadraticCurveTo(-30, -2, -6, 4);
    ctx.moveTo(6, 0);
    ctx.quadraticCurveTo(30, -20 - flap * 20, 60, -6 - flap * 26);
    ctx.quadraticCurveTo(30, -2, 6, 4);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 2, 12, 5, 0, 0, TAU);
    ctx.fill();
    // the head with its crest, pointing the way it flies
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(30, 3);
    ctx.lineTo(12, 5);
    ctx.moveTo(10, 0);
    ctx.lineTo(0, -10);
    ctx.lineTo(8, 2);
    ctx.fill();
    ctx.restore();
    return true;
  }
  if (d.type === 'dvNeck') {
    longNeck(ctx, x, y, s, d.col, Math.sin(t * 0.4 + d.seed * 1.7));
    return true;
  }
  if (d.type === 'dvFall') {
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    for (let k = 0; k < 6; k++) {
      const f = fract(t * 0.8 + k / 6);
      ctx.fillRect(x - 6 + hash(k) * 8, y - 100 + f * 200, 2, 14);
    }
    return true;
  }
  if (d.type === 'dvTar') {
    // tar bubbles swelling and popping
    for (let k = 0; k < 3; k++) {
      const f = fract(t * 0.4 + k / 3 + hash(d.seed) * 2);
      if (f > 0.85) continue;
      ctx.strokeStyle = 'rgba(120,110,100,0.6)';
      ctx.fillStyle = '#1e1a14';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x - 50 + k * 45, y, 3 + f * 8, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
    }
    return true;
  }
  if (d.type === 'dvGlints') {
    ctx.fillStyle = 'rgba(255,250,230,0.5)';
    for (let k = 0; k < 40; k++) {
      const gx = x + ((k * 53 + t * 20) % TW);
      const gy = y + 10 + hash(k) * 200;
      const a = 0.5 + 0.5 * Math.sin(t * 2 + k);
      ctx.fillRect(gx, gy, 10 + 10 * a, 1.4);
    }
    return true;
  }
  if (d.type === 'dvSmoke') {
    for (let k = 0; k < 7; k++) {
      const f = fract(t * 0.04 + k / 7);
      ctx.fillStyle = `rgba(70,50,60,${0.35 * (1 - f)})`;
      ctx.beginPath();
      ctx.arc(x + f * 260, y - f * 120, 20 + f * 70, 0, TAU);
      ctx.fill();
    }
    const g = ctx.createRadialGradient(x, y + 10, 0, x, y + 10, 80);
    g.addColorStop(0, `rgba(255,120,50,${0.45 + 0.1 * Math.sin(t * 1.5)})`);
    g.addColorStop(1, 'rgba(255,120,50,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 80, y - 70, 160, 160);
    return true;
  }
  return false;
}
