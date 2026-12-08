// Chapter 10 world art: ground, pits, props, rollers and the Great Tree at the end. Same
// contract as art.js (world coordinates, tone function T applied to every colour).

import { hash } from './rng.js';
import { rr, vg, edgeShade, blades, backPost } from './art.js';
import { mix, alpha, TAU, fract, clamp } from './util.js';

// ---------------------------------------------------------------- ground

function body(ctx, s, sx0, sx1, bottom, T, G, depth = 130) {
  ctx.fillStyle = vg(ctx, s.y, s.y + depth, T(G.body), T(G.deep));
  ctx.fillRect(sx0, s.y, sx1 - sx0, bottom - s.y);
}

function topBand(ctx, s, sx0, sx1, T, G, h = 10, wobble = 1.2) {
  ctx.fillStyle = vg(ctx, s.y - 2, s.y + h, T(G.top2), T(G.top));
  ctx.beginPath();
  ctx.moveTo(sx0, s.y + h);
  for (let x = Math.floor(sx0 / 9) * 9; x <= sx1 + 9; x += 9) ctx.lineTo(clamp(x, sx0, sx1), s.y - 1 - hash(x) * wobble);
  ctx.lineTo(sx1, s.y + h);
  ctx.fill();
}

/** A deck of planks: boards with gaps and nail heads, on dark beams. */
function planks(ctx, s, sx0, sx1, T, light, dark, h = 9) {
  ctx.fillStyle = vg(ctx, s.y, s.y + h, T(light), T(dark));
  ctx.fillRect(sx0, s.y, sx1 - sx0, h);
  ctx.fillStyle = alpha('#1a0e06', 0.5);
  for (let x = Math.floor(sx0 / 22) * 22; x < sx1; x += 22) ctx.fillRect(x, s.y, 1.4, h);
  ctx.fillStyle = alpha('#ffffff', 0.12);
  ctx.fillRect(sx0, s.y, sx1 - sx0, 1.4);
}

/** Leaf litter: fallen leaves in browns and greens along the top. */
function litter(ctx, s, sx0, sx1, T, cols) {
  for (let x = Math.floor(sx0 / 7) * 7; x < sx1; x += 7) {
    if (hash(x * 3) < 0.4) continue;
    ctx.fillStyle = T(cols[Math.floor(hash(x * 5) * cols.length)]);
    ctx.beginPath();
    ctx.ellipse(x, s.y + 1 + hash(x) * 3, 3.4, 1.4, hash(x * 7) * 3, 0, TAU);
    ctx.fill();
  }
}

export const GREEN_SEG = {
  canopy(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    // nothing under the walkway but leaves and mist, a long way down
    ctx.fillStyle = vg(ctx, s.y, s.y + 160, T(mix(P.near, P.haze, 0.3)), T(P.fore));
    ctx.fillRect(sx0, s.y, sx1 - sx0, bottom - s.y);
    ctx.strokeStyle = alpha('#c8b080', 0.35);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = Math.floor(sx0 / 18) * 18; x < sx1; x += 18) {
      ctx.moveTo(x, s.y + 9);
      ctx.lineTo(x + 9, s.y + 26);
      ctx.lineTo(x + 18, s.y + 9);
    }
    ctx.stroke();
    planks(ctx, s, sx0, sx1, T, G.top2, G.top, 9);
    // the hand-ropes either side
    ctx.strokeStyle = T('#a08a5a');
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(sx0, s.y - 26);
    ctx.lineTo(sx1, s.y - 26);
    ctx.stroke();
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let x = Math.floor(sx0 / 44) * 44; x < sx1; x += 44) {
      ctx.moveTo(x, s.y);
      ctx.lineTo(x, s.y - 26);
    }
    ctx.stroke();
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.3));
  },

  falls(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 140);
    // dark wet rock, shining where the spray lands
    ctx.fillStyle = alpha('#ffffff', 0.08);
    for (let x = Math.floor(sx0 / 41) * 41; x < sx1; x += 41) ctx.fillRect(x + hash(x) * 10, s.y + 16 + hash(x * 3) * 40, 14, 2);
    topBand(ctx, s, sx0, sx1, T, G, 8, 1);
    blades(ctx, s, sx0, sx1, T(G.top2), 2, 5, 5.3);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.45));
  },

  riverboat(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    // a jetty on piles over brown water
    const river = mix(P.water, '#24343a', 0.45);
    ctx.fillStyle = vg(ctx, s.y + 10, bottom, T(river), T(mix(river, '#000000', 0.55)));
    ctx.fillRect(sx0, s.y + 9, sx1 - sx0, bottom - s.y - 9);
    ctx.fillStyle = T(mix(G.body, '#000000', 0.45));
    for (let x = Math.floor(sx0 / 70) * 70 + 20; x < sx1; x += 70) ctx.fillRect(x, s.y + 9, 7, bottom - s.y);
    ctx.fillStyle = alpha('#fff0d0', 0.15);
    for (let k = 0; k < 4; k++) ctx.fillRect(sx0, s.y + 40 + k * 18, sx1 - sx0, 1);
    planks(ctx, s, sx0, sx1, T, G.top2, G.top, 10);
  },

  igapo(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 110);
    // a bank of roots and peat, the flood line drawn on it
    ctx.strokeStyle = alpha('#c8b890', 0.3);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(sx0, s.y + 18);
    ctx.lineTo(sx1, s.y + 18);
    ctx.stroke();
    ctx.strokeStyle = T(mix(G.top, '#2a1a10', 0.5));
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = Math.floor(sx0 / 30) * 30; x < sx1; x += 30) {
      ctx.moveTo(x, s.y + 2);
      ctx.quadraticCurveTo(x + 8, s.y + 14, x + 4 + hash(x) * 14, s.y + 28);
    }
    ctx.stroke();
    topBand(ctx, s, sx0, sx1, T, G, 8, 0.8);
    litter(ctx, s, sx0, sx1, T, ['#6a5a2a', '#8a6a3a', '#4a5a2a']);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },

  firefly(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 110);
    topBand(ctx, s, sx0, sx1, T, G, 9, 0.8);
    blades(ctx, s, sx0, sx1, T(G.top2), 3, 7, 4.1);
    litter(ctx, s, sx0, sx1, T, ['#3a4a1a', '#5a3a1a', '#2a3a14']);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },

  greattree(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 110);
    // roots of the Great Tree running under everything
    ctx.strokeStyle = T(mix(G.body, '#4a3a24', 0.5));
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let x = Math.floor(sx0 / 90) * 90; x < sx1; x += 90) {
      ctx.moveTo(x, s.y + 4);
      ctx.bezierCurveTo(x + 30, s.y + 20, x + 60, s.y + 6, x + 90, s.y + 16);
    }
    ctx.stroke();
    topBand(ctx, s, sx0, sx1, T, G, 9, 0.8);
    // a few glowing fungi in the moss
    for (let x = Math.floor(sx0 / 37) * 37; x < sx1; x += 37) {
      if (hash(x * 13) < 0.7) continue;
      ctx.fillStyle = alpha('#9affc8', 0.7);
      ctx.fillRect(x, s.y - 2, 3, 2);
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
};

