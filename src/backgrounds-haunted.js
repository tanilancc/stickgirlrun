// Chapter 25 backgrounds: Haunted Hill. A pumpkin patch under the crooked house on its hill, the
// leaning cottages of the lane, the long hall and the attic of the old house, the graveyard of lost
// socks in the mist and the lantern party on the hilltop. Bats, friendly ghosts, a blinking owl, a
// black cat's tail, candle and pumpkin flicker and the steam off the cauldron move, drawn each
// frame by dyn below.

import { TW, periodic, layer, ridge, hazeOver, cloudLayer } from './backgrounds.js';
import { hash } from './rng.js';
import { mix, alpha, TAU, fract } from './util.js';

// ---------------------------------------------------------------- pieces

/** A bare, twisty tree: a trunk and a few crooked branches. */
function bareTree(g, x, yb, h, col, rng) {
  g.strokeStyle = col;
  g.lineCap = 'round';
  const branch = (x0, y0, a, len, w, depth) => {
    const x1 = x0 + Math.cos(a) * len;
    const y1 = y0 + Math.sin(a) * len;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x0, y0);
    g.quadraticCurveTo((x0 + x1) / 2 + (rng() - 0.5) * len * 0.3, (y0 + y1) / 2, x1, y1);
    g.stroke();
    if (depth > 0) {
      branch(x1, y1, a - 0.4 - rng() * 0.4, len * 0.68, w * 0.62, depth - 1);
      branch(x1, y1, a + 0.3 + rng() * 0.4, len * 0.6, w * 0.6, depth - 1);
    }
  };
  branch(x, yb, -Math.PI / 2 + (rng() - 0.5) * 0.2, h * 0.42, h * 0.07, 3);
  g.lineCap = 'butt';
}

/** The crooked house: a leaning tower, steep roofs, a few lit windows. */
function crookedHouse(g, x, yb, s, col, win, dyn) {
  g.fillStyle = col;
  g.save();
  g.translate(x, yb);
  g.rotate(-0.03);
  g.fillRect(-90 * s, -110 * s, 180 * s, 110 * s);
  g.beginPath();
  g.moveTo(-104 * s, -108 * s);
  g.lineTo(-10 * s, -190 * s);
  g.lineTo(100 * s, -108 * s);
  g.fill();
  // the leaning tower with its witch-hat roof
  g.rotate(0.08);
  g.fillRect(50 * s, -210 * s, 46 * s, 120 * s);
  g.beginPath();
  g.moveTo(40 * s, -208 * s);
  g.quadraticCurveTo(80 * s, -250 * s, 96 * s, -300 * s);
  g.lineTo(106 * s, -208 * s);
  g.fill();
  g.rotate(-0.08);
  g.fillRect(-60 * s, -210 * s, 16 * s, 60 * s);
  g.restore();
  g.fillStyle = win;
  for (const [wx, wy] of [[-60, -80], [-20, -80], [20, -40], [-60, -40], [-12, -140]]) {
    g.fillRect(x + wx * s, yb + wy * s, 16 * s, 20 * s);
  }
  g.beginPath();
  g.arc(x + 76 * s, yb - 176 * s, 9 * s, 0, TAU);
  g.fill();
  dyn.push({ type: 'hhGlow', x: x + 76 * s, y: yb - 176 * s, s: s * 0.8, col: win, span: 60 });
}

/** A pumpkin, for the backgrounds; lit ones get a face and a flicker. */
function pumpkin(g, x, yb, r, col, lit, dyn) {
  g.fillStyle = col;
  for (const dx of [-0.45, 0, 0.45]) {
    g.beginPath();
    g.ellipse(x + dx * r, yb - r * 0.8, r * 0.55, r * 0.8, 0, 0, TAU);
    g.fill();
  }
  g.fillStyle = mix(col, '#2a4a1a', 0.7);
  g.fillRect(x - r * 0.08, yb - r * 1.75, r * 0.16, r * 0.3);
  if (lit) {
    g.fillStyle = '#ffd060';
    g.beginPath();
    g.moveTo(x - r * 0.4, yb - r * 1.0);
    g.lineTo(x - r * 0.2, yb - r * 1.25);
    g.lineTo(x - r * 0.05, yb - r * 1.0);
    g.moveTo(x + r * 0.05, yb - r * 1.0);
    g.lineTo(x + r * 0.2, yb - r * 1.25);
    g.lineTo(x + r * 0.4, yb - r * 1.0);
    g.fill();
    g.fillRect(x - r * 0.35, yb - r * 0.6, r * 0.7, r * 0.14);
    if (dyn) dyn.push({ type: 'hhGlow', x, y: yb - r * 0.8, s: r / 40, col: '#ffa030', span: r * 3 });
  }
}

