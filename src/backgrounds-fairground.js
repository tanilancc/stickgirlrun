// Chapter 18 backgrounds: Fairground. The gates in the morning, the steam gallopers at noon, the back
// of the big top in the afternoon, the wooden coaster at sunset, the hall of mirrors and the fireworks
// over the big wheel at night. Wheels, carousels, coaster cars, balloons, acrobats, neon and bulbs
// move, drawn each frame by dyn below.

import { TW, periodic, layer, ridge, hazeOver, cloudLayer, tree } from './backgrounds.js';
import { hash, mulberry32 } from './rng.js';
import { mix, alpha, TAU, fract } from './util.js';

const CANDY = ['#e84a6a', '#f0c030', '#3a9ae0', '#5ac86a', '#ff8a3a', '#a85ad8'];

// ---------------------------------------------------------------- silhouettes

/** A striped stall with a scalloped awning and a counter. */
function stall(g, x, yb, w, h, a, b, body, lit) {
  g.fillStyle = body;
  g.fillRect(x, yb - h, w, h);
  g.fillStyle = lit;
  g.fillRect(x + 6, yb - h + 12, w - 12, h * 0.4);
  const n = 6;
  for (let k = 0; k < n; k++) {
    g.fillStyle = k % 2 ? a : b;
    g.fillRect(x - 4 + (k * (w + 8)) / n, yb - h - 14, (w + 8) / n + 0.5, 14);
    g.beginPath();
    g.arc(x - 4 + ((k + 0.5) * (w + 8)) / n, yb - h, (w + 8) / n / 2, 0, Math.PI);
    g.fill();
  }
  g.fillStyle = mix(body, '#000000', 0.3);
  g.fillRect(x - 2, yb - h * 0.45, w + 4, 5);
}

/** A helter-skelter: a tall striped tower with a slide wound round it. */
function helter(g, x, yb, h, a, b, slide) {
  const w = h * 0.22;
  for (let k = 0; k < 8; k++) {
    g.fillStyle = k % 2 ? a : b;
    const y0 = yb - (k + 1) * (h / 8);
    const s0 = 1 - (k / 8) * 0.35;
    const s1 = 1 - ((k + 1) / 8) * 0.35;
    g.beginPath();
    g.moveTo(x - (w / 2) * s0, y0 + h / 8);
    g.lineTo(x - (w / 2) * s1, y0);
    g.lineTo(x + (w / 2) * s1, y0);
    g.lineTo(x + (w / 2) * s0, y0 + h / 8);
    g.fill();
  }
  g.fillStyle = a;
  g.beginPath();
  g.moveTo(x - w * 0.4, yb - h);
  g.lineTo(x, yb - h - w * 0.9);
  g.lineTo(x + w * 0.4, yb - h);
  g.fill();
  g.strokeStyle = slide;
  g.lineWidth = Math.max(2, h * 0.025);
  g.beginPath();
  for (let k = 0; k <= 60; k++) {
    const f = k / 60;
    const yy = yb - h * (1 - f) + 2;
    const ww = (w / 2) * (1 - (1 - f) * 0.35) + 6;
    g.lineTo(x + Math.sin(f * TAU * 3) * ww, yy);
  }
  g.stroke();
}

/** A circus tent: striped canvas, a scalloped skirt and flags on the king poles. */
function bigTop(g, dyn, x, yb, w, h, a, b) {
  const n = 12;
  for (let k = 0; k < n; k++) {
    g.fillStyle = k % 2 ? a : b;
    g.beginPath();
    g.moveTo(x + (k * w) / n, yb - h * 0.45);
    g.quadraticCurveTo(x + w * 0.3 + (k * w * 0.4) / n, yb - h * 0.75, x + w * 0.35 + (k * w * 0.3) / n, yb - h);
    g.lineTo(x + w * 0.35 + ((k + 1) * w * 0.3) / n, yb - h);
    g.quadraticCurveTo(x + w * 0.3 + ((k + 1) * w * 0.4) / n, yb - h * 0.75, x + ((k + 1) * w) / n, yb - h * 0.45);
    g.fill();
  }
  for (let k = 0; k < n; k++) {
    g.fillStyle = k % 2 ? b : a;
    g.fillRect(x + (k * w) / n, yb - h * 0.45, w / n + 0.5, h * 0.45);
  }
  g.fillStyle = a;
  for (let k = 0; k < n; k++) {
    g.beginPath();
    g.arc(x + ((k + 0.5) * w) / n, yb - h * 0.45, w / n / 2, 0, Math.PI);
    g.fill();
  }
  g.fillStyle = mix(a, '#000000', 0.55);
  g.beginPath();
  g.moveTo(x + w * 0.44, yb);
  g.lineTo(x + w * 0.5, yb - h * 0.3);
  g.lineTo(x + w * 0.56, yb);
  g.fill();
  for (const f of [0.38, 0.62]) {
    g.fillStyle = '#3a2a20';
    g.fillRect(x + w * f - 1.5, yb - h - 26, 3, 30);
    dyn.push({ type: 'fgFlag', x: x + w * f, y: yb - h - 26, s: 1.2, col: CANDY[Math.floor(f * 10) % CANDY.length], span: 40 });
  }
}