/** Pits for the chapter 10 terrains. Returns false when the terrain is not one of ours. */
export function greenPit(ctx, terr, P, T, a, b, bottom, t) {
  const top = Math.max(a.y, b.y) + 1;
  const x0 = a.x1;
  const w = b.x0 - a.x1;
  const water = (depth, col, glint) => {
    const wy = top + depth;
    ctx.fillStyle = vg(ctx, wy, wy + 70, T(mix(col, '#ffffff', 0.15)), T(mix(col, '#000000', 0.5)));
    ctx.fillRect(x0, wy, w, bottom - wy);
    ctx.strokeStyle = alpha(glint, 0.4);
    ctx.lineWidth = 1;
    for (let k = 0; k < 4; k++) {
      const xx = x0 + fract(hash(k + x0) + t * 0.1) * w;
      ctx.beginPath();
      ctx.moveTo(xx, wy + 3 + k * 6);
      ctx.lineTo(Math.min(x0 + w, xx + 12), wy + 3 + k * 6);
      ctx.stroke();
    }
  };
  const dark = (d = 120) => {
    ctx.fillStyle = vg(ctx, top, top + d, T(mix(P.ground.body, '#000000', 0.35)), T(P.ground.deep));
    ctx.fillRect(x0, top, w, bottom - top);
  };
  if (terr === 'canopy') {
    // a missing stretch of walkway: just mist and leaves far below
    ctx.fillStyle = vg(ctx, top, top + 200, T(mix(P.near, P.haze, 0.45)), T(P.fore));
    ctx.fillRect(x0, top, w, bottom - top);
  } else if (terr === 'falls') {
    dark(40);
    water(30, P.water, '#ffffff');
    ctx.fillStyle = alpha('#ffffff', 0.35);
    for (let k = 0; k < 5; k++) ctx.fillRect(x0 + hash(k + x0) * w, top + 30 + ((t * 30 + k * 7) % 20), 6, 2);
  } else if (terr === 'riverboat') {
    const river = mix(P.water, '#24343a', 0.45);
    ctx.fillStyle = vg(ctx, top + 9, bottom, T(river), T(mix(river, '#000000', 0.55)));
    ctx.fillRect(x0, top + 9, w, bottom - top - 9);
  } else if (terr === 'igapo' || terr === 'firefly') {
    dark(30);
    water(20, P.water, P.seaGlint);
  } else if (terr === 'greattree') {
    dark(160);
  } else return false;
  return true;
}

// ---------------------------------------------------------------- props

/** A broad leaf, pointed, with a midrib and veins. */
function leaf(ctx, cx, cy, l, wd, a, col, vein) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(a);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(l * 0.5, -wd, l, 0);
  ctx.quadraticCurveTo(l * 0.5, wd, 0, 0);
  ctx.fill();
  ctx.strokeStyle = vein;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(l, 0);
  for (let k = 1; k < 5; k++) {
    ctx.moveTo(l * k * 0.2, 0);
    ctx.lineTo(l * k * 0.2 + l * 0.08, -wd * 0.5);
    ctx.moveTo(l * k * 0.2, 0);
    ctx.lineTo(l * k * 0.2 + l * 0.08, wd * 0.5);
  }
  ctx.stroke();
  ctx.restore();
}

/** A woven basket body. */
function weave(ctx, x, y, w, h, T, light = '#c8a060', dark = '#7a5a2a') {
  ctx.fillStyle = vg(ctx, y, y + h, T(light), T(dark));
  rr(ctx, x, y, w, h, 4);
  ctx.fill();
  ctx.strokeStyle = alpha('#3a2a10', 0.35);
  ctx.lineWidth = 1;
  for (let k = 3; k < h; k += 5) {
    ctx.beginPath();
    ctx.moveTo(x + 2, y + k);
    ctx.lineTo(x + w - 2, y + k);
    ctx.stroke();
  }
}

