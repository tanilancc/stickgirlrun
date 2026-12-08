// Chapter 14 backgrounds: the bottom of the world. Pack ice with the ship stuck behind it, a penguin
// colony under the mountains, a research station under the aurora, blue caves inside the glacier, a
// bay full of whales, and the midnight sun rolling along the horizon over base camp. Icebergs,
// penguins, the weather balloon, dripping ice, whales and flags move, drawn each frame by dyn below.

import { TW, periodic, layer, each, ridge, litColumns, hazeOver, cloudLayer } from './backgrounds.js';
import { hash, mulberry32 } from './rng.js';
import { mix, alpha, TAU, fract } from './util.js';

// ---------------------------------------------------------------- silhouettes

/** A flat-topped tabular iceberg, sheer sides, lit on one face. */
function berg(g, x, yb, w, h, lit, shade) {
  g.fillStyle = shade;
  g.beginPath();
  g.moveTo(x, yb);
  g.lineTo(x + w * 0.04, yb - h);
  g.lineTo(x + w * 0.96, yb - h * 0.94);
  g.lineTo(x + w, yb);
  g.fill();
  g.fillStyle = lit;
  g.beginPath();
  g.moveTo(x + w * 0.04, yb - h);
  g.lineTo(x + w * 0.55, yb - h * 0.97);
  g.lineTo(x + w * 0.5, yb);
  g.lineTo(x, yb);
  g.fill();
  g.fillStyle = alpha('#ffffff', 0.5);
  g.fillRect(x + w * 0.04, yb - h, w * 0.92, 2);
}

/** Flat floes scattered on the water: white slabs with a blue rim. */
function floes(g, y0, y1, seed, col, rim) {
  const r = mulberry32(seed);
  const items = [];
  for (let k = 0; k < 70; k++) items.push([r() * TW, y0 + r() * (y1 - y0), 30 + r() * 120, 3 + r() * 6]);
  for (const [x, y, w, h] of items) {
    const s = 0.4 + ((y - y0) / (y1 - y0)) * 0.9;
    each(x, w * s, (xx) => {
      g.fillStyle = rim;
      g.fillRect(xx - (w * s) / 2, y, w * s, h * s + 2);
      g.fillStyle = col;
      g.fillRect(xx - (w * s) / 2, y, w * s, h * s);
    });
  }
}

/** A colony: thousands of tiny penguins dotted over a slope. */
function colony(g, fn, x0, x1, depth, seed) {
  const r = mulberry32(seed);
  for (let k = 0; k < (x1 - x0) * 0.8; k++) {
    const x = x0 + r() * (x1 - x0);
    const y = fn(x) + 3 + r() * depth;
    g.fillStyle = '#1a1e24';
    g.fillRect(x, y - 3, 1.6, 3);
    g.fillStyle = 'rgba(255,255,255,0.8)';
    g.fillRect(x + 0.6, y - 2, 0.8, 1.6);
  }
}

/** A red station hut on stilts with lit windows. */
function hut(g, x, yb, w, h, col, lit) {
  g.fillStyle = mix(col, '#000000', 0.5);
  for (let k = 0; k < 3; k++) g.fillRect(x + 4 + k * ((w - 10) / 2), yb - 14, 3, 14);
  g.fillStyle = col;
  g.fillRect(x, yb - 14 - h, w, h);
  g.fillStyle = mix(col, '#000000', 0.3);
  g.fillRect(x - 2, yb - 16 - h, w + 4, 4);
  for (let k = 0; k < Math.floor(w / 18); k++) {
    g.fillStyle = hash(x + k) < lit ? '#ffe0a0' : mix(col, '#000000', 0.5);
    g.fillRect(x + 6 + k * 18, yb - 14 - h * 0.7, 9, 7);
  }
}

// ---------------------------------------------------------------- themes

