// Chapter 21 world art: the launch pad, the cloud tops, the space station, the asteroid belt, the
// moon and the moon base at the end. Same contract as art.js (world coordinates, tone function T).

import { hash } from './rng.js';
import { rr, vg, backPost, edgeShade } from './art.js';
import { body, topBand, grit, darkPit, glow, ball, crowd, crate } from './art-kit.js';
import { mix, alpha, TAU, fract } from './util.js';

// ---------------------------------------------------------------- ground

function plain(ctx, s, sx0, sx1, bottom, P, T, depth = 120) {
  const G = P.ground;
  body(ctx, s, sx0, sx1, bottom, T, G, depth);
  grit(ctx, s, sx0, sx1, alpha('#000000', 0.22), 11, 90);
  topBand(ctx, s, sx0, sx1, T, G, 8, 1);
}

/** Small round craters pressed into the top of the ground. */
function pocks(ctx, s, sx0, sx1, T, P, every = 90) {
  for (let x = Math.floor(sx0 / every) * every; x < sx1; x += every) {
    if (x < sx0 + 8 || x > sx1 - 40 || hash(x) < 0.45) continue;
    const w = 14 + hash(x * 3) * 22;
    ctx.fillStyle = T(mix(P.ground.body, '#000000', 0.25));
    ctx.beginPath();
    ctx.ellipse(x + w / 2, s.y + 3, w / 2, 3, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T(P.ground.top2);
    ctx.fillRect(x + w * 0.6, s.y + 4.4, w * 0.35, 1.2);
  }
}

/** Steel deck plates with rivets: the launch pad, the station walkway and the base. */
function plates(ctx, s, sx0, sx1, T, col, every = 64) {
  ctx.fillStyle = col;
  for (let x = Math.floor(sx0 / every) * every; x < sx1; x += every) {
    if (x < sx0 || x > sx1 - 2) continue;
    ctx.fillRect(x, s.y + 1, 1.4, 14);
    ctx.fillRect(x + 6, s.y + 5, 2, 2);
    ctx.fillRect(x + every - 8, s.y + 5, 2, 2);
  }
  ctx.fillRect(sx0, s.y + 15, sx1 - sx0, 1.4);
}

export const SEG = {
  launchpad(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    plain(ctx, s, sx0, sx1, bottom, P, T);
    plates(ctx, s, sx0, sx1, T, alpha('#000000', 0.28));
    // yellow and black safety stripes along the edge of the pad
    for (let x = Math.floor(sx0 / 24) * 24; x < sx1; x += 24) {
      if (x < sx0 || x > sx1 - 12) continue;
      ctx.fillStyle = T('#e8c030');
      ctx.fillRect(x, s.y + 18, 12, 4);
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  cloudtops(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    // the top of the clouds: soft, bright and bulging
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 90);
    ctx.fillStyle = T(G.top);
    for (let x = Math.floor(sx0 / 30) * 30; x < sx1; x += 30) {
      if (x < sx0 - 10 || x > sx1 - 10) continue;
      ctx.beginPath();
      ctx.arc(x + 15, s.y + 6, 13 + hash(x) * 5, Math.PI, 0);
      ctx.fill();
    }
    ctx.fillRect(sx0, s.y + 5, sx1 - sx0, 10);
    ctx.fillStyle = alpha('#a8bcd8', 0.35);
    for (let x = Math.floor(sx0 / 55) * 55; x < sx1; x += 55) {
      if (x < sx0 || x > sx1 - 40) continue;
      ctx.beginPath();
      ctx.ellipse(x + 20, s.y + 30 + hash(x * 3) * 40, 22, 6, 0, 0, TAU);
      ctx.fill();
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#7a90b8', 0.35));
  },
  spacestation(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    plain(ctx, s, sx0, sx1, bottom, P, T, 60);
    plates(ctx, s, sx0, sx1, T, alpha('#000000', 0.35), 48);
    // a truss under the walkway, and little lights along the rail
    ctx.strokeStyle = T(mix(P.ground.body, '#000000', 0.3));
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = Math.floor(sx0 / 40) * 40; x < sx1 - 40; x += 40) {
      if (x < sx0) continue;
      ctx.moveTo(x, s.y + 18);
      ctx.lineTo(x + 20, s.y + 50);
      ctx.lineTo(x + 40, s.y + 18);
    }
    ctx.stroke();
    for (let x = Math.floor(sx0 / 160) * 160 + 40; x < sx1 - 4; x += 160) {
      if (x < sx0) continue;
      const on = fract(t * 0.7 + x * 0.002) < 0.5;
      ctx.fillStyle = on ? '#7ac8ff' : alpha('#7ac8ff', 0.3);
      ctx.fillRect(x, s.y + 8, 3, 3);
      if (on) glow(ctx, x + 1.5, s.y + 9, 10, '#7ac8ff', 0.3);
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
  asteroids(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    plain(ctx, s, sx0, sx1, bottom, P, T);
    pocks(ctx, s, sx0, sx1, T, P, 70);
    // purple crystal glints in the rock
    for (let x = Math.floor(sx0 / 53) * 53; x < sx1; x += 53) {
      if (x < sx0 || x > sx1 - 6 || hash(x) < 0.6) continue;
      ctx.fillStyle = alpha('#c8a8ff', 0.5 + 0.3 * Math.sin(t * 2 + x));
      ctx.fillRect(x, s.y + 20 + hash(x * 5) * 40, 3, 3);
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
  moonplain(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    plain(ctx, s, sx0, sx1, bottom, P, T);
    pocks(ctx, s, sx0, sx1, T, P);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
  moonbase(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    plain(ctx, s, sx0, sx1, bottom, P, T);
    plates(ctx, s, sx0, sx1, T, alpha('#000000', 0.3), 80);
    // landing lights set into the path
    for (let x = Math.floor(sx0 / 120) * 120 + 30; x < sx1 - 4; x += 120) {
      if (x < sx0) continue;
      const on = fract(t * 0.9 - x * 0.004) < 0.3;
      ctx.fillStyle = on ? '#ffd060' : alpha('#ffd060', 0.35);
      ctx.fillRect(x, s.y + 2, 4, 2);
      if (on) glow(ctx, x + 2, s.y + 3, 12, '#ffd060', 0.35);
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
};

/** Gaps: a drop through the clouds to the blue below, or a step off into space. */
export function pit(ctx, terr, P, T, a, b, bottom, t) {
  if (!(terr in SEG)) return false;
  const top = Math.max(a.y, b.y) + 1;
  const w = b.x0 - a.x1;
  if (terr === 'cloudtops') {
    ctx.fillStyle = vg(ctx, top, top + 260, '#8ab8f0', '#3a6ab0');
    ctx.fillRect(a.x1, top, w, bottom - top);
    ctx.fillStyle = alpha('#ffffff', 0.4);
    for (let k = 0; k < 3; k++) {
      const cx = a.x1 + w * fract(0.2 + k * 0.37 + t * 0.02);
      ctx.beginPath();
      ctx.ellipse(cx, top + 60 + k * 50, 26, 6, 0, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (terr === 'launchpad') {
    // the flame trench under the pad
    darkPit(ctx, T, P, a, b, bottom, 110);
    glow(ctx, a.x1 + w / 2, top + 120, w * 0.6, '#ff8a3a', 0.15 + 0.05 * Math.sin(t * 4));
    return true;
  }
  // space: black, with a few stars far below
  ctx.fillStyle = '#02030a';
  ctx.fillRect(a.x1, top, w, bottom - top);
  for (let k = 0; k < 6; k++) {
    ctx.fillStyle = alpha('#ffffff', 0.4 + 0.4 * Math.sin(t * 2 + k));
    ctx.fillRect(a.x1 + w * hash(a.x1 + k * 7), top + 20 + hash(a.x1 * 3 + k) * 160, 1.6, 1.6);
  }
  return true;
}

// ---------------------------------------------------------------- props

/** A lumpy grey rock: the base of moon rocks, asteroids and boulders. */
function rock(ctx, x, y, w, h, T, light, dark, seed) {
  ctx.fillStyle = vg(ctx, y, y + h, T(light), T(dark));
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x + w * 0.05, y + h * 0.35);
  ctx.quadraticCurveTo(x + w * 0.12, y + h * (0.04 + hash(seed) * 0.1), x + w * 0.4, y + h * 0.02);
  ctx.quadraticCurveTo(x + w * 0.75, y - h * 0.02, x + w * 0.94, y + h * 0.25);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = alpha('#000000', 0.25);
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    ctx.arc(x + w * (0.25 + hash(seed + k) * 0.5), y + h * (0.35 + hash(seed * 3 + k) * 0.4), 2 + hash(seed * 5 + k) * w * 0.06, 0, TAU);
    ctx.fill();
  }
}

/** A row of sharp spikes rising from the ground. */
function spikes(ctx, x, y, w, h, n, T, light, dark, seed) {
  for (let k = 0; k < n; k++) {
    const cx = x + 6 + (k * (w - 12)) / (n - 1);
    const top = y + (k % 2 ? h * 0.25 : 0) + hash(seed + k) * 6;
    ctx.fillStyle = vg(ctx, top, y + h, T(light), T(dark));
    ctx.beginPath();
    ctx.moveTo(cx - 7, y + h);
    ctx.lineTo(cx, top);
    ctx.lineTo(cx + 7, y + h);
    ctx.fill();
  }
}

/** A puffy cloud made of circles, filling a box. */
function puff(ctx, x, y, w, h, T, light, dark) {
  ctx.fillStyle = vg(ctx, y, y + h, T(light), T(dark));
  ctx.beginPath();
  ctx.arc(x + w * 0.25, y + h * 0.62, h * 0.38, 0, TAU);
  ctx.arc(x + w * 0.5, y + h * 0.42, h * 0.42, 0, TAU);
  ctx.arc(x + w * 0.75, y + h * 0.6, h * 0.38, 0, TAU);
  ctx.fill();
  ctx.fillRect(x + w * 0.2, y + h * 0.6, w * 0.6, h * 0.4);
}

export const OB = {
  // ---------- The Launch Pad
  fuelDrums(ctx, o, T) {
    const { x, y, w, h } = o;
    // two fuel drums, white with a red band: jump on top
    const dw = w / 2;
    for (let k = 0; k < 2; k++) {
      const dx = x + k * dw;
      ctx.fillStyle = vg(ctx, y, y + h, T('#f4f4f6'), T('#9a9aa4'));
      rr(ctx, dx + 1, y, dw - 2, h, 5);
      ctx.fill();
      ctx.fillStyle = T('#c83a2a');
      ctx.fillRect(dx + 1, y + h * 0.4, dw - 2, h * 0.16);
      ctx.fillStyle = alpha('#000000', 0.25);
      ctx.fillRect(dx + 1, y + 4, dw - 2, 1.4);
      ctx.fillRect(dx + 1, y + h - 5, dw - 2, 1.4);
    }
  },
  warningCones(ctx, o, T) {
    const { x, y, w, h } = o;
    // orange safety cones around a hot vent: hop over
    for (let k = 0; k < 3; k++) {
      const cx = x + 10 + (k * (w - 20)) / 2;
      const top = y + (k === 1 ? 0 : 8);
      ctx.fillStyle = vg(ctx, top, y + h, T('#ff9a3a'), T('#c8501a'));
      ctx.beginPath();
      ctx.moveTo(cx - 11, y + h - 3);
      ctx.lineTo(cx - 2, top);
      ctx.lineTo(cx + 2, top);
      ctx.lineTo(cx + 11, y + h - 3);
      ctx.fill();
      ctx.fillStyle = T('#ffffff');
      ctx.fillRect(cx - 6, top + (y + h - top) * 0.45, 12, 4);
      ctx.fillStyle = T('#2a2a2a');
      ctx.fillRect(cx - 13, y + h - 3, 26, 3);
    }
  },
  gantryArm(ctx, o, T) {
    const { x, y, w, h } = o;
    // the swing arm of the launch tower, red lattice: duck under
    backPost(ctx, x + w + 14, y, o.ground, 16, T('#8a2a22'));
    ctx.fillStyle = vg(ctx, y, y + h, T('#d84a3a'), T('#8a2a22'));
    ctx.fillRect(x - 10, y + h * 0.1, w + 30, h * 0.8);
    ctx.strokeStyle = T('#5a1a14');
    ctx.lineWidth = 2;
    ctx.beginPath();
    const step = h * 0.8;
    for (let px = x - 10; px < x + w + 20; px += step) {
      ctx.moveTo(px, y + h * 0.1);
      ctx.lineTo(px + step, y + h * 0.9);
      ctx.moveTo(px + step, y + h * 0.1);
      ctx.lineTo(px, y + h * 0.9);
    }
    ctx.stroke();
    ctx.fillStyle = T('#ffffff');
    ctx.fillRect(x - 10, y + h * 0.82, w + 30, 3);
  },
  crawlerTruck(ctx, o, T) {
    const { x, y, w, h } = o;
    // the giant crawler that carries rockets to the pad: climb on top
    ctx.fillStyle = T('#2a2a30');
    for (const f of [0.04, 0.54]) {
      rr(ctx, x + w * f, y + h * 0.72, w * 0.42, h * 0.28, 8);
      ctx.fill();
    }
    ctx.fillStyle = alpha('#8a8a90', 0.6);
    for (let k = 0; k < 10; k++) ctx.fillRect(x + w * 0.06 + (k * w * 0.9) / 10, y + h * 0.76, 4, h * 0.2);
    ctx.fillStyle = vg(ctx, y, y + h * 0.72, T('#c8ccd4'), T('#6a6e78'));
    ctx.fillRect(x, y, w, h * 0.72);
    ctx.fillStyle = T('#2a2e38');
    ctx.fillRect(x + 8, y + 8, w * 0.22, h * 0.2);
    ctx.fillStyle = alpha('#ffe8a0', 0.8);
    ctx.fillRect(x + 11, y + 11, w * 0.22 - 6, h * 0.2 - 6);
    ctx.fillStyle = T('#e8c030');
    ctx.fillRect(x, y + h * 0.6, w, 4);
  },
  // ---------- Above the Clouds
  cloudPuffs(ctx, o, T) {
    const { x, y, w, h } = o;
    // a firm little cloud: bounce on top
    puff(ctx, x, y, w, h, T, '#ffffff', '#c8d6ec');
  },
  iceCrystals(ctx, o, T) {
    const { x, y, w, h } = o;
    // a cluster of sharp ice crystals grown on the cloud: hop over
    spikes(ctx, x, y, w, h, 5, T, '#ffffff', '#8ac0f0', o.seed);
    ctx.fillStyle = alpha('#ffffff', 0.8);
    for (let k = 0; k < 4; k++) ctx.fillRect(x + hash(o.seed + k) * w, y + hash(o.seed * 3 + k) * h * 0.6, 2, 2);
  },
  weatherBalloon(ctx, o, T) {
    const { x, y, w, h } = o;
    // a weather balloon caught on the cloud, with its box of instruments: hop over
    const r = Math.min(w, h) * 0.42;
    ctx.strokeStyle = T('#5a5a60');
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + r * 2);
    ctx.lineTo(x + w / 2, y + h - 10);
    ctx.stroke();
    ctx.fillStyle = vg(ctx, y, y + r * 2, T('#ffffff'), T('#c8c8d0'));
    ctx.beginPath();
    ctx.arc(x + w / 2, y + r, r, 0, TAU);
    ctx.fill();
    crate(ctx, x + w / 2 - 9, y + h - 12, 18, 12, T, '#e8a030', '#8a5a18');
  },
  contrail(ctx, o, T) {
    const { x, y, w, h } = o;
    // a long thick vapour trail hanging low across the cloud tops: duck under
    ctx.fillStyle = vg(ctx, y, y + h, T('#ffffff'), T('#c8d4ea'));
    for (let k = 0; k < 7; k++) {
      ctx.beginPath();
      ctx.arc(x - 10 + (k * (w + 20)) / 6, y + h * 0.5 + Math.sin(k * 1.7) * 3, h * (0.42 + hash(o.seed + k) * 0.12), 0, TAU);
      ctx.fill();
    }
  },
  cloudTower(ctx, o, T) {
    const { x, y, w, h } = o;
    // a tall stack of cloud: climb on top
    puff(ctx, x, y + h * 0.45, w, h * 0.55, T, '#f4f8ff', '#b8c8e0');
    puff(ctx, x + w * 0.1, y, w * 0.8, h * 0.6, T, '#ffffff', '#d4e0f2');
  },
  // ---------- The Space Station
  toolCase(ctx, o, T) {
    const { x, y, w, h } = o;
    // a tool chest strapped to the walkway: jump on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#e8ecf4'), T('#8a92a4'));
    rr(ctx, x, y, w, h, 4);
    ctx.fill();
    ctx.fillStyle = T('#3a6ab0');
    ctx.fillRect(x, y + h * 0.3, w, 4);
    ctx.fillStyle = T('#2a2e38');
    ctx.fillRect(x + w / 2 - 8, y + 2, 16, 4);
    ctx.fillStyle = T('#e8a030');
    ctx.fillRect(x + 4, y + h - 8, w - 8, 3);
  },
  antennaSpikes(ctx, o, T, P, t = 0) {
    const { x, y, w, h } = o;
    // a bed of antennas sticking up, blinking: hop over
    ctx.strokeStyle = T('#c8ccd8');
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const ax = x + 6 + (k * (w - 12)) / 4;
      const top = y + (k % 2 ? h * 0.3 : 0);
      ctx.moveTo(ax, y + h);
      ctx.lineTo(ax, top + 4);
    }
    ctx.stroke();
    ctx.fillStyle = T('#5a5e6a');
    ctx.fillRect(x, y + h - 5, w, 5);
    for (let k = 0; k < 5; k++) {
      const ax = x + 6 + (k * (w - 12)) / 4;
      const top = y + (k % 2 ? h * 0.3 : 0);
      const on = fract(t * 1.2 + k * 0.2) < 0.5;
      ctx.fillStyle = on ? '#ff4a3a' : T('#7a2a22');
      ctx.beginPath();
      ctx.arc(ax, top + 3, 3, 0, TAU);
      ctx.fill();
    }
  },
  solarPanel(ctx, o, T) {
    const { x, y, w, h } = o;
    // a solar wing of the station reaching across: duck under
    backPost(ctx, x + w / 2, y, o.ground, 6, T('#5a5e6a'));
    ctx.fillStyle = T('#8a8e9a');
    ctx.fillRect(x - 16, y + h / 2 - 2, w + 32, 4);
    ctx.fillStyle = vg(ctx, y, y + h, T('#3a5aa0'), T('#18284a'));
    ctx.fillRect(x - 12, y + 2, w + 24, h - 4);
    ctx.strokeStyle = alpha('#c8a040', 0.8);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let k = 1; k < 8; k++) {
      ctx.moveTo(x - 12 + (k * (w + 24)) / 8, y + 2);
      ctx.lineTo(x - 12 + (k * (w + 24)) / 8, y + h - 2);
    }
    ctx.moveTo(x - 12, y + h / 2);
    ctx.lineTo(x + w + 12, y + h / 2);
    ctx.stroke();
    ctx.fillStyle = alpha('#ffffff', 0.15);
    ctx.fillRect(x - 12, y + 2, w + 24, 4);
  },
  airlockPod(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // an airlock module with a round hatch: climb on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#e8ecf4'), T('#7a8294'));
    rr(ctx, x, y, w, h, 16);
    ctx.fill();
    ctx.fillStyle = alpha('#000000', 0.2);
    for (const f of [0.2, 0.8]) ctx.fillRect(x + w * f, y + 4, 2, h - 8);
    ctx.fillStyle = T('#5a6274');
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h * 0.48, h * 0.26, 0, TAU);
    ctx.fill();
    ctx.fillStyle = P.window;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h * 0.48, h * 0.16, 0, TAU);
    ctx.fill();
    glow(ctx, x + w / 2, y + h * 0.48, 40, P.window, 0.18);
    ctx.fillStyle = T('#c83a2a');
    ctx.fillRect(x + 8, y + 8, 10, 4);
  },
  // ---------- The Asteroid Belt
  rockCluster(ctx, o, T) {
    const { x, y, w, h } = o;
    // a lump of space rock: jump on top
    rock(ctx, x, y, w, h, T, '#9a8e88', '#3e3432', o.seed);
  },
  crystalSpikes(ctx, o, T, P, t = 0) {
    const { x, y, w, h } = o;
    // purple crystals glowing faintly: hop over
    spikes(ctx, x, y, w, h, 4, T, '#e0c8ff', '#6a3aa8', o.seed);
    glow(ctx, x + w / 2, y + h * 0.6, w * 0.7, '#c8a8ff', 0.2 + 0.08 * Math.sin(t * 2));
  },
  asteroidArch(ctx, o, T) {
    const { x, y, w, h } = o;
    // a long rock floating just above the ground: duck under
    ctx.fillStyle = vg(ctx, y, y + h, T('#8a7e78'), T('#2e2624'));
    ctx.beginPath();
    ctx.moveTo(x - 16, y + h * 0.5);
    ctx.quadraticCurveTo(x + w * 0.2, y - 6, x + w * 0.6, y + 2);
    ctx.quadraticCurveTo(x + w + 30, y + h * 0.2, x + w + 16, y + h * 0.7);
    ctx.quadraticCurveTo(x + w * 0.5, y + h + 4, x - 16, y + h * 0.5);
    ctx.fill();
    ctx.fillStyle = alpha('#000000', 0.25);
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.arc(x + w * (0.15 + k * 0.22), y + h * (0.35 + hash(o.seed + k) * 0.3), 3 + hash(o.seed * 3 + k) * 4, 0, TAU);
      ctx.fill();
    }
  },
  boulderStack(ctx, o, T) {
    const { x, y, w, h } = o;
    // two great boulders, one on the other: climb on top
    rock(ctx, x, y + h * 0.45, w, h * 0.55, T, '#8a7e78', '#342a28', o.seed);
    rock(ctx, x + w * 0.08, y, w * 0.84, h * 0.52, T, '#a09490', '#463c3a', o.seed + 5);
  },
  // ---------- The Sea of Tranquility
  moonRocks(ctx, o, T) {
    const { x, y, w, h } = o;
    // jagged moon rocks: hop over
    spikes(ctx, x, y, w, h, 4, T, '#c8c8cc', '#5a5a60', o.seed);
  },
  oldLander(ctx, o, T) {
    const { x, y, w, h } = o;
    // the bottom half of an old lander, gold foil and spindly legs: jump on top
    ctx.strokeStyle = T('#a8a8b0');
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + h * 0.6);
    ctx.lineTo(x, y + h);
    ctx.moveTo(x + w - 8, y + h * 0.6);
    ctx.lineTo(x + w, y + h);
    ctx.stroke();
    ctx.fillStyle = T('#8a8a92');
    ctx.fillRect(x - 4, y + h - 3, 10, 3);
    ctx.fillRect(x + w - 6, y + h - 3, 10, 3);
    ctx.fillStyle = vg(ctx, y, y + h * 0.65, T('#f0d070'), T('#a07a28'));
    ctx.fillRect(x + 6, y, w - 12, h * 0.65);
    ctx.fillStyle = alpha('#ffffff', 0.25);
    for (let k = 0; k < 4; k++) ctx.fillRect(x + 10 + (k * (w - 20)) / 4, y + 3, 6, h * 0.55);
  },
  craterLip(ctx, o, T) {
    const { x, y, w, h } = o;
    // an overhanging lip of rock at the crater edge: duck under
    backPost(ctx, x + w + 8, y, o.ground, 26, T('#3e3e44'));
    ctx.fillStyle = vg(ctx, y, y + h, T('#a8a8ae'), T('#3e3e44'));
    ctx.beginPath();
    ctx.moveTo(x - 12, y + h * 0.3);
    ctx.quadraticCurveTo(x + w * 0.4, y - 8, x + w + 22, y);
    ctx.lineTo(x + w + 22, y + h * 0.9);
    ctx.quadraticCurveTo(x + w * 0.4, y + h * 1.05, x - 8, y + h * 0.8);
    ctx.closePath();
    ctx.fill();
  },
  moonBoulder(ctx, o, T) {
    const { x, y, w, h } = o;
    // a big grey boulder rolled down from the crater rim: climb on top
    rock(ctx, x, y, w, h, T, '#c4c4c8', '#4a4a50', o.seed);
  },
  // ---------- The Moon Base
  baseCrates(ctx, o, T) {
    const { x, y, w, h } = o;
    // supply crates off the last rocket: jump on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#e8ecf4'), T('#8a92a4'));
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = T('#3a6ab0');
    ctx.fillRect(x + 4, y + 4, w - 8, 6);
    ctx.fillStyle = alpha('#000000', 0.2);
    ctx.fillRect(x + w / 2 - 1, y, 2, h);
    ctx.fillStyle = T('#e8a030');
    ctx.fillRect(x + 6, y + h - 10, 10, 6);
  },
  tubeBridge(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a walk tube between two domes, with lit windows: duck under
    backPost(ctx, x + 6, y + h / 2, o.ground, 8, T('#3a3c46'));
    backPost(ctx, x + w - 6, y + h / 2, o.ground, 8, T('#3a3c46'));
    ctx.fillStyle = vg(ctx, y, y + h, T('#d4d8e2'), T('#5a5e6a'));
    rr(ctx, x - 20, y, w + 40, h, h / 2);
    ctx.fill();
    for (let k = 0; k < 4; k++) {
      const wx = x + (k * w) / 3;
      ctx.fillStyle = P.window;
      ctx.fillRect(wx - 5, y + h * 0.3, 10, h * 0.35);
      glow(ctx, wx, y + h * 0.48, 20, P.window, 0.18);
    }
  },
  moonRover(ctx, o, T) {
    const { x, y, w, h } = o;
    // a big parked moon truck with mesh wheels: climb on top
    ctx.fillStyle = T('#2a2a30');
    for (const f of [0.18, 0.5, 0.82]) {
      ctx.beginPath();
      ctx.arc(x + w * f, y + h - h * 0.2, h * 0.2, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = alpha('#c8c8d0', 0.6);
    ctx.lineWidth = 1;
    for (const f of [0.18, 0.5, 0.82]) {
      ctx.beginPath();
      ctx.arc(x + w * f, y + h - h * 0.2, h * 0.12, 0, TAU);
      ctx.stroke();
    }
    ctx.fillStyle = vg(ctx, y, y + h * 0.65, T('#f0f0f4'), T('#8a8e9a'));
    rr(ctx, x, y, w, h * 0.65, 10);
    ctx.fill();
    ctx.fillStyle = T('#2a2e38');
    ctx.fillRect(x + w * 0.62, y + 8, w * 0.3, h * 0.25);
    ctx.fillStyle = alpha('#7ac8ff', 0.5);
    ctx.fillRect(x + w * 0.62 + 3, y + 11, w * 0.3 - 6, h * 0.25 - 6);
    ctx.fillStyle = T('#c83a2a');
    ctx.fillRect(x, y + h * 0.5, w, 4);
  },
};

// ---------------------------------------------------------------- rollers

export function roller(ctx, m, r, T, P) {
  if (m.skin === 'fuelTank') {
    // a white fuel tank rolled off its trailer
    ball(ctx, r, T, '#ffffff', '#9a9aa4');
    ctx.fillStyle = T('#c83a2a');
    ctx.fillRect(-r, -r * 0.18, r * 2, r * 0.36);
  } else if (m.skin === 'hailstone') {
    // a big hailstone bowling across the clouds
    ball(ctx, r, T, '#ffffff', '#8ab8e0');
    ctx.strokeStyle = alpha('#ffffff', 0.7);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.6, 0, TAU);
    ctx.stroke();
  } else if (m.skin === 'lostHelmet') {
    // an astronaut's spare helmet, tumbling, its gold visor flashing
    ball(ctx, r, T, '#ffffff', '#a8acb8');
    ctx.fillStyle = vg(ctx, -r * 0.5, r * 0.5, '#ffd860', '#a87a20');
    ctx.beginPath();
    ctx.ellipse(r * 0.2, 0, r * 0.6, r * 0.45, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = alpha('#ffffff', 0.6);
    ctx.fillRect(r * 0.05, -r * 0.3, r * 0.2, r * 0.12);
  } else if (m.skin === 'spaceRock') {
    // a little asteroid spinning along
    ball(ctx, r, T, '#a09490', '#3a302e');
    ctx.fillStyle = alpha('#000000', 0.3);
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.arc(Math.cos(k * 2.1) * r * 0.5, Math.sin(k * 2.1) * r * 0.5, r * 0.18, 0, TAU);
      ctx.fill();
    }
  } else if (m.skin === 'dustBall') {
    // a ball of moon dust and pebbles
    ball(ctx, r, T, '#d8d8dc', '#6a6a70');
    ctx.fillStyle = alpha('#4a4a50', 0.6);
    for (let k = 0; k < 8; k++) {
      const a = (k * TAU) / 8;
      ctx.fillRect(Math.cos(a) * r * 0.7 - 1, Math.sin(a) * r * 0.7 - 1, 2.4, 2.4);
    }
  } else return false;
  void P;
  return true;
}

// ---------------------------------------------------------------- decor

export const DECOR = {
  boltPlate(ctx, d, T) {
    ctx.fillStyle = T('#8a8e98');
    ctx.fillRect(d.x - 7 * d.s, d.y - 2, 14 * d.s, 2);
    ctx.fillStyle = T('#5a5e68');
    ctx.fillRect(d.x - 5 * d.s, d.y - 2, 2, 2);
    ctx.fillRect(d.x + 4 * d.s, d.y - 2, 2, 2);
  },
  flagLight(ctx, d, T) {
    // a little marker post with a red light on top
    ctx.fillStyle = T('#c8ccd4');
    ctx.fillRect(d.x - 1, d.y - 14 * d.s, 2, 14 * d.s);
    ctx.fillStyle = '#ff5a4a';
    ctx.fillRect(d.x - 2, d.y - 16 * d.s, 4, 3);
    glow(ctx, d.x, d.y - 15 * d.s, 10, '#ff5a4a', 0.3);
  },
  cloudTuft(ctx, d, T) {
    ctx.fillStyle = T('#ffffff');
    ctx.beginPath();
    ctx.arc(d.x - 4 * d.s, d.y, 5 * d.s, Math.PI, 0);
    ctx.arc(d.x + 3 * d.s, d.y, 7 * d.s, Math.PI, 0);
    ctx.fill();
  },
  sparkle(ctx, d, T) {
    ctx.fillStyle = T('#ffffff');
    const s = 4 * d.s;
    ctx.fillRect(d.x - s, d.y - 6, s * 2, 1.2);
    ctx.fillRect(d.x - 0.6, d.y - 6 - s, 1.2, s * 2);
  },
  feather(ctx, d, T) {
    // a feather dropped by a high-flying goose
    ctx.save();
    ctx.translate(d.x, d.y - 2);
    ctx.rotate(-0.4);
    ctx.fillStyle = T('#a8a8b0');
    ctx.beginPath();
    ctx.ellipse(0, 0, 7 * d.s, 2, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  },
  ventGrille(ctx, d, T) {
    ctx.fillStyle = T('#2a2e38');
    ctx.fillRect(d.x - 8, d.y - 1, 16, 3);
    ctx.fillStyle = T('#6a6e78');
    for (let k = 0; k < 4; k++) ctx.fillRect(d.x - 7 + k * 4, d.y - 1, 2, 3);
  },
  stardustPatch(ctx, d) {
    glow(ctx, d.x, d.y - 2, 12, '#c8a8ff', 0.3);
    ctx.fillStyle = '#e8d8ff';
    for (let k = 0; k < 4; k++) ctx.fillRect(d.x - 6 + hash(d.seed + k) * 12, d.y - 1 - hash(d.seed * 3 + k) * 4, 1.4, 1.4);
  },
  footprint(ctx, d, T, P) {
    // a boot print in the moon dust
    ctx.fillStyle = T(mix(P.ground.body, '#000000', 0.2));
    for (const [dx, dy] of [[-6, 0], [6, 1]]) {
      ctx.beginPath();
      ctx.ellipse(d.x + dx, d.y + 2 + dy, 4, 1.4, 0, 0, TAU);
      ctx.fill();
    }
  },
  crater(ctx, d, T, P) {
    const w = 16 * d.s;
    ctx.fillStyle = T(P.ground.top2);
    ctx.beginPath();
    ctx.ellipse(d.x, d.y, w, 3, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = T(mix(P.ground.body, '#000000', 0.3));
    ctx.beginPath();
    ctx.ellipse(d.x, d.y + 1, w * 0.7, 2, 0, 0, TAU);
    ctx.fill();
  },
};

// ---------------------------------------------------------------- foreground

export function foreground(g, kind, x, H, rng) {
  if (kind === 'launchpad') {
    // a lattice tower leg right up close
    g.fillRect(x - 6, 0, 12, H);
    g.fillRect(x + 40, 0, 12, H);
    for (let y = 0; y < H; y += 60) {
      g.save();
      g.translate(x, y);
      g.rotate(0.9);
      g.fillRect(0, -3, 76, 6);
      g.restore();
    }
  } else if (kind === 'cloudtops') {
    // a big soft cloud drifting right in front
    g.beginPath();
    g.arc(x, H, 60 + rng() * 40, Math.PI, 0);
    g.arc(x + 70, H, 50 + rng() * 30, Math.PI, 0);
    g.fill();
  } else if (kind === 'spacestation' || kind === 'moonbase') {
    // a strut of the station or a mast of the base
    g.fillRect(x - 8, 0, 16, H);
    g.fillRect(x - 30, H * 0.3, 60, 8);
  } else if (kind === 'asteroids' || kind === 'moonplain') {
    // a dark rock close by
    g.beginPath();
    g.arc(x, H, 60 + rng() * 50, Math.PI, 0);
    g.fill();
  } else return false;
  return true;
}

// ---------------------------------------------------------------- finale

/** The moon base: a big dome with every window lit, a landing pad with her name and everyone waving. */
function drawBaseFinale(ctx, x, y, T, P, t, open) {
  // the landing pad, a ring of lights round it
  ctx.fillStyle = T('#5a5a62');
  ctx.fillRect(x + 380, y - 6, 180, 6);
  ctx.fillStyle = T('#e8c030');
  ctx.fillRect(x + 440, y - 5, 60, 3);
  for (let k = 0; k < 6; k++) {
    const on = open || fract(t * 1.2 + k / 6) < 0.5;
    ctx.fillStyle = on ? '#ffd060' : alpha('#ffd060', 0.3);
    ctx.fillRect(x + 384 + k * 34, y - 9, 4, 3);
    if (on) glow(ctx, x + 386 + k * 34, y - 8, 14, '#ffd060', 0.3);
  }
  // the main dome
  ctx.fillStyle = vg(ctx, y - 220, y, T('#e8ecf4'), T('#6a6e7a'));
  ctx.beginPath();
  ctx.ellipse(x + 185, y, 190, 200, 0, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = alpha('#000000', 0.15);
  ctx.lineWidth = 2;
  for (let k = 1; k < 4; k++) {
    ctx.beginPath();
    ctx.ellipse(x + 185, y, 190 * (k / 4), 200, 0, Math.PI, 0);
    ctx.stroke();
  }
  for (let row = 0; row < 2; row++) {
    const n = row ? 4 : 6;
    for (let k = 0; k < n; k++) {
      const wx = x + 185 + (k - (n - 1) / 2) * (row ? 62 : 54);
      const wy = y - 60 - row * 70;
      const lit = open || fract(t * 0.3 + k * 0.17 + row * 0.5) < 0.85;
      ctx.fillStyle = T('#3a3e4a');
      ctx.beginPath();
      ctx.arc(wx, wy, 14, 0, TAU);
      ctx.fill();
      ctx.fillStyle = lit ? P.window : alpha(P.window, 0.3);
      ctx.beginPath();
      ctx.arc(wx, wy, 10, 0, TAU);
      ctx.fill();
      if (lit) glow(ctx, wx, wy, 44, P.window, 0.22);
    }
  }
  // the door, open, with light spilling out
  ctx.fillStyle = open ? P.window : T('#3a3e4a');
  rr(ctx, x + 160, y - 50, 50, 50, 10);
  ctx.fill();
  if (open) glow(ctx, x + 185, y - 20, 100, P.window, 0.35);
  // the flag on top
  ctx.fillStyle = T('#c8ccd4');
  ctx.fillRect(x + 183, y - 250, 3, 52);
  ctx.fillStyle = T('#c83a2a');
  ctx.fillRect(x + 186, y - 250, 30, 18);
  ctx.fillStyle = T('#ffffff');
  ctx.beginPath();
  ctx.arc(x + 201, y - 241, 5, 0, TAU);
  ctx.fill();
  // everyone in space suits, waving
  crowd(ctx, x + 400, y - 8, open ? 6 : 3, T, 26);
  // fireworks of sparks over the dome when she arrives
  if (open) {
    for (let k = 0; k < 3; k++) {
      const f = fract(t * 0.5 + k / 3);
      const cx = x + 80 + k * 110;
      const cy = y - 280 - k * 20;
      for (let j = 0; j < 10; j++) {
        const a = (j * TAU) / 10;
        ctx.fillStyle = alpha(['#ffd060', '#7ac8ff', '#ff7ab0'][k], 1 - f);
        ctx.fillRect(cx + Math.cos(a) * f * 50, cy + Math.sin(a) * f * 50, 3, 3);
      }
    }
  }
}

export const FINALES = { moonbase: drawBaseFinale };
