// Chapter 20 backgrounds: Ocean Deep. The harbour wall and the hulls of moored boats at morning,
// a kelp forest at noon, a coral reef in the afternoon, an old wreck in the sunset light, the open
// blue where the whales sing in the evening and a station glowing on the sea floor at night. Fish,
// boats, kelp, turtles, whales, jellies and lantern fish move, drawn each frame by dyn below.

import { TW, periodic, layer, ridge, hazeOver } from './backgrounds.js';
import { hash } from './rng.js';
import { mix, alpha, TAU, fract } from './util.js';

// ---------------------------------------------------------------- silhouettes

/** A reef or rock outcrop: a bumpy mound. */
function mound(g, x, yb, w, h, col, seed) {
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(x, yb);
  for (let k = 0; k <= 8; k++) {
    const f = k / 8;
    g.lineTo(x + f * w, yb - Math.sin(f * Math.PI) * h * (0.75 + hash(seed + k) * 0.35));
  }
  g.lineTo(x + w, yb);
  g.fill();
}

/** Branching coral: a few forked arms. */
function coral(g, x, yb, h, col, seed) {
  g.strokeStyle = col;
  g.lineCap = 'round';
  const arm = (x0, y0, a, l, w, d) => {
    const x1 = x0 + Math.cos(a) * l;
    const y1 = y0 + Math.sin(a) * l;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
    if (d > 0) {
      arm(x1, y1, a - 0.45, l * 0.7, w * 0.7, d - 1);
      arm(x1, y1, a + 0.4 + hash(seed + d) * 0.2, l * 0.65, w * 0.7, d - 1);
    }
  };
  arm(x, yb, -Math.PI / 2, h * 0.4, Math.max(2, h * 0.08), 3);
  g.lineCap = 'butt';
}

/** A fan of soft coral, a half disc of lace. */
function fan(g, x, yb, r, col) {
  g.strokeStyle = col;
  g.lineWidth = 1.2;
  g.beginPath();
  for (let k = 0; k <= 10; k++) {
    const a = Math.PI + (k * Math.PI) / 10;
    g.moveTo(x, yb);
    g.lineTo(x + Math.cos(a) * r, yb + Math.sin(a) * r);
  }
  for (const f of [0.5, 0.8, 1]) {
    g.moveTo(x - r * f, yb);
    g.arc(x, yb, r * f, Math.PI, 0);
  }
  g.stroke();
}

/** The open sea has no ground line: a soft floor of rocks fading into blue. */
function seabed(g, rng, base, amp, yBot, col, freq = 3) {
  const n = periodic(rng, freq, 2, 0.5);
  const fn = (x) => base - n(x / TW) * amp;
  ridge(g, fn, yBot, col);
  return fn;
}

// ---------------------------------------------------------------- themes

