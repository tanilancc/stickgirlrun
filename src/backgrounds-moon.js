// Chapter 21 backgrounds: To the Moon. A launch site at dawn with steaming gantries, a sea of
// clouds in the morning, the space station over the turning Earth, the asteroid belt under a ringed
// planet, the grey plains of the moon and the moon base with the Earth rising. Steam, planes, a
// balloon, astronauts, a satellite, tumbling rocks, a rover and blinking lights move, drawn each
// frame by dyn below.

import { TW, periodic, layer, ridge, hazeOver, cloudLayer } from './backgrounds.js';
import { hash } from './rng.js';
import { mix, alpha, TAU, fract } from './util.js';

// ---------------------------------------------------------------- silhouettes

/** The Earth from space: oceans, green and brown land, white cloud swirls, a thin blue rim. */
function earth(g, x, y, r, rng) {
  g.save();
  const sea = g.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
  sea.addColorStop(0, '#5a9ae8');
  sea.addColorStop(1, '#1a3a8a');
  g.fillStyle = sea;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  g.clip();
  for (let k = 0; k < 9; k++) {
    g.fillStyle = k % 3 ? '#4a9a4a' : '#b8a060';
    g.beginPath();
    g.ellipse(x + (rng() - 0.5) * r * 1.6, y + (rng() - 0.5) * r * 1.4, r * (0.12 + rng() * 0.25), r * (0.08 + rng() * 0.18), rng() * 3, 0, TAU);
    g.fill();
  }
  g.fillStyle = 'rgba(255,255,255,0.75)';
  for (let k = 0; k < 14; k++) {
    g.beginPath();
    g.ellipse(x + (rng() - 0.5) * r * 1.8, y + (rng() - 0.5) * r * 1.8, r * (0.1 + rng() * 0.2), r * 0.035, rng() * 0.6 - 0.3, 0, TAU);
    g.fill();
  }
  // night side
  const sh = g.createLinearGradient(x - r, y, x + r, y);
  sh.addColorStop(0, 'rgba(0,0,10,0.6)');
  sh.addColorStop(0.45, 'rgba(0,0,10,0)');
  g.fillStyle = sh;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.restore();
  g.strokeStyle = 'rgba(140,200,255,0.55)';
  g.lineWidth = Math.max(2, r * 0.03);
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.stroke();
}

/** A soft cloud bank: overlapping round tops on a flat base. */
function cloudBank(g, x0, x1, yb, h, col, rng) {
  g.fillStyle = col;
  g.fillRect(x0, yb - h * 0.4, x1 - x0, h * 0.4 + 400);
  for (let x = x0; x < x1; x += 30 + rng() * 40) {
    g.beginPath();
    g.arc(x, yb - h * 0.4, h * (0.4 + rng() * 0.5), Math.PI, 0);
    g.fill();
  }
}

/** A lattice tower: two legs and cross bracing. */
function lattice(g, x, yb, w, h, col) {
  g.strokeStyle = col;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(x, yb);
  g.lineTo(x, yb - h);
  g.moveTo(x + w, yb);
  g.lineTo(x + w, yb - h);
  for (let y = yb; y > yb - h; y -= w) {
    g.moveTo(x, y);
    g.lineTo(x + w, y - w);
    g.moveTo(x + w, y);
    g.lineTo(x, y - w);
  }
  g.stroke();
}

/** A crater seen side-on: a low rim with a shadowed bowl. */
function crater(g, x, yb, w, col, shadow) {
  g.fillStyle = col;
  g.beginPath();
  g.ellipse(x, yb, w / 2, w * 0.12, 0, Math.PI, 0);
  g.fill();
  g.fillStyle = shadow;
  g.beginPath();
  g.ellipse(x, yb + 1, w * 0.38, w * 0.06, 0, 0, TAU);
  g.fill();
}

/** A dome of the moon base with a ring of round windows. */
function dome(g, x, yb, r, col, win) {
  g.fillStyle = col;
  g.beginPath();
  g.arc(x, yb, r, Math.PI, 0);
  g.fill();
  g.fillStyle = win;
  for (let k = 0; k < 5; k++) {
    const a = Math.PI + ((k + 0.5) * Math.PI) / 5;
    g.beginPath();
    g.arc(x + Math.cos(a) * r * 0.62, yb + Math.sin(a) * r * 0.45, r * 0.09, 0, TAU);
    g.fill();
  }
}