export const GREEN_OB = {
  // ---------- Canopy Walkway
  hoistBasket(ctx, o, T) {
    const { x, y, w, h } = o;
    // a supply basket hauled up on a rope, set down on the planks: fruit, water, a coil of line
    ctx.strokeStyle = T('#a08a5a');
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 4);
    ctx.lineTo(x + w / 2, y - 60);
    ctx.stroke();
    weave(ctx, x, y + 6, w, h - 6, T);
    for (let k = 0; k < 4; k++) {
      ctx.fillStyle = T(['#f2c040', '#e8602a', '#5aa040', '#f08a1a'][k]);
      ctx.beginPath();
      ctx.arc(x + 10 + k * (w - 20) / 3, y + 7, 5, Math.PI, 0);
      ctx.fill();
    }
  },
  rattanThorns(ctx, o, T) {
    const { x, y, w, h } = o;
    // a rattan palm's whip lashed across the walkway: every inch of it hooked with spines
    ctx.strokeStyle = T('#5a6a2a');
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.bezierCurveTo(x + w * 0.2, y - 6, x + w * 0.7, y + h * 0.3, x + w, y + h * 0.2);
    ctx.moveTo(x + w * 0.1, y + h);
    ctx.bezierCurveTo(x + w * 0.4, y + h * 0.2, x + w * 0.8, y + h * 0.6, x + w, y + h);
    ctx.stroke();
    ctx.strokeStyle = T('#e8e0c0');
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let k = 0; k < 30; k++) {
      const u = k / 30;
      const px = x + u * w;
      const py = y + h * (0.2 + 0.6 * Math.abs(Math.sin(u * 5 + o.seed)));
      ctx.moveTo(px, py);
      ctx.lineTo(px - 3, py - 5);
    }
    ctx.stroke();
    leaf(ctx, x + w * 0.6, y + h * 0.3, 22, 7, -0.6, T('#4a7a2a'), T('#2a4a14'));
  },
  lianaCurtain(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a curtain of hanging lianas and roots: duck under the knotted bottom ends
    ctx.fillStyle = T('#3a5a2a');
    ctx.fillRect(x - 10, y - 40, w + 20, 10);
    for (let k = 0; k < Math.floor(w / 7); k++) {
      const lx = x + 3 + k * 7;
      const len = h + 30 + hash(o.seed + k) * 10;
      const sway = Math.sin(t * 1.2 + k * 0.7) * 2;
      ctx.strokeStyle = T(k % 3 ? '#5a4a2a' : '#4a6a2a');
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(lx, y - 30);
      ctx.quadraticCurveTo(lx + sway, y - 30 + len * 0.5, lx + sway * 1.5, y - 30 + len);
      ctx.stroke();
      if (k % 4 === 0) leaf(ctx, lx, y + len * 0.3, 12, 4, 1.2, T('#5a8a3a'), T('#2a4a1a'));
    }
    void P;
  },
  canopyPlatform(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a lookout platform built round a giant trunk: you can run across its deck
    ctx.fillStyle = vg(ctx, y, y + h, T('#8a7a5a'), T('#4a3a24'));
    ctx.fillRect(x + w * 0.38, y, w * 0.24, h);
    ctx.fillStyle = T('#5a4228');
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 10);
    ctx.lineTo(x + w * 0.38, y + h * 0.7);
    ctx.lineTo(x + w * 0.38, y + h * 0.6);
    ctx.lineTo(x + 14, y + 10);
    ctx.moveTo(x + w - 6, y + 10);
    ctx.lineTo(x + w * 0.62, y + h * 0.7);
    ctx.lineTo(x + w * 0.62, y + h * 0.6);
    ctx.lineTo(x + w - 14, y + 10);
    ctx.fill();
    ctx.fillStyle = vg(ctx, y, y + 10, T('#c09a62'), T('#7a5a34'));
    ctx.fillRect(x, y, w, 10);
    ctx.fillStyle = alpha('#1a0e06', 0.5);
    for (let k = 0; k < w; k += 16) ctx.fillRect(x + k, y, 1.2, 10);
    ctx.fillStyle = T('#5a8a3a');
    for (let k = 0; k < 4; k++) leaf(ctx, x + w * 0.4 + k * 8, y + h * 0.3 + k * 12, 18, 5, 0.4 + k, T('#4a8a3a'), T('#2a4a1a'));
    ctx.fillStyle = alpha(P.light, 0.2);
    ctx.fillRect(x, y, w, 1.4);
  },

  // ---------- Thunder Falls
  mossyBoulder(ctx, o, T) {
    const { x, y, w, h } = o;
    // a round black boulder wet with spray, a fur of moss on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#5a5a54'), T('#1e1e1c'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.quadraticCurveTo(x - 2, y + 2, x + w * 0.5, y);
    ctx.quadraticCurveTo(x + w + 2, y + 2, x + w, y + h);
    ctx.fill();
    ctx.fillStyle = T('#5a8a34');
    ctx.beginPath();
    ctx.ellipse(x + w * 0.5, y + 4, w * 0.4, 5, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = alpha('#ffffff', 0.25);
    ctx.fillRect(x + w * 0.25, y + h * 0.35, w * 0.2, 2);
  },
  jaggedRocks(ctx, o, T) {
    const { x, y, w, h } = o;
    // shards of black rock standing up out of the pool, slick and sharp
    for (let k = 0; k < 4; k++) {
      const bx = x + (k * w) / 4;
      const top = y + (k % 2 ? h * 0.25 : 0) + hash(o.seed + k) * 6;
      ctx.fillStyle = vg(ctx, top, y + h, T('#4a4a48'), T('#16161a'));
      ctx.beginPath();
      ctx.moveTo(bx, y + h);
      ctx.lineTo(bx + w / 10, top);
      ctx.lineTo(bx + w / 4 + 2, y + h);
      ctx.fill();
      ctx.fillStyle = alpha('#ffffff', 0.3);
      ctx.fillRect(bx + w / 10 - 1, top + 4, 2, 8);
    }
  },
  ropeBridge(ctx, o, T) {
    const { x, y, w, h } = o;
    // the bottom of a rope bridge hanging low over the trail: slide under its planks
    backPost(ctx, x - 12, y - 20, o.ground, 6, T('#5a4228'));
    backPost(ctx, x + w + 12, y - 20, o.ground, 6, T('#5a4228'));
    ctx.strokeStyle = T('#a08a5a');
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x - 12, y - 18);
    ctx.quadraticCurveTo(x + w / 2, y + h * 0.4, x + w + 12, y - 18);
    ctx.moveTo(x - 12, y - 4);
    ctx.quadraticCurveTo(x + w / 2, y + h * 1.1, x + w + 12, y - 4);
    ctx.stroke();
    const n = Math.floor(w / 9);
    for (let k = 0; k <= n; k++) {
      const u = k / n;
      const px = x + u * w;
      const py = y - 4 + Math.sin(u * Math.PI) * h * 0.55 + h * 0.1;
      ctx.fillStyle = T(k % 2 ? '#8a6a3a' : '#a07a44');
      ctx.fillRect(px - 3.5, py, 7, h * 0.3);
      ctx.strokeStyle = T('#a08a5a');
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px, py - h * 0.5);
      ctx.stroke();
    }
  },
  lookoutHut(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a lookout hut on the rocks facing the falls, thatched, its flat deck on top
    ctx.fillStyle = vg(ctx, y + 14, y + h, T('#9a7a4a'), T('#5a4228'));
    ctx.fillRect(x + 6, y + 14, w - 12, h - 14);
    ctx.fillStyle = T('#c8a868');
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 18);
    ctx.lineTo(x + 10, y);
    ctx.lineTo(x + w - 10, y);
    ctx.lineTo(x + w + 8, y + 18);
    ctx.fill();
    ctx.strokeStyle = alpha('#6a5228', 0.6);
    ctx.lineWidth = 1;
    for (let k = 0; k < w; k += 6) {
      ctx.beginPath();
      ctx.moveTo(x + k, y + 2);
      ctx.lineTo(x + k - 4, y + 18);
      ctx.stroke();
    }
    ctx.fillStyle = T('#2a1a0e');
    ctx.fillRect(x + w * 0.4, y + h * 0.45, w * 0.2, h * 0.55);
    ctx.fillRect(x + w * 0.15, y + h * 0.4, 12, 10);
    ctx.fillRect(x + w * 0.72, y + h * 0.4, 12, 10);
    ctx.fillStyle = alpha(P.light, 0.25);
    ctx.fillRect(x - 6, y + 1, w + 12, 1.4);
  },

  // ---------- Riverboat Landing
  bananaCrates(ctx, o, T) {
    const { x, y, w, h } = o;
    // slatted crates of green bananas waiting for the steamer
    for (let k = 0; k < 2; k++) {
      const bx = x + (k * w) / 2;
      const bw = w / 2 - 2;
      ctx.fillStyle = vg(ctx, y + h * 0.35, y + h, T('#c09060'), T('#7a5432'));
      ctx.fillRect(bx, y + h * 0.35, bw, h * 0.65);
      ctx.fillStyle = alpha('#3a2010', 0.5);
      for (let r = 1; r < 4; r++) ctx.fillRect(bx, y + h * 0.35 + (r * h * 0.65) / 4, bw, 1.2);
      for (let j = 0; j < 5; j++) {
        ctx.strokeStyle = T(j % 2 ? '#8ab040' : '#a8c050');
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(bx + 6 + j * (bw - 12) / 4, y + h * 0.38, 7, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
      }
    }
  },
  fishTraps(ctx, o, T) {
    const { x, y, w, h } = o;
    // a heap of cane fish traps and a net with its hooks still in: keep your feet out of it
    for (let k = 0; k < 2; k++) {
      const bx = x + k * w * 0.45;
      ctx.fillStyle = T(k ? '#b8925a' : '#a07a44');
      ctx.beginPath();
      ctx.moveTo(bx, y + h);
      ctx.lineTo(bx + w * 0.12, y + h * 0.1 + k * 6);
      ctx.lineTo(bx + w * 0.42, y + h * 0.3 + k * 4);
      ctx.lineTo(bx + w * 0.55, y + h);
      ctx.fill();
      ctx.strokeStyle = alpha('#3a2010', 0.5);
      ctx.lineWidth = 1;
      for (let j = 1; j < 5; j++) {
        ctx.beginPath();
        ctx.moveTo(bx + j * w * 0.1, y + h);
        ctx.lineTo(bx + w * 0.12 + j * w * 0.07, y + h * 0.15 + k * 6);
        ctx.stroke();
      }
    }
    ctx.strokeStyle = T('#d8d0b8');
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      ctx.moveTo(x + k * w / 8, y + h * 0.6);
      ctx.lineTo(x + (k + 1) * w / 8, y + h);
      ctx.moveTo(x + (k + 1) * w / 8, y + h * 0.6);
      ctx.lineTo(x + k * w / 8, y + h);
    }
    ctx.stroke();
    ctx.fillStyle = T('#e8402a');
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.arc(x + 8 + k * w * 0.35, y + h * 0.62, 3, 0, TAU);
      ctx.fill();
    }
  },
  cargoHoist(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a derrick swinging a net of cargo over the jetty: slide under the load
    backPost(ctx, x - 14, y - 70, o.ground, 8, T('#5a4228'));
    ctx.strokeStyle = T('#5a4228');
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 66);
    ctx.lineTo(x + w * 0.6, y - 40);
    ctx.stroke();
    const sway = Math.sin(t * 1.3 + o.seed) * 3;
    ctx.strokeStyle = T('#c8b890');
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.6, y - 40);
    ctx.lineTo(x + w * 0.5 + sway, y);
    ctx.stroke();
    ctx.fillStyle = vg(ctx, y, y + h, T('#c09060'), T('#7a5432'));
    rr(ctx, x + sway, y, w, h, 8);
    ctx.fill();
    ctx.strokeStyle = alpha('#2a1a0a', 0.6);
    ctx.beginPath();
    for (let k = 0; k < w; k += 9) {
      ctx.moveTo(x + sway + k, y);
      ctx.lineTo(x + sway + k + 9, y + h);
      ctx.moveTo(x + sway + k + 9, y);
      ctx.lineTo(x + sway + k, y + h);
    }
    ctx.stroke();
    void P;
  },
  cargoStack(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // crates and sacks stacked high on the jetty, a tarpaulin roped over the top
    const rows = 3;
    for (let r = 0; r < rows; r++) {
      const by = y + h - ((r + 1) * h) / rows;
      const inset = r * w * 0.06;
      ctx.fillStyle = vg(ctx, by, by + h / rows, T(r % 2 ? '#a88050' : '#c09a64'), T('#6a4a2a'));
      ctx.fillRect(x + inset, by, w - inset * 2, h / rows - 1);
      ctx.fillStyle = alpha('#2a1a0a', 0.4);
      for (let k = 1; k < 4; k++) ctx.fillRect(x + inset + (k * (w - inset * 2)) / 4, by, 1.4, h / rows - 1);
    }
    ctx.fillStyle = T('#3a6a5a');
    ctx.fillRect(x + w * 0.12, y - 2, w * 0.76, 8);
    ctx.fillStyle = alpha(P.light, 0.25);
    ctx.fillRect(x + w * 0.12, y - 2, w * 0.76, 1.4);
  },

  // ---------- Flooded Forest
  dugoutCanoe(ctx, o, T) {
    const { x, y, w, h } = o;
    // a dugout canoe hauled up on the bank, paddle across it
    ctx.fillStyle = vg(ctx, y, y + h, T('#8a5a34'), T('#4a2e18'));
    ctx.beginPath();
    ctx.moveTo(x, y + 4);
    ctx.quadraticCurveTo(x + w / 2, y + h * 1.4, x + w, y + 4);
    ctx.lineTo(x + w - 6, y);
    ctx.lineTo(x + 6, y);
    ctx.fill();
    ctx.fillStyle = T('#2a1a0e');
    ctx.fillRect(x + 8, y + 2, w - 16, 4);
    ctx.strokeStyle = T('#a07a44');
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.2, y - 4);
    ctx.lineTo(x + w * 0.8, y + 6);
    ctx.stroke();
    ctx.fillStyle = T('#a07a44');
    ctx.beginPath();
    ctx.ellipse(x + w * 0.82, y + 6, 8, 4, 0.2, 0, TAU);
    ctx.fill();
  },
  spinyPalm(ctx, o, T) {
    const { x, y, w, h } = o;
    // a young spiny palm: its trunk and stems covered in long black needles
    ctx.fillStyle = T('#4a3a24');
    ctx.fillRect(x + w / 2 - 4, y + h * 0.4, 8, h * 0.6);
    ctx.strokeStyle = T('#141414');
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let k = 0; k < 20; k++) {
      const py = y + h * 0.42 + hash(o.seed + k) * h * 0.56;
      const side = k % 2 ? 1 : -1;
      ctx.moveTo(x + w / 2 + side * 4, py);
      ctx.lineTo(x + w / 2 + side * 12, py - 3);
    }
    ctx.stroke();
    for (let k = 0; k < 6; k++) leaf(ctx, x + w / 2, y + h * 0.42, w * 0.6, 5, -Math.PI / 2 + (k / 5 - 0.5) * 2.6, T('#3a6a2a'), T('#1a3a10'));
  },
  leaningTrunk(ctx, o, T) {
    const { x, y, w, h } = o;
    // a dead tree fallen against its neighbour, right across the path: slide under it
    ctx.fillStyle = vg(ctx, y, y + h, T('#7a6a50'), T('#3a2e20'));
    ctx.beginPath();
    ctx.moveTo(x - 30, o.ground);
    ctx.lineTo(x - 30 + h, o.ground);
    ctx.lineTo(x + w + 20, y);
    ctx.lineTo(x + w + 20 - h * 0.7, y - 4);
    ctx.fill();
    ctx.fillStyle = vg(ctx, y, y + h, T('#8a7a5a'), T('#4a3a28'));
    rr(ctx, x - 10, y, w + 30, h, h / 2);
    ctx.fill();
    ctx.fillStyle = T('#5a8a3a');
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      ctx.ellipse(x + k * w / 5, y + 3, 7, 3, 0, Math.PI, 0);
      ctx.fill();
    }
    ctx.fillStyle = T('#e8e0d0');
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.ellipse(x + 20 + k * 30, y + h * 0.6, 5, 3, 0, 0, Math.PI);
      ctx.fill();
    }
  },
  fishingPlatform(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a fishing platform on stilts at the edge of the flood, a roof of palm thatch
    ctx.fillStyle = T('#4a3624');
    for (const px of [0.08, 0.36, 0.64, 0.9]) ctx.fillRect(x + w * px - 3, y + 12, 6, h - 12);
    ctx.strokeStyle = T('#4a3624');
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.08, y + h);
    ctx.lineTo(x + w * 0.36, y + 14);
    ctx.moveTo(x + w * 0.64, y + 14);
    ctx.lineTo(x + w * 0.9, y + h);
    ctx.stroke();
    ctx.fillStyle = vg(ctx, y, y + 12, T('#b08a5a'), T('#6a4a2a'));
    ctx.fillRect(x, y, w, 12);
    ctx.fillStyle = alpha('#1a0e06', 0.45);
    for (let k = 0; k < w; k += 14) ctx.fillRect(x + k, y, 1.2, 12);
    ctx.fillStyle = T('#8a7a3a');
    ctx.fillRect(x + w * 0.3, y + h * 0.5, w * 0.3, 3);
    ctx.fillStyle = alpha(P.light, 0.2);
    ctx.fillRect(x, y, w, 1.4);
  },

  // ---------- Firefly Creek
  giantLeaves(ctx, o, T) {
    const { x, y, w, h } = o;
    // a heap of fallen leaves as big as tablecloths, curled at the edges
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = T(['#4a7a2a', '#6a8a34', '#8a7a3a'][k]);
      ctx.beginPath();
      ctx.ellipse(x + w * (0.25 + k * 0.25), y + h * (0.55 - k * 0.1), w * 0.32, h * 0.45, (k - 1) * 0.3, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = alpha('#1a2a0a', 0.5);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + w * (0.25 + k * 0.25) - w * 0.25, y + h * (0.55 - k * 0.1));
      ctx.lineTo(x + w * (0.25 + k * 0.25) + w * 0.25, y + h * (0.55 - k * 0.1));
      ctx.stroke();
    }
    ctx.fillStyle = T('#3a2a14');
    ctx.fillRect(x, y + h - 3, w, 3);
  },
  heliconia(ctx, o, T) {
    const { x, y, w, h } = o;
    // a heliconia: a stiff spike of red and yellow claws on paddle leaves; birds love it, feet don't
    for (let k = 0; k < 2; k++) leaf(ctx, x + w * 0.5, y + h, h * 0.9, 8, -Math.PI / 2 + (k ? 0.5 : -0.5), T('#2e5a24'), T('#163010'));
    ctx.strokeStyle = T('#3a5a1a');
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.5, y + h);
    ctx.lineTo(x + w * 0.52, y + 4);
    ctx.stroke();
    for (let k = 0; k < 6; k++) {
      const py = y + 6 + k * (h * 0.11);
      const side = k % 2 ? 1 : -1;
      ctx.fillStyle = T('#e8302a');
      ctx.beginPath();
      ctx.moveTo(x + w * 0.52, py);
      ctx.lineTo(x + w * 0.52 + side * 13, py - 6);
      ctx.lineTo(x + w * 0.52 + side * 4, py + 5);
      ctx.fill();
      ctx.fillStyle = T('#f2c040');
      ctx.fillRect(x + w * 0.52 + side * 10 - 1, py - 6, 3, 2);
    }
  },
  leafArch(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // one enormous leaf bowed right over the path: run under it, low
    ctx.strokeStyle = T('#3a5a1a');
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 20, o.ground);
    ctx.quadraticCurveTo(x - 30, y - 10, x + 10, y);
    ctx.stroke();
    const sway = Math.sin(t * 0.8 + o.seed) * 0.03;
    leaf(ctx, x + 6, y + 4, w + 20, h * 0.7, 0.08 + sway, T('#3e6e2a'), T('#1e3a12'));
    ctx.fillStyle = alpha('#ffffff', 0.12);
    ctx.fillRect(x + 20, y + 2, w * 0.6, 1.4);
    void P;
  },
  buttressRoots(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // the buttress roots of a forest giant: walls of root fanning out, flat enough on top to run
    ctx.fillStyle = vg(ctx, y, y + h, T('#8a7a5a'), T('#3a2e1e'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.quadraticCurveTo(x + w * 0.2, y + h * 0.3, x + w * 0.4, y);
    ctx.lineTo(x + w * 0.6, y);
    ctx.quadraticCurveTo(x + w * 0.8, y + h * 0.3, x + w, y + h);
    ctx.fill();
    ctx.strokeStyle = alpha('#1e140a', 0.5);
    ctx.lineWidth = 1.4;
    for (let k = 1; k < 4; k++) {
      ctx.beginPath();
      ctx.moveTo(x + w * (0.2 + k * 0.15), y + 6);
      ctx.quadraticCurveTo(x + w * (0.15 + k * 0.2), y + h * 0.6, x + w * k * 0.25, y + h);
      ctx.stroke();
    }
    ctx.fillStyle = T('#5a8a3a');
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 2, w * 0.12, 4, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = alpha(P.light, 0.2);
    ctx.fillRect(x + w * 0.4, y, w * 0.2, 1.4);
  },

  // ---------- The Great Tree
  treeBench(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a bench made from a split log, a lantern and a cup of cocoa on it
    ctx.fillStyle = T('#4a3424');
    ctx.fillRect(x + 6, y + h * 0.4, 6, h * 0.6);
    ctx.fillRect(x + w - 12, y + h * 0.4, 6, h * 0.6);
    ctx.fillStyle = vg(ctx, y + 6, y + h * 0.45, T('#9a7a4a'), T('#5a4228'));
    rr(ctx, x, y + 6, w, h * 0.4, 6);
    ctx.fill();
    const lx = x + w * 0.25;
    const g = ctx.createRadialGradient(lx, y, 0, lx, y, 24);
    g.addColorStop(0, alpha(P.lamp || '#ffc070', 0.5));
    g.addColorStop(1, alpha(P.lamp || '#ffc070', 0));
    ctx.fillStyle = g;
    ctx.fillRect(lx - 24, y - 24, 48, 40);
    ctx.fillStyle = T('#ffd890');
    ctx.fillRect(lx - 4, y - 4, 8, 10);
    ctx.fillStyle = T('#6a3a1a');
    ctx.fillRect(x + w * 0.65, y, 7, 6);
  },
  glowShrooms(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a ring of glowing mushrooms, pale green and humming with light: lovely, and not for stepping on
    for (let k = 0; k < 5; k++) {
      const mx = x + 6 + (k * (w - 12)) / 4;
      const mh = h * (0.5 + hash(o.seed + k) * 0.5);
      const f = 0.7 + 0.3 * Math.sin(t * 2 + k);
      const g = ctx.createRadialGradient(mx, y + h - mh, 0, mx, y + h - mh, 20);
      g.addColorStop(0, `rgba(150,255,190,${0.4 * f})`);
      g.addColorStop(1, 'rgba(150,255,190,0)');
      ctx.fillStyle = g;
      ctx.fillRect(mx - 20, y + h - mh - 20, 40, 40);
      ctx.fillStyle = T('#d8f0e0');
      ctx.fillRect(mx - 1.5, y + h - mh, 3, mh);
      ctx.fillStyle = `rgba(170,255,200,${0.9 * f})`;
      ctx.beginPath();
      ctx.ellipse(mx, y + h - mh, 7, 4, 0, Math.PI, 0);
      ctx.fill();
    }
    void P;
  },
  lanternVines(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // vines strung between the roots, hung with paper lanterns: duck under the lowest
    backPost(ctx, x - 10, y - 14, o.ground, 8, T('#3a2a1a'));
    backPost(ctx, x + w + 10, y - 14, o.ground, 8, T('#3a2a1a'));
    ctx.strokeStyle = T('#3a5a2a');
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 12);
    ctx.quadraticCurveTo(x + w / 2, y + h * 0.3, x + w + 10, y - 12);
    ctx.stroke();
    const n = Math.floor((w + 20) / 18);
    const cols = ['#ffb860', '#ff8a6a', '#ffd890', '#a8e8b0'];
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n;
      const lx = x - 10 + (w + 20) * u;
      const ly = y - 12 + Math.sin(u * Math.PI) * h * 0.3;
      const f = 0.75 + 0.25 * Math.sin(t * 2.6 + k * 1.1 + o.seed);
      const g = ctx.createRadialGradient(lx, ly + h * 0.4, 0, lx, ly + h * 0.4, 18);
      g.addColorStop(0, alpha(cols[k % 4], 0.4 * f));
      g.addColorStop(1, alpha(cols[k % 4], 0));
      ctx.fillStyle = g;
      ctx.fillRect(lx - 18, ly, 36, h);
      ctx.fillStyle = mix(cols[k % 4], '#ffffff', 0.25 * f);
      ctx.beginPath();
      ctx.ellipse(lx, ly + h * 0.45, 6, h * 0.3, 0, 0, TAU);
      ctx.fill();
    }
    void P;
  },
  rootStairs(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // the first steps of the stair that winds up the Great Tree: plank treads on a root, flat on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#6a5a3e'), T('#2a2014'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.quadraticCurveTo(x + w * 0.1, y + h * 0.2, x + w * 0.3, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + h);
    ctx.fill();
    const steps = 5;
    for (let k = 0; k < steps; k++) {
      const sy = y + h - ((k + 1) * h) / steps;
      const sx = x + (k * w * 0.5) / steps;
      ctx.fillStyle = T('#a07a44');
      ctx.fillRect(sx, sy, w * 0.3, 5);
    }
    ctx.fillStyle = T('#a07a44');
    ctx.fillRect(x + w * 0.3, y, w * 0.7, 6);
    const g = ctx.createRadialGradient(x + w * 0.8, y - 10, 0, x + w * 0.8, y - 10, 30);
    g.addColorStop(0, alpha(P.lamp || '#ffc070', 0.45));
    g.addColorStop(1, alpha(P.lamp || '#ffc070', 0));
    ctx.fillStyle = g;
    ctx.fillRect(x + w * 0.8 - 30, y - 40, 60, 60);
    ctx.fillStyle = T('#ffd890');
    ctx.fillRect(x + w * 0.8 - 3, y - 18, 6, 9);
    ctx.fillStyle = T('#3a2a1a');
    ctx.fillRect(x + w * 0.8 - 1, y - 30, 2, 12);
  },
};

