// Chapter 15 backgrounds: Castle Country. A castle on a green hill seen from the road up to its gate,
// the jousting meadow with its striped tents, an enchanted wood behind the walls, the moat at sunset,
// the great hall by firelight and the battlements at night. Flags, carts, knights, wisps, swans and
// fires move, drawn each frame by dyn below.

import { TW, periodic, layer, each, ridge, litColumns, hazeOver, cloudLayer, tree } from './backgrounds.js';
import { hash, mulberry32 } from './rng.js';
import { mix, alpha, TAU, fract } from './util.js';

// ---------------------------------------------------------------- silhouettes

/** A run of wall with square crenellations along the top. */
function wall(g, x0, x1, yTop, yBot, col, merlon = 10) {
  g.fillStyle = col;
  g.fillRect(x0, yTop, x1 - x0, yBot - yTop);
  for (let x = x0; x < x1; x += merlon * 2) g.fillRect(x, yTop - merlon * 0.9, merlon, merlon * 0.9 + 1);
}

/** A round tower with a pointed roof; returns where the flagpole goes. */
function tower(g, x, yb, w, h, col, roof, lit = 0, win = '#ffd890') {
  g.fillStyle = col;
  g.fillRect(x - w / 2, yb - h, w, h);
  g.fillStyle = roof;
  g.beginPath();
  g.moveTo(x - w / 2 - w * 0.12, yb - h);
  g.lineTo(x, yb - h - w * 1.1);
  g.lineTo(x + w / 2 + w * 0.12, yb - h);
  g.fill();
  const rows = Math.max(1, Math.floor(h / 40));
  for (let k = 0; k < rows; k++) {
    g.fillStyle = hash(x + k * 7) < lit ? win : mix(col, '#000000', 0.45);
    g.fillRect(x - w * 0.08, yb - h + 18 + k * 40, w * 0.16, w * 0.3);
  }
  return { x, y: yb - h - w * 1.1 };
}

/** A whole castle: curtain wall, a keep and towers, pennants pushed as dyn parts. */
function castle(g, dyn, cx, yb, s, col, roof, lit, flagCols) {
  wall(g, cx - 150 * s, cx + 150 * s, yb - 60 * s, yb, col, 8 * s);
  g.fillStyle = mix(col, '#000000', 0.25);
  g.fillRect(cx - 70 * s, yb - 150 * s, 140 * s, 150 * s);
  wall(g, cx - 70 * s, cx + 70 * s, yb - 150 * s, yb - 60 * s, mix(col, '#000000', 0.12), 8 * s);
  // the gate
  g.fillStyle = mix(col, '#000000', 0.6);
  g.beginPath();
  g.moveTo(cx - 16 * s, yb);
  g.lineTo(cx - 16 * s, yb - 26 * s);
  g.arc(cx, yb - 26 * s, 16 * s, Math.PI, 0);
  g.lineTo(cx + 16 * s, yb);
  g.fill();
  const tops = [
    tower(g, cx - 150 * s, yb, 34 * s, 110 * s, col, roof, lit),
    tower(g, cx + 150 * s, yb, 34 * s, 110 * s, col, roof, lit),
    tower(g, cx - 60 * s, yb - 140 * s, 30 * s, 70 * s, col, roof, lit),
    tower(g, cx + 55 * s, yb - 140 * s, 40 * s, 100 * s, col, roof, lit),
  ];
  tops.forEach((p, k) => dyn.push({ type: 'ccFlag', x: p.x, y: p.y, s: s * 0.9, col: flagCols[k % flagCols.length], span: 60 }));
}

/** A striped pavilion tent with a scalloped valance. */
function pavilion(g, x, yb, w, h, a, b) {
  for (let k = 0; k < 6; k++) {
    g.fillStyle = k % 2 ? a : b;
    g.beginPath();
    g.moveTo(x + (k * w) / 6, yb);
    g.lineTo(x + w / 2, yb - h);
    g.lineTo(x + ((k + 1) * w) / 6, yb);
    g.fill();
  }
  g.fillStyle = a;
  for (let k = 0; k < 6; k++) {
    g.beginPath();
    g.arc(x + w * 0.1 + (k * w * 0.8) / 5, yb - h * 0.35, w * 0.07, 0, Math.PI);
    g.fill();
  }
  g.fillStyle = mix(b, '#000000', 0.5);
  g.fillRect(x + w / 2 - 1, yb - h - 14, 2, 14);
}