export const THEMES = {
  harbourdive(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.04, 0.5, (g, dyn) => {
        // the surface far above, the harbour wall going down into blue, boats moored on top
        g.fillStyle = alpha('#ffffff', 0.25);
        for (let x = 0; x < TW; x += 40) g.fillRect(x, 26 + Math.sin(x * 0.05) * 3, 26, 2);
        const fn = seabed(g, rng, 380, 40, 620, P.far, 2);
        for (let x = 200; x < TW; x += 1024) {
          // the harbour wall: big blocks stepping down
          g.fillStyle = mix(P.far, '#5a7a8a', 0.25);
          g.fillRect(x, 30, 360, fn(x) - 30);
          g.fillStyle = alpha('#000000', 0.12);
          for (let r = 0; r < 8; r++) g.fillRect(x, 30 + r * 44, 360, 2);
          for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) g.fillRect(x + c * 90 + (r % 2) * 45, 30 + r * 44, 2, 44);
        }
        for (let k = 0; k < 3; k++) dyn.push({ type: 'ocBoat', x: 400 + k * 700, y: 30, s: 1 - k * 0.15, seed: k, vx: k === 1 ? 5 : 0, span: 140 });
        hazeOver(g, P.haze, 60, 620, 0.25, 0.5, 0);
      })
    );
    layers.push(
      layer(140, 640, 0.14, 0.6, (g, dyn) => {
        // pilings of the pier coming down, weed on them, a sunken bicycle and a shopping trolley
        const fn = seabed(g, rng, 400, 14, 640, P.mid, 3);
        for (let x = 60; x < TW; x += 220) {
          g.fillStyle = mix(P.mid, '#3a4a40', 0.3);
          g.fillRect(x, 140, 22, fn(x) - 136);
          g.fillStyle = mix(P.mid, '#4a8a5a', 0.45);
          for (let y = 160; y < fn(x); y += 26) g.fillRect(x - 3, y + hash(x + y) * 10, 28, 6);
        }
        for (let k = 0; k < 4; k++) dyn.push({ type: 'ocFish', x: 300 + k * 512, y: 240 + hash(k) * 80, s: 0.8, n: 14, col: '#c8e0f0', vx: 18 + k * 4, seed: k, span: 160 });
      })
    );
    layers.push(
      layer(280, 660, 0.4, 0.8, (g, dyn) => {
        // seagrass and rocks close by, and a crab or two
        const fn = seabed(g, rng, 420, 8, 660, P.near, 4);
        for (let x = 0; x < TW; x += 9) {
          if (hash(x) < 0.4) continue;
          g.strokeStyle = mix(P.near, '#5ac870', 0.35);
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(x, fn(x) + 2);
          g.quadraticCurveTo(x - 4, fn(x) - 14, x + 2, fn(x) - 22 - hash(x * 3) * 18);
          g.stroke();
        }
        for (let x = 140; x < TW; x += 512) mound(g, x, fn(x) + 4, 120, 40, mix(P.near, '#000000', 0.2), x);
        for (let x = 400; x < TW; x += 1024) dyn.push({ type: 'ocCrab', x, y: fn(x) + 2, s: 1, seed: x, span: 40 });
      })
    );
    return { layers, rays: true };
  },
  kelpforest(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.04, 0.5, (g, dyn) => {
        // far kelp in the green haze, otters floating at the top
        g.fillStyle = alpha('#ffffff', 0.25);
        for (let x = 0; x < TW; x += 40) g.fillRect(x, 26 + Math.sin(x * 0.05) * 3, 26, 2);
        const fn = seabed(g, rng, 380, 30, 620, P.far, 2);
        g.strokeStyle = mix(P.far, '#6a8a3a', 0.3);
        for (let x = 0; x < TW; x += 34) {
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(x, fn(x));
          g.bezierCurveTo(x + 20, 260, x - 20, 140, x + hash(x) * 10, 30);
          g.stroke();
        }
        for (let k = 0; k < 2; k++) dyn.push({ type: 'ocOtter', x: 500 + k * 1024, y: 30, s: 1, seed: k, span: 40 });
        hazeOver(g, P.haze, 40, 620, 0.3, 0.5, 0);
      })
    );
    layers.push(
      layer(0, 640, 0.14, 0.6, (g, dyn) => {
        // the kelp stalks proper, swaying, with rocks at their feet
        const fn = seabed(g, rng, 400, 14, 640, P.mid, 3);
        for (let x = 30; x < TW; x += 96) {
          mound(g, x - 30, fn(x) + 6, 60, 18, mix(P.mid, '#000000', 0.15), x);
          dyn.push({ type: 'ocKelp', x, y: fn(x), h: fn(x) - 20 - hash(x) * 60, col: mix(P.mid, '#a8a040', 0.4), seed: x, s: 1, span: 80 });
        }
        for (let k = 0; k < 3; k++) dyn.push({ type: 'ocFish', x: 200 + k * 680, y: 200 + hash(k + 7) * 100, s: 0.9, n: 18, col: '#e0f0e8', vx: 22, seed: k + 3, span: 180 });
      })
    );
    layers.push(
      layer(280, 660, 0.4, 0.8, (g, dyn) => {
        // a garibaldi or two, and sea stars on the rocks
        const fn = seabed(g, rng, 420, 8, 660, P.near, 4);
        for (let x = 60; x < TW; x += 300) mound(g, x, fn(x) + 4, 90 + hash(x) * 60, 30, mix(P.near, '#000000', 0.15), x);
        for (let k = 0; k < 3; k++) dyn.push({ type: 'ocGaribaldi', x: 300 + k * 600, y: fn(300 + k * 600) - 50, s: 1, seed: k, span: 40 });
      })
    );
    return { layers, rays: true };
  },
  coralreef(P, rng) {
    const layers = [];
    const cols = ['#ff8aa8', '#ffb860', '#c88af0', '#5ae0d0', '#ffe060'];
    layers.push(
      layer(0, 620, 0.04, 0.5, (g) => {
        g.fillStyle = alpha('#ffffff', 0.25);
        for (let x = 0; x < TW; x += 40) g.fillRect(x, 26 + Math.sin(x * 0.05) * 3, 26, 2);
        const fn = seabed(g, rng, 370, 50, 620, P.far, 2);
        for (let x = 0; x < TW; x += 60) coral(g, x, fn(x) + 4, 40 + hash(x) * 40, mix(P.far, cols[Math.floor(hash(x * 3) * 5)], 0.2), x);
        hazeOver(g, P.haze, 60, 620, 0.25, 0.5, 0);
      })
    );
    layers.push(
      layer(140, 640, 0.14, 0.6, (g, dyn) => {
        // the reef itself: coral heads, fans, a turtle cruising over
        const fn = seabed(g, rng, 398, 16, 640, P.mid, 3);
        for (let x = 0; x < TW; x += 140) mound(g, x, fn(x) + 4, 120, 30 + hash(x) * 30, mix(P.mid, '#5a4a6a', 0.3), x);
        for (let x = 20; x < TW; x += 46) {
          const c = mix(P.mid, cols[Math.floor(hash(x * 5) * 5)], 0.5);
          if (hash(x) > 0.5) coral(g, x, fn(x) - 10, 50 + hash(x * 7) * 30, c, x);
          else fan(g, x, fn(x) - 8, 20 + hash(x * 9) * 16, c);
        }
        dyn.push({ type: 'ocTurtle', x: 300, y: 220, s: 1, vx: 14, span: 80 });
        for (let k = 0; k < 4; k++) dyn.push({ type: 'ocFish', x: 100 + k * 512, y: 250 + hash(k + 11) * 80, s: 0.8, n: 10, col: ['#ffd84a', '#5ac8ff', '#ff8a5a', '#ffffff'][k], vx: 16 + k * 5, seed: k + 9, span: 160 });
      })
    );
    layers.push(
      layer(280, 660, 0.4, 0.8, (g, dyn) => {
        const fn = seabed(g, rng, 420, 8, 660, P.near, 4);
        for (let x = 0; x < TW; x += 70) coral(g, x, fn(x) + 4, 50 + hash(x) * 30, mix(P.near, cols[Math.floor(hash(x * 3) * 5)], 0.35), x + 1);
        for (let k = 0; k < 3; k++) dyn.push({ type: 'ocClown', x: 200 + k * 700, y: fn(200 + k * 700) - 20, s: 1, seed: k, span: 30 });
      })
    );
    return { layers, rays: true };
  },
  shipwreck(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.04, 0.5, (g) => {
        // the surface glowing rose and gold, a far reef in the dimming blue
        g.fillStyle = alpha('#ffe0c0', 0.3);
        for (let x = 0; x < TW; x += 40) g.fillRect(x, 26 + Math.sin(x * 0.05) * 3, 26, 2);
        seabed(g, rng, 380, 40, 620, P.far, 2);
        hazeOver(g, P.haze, 60, 620, 0.3, 0.5, 0);
      })
    );
    layers.push(
      layer(100, 640, 0.14, 0.6, (g, dyn) => {
        // the great wreck on its side: hull, broken masts, gun ports, fish going in and out
        const fn = seabed(g, rng, 400, 12, 640, P.mid, 3);
        for (let x = 200; x < TW; x += 1024) {
          const yb = fn(x) + 8;
          g.fillStyle = mix(P.mid, '#4a3a2a', 0.35);
          g.beginPath();
          g.moveTo(x, yb);
          g.quadraticCurveTo(x - 20, yb - 120, x + 60, yb - 150);
          g.lineTo(x + 520, yb - 170);
          g.lineTo(x + 660, yb - 200);
          g.quadraticCurveTo(x + 610, yb - 70, x + 560, yb);
          g.fill();
          g.fillRect(x + 10, yb - 190, 110, 60);
          g.fillStyle = mix(P.mid, '#000000', 0.35);
          for (let k = 0; k < 7; k++) g.fillRect(x + 80 + k * 64, yb - 100, 20, 16);
          g.strokeStyle = mix(P.mid, '#4a3a2a', 0.3);
          g.lineWidth = 10;
          g.beginPath();
          g.moveTo(x + 200, yb - 160);
          g.lineTo(x + 150, yb - 340);
          g.moveTo(x + 380, yb - 166);
          g.lineTo(x + 470, yb - 300);
          g.stroke();
          g.lineWidth = 4;
          g.beginPath();
          g.moveTo(x + 110, yb - 290);
          g.lineTo(x + 210, yb - 320);
          g.stroke();
          dyn.push({ type: 'ocFish', x: x + 300, y: yb - 200, s: 0.8, n: 12, col: '#ffe0c0', vx: 0, seed: x, span: 200, circle: true });
        }
      })
    );
    layers.push(
      layer(280, 660, 0.4, 0.8, (g, dyn) => {
        // ribs of a smaller boat, barrels in the sand, an octopus at home in a jar
        const fn = seabed(g, rng, 420, 8, 660, P.near, 4);
        for (let x = 100; x < TW; x += 512) {
          g.strokeStyle = mix(P.near, '#3a2a1a', 0.3);
          g.lineWidth = 6;
          for (let k = 0; k < 6; k++) {
            g.beginPath();
            g.moveTo(x + k * 22, fn(x) + 4);
            g.quadraticCurveTo(x + k * 22 - 18, fn(x) - 40, x + k * 22 + 4, fn(x) - 70 + k * 6);
            g.stroke();
          }
        }
        for (let x = 360; x < TW; x += 1024) dyn.push({ type: 'ocOctopus', x, y: fn(x) + 2, s: 1, seed: x, span: 50 });
      })
    );
    return { layers, rays: true };
  },
  whalesong(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.03, 0.5, (g, dyn) => {
        // the open blue: the whales go over here, and far away the floor drops off
        seabed(g, rng, 450, 30, 620, P.far, 2);
        dyn.push({ type: 'ocWhale', x: 200, y: 180, s: 1, vx: 9, span: 520 });
        hazeOver(g, P.haze, 100, 620, 0.25, 0.4, 0);
      })
    );
    layers.push(
      layer(140, 640, 0.14, 0.6, (g, dyn) => {
        // pinnacles of dark rock with sponges, a manta looping over them
        const fn = seabed(g, rng, 400, 18, 640, P.mid, 3);
        for (let x = 80; x < TW; x += 380) {
          g.fillStyle = mix(P.mid, '#2a3a5a', 0.3);
          g.beginPath();
          g.moveTo(x, fn(x) + 6);
          g.lineTo(x + 20, fn(x) - 140 - hash(x) * 80);
          g.lineTo(x + 50, fn(x) - 120 - hash(x * 3) * 60);
          g.lineTo(x + 80, fn(x) + 6);
          g.fill();
        }
        dyn.push({ type: 'ocManta', x: 700, y: 230, s: 1, vx: 20, span: 80 });
      })
    );
    layers.push(
      layer(280, 660, 0.4, 0.8, (g) => {
        const fn = seabed(g, rng, 420, 8, 660, P.near, 4);
        for (let x = 50; x < TW; x += 260) mound(g, x, fn(x) + 4, 80 + hash(x) * 60, 26, mix(P.near, '#000000', 0.2), x);
      })
    );
    return { layers, rays: true };
  },
  deepstation(P, rng) {
    const layers = [];
    layers.push(
      layer(60, 620, 0.04, 0.5, (g, dyn) => {
        // blackness, and far off the lights of other station modules on the floor
        const fn = seabed(g, rng, 420, 20, 620, P.far, 2);
        for (let x = 300; x < TW; x += 700) dyn.push({ type: 'ocLights', x, y: fn(x) - 10, s: 0.6, seed: x, span: 80 });
        for (let k = 0; k < 4; k++) dyn.push({ type: 'ocLantern', x: 200 + k * 512, y: 120 + hash(k) * 160, s: 1, n: 10, vx: 8 + k * 3, seed: k, span: 150 });
      })
    );
    layers.push(
      layer(140, 640, 0.14, 0.6, (g, dyn) => {
        // tube worms by a warm vent, jellies drifting up glowing
        const fn = seabed(g, rng, 400, 14, 640, P.mid, 3);
        for (let x = 100; x < TW; x += 340) {
          for (let k = 0; k < 9; k++) {
            g.fillStyle = mix(P.mid, '#e8e0d0', 0.3);
            g.fillRect(x + k * 6, fn(x) - 20 - hash(x + k) * 20, 3, 30);
            g.fillStyle = mix(P.mid, '#e83a3a', 0.6);
            g.fillRect(x + k * 6 - 1, fn(x) - 24 - hash(x + k) * 20, 5, 5);
          }
        }
        for (let k = 0; k < 5; k++) dyn.push({ type: 'ocJelly', x: 150 + k * 410, y: 160 + hash(k + 4) * 160, s: 0.8 + hash(k) * 0.4, seed: k, span: 50 });
      })
    );
    layers.push(
      layer(280, 660, 0.4, 0.8, (g, dyn) => {
        // the station's cables and marker posts with lights on top
        const fn = seabed(g, rng, 420, 8, 660, P.near, 4);
        for (let x = 0; x < TW; x += 256) {
          g.fillStyle = mix(P.near, '#3a4458', 0.4);
          g.fillRect(x, fn(x) - 60, 5, 64);
          dyn.push({ type: 'ocBeacon', x: x + 2.5, y: fn(x) - 62, s: 1, seed: x, span: 40 });
        }
      })
    );
    return { layers };
  },
};