// ---------------------------------------------------------------- rollers

export function greenRoller(ctx, m, r, T, P) {
  if (m.skin === 'papaya') {
    // a ripe papaya dropped from a basket, tumbling end over end
    ctx.fillStyle = T('#f08a2a');
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.8, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = alpha('#8ab040', 0.6);
    ctx.beginPath();
    ctx.ellipse(-r * 0.3, -r * 0.2, r * 0.5, r * 0.4, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#5a3a1a');
    ctx.fillRect(r - 3, -1.5, 4, 3);
  } else if (m.skin === 'nutPod') {
    // a Brazil-nut pod: a wooden cannonball that falls out of the trees and keeps going
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 0, 0, 0, r * 1.1);
    g.addColorStop(0, T('#8a6a44'));
    g.addColorStop(1, T('#3a2614'));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#2a1a0e');
    ctx.beginPath();
    ctx.arc(r * 0.55, 0, r * 0.18, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = alpha('#1a0e06', 0.4);
    ctx.lineWidth = 1;
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.arc(0, 0, r * (0.3 + k * 0.13), k, k + 1.6);
      ctx.stroke();
    }
  } else if (m.skin === 'cacaoPod') {
    // a ridged cacao pod, yellow and red, rolling off the bank
    ctx.fillStyle = T('#e8a030');
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.7, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = T('#b85a1a');
    ctx.lineWidth = 1.6;
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.95, r * 0.7 * Math.abs(k) / 2.2 + 0.5, 0, 0, TAU);
      ctx.stroke();
    }
  } else if (m.skin === 'mango') {
    // a mango from the feast, rolling down the root
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 0, 0, 0, r * 1.1);
    g.addColorStop(0, T('#ffd060'));
    g.addColorStop(0.6, T('#f08a2a'));
    g.addColorStop(1, T('#a83a1a'));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.85, 0.3, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#3a6a2a');
    ctx.beginPath();
    ctx.ellipse(r * 0.4, -r * 0.8, r * 0.35, r * 0.12, -0.4, 0, TAU);
    ctx.fill();
  } else return false;
  void P;
  return true;
}