export const THEMES = {
  packice(P, rng) {
    const layers = [];
    const SEA = 330;
    layers.push(
      layer(220, 620, 0.04, 0.5, (g, dyn) => {
        // tabular bergs along the horizon, and the ship that brought us, stuck in the ice
        for (let x = 80; x < TW; x += 380) {
          const w = 120 + hash(x) * 160;
          const h = 20 + hash(x * 3) * 26;
          each(x, w, (xx) => berg(g, xx, SEA + 4, w, h, mix(P.far, '#ffffff', 0.6), mix(P.far, '#6a8aa8', 0.2)));
        }
        dyn.push({ type: 'peShip', x: 900, y: SEA + 6, s: 0.8, span: 120 });
        floes(g, SEA + 6, 420, 11, mix(P.far, '#ffffff', 0.7), mix(P.far, '#4a7090', 0.3));
        hazeOver(g, P.haze, 260, 620, 0.2, 0.3, 200);
      })
    );
    layers.push(
      layer(240, 640, 0.14, 0.6, (g, dyn) => {
        // nearer floes and pressure ridges, a berg drifting by
        floes(g, 380, 440, 23, mix(P.mid, '#ffffff', 0.75), mix(P.mid, '#2a4a64', 0.3));
        for (let k = 0; k < 3; k++) dyn.push({ type: 'peBerg', x: k * 700 + 200, y: 384 + k * 8, w: 160 + k * 40, h: 60 + k * 20, vx: 4 + k * 2, span: 300 });
        hazeOver(g, P.haze, 300, 640, 0.08, 0.15, 200);
      })
    );
    layers.push(
      layer(300, 660, 0.4, 0.8, (g) => {
        // big jumbled blocks of ice close up
        const n = periodic(rng, 6, 3, 0.6);
        const fn = (x) => 418 - (0.5 + 0.5 * n(x / TW)) * 22;
        g.fillStyle = P.near;
        g.beginPath();
        g.moveTo(0, 660);
        for (let x = 0; x <= TW; x += 16) g.lineTo(x, fn(x) - (hash(Math.floor(x / 16)) > 0.7 ? 14 : 0));
        g.lineTo(TW, 660);
        g.fill();
        g.fillStyle = alpha('#ffffff', 0.4);
        for (let x = 0; x < TW; x += 16) if (hash(Math.floor(x / 16)) > 0.7) g.fillRect(x, fn(x) - 14, 16, 2);
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 30, 180, true, 0.8), sea: { y: SEA }, birds: true };
  },

  penguins(P, rng) {
    const layers = [];
    layers.push(
      layer(40, 620, 0.04, 0.5, (g) => {
        // dark mountains with snow on every ledge
        const n = periodic(rng, 2, 4, 0.55);
        litColumns(g, (x) => 270 - (0.5 + 0.5 * n(x / TW)) * 190, 620, {
          lit: mix(P.far, '#5a6a7a', 0.2), dark: mix(P.far, '#2a3440', 0.5), sunLeft: false, contrast: 1.1, smooth: 18,
          snowLine: 250, snowLit: '#ffffff', snowDark: '#a8bcd0',
        });
        hazeOver(g, P.haze, 120, 620, 0.2, 0.4, 0);
      })
    );
    layers.push(
      layer(220, 640, 0.14, 0.6, (g, dyn) => {
        // the colony on its rocky slope: thousands of little dots, a line coming up from the sea
        const n = periodic(rng, 3, 3, 0.5);
        const fn = (x) => 372 - (0.5 + 0.5 * n(x / TW)) * 50;
        ridge(g, fn, 640, P.mid);
        g.fillStyle = alpha('#ffffff', 0.85);
        for (let x = 0; x < TW; x += 4) if (hash(x * 3) > 0.45) g.fillRect(x, fn(x) - 1, 4, 3 + hash(x) * 3);
        colony(g, fn, 0, TW, 60, 7);
        for (let k = 0; k < 4; k++) dyn.push({ type: 'pePenguins', x: k * 512 + 100, y: fn(k * 512 + 100) + 30, n: 6, s: 0.8, vx: k % 2 ? 6 : -5, span: 80 });
        hazeOver(g, P.haze, 260, 640, 0.08, 0.12, 100);
      })
    );
    layers.push(
      layer(260, 660, 0.4, 0.8, (g, dyn) => {
        // snowy boulders, bigger penguins standing about on them
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 412 - n(x / TW) * 6;
        ridge(g, fn, 660, P.near);
        for (let x = 60; x < TW; x += 220) {
          const w = 60 + hash(x) * 60;
          const h = 30 + hash(x * 3) * 30;
          const xx = x + hash(x * 5) * 80;
          g.fillStyle = P.near;
          g.beginPath();
          g.ellipse(xx, fn(xx) + 2, w / 2, h, 0, Math.PI, 0);
          g.fill();
          g.fillStyle = '#ffffff';
          g.beginPath();
          g.ellipse(xx - w * 0.05, fn(xx) - h * 0.75, w * 0.35, h * 0.3, 0, Math.PI, 0);
          g.fill();
          dyn.push({ type: 'pePenguins', x: xx - 8, y: fn(xx) - h + 2, n: 2, s: 1.6, vx: 0, span: 40 });
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 30, 160, false, 0.8), birds: true };
  },

  research(P, rng) {
    const layers = [];
    layers.push(
      layer(160, 620, 0.04, 0.5, (g) => {
        const n = periodic(rng, 2, 3, 0.5);
        litColumns(g, (x) => 330 - (0.5 + 0.5 * n(x / TW)) * 110, 620, {
          lit: mix(P.far, '#c8e8e0', 0.3), dark: mix(P.far, '#1a2a3a', 0.4), sunLeft: true, contrast: 1.4, smooth: 8,
          snowLine: 400, snowLit: mix(P.far, '#e0fff0', 0.5), snowDark: mix(P.far, '#6a8aa0', 0.3),
        });
        hazeOver(g, P.haze, 200, 620, 0.15, 0.35, 120);
      })
    );
    layers.push(
      layer(120, 640, 0.14, 0.6, (g, dyn) => {
        // the station: red huts on stilts, a white radome, wind turbines, a balloon going up
        const fn = () => 384;
        g.fillStyle = P.mid;
        g.fillRect(0, fn(), TW, 640 - fn());
        g.fillStyle = mix(P.mid, '#c8e0f0', 0.25);
        g.fillRect(0, fn(), TW, 3);
        for (let x = 60; x < TW; x += 512) {
          hut(g, x, fn(), 120, 40, '#b8402a', 0.8);
          hut(g, x + 140, fn(), 70, 34, '#c8a030', 0.6);
          g.fillStyle = mix('#e8f0f4', P.mid, 0.3);
          g.fillRect(x + 250, fn() - 30, 40, 30);
          g.beginPath();
          g.arc(x + 270, fn() - 30, 24, Math.PI, 0);
          g.fill();
          g.fillStyle = mix(P.mid, '#000000', 0.2);
          g.fillRect(x + 340, fn() - 110, 3, 110);
          dyn.push({ type: 'windmill', x: x + 341, y: fn() - 110, r: 26, color: mix(P.mid, '#e8f0f4', 0.4), span: 40 });
          g.fillRect(x + 420, fn() - 90, 2, 90);
          g.fillRect(x + 410, fn() - 90, 22, 2);
          g.fillRect(x + 410, fn() - 70, 22, 2);
        }
        dyn.push({ type: 'peBalloon', x: 700, y: 380, span: 40 });
        dyn.push({ type: 'peBalloon', x: 1700, y: 380, phase: 0.5, span: 40 });
      })
    );
    layers.push(
      layer(260, 660, 0.4, 0.8, (g) => {
        // snow drifts and bamboo marker poles with orange flags
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 412 - n(x / TW) * 6;
        ridge(g, fn, 660, P.near);
        for (let x = 40; x < TW; x += 140) {
          g.fillStyle = mix(P.near, '#000000', 0.3);
          g.fillRect(x, fn(x) - 80, 2, 80);
          g.fillStyle = mix('#f07a20', P.near, 0.3);
          g.beginPath();
          g.moveTo(x + 2, fn(x) - 80);
          g.lineTo(x + 16, fn(x) - 74);
          g.lineTo(x + 2, fn(x) - 68);
          g.fill();
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 3, 40, 160, true, 0.4), stars: true, aurora: true };
  },

  icecave(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 640, 0.04, 0.5, (g) => {
        // the far wall of the cave: blue ice, layered, cracked, glowing from behind
        const gr = g.createLinearGradient(0, 0, 0, 640);
        gr.addColorStop(0, mix(P.far, '#08203a', 0.5));
        gr.addColorStop(0.5, mix(P.far, '#a8e0ff', 0.3));
        gr.addColorStop(1, mix(P.far, '#08203a', 0.4));
        g.fillStyle = gr;
        g.fillRect(0, 0, TW, 640);
        g.strokeStyle = alpha('#ffffff', 0.12);
        g.lineWidth = 2;
        for (let y = 40; y < 640; y += 36) {
          g.beginPath();
          for (let x = 0; x <= TW; x += 32) g.lineTo(x, y + Math.sin((x / TW) * TAU * 4 + y) * 8);
          g.stroke();
        }
        g.strokeStyle = alpha('#e0f8ff', 0.25);
        g.lineWidth = 1;
        for (let k = 0; k < 30; k++) {
          let x = hash(k * 7) * TW;
          let y = hash(k * 13) * 300 + 60;
          g.beginPath();
          g.moveTo(x, y);
          for (let s = 0; s < 6; s++) {
            x += (hash(k * 31 + s) - 0.5) * 40;
            y += 10 + hash(k * 17 + s) * 20;
            g.lineTo(x, y);
          }
          g.stroke();
        }
      })
    );
    layers.push(
      layer(0, 640, 0.14, 0.6, (g, dyn) => {
        // the roof: hanging icicles and frozen curtains, water dripping off them
        g.fillStyle = P.mid;
        g.beginPath();
        g.moveTo(0, 0);
        for (let x = 0; x <= TW; x += 8) g.lineTo(x, 60 + Math.sin((x / TW) * TAU * 6) * 20 + hash(Math.floor(x / 8)) * 50);
        g.lineTo(TW, 0);
        g.fill();
        for (let x = 0; x < TW; x += 22) {
          const h = 30 + hash(x * 3) * 90;
          const y0 = 60 + Math.sin((x / TW) * TAU * 6) * 20;
          g.fillStyle = mix(P.mid, '#c8f0ff', hash(x) * 0.3);
          g.beginPath();
          g.moveTo(x - 6, y0);
          g.lineTo(x, y0 + h);
          g.lineTo(x + 6, y0);
          g.fill();
          if (hash(x * 7) > 0.8) dyn.push({ type: 'peDrip', x, y: y0 + h, phase: hash(x * 11), span: 10 });
        }
        // a floor of rubble and pillars where roof meets ground
        g.fillStyle = P.mid;
        g.fillRect(0, 386, TW, 254);
        for (let x = 140; x < TW; x += 512) {
          g.fillStyle = mix(P.mid, '#a8e0ff', 0.25);
          g.beginPath();
          g.moveTo(x - 30, 386);
          g.quadraticCurveTo(x - 10, 220, x - 24, 60);
          g.lineTo(x + 24, 60);
          g.quadraticCurveTo(x + 10, 220, x + 30, 386);
          g.fill();
        }
      })
    );
    layers.push(
      layer(0, 660, 0.4, 0.8, (g) => {
        // great arches of ice framing the way
        g.fillStyle = P.near;
        g.fillRect(0, 414, TW, 246);
        for (let x = 0; x < TW; x += 512) {
          g.beginPath();
          g.moveTo(x, 414);
          g.lineTo(x, 0);
          g.lineTo(x + 512, 0);
          g.lineTo(x + 512, 414);
          g.lineTo(x + 470, 414);
          g.quadraticCurveTo(x + 470, 40, x + 256, 30);
          g.quadraticCurveTo(x + 42, 40, x + 42, 414);
          g.closePath();
          g.fill();
          g.strokeStyle = alpha('#c8f0ff', 0.3);
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(x + 470, 414);
          g.quadraticCurveTo(x + 470, 40, x + 256, 30);
          g.quadraticCurveTo(x + 42, 40, x + 42, 414);
          g.stroke();
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 0, 40, 100, true, 0) };
  },

  whalebay(P, rng) {
    const layers = [];
    const SEA = 360;
    layers.push(
      layer(60, 620, 0.04, 0.5, (g) => {
        const n = periodic(rng, 2, 4, 0.55);
        litColumns(g, (x) => 300 - (0.5 + 0.5 * n(x / TW)) * 180, SEA + 4, {
          lit: mix(P.far, '#ffffff', 0.35), dark: mix(P.far, '#3a4a5a', 0.3), sunLeft: false, contrast: 1.1, smooth: 18,
          snowLine: 260, snowLit: '#ffffff', snowDark: '#b8c8d8',
        });
        hazeOver(g, P.haze, 120, SEA + 4, 0.25, 0.5, 0);
      })
    );
    layers.push(
      layer(240, 640, 0.14, 0.6, (g, dyn) => {
        // bergs in the bay, and the whales: spouts everywhere, a back, a great tail
        for (let x = 200; x < TW; x += 640) {
          const w = 100 + hash(x) * 80;
          each(x, w, (xx) => berg(g, xx, SEA + 30, w, 40 + hash(x * 3) * 30, mix(P.mid, '#ffffff', 0.7), mix(P.mid, '#a8c0d4', 0.4)));
        }
        for (let k = 0; k < 5; k++) dyn.push({ type: 'peWhale', x: k * 410 + 80, y: SEA + 40 + (k % 3) * 18, s: 0.7 + (k % 3) * 0.25, phase: k * 1.7, span: 120 });
      })
    );
    layers.push(
      layer(300, 660, 0.4, 0.8, (g) => {
        // a dark pebble shore with snow in the hollows
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 414 - (0.5 + 0.5 * n(x / TW)) * 12;
        ridge(g, fn, 660, P.near);
        g.fillStyle = alpha('#ffffff', 0.6);
        for (let x = 0; x < TW; x += 6) if (hash(x * 7) > 0.6) g.fillRect(x, fn(x) + 2 + hash(x) * 20, 6, 2);
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 30, 200, true, 0.7), sea: { y: SEA }, birds: true, fogAfter: { 0: { color: P.haze, y: 340, a: 0.35 } } };
  },

  midnightsun(P, rng) {
    const layers = [];
    layers.push(
      layer(60, 620, 0.04, 0.5, (g) => {
        // pink peaks, gold on the side towards the sun
        const n = periodic(rng, 2, 4, 0.55);
        litColumns(g, (x) => 330 - (0.5 + 0.5 * n(x / TW)) * 110, 620, {
          lit: mix(P.far, '#ffd8b0', 0.5), dark: mix(P.far, '#6a5a8a', 0.4), sunLeft: false, contrast: 1.1, smooth: 18,
          snowLine: 300, snowLit: '#fff0e0', snowDark: '#c8a8c8',
        });
        hazeOver(g, P.haze, 120, 620, 0.2, 0.45, 0);
      })
    );
    layers.push(
      layer(200, 640, 0.14, 0.6, (g, dyn) => {
        // the snowfield rolling away, base camp on it: tents, the radio mast, flags flying
        const n = periodic(rng, 3, 3, 0.5);
        const fn = (x) => 380 - (0.5 + 0.5 * n(x / TW)) * 30;
        ridge(g, fn, 640, P.mid);
        g.fillStyle = alpha('#ffffff', 0.25);
        for (let x = 0; x < TW; x += 3) g.fillRect(x, fn(x), 3, 2);
        for (let x = 300; x < TW; x += 1024) {
          for (let k = 0; k < 5; k++) {
            const tx = x + k * 46;
            const y = fn(tx);
            g.fillStyle = ['#e84a2a', '#f0b030', '#3a6ab0', '#e84a2a', '#5a9a5a'][k];
            g.beginPath();
            g.moveTo(tx - 16, y + 2);
            g.lineTo(tx, y - 18);
            g.lineTo(tx + 16, y + 2);
            g.fill();
          }
          g.fillStyle = mix(P.mid, '#2a2030', 0.6);
          g.fillRect(x + 250, fn(x + 250) - 90, 2, 90);
          dyn.push({ type: 'peFlag', x: x + 252, y: fn(x + 250) - 90, c: '#e84a5a', span: 30 });
          dyn.push({ type: 'peFlag', x: x - 40, y: fn(x - 40) - 50, c: '#3a6ab0', span: 30 });
          g.fillRect(x - 42, fn(x - 40) - 50, 2, 50);
        }
        hazeOver(g, P.haze, 280, 640, 0.1, 0.15, 200);
      })
    );
    layers.push(
      layer(280, 660, 0.4, 0.8, (g) => {
        // sastrugi: wind-carved ridges of snow
        const n = periodic(rng, 6, 3, 0.6);
        const fn = (x) => 414 - (0.5 + 0.5 * n(x / TW)) * 14;
        ridge(g, fn, 660, P.near);
        g.fillStyle = alpha('#c8a0c0', 0.5);
        for (let x = 0; x < TW; x += 40) {
          g.beginPath();
          g.moveTo(x, fn(x) + 4);
          g.quadraticCurveTo(x + 20, fn(x) - 6, x + 40, fn(x + 40) + 4);
          g.lineTo(x + 40, fn(x + 40) + 8);
          g.quadraticCurveTo(x + 20, fn(x) + 2, x, fn(x) + 8);
          g.fill();
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 5, 40, 220, true, 0.8), birds: true };
  },
};

// ---------------------------------------------------------------- moving parts

/** Draw a chapter 14 moving part. Returns false when the part is not one of ours. */
export function dyn(ctx, d, x, y, t) {
  if (d.type === 'peShip') {
    // the expedition ship with its red hull, stuck in the ice, smoke from the funnel
    const s = d.s;
    ctx.fillStyle = '#c8302a';
    ctx.beginPath();
    ctx.moveTo(x - 60 * s, y - 14 * s);
    ctx.lineTo(x + 66 * s, y - 14 * s);
    ctx.lineTo(x + 54 * s, y);
    ctx.lineTo(x - 52 * s, y);
    ctx.fill();
    ctx.fillStyle = '#f4f0e8';
    ctx.fillRect(x - 30 * s, y - 30 * s, 50 * s, 16 * s);
    ctx.fillRect(x - 20 * s, y - 40 * s, 26 * s, 10 * s);
    ctx.fillStyle = '#e8a030';
    ctx.fillRect(x + 22 * s, y - 42 * s, 8 * s, 14 * s);
    ctx.fillStyle = '#3a3a40';
    ctx.fillRect(x - 46 * s, y - 60 * s, 2 * s, 46 * s);
    for (let k = 0; k < 6; k++) {
      const f = fract(t * 0.15 + k / 6);
      ctx.fillStyle = `rgba(200,200,210,${0.35 * (1 - f)})`;
      ctx.beginPath();
      ctx.arc(x + 26 * s - f * 60 * s, y - 46 * s - f * 30 * s, (3 + f * 10) * s, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'peBerg') {
    // an iceberg drifting very slowly across the channel
    berg(ctx, x - d.w / 2, y, d.w, d.h, '#ffffff', '#b8d4e8');
    ctx.fillStyle = 'rgba(40,90,130,0.25)';
    ctx.fillRect(x - d.w / 2 - 4, y, d.w + 8, 4);
    return true;
  }
  if (d.type === 'pePenguins') {
    // a little line of penguins waddling along, one behind the other
    const s = d.s;
    for (let k = 0; k < d.n; k++) {
      const px = x + k * 9 * s * (d.vx < 0 ? 1 : -1);
      const bob = Math.abs(Math.sin(t * 6 + k)) * 1.4 * s;
      const lean = Math.sin(t * 6 + k) * 0.12;
      ctx.save();
      ctx.translate(px, y - bob);
      ctx.rotate(lean);
      ctx.fillStyle = '#1a1e24';
      ctx.beginPath();
      ctx.ellipse(0, -6 * s, 3.4 * s, 6 * s, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse((d.vx < 0 ? -1 : 1) * 0.8 * s, -5 * s, 2.2 * s, 4.4 * s, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#f0b030';
      ctx.fillRect((d.vx < 0 ? -3.8 : 2.2) * s, -10.5 * s, 1.6 * s, 1 * s);
      ctx.restore();
    }
    return true;
  }
  if (d.type === 'peBalloon') {
    // a weather balloon going up, getting smaller, then a new one released
    const f = fract(t * 0.03 + (d.phase || 0));
    const by = y - f * 360;
    const r = 9 * (1 - f * 0.5);
    ctx.strokeStyle = 'rgba(230,240,250,0.5)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(x, by + r);
    ctx.lineTo(x, by + r + 16);
    ctx.stroke();
    ctx.fillStyle = 'rgba(240,244,250,0.9)';
    ctx.beginPath();
    ctx.arc(x, by, r, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#e8a030';
    ctx.fillRect(x - 2, by + r + 16, 4, 4);
    return true;
  }
  if (d.type === 'peDrip') {
    // a drop forming on the tip of an icicle, falling, and a new one forming
    const f = fract(t * 0.4 + d.phase);
    ctx.fillStyle = 'rgba(220,248,255,0.85)';
    if (f < 0.6) {
      ctx.beginPath();
      ctx.arc(x, y + 1, 1 + f * 2, 0, TAU);
      ctx.fill();
    } else {
      ctx.fillRect(x - 1, y + (f - 0.6) * 800, 2, 5);
    }
    return true;
  }
  if (d.type === 'peWhale') {
    // a whale surfacing: a spout, then the back rolling over, then the tail flukes, then gone
    const s = d.s;
    const f = fract(t * 0.06 + d.phase);
    if (f < 0.25) {
      const g = f / 0.25;
      for (let k = 0; k < 8; k++) {
        ctx.fillStyle = `rgba(240,248,255,${0.6 * (1 - g)})`;
        ctx.beginPath();
        ctx.arc(x + (hash(k) - 0.5) * 16 * s * g, y - g * 50 * s - k * 4 * s, (3 + g * 8) * s, 0, TAU);
        ctx.fill();
      }
      ctx.fillStyle = '#2a323c';
      ctx.beginPath();
      ctx.ellipse(x, y, 30 * s, 5 * s * (1 - g * 0.5), 0, Math.PI, 0);
      ctx.fill();
    } else if (f < 0.45) {
      const g = (f - 0.25) / 0.2;
      ctx.fillStyle = '#2a323c';
      ctx.beginPath();
      ctx.ellipse(x + g * 30 * s, y, 34 * s, 9 * s * Math.sin(g * Math.PI), 0, Math.PI, 0);
      ctx.fill();
    } else if (f < 0.6) {
      const g = (f - 0.45) / 0.15;
      const h = Math.sin(g * Math.PI) * 34 * s;
      ctx.fillStyle = '#2a323c';
      ctx.fillRect(x + 56 * s, y - h, 6 * s, h);
      ctx.beginPath();
      ctx.moveTo(x + 59 * s, y - h + 4 * s);
      ctx.quadraticCurveTo(x + 40 * s, y - h - 6 * s, x + 36 * s, y - h - 12 * s);
      ctx.quadraticCurveTo(x + 52 * s, y - h - 4 * s, x + 59 * s, y - h - 2 * s);
      ctx.quadraticCurveTo(x + 66 * s, y - h - 4 * s, x + 82 * s, y - h - 12 * s);
      ctx.quadraticCurveTo(x + 78 * s, y - h - 6 * s, x + 59 * s, y - h + 4 * s);
      ctx.fill();
      if (g > 0.8) {
        ctx.fillStyle = 'rgba(240,248,255,0.6)';
        for (let k = 0; k < 6; k++) ctx.fillRect(x + 44 * s + k * 6 * s, y - 4 * s - hash(k) * 10 * s, 2, 2);
      }
    }
    return true;
  }
  if (d.type === 'peFlag') {
    // a flag snapping in the wind on top of its pole
    ctx.fillStyle = d.c;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k <= 5; k++) ctx.lineTo(x + k * 5, y + Math.sin(t * 6 + k) * 2);
    for (let k = 5; k >= 0; k--) ctx.lineTo(x + k * 5, y + 14 + Math.sin(t * 6 + k) * 2);
    ctx.fill();
    return true;
  }
  return false;
}

void hash;