/** A little round-topped headstone. */
function stone(g, x, yb, w, h, col) {
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(x, yb);
  g.lineTo(x, yb - h + w / 2);
  g.arc(x + w / 2, yb - h + w / 2, w / 2, Math.PI, 0);
  g.lineTo(x + w, yb);
  g.fill();
}

/** A leaning cottage with a bent chimney and a lit window. */
function cottage(g, x, yb, w, h, col, win, rng) {
  const lean = (rng() - 0.5) * 0.12;
  g.save();
  g.translate(x + w / 2, yb);
  g.rotate(lean);
  g.fillStyle = col;
  g.fillRect(-w / 2, -h, w, h);
  g.beginPath();
  g.moveTo(-w / 2 - 10, -h + 2);
  g.lineTo(rng() * 20 - 10, -h - w * 0.55);
  g.lineTo(w / 2 + 10, -h + 2);
  g.fill();
  g.save();
  g.translate(w * 0.25, -h - w * 0.25);
  g.rotate(0.2);
  g.fillRect(-6, -30, 12, 30);
  g.restore();
  g.fillStyle = win;
  g.fillRect(-w * 0.3, -h * 0.7, w * 0.2, h * 0.25);
  if (rng() < 0.6) g.fillRect(w * 0.1, -h * 0.7, w * 0.2, h * 0.25);
  g.restore();
}

// ---------------------------------------------------------------- themes