// ---------------------------------------------------------------- moving parts

export function dyn(ctx, d, x, y, t) {
  const s = d.s;
  if (d.type === 'ocBoat') {
    // the hull of a boat on the surface, seen from below, rocking
    const r = Math.sin(t * 0.9 + d.seed * 2) * 0.04;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(r);
    ctx.scale(s, s);
    ctx.fillStyle = 'rgba(20,40,60,0.55)';
    ctx.beginPath();
    ctx.moveTo(-90, -4);
    ctx.lineTo(90, -4);
    ctx.quadraticCurveTo(80, 30, 20, 34);
    ctx.lineTo(-60, 30);
    ctx.quadraticCurveTo(-90, 20, -90, -4);
    ctx.fill();
    ctx.fillRect(-10, 30, 20, 14);
    ctx.strokeStyle = 'rgba(20,40,60,0.4)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(60, 20);
    ctx.lineTo(120, 400);
    ctx.stroke();
    ctx.restore();
    return true;
  }
  if (d.type === 'ocFish') {
    // a school of fish turning together; `circle` ones mill around one place
    ctx.fillStyle = d.col;
    for (let k = 0; k < d.n; k++) {
      const h1 = hash(d.seed * 31 + k);
      const h2 = hash(d.seed * 17 + k * 3);
      let fx;
      let fy;
      if (d.circle) {
        const a = t * (0.5 + h1 * 0.3) + h2 * TAU;
        fx = x + Math.cos(a) * (40 + h1 * 60) * s;
        fy = y + Math.sin(a) * (20 + h2 * 30) * s;
      } else {
        fx = x + (h1 - 0.5) * 120 * s + Math.sin(t * 1.3 + k) * 6;
        fy = y + (h2 - 0.5) * 50 * s + Math.sin(t * 0.9 + k * 0.7) * 8 + Math.sin(t * 0.4) * 14;
      }
      const dir = d.circle ? (Math.sin(t * (0.5 + h1 * 0.3) + h2 * TAU) > 0 ? -1 : 1) : 1;
      ctx.beginPath();
      ctx.ellipse(fx, fy, 5 * s, 1.8 * s, 0, 0, TAU);
      ctx.moveTo(fx - 4 * s * dir, fy);
      ctx.lineTo(fx - 8 * s * dir, fy - 2.4 * s);
      ctx.lineTo(fx - 8 * s * dir, fy + 2.4 * s);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'ocKelp') {
    // a kelp stalk to the surface, swaying, with its leaves and floats
    const sw = Math.sin(t * 0.7 + d.seed * 0.01) * 18;
    const top = y - d.h;
    ctx.strokeStyle = d.col;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x - 10, y - d.h * 0.33, x + 10 + sw * 0.5, y - d.h * 0.66, x + sw, top);
    ctx.stroke();
    ctx.fillStyle = d.col;
    for (let k = 1; k < 9; k++) {
      const f = k / 9;
      const lx = x + sw * f * f + Math.sin(f * 6) * 6;
      const ly = y - d.h * f;
      ctx.beginPath();
      ctx.ellipse(lx + (k % 2 ? 10 : -10), ly, 12, 4, k % 2 ? 0.5 : -0.5, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'ocOtter') {
    // a sea otter floating on its back at the top, paws on its tummy
    const bob = Math.sin(t * 1.5 + d.seed) * 2;
    ctx.fillStyle = 'rgba(40,30,20,0.75)';
    ctx.beginPath();
    ctx.ellipse(x, y + bob, 22, 6, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 22, y - 2 + bob, 6, 0, TAU);
    ctx.fill();
    return true;
  }
  if (d.type === 'ocGaribaldi') {
    // a bright orange garibaldi fish, darting about a rock
    const fx = x + Math.sin(t * 0.8 + d.seed) * 30;
    const fy = y + Math.sin(t * 1.3 + d.seed) * 8;
    ctx.fillStyle = '#ff8a1a';
    ctx.beginPath();
    ctx.ellipse(fx, fy, 9, 5, 0, 0, TAU);
    const dir = Math.cos(t * 0.8 + d.seed) > 0 ? 1 : -1;
    ctx.moveTo(fx - 7 * dir, fy);
    ctx.lineTo(fx - 13 * dir, fy - 4);
    ctx.lineTo(fx - 13 * dir, fy + 4);
    ctx.fill();
    return true;
  }
  if (d.type === 'ocTurtle') {
    // a sea turtle rowing slowly over the reef
    const fl = Math.sin(t * 1.6) * 0.5;
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 0.5) * 8);
    ctx.scale(s, s);
    ctx.fillStyle = 'rgba(40,70,60,0.85)';
    for (const sg of [-1, 1]) {
      ctx.save();
      ctx.translate(12, 4 * sg);
      ctx.rotate(sg * (0.6 + fl));
      ctx.beginPath();
      ctx.ellipse(0, sg * 14, 5, 15, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(34, 0, 7, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(90,110,70,0.9)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 16, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,60,40,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-14, -8);
    ctx.lineTo(14, 8);
    ctx.moveTo(-14, 8);
    ctx.lineTo(14, -8);
    ctx.stroke();
    ctx.restore();
    return true;
  }
  if (d.type === 'ocClown') {
    // clownfish ducking in and out of an anemone
    ctx.strokeStyle = 'rgba(255,170,200,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k < 9; k++) {
      const a = Math.PI + (k * Math.PI) / 8;
      ctx.moveTo(x, y + 20);
      ctx.lineTo(x + Math.cos(a) * 18 + Math.sin(t * 2 + k) * 3, y + 20 + Math.sin(a) * 18);
    }
    ctx.stroke();
    for (let k = 0; k < 2; k++) {
      const a = t * (0.9 + k * 0.3) + d.seed + k * 3;
      const fx = x + Math.cos(a) * 16;
      const fy = y + 4 + Math.sin(a * 1.4) * 6;
      ctx.fillStyle = '#ff7a1a';
      ctx.beginPath();
      ctx.ellipse(fx, fy, 5, 3, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(fx - 1, fy - 3, 1.6, 6);
    }
    return true;
  }
  if (d.type === 'ocCrab') {
    // a crab sidling back and forth
    const cx = x + Math.sin(t * 0.6 + d.seed) * 24;
    ctx.fillStyle = 'rgba(200,80,50,0.9)';
    ctx.beginPath();
    ctx.ellipse(cx, y - 5, 8, 5, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(cx - 9, y - 3, 2, 3);
    ctx.fillRect(cx + 7, y - 3, 2, 3);
    const pinch = Math.sin(t * 6) > 0 ? 1 : 0;
    ctx.fillRect(cx - 13, y - 10 - pinch, 4, 4);
    ctx.fillRect(cx + 9, y - 10 - pinch, 4, 4);
    return true;
  }
  if (d.type === 'ocOctopus') {
    // an octopus peeping out of a jar, waving one arm
    ctx.fillStyle = 'rgba(120,80,60,0.9)';
    ctx.beginPath();
    ctx.ellipse(x, y - 12, 10, 14, -0.3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(200,90,90,0.95)';
    ctx.beginPath();
    ctx.arc(x + 8, y - 26, 6, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(200,90,90,0.95)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x + 12, y - 24);
    ctx.quadraticCurveTo(x + 26, y - 30 + Math.sin(t * 2) * 8, x + 30, y - 16 + Math.sin(t * 2.6) * 6);
    ctx.stroke();
    return true;
  }
  if (d.type === 'ocWhale') {
    // a humpback and her calf, swimming slowly over
    const tail = Math.sin(t * 0.8) * 0.25;
    const draw = (wx, wy, sc) => {
      ctx.save();
      ctx.translate(wx, wy + Math.sin(t * 0.4) * 6 * sc);
      ctx.scale(sc, sc);
      ctx.fillStyle = 'rgba(14,26,56,0.88)';
      ctx.beginPath();
      ctx.moveTo(160, 0);
      ctx.quadraticCurveTo(150, -36, 60, -38);
      ctx.quadraticCurveTo(-60, -34, -150, -6);
      ctx.lineTo(-150, 6);
      ctx.quadraticCurveTo(-40, 34, 80, 30);
      ctx.quadraticCurveTo(150, 26, 160, 0);
      ctx.fill();
      ctx.save();
      ctx.translate(-150, 0);
      ctx.rotate(tail);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-30, -40, -46, -36);
      ctx.quadraticCurveTo(-30, 0, -46, 36);
      ctx.quadraticCurveTo(-30, 40, 0, 0);
      ctx.fill();
      ctx.restore();
      ctx.beginPath();
      ctx.ellipse(40, 30, 50, 9, 0.5 + tail * 0.4, 0, TAU);
      ctx.fill();
      // the long grooves of a humpback's throat, and a pale eye
      ctx.strokeStyle = 'rgba(160,190,230,0.22)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let k = 0; k < 4; k++) {
        ctx.moveTo(30, 12 + k * 4);
        ctx.quadraticCurveTo(100, 22 + k * 3, 152, 4 + k * 3);
      }
      ctx.stroke();
      ctx.fillStyle = 'rgba(180,210,240,0.5)';
      ctx.beginPath();
      ctx.arc(110, -4, 3, 0, TAU);
      ctx.fill();
      ctx.restore();
    };
    draw(x, y, s);
    draw(x + 150 * s, y + 70 * s, s * 0.42);
    return true;
  }
  if (d.type === 'ocManta') {
    // a manta ray flying over the rocks
    const fl = Math.sin(t * 1.4) * 14;
    ctx.fillStyle = 'rgba(10,18,40,0.85)';
    ctx.beginPath();
    ctx.moveTo(x + 30, y);
    ctx.quadraticCurveTo(x, y - 40 - fl, x - 20, y - 50 - fl);
    ctx.quadraticCurveTo(x - 10, y, x - 40, y);
    ctx.quadraticCurveTo(x - 10, y, x - 20, y + 50 + fl);
    ctx.quadraticCurveTo(x, y + 40 + fl, x + 30, y);
    ctx.fill();
    ctx.fillRect(x - 70, y - 1, 32, 2);
    return true;
  }
  if (d.type === 'ocLantern') {
    // a shoal of lantern fish, each with its own little light
    for (let k = 0; k < d.n; k++) {
      const h1 = hash(d.seed * 31 + k);
      const fx = x + (h1 - 0.5) * 140 + Math.sin(t * 0.7 + k) * 10;
      const fy = y + (hash(d.seed * 7 + k) - 0.5) * 60 + Math.sin(t * 0.5 + k * 1.3) * 10;
      const on = 0.5 + 0.5 * Math.sin(t * 2 + k * 1.7);
      ctx.fillStyle = `rgba(160,255,200,${0.3 + on * 0.6})`;
      ctx.fillRect(fx, fy, 2.6, 2.6);
      ctx.fillStyle = `rgba(160,255,200,${on * 0.12})`;
      ctx.beginPath();
      ctx.arc(fx + 1.3, fy + 1.3, 7, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'ocJelly') {
    // a deep-sea jelly drifting up, glowing like a paper lamp
    const f = fract(t * 0.03 + d.seed * 0.21);
    const jy = y - f * 140 + 70;
    const pulse = 0.85 + 0.15 * Math.sin(t * 2 + d.seed);
    const col = ['#ff7ad8', '#7af0ff', '#c89aff', '#9affc8', '#ffd07a'][d.seed % 5];
    const g = ctx.createRadialGradient(x, jy, 0, x, jy, 40 * s);
    g.addColorStop(0, alpha(col, 0.3));
    g.addColorStop(1, alpha(col, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - 40 * s, jy - 40 * s, 80 * s, 80 * s);
    ctx.fillStyle = alpha(col, 0.7);
    ctx.beginPath();
    ctx.ellipse(x, jy, 14 * s * pulse, 10 * s, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = alpha(col, 0.5);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const tx = x + (k - 2) * 5 * s;
      ctx.moveTo(tx, jy);
      ctx.quadraticCurveTo(tx + Math.sin(t * 2 + k) * 5, jy + 18 * s, tx + Math.sin(t * 1.5 + k) * 4, jy + 34 * s);
    }
    ctx.stroke();
    return true;
  }
  if (d.type === 'ocLights') {
    // a far module of the station: a row of round windows in the dark
    for (let k = 0; k < 5; k++) {
      const on = fract(t * 0.2 + k * 0.31 + hash(d.seed)) < 0.85;
      ctx.fillStyle = on ? 'rgba(255,230,150,0.85)' : 'rgba(255,230,150,0.2)';
      ctx.beginPath();
      ctx.arc(x + k * 14 * s, y, 3.4 * s, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'ocBeacon') {
    // a marker post's light, blinking
    const on = fract(t * 0.7 + hash(d.seed) * 3) < 0.35;
    ctx.fillStyle = on ? '#7af0ff' : 'rgba(122,240,255,0.25)';
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, TAU);
    ctx.fill();
    if (on) {
      ctx.fillStyle = 'rgba(122,240,255,0.15)';
      ctx.beginPath();
      ctx.arc(x, y, 14, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  return false;
}