// Chapter 10 decor reuses names already drawn by earlier chapters.
export const GREEN_DECOR = {};

// ---------------------------------------------------------------- foreground

/** Chapter 10 silhouettes for the foreground strip. False if the terrain is not ours. */
export function greenForeground(g, kind, x, H, rng) {
  if (kind === 'canopy' || kind === 'falls' || kind === 'firefly' || kind === 'greattree') {
    // big leaves and fern fronds close to the lens
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + (rng() - 0.5) * 1.8;
      const l = 70 + rng() * 60;
      g.save();
      g.translate(x + (rng() - 0.5) * 60, H + 10);
      g.rotate(a + Math.PI / 2);
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(l * 0.3, -l * 0.5, 0, -l);
      g.quadraticCurveTo(-l * 0.3, -l * 0.5, 0, 0);
      g.fill();
      g.restore();
    }
  } else if (kind === 'riverboat') {
    // a mooring post and a coil of rope
    g.fillRect(x - 10, H - 70, 20, 70);
    g.beginPath();
    g.ellipse(x + 40, H - 8, 30, 10, 0, 0, TAU);
    g.fill();
  } else if (kind === 'igapo') {
    // roots arching out of the water
    for (let k = 0; k < 4; k++) {
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(x - 60 + k * 30, H);
      g.quadraticCurveTo(x - 40 + k * 30, H - 70 - rng() * 30, x - 10 + k * 30, H);
      g.stroke();
    }
  } else return false;
  return true;
}