// ---------------------------------------------------------------- themes

export const THEMES = {
  launchpad(P, rng) {
    const layers = [];
    layers.push(
      layer(60, 620, 0.04, 0.5, (g) => {
        // the sea and low headlands beyond the launch site
        const n = periodic(rng, 2, 3, 0.5);
        const fn = (x) => 370 - n(x / TW) * 34;
        ridge(g, fn, 620, P.far);
        hazeOver(g, P.haze, 100, 620, 0.35, 0.45, 0);
      })
    );
    layers.push(
      layer(60, 640, 0.14, 0.6, (g, dyn) => {
        // the big launch towers, each with a rocket standing ready, and the vehicle building
        const fn = () => 398;
        g.fillStyle = P.mid;
        g.fillRect(0, fn(), TW, 640 - fn());
        for (let x = 200; x < TW; x += 1024) {
          lattice(g, x, fn(), 40, 300, mix(P.mid, '#c84a3a', 0.25));
          g.fillStyle = mix(P.mid, '#f0f0f4', 0.55);
          g.fillRect(x + 60, fn() - 270, 46, 270);
          g.beginPath();
          g.moveTo(x + 60, fn() - 270);
          g.lineTo(x + 83, fn() - 330);
          g.lineTo(x + 106, fn() - 270);
          g.fill();
          g.fillStyle = mix(P.mid, '#c84a3a', 0.4);
          for (const s of [-1, 1]) {
            g.beginPath();
            g.moveTo(x + 83 + s * 23, fn() - 60);
            g.lineTo(x + 83 + s * 44, fn());
            g.lineTo(x + 83 + s * 23, fn());
            g.fill();
          }
          dyn.push({ type: 'mlSteam', x: x + 83, y: fn(), s: 1, span: 200 });
          dyn.push({ type: 'mlBeacon', x: x + 20, y: fn() - 305, s: 1, seed: x, span: 20 });
          // the vehicle assembly building with its flag
          g.fillStyle = mix(P.mid, '#e8e8ec', 0.35);
          g.fillRect(x + 480, fn() - 220, 220, 220);
          g.fillStyle = mix(P.mid, '#3a6ab0', 0.4);
          g.fillRect(x + 500, fn() - 200, 60, 36);
          g.fillStyle = mix(P.mid, '#000000', 0.2);
          g.fillRect(x + 610, fn() - 200, 60, 200);
        }
        dyn.push({ type: 'mlLaunch', x: 900, y: fn(), s: 0.6, span: 80 });
      })
    );
    layers.push(
      layer(280, 660, 0.4, 0.8, (g, dyn) => {
        // floodlight masts, fences, the crawlerway
        const fn = () => 414;
        g.fillStyle = P.near;
        g.fillRect(0, fn(), TW, 660 - fn());
        g.fillStyle = mix(P.near, '#000000', 0.2);
        for (let x = 0; x < TW; x += 8) g.fillRect(x, fn() - 18, 1.6, 18);
        g.fillRect(0, fn() - 19, TW, 2);
        for (let x = 120; x < TW; x += 400) {
          g.fillRect(x, fn() - 150, 6, 150);
          g.fillRect(x - 14, fn() - 160, 34, 12);
          dyn.push({ type: 'mlFlood', x: x + 3, y: fn() - 154, s: 1, span: 60 });
        }
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 8, 60, 200, true, 0.8) };
  },
  cloudtops(P, rng) {
    const layers = [];
    layers.push(
      layer(60, 620, 0.03, 0.5, (g, dyn) => {
        // far cloud banks and the snowy tips of mountains poking through
        const n = periodic(rng, 2, 3, 0.5);
        for (let x = 300; x < TW; x += 700) {
          g.fillStyle = mix(P.far, '#8aa0c8', 0.5);
          g.beginPath();
          g.moveTo(x - 90, 360);
          g.lineTo(x, 250 - n(x / TW) * 40);
          g.lineTo(x + 100, 360);
          g.fill();
          g.fillStyle = '#ffffff';
          g.beginPath();
          g.moveTo(x - 26, 290 - n(x / TW) * 30);
          g.lineTo(x, 250 - n(x / TW) * 40);
          g.lineTo(x + 28, 292 - n(x / TW) * 30);
          g.fill();
        }
        cloudBank(g, 0, TW, 380, 50, P.far, rng);
        dyn.push({ type: 'mlJet', x: 300, y: 170, s: 0.7, vx: 40, span: 200 });
        hazeOver(g, P.haze, 100, 620, 0.3, 0.2, 0);
      })
    );
    layers.push(
      layer(200, 640, 0.14, 0.6, (g, dyn) => {
        cloudBank(g, 0, TW, 400, 70, P.mid, rng);
        dyn.push({ type: 'mlBalloon', x: 600, y: 260, s: 1, vx: 6, seed: 1, span: 60 });
        dyn.push({ type: 'mlBalloon', x: 1600, y: 300, s: 0.7, vx: 4, seed: 2, span: 60 });
      })
    );
    layers.push(
      layer(300, 660, 0.4, 0.8, (g) => {
        cloudBank(g, 0, TW, 418, 60, P.near, rng);
      })
    );
    return { layers, clouds: cloudLayer(P, rng, 6, 40, 160, true, 0.7) };
  },
  spacestation(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.02, 0.5, (g) => {
        // the curve of the Earth below, blue and white, with the glow of the air along its edge
        const fn = (x) => 320 - 50 * Math.cos((x / TW) * TAU * 2);
        g.save();
        g.beginPath();
        g.moveTo(0, 620);
        for (let x = 0; x <= TW; x += 16) g.lineTo(x, fn(x));
        g.lineTo(TW, 620);
        g.closePath();
        g.shadowColor = 'rgba(120,190,255,0.9)';
        g.shadowBlur = 40;
        const sea = g.createLinearGradient(0, 270, 0, 620);
        sea.addColorStop(0, '#5a9ae8');
        sea.addColorStop(1, '#14306e');
        g.fillStyle = sea;
        g.fill();
        g.shadowBlur = 0;
        g.clip();
        for (let k = 0; k < 14; k++) {
          const x = (k + rng() * 0.6) * (TW / 14);
          g.fillStyle = k % 3 ? '#4a9a4a' : '#b8a060';
          g.beginPath();
          g.ellipse(x, fn(x) + 40 + rng() * 120, 50 + rng() * 90, 14 + rng() * 20, rng() * 0.4 - 0.2, 0, TAU);
          g.fill();
        }
        g.fillStyle = 'rgba(255,255,255,0.7)';
        for (let k = 0; k < 40; k++) {
          const x = rng() * TW;
          g.beginPath();
          g.ellipse(x, fn(x) + 14 + rng() * 180, 30 + rng() * 70, 4 + rng() * 5, 0, 0, TAU);
          g.fill();
        }
        g.restore();
        g.strokeStyle = 'rgba(160,215,255,0.8)';
        g.lineWidth = 3;
        g.beginPath();
        for (let x = 0; x <= TW; x += 16) (x ? g.lineTo : g.moveTo).call(g, x, fn(x));
        g.stroke();
      })
    );
    layers.push(
      layer(60, 640, 0.14, 0.6, (g, dyn) => {
        // the station: modules, a long truss, big golden solar wings
        const yb = 300;
        g.fillStyle = mix(P.mid, '#c8ccd8', 0.45);
        g.fillRect(0, yb - 6, TW, 12);
        for (let x = 100; x < TW; x += 512) {
          g.fillStyle = mix(P.mid, '#e8ecf4', 0.5);
          g.fillRect(x, yb - 22, 130, 44);
          g.beginPath();
          g.arc(x, yb, 22, Math.PI / 2, Math.PI * 1.5);
          g.arc(x + 130, yb, 22, -Math.PI / 2, Math.PI / 2);
          g.fill();
          g.fillStyle = mix(P.mid, '#ffe8a0', 0.6);
          for (let k = 0; k < 4; k++) g.fillRect(x + 14 + k * 30, yb - 6, 10, 10);
          for (const s of [-1, 1]) {
            g.fillStyle = mix(P.mid, '#c89a30', 0.6);
            g.fillRect(x + 300, yb + s * 30 - (s < 0 ? 110 : 0), 60, 110);
            g.strokeStyle = mix(P.mid, '#000000', 0.3);
            g.lineWidth = 1;
            for (let k = 1; k < 6; k++) {
              g.beginPath();
              g.moveTo(x + 300, yb + s * 30 - (s < 0 ? 110 : 0) + k * 18);
              g.lineTo(x + 360, yb + s * 30 - (s < 0 ? 110 : 0) + k * 18);
              g.stroke();
            }
          }
          dyn.push({ type: 'mlAstronaut', x: x + 200, y: yb - 50, s: 1, seed: x, span: 40 });
          dyn.push({ type: 'mlBeacon', x: x + 65, y: yb - 24, s: 1, seed: x + 1, span: 20 });
        }
        dyn.push({ type: 'mlSatellite', x: 300, y: 150, s: 1, vx: 26, span: 80 });
      })
    );
    layers.push(
      layer(280, 660, 0.4, 0.8, (g) => {
        // the near end of the truss she runs along: girders and handrails
        const fn = () => 414;
        g.fillStyle = P.near;
        g.fillRect(0, fn() + 10, TW, 660 - fn());
        g.strokeStyle = mix(P.near, '#6a7490', 0.4);
        g.lineWidth = 3;
        g.beginPath();
        for (let x = 0; x < TW; x += 60) {
          g.moveTo(x, fn() + 10);
          g.lineTo(x + 30, fn() - 40);
          g.lineTo(x + 60, fn() + 10);
        }
        g.moveTo(0, fn() - 40);
        g.lineTo(TW, fn() - 40);
        g.stroke();
      })
    );
    return { layers, stars: true };
  },
  asteroids(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.02, 0.5, (g) => {
        // a ringed planet far away, and a haze of tiny rocks
        for (let x = 700; x < TW + 700; x += 2048) {
          g.save();
          g.translate(x, 150);
          g.rotate(-0.25);
          g.strokeStyle = 'rgba(230,200,160,0.5)';
          g.lineWidth = 10;
          g.beginPath();
          g.ellipse(0, 0, 150, 34, 0, Math.PI, TAU);
          g.stroke();
          const pg = g.createRadialGradient(-20, -24, 10, 0, 0, 80);
          pg.addColorStop(0, '#f0d0a0');
          pg.addColorStop(1, '#a87048');
          g.fillStyle = pg;
          g.beginPath();
          g.arc(0, 0, 80, 0, TAU);
          g.fill();
          g.fillStyle = 'rgba(140,90,60,0.4)';
          for (const b of [-30, -8, 18]) g.fillRect(-80, b, 160, 8);
          g.strokeStyle = 'rgba(230,200,160,0.55)';
          g.beginPath();
          g.ellipse(0, 0, 150, 34, 0, 0, Math.PI);
          g.stroke();
          g.restore();
        }
        g.fillStyle = alpha(P.far, 0.9);
        for (let k = 0; k < 160; k++) {
          const x = rng() * TW;
          g.beginPath();
          g.arc(x, 250 + rng() * 200, 1 + rng() * 3, 0, TAU);
          g.fill();
        }
      })
    );
    layers.push(
      layer(60, 640, 0.14, 0.6, (g, dyn) => {
        // big asteroids tumbling slowly
        for (let k = 0; k < 6; k++) dyn.push({ type: 'mlRock', x: 150 + k * 340, y: 160 + hash(k) * 200, r: 30 + hash(k * 3) * 50, s: 1, seed: k, vx: 3 + hash(k * 7) * 6, span: 120 });
        const fn = (x) => 400 - Math.abs(Math.sin(x / 300)) * 50;
        ridge(g, fn, 640, P.mid);
      })
    );
    layers.push(
      layer(280, 660, 0.4, 0.8, (g) => {
        // spires of rock and crystal close by
        const n = periodic(rng, 4, 2, 0.5);
        const fn = (x) => 420 - n(x / TW) * 12;
        ridge(g, fn, 660, P.near);
        for (let x = 80; x < TW; x += 230) {
          g.fillStyle = P.near;
          g.beginPath();
          g.moveTo(x, fn(x) + 4);
          g.lineTo(x + 14, fn(x) - 80 - hash(x) * 60);
          g.lineTo(x + 34, fn(x) + 4);
          g.fill();
          g.fillStyle = alpha('#c8a8ff', 0.35);
          g.beginPath();
          g.moveTo(x + 50, fn(x) + 2);
          g.lineTo(x + 58, fn(x) - 26);
          g.lineTo(x + 66, fn(x) + 2);
          g.fill();
        }
      })
    );
    return { layers, stars: true, meteors: true };
  },
  moonplain(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.02, 0.5, (g) => {
        // the Earth in the black sky, and the far rim of a great crater
        for (let x = 600; x < TW + 600; x += 2048) earth(g, x, 120, 54, rng);
        const n = periodic(rng, 2, 3, 0.5);
        ridge(g, (x) => 360 - n(x / TW) * 50, 620, P.far);
      })
    );
    layers.push(
      layer(160, 640, 0.14, 0.6, (g) => {
        // low rolling plains pocked with craters; the old lander with its flag
        const n = periodic(rng, 3, 2, 0.5);
        const fn = (x) => 398 - n(x / TW) * 14;
        ridge(g, fn, 640, P.mid);
        for (let x = 40; x < TW; x += 140) crater(g, x + hash(x) * 60, fn(x) + 6, 60 + hash(x * 3) * 80, mix(P.mid, '#8a8a92', 0.3), mix(P.mid, '#000000', 0.35));
        for (let x = 700; x < TW; x += 1024) {
          const yb = fn(x) + 2;
          g.fillStyle = mix(P.mid, '#c8a040', 0.5);
          g.fillRect(x, yb - 34, 40, 20);
          g.strokeStyle = mix(P.mid, '#c8ccd8', 0.5);
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(x + 4, yb - 14);
          g.lineTo(x - 8, yb);
          g.moveTo(x + 36, yb - 14);
          g.lineTo(x + 48, yb);
          g.moveTo(x + 80, yb);
          g.lineTo(x + 80, yb - 60);
          g.stroke();
          g.fillStyle = mix(P.mid, '#ffffff', 0.5);
          g.fillRect(x + 80, yb - 60, 30, 18);
        }
      })
    );
    layers.push(
      layer(280, 660, 0.4, 0.8, (g) => {
        const n = periodic(rng, 4, 2, 0.5);
        const fn = (x) => 420 - n(x / TW) * 8;
        ridge(g, fn, 660, P.near);
        for (let x = 60; x < TW; x += 180) {
          g.fillStyle = mix(P.near, '#000000', 0.2);
          g.beginPath();
          g.ellipse(x, fn(x) + 2, 16 + hash(x) * 20, 8 + hash(x * 3) * 6, 0, Math.PI, 0);
          g.fill();
        }
      })
    );
    return { layers, stars: true };
  },
  moonbase(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.02, 0.5, (g) => {
        for (let x = 400; x < TW + 400; x += 2048) earth(g, x, 140, 70, rng);
        const n = periodic(rng, 2, 3, 0.5);
        ridge(g, (x) => 370 - n(x / TW) * 40, 620, P.far);
      })
    );
    layers.push(
      layer(140, 640, 0.14, 0.6, (g, dyn) => {
        // the base: domes with lit windows, tubes between them, a greenhouse, a radio dish
        const fn = () => 398;
        g.fillStyle = P.mid;
        g.fillRect(0, fn(), TW, 640 - fn());
        for (let x = 120; x < TW; x += 512) {
          dome(g, x, fn() + 2, 70, mix(P.mid, '#c8ccd8', 0.35), '#ffe8a0');
          g.fillStyle = mix(P.mid, '#c8ccd8', 0.3);
          g.fillRect(x + 66, fn() - 16, 110, 14);
          dome(g, x + 210, fn() + 2, 42, mix(P.mid, '#c8ccd8', 0.35), '#ffe8a0');
          // the greenhouse, glowing green
          g.fillStyle = 'rgba(160,255,160,0.25)';
          g.beginPath();
          g.arc(x + 330, fn() + 2, 50, Math.PI, 0);
          g.fill();
          g.strokeStyle = mix(P.mid, '#c8ccd8', 0.4);
          g.lineWidth = 2;
          g.stroke();
          for (const lx of [-30, -10, 10, 30]) {
            g.fillStyle = 'rgba(90,200,90,0.6)';
            g.beginPath();
            g.arc(x + 330 + lx, fn() - 8, 7, 0, TAU);
            g.fill();
          }
          dyn.push({ type: 'mlGlow', x: x + 330, y: fn() - 20, s: 1, col: '#a0ffa0', span: 60 });
          dyn.push({ type: 'mlGlow', x, y: fn() - 30, s: 1.4, col: '#ffe8a0', span: 90 });
          dyn.push({ type: 'mlBeacon', x: x + 210, y: fn() - 44, s: 1, seed: x, span: 20 });
        }
        for (let x = 430; x < TW; x += 1024) {
          // radio dish
          g.strokeStyle = mix(P.mid, '#c8ccd8', 0.4);
          g.lineWidth = 4;
          g.beginPath();
          g.moveTo(x, fn());
          g.lineTo(x, fn() - 70);
          g.stroke();
          g.fillStyle = mix(P.mid, '#e8ecf4', 0.45);
          g.beginPath();
          g.ellipse(x, fn() - 80, 34, 14, -0.5, 0, Math.PI);
          g.fill();
        }
        dyn.push({ type: 'mlRover', x: 800, y: fn(), s: 1, vx: 10, span: 60 });
      })
    );
    layers.push(
      layer(280, 660, 0.4, 0.8, (g) => {
        const n = periodic(rng, 4, 2, 0.5);
        const fn = (x) => 420 - n(x / TW) * 8;
        ridge(g, fn, 660, P.near);
        for (let x = 100; x < TW; x += 300) {
          g.fillStyle = mix(P.near, '#3a3a44', 0.4);
          g.fillRect(x, fn(x) - 40, 4, 44);
          g.fillRect(x - 6, fn(x) - 44, 16, 6);
        }
      })
    );
    return { layers, stars: true };
  },
};