export const THEMES = {
  pumpkinpatch(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.04, 0.5, (g, dyn) => {
        // the hill, with the crooked house on top
        const n = periodic(rng, 2, 3, 0.5);
        const fn = (x) => 340 - n(x / TW) * 60 - Math.max(0, 1 - Math.abs(x - 1100) / 700) * 120;
        ridge(g, fn, 620, P.far);
        crookedHouse(g, 1100, fn(1100) + 6, 0.55, P.far, '#ffd070', dyn);
        hazeOver(g, P.haze, 160, 620, 0.35, 0.4, 0);
        dyn.push({ type: 'hhBat', x: 900, y: 130, s: 0.6, seed: 1, span: 40 });
        dyn.push({ type: 'hhBat', x: 1260, y: 110, s: 0.5, seed: 2, span: 40 });
      })
    );
    layers.push(
      layer(160, 640, 0.14, 0.6, (g, dyn) => {
        // rows of pumpkins down the slope, a scarecrow, a barn
        const n = periodic(rng, 3, 2, 0.5);
        const fn = (x) => 400 - n(x / TW) * 26;
        ridge(g, fn, 640, P.mid);
        for (let x = 30; x < TW; x += 40 + rng() * 50) pumpkin(g, x, fn(x) + 4, 8 + rng() * 6, mix(P.mid, '#e8782a', 0.45), false);
        for (let x = 600; x < TW; x += 1024) {
          g.fillStyle = mix(P.mid, '#000000', 0.2);
          g.fillRect(x - 3, fn(x) - 90, 6, 92);
          g.fillRect(x - 36, fn(x) - 70, 72, 6);
          g.beginPath();
          g.arc(x, fn(x) - 92, 12, 0, TAU);
          g.fill();
          g.beginPath();
          g.moveTo(x - 22, fn(x) - 100);
          g.lineTo(x, fn(x) - 122);
          g.lineTo(x + 22, fn(x) - 100);
          g.fill();
          dyn.push({ type: 'hhCrow', x: x + 30, y: fn(x) - 76, s: 1, seed: x, span: 30 });
        }
        for (let x = 1500; x < TW; x += 2048) {
          g.fillStyle = mix(P.mid, '#8a2a1a', 0.35);
          g.fillRect(x, fn(x) - 110, 160, 112);
          g.beginPath();
          g.moveTo(x - 12, fn(x) - 108);
          g.lineTo(x + 80, fn(x) - 170);
          g.lineTo(x + 172, fn(x) - 108);
          g.fill();
        }
        hazeOver(g, P.haze, 260, 640, 0.18, 0.22, 0);
      })
    );
    layers.push(
      layer(260, 660, 0.4, 0.8, (g, dyn) => {
        const n = periodic(rng, 4, 2, 0.5);
        const fn = (x) => 420 - n(x / TW) * 12;
        ridge(g, fn, 660, P.near);
        for (let x = 60; x < TW; x += 120 + rng() * 120) pumpkin(g, x, fn(x) + 6, 16 + rng() * 10, mix(P.near, '#e8782a', 0.6), rng() < 0.3, dyn);
        for (let x = 300; x < TW; x += 700 + rng() * 300) bareTree(g, x, fn(x) + 4, 200, P.near, rng);
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 5, 60, 180, true, 0.6) };
  },
  crookedlane(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.04, 0.5, (g, dyn) => {
        const n = periodic(rng, 2, 3, 0.5);
        const fn = (x) => 320 - n(x / TW) * 60 - Math.max(0, 1 - Math.abs(x - 400) / 600) * 90;
        ridge(g, fn, 620, P.far);
        crookedHouse(g, 400, fn(400) + 6, 0.5, P.far, '#ffc860', dyn);
        hazeOver(g, P.haze, 160, 620, 0.35, 0.4, 0);
        dyn.push({ type: 'hhBat', x: 300, y: 140, s: 0.6, seed: 3, span: 40 });
      })
    );
    layers.push(
      layer(100, 640, 0.14, 0.6, (g, dyn) => {
        // the leaning cottages of the lane, every window lit
        const yb = 404;
        g.fillStyle = P.mid;
        g.fillRect(0, yb, TW, 240);
        for (let x = 0; x < TW - 100; x += 130 + rng() * 60) cottage(g, x, yb + 2, 90 + rng() * 40, 90 + rng() * 60, P.mid, '#ffc860', rng);
        for (let x = 700; x < TW; x += 1024) dyn.push({ type: 'hhCat', x, y: yb - 60, s: 1, seed: x, span: 40 });
        hazeOver(g, P.haze, 200, 640, 0.18, 0.22, 0);
      })
    );
    layers.push(
      layer(260, 660, 0.4, 0.8, (g, dyn) => {
        // a low stone wall along the lane, pumpkins on the steps, crooked lamp posts
        g.fillStyle = P.near;
        g.fillRect(0, 410, TW, 250);
        for (let x = 0; x < TW; x += 40) {
          g.fillStyle = mix(P.near, '#ffffff', 0.04 + hash(x) * 0.05);
          g.fillRect(x, 396, 38, 16);
        }
        for (let x = 200; x < TW; x += 512) {
          g.fillStyle = P.near;
          g.save();
          g.translate(x, 400);
          g.rotate(0.06);
          g.fillRect(-4, -170, 8, 170);
          g.fillRect(-16, -186, 32, 18);
          g.restore();
          g.fillStyle = '#ffd890';
          g.fillRect(x - 1, -183 + 400, 20, 12);
          dyn.push({ type: 'hhGlow', x: x + 10, y: 220, s: 1.2, col: '#ffc860', span: 80 });
          pumpkin(g, x + 120, 400, 16, mix(P.near, '#e8782a', 0.6), true, dyn);
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 4, 60, 180, true, 0.7) };
  },
  oldhouse(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.03, 0.5, (g) => {
        // the long hall: dark wallpaper, panelling and tall windows with the dusk outside
        g.fillStyle = mix(P.far, '#5a3a5a', 0.2);
        g.fillRect(0, 0, TW, 620);
        g.fillStyle = alpha('#000000', 0.12);
        for (let x = 0; x < TW; x += 60) g.fillRect(x, 0, 30, 620);
        for (let x = 300; x < TW; x += 1024) {
          const sky = g.createLinearGradient(0, 80, 0, 320);
          sky.addColorStop(0, '#3a3a6a');
          sky.addColorStop(1, '#c86a6a');
          g.fillStyle = sky;
          g.fillRect(x, 80, 120, 240);
          g.beginPath();
          g.arc(x + 60, 80, 60, Math.PI, 0);
          g.fill();
          g.fillStyle = P.far;
          g.fillRect(x + 57, 20, 6, 300);
          g.fillRect(x, 190, 120, 6);
        }
        g.fillStyle = mix(P.far, '#000000', 0.25);
        g.fillRect(0, 360, TW, 260);
      })
    );
    layers.push(
      layer(60, 640, 0.14, 0.6, (g, dyn) => {
        // portraits whose eyes follow you, candles in sconces, a ghost drifting down the hall
        const yb = 404;
        g.fillStyle = P.mid;
        g.fillRect(0, yb, TW, 240);
        for (let x = 120; x < TW; x += 420) {
          g.fillStyle = '#a88a3a';
          g.fillRect(x, 150, 100, 130);
          g.fillStyle = mix(P.mid, '#6a5a4a', 0.5);
          g.fillRect(x + 10, 160, 80, 110);
          g.fillStyle = mix(P.mid, '#e8c8a8', 0.5);
          g.beginPath();
          g.ellipse(x + 50, 205, 20, 26, 0, 0, TAU);
          g.fill();
          dyn.push({ type: 'hhEyes', x: x + 50, y: 202, s: 1, span: 30 });
          g.fillStyle = '#c8a050';
          g.fillRect(x + 190, 230, 6, 30);
          g.fillStyle = '#fff0d0';
          g.fillRect(x + 188, 216, 10, 16);
          dyn.push({ type: 'hhFlame', x: x + 193, y: 214, s: 1, span: 50 });
        }
        dyn.push({ type: 'hhGhost', x: 600, y: 300, s: 1, seed: 1, vx: 14, span: 70 });
        dyn.push({ type: 'hhGhost', x: 1600, y: 270, s: 0.8, seed: 2, vx: -10, span: 70 });
      })
    );
    layers.push(
      layer(300, 660, 0.4, 0.8, (g) => {
        g.fillStyle = P.near;
        g.fillRect(0, 430, TW, 230);
        g.fillStyle = mix(P.near, '#8a2a3a', 0.3);
        g.fillRect(0, 436, TW, 10);
        g.fillStyle = alpha('#ffffff', 0.05);
        for (let x = 0; x < TW; x += 90) g.fillRect(x, 430, 2, 230);
        void rng;
      })
    );
    return { layers };
  },
  attic(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.03, 0.5, (g) => {
        // the sloping roof inside: rafters, and a round window with the moon in it
        g.fillStyle = P.far;
        g.fillRect(0, 0, TW, 620);
        g.fillStyle = mix(P.far, '#000000', 0.3);
        for (let x = 0; x < TW; x += 160) {
          g.beginPath();
          g.moveTo(x, 0);
          g.lineTo(x + 20, 0);
          g.lineTo(x + 100, 420);
          g.lineTo(x + 80, 420);
          g.fill();
        }
        g.fillRect(0, 40, TW, 16);
        for (let x = 1200; x < TW + 1200; x += 2048) {
          g.fillStyle = '#4a4a7a';
          g.beginPath();
          g.arc(x, 200, 70, 0, TAU);
          g.fill();
          g.fillStyle = '#f0ecd8';
          g.beginPath();
          g.arc(x + 14, 190, 30, 0, TAU);
          g.fill();
          g.strokeStyle = mix(P.far, '#000000', 0.4);
          g.lineWidth = 8;
          g.beginPath();
          g.arc(x, 200, 70, 0, TAU);
          g.moveTo(x - 70, 200);
          g.lineTo(x + 70, 200);
          g.moveTo(x, 130);
          g.lineTo(x, 270);
          g.stroke();
          // a moonbeam down across the dust
          g.fillStyle = 'rgba(230,230,255,0.06)';
          g.beginPath();
          g.moveTo(x - 50, 220);
          g.lineTo(x + 50, 220);
          g.lineTo(x + 260, 620);
          g.lineTo(x - 60, 620);
          g.fill();
        }
      })
    );
    layers.push(
      layer(60, 640, 0.14, 0.6, (g, dyn) => {
        // sleeping bats on a beam, piles of boxes, a dressmaker's dummy and a rocking horse
        const yb = 404;
        g.fillStyle = P.mid;
        g.fillRect(0, yb, TW, 240);
        g.fillStyle = mix(P.mid, '#000000', 0.3);
        g.fillRect(0, 90, TW, 14);
        for (let x = 60; x < TW; x += 150 + rng() * 120) dyn.push({ type: 'hhSleepBat', x, y: 104, s: 1, seed: x, span: 20 });
        for (let x = 100; x < TW; x += 300 + rng() * 140) {
          const kind = Math.floor(rng() * 3);
          g.fillStyle = mix(P.mid, '#8a6a4a', 0.35 + rng() * 0.2);
          if (kind === 0) {
            g.fillRect(x, yb - 60, 90, 60);
            g.fillRect(x + 10, yb - 100, 70, 40);
          } else if (kind === 1) {
            g.beginPath();
            g.ellipse(x + 30, yb - 120, 26, 34, 0, 0, TAU);
            g.fill();
            g.fillRect(x + 27, yb - 90, 6, 90);
            g.fillRect(x + 10, yb - 6, 40, 6);
          } else dyn.push({ type: 'hhHorse', x: x + 50, y: yb, s: 1, col: mix(P.mid, '#c8a888', 0.4), span: 80 });
        }
        hazeOver(g, P.haze, 200, 640, 0.12, 0.16, 0);
      })
    );
    layers.push(
      layer(300, 660, 0.4, 0.8, (g) => {
        g.fillStyle = P.near;
        g.fillRect(0, 430, TW, 230);
        g.fillStyle = alpha('#000000', 0.25);
        for (let x = 0; x < TW; x += 70) g.fillRect(x, 430, 2, 230);
      })
    );
    return { layers };
  },
  sockyard(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.04, 0.5, (g, dyn) => {
        // the hill again, the house on top, and the church with its bell tower
        const n = periodic(rng, 2, 3, 0.5);
        const fn = (x) => 340 - n(x / TW) * 50 - Math.max(0, 1 - Math.abs(x - 1500) / 600) * 100;
        ridge(g, fn, 620, P.far);
        crookedHouse(g, 1500, fn(1500) + 6, 0.5, P.far, '#ffd070', dyn);
        for (let x = 500; x < TW; x += 2048) {
          g.fillStyle = P.far;
          g.fillRect(x, fn(x) - 80, 100, 82);
          g.fillRect(x + 70, fn(x) - 170, 30, 100);
          g.beginPath();
          g.moveTo(x + 64, fn(x) - 168);
          g.lineTo(x + 85, fn(x) - 220);
          g.lineTo(x + 106, fn(x) - 168);
          g.fill();
        }
        hazeOver(g, P.haze, 160, 620, 0.3, 0.35, 0);
        dyn.push({ type: 'hhBat', x: 700, y: 150, s: 0.6, seed: 4, span: 40 });
        dyn.push({ type: 'hhBat', x: 1100, y: 120, s: 0.5, seed: 5, span: 40 });
      })
    );
    layers.push(
      layer(160, 640, 0.14, 0.6, (g, dyn) => {
        // rows of little stones, an iron gate, a willow, an owl, ghosts out for a stroll
        const n = periodic(rng, 3, 2, 0.5);
        const fn = (x) => 404 - n(x / TW) * 16;
        ridge(g, fn, 640, P.mid);
        for (let x = 20; x < TW; x += 50 + rng() * 40) stone(g, x, fn(x) + 4, 26 + rng() * 12, 40 + rng() * 26, mix(P.mid, '#8a9aaa', 0.25));
        for (let x = 900; x < TW; x += 1024) {
          bareTree(g, x, fn(x) + 4, 240, mix(P.mid, '#000000', 0.2), rng);
          dyn.push({ type: 'hhOwl', x: x + 30, y: fn(x) - 150, s: 1, seed: x, span: 30 });
        }
        dyn.push({ type: 'hhGhost', x: 400, y: fn(400) - 70, s: 0.8, seed: 3, vx: 10, span: 60 });
        dyn.push({ type: 'hhGhost', x: 1400, y: fn(1400) - 80, s: 0.7, seed: 4, vx: -8, span: 60 });
        hazeOver(g, P.haze, 260, 640, 0.25, 0.3, 0);
      })
    );
    layers.push(
      layer(260, 660, 0.4, 0.8, (g) => {
        // the iron railings along the near edge, and mist lying low
        g.fillStyle = P.near;
        g.fillRect(0, 418, TW, 242);
        g.fillRect(0, 398, TW, 3);
        g.fillRect(0, 410, TW, 3);
        for (let x = 0; x < TW; x += 22) {
          g.fillRect(x, 392, 3, 28);
          g.beginPath();
          g.moveTo(x - 2, 394);
          g.lineTo(x + 1.5, 385);
          g.lineTo(x + 5, 394);
          g.fill();
        }
        g.fillStyle = alpha(P.haze, 0.25);
        for (let x = 0; x < TW; x += 120) {
          g.beginPath();
          g.ellipse(x + rng() * 60, 420, 120, 18, 0, 0, TAU);
          g.fill();
        }
      })
    );
    return { layers, stars: true, clouds: cloudLayer(P, rng, 3, 60, 180, true, 0.5) };
  },
  lanternparty(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.04, 0.5, (g, dyn) => {
        // the village far below, every window lit, and the moon over the hills
        const n = periodic(rng, 2, 3, 0.5);
        ridge(g, (x) => 350 - n(x / TW) * 50, 620, P.far);
        g.fillStyle = '#ffc860';
        for (let k = 0; k < 90; k++) {
          const x = rng() * TW;
          g.fillRect(x, 380 + rng() * 80, 3, 3);
        }
        hazeOver(g, P.haze, 160, 620, 0.3, 0.35, 0);
        dyn.push({ type: 'hhBat', x: 500, y: 140, s: 0.6, seed: 6, span: 40 });
        dyn.push({ type: 'hhBat', x: 1500, y: 170, s: 0.5, seed: 7, span: 40 });
      })
    );
    layers.push(
      layer(100, 640, 0.14, 0.6, (g, dyn) => {
        // strings of lanterns across the hilltop, the house behind, and everyone dancing
        const n = periodic(rng, 3, 2, 0.5);
        const fn = (x) => 404 - n(x / TW) * 14;
        ridge(g, fn, 640, P.mid);
        crookedHouse(g, 1000, fn(1000) + 4, 0.8, P.mid, '#ffd070', dyn);
        for (let x0 = 0; x0 < TW; x0 += 512) {
          g.strokeStyle = mix(P.mid, '#000000', 0.3);
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(x0, 150);
          g.quadraticCurveTo(x0 + 256, 230, x0 + 512, 150);
          g.stroke();
          for (let k = 1; k < 8; k++) {
            const f = k / 8;
            const lx = x0 + f * 512;
            const ly = 150 + 4 * f * (1 - f) * 80;
            g.fillStyle = ['#ff8a3a', '#ffd060', '#a86ad8', '#6ad87a'][k % 4];
            g.beginPath();
            g.ellipse(lx, ly + 10, 8, 11, 0, 0, TAU);
            g.fill();
            dyn.push({ type: 'hhGlow', x: lx, y: ly + 10, s: 0.4, col: '#ffc070', span: 30 });
          }
        }
        for (let k = 0; k < 10; k++) dyn.push({ type: 'hhDancer', x: 100 + k * 200 + rng() * 60, y: fn(100 + k * 200) + 2, s: 1, seed: k, span: 60 });
        hazeOver(g, P.haze, 260, 640, 0.15, 0.2, 0);
      })
    );
    layers.push(
      layer(260, 660, 0.4, 0.8, (g, dyn) => {
        const n = periodic(rng, 4, 2, 0.5);
        const fn = (x) => 420 - n(x / TW) * 10;
        ridge(g, fn, 660, P.near);
        for (let x = 40; x < TW; x += 110 + rng() * 90) pumpkin(g, x, fn(x) + 6, 14 + rng() * 10, mix(P.near, '#e8782a', 0.6), true, dyn);
      })
    );
    return { layers, stars: true };
  },
};