// ---------------------------------------------------------------- finale

/** The end of the forest: the Great Tree's lowest platform, with everyone already there. */
export function drawGreatTreeHome(ctx, x, y, T, P, t, open) {
  // the trunk, wider than a house, rising out of sight
  const tx = x + 260;
  ctx.fillStyle = vg(ctx, y - 420, y, T('#5a4a34'), T('#241a10'));
  ctx.beginPath();
  ctx.moveTo(tx - 150, y);
  ctx.quadraticCurveTo(tx - 90, y - 60, tx - 80, y - 420);
  ctx.lineTo(tx + 80, y - 420);
  ctx.quadraticCurveTo(tx + 90, y - 60, tx + 150, y);
  ctx.fill();
  // the platform ringing the trunk, with a hammock, a rope ladder and a door into the tree
  const py = y - 120;
  ctx.fillStyle = vg(ctx, py, py + 10, T('#b08a5a'), T('#6a4a2a'));
  ctx.fillRect(tx - 170, py, 340, 10);
  ctx.fillStyle = T('#4a3424');
  for (const px of [-160, -60, 60, 160]) ctx.fillRect(tx + px - 3, py + 10, 6, y - py - 10);
  ctx.strokeStyle = T('#c8b080');
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(tx - 170, py - 22);
  ctx.lineTo(tx + 170, py - 22);
  for (let k = -170; k <= 170; k += 34) {
    ctx.moveTo(tx + k, py);
    ctx.lineTo(tx + k, py - 22);
  }
  ctx.moveTo(tx - 120, py + 10);
  ctx.lineTo(tx - 120, y);
  ctx.moveTo(tx - 104, py + 10);
  ctx.lineTo(tx - 104, y);
  for (let k = py + 20; k < y; k += 14) {
    ctx.moveTo(tx - 120, k);
    ctx.lineTo(tx - 104, k);
  }
  ctx.stroke();
  const glow = open ? 1 : 0.6;
  ctx.fillStyle = `rgba(255,200,120,${0.85 * glow})`;
  rr(ctx, tx - 18, py - 60, 36, 60, 18);
  ctx.fill();
  ctx.strokeStyle = T('#e8d0a0');
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(tx + 60, py - 40);
  ctx.quadraticCurveTo(tx + 100, py - 10, tx + 140, py - 40);
  ctx.stroke();
  // lanterns all round, and higher platforms glowing up the trunk
  const cols = ['#ffb860', '#ff8a6a', '#ffd890', '#a8e8b0'];
  for (let k = 0; k < 9; k++) {
    const lx = tx - 160 + k * 40;
    const ly = py - 34 + Math.sin(k) * 4;
    const f = 0.75 + 0.25 * Math.sin(t * 2.4 + k);
    const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, 26);
    g.addColorStop(0, alpha(cols[k % 4], 0.5 * f));
    g.addColorStop(1, alpha(cols[k % 4], 0));
    ctx.fillStyle = g;
    ctx.fillRect(lx - 26, ly - 26, 52, 52);
    ctx.fillStyle = mix(cols[k % 4], '#ffffff', 0.3 * f);
    ctx.beginPath();
    ctx.ellipse(lx, ly, 5, 7, 0, 0, TAU);
    ctx.fill();
  }
  for (let k = 0; k < 3; k++) {
    const hy = py - 110 - k * 90;
    ctx.fillStyle = T('#6a4a2a');
    ctx.fillRect(tx - 120 + k * 30, hy, 240 - k * 60, 6);
    ctx.fillStyle = `rgba(255,210,140,${0.7 * glow})`;
    ctx.fillRect(tx - 100 + k * 30, hy - 10, 8, 8);
    ctx.fillRect(tx + 92 - k * 30, hy - 10, 8, 8);
  }
  // friends waiting on the platform, and the parrot from the desert on the rail
  for (let k = 0; k < 5; k++) {
    const px = tx - 140 + k * 26;
    ctx.fillStyle = T(['#f4ece0', '#3a6ab0', '#c8483a', '#e8b040', '#3a8a5a'][k]);
    ctx.beginPath();
    ctx.moveTo(px - 5, py);
    ctx.lineTo(px - 3, py - 14);
    ctx.lineTo(px + 3, py - 14);
    ctx.lineTo(px + 5, py);
    ctx.fill();
    ctx.fillStyle = T('#2a1a10');
    ctx.beginPath();
    ctx.arc(px, py - 17, 3.2, 0, TAU);
    ctx.fill();
  }
  const bx = tx + 40;
  const by = py - 26;
  ctx.fillStyle = T('#3aa040');
  ctx.beginPath();
  ctx.ellipse(bx, by, 4, 6, 0.3, 0, TAU);
  ctx.fill();
  ctx.fillStyle = T('#e8402a');
  ctx.beginPath();
  ctx.arc(bx + 1, by - 6, 3, 0, TAU);
  ctx.fill();
  ctx.fillStyle = T('#f2c040');
  ctx.beginPath();
  ctx.moveTo(bx + 3, by - 6);
  ctx.lineTo(bx + 7, by - 5);
  ctx.lineTo(bx + 3, by - 4);
  ctx.fill();
}