// ---------------------------------------------------------------- moving parts

export function dyn(ctx, d, x, y, t) {
  const s = d.s;
  if (d.type === 'mlSteam') {
    // steam billowing off the launch pad
    for (let k = 0; k < 8; k++) {
      const f = fract(t * 0.1 + k / 8);
      const side = k % 2 ? 1 : -1;
      ctx.fillStyle = `rgba(245,240,240,${0.4 * (1 - f)})`;
      ctx.beginPath();
      ctx.arc(x + side * (20 + f * 120), y - 10 - f * 40, 12 + f * 40, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'mlBeacon') {
    const on = fract(t * 0.8 + hash(d.seed) * 3) < 0.4;
    ctx.fillStyle = on ? '#ff4a3a' : 'rgba(255,74,58,0.3)';
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, TAU);
    ctx.fill();
    if (on) {
      ctx.fillStyle = 'rgba(255,74,58,0.2)';
      ctx.beginPath();
      ctx.arc(x, y, 12, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'mlLaunch') {
    // every so often another rocket goes up far away, on a pillar of smoke
    const f = fract(t / 24);
    if (f > 0.5) return true;
    const h = (f / 0.5) * 520;
    ctx.fillStyle = 'rgba(240,236,236,0.5)';
    ctx.beginPath();
    ctx.moveTo(x - 6, y);
    ctx.lineTo(x - 2, y - h);
    ctx.lineTo(x + 2, y - h);
    ctx.lineTo(x + 6, y);
    ctx.fill();
    ctx.fillStyle = '#ffd080';
    ctx.beginPath();
    ctx.arc(x, y - h, 5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#f0f0f4';
    ctx.fillRect(x - 2.5, y - h - 22, 5, 18);
    return true;
  }
  if (d.type === 'mlFlood') {
    const g = ctx.createRadialGradient(x, y, 0, x, y, 60);
    g.addColorStop(0, 'rgba(255,245,210,0.35)');
    g.addColorStop(1, 'rgba(255,245,210,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 60, y - 60, 120, 120);
    return true;
  }
  if (d.type === 'mlJet') {
    // a jumbo jet over the clouds, with its contrail
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillRect(-260, -2, 220, 4);
    ctx.fillStyle = '#e8ecf4';
    ctx.beginPath();
    ctx.ellipse(0, 0, 44, 6, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#c8ccd8';
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(-24, 22);
    ctx.lineTo(-14, 22);
    ctx.lineTo(10, 0);
    ctx.moveTo(-34, -2);
    ctx.lineTo(-44, -18);
    ctx.lineTo(-38, -18);
    ctx.lineTo(-26, -2);
    ctx.fill();
    ctx.fillStyle = '#3a6ab0';
    for (let k = 0; k < 8; k++) ctx.fillRect(-24 + k * 7, -2.4, 3, 2);
    ctx.restore();
    return true;
  }
  if (d.type === 'mlBalloon') {
    // a hot air balloon drifting
    const bob = Math.sin(t * 0.7 + d.seed) * 6;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(s, s);
    const cols = ['#e84a4a', '#f0c030', '#3a8ae0', '#5ac86a'];
    for (let k = 0; k < 6; k++) {
      ctx.fillStyle = cols[(k + d.seed) % 4];
      ctx.beginPath();
      ctx.moveTo(0, 40);
      ctx.ellipse(0, 0, 34 * Math.abs(Math.cos(((k + 0.5) * Math.PI) / 6 - Math.PI / 2)) + 4, 40, 0, Math.PI, TAU);
      ctx.fill();
    }
    ctx.fillStyle = cols[d.seed % 4];
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 40, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(-10, -12, 8, 18, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#5a4030';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-14, 36);
    ctx.lineTo(-8, 56);
    ctx.moveTo(14, 36);
    ctx.lineTo(8, 56);
    ctx.stroke();
    ctx.fillStyle = '#8a5a30';
    ctx.fillRect(-9, 56, 18, 12);
    ctx.restore();
    return true;
  }
  if (d.type === 'mlAstronaut') {
    // an astronaut on a tether, floating and waving
    const fx = x + Math.sin(t * 0.5 + d.seed) * 20;
    const fy = y + Math.sin(t * 0.7 + d.seed) * 12;
    ctx.strokeStyle = 'rgba(220,220,230,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - 60, y + 50);
    ctx.quadraticCurveTo(x - 20, y + 30, fx, fy);
    ctx.stroke();
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(Math.sin(t * 0.4 + d.seed) * 0.4);
    ctx.fillStyle = '#f0f0f4';
    ctx.fillRect(-6, -4, 12, 16);
    ctx.fillRect(-6, 12, 4, 10);
    ctx.fillRect(2, 12, 4, 10);
    ctx.beginPath();
    ctx.arc(0, -10, 7, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#e8b040';
    ctx.beginPath();
    ctx.arc(1.5, -10, 4.4, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#f0f0f4';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(5, -2);
    ctx.lineTo(12 + Math.sin(t * 5) * 3, -14);
    ctx.stroke();
    ctx.restore();
    return true;
  }
  if (d.type === 'mlSatellite') {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * 0.2);
    ctx.fillStyle = '#c8a040';
    ctx.fillRect(-6, -6, 12, 12);
    ctx.fillStyle = '#3a5a9a';
    ctx.fillRect(-34, -4, 24, 8);
    ctx.fillRect(10, -4, 24, 8);
    ctx.restore();
    return true;
  }
  if (d.type === 'mlRock') {
    // a big asteroid turning slowly
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(t * 0.08 * (d.seed % 2 ? 1 : -1) + d.seed);
    ctx.fillStyle = '#4a3e44';
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = (k * TAU) / 10;
      const rr = d.r * (0.75 + hash(d.seed * 13 + k) * 0.35);
      if (k === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.arc((hash(d.seed + k) - 0.5) * d.r, (hash(d.seed * 3 + k) - 0.5) * d.r, d.r * 0.15, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,240,230,0.12)';
    ctx.beginPath();
    ctx.arc(-d.r * 0.3, -d.r * 0.3, d.r * 0.4, 0, TAU);
    ctx.fill();
    ctx.restore();
    return true;
  }
  if (d.type === 'mlGlow') {
    const g = ctx.createRadialGradient(x, y, 0, x, y, 70 * s);
    g.addColorStop(0, alpha(d.col, 0.25 + 0.05 * Math.sin(t * 2)));
    g.addColorStop(1, alpha(d.col, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - 70 * s, y - 70 * s, 140 * s, 140 * s);
    return true;
  }
  if (d.type === 'mlRover') {
    // a moon buggy bouncing along with its dish turning
    const b = Math.abs(Math.sin(t * 3)) * 2;
    ctx.fillStyle = '#c8ccd8';
    ctx.fillRect(x - 22, y - 18 - b, 44, 8);
    ctx.fillStyle = '#1a1a20';
    for (const wx of [-16, 0, 16]) {
      ctx.beginPath();
      ctx.arc(x + wx, y - 6, 6, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = '#c8ccd8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + 14, y - 18 - b);
    ctx.lineTo(x + 14, y - 32 - b);
    ctx.stroke();
    ctx.fillStyle = '#e8ecf4';
    ctx.beginPath();
    ctx.ellipse(x + 14, y - 34 - b, 7 * Math.abs(Math.cos(t)), 3, 0, 0, TAU);
    ctx.fill();
    return true;
  }
  return false;
}