// ---------------------------------------------------------------- moving parts

function ghost(ctx, x, y, s, t, seed) {
  // a friendly bedsheet ghost, bobbing, its hem rippling, and it waves
  const bob = Math.sin(t * 1.6 + seed) * 6 * s;
  y += bob;
  ctx.fillStyle = 'rgba(245,245,255,0.85)';
  ctx.beginPath();
  ctx.moveTo(x - 20 * s, y + 24 * s);
  ctx.lineTo(x - 20 * s, y - 10 * s);
  ctx.arc(x, y - 10 * s, 20 * s, Math.PI, 0);
  ctx.lineTo(x + 20 * s, y + 24 * s);
  for (let k = 0; k < 4; k++) {
    const hx = x + 20 * s - (k + 0.5) * 10 * s;
    ctx.quadraticCurveTo(hx, y + (24 + 8 * Math.sin(t * 4 + k + seed)) * s, hx - 5 * s, y + 24 * s);
  }
  ctx.fill();
  const wave = Math.sin(t * 5 + seed) * 0.5;
  ctx.beginPath();
  ctx.ellipse(x + 22 * s, y - 4 * s, 5 * s, 9 * s, -0.8 + wave, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#1a1a2a';
  for (const dx of [-7, 7]) {
    ctx.beginPath();
    ctx.ellipse(x + dx * s, y - 12 * s, 2.6 * s, 3.6 * s, 0, 0, TAU);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(x, y - 3 * s, 3 * s, 0, Math.PI);
  ctx.fill();
}

export function dyn(ctx, d, x, y, t) {
  if (d.type === 'hhGlow') {
    const r = 60 * d.s;
    const f = 0.35 + 0.08 * Math.sin(t * 7 + x) + 0.05 * Math.sin(t * 13 + x * 0.3);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, alpha(d.col, f));
    g.addColorStop(1, alpha(d.col, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    return true;
  }
  if (d.type === 'hhBat') {
    // a little bat flitting in loops
    const bx = x + Math.sin(t * 0.9 + d.seed) * 60;
    const by = y + Math.sin(t * 1.7 + d.seed * 2) * 20;
    const flap = Math.sin(t * 14 + d.seed) * 0.8;
    const s = d.s * 2;
    ctx.fillStyle = '#14101a';
    ctx.beginPath();
    ctx.ellipse(bx, by, 4 * s, 3 * s, 0, 0, TAU);
    ctx.fill();
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + side * 8 * s, by - 8 * s * flap, bx + side * 14 * s, by - 2 * s * flap);
      ctx.lineTo(bx + side * 10 * s, by + 2 * s);
      ctx.lineTo(bx + side * 6 * s, by);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'hhGhost') {
    ghost(ctx, x + Math.sin(t * 0.3 + d.seed) * 40, y, d.s, t, d.seed);
    return true;
  }
  if (d.type === 'hhCrow') {
    // a crow on the scarecrow's arm, hopping now and then
    const hop = Math.max(0, Math.sin(t * 2 + hash(d.seed) * 6) - 0.9) * 40;
    ctx.fillStyle = '#14141a';
    ctx.beginPath();
    ctx.ellipse(x, y - 6 - hop, 8, 6, 0, 0, TAU);
    ctx.arc(x + 7, y - 12 - hop, 4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#e8a030';
    ctx.beginPath();
    ctx.moveTo(x + 10, y - 13 - hop);
    ctx.lineTo(x + 16, y - 11 - hop);
    ctx.lineTo(x + 10, y - 10 - hop);
    ctx.fill();
    return true;
  }
  if (d.type === 'hhCat') {
    // a black cat sitting on a wall, its tail curling
    ctx.fillStyle = '#0c0a10';
    ctx.beginPath();
    ctx.ellipse(x, y - 14, 10, 14, 0, 0, TAU);
    ctx.arc(x, y - 32, 8, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 7, y - 36);
    ctx.lineTo(x - 5, y - 46);
    ctx.lineTo(x - 1, y - 38);
    ctx.moveTo(x + 7, y - 36);
    ctx.lineTo(x + 5, y - 46);
    ctx.lineTo(x + 1, y - 38);
    ctx.fill();
    ctx.strokeStyle = '#0c0a10';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 8, y - 4);
    ctx.quadraticCurveTo(x + 22, y - 4, x + 20 + Math.sin(t * 2) * 6, y - 22);
    ctx.stroke();
    const open = fract(t * 0.3 + d.seed * 0.01) > 0.05;
    ctx.fillStyle = '#d8f060';
    for (const dx of [-3.5, 3.5]) ctx.fillRect(x + dx - 1.5, y - 34, 3, open ? 3 : 0.6);
    return true;
  }
  if (d.type === 'hhEyes') {
    // painted eyes that follow you down the hall
    const look = Math.sin(t * 0.7) * 2;
    ctx.fillStyle = '#ffffff';
    for (const dx of [-7, 7]) {
      ctx.beginPath();
      ctx.ellipse(x + dx, y, 4, 3, 0, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#1a1a1a';
    for (const dx of [-7, 7]) {
      ctx.beginPath();
      ctx.arc(x + dx + look, y, 1.8, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'hhFlame') {
    const f = 1 + 0.2 * Math.sin(t * 17 + x);
    ctx.fillStyle = '#ffd060';
    ctx.beginPath();
    ctx.ellipse(x, y - 4 * f, 3, 6 * f, 0, 0, TAU);
    ctx.fill();
    const g = ctx.createRadialGradient(x, y, 0, x, y, 40);
    g.addColorStop(0, 'rgba(255,200,120,0.3)');
    g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 40, y - 40, 80, 80);
    return true;
  }
  if (d.type === 'hhSleepBat') {
    // a bat hanging upside down, asleep, swaying a little
    const sw = Math.sin(t * 1.2 + d.seed) * 0.08;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sw);
    ctx.fillStyle = '#14101a';
    ctx.fillRect(-1, 0, 2, 5);
    ctx.beginPath();
    ctx.ellipse(0, 14, 6, 10, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-4, 22);
    ctx.lineTo(-6, 27);
    ctx.lineTo(-1, 23);
    ctx.moveTo(4, 22);
    ctx.lineTo(6, 27);
    ctx.lineTo(1, 23);
    ctx.fill();
    ctx.restore();
    return true;
  }
  if (d.type === 'hhHorse') {
    // a rocking horse, rocking all by itself
    const r = Math.sin(t * 1.5) * 0.15;
    ctx.save();
    ctx.translate(x, y - 10);
    ctx.rotate(r);
    ctx.fillStyle = d.col;
    ctx.strokeStyle = d.col;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, -90, 100, Math.PI * 0.36, Math.PI * 0.64);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, -50, 40, 16, 0, 0, TAU);
    ctx.fill();
    ctx.fillRect(-30, -40, 6, 30);
    ctx.fillRect(24, -40, 6, 30);
    ctx.fillRect(26, -84, 14, 36);
    ctx.beginPath();
    ctx.ellipse(44, -84, 18, 10, 0.4, 0, TAU);
    ctx.fill();
    ctx.restore();
    return true;
  }
  if (d.type === 'hhOwl') {
    // an owl on a branch, blinking slowly, head turning
    const open = fract(t * 0.2 + d.seed * 0.001) > 0.08;
    const turn = Math.sin(t * 0.5) * 3;
    ctx.fillStyle = '#5a4a3a';
    ctx.beginPath();
    ctx.ellipse(x, y, 12, 16, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 12);
    ctx.lineTo(x - 8, y - 20);
    ctx.lineTo(x - 3, y - 14);
    ctx.moveTo(x + 10, y - 12);
    ctx.lineTo(x + 8, y - 20);
    ctx.lineTo(x + 3, y - 14);
    ctx.fill();
    ctx.fillStyle = '#ffd040';
    for (const dx of [-5, 5]) {
      ctx.beginPath();
      ctx.ellipse(x + dx + turn, y - 6, 4, open ? 4 : 0.7, 0, 0, TAU);
      ctx.fill();
    }
    if (open) {
      ctx.fillStyle = '#101010';
      for (const dx of [-5, 5]) {
        ctx.beginPath();
        ctx.arc(x + dx + turn, y - 6, 1.6, 0, TAU);
        ctx.fill();
      }
    }
    return true;
  }
  if (d.type === 'hhDancer') {
    // somebody in costume dancing: a witch's hat, a pumpkin head or a sheet
    const bob = Math.abs(Math.sin(t * 4 + d.seed)) * 6;
    const k = d.seed % 3;
    if (k === 2) {
      ghost(ctx, x, y - 30 - bob, 0.8, t, d.seed);
      return true;
    }
    ctx.fillStyle = '#100c18';
    ctx.fillRect(x - 6, y - 40 - bob, 12, 28);
    ctx.beginPath();
    ctx.moveTo(x - 12, y - bob);
    ctx.lineTo(x - 6, y - 20 - bob);
    ctx.lineTo(x + 6, y - 20 - bob);
    ctx.lineTo(x + 12, y - bob);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#100c18';
    const arm = Math.sin(t * 4 + d.seed) * 0.6;
    ctx.beginPath();
    ctx.moveTo(x, y - 36 - bob);
    ctx.lineTo(x - 14, y - 50 - bob + arm * 10);
    ctx.moveTo(x, y - 36 - bob);
    ctx.lineTo(x + 14, y - 50 - bob - arm * 10);
    ctx.stroke();
    if (k === 0) {
      ctx.fillStyle = '#e8782a';
      ctx.beginPath();
      ctx.arc(x, y - 50 - bob, 10, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffd060';
      ctx.fillRect(x - 5, y - 53 - bob, 3, 3);
      ctx.fillRect(x + 2, y - 53 - bob, 3, 3);
      ctx.fillRect(x - 4, y - 47 - bob, 8, 2);
    } else {
      ctx.fillStyle = '#e8c8a8';
      ctx.beginPath();
      ctx.arc(x, y - 48 - bob, 8, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#100c18';
      ctx.fillRect(x - 14, y - 56 - bob, 28, 4);
      ctx.beginPath();
      ctx.moveTo(x - 8, y - 55 - bob);
      ctx.lineTo(x + 4, y - 80 - bob);
      ctx.lineTo(x + 8, y - 55 - bob);
      ctx.fill();
    }
    return true;
  }
  return false;
}