/** A giant toadstool: a pale stalk and a spotted cap. */
function toadstool(g, x, yb, h, cap, stalk) {
  g.fillStyle = stalk;
  g.fillRect(x - h * 0.08, yb - h * 0.8, h * 0.16, h * 0.8);
  g.fillStyle = cap;
  g.beginPath();
  g.ellipse(x, yb - h * 0.8, h * 0.42, h * 0.26, 0, Math.PI, 0);
  g.fill();
  g.fillStyle = alpha('#ffffff', 0.85);
  for (let k = 0; k < 5; k++) {
    g.beginPath();
    g.arc(x - h * 0.28 + k * h * 0.14, yb - h * 0.86 - (k % 2) * h * 0.08, h * 0.035, 0, TAU);
    g.fill();
  }
}

// ---------------------------------------------------------------- themes

export const THEMES = {
  castlegate(P, rng) {
    const layers = [];
    layers.push(
      layer(120, 620, 0.04, 0.5, (g, dyn) => {
        // rolling green hills, the castle high on the biggest one
        const n = periodic(rng, 2, 3, 0.5);
        const fn = (x) => 330 - (0.5 + 0.5 * n(x / TW)) * 90 - Math.max(0, 1 - Math.abs(x - 1000) / 500) * 60;
        litColumns(g, fn, 620, { lit: mix(P.far, '#c8e0a0', 0.35), dark: mix(P.far, '#3a5a4a', 0.4), sunLeft: true, contrast: 1.2, smooth: 16 });
        castle(g, dyn, 1000, fn(1000) + 6, 0.7, mix(P.far, '#e8e0d0', 0.5), mix(P.far, '#5a4a6a', 0.3), 0, ['#c83a3a', '#3a6ab0', '#f0c030']);
        hazeOver(g, P.haze, 160, 620, 0.25, 0.35, 0);
      })
    );
    layers.push(
      layer(200, 640, 0.14, 0.6, (g, dyn) => {
        // the town wall with its gatehouse, the hill road, carts going up
        const fn = (x) => 392 + Math.sin(x * 0.004) * 4;
        ridge(g, fn, 640, P.mid);
        for (let x = 0; x < TW; x += 512) {
          wall(g, x, x + 380, 300, fn(x) + 2, mix(P.mid, '#c8c0a8', 0.45), 9);
          const t1 = tower(g, x + 20, fn(x), 40, 120, mix(P.mid, '#c8c0a8', 0.4), mix(P.mid, '#6a3a3a', 0.5), 0);
          const t2 = tower(g, x + 360, fn(x), 40, 120, mix(P.mid, '#c8c0a8', 0.4), mix(P.mid, '#6a3a3a', 0.5), 0);
          dyn.push({ type: 'ccFlag', x: t1.x, y: t1.y, s: 1, col: '#c83a3a', span: 60 });
          dyn.push({ type: 'ccFlag', x: t2.x, y: t2.y, s: 1, col: '#f0c030', span: 60 });
        }
        for (let k = 0; k < 3; k++) dyn.push({ type: 'ccCart', x: k * 680 + 120, y: 396, s: 0.9, vx: 10 + k * 3, span: 120 });
        hazeOver(g, P.haze, 260, 640, 0.1, 0.18, 100);
      })
    );
    layers.push(
      layer(260, 660, 0.4, 0.8, (g) => {
        // hedges and apple trees along the road
        const n = periodic(rng, 5, 3, 0.5);
        const fn = (x) => 414 - n(x / TW) * 8;
        ridge(g, fn, 660, P.near);
        const r = mulberry32(5);
        for (let x = 40; x < TW; x += 160 + r() * 120) tree(g, x, fn(x), 70 + r() * 40, mix(P.near, '#3a5a2a', 0.5), r, mix(P.near, '#8ab04a', 0.4));
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 40, 200, false, 0.85), birds: true };
  },

  joust(P, rng) {
    const layers = [];
    layers.push(
      layer(100, 620, 0.04, 0.5, (g, dyn) => {
        const n = periodic(rng, 2, 3, 0.5);
        const fn = (x) => 320 - (0.5 + 0.5 * n(x / TW)) * 60;
        litColumns(g, fn, 620, { lit: mix(P.far, '#c8e0a0', 0.3), dark: mix(P.far, '#3a5a4a', 0.35), sunLeft: false, contrast: 1, smooth: 18 });
        castle(g, dyn, 600, fn(600) + 10, 1, mix(P.far, '#f0e8d8', 0.55), mix(P.far, '#3a4a8a', 0.4), 0, ['#c83a3a', '#f0c030', '#3a6ab0', '#ffffff']);
        hazeOver(g, P.haze, 160, 620, 0.2, 0.3, 0);
      })
    );
    layers.push(
      layer(200, 640, 0.14, 0.6, (g, dyn) => {
        // a row of striped pavilions, a grandstand full of people, pennants everywhere
        const fn = () => 394;
        g.fillStyle = P.mid;
        g.fillRect(0, fn(), TW, 640 - fn());
        const cols = [['#c83a3a', '#f4ece0'], ['#3a6ab0', '#f0c030'], ['#2a8a5a', '#f4ece0'], ['#8a3ab0', '#f0c030']];
        for (let x = 30; x < TW; x += 256) {
          const [a, b] = cols[Math.floor(x / 256) % cols.length];
          pavilion(g, x, fn(), 90, 80, a, b);
          dyn.push({ type: 'ccPennant', x: x + 45, y: fn() - 94, s: 1, col: a, span: 40 });
        }
        // the grandstand
        for (let x = 140; x < TW; x += 1024) {
          g.fillStyle = mix(P.mid, '#5a4030', 0.6);
          g.fillRect(x, fn() - 50, 180, 50);
          for (let row = 0; row < 3; row++)
            for (let k = 0; k < 18; k++) {
              g.fillStyle = ['#c83a3a', '#3a6ab0', '#f0c030', '#f4ece0', '#2a8a5a'][(k + row * 2) % 5];
              g.beginPath();
              g.arc(x + 8 + k * 9.6, fn() - 44 + row * 14, 3.4, 0, TAU);
              g.fill();
            }
          g.fillStyle = '#c83a3a';
          g.fillRect(x - 6, fn() - 66, 192, 8);
        }
        dyn.push({ type: 'ccKnight', x: 300, y: fn() + 4, s: 1, vx: 40, col: '#c83a3a', span: 80 });
        dyn.push({ type: 'ccKnight', x: 1300, y: fn() + 4, s: 1, vx: -40, col: '#3a6ab0', span: 80 });
        hazeOver(g, P.haze, 260, 640, 0.08, 0.14, 100);
      })
    );
    layers.push(
      layer(300, 660, 0.4, 0.8, (g) => {
        // the tilt rail and the meadow grass
        const fn = (x) => 414 - Math.sin(x * 0.006) * 3;
        ridge(g, fn, 660, P.near);
        g.fillStyle = mix(P.near, '#c8a060', 0.6);
        g.fillRect(0, fn(0) - 34, TW, 6);
        for (let x = 0; x < TW; x += 60) g.fillRect(x, fn(x) - 34, 5, 34);
        g.fillStyle = alpha('#c83a3a', 0.8);
        for (let x = 0; x < TW; x += 120) g.fillRect(x + 10, fn(x) - 34, 40, 6);
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 7, 40, 200, false, 0.9), birds: true };
  },

  enchantedwood(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.04, 0.5, (g, dyn) => {
        // giant mossy trunks far back in the green mist
        g.fillStyle = mix(P.far, '#1a3a2a', 0.2);
        const r = mulberry32(9);
        for (let x = 0; x < TW; x += 90 + r() * 80) {
          const w = 30 + r() * 40;
          each(x, w, (xx) => {
            g.fillRect(xx - w / 2, 0, w, 620);
            g.beginPath();
            g.moveTo(xx - w / 2 - 20, 420);
            g.quadraticCurveTo(xx - w / 2, 360, xx - w / 2, 340);
            g.lineTo(xx + w / 2, 340);
            g.quadraticCurveTo(xx + w / 2, 360, xx + w / 2 + 20, 420);
            g.fill();
          });
        }
        for (let k = 0; k < 14; k++) dyn.push({ type: 'ccWisp', x: hash(k) * TW, y: 200 + hash(k * 3) * 180, s: 0.7, span: 30 });
        hazeOver(g, P.haze, 0, 620, 0.45, 0.55, 0);
      })
    );
    layers.push(
      layer(200, 640, 0.14, 0.6, (g, dyn) => {
        // toadstools as big as houses, a little door in one of them
        const n = periodic(rng, 3, 3, 0.5);
        const fn = (x) => 396 - n(x / TW) * 10;
        ridge(g, fn, 640, P.mid);
        const caps = ['#c83a3a', '#e86a2a', '#8a3ab0', '#c83a3a'];
        for (let x = 80; x < TW; x += 300) {
          const h = 90 + hash(x) * 80;
          toadstool(g, x, fn(x) + 2, h, mix(caps[Math.floor(x / 300) % 4], P.mid, 0.25), mix('#f4ecd8', P.mid, 0.3));
          if (Math.floor(x / 300) % 3 === 0) {
            g.fillStyle = '#ffd890';
            g.fillRect(x - 6, fn(x) - 20, 12, 18);
            dyn.push({ type: 'ccWisp', x: x + 20, y: fn(x) - h * 0.6, s: 1, span: 30 });
          }
        }
        hazeOver(g, P.haze, 220, 640, 0.18, 0.22, 0);
      })
    );
    layers.push(
      layer(250, 660, 0.4, 0.8, (g) => {
        // twisted roots and ferns close up
        const n = periodic(rng, 6, 3, 0.5);
        const fn = (x) => 416 - n(x / TW) * 10;
        ridge(g, fn, 660, P.near);
        g.strokeStyle = P.near;
        g.lineWidth = 8;
        for (let x = 60; x < TW; x += 240) {
          g.beginPath();
          g.moveTo(x, fn(x) + 4);
          g.bezierCurveTo(x + 20, fn(x) - 70, x + 90, fn(x) - 70, x + 110, fn(x + 110) + 4);
          g.stroke();
        }
        g.fillStyle = mix(P.near, '#5a8a3a', 0.4);
        for (let x = 0; x < TW; x += 14) {
          const h = 10 + hash(x) * 18;
          g.beginPath();
          g.moveTo(x, fn(x));
          g.quadraticCurveTo(x + 4, fn(x) - h, x + 12, fn(x) - h * 0.8);
          g.lineTo(x + 6, fn(x));
          g.fill();
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 0, 40, 100, true, 0), rays: true, fogAfter: { 1: { color: P.haze, y: 380, a: 0.3 } } };
  },

  moat(P, rng) {
    const layers = [];
    const W = 384;
    layers.push(
      layer(60, 620, 0.04, 0.5, (g, dyn) => {
        // the castle rising straight out of the water on the far side
        g.fillStyle = mix(P.far, '#3a3048', 0.2);
        g.fillRect(0, 300, TW, 90);
        for (let x = 200; x < TW; x += 1024) castle(g, dyn, x + 300, 300, 1.3, mix(P.far, '#6a5a6a', 0.3), mix(P.far, '#3a2a4a', 0.4), 0.6, ['#c83a3a', '#f0c030', '#3a6ab0']);
        // lit windows reflected below the waterline
        hazeOver(g, P.haze, 100, 620, 0.18, 0.3, 0);
      })
    );
    layers.push(
      layer(300, 640, 0.14, 0.6, (g, dyn) => {
        // lily pads glowing in the sunset light, swans gliding
        const r = mulberry32(31);
        for (let k = 0; k < 90; k++) {
          const x = r() * TW;
          const y = W + 4 + r() * 30;
          const s = 0.5 + ((y - W) / 30) * 0.8;
          each(x, 20, (xx) => {
            g.fillStyle = mix('#4a7a3a', P.haze, 0.3);
            g.beginPath();
            g.ellipse(xx, y, 9 * s, 3 * s, 0, 0.3, TAU - 0.3);
            g.lineTo(xx, y);
            g.fill();
            if (r() > 0.7) {
              g.fillStyle = '#f8a0c0';
              g.beginPath();
              g.arc(xx + 2, y - 2 * s, 2.4 * s, 0, TAU);
              g.fill();
            }
          });
        }
        for (let k = 0; k < 3; k++) dyn.push({ type: 'ccSwan', x: k * 700 + 300, y: W + 12 + k * 6, s: 1 + k * 0.2, vx: k % 2 ? -8 : 6, span: 60 });
      })
    );
    layers.push(
      layer(280, 660, 0.4, 0.8, (g) => {
        // reeds and bulrushes at the near edge of the moat
        const fn = (x) => 418 - Math.sin(x * 0.01) * 2;
        ridge(g, fn, 660, P.near);
        g.strokeStyle = P.near;
        g.lineWidth = 2;
        for (let x = 0; x < TW; x += 5) {
          // clumps of reeds with open water between them
          if (Math.sin(x * 0.011) + Math.sin(x * 0.027) < 0.6 || hash(x) < 0.3) continue;
          const h = 14 + hash(x * 3) * 36;
          g.beginPath();
          g.moveTo(x, fn(x));
          g.quadraticCurveTo(x + 4, fn(x) - h / 2, x + (hash(x) - 0.5) * 10, fn(x) - h);
          g.stroke();
          if (hash(x * 7) > 0.85) {
            g.fillStyle = mix(P.near, '#5a3a20', 0.5);
            g.fillRect(x - 2, fn(x) - h - 2, 4, 12);
          }
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 40, 200, false, 0.85), sea: { y: W }, birds: true };
  },

  greathall(P) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.04, 0.5, (g, dyn) => {
        // the far wall: stone, tall arched windows full of night, tapestries between them
        g.fillStyle = mix(P.far, '#3a2c22', 0.5);
        g.fillRect(0, 0, TW, 620);
        g.fillStyle = alpha('#000000', 0.15);
        for (let y = 0; y < 620; y += 22) for (let x = (y / 22) % 2 ? 0 : 24; x < TW; x += 48) g.fillRect(x, y, 1.4, 22);
        for (let y = 0; y < 620; y += 22) g.fillRect(0, y, TW, 1.4);
        for (let x = 0; x < TW; x += 256) {
          g.fillStyle = '#141a3a';
          g.beginPath();
          g.moveTo(x + 40, 330);
          g.lineTo(x + 40, 140);
          g.arc(x + 70, 140, 30, Math.PI, 0);
          g.lineTo(x + 100, 330);
          g.fill();
          g.fillStyle = mix(P.far, '#000000', 0.4);
          g.fillRect(x + 68, 110, 4, 220);
          g.fillRect(x + 40, 230, 60, 4);
          g.fillStyle = 'rgba(255,255,255,0.7)';
          for (let k = 0; k < 4; k++) g.fillRect(x + 48 + hash(x + k) * 44, 130 + hash(k * 3 + x) * 160, 1.6, 1.6);
          // a tapestry: a red cloth with a gold dragon-ish curl
          g.fillStyle = '#8a1e1e';
          g.fillRect(x + 140, 120, 80, 180);
          g.fillStyle = '#d8a030';
          g.fillRect(x + 140, 120, 80, 6);
          g.fillRect(x + 140, 294, 80, 6);
          // a gold chevron with three roundels, like a coat of arms
          g.strokeStyle = '#d8a030';
          g.lineWidth = 8;
          g.beginPath();
          g.moveTo(x + 150, 250);
          g.lineTo(x + 180, 200);
          g.lineTo(x + 210, 250);
          g.stroke();
          g.fillStyle = '#d8a030';
          for (const [cx, cy] of [[160, 160], [200, 160], [180, 270]]) {
            g.beginPath();
            g.arc(x + cx, cy, 8, 0, TAU);
            g.fill();
          }
          dyn.push({ type: 'ccTorch', x: x + 240, y: 200, s: 1, span: 40 });
        }
        hazeOver(g, P.haze, 0, 620, 0.2, 0.3, 0);
      })
    );
    layers.push(
      layer(160, 640, 0.14, 0.6, (g, dyn) => {
        // the great hearth, long tables with people at them, a dog under the table
        const fn = () => 396;
        g.fillStyle = P.mid;
        g.fillRect(0, fn(), TW, 640 - fn());
        for (let x = 100; x < TW; x += 1024) {
          g.fillStyle = mix(P.mid, '#6a5a4a', 0.4);
          g.fillRect(x, fn() - 170, 220, 170);
          g.fillStyle = mix(P.mid, '#8a7a6a', 0.4);
          g.fillRect(x - 14, fn() - 184, 248, 20);
          g.fillStyle = '#140a04';
          g.fillRect(x + 40, fn() - 110, 140, 110);
          dyn.push({ type: 'ccFire', x: x + 110, y: fn(), s: 1.6, span: 80 });
        }
        for (let x = 420; x < TW; x += 512) {
          g.fillStyle = mix(P.mid, '#7a5a3a', 0.5);
          g.fillRect(x, fn() - 36, 300, 8);
          g.fillRect(x + 10, fn() - 30, 6, 30);
          g.fillRect(x + 284, fn() - 30, 6, 30);
          for (let k = 0; k < 7; k++) {
            g.fillStyle = mix(P.mid, ['#8a2a2a', '#2a4a8a', '#4a6a2a', '#8a6a2a'][k % 4], 0.5);
            g.beginPath();
            g.arc(x + 24 + k * 42, fn() - 56, 9, 0, TAU);
            g.fill();
            g.fillRect(x + 16 + k * 42, fn() - 48, 16, 14);
          }
        }
        hazeOver(g, P.haze, 200, 640, 0.1, 0.16, 0);
      })
    );
    layers.push(
      layer(0, 660, 0.4, 0.8, (g) => {
        // big stone pillars and the arches between them, close to the camera
        for (let x = 0; x < TW; x += 512) {
          g.fillStyle = P.near;
          g.fillRect(x, 0, 60, 660);
          g.beginPath();
          g.moveTo(x + 60, 0);
          g.lineTo(x + 60, 90);
          g.quadraticCurveTo(x + 256, -40, x + 452, 90);
          g.lineTo(x + 452, 0);
          g.fill();
          g.fillStyle = alpha('#ffc870', 0.12);
          g.fillRect(x + 54, 0, 6, 660);
        }
      })
    );
    return { layers };
  },

  battlements(P, rng) {
    const layers = [];
    layers.push(
      layer(140, 620, 0.04, 0.5, (g) => {
        // dark hills, a village's lights far below, a river shining under the moon
        const n = periodic(rng, 2, 3, 0.5);
        const fn = (x) => 340 - (0.5 + 0.5 * n(x / TW)) * 80;
        ridge(g, fn, 620, P.far);
        const r = mulberry32(41);
        for (let k = 0; k < 400; k++) {
          const x = r() * TW;
          const y = fn(x) + 30 + r() * 120;
          g.fillStyle = r() > 0.3 ? '#ffd890' : '#ffffff';
          g.fillRect(x, y, 1.6, 1.6);
        }
        g.strokeStyle = alpha('#a8b8e0', 0.35);
        g.lineWidth = 3;
        g.beginPath();
        for (let x = 0; x <= TW; x += 20) g.lineTo(x, 470 + Math.sin(x * 0.004) * 30);
        g.stroke();
      })
    );
    layers.push(
      layer(100, 640, 0.14, 0.6, (g, dyn) => {
        // towers along the walls with lit windows, braziers burning on top
        const fn = () => 392;
        g.fillStyle = P.mid;
        g.fillRect(0, 330, TW, 640 - 330);
        wall(g, 0, TW, 330, 340, P.mid, 10);
        for (let x = 100; x < TW; x += 400) {
          const top = tower(g, x, fn(), 60, 200, mix(P.mid, '#3a3a5a', 0.2), mix(P.mid, '#1a1a2a', 0.3), 0.7);
          dyn.push({ type: 'ccFlag', x: top.x, y: top.y, s: 1.2, col: '#c83a3a', span: 60 });
          dyn.push({ type: 'ccFire', x: x + 140, y: 330, s: 0.9, span: 40 });
        }
        hazeOver(g, P.haze, 200, 640, 0.08, 0.12, 0);
      })
    );
    layers.push(
      layer(300, 660, 0.4, 0.8, (g) => {
        // crenellations right by the path
        wall(g, 0, TW, 386, 660, P.near, 18);
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 3, 40, 140, true, 0.3), stars: true };
  },
};

// ---------------------------------------------------------------- moving parts

export function dyn(ctx, d, x, y, t) {
  if (d.type === 'ccFlag') {
    // a pennant on a pole, snapping in the wind
    const s = d.s;
    ctx.fillStyle = '#2a2420';
    ctx.fillRect(x - 1 * s, y - 20 * s, 2 * s, 20 * s);
    ctx.fillStyle = d.col;
    ctx.beginPath();
    ctx.moveTo(x + s, y - 20 * s);
    for (let j = 0; j <= 5; j++) ctx.lineTo(x + s + j * 5 * s, y - 20 * s + j * 0.8 * s + Math.sin(t * 6 + j + x) * 1.6 * s);
    ctx.lineTo(x + s, y - 12 * s);
    ctx.fill();
    return true;
  }
  if (d.type === 'ccPennant') {
    // a long swallow-tailed streamer from the tent pole
    const s = d.s;
    ctx.fillStyle = d.col;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let j = 0; j <= 6; j++) ctx.lineTo(x + j * 6 * s, y + Math.sin(t * 5 + j * 0.8 + x) * 2.4 * s);
    for (let j = 6; j >= 0; j--) ctx.lineTo(x + j * 6 * s - (j === 6 ? 6 : 0), y + 6 * s + Math.sin(t * 5 + j * 0.8 + x) * 2.4 * s);
    ctx.fill();
    return true;
  }
  if (d.type === 'ccCart') {
    // an ox pulling a hay cart up the hill road
    const s = d.s;
    const bob = Math.sin(t * 4) * 0.8 * s;
    ctx.fillStyle = '#6a4a2a';
    ctx.fillRect(x - 30 * s, y - 18 * s + bob, 40 * s, 10 * s);
    ctx.fillStyle = '#e8c860';
    ctx.beginPath();
    ctx.ellipse(x - 10 * s, y - 22 * s + bob, 22 * s, 12 * s, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    for (const wx of [-24, 2]) {
      ctx.beginPath();
      ctx.arc(x + wx * s, y - 6 * s, 6 * s, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#8a6a4a';
    ctx.fillRect(x + 16 * s, y - 20 * s + bob, 22 * s, 11 * s);
    ctx.fillRect(x + 34 * s, y - 24 * s + bob, 8 * s, 8 * s);
    for (let k = 0; k < 4; k++) ctx.fillRect(x + (18 + k * 5) * s, y - 10 * s, 2 * s, (8 + Math.sin(t * 8 + k) * 2) * s);
    return true;
  }
  if (d.type === 'ccKnight') {
    // a knight on a horse in a bright caparison, trotting along the lists
    const s = d.s;
    const dir = d.vx < 0 ? -1 : 1;
    const bob = Math.abs(Math.sin(t * 9)) * 3 * s;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.fillStyle = '#3a2a20';
    for (let k = 0; k < 4; k++) ctx.fillRect((-14 + k * 9) * s, -14 * s, 3 * s, (14 + Math.sin(t * 9 + k * 1.6) * 3) * s);
    ctx.fillStyle = d.col;
    ctx.beginPath();
    ctx.ellipse(0, -22 * s - bob, 22 * s, 10 * s, 0, 0, TAU);
    ctx.fill();
    ctx.fillRect(-22 * s, -22 * s - bob, 44 * s, 10 * s);
    ctx.fillStyle = '#3a2a20';
    ctx.fillRect(18 * s, -40 * s - bob, 7 * s, 18 * s);
    ctx.fillRect(18 * s, -40 * s - bob, 14 * s, 6 * s);
    ctx.fillStyle = '#c8c8d0';
    ctx.fillRect(-4 * s, -50 * s - bob, 10 * s, 20 * s);
    ctx.beginPath();
    ctx.arc(1 * s, -54 * s - bob, 6 * s, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f4ece0';
    ctx.fillRect(4 * s, -44 * s - bob, 50 * s, 3 * s);
    ctx.restore();
    return true;
  }
  if (d.type === 'ccWisp') {
    // a little floating light, bobbing and pulsing
    const yy = y + Math.sin(t * 1.3 + d.x) * 8;
    const xx = x + Math.cos(t * 0.9 + d.x) * 10;
    const a = 0.5 + 0.5 * Math.sin(t * 3 + d.x);
    const g = ctx.createRadialGradient(xx, yy, 0, xx, yy, 14 * d.s);
    g.addColorStop(0, `rgba(230,255,200,${0.9 * a})`);
    g.addColorStop(1, 'rgba(230,255,200,0)');
    ctx.fillStyle = g;
    ctx.fillRect(xx - 14 * d.s, yy - 14 * d.s, 28 * d.s, 28 * d.s);
    return true;
  }
  if (d.type === 'ccSwan') {
    // a swan gliding along the moat, neck curved, ripples behind it
    const s = d.s;
    const dir = d.vx < 0 ? -1 : 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.fillStyle = '#f8f4ec';
    ctx.beginPath();
    ctx.ellipse(0, -3 * s, 10 * s, 4.4 * s, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#f8f4ec';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(6 * s, -4 * s);
    ctx.quadraticCurveTo(12 * s, -10 * s, 8 * s, -16 * s);
    ctx.stroke();
    ctx.fillStyle = '#f08a2a';
    ctx.fillRect(8 * s, -17 * s, 4 * s, 1.6 * s);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    for (let k = 1; k < 4; k++) ctx.fillRect(-10 * s - k * 8 * s, 1 * s, 6 * s, 0.8 * s);
    ctx.restore();
    return true;
  }
  if (d.type === 'ccFire') {
    // flames in a hearth or a brazier, flickering
    const s = d.s;
    const glowG = ctx.createRadialGradient(x, y - 14 * s, 0, x, y - 14 * s, 60 * s);
    glowG.addColorStop(0, 'rgba(255,170,80,0.45)');
    glowG.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = glowG;
    ctx.fillRect(x - 60 * s, y - 74 * s, 120 * s, 120 * s);
    if (d.s < 1.2) {
      ctx.fillStyle = '#2a2a30';
      ctx.fillRect(x - 10 * s, y - 6 * s, 20 * s, 6 * s);
      ctx.fillRect(x - 2 * s, y - 2 * s, 4 * s, 14 * s);
    }
    for (let k = 0; k < 5; k++) {
      const f = fract(t * 1.6 + k / 5);
      const fx = x + Math.sin(k * 2.3 + t * 3) * 6 * s;
      ctx.fillStyle = k % 2 ? 'rgba(255,200,80,0.85)' : 'rgba(255,110,40,0.8)';
      ctx.beginPath();
      ctx.ellipse(fx, y - 8 * s - f * 22 * s, (6 - f * 4) * s, (10 - f * 5) * s, 0, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'ccTorch') {
    // a torch in an iron bracket on the wall
    ctx.fillStyle = '#2a2420';
    ctx.fillRect(x - 2, y, 4, 18);
    ctx.fillRect(x - 6, y + 16, 12, 3);
    const a = 0.8 + Math.sin(t * 11 + d.x) * 0.2;
    const g = ctx.createRadialGradient(x, y - 4, 0, x, y - 4, 50);
    g.addColorStop(0, `rgba(255,190,100,${0.45 * a})`);
    g.addColorStop(1, 'rgba(255,190,100,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 50, y - 54, 100, 100);
    ctx.fillStyle = '#ffb040';
    ctx.beginPath();
    ctx.ellipse(x, y - 4 - Math.sin(t * 13) * 1.4, 4, 8 * a, 0, 0, TAU);
    ctx.fill();
    return true;
  }
  return false;
}