/** A wooden coaster: a track along fn with a lattice of supports below it. */
function coasterFrame(g, fn, x0, x1, yb, col, track) {
  g.strokeStyle = col;
  g.lineWidth = 1.4;
  for (let x = x0; x <= x1; x += 26) {
    const y = fn(x);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x, yb);
    g.stroke();
    for (let yy = y + 26; yy < yb; yy += 26) {
      g.beginPath();
      g.moveTo(x, yy - 26);
      g.lineTo(x + 26, yy);
      g.moveTo(x, yy);
      g.lineTo(x + 26, yy);
      g.stroke();
    }
  }
  g.strokeStyle = track;
  g.lineWidth = 4;
  g.beginPath();
  for (let x = x0; x <= x1; x += 6) g.lineTo(x, fn(x));
  g.stroke();
}

// ---------------------------------------------------------------- themes

export const THEMES = {
  fairgates(P, rng) {
    const layers = [];
    layers.push(
      layer(60, 620, 0.04, 0.5, (g, dyn) => {
        // the rides beyond the gates: a big wheel, a helter-skelter, the coaster's first hill
        const fn = () => 392;
        g.fillStyle = P.far;
        g.fillRect(0, fn(), TW, 620 - fn());
        for (let x = 300; x < TW; x += 1024) {
          dyn.push({ type: 'fgWheel', x, y: fn() - 150, r: 130, s: 1, col: mix(P.far, '#ffffff', 0.4), lit: false, span: 150 });
          helter(g, x + 400, fn(), 180, mix(P.far, '#e84a6a', 0.45), mix(P.far, '#ffffff', 0.45), mix(P.far, '#f0c030', 0.4));
          coasterFrame(g, (xx) => fn() - 60 - Math.max(0, Math.sin(((xx - x - 520) / 360) * Math.PI)) * 110, x + 520, x + 880, fn(), mix(P.far, '#ffffff', 0.25), mix(P.far, '#c83a3a', 0.4));
        }
        hazeOver(g, P.haze, 100, 620, 0.25, 0.35, 0);
      })
    );
    layers.push(
      layer(160, 640, 0.14, 0.6, (g, dyn) => {
        // the gate arch with its sign of bulbs, ticket booths, balloons tied to the railings
        const fn = () => 396;
        g.fillStyle = P.mid;
        g.fillRect(0, fn(), TW, 640 - fn());
        for (let x = 100; x < TW; x += 1024) {
          g.fillStyle = mix(P.mid, '#c83a3a', 0.55);
          g.fillRect(x, fn() - 200, 20, 200);
          g.fillRect(x + 340, fn() - 200, 20, 200);
          g.beginPath();
          g.moveTo(x - 10, fn() - 200);
          g.quadraticCurveTo(x + 180, fn() - 290, x + 370, fn() - 200);
          g.lineTo(x + 370, fn() - 170);
          g.quadraticCurveTo(x + 180, fn() - 250, x - 10, fn() - 170);
          g.fill();
          dyn.push({ type: 'fgBulbs', x, y: fn() - 200, w: 360, arc: 80, n: 26, s: 1, span: 400 });
          for (let k = 0; k < 3; k++) stall(g, x + 420 + k * 170, fn(), 120, 70, CANDY[k * 2], '#ffffff', mix(P.mid, '#5a4030', 0.4), '#ffe8b0');
        }
        g.fillStyle = mix(P.mid, '#2a2a2a', 0.5);
        g.fillRect(0, fn() - 30, TW, 3);
        for (let x = 0; x < TW; x += 24) g.fillRect(x, fn() - 30, 2, 30);
        for (let k = 0; k < 8; k++) dyn.push({ type: 'fgBalloon', x: k * 256 + 60, y: fn() - 30, s: 1, col: CANDY[k % CANDY.length], span: 30 });
        hazeOver(g, P.haze, 200, 640, 0.08, 0.14, 100);
      })
    );
    layers.push(
      layer(260, 660, 0.4, 0.8, (g) => {
        // clipped hedges and lamp posts along the approach
        const fn = (x) => 414 - Math.sin(x * 0.005) * 2;
        ridge(g, fn, 660, P.near);
        g.fillStyle = mix(P.near, '#3a6a3a', 0.4);
        for (let x = 0; x < TW; x += 120) {
          g.beginPath();
          g.ellipse(x + 60, fn(x) - 14, 50, 22, 0, Math.PI, 0);
          g.fill();
        }
        g.fillStyle = P.near;
        for (let x = 0; x < TW; x += 360) {
          g.fillRect(x, fn(x) - 110, 5, 110);
          g.fillRect(x - 8, fn(x) - 116, 21, 8);
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 40, 200, false, 0.85), birds: true };
  },


  gallopers(P, rng) {
    const layers = [];
    layers.push(
      layer(60, 620, 0.04, 0.5, (g, dyn) => {
        // more rides behind: a chair-swing ride spinning out, a helter-skelter, the big wheel
        const fn = () => 392;
        g.fillStyle = P.far;
        g.fillRect(0, fn(), TW, 620 - fn());
        for (let x = 200; x < TW; x += 1024) {
          helter(g, x, fn(), 200, mix(P.far, '#3a9ae0', 0.4), mix(P.far, '#ffffff', 0.45), mix(P.far, '#f0c030', 0.4));
          g.fillStyle = mix(P.far, '#ffffff', 0.3);
          g.fillRect(x + 340, fn() - 180, 10, 180);
          dyn.push({ type: 'fgSwings', x: x + 345, y: fn() - 180, s: 1, span: 120 });
          dyn.push({ type: 'fgWheel', x: x + 720, y: fn() - 160, r: 120, s: 1, col: mix(P.far, '#ffffff', 0.4), lit: false, span: 140 });
        }
        hazeOver(g, P.haze, 100, 620, 0.25, 0.35, 0);
      })
    );
    layers.push(
      layer(120, 640, 0.14, 0.6, (g, dyn) => {
        // the gallopers themselves: a gold and red canopy, horses rising and falling
        const fn = () => 396;
        g.fillStyle = P.mid;
        g.fillRect(0, fn(), TW, 640 - fn());
        for (let x = 280; x < TW; x += 1024) dyn.push({ type: 'fgCarousel', x, y: fn(), w: 420, s: 1, span: 240 });
        for (let x = 800; x < TW; x += 1024) for (let k = 0; k < 2; k++) stall(g, x + k * 160, fn(), 120, 70, CANDY[k + 1], '#ffffff', mix(P.mid, '#5a4030', 0.4), '#ffe8b0');
        hazeOver(g, P.haze, 260, 640, 0.06, 0.12, 100);
      })
    );
    layers.push(
      layer(200, 660, 0.4, 0.8, (g) => {
        // bunting strung between poles, close up
        const fn = () => 414;
        g.fillStyle = P.near;
        g.fillRect(0, fn(), TW, 660 - fn());
        for (let x = 0; x < TW; x += 512) {
          g.fillRect(x, fn() - 200, 6, 200);
          for (let k = 0; k < 16; k++) {
            const f = (k + 0.5) / 16;
            const bx = x + 3 + f * 512;
            const by = fn() - 196 + Math.sin(f * Math.PI) * 50;
            g.fillStyle = CANDY[k % CANDY.length];
            g.beginPath();
            g.moveTo(bx - 9, by);
            g.lineTo(bx + 9, by);
            g.lineTo(bx, by + 18);
            g.fill();
          }
          g.fillStyle = P.near;
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 40, 180, false, 0.9), birds: true };
  },

  bigtop(P, rng) {
    const layers = [];
    layers.push(
      layer(160, 620, 0.04, 0.5, (g) => {
        // green hills and a line of trees behind the showground
        const n = periodic(rng, 2, 3, 0.5);
        const fn = (x) => 360 - (0.5 + 0.5 * n(x / TW)) * 60;
        ridge(g, fn, 620, P.far);
        const r = mulberry32(5);
        for (let x = 0; x < TW; x += 40 + r() * 60) tree(g, x, fn(x) + 6, 18 + r() * 14, mix(P.far, '#4a6a4a', 0.35), r);
        hazeOver(g, P.haze, 200, 620, 0.25, 0.35, 0);
      })
    );
    layers.push(
      layer(60, 640, 0.14, 0.6, (g, dyn) => {
        // the big top, the circus wagons, an acrobat practising on a high wire
        const fn = () => 396;
        g.fillStyle = P.mid;
        g.fillRect(0, fn(), TW, 640 - fn());
        for (let x = 150; x < TW; x += 1024) {
          bigTop(g, dyn, x, fn(), 520, 260, '#c83a3a', '#f4ece0');
          for (let k = 0; k < 2; k++) {
            const wx = x + 600 + k * 170;
            g.fillStyle = ['#2a6ab0', '#5a8a3a'][k];
            g.fillRect(wx, fn() - 70, 140, 56);
            g.fillStyle = '#f0c030';
            g.fillRect(wx, fn() - 70, 140, 6);
            g.fillRect(wx + 20, fn() - 54, 30, 20);
            g.fillStyle = '#2a1a14';
            for (const wxx of [wx + 24, wx + 116]) {
              g.beginPath();
              g.arc(wxx, fn() - 12, 12, 0, TAU);
              g.fill();
            }
          }
        }
        for (let x = 900; x < TW; x += 1024) {
          g.fillStyle = mix(P.mid, '#2a2a2a', 0.5);
          g.fillRect(x - 2, fn() - 140, 4, 140);
          g.fillRect(x + 158, fn() - 140, 4, 140);
          g.fillRect(x, fn() - 140, 160, 1.4);
          dyn.push({ type: 'fgAcrobat', x, y: fn() - 140, w: 160, s: 1, span: 180 });
        }
        hazeOver(g, P.haze, 260, 640, 0.06, 0.12, 100);
      })
    );
    layers.push(
      layer(280, 660, 0.4, 0.8, (g, dyn) => {
        // guy ropes and pegs, a juggler on a box
        const fn = (x) => 414 - Math.sin(x * 0.006) * 3;
        ridge(g, fn, 660, P.near);
        g.strokeStyle = mix(P.near, '#d8c8a8', 0.4);
        g.lineWidth = 1.4;
        for (let x = 0; x < TW; x += 140) {
          g.beginPath();
          g.moveTo(x, fn(x) - 120);
          g.lineTo(x + 90, fn(x + 90));
          g.stroke();
        }
        for (let x = 400; x < TW; x += 1024) {
          g.fillStyle = mix(P.near, '#c83a3a', 0.5);
          g.fillRect(x - 14, fn(x) - 20, 28, 20);
          dyn.push({ type: 'fgJuggler', x, y: fn(x) - 20, s: 1, span: 40 });
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 40, 200, false, 0.85), birds: true };
  },

  coaster(P, rng) {
    const layers = [];
    const track = (x) => 380 - Math.max(0, Math.sin((x / TW) * TAU * 2)) * 220 - Math.max(0, Math.sin((x / TW) * TAU * 5 + 1)) * 40;
    layers.push(
      layer(160, 620, 0.04, 0.5, (g) => {
        // the town and the pier behind, in the sunset haze
        const fn = () => 380;
        g.fillStyle = P.far;
        g.fillRect(0, fn(), TW, 620 - fn());
        const r = mulberry32(9);
        for (let x = 0; x < TW; x += 30 + r() * 40) {
          const h = 20 + r() * 50;
          g.fillRect(x, fn() - h, 24 + r() * 20, h);
        }
        hazeOver(g, P.haze, 200, 620, 0.3, 0.4, 0);
      })
    );
    layers.push(
      layer(100, 640, 0.14, 0.6, (g, dyn) => {
        // the coaster: a long wooden structure with two big drops, cars racing over it
        const yb = 396;
        g.fillStyle = P.mid;
        g.fillRect(0, yb, TW, 640 - yb);
        coasterFrame(g, track, 0, TW, yb, mix(P.mid, '#e8d8c0', 0.3), mix(P.mid, '#c83a3a', 0.5));
        for (let k = 0; k < 2; k++) dyn.push({ type: 'fgCoasterCar', x: 0, y: 0, phase: k * 0.5, track, s: 1, span: TW });
        hazeOver(g, P.haze, 200, 640, 0.06, 0.12, 100);
      })
    );
    layers.push(
      layer(120, 660, 0.4, 0.8, (g) => {
        // the great timber legs of the coaster right by the path
        const fn = () => 414;
        g.fillStyle = P.near;
        g.fillRect(0, fn(), TW, 660 - fn());
        for (let x = 0; x < TW; x += 256) {
          g.fillRect(x, 120, 14, fn() - 120);
          g.fillRect(x + 120, 160, 14, fn() - 160);
          g.save();
          g.beginPath();
          g.rect(x, 120, 134, fn() - 120);
          g.clip();
          g.strokeStyle = P.near;
          g.lineWidth = 6;
          g.beginPath();
          g.moveTo(x, 160);
          g.lineTo(x + 134, fn());
          g.moveTo(x + 134, 180);
          g.lineTo(x, fn() - 60);
          g.stroke();
          g.restore();
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 40, 200, true, 0.8), birds: true };
  },

  mirrormaze(P) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.04, 0.5, (g, dyn) => {
        // the funhouse wall: neon signs, swirls, painted stars
        g.fillStyle = mix(P.far, '#2a1a4a', 0.3);
        g.fillRect(0, 0, TW, 620);
        g.fillStyle = alpha('#ffffff', 0.04);
        for (let x = 0; x < TW; x += 64) g.fillRect(x, 0, 32, 620);
        for (let x = 120; x < TW; x += 512) {
          dyn.push({ type: 'fgNeon', x, y: 120, w: 220, h: 70, col: ['#ff5ab8', '#5ae0ff', '#ffd040', '#8aff6a'][Math.floor(x / 512) % 4], s: 1, span: 240 });
          dyn.push({ type: 'fgSpiral', x: x + 380, y: 180, r: 60, s: 1, span: 70 });
        }
        hazeOver(g, P.haze, 0, 620, 0.15, 0.25, 0);
      })
    );
    layers.push(
      layer(120, 640, 0.14, 0.6, (g, dyn) => {
        // a row of tall arched mirrors, each with a wobbly reflection of the room
        const fn = () => 396;
        g.fillStyle = P.mid;
        g.fillRect(0, fn(), TW, 640 - fn());
        for (let x = 40; x < TW; x += 170) {
          g.fillStyle = '#d8a030';
          g.beginPath();
          g.moveTo(x - 6, fn());
          g.lineTo(x - 6, fn() - 190);
          g.arc(x + 55, fn() - 190, 61, Math.PI, 0);
          g.lineTo(x + 116, fn());
          g.fill();
          const mg = g.createLinearGradient(x, fn() - 240, x + 110, fn());
          mg.addColorStop(0, '#a8b8d8');
          mg.addColorStop(0.5, '#e8eef8');
          mg.addColorStop(1, '#8a98b8');
          g.fillStyle = mg;
          g.beginPath();
          g.moveTo(x, fn());
          g.lineTo(x, fn() - 190);
          g.arc(x + 55, fn() - 190, 55, Math.PI, 0);
          g.lineTo(x + 110, fn());
          g.fill();
          dyn.push({ type: 'fgReflect', x: x + 55, y: fn() - 10, s: 1, k: Math.floor(x / 170) % 3, span: 60 });
        }
      })
    );
    layers.push(
      layer(0, 660, 0.4, 0.8, (g) => {
        // striped pillars and a scalloped pelmet across the top
        for (let x = 0; x < TW; x += 400) {
          for (let y = 0; y < 660; y += 40) {
            g.fillStyle = (y / 40) % 2 ? '#e84a8a' : '#f4ece0';
            g.fillRect(x, y, 34, 40);
          }
          g.fillStyle = alpha('#000000', 0.35);
          g.fillRect(x + 26, 0, 8, 660);
        }
        for (let x = 0; x < TW; x += 40) {
          g.fillStyle = (x / 40) % 2 ? '#a83ad8' : '#ffd040';
          g.fillRect(x, 0, 40, 30);
          g.beginPath();
          g.arc(x + 20, 30, 20, 0, Math.PI);
          g.fill();
        }
      })
    );
    return { layers };
  },

  fireworknight(P, rng) {
    const layers = [];
    const W = 386;
    layers.push(
      layer(100, W + 2, 0.04, 0.5, (g, dyn) => {
        // the big wheel lit up at the end of the pier, the pier lights stretching out over the sea
        g.fillStyle = mix(P.far, '#000000', 0.2);
        g.fillRect(0, W - 26, TW, 8);
        for (let x = 0; x < TW; x += 40) g.fillRect(x, W - 20, 4, 22);
        for (let x = 600; x < TW + 600; x += 2048) dyn.push({ type: 'fgWheel', x: x % TW, y: W - 180, r: 150, s: 1, col: '#f4ece0', lit: true, span: 170 });
        dyn.push({ type: 'fgBulbs', x: 0, y: W - 26, w: TW, arc: 0, n: 90, s: 1, span: TW });
      })
    );
    layers.push(
      layer(160, 640, 0.14, 0.6, (g, dyn) => {
        // stalls with their bulbs on, a carousel glowing
        const fn = () => 398;
        g.fillStyle = P.mid;
        g.fillRect(0, fn(), TW, 640 - fn());
        for (let x = 60; x < TW; x += 512) {
          stall(g, x, fn(), 130, 76, '#c83a3a', '#f0c030', mix(P.mid, '#3a2a20', 0.5), '#ffe0a0');
          dyn.push({ type: 'fgBulbs', x: x - 4, y: fn() - 90, w: 138, arc: 0, n: 10, s: 1, span: 150 });
          stall(g, x + 180, fn(), 110, 70, '#3a6ab0', '#ffffff', mix(P.mid, '#3a2a20', 0.5), '#ffe0a0');
        }
        for (let x = 400; x < TW; x += 1024) dyn.push({ type: 'fgCarousel', x, y: fn(), w: 300, s: 1, lit: true, span: 180 });
      })
    );
    layers.push(
      layer(300, 660, 0.4, 0.8, (g, dyn) => {
        // the pier railing, a lamp on every post
        const fn = () => 414;
        g.fillStyle = P.near;
        g.fillRect(0, fn(), TW, 660 - fn());
        g.fillRect(0, fn() - 34, TW, 4);
        g.fillRect(0, fn() - 18, TW, 3);
        for (let x = 0; x < TW; x += 128) {
          g.fillRect(x, fn() - 70, 5, 70);
          dyn.push({ type: 'fgLamp', x: x + 2, y: fn() - 76, s: 1, span: 30 });
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 3, 40, 140, true, 0.3), sea: { y: W }, stars: true, fireworks: true };
  },
};

// ---------------------------------------------------------------- moving parts

export function dyn(ctx, d, x, y, t) {
  const s = d.s;
  if (d.type === 'fgWheel') {
    // a big wheel turning slowly, its gondolas hanging level, lit at night
    const r = d.r;
    const a0 = t * 0.12;
    ctx.strokeStyle = d.col;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.9, 0, TAU);
    ctx.stroke();
    for (let k = 0; k < 16; k++) {
      const a = a0 + (k * TAU) / 16;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.5, y + r + 30);
    ctx.lineTo(x, y);
    ctx.lineTo(x + r * 0.5, y + r + 30);
    ctx.stroke();
    for (let k = 0; k < 16; k++) {
      const a = a0 + (k * TAU) / 16;
      const gx = x + Math.cos(a) * r;
      const gy = y + Math.sin(a) * r;
      ctx.fillStyle = CANDY[k % CANDY.length];
      ctx.fillRect(gx - 6, gy + 2, 12, 10);
      if (d.lit) {
        ctx.fillStyle = `rgba(255,230,160,${0.6 + 0.4 * Math.sin(t * 4 + k)})`;
        ctx.fillRect(gx - 1.5, gy - 1.5, 3, 3);
      }
    }
    if (d.lit) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 1.3);
      g.addColorStop(0, 'rgba(255,200,140,0.18)');
      g.addColorStop(1, 'rgba(255,200,140,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6);
    }
    return true;
  }
  if (d.type === 'fgBulbs') {
    // a string of bulbs, chasing on and off
    for (let k = 0; k < d.n; k++) {
      const f = d.n > 1 ? k / (d.n - 1) : 0;
      const bx = x + f * d.w;
      const by = y - Math.sin(f * Math.PI) * d.arc;
      const on = fract(t * 1.5 - k / 6) < 0.6;
      ctx.fillStyle = on ? '#fff0b0' : 'rgba(255,220,160,0.35)';
      ctx.beginPath();
      ctx.arc(bx, by, 2.4 * s, 0, TAU);
      ctx.fill();
      if (on) {
        ctx.fillStyle = 'rgba(255,220,140,0.2)';
        ctx.beginPath();
        ctx.arc(bx, by, 6 * s, 0, TAU);
        ctx.fill();
      }
    }
    return true;
  }
  if (d.type === 'fgBalloon') {
    // a balloon tied to the rail, bobbing
    const bx = x + Math.sin(t * 1.3 + d.x) * 4;
    const by = y - 50 + Math.sin(t * 1.7 + d.x) * 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 4, y - 25, bx, by + 10);
    ctx.stroke();
    ctx.fillStyle = d.col;
    ctx.beginPath();
    ctx.ellipse(bx, by, 9 * s, 11 * s, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.ellipse(bx - 3 * s, by - 4 * s, 2.4 * s, 3.4 * s, -0.4, 0, TAU);
    ctx.fill();
    return true;
  }
  if (d.type === 'fgFlag') {
    ctx.fillStyle = d.col;
    ctx.beginPath();
    ctx.moveTo(x + 1, y);
    for (let j = 0; j <= 5; j++) ctx.lineTo(x + 1 + j * 5 * s, y + j * 0.8 * s + Math.sin(t * 6 + j + x) * 1.6 * s);
    ctx.lineTo(x + 1, y + 9 * s);
    ctx.fill();
    return true;
  }
  if (d.type === 'fgSwings') {
    // chair-swing ride: a spinning top, chairs flung out on chains
    const a0 = t * 1.4;
    ctx.fillStyle = '#e84a6a';
    ctx.beginPath();
    ctx.moveTo(x - 60, y + 10);
    ctx.lineTo(x, y - 20);
    ctx.lineTo(x + 60, y + 10);
    ctx.fill();
    ctx.strokeStyle = 'rgba(240,240,240,0.7)';
    ctx.lineWidth = 1;
    for (let k = 0; k < 10; k++) {
      const a = a0 + (k * TAU) / 10;
      const cx = x + Math.cos(a) * 95;
      const depth = Math.sin(a);
      const cy = y + 70 + depth * 6;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 55, y + 8);
      ctx.lineTo(cx, cy);
      ctx.stroke();
      ctx.fillStyle = CANDY[k % CANDY.length];
      ctx.fillRect(cx - 4, cy, 8, 5);
    }
    return true;
  }
  if (d.type === 'fgCarousel') {
    // the gallopers: canopy, twisted brass poles, horses going up and down as it turns
    const w = d.w;
    const h = w * 0.55;
    ctx.fillStyle = d.lit ? '#3a2a30' : '#7a5a3a';
    ctx.fillRect(x - w / 2, y - 14, w, 14);
    const n = 7;
    const rot = fract(t * 0.18);
    for (let k = 0; k < n; k++) {
      const f = fract(k / n + rot);
      const px = x - w / 2 + 20 + f * (w - 40);
      const bob = Math.sin(t * 3 + k * 1.3) * 10;
      ctx.fillStyle = '#e8c860';
      ctx.fillRect(px - 1.5, y - h + 30, 3, h - 44);
      ctx.fillStyle = ['#f4ece0', '#3a2a20', '#c8a080', '#f4ece0'][k % 4];
      const hy = y - 50 + bob;
      ctx.beginPath();
      ctx.ellipse(px, hy, 16, 7, 0, 0, TAU);
      ctx.fill();
      ctx.fillRect(px + 10, hy - 14, 6, 12);
      ctx.beginPath();
      ctx.ellipse(px + 17, hy - 14, 6, 3.4, 0.4, 0, TAU);
      ctx.fill();
      ctx.fillRect(px - 12, hy + 4, 2.4, 14);
      ctx.fillRect(px + 8, hy + 4, 2.4, 14);
      ctx.fillStyle = CANDY[k % CANDY.length];
      ctx.fillRect(px - 6, hy - 7, 10, 4);
    }
    // the canopy
    const cy = y - h;
    for (let k = 0; k < 10; k++) {
      ctx.fillStyle = k % 2 ? '#c83a3a' : '#f0c030';
      ctx.beginPath();
      ctx.moveTo(x - w / 2 - 10 + (k * (w + 20)) / 10, cy + 30);
      ctx.lineTo(x, cy - 40);
      ctx.lineTo(x - w / 2 - 10 + ((k + 1) * (w + 20)) / 10, cy + 30);
      ctx.fill();
    }
    ctx.fillStyle = '#7a1a2a';
    ctx.fillRect(x - w / 2 - 10, cy + 30, w + 20, 16);
    for (let k = 0; k < 14; k++) {
      const on = d.lit ? fract(t * 1.2 - k / 7) < 0.6 : true;
      ctx.fillStyle = on ? '#fff0b0' : 'rgba(255,220,160,0.4)';
      ctx.beginPath();
      ctx.arc(x - w / 2 - 4 + (k * (w + 8)) / 13, cy + 38, 2.4, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#f0c030';
    ctx.beginPath();
    ctx.arc(x, cy - 42, 6, 0, TAU);
    ctx.fill();
    if (d.lit) {
      const g = ctx.createRadialGradient(x, y - h / 2, 0, x, y - h / 2, w * 0.7);
      g.addColorStop(0, 'rgba(255,210,140,0.22)');
      g.addColorStop(1, 'rgba(255,210,140,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - w * 0.7, y - h / 2 - w * 0.7, w * 1.4, w * 1.4);
    }
    return true;
  }
  if (d.type === 'fgAcrobat') {
    // an acrobat walking the high wire with a balancing pole
    const f = 0.5 + 0.5 * Math.sin(t * 0.4);
    const ax = x + 10 + f * (d.w - 20);
    const sway = Math.sin(t * 2) * 0.12;
    ctx.save();
    ctx.translate(ax, y);
    ctx.rotate(sway);
    ctx.fillStyle = '#2a1a2a';
    ctx.fillRect(-1.5, -16, 3, 16);
    ctx.fillStyle = '#e84a8a';
    ctx.fillRect(-3, -28, 6, 13);
    ctx.fillStyle = '#2a1a2a';
    ctx.beginPath();
    ctx.arc(0, -32, 4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#c8c0a0';
    ctx.fillRect(-26, -22, 52, 1.6);
    ctx.restore();
    return true;
  }
  if (d.type === 'fgJuggler') {
    // a juggler on a box with three clubs in the air
    ctx.fillStyle = '#2a1a2a';
    ctx.fillRect(x - 4, y - 16, 3, 16);
    ctx.fillRect(x + 1, y - 16, 3, 16);
    ctx.fillStyle = '#3a9ae0';
    ctx.fillRect(x - 5, y - 30, 10, 15);
    ctx.fillStyle = '#2a1a2a';
    ctx.beginPath();
    ctx.arc(x, y - 35, 4.4, 0, TAU);
    ctx.fill();
    for (let k = 0; k < 3; k++) {
      const f = fract(t * 0.8 + k / 3);
      const cx = x + Math.cos(f * TAU) * 12;
      const cy = y - 40 - Math.abs(Math.sin(f * Math.PI)) * 26;
      ctx.fillStyle = CANDY[k];
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 10 + k);
      ctx.fillRect(-1.4, -5, 2.8, 10);
      ctx.restore();
    }
    return true;
  }
  if (d.type === 'fgCoasterCar') {
    // a train of coaster cars running along the track, arms up on the drops
    const tr = d.track;
    const head = fract(t * 0.05 + d.phase) * TW;
    for (let k = 0; k < 4; k++) {
      const wx = head - k * 22;
      const sx = x + wx;
      const sy = y + tr(((wx % TW) + TW) % TW);
      const ahead = y + tr(((wx + 4) % TW + TW) % TW);
      const a = Math.atan2(ahead - sy, 4);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(a);
      ctx.fillStyle = ['#e84a3a', '#f0c030', '#3a9ae0', '#5ac86a'][k];
      ctx.fillRect(-10, -12, 20, 10);
      ctx.fillStyle = '#2a1a1a';
      ctx.beginPath();
      ctx.arc(-2, -15, 3, 0, TAU);
      ctx.fill();
      if (a > 0.3) ctx.fillRect(-1, -24, 2, 8);
      ctx.restore();
    }
    return true;
  }
  if (d.type === 'fgNeon') {
    // a neon sign that buzzes and flickers
    const on = fract(t * 0.7 + d.x * 0.001) > 0.05 && !(fract(t * 3.1) < 0.04);
    ctx.strokeStyle = on ? d.col : alpha(d.col, 0.25);
    ctx.lineWidth = 4;
    if (on) {
      ctx.shadowColor = d.col;
      ctx.shadowBlur = 16;
    }
    ctx.beginPath();
    ctx.ellipse(x + d.w / 2, y + d.h / 2, d.w / 2, d.h / 2, 0, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const cx = x + 30 + k * ((d.w - 60) / 4);
      ctx.moveTo(cx, y + d.h * 0.3);
      ctx.lineTo(cx + 8, y + d.h * 0.5);
      ctx.lineTo(cx, y + d.h * 0.7);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
    return true;
  }
  if (d.type === 'fgSpiral') {
    // a hypnotic spiral disc spinning on the wall
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * 2);
    ctx.fillStyle = '#f4ece0';
    ctx.beginPath();
    ctx.arc(0, 0, d.r, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#2a1a4a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let k = 0; k <= 80; k++) {
      const a = (k / 80) * TAU * 3;
      const rr = (k / 80) * d.r;
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.stroke();
    ctx.restore();
    return true;
  }
  if (d.type === 'fgReflect') {
    // a funny stretched or squashed stick figure in the mirror, waving
    const sx = [0.5, 1.6, 1][d.k];
    const sy = [1.8, 0.6, 1][d.k];
    const wave = Math.sin(t * 4 + d.x) * 0.6;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, sy);
    ctx.strokeStyle = 'rgba(40,30,70,0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, 0);
    ctx.lineTo(0, -24);
    ctx.lineTo(6, 0);
    ctx.moveTo(0, -24);
    ctx.lineTo(0, -48);
    ctx.moveTo(0, -42);
    ctx.lineTo(-12, -30);
    ctx.moveTo(0, -42);
    ctx.lineTo(12 * Math.cos(wave), -42 - 14 * Math.sin(wave + 0.8));
    ctx.stroke();
    ctx.fillStyle = 'rgba(40,30,70,0.5)';
    ctx.beginPath();
    ctx.arc(0, -56, 7, 0, TAU);
    ctx.fill();
    ctx.restore();
    return true;
  }
  if (d.type === 'fgLamp') {
    const g = ctx.createRadialGradient(x, y, 0, x, y, 34);
    g.addColorStop(0, 'rgba(255,210,140,0.45)');
    g.addColorStop(1, 'rgba(255,210,140,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 34, y - 34, 68, 68);
    ctx.fillStyle = '#fff0c0';
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, TAU);
    ctx.fill();
    return true;
  }
  return false;
}
