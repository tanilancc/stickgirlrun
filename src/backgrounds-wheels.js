// Chapter 19 backgrounds: Two Wheels. Hedged lanes and a sleepy village at dawn, a bicycle race
// through a village square in the morning, sunflower hills at noon, a pine forest in the afternoon,
// the cliffs of the coast road at sunset and a drive-in cinema at night. Smoke, bunting, waving
// crowds, bees, deer, a sailing boat, the film on the big screen and car lights move, drawn each
// frame by dyn below.

import { TW, periodic, layer, ridge, hazeOver, cloudLayer, tree, pine } from './backgrounds.js';
import { hash } from './rng.js';
import { mix, alpha, TAU, fract } from './util.js';

const FLAGS = ['#e84a4a', '#f0c030', '#3a8ae0', '#5ac86a', '#ffffff', '#ff8a3a'];

// ---------------------------------------------------------------- silhouettes

/** A cottage: walls, a pitched roof, a chimney and lit (or dark) windows. */
function cottage(g, x, yb, w, h, wall, roof, win) {
  g.fillStyle = wall;
  g.fillRect(x, yb - h, w, h);
  g.fillStyle = roof;
  g.beginPath();
  g.moveTo(x - 6, yb - h);
  g.lineTo(x + w / 2, yb - h - w * 0.42);
  g.lineTo(x + w + 6, yb - h);
  g.fill();
  g.fillRect(x + w * 0.68, yb - h - w * 0.4, w * 0.1, w * 0.22);
  g.fillStyle = win;
  for (const f of [0.18, 0.62]) g.fillRect(x + w * f, yb - h * 0.72, w * 0.18, h * 0.28);
  g.fillStyle = mix(wall, '#000000', 0.35);
  g.fillRect(x + w * 0.42, yb - h * 0.5, w * 0.14, h * 0.5);
}

/** A hedge along a lane: a run of soft lumps. */
function hedge(g, x0, x1, yb, h, col, rng) {
  g.fillStyle = col;
  g.fillRect(x0, yb - h * 0.6, x1 - x0, h * 0.6);
  for (let x = x0; x < x1; x += 14 + rng() * 10) {
    g.beginPath();
    g.arc(x, yb - h * 0.55, h * (0.35 + rng() * 0.25), 0, TAU);
    g.fill();
  }
}

/** A sunflower: a stalk, two leaves and a head facing the way you are riding. */
function sunflower(g, x, yb, h, stalk, petal, eye) {
  g.strokeStyle = stalk;
  g.lineWidth = Math.max(1.2, h * 0.04);
  g.beginPath();
  g.moveTo(x, yb);
  g.quadraticCurveTo(x - h * 0.05, yb - h * 0.5, x + h * 0.04, yb - h);
  g.stroke();
  g.fillStyle = stalk;
  g.beginPath();
  g.ellipse(x - h * 0.1, yb - h * 0.5, h * 0.12, h * 0.05, 0.5, 0, TAU);
  g.ellipse(x + h * 0.1, yb - h * 0.62, h * 0.12, h * 0.05, -0.5, 0, TAU);
  g.fill();
  const r = h * 0.13;
  g.fillStyle = petal;
  for (let k = 0; k < 12; k++) {
    const a = (k * TAU) / 12;
    g.beginPath();
    g.ellipse(x + h * 0.04 + Math.cos(a) * r, yb - h + Math.sin(a) * r, r * 0.55, r * 0.25, a, 0, TAU);
    g.fill();
  }
  g.fillStyle = eye;
  g.beginPath();
  g.arc(x + h * 0.04, yb - h, r * 0.7, 0, TAU);
  g.fill();
}

/** A parked car seen side-on: body, cabin, two wheels. Big rounded fins on the old ones. */
function carShape(g, x, yb, w, body, glass, tyre) {
  const h = w * 0.3;
  g.fillStyle = body;
  g.beginPath();
  g.moveTo(x, yb - h * 0.35);
  g.quadraticCurveTo(x, yb - h * 0.75, x + w * 0.12, yb - h * 0.75);
  g.lineTo(x + w * 0.28, yb - h * 0.78);
  g.quadraticCurveTo(x + w * 0.36, yb - h * 1.35, x + w * 0.52, yb - h * 1.35);
  g.quadraticCurveTo(x + w * 0.68, yb - h * 1.35, x + w * 0.74, yb - h * 0.8);
  g.lineTo(x + w * 0.96, yb - h * 0.7);
  g.quadraticCurveTo(x + w, yb - h * 0.6, x + w, yb - h * 0.3);
  g.lineTo(x + w, yb - h * 0.15);
  g.lineTo(x, yb - h * 0.15);
  g.closePath();
  g.fill();
  g.fillStyle = glass;
  g.beginPath();
  g.moveTo(x + w * 0.33, yb - h * 0.82);
  g.quadraticCurveTo(x + w * 0.39, yb - h * 1.24, x + w * 0.52, yb - h * 1.24);
  g.quadraticCurveTo(x + w * 0.64, yb - h * 1.24, x + w * 0.68, yb - h * 0.82);
  g.fill();
  g.fillStyle = tyre;
  for (const f of [0.2, 0.8]) {
    g.beginPath();
    g.arc(x + w * f, yb - h * 0.15, h * 0.28, 0, TAU);
    g.fill();
  }
}

// ---------------------------------------------------------------- themes

export const THEMES = {
  countrylane(P, rng) {
    const layers = [];
    layers.push(
      layer(60, 620, 0.04, 0.5, (g) => {
        // rolling downs in the mist, a church spire, fields stitched with hedges
        const n = periodic(rng, 2, 3, 0.5);
        const fn = (x) => 360 - n(x / TW) * 40;
        ridge(g, fn, 620, P.far);
        g.strokeStyle = mix(P.far, '#3a4a3a', 0.25);
        g.lineWidth = 2;
        for (let x = 80; x < TW; x += 170) {
          g.beginPath();
          g.moveTo(x, fn(x) + 6);
          g.lineTo(x + 60, fn(x + 60) + 60);
          g.stroke();
        }
        for (let x = 700; x < TW; x += 1024) {
          const yb = fn(x) + 14;
          g.fillStyle = mix(P.far, '#3a3a4a', 0.3);
          g.fillRect(x, yb - 50, 70, 50);
          g.fillRect(x + 50, yb - 80, 16, 30);
          g.beginPath();
          g.moveTo(x + 48, yb - 80);
          g.lineTo(x + 58, yb - 128);
          g.lineTo(x + 68, yb - 80);
          g.fill();
        }
        hazeOver(g, P.haze, 100, 620, 0.35, 0.45, 0);
      })
    );
    layers.push(
      layer(160, 640, 0.14, 0.6, (g, dyn) => {
        // a hamlet: cottages with smoking chimneys, a barn, round trees
        const n = periodic(rng, 3, 2, 0.5);
        const fn = (x) => 398 - n(x / TW) * 10;
        ridge(g, fn, 640, P.mid);
        for (let x = 120; x < TW; x += 512) {
          const w = 70 + hash(x) * 30;
          cottage(g, x, fn(x) + 4, w, 46, mix(P.mid, '#e8dcc8', 0.45), mix(P.mid, '#5a3a30', 0.5), '#ffd890');
          dyn.push({ type: 'twSmoke', x: x + w * 0.73, y: fn(x) + 4 - 46 - w * 0.4, s: 1, span: 120 });
          tree(g, x + w + 60, fn(x + w + 60) + 4, 90, mix(P.mid, '#2a4a2a', 0.3), rng);
          tree(g, x - 60, fn(x - 60) + 4, 70, mix(P.mid, '#2a4a2a', 0.3), rng);
        }
        hazeOver(g, P.haze, 200, 640, 0.15, 0.2, 100);
      })
    );
    layers.push(
      layer(260, 660, 0.4, 0.8, (g) => {
        // the hedgerows either side of the lane, a five-bar gate now and then
        const fn = (x) => 412 - Math.sin(x * 0.004) * 3;
        ridge(g, fn, 660, P.near);
        hedge(g, 0, TW, 414, 40, mix(P.near, '#2a4a24', 0.2), rng);
        g.fillStyle = mix(P.near, '#8a7a5a', 0.4);
        for (let x = 300; x < TW; x += 640) {
          g.fillRect(x - 4, 414 - 60, 120, 60);
          g.fillStyle = P.near;
          for (let k = 0; k < 5; k++) g.fillRect(x, 414 - 52 + k * 10, 112, 3);
          g.fillRect(x, 414 - 54, 6, 54);
          g.fillRect(x + 106, 414 - 54, 6, 54);
          g.beginPath();
          g.moveTo(x, 414 - 8);
          g.lineTo(x + 112, 414 - 52);
          g.lineTo(x + 112, 414 - 46);
          g.lineTo(x, 414 - 2);
          g.fill();
          g.fillStyle = mix(P.near, '#8a7a5a', 0.4);
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 5, 60, 220, true, 0.7), birds: true };
  },

  villagerace(P, rng) {
    const layers = [];
    layers.push(
      layer(60, 620, 0.04, 0.5, (g) => {
        // a hill town above the course: roofs stepping up to a church tower
        const n = periodic(rng, 2, 3, 0.5);
        const fn = (x) => 350 - n(x / TW) * 50;
        ridge(g, fn, 620, P.far);
        for (let x = 0; x < TW; x += 46) {
          const yb = fn(x) + 30;
          const h = 20 + hash(x) * 26;
          g.fillStyle = mix(P.far, '#e0d0c0', 0.25 + hash(x * 3) * 0.2);
          g.fillRect(x, yb - h, 40, h);
          g.fillStyle = mix(P.far, '#b05a3a', 0.35);
          g.beginPath();
          g.moveTo(x - 3, yb - h);
          g.lineTo(x + 20, yb - h - 14);
          g.lineTo(x + 43, yb - h);
          g.fill();
        }
        for (let x = 900; x < TW; x += 2048) {
          g.fillStyle = mix(P.far, '#d8c8b0', 0.3);
          g.fillRect(x, fn(x) - 90, 34, 120);
          g.fillStyle = mix(P.far, '#3a3a4a', 0.3);
          g.fillRect(x + 10, fn(x) - 80, 14, 16);
        }
        hazeOver(g, P.haze, 100, 620, 0.25, 0.35, 0);
      })
    );
    layers.push(
      layer(160, 640, 0.14, 0.6, (g, dyn) => {
        // the village street: tall houses with shutters, bunting across, a crowd at the barriers
        const fn = () => 398;
        g.fillStyle = P.mid;
        g.fillRect(0, fn(), TW, 640 - fn());
        for (let x = 0; x < TW; x += 128) {
          const h = 110 + hash(x) * 60;
          const wall = mix(P.mid, ['#f0e0c0', '#e8c0a0', '#d8e0d0', '#f0d0c8'][Math.floor(hash(x * 7) * 4)], 0.5);
          g.fillStyle = wall;
          g.fillRect(x, fn() - h, 122, h);
          g.fillStyle = mix(P.mid, '#7a3a2a', 0.45);
          g.fillRect(x - 4, fn() - h - 8, 130, 10);
          for (let r = 0; r < Math.floor(h / 42); r++) {
            for (const c of [16, 52, 88]) {
              g.fillStyle = mix(P.mid, '#3a4a5a', 0.4);
              g.fillRect(x + c, fn() - h + 18 + r * 42, 18, 24);
              g.fillStyle = mix(P.mid, ['#3a7a4a', '#3a5a9a', '#9a3a3a'][Math.floor(hash(x) * 3)], 0.5);
              g.fillRect(x + c - 7, fn() - h + 18 + r * 42, 6, 24);
              g.fillRect(x + c + 19, fn() - h + 18 + r * 42, 6, 24);
            }
          }
        }
        for (let x = 0; x < TW; x += 256) dyn.push({ type: 'twBunting', x, y: fn() - 150, w: 256, sag: 26, s: 1, span: 280 });
        for (let x = 0; x < TW; x += 64) dyn.push({ type: 'twFan', x: x + 20, y: fn(), seed: x, s: 1, span: 30 });
        g.fillStyle = mix(P.mid, '#ffffff', 0.5);
        g.fillRect(0, fn() - 22, TW, 4);
        for (let x = 0; x < TW; x += 32) g.fillRect(x, fn() - 22, 2, 22);
        hazeOver(g, P.haze, 200, 640, 0.06, 0.1, 100);
      })
    );
    layers.push(
      layer(260, 660, 0.4, 0.8, (g) => {
        // plane trees along the kerb, a fountain in the square
        const fn = () => 414;
        g.fillStyle = P.near;
        g.fillRect(0, fn(), TW, 660 - fn());
        for (let x = 200; x < TW; x += 420) tree(g, x, fn(), 170, mix(P.near, '#2e4a24', 0.55), rng, { c: mix(P.near, '#5a7a3a', 0.5), dir: -1 });
        g.fillStyle = P.near;
        g.fillRect(0, fn() - 8, TW, 8);
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 40, 200, false, 0.85), birds: true };
  },

  sunflowers(P, rng) {
    const layers = [];
    layers.push(
      layer(60, 620, 0.04, 0.5, (g) => {
        // blue hills, a hilltop village and a line of cypresses
        const n = periodic(rng, 2, 3, 0.5);
        const fn = (x) => 340 - n(x / TW) * 50;
        ridge(g, fn, 620, P.far);
        g.fillStyle = mix(P.far, '#2a3a2a', 0.3);
        for (let x = 40; x < TW; x += 90 + hash(x) * 80) {
          g.beginPath();
          g.ellipse(x, fn(x) - 18, 6, 22, 0, 0, TAU);
          g.fill();
        }
        hazeOver(g, P.haze, 100, 620, 0.3, 0.4, 0);
      })
    );
    layers.push(
      layer(160, 640, 0.14, 0.6, (g, dyn) => {
        // a whole hillside of sunflowers, a stone farmhouse with a row of beehives
        const n = periodic(rng, 3, 2, 0.5);
        const fn = (x) => 396 - n(x / TW) * 14;
        ridge(g, fn, 640, mix(P.mid, '#6a7a2a', 0.3));
        for (let x = 0; x < TW; x += 9) {
          const h = 26 + hash(x) * 10;
          sunflower(g, x + hash(x * 3) * 6, fn(x) + 10, h, mix(P.mid, '#3a5a1a', 0.4), mix(P.mid, '#ffc820', 0.75), mix(P.mid, '#4a2a10', 0.6));
        }
        for (let x = 500; x < TW; x += 1024) {
          cottage(g, x, fn(x), 110, 60, mix(P.mid, '#e8d8b8', 0.5), mix(P.mid, '#c06a40', 0.5), mix(P.mid, '#3a3a3a', 0.4));
          for (let k = 0; k < 4; k++) {
            g.fillStyle = mix(P.mid, '#f4ece0', 0.6);
            g.fillRect(x + 140 + k * 22, fn(x) - 16, 16, 16);
            g.fillRect(x + 138 + k * 22, fn(x) - 19, 20, 4);
          }
          dyn.push({ type: 'twBees', x: x + 180, y: fn(x) - 30, s: 1, span: 60 });
        }
        hazeOver(g, P.haze, 200, 640, 0.08, 0.12, 100);
      })
    );
    layers.push(
      layer(280, 660, 0.4, 0.8, (g) => {
        // tall sunflowers right by the road
        const fn = () => 414;
        g.fillStyle = P.near;
        g.fillRect(0, fn(), TW, 660 - fn());
        for (let x = 0; x < TW; x += 26) {
          const h = 70 + hash(x) * 30;
          sunflower(g, x + hash(x * 5) * 10, fn() + 4, h, mix(P.near, '#2a4a10', 0.2), mix(P.near, '#ffc820', 0.55), mix(P.near, '#2a1808', 0.4));
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 5, 40, 180, false, 0.8), birds: true };
  },

  foresttrail(P, rng) {
    const layers = [];
    layers.push(
      layer(60, 620, 0.04, 0.5, (g) => {
        // a far ridge of dark pines
        const n = periodic(rng, 2, 3, 0.5);
        const fn = (x) => 330 - n(x / TW) * 50;
        ridge(g, (x) => fn(x) + 20, 620, P.far);
        for (let x = 0; x < TW; x += 14) pine(g, x + hash(x) * 8, fn(x) + 26, 40 + hash(x * 3) * 30, P.far, rng);
        hazeOver(g, P.haze, 100, 620, 0.3, 0.4, 0);
      })
    );
    layers.push(
      layer(120, 640, 0.14, 0.6, (g, dyn) => {
        // pines close together, a ranger's cabin, deer grazing in a clearing
        const fn = () => 400;
        g.fillStyle = P.mid;
        g.fillRect(0, fn(), TW, 640 - fn());
        for (let x = 0; x < TW; x += 34) pine(g, x + hash(x) * 20, fn() + 4, 160 + hash(x * 7) * 110, P.mid, rng);
        for (let x = 700; x < TW; x += 1024) {
          cottage(g, x, fn() + 2, 90, 50, mix(P.mid, '#6a4a2a', 0.5), mix(P.mid, '#2a2a1a', 0.3), '#ffd890');
          dyn.push({ type: 'twSmoke', x: x + 90 * 0.73, y: fn() + 2 - 50 - 90 * 0.4, s: 1, span: 120 });
          dyn.push({ type: 'twDeer', x: x + 260, y: fn() + 2, s: 1, seed: x, span: 40 });
          dyn.push({ type: 'twDeer', x: x + 330, y: fn() + 4, s: 0.85, seed: x + 1, span: 40 });
        }
        hazeOver(g, P.haze, 200, 640, 0.12, 0.18, 100);
      })
    );
    layers.push(
      layer(60, 660, 0.4, 0.8, (g) => {
        // big trunks by the trail, ferns at their feet
        const fn = () => 414;
        g.fillStyle = P.near;
        g.fillRect(0, fn(), TW, 660 - fn());
        g.fillStyle = mix(P.near, '#1e140c', 0.5);
        for (let x = 100; x < TW; x += 300 + hash(x) * 160) {
          const w = 20 + hash(x) * 16;
          g.beginPath();
          g.moveTo(x + w * 0.2, 60);
          g.lineTo(x + w * 0.8, 60);
          g.lineTo(x + w, fn());
          g.lineTo(x, fn());
          g.fill();
          g.beginPath();
          g.moveTo(x - 10, fn());
          g.lineTo(x, fn() - 30);
          g.lineTo(x + 30, fn() - 30);
          g.lineTo(x + 44, fn());
          g.fill();
        }
        g.fillStyle = mix(P.near, '#3a6a2a', 0.3);
        for (let x = 0; x < TW; x += 22) {
          g.beginPath();
          g.ellipse(x, fn() - 4, 16, 9 + hash(x) * 5, 0, Math.PI, 0);
          g.fill();
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 3, 40, 140, false, 0.6), rays: true, birds: true };
  },

  coastroad(P, rng) {
    const layers = [];
    const W = 380;
    layers.push(
      layer(100, W + 2, 0.04, 0.5, (g, dyn) => {
        // the far headland with a lighthouse, the sun going down behind a sailing boat
        for (let hx = 1500; hx < TW; hx += 2048) {
          g.fillStyle = P.far;
          g.beginPath();
          g.moveTo(hx - 300, W + 2);
          g.quadraticCurveTo(hx - 120, W - 70, hx + 40, W - 60);
          g.quadraticCurveTo(hx + 200, W - 50, hx + 400, W + 2);
          g.fill();
          g.fillStyle = mix(P.far, '#f4ece0', 0.4);
          g.fillRect(hx - 6, W - 140, 12, 82);
          g.fillStyle = mix(P.far, '#000000', 0.2);
          g.fillRect(hx - 8, W - 152, 16, 14);
          dyn.push({ type: 'lighthouse', x: hx, y: W - 146 });
        }
        for (let k = 0; k < 2; k++) dyn.push({ type: 'twBoat', x: 300 + k * 1000, y: W + 4, s: 1 - k * 0.3, vx: 6 - k * 2, span: 60 });
      })
    );
    layers.push(
      layer(200, 640, 0.14, 0.6, (g) => {
        // cliffs falling to the sea, a dry-stone wall along the top
        const n = periodic(rng, 3, 3, 0.5);
        const fn = (x) => 390 - n(x / TW) * 16;
        ridge(g, fn, 640, P.mid);
        g.fillStyle = mix(P.mid, '#000000', 0.25);
        for (let x = 0; x < TW; x += 60) {
          g.beginPath();
          g.moveTo(x, fn(x) + 4);
          g.lineTo(x + 20, 640);
          g.lineTo(x + 26, 640);
          g.lineTo(x + 8, fn(x) + 4);
          g.fill();
        }
        g.fillStyle = mix(P.mid, '#c8a8a0', 0.2);
        for (let x = 0; x < TW; x += 10) g.fillRect(x, fn(x) - 12 + hash(x) * 2, 9, 10);
        hazeOver(g, P.haze, 200, 640, 0.1, 0.14, 100);
      })
    );
    layers.push(
      layer(280, 660, 0.4, 0.8, (g) => {
        // telegraph poles and their wires along the road, gorse on the verge
        const fn = () => 414;
        g.fillStyle = P.near;
        g.fillRect(0, fn(), TW, 660 - fn());
        for (let x = 0; x < TW; x += 512) {
          g.fillRect(x, fn() - 200, 7, 200);
          g.fillRect(x - 18, fn() - 190, 43, 4);
        }
        g.strokeStyle = alpha(P.near, 0.8);
        g.lineWidth = 1.2;
        for (const dy of [-188, -180]) {
          g.beginPath();
          for (let x = 0; x <= TW; x += 512) {
            g.moveTo(x, fn() + dy);
            g.quadraticCurveTo(x + 256, fn() + dy + 40, x + 512, fn() + dy);
          }
          g.stroke();
        }
        g.fillStyle = mix(P.near, '#7a6a2a', 0.25);
        for (let x = 0; x < TW; x += 30) {
          g.beginPath();
          g.ellipse(x, fn() - 4, 18, 10 + hash(x) * 6, 0, Math.PI, 0);
          g.fill();
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 40, 220, true, 0.9), sea: { y: W }, birds: true };
  },

  drivein(P, rng) {
    const layers = [];
    layers.push(
      layer(60, 620, 0.04, 0.5, (g) => {
        // dark hills and the lights of a town far off
        const n = periodic(rng, 2, 3, 0.5);
        const fn = (x) => 370 - n(x / TW) * 30;
        ridge(g, fn, 620, P.far);
        for (let x = 0; x < TW; x += 7) {
          if (hash(x) < 0.7) continue;
          g.fillStyle = alpha(hash(x * 3) > 0.5 ? '#ffd890' : '#f0f0ff', 0.6);
          g.fillRect(x, fn(x) + 8 + hash(x * 5) * 30, 2, 2);
        }
      })
    );
    layers.push(
      layer(100, 640, 0.14, 0.6, (g, dyn) => {
        // the big screen on its frame with the film playing, the projection booth, rows of cars
        const fn = () => 398;
        g.fillStyle = P.mid;
        g.fillRect(0, fn(), TW, 640 - fn());
        for (let x = 300; x < TW; x += 1024) {
          g.fillStyle = mix(P.mid, '#3a3a50', 0.3);
          for (const f of [0, 0.5, 1]) g.fillRect(x + f * 380 - 4, fn() - 250, 10, 250);
          for (let k = 0; k < 4; k++) g.fillRect(x - 10, fn() - 200 + k * 50, 400, 3);
          dyn.push({ type: 'twScreen', x, y: fn() - 270, w: 380, h: 170, s: 1, span: 420 });
          g.fillStyle = mix(P.mid, '#5a4a40', 0.4);
          g.fillRect(x + 620, fn() - 50, 70, 50);
          dyn.push({ type: 'twBeam', x: x + 620, y: fn() - 40, tx: x + 190, ty: fn() - 185, s: 1, span: 600 });
        }
        for (let x = 0; x < TW; x += 130) {
          carShape(g, x + 10, fn() + 2, 110, mix(P.mid, ['#c83a3a', '#3a8ac0', '#e8d8a0', '#5ac8a0'][Math.floor(hash(x) * 4)], 0.35), mix(P.mid, '#a0b8e0', 0.3), '#05050a');
          if (hash(x * 9) > 0.6) dyn.push({ type: 'twTail', x: x + 14, y: fn() - 16, s: 1, seed: x, span: 20 });
        }
      })
    );
    layers.push(
      layer(280, 660, 0.4, 0.8, (g, dyn) => {
        // speaker posts along the row, a fence of light bulbs at the snack bar
        const fn = () => 414;
        g.fillStyle = P.near;
        g.fillRect(0, fn(), TW, 660 - fn());
        for (let x = 0; x < TW; x += 160) {
          g.fillRect(x, fn() - 56, 5, 56);
          g.fillRect(x - 8, fn() - 64, 21, 12);
        }
        for (let x = 0; x < TW; x += 512) dyn.push({ type: 'twGlow', x: x + 80, y: fn() - 60, s: 1, span: 40 });
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 3, 40, 140, true, 0.3), stars: true };
  },
};

// ---------------------------------------------------------------- moving parts

export function dyn(ctx, d, x, y, t) {
  const s = d.s;
  if (d.type === 'twSmoke') {
    // chimney smoke: soft puffs drifting up and back
    for (let k = 0; k < 6; k++) {
      const f = fract(t * 0.12 + k / 6);
      ctx.fillStyle = `rgba(230,230,240,${0.35 * (1 - f)})`;
      ctx.beginPath();
      ctx.arc(x - f * 60 * s, y - f * 90 * s, (4 + f * 14) * s, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'twBunting') {
    // a string of triangle flags across the street, fluttering
    ctx.strokeStyle = 'rgba(40,30,30,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + d.w / 2, y + d.sag * 2, x + d.w, y);
    ctx.stroke();
    for (let k = 1; k < 12; k++) {
      const f = k / 12;
      const bx = x + f * d.w;
      const by = y + 4 * d.sag * f * (1 - f);
      const fl = Math.sin(t * 6 + k) * 2;
      ctx.fillStyle = FLAGS[k % FLAGS.length];
      ctx.beginPath();
      ctx.moveTo(bx - 6, by);
      ctx.lineTo(bx + 6, by);
      ctx.lineTo(bx + fl, by + 14);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'twFan') {
    // somebody at the barrier, waving and cheering
    const h = hash(d.seed);
    const bob = Math.abs(Math.sin(t * 5 + h * 9)) * 3;
    ctx.fillStyle = 'rgba(30,24,30,0.85)';
    ctx.fillRect(x - 5, y - 32 - bob, 10, 22);
    ctx.beginPath();
    ctx.arc(x, y - 38 - bob, 6, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(30,24,30,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    const wave = Math.sin(t * 7 + h * 5) * 0.5;
    ctx.moveTo(x + 4, y - 30 - bob);
    ctx.lineTo(x + 10 + wave * 6, y - 46 - bob);
    ctx.stroke();
    if (h > 0.6) {
      ctx.fillStyle = FLAGS[Math.floor(h * 6)];
      ctx.fillRect(x + 10 + wave * 6, y - 56 - bob, 10, 7);
    }
    return true;
  }
  if (d.type === 'twBees') {
    // bees zig-zagging over the hives
    ctx.fillStyle = '#2a1a08';
    for (let k = 0; k < 7; k++) {
      const a = t * (1.5 + k * 0.2) + k * 2;
      const bx = x + Math.sin(a) * 40 * s + Math.sin(a * 3.1) * 6;
      const by = y + Math.cos(a * 1.3) * 14 * s;
      ctx.fillRect(bx, by, 2.4, 1.8);
    }
    return true;
  }
  if (d.type === 'twDeer') {
    // a deer grazing, lifting its head now and then to watch
    const look = Math.max(0, Math.sin(t * 0.5 + hash(d.seed) * 6)) > 0.7 ? 1 : 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = 'rgba(60,40,24,0.9)';
    ctx.beginPath();
    ctx.ellipse(0, -26, 18, 8, 0, 0, TAU);
    ctx.fill();
    for (const lx of [-12, -8, 9, 13]) ctx.fillRect(lx, -22, 2.4, 22);
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(60,40,24,0.9)';
    ctx.beginPath();
    ctx.moveTo(14, -30);
    if (look) ctx.lineTo(20, -46);
    else ctx.lineTo(24, -14);
    ctx.stroke();
    ctx.beginPath();
    if (look) ctx.ellipse(23, -48, 6, 3.4, -0.3, 0, TAU);
    else ctx.ellipse(26, -10, 6, 3.4, 1.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillRect(-19, -28, 3, 3);
    ctx.restore();
    return true;
  }
  if (d.type === 'twBoat') {
    // a sailing boat crossing the bay, very slowly
    const bx = x;
    ctx.fillStyle = 'rgba(40,30,40,0.85)';
    ctx.beginPath();
    ctx.moveTo(bx - 22 * s, y - 6 * s);
    ctx.lineTo(bx + 22 * s, y - 6 * s);
    ctx.lineTo(bx + 14 * s, y);
    ctx.lineTo(bx - 14 * s, y);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,240,220,0.9)';
    ctx.beginPath();
    ctx.moveTo(bx, y - 8 * s);
    ctx.lineTo(bx, y - 44 * s);
    ctx.lineTo(bx + 18 * s, y - 10 * s);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bx - 3 * s, y - 10 * s);
    ctx.lineTo(bx - 3 * s, y - 36 * s);
    ctx.lineTo(bx - 16 * s, y - 10 * s);
    ctx.fill();
    return true;
  }
  if (d.type === 'twScreen') {
    // the big screen with the film playing: a stick figure on a bicycle, the moon behind
    const { w, h } = d;
    ctx.fillStyle = '#e8ecf4';
    ctx.fillRect(x, y, w, h);
    const g = ctx.createRadialGradient(x + w / 2, y + h / 2, 10, x + w / 2, y + h / 2, w * 0.7);
    g.addColorStop(0, 'rgba(255,255,255,0.0)');
    g.addColorStop(1, 'rgba(120,130,170,0.35)');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    const f = fract(t * 0.08);
    // the film: hills scroll by, a little rider crosses the moon
    ctx.fillStyle = '#8a92a8';
    ctx.beginPath();
    ctx.arc(x + w * 0.7, y + h * 0.4, h * 0.22, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#3a3e4a';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    for (let k = 0; k <= 20; k++) ctx.lineTo(x + (k / 20) * w, y + h * 0.78 - Math.sin(k * 0.9 + t * 0.6) * h * 0.06);
    ctx.lineTo(x + w, y + h);
    ctx.fill();
    const rx = x + f * w * 1.2 - w * 0.1;
    const ry = y + h * 0.62;
    ctx.strokeStyle = '#1a1c22';
    ctx.lineWidth = 2;
    for (const wx of [-9, 9]) {
      ctx.beginPath();
      ctx.arc(rx + wx, ry + 8, 6, 0, TAU);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(rx - 9, ry + 8);
    ctx.lineTo(rx - 2, ry - 2);
    ctx.lineTo(rx + 6, ry - 2);
    ctx.lineTo(rx + 9, ry + 8);
    ctx.moveTo(rx - 2, ry - 4);
    ctx.lineTo(rx + 2, ry - 16);
    ctx.stroke();
    ctx.fillStyle = '#1a1c22';
    ctx.beginPath();
    ctx.arc(rx + 3, ry - 20, 4, 0, TAU);
    ctx.fill();
    ctx.restore();
    // a flicker, like an old projector
    ctx.fillStyle = `rgba(255,255,255,${0.04 + 0.04 * Math.sin(t * 37)})`;
    ctx.fillRect(x, y, w, h);
    const gl = ctx.createRadialGradient(x + w / 2, y + h / 2, h * 0.3, x + w / 2, y + h / 2, w);
    gl.addColorStop(0, 'rgba(200,210,255,0.14)');
    gl.addColorStop(1, 'rgba(200,210,255,0)');
    ctx.fillStyle = gl;
    ctx.fillRect(x - w / 2, y - h, w * 2, h * 3);
    return true;
  }
  if (d.type === 'twBeam') {
    // the projector beam from the booth to the screen, dust turning in it
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(x, y, d.tx, d.ty);
    g.addColorStop(0, 'rgba(220,230,255,0.22)');
    g.addColorStop(1, 'rgba(220,230,255,0.03)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x, y - 3);
    ctx.lineTo(d.tx, d.ty - 80);
    ctx.lineTo(d.tx, d.ty + 80);
    ctx.lineTo(x, y + 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    for (let k = 0; k < 10; k++) {
      const f = fract(k * 0.137 + t * 0.03);
      ctx.fillRect(x + (d.tx - x) * f, y + (d.ty - y) * f + Math.sin(t + k) * 30 * f, 1.4, 1.4);
    }
    ctx.restore();
    return true;
  }
  if (d.type === 'twTail') {
    // the red tail lights of a car, someone tapping the brakes
    const on = Math.sin(t * 0.7 + hash(d.seed) * 9) > 0.6;
    ctx.fillStyle = on ? 'rgba(255,60,50,0.95)' : 'rgba(160,30,30,0.7)';
    ctx.fillRect(x, y, 4, 3);
    if (on) {
      ctx.fillStyle = 'rgba(255,60,50,0.2)';
      ctx.beginPath();
      ctx.arc(x + 2, y + 1, 9, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'twGlow') {
    // a warm lamp on the snack bar fence
    ctx.fillStyle = '#fff0c0';
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, TAU);
    ctx.fill();
    const g = ctx.createRadialGradient(x, y, 0, x, y, 30);
    g.addColorStop(0, 'rgba(255,220,150,0.35)');
    g.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 30, y - 30, 60, 60);
    return true;
  }
  return false;
}
