// Chapter 14 world art: ground, pits, props, rollers and base camp under the midnight sun. Same
// contract as art.js (world coordinates, tone function T applied to every colour).

import { hash } from './rng.js';
import { rr, vg, backPost, edgeShade } from './art.js';
import { body, topBand, grit, waterPit, darkPit, crate, glow, ball, crowd } from './art-kit.js';
import { mix, alpha, TAU, fract } from './util.js';

/** A snow cap along the top of a segment, lumpy, with a bright lip. */
function snowCap(ctx, s, sx0, sx1, T, G, h = 10) {
  topBand(ctx, s, sx0, sx1, T, G, h, 2.4);
  ctx.fillStyle = alpha('#ffffff', 0.6);
  ctx.fillRect(sx0, s.y - 1, sx1 - sx0, 1.4);
}

/** Layered ice in the body: faint blue bands. */
function iceBands(ctx, s, sx0, sx1, col, every = 16, depth = 120) {
  ctx.fillStyle = col;
  for (let y = s.y + 18; y < s.y + depth; y += every) ctx.fillRect(sx0, y + Math.sin(y) * 2, sx1 - sx0, 1.4);
}

// ---------------------------------------------------------------- ground

export const SEG = {
  packice(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 110);
    iceBands(ctx, s, sx0, sx1, alpha('#ffffff', 0.18), 14, 90);
    snowCap(ctx, s, sx0, sx1, T, G, 10);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#0a2a4a', 0.4));
  },
  penguins(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    grit(ctx, s, sx0, sx1, alpha('#1a1e24', 0.35), 11, 100);
    snowCap(ctx, s, sx0, sx1, T, G, 8);
    // pebbles poking through the snow
    ctx.fillStyle = T('#4a5460');
    for (let x = Math.floor(sx0 / 17) * 17; x < sx1; x += 17) if (hash(x) > 0.6 && x > sx0 + 2 && x < sx1 - 6) ctx.fillRect(x, s.y + 1, 4, 2.4);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  research(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    iceBands(ctx, s, sx0, sx1, alpha('#c8f0e0', 0.08), 18, 100);
    snowCap(ctx, s, sx0, sx1, T, G, 9);
    // the tracks of the snow tractor
    ctx.fillStyle = alpha('#000000', 0.12);
    for (let x = Math.floor(sx0 / 8) * 8; x < sx1; x += 8) {
      ctx.fillRect(x, s.y + 2, 4, 1.4);
      ctx.fillRect(x + 2, s.y + 6, 4, 1.4);
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
  icecave(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 140);
    iceBands(ctx, s, sx0, sx1, alpha('#c8f0ff', 0.18), 12, 130);
    // a glassy floor with the light sliding over it
    ctx.fillStyle = vg(ctx, s.y, s.y + 8, T(G.top2), T(G.top));
    ctx.fillRect(sx0, s.y, sx1 - sx0, 8);
    const sh = (fract(t * 0.05) * 600) % 600;
    for (let x = Math.floor(sx0 / 600) * 600 + sh; x < sx1; x += 600) {
      if (x < sx0 || x > sx1 - 40) continue;
      ctx.fillStyle = alpha('#ffffff', 0.4);
      ctx.fillRect(x, s.y + 1, 40, 2);
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#02122a', 0.5));
  },
  whalebay(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 110);
    grit(ctx, s, sx0, sx1, alpha('#a8b0b8', 0.3), 7, 100);
    topBand(ctx, s, sx0, sx1, T, G, 8, 2);
    // round shingle along the top, snow lying in the hollows
    for (let x = Math.floor(sx0 / 9) * 9; x < sx1; x += 9) {
      if (x < sx0 + 3 || x > sx1 - 6) continue;
      ctx.fillStyle = T(hash(x) > 0.5 ? '#8a9098' : '#5a6068');
      ctx.beginPath();
      ctx.ellipse(x + 3, s.y + 1, 4, 2.4, 0, 0, TAU);
      ctx.fill();
      if (hash(x * 3) > 0.7) {
        ctx.fillStyle = alpha('#ffffff', 0.85);
        ctx.fillRect(x, s.y - 1, 6, 2);
      }
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.45));
  },
  midnightsun(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 120);
    iceBands(ctx, s, sx0, sx1, alpha('#ffffff', 0.12), 16, 100);
    snowCap(ctx, s, sx0, sx1, T, G, 10);
    ctx.fillStyle = alpha('#ffc0a0', 0.25);
    ctx.fillRect(sx0, s.y, sx1 - sx0, 3);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#2a1a40', 0.45));
  },
};

/** Pits for the chapter 14 terrains. Returns false when the terrain is not one of ours. */
export function pit(ctx, terr, P, T, a, b, bottom, t) {
  if (terr === 'packice' || terr === 'whalebay') {
    // open water between the floes, black and very cold
    const top = Math.max(a.y, b.y) + 1;
    ctx.fillStyle = vg(ctx, top, bottom, T(mix(P.ground.body, '#000000', 0.3)), T(P.ground.deep));
    ctx.fillRect(a.x1, top, b.x0 - a.x1, bottom - top);
    waterPit(ctx, T, a, b, bottom, t, 30, mix(P.water, '#000000', 0.2), '#ffffff');
  } else if (terr === 'icecave') {
    // a crevasse: blue all the way down into the dark
    const top = Math.max(a.y, b.y) + 1;
    ctx.fillStyle = vg(ctx, top, top + 200, T('#3a8ac8'), T('#020a1a'));
    ctx.fillRect(a.x1, top, b.x0 - a.x1, bottom - top);
  } else if (terr === 'penguins' || terr === 'research' || terr === 'midnightsun') {
    darkPit(ctx, T, P, a, b, bottom, 140);
  } else return false;
  return true;
}

// ---------------------------------------------------------------- props

export const OB = {
  // ---------- Pack Ice
  pressureRidge(ctx, o, T) {
    const { x, y, w, h } = o;
    // slabs of ice shoved up where two floes met
    const slabs = [[0, 0.35, 0.45, -0.15], [0.3, 0, 0.45, 0.1], [0.62, 0.25, 0.38, 0.2]];
    for (const [sx, sy, sw, rot] of slabs) {
      ctx.save();
      ctx.translate(x + w * (sx + sw / 2), y + h);
      ctx.rotate(rot);
      ctx.fillStyle = vg(ctx, -h * (1 - sy), 0, T('#ffffff'), T('#9ac0dc'));
      ctx.fillRect(-w * sw * 0.5, -h * (1 - sy), w * sw, h * (1 - sy));
      ctx.fillStyle = alpha('#5a90c0', 0.35);
      ctx.fillRect(-w * sw * 0.5, -h * (1 - sy) * 0.4, w * sw, 2);
      ctx.restore();
    }
  },
  jaggedFloe(ctx, o, T) {
    const { x, y, w, h } = o;
    // broken ice with sharp edges sticking straight up: jump it
    for (let k = 0; k < 6; k++) {
      const sx = x + k * (w / 6);
      const sh = h * (0.5 + hash(o.seed + k) * 0.5);
      ctx.fillStyle = vg(ctx, y + h - sh, y + h, T('#f4faff'), T('#7ab0d8'));
      ctx.beginPath();
      ctx.moveTo(sx, y + h);
      ctx.lineTo(sx + w / 12 + (hash(k) - 0.5) * 6, y + h - sh);
      ctx.lineTo(sx + w / 6 + 2, y + h);
      ctx.fill();
    }
  },
  iceOverhang(ctx, o, T) {
    const { x, y, w, h } = o;
    // a shelf of ice leaning out over the path, icicles hanging off its lip: slide under it
    ctx.fillStyle = vg(ctx, y - 120, y + h, T('#e8f4fc'), T('#8ab8dc'));
    ctx.beginPath();
    ctx.moveTo(x - 20, y - 140);
    ctx.lineTo(x + w + 10, y - 140);
    ctx.lineTo(x + w + 10, y + h * 0.5);
    ctx.lineTo(x - 10, y + h * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = T('#c8e4f8');
    for (let k = 0; k < 10; k++) {
      const ix = x + k * (w / 10) + 4;
      ctx.beginPath();
      ctx.moveTo(ix - 4, y + h * 0.55);
      ctx.lineTo(ix, y + h * (0.75 + hash(o.seed + k) * 0.25));
      ctx.lineTo(ix + 4, y + h * 0.55);
      ctx.fill();
    }
  },
  icebergWall(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a grounded berg, flat on top: climb it and run across
    ctx.fillStyle = vg(ctx, y, y + h, T('#ffffff'), T('#7aa8d0'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + 6, y + 4);
    ctx.lineTo(x + w - 6, y);
    ctx.lineTo(x + w, y + h);
    ctx.fill();
    ctx.fillStyle = alpha('#3a7ab0', 0.25);
    ctx.beginPath();
    ctx.moveTo(x + w * 0.55, y + 2);
    ctx.lineTo(x + w - 6, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w * 0.5, y + h);
    ctx.fill();
    ctx.fillStyle = alpha('#ffffff', 0.25);
    for (let k = 1; k < 4; k++) ctx.fillRect(x + 6, y + k * (h / 4), w - 12, 1.4);
    ctx.fillStyle = alpha(P.light, 0.6);
    ctx.fillRect(x + 6, y, w - 12, 2);
  },

  // ---------- Penguin Colony
  pebbleNest(ctx, o, T) {
    const { x, y, w, h } = o;
    // a ring of pebbles with a penguin sitting on its egg (it does not move for anyone)
    for (let k = 0; k < 14; k++) {
      ctx.fillStyle = T(hash(k + o.seed) > 0.5 ? '#6a7480' : '#4a525c');
      ctx.beginPath();
      ctx.arc(x + 4 + k * ((w - 8) / 13), y + h - 6 - Math.sin((k / 13) * Math.PI) * 6, 5, 0, TAU);
      ctx.fill();
    }
    const px = x + w / 2;
    ctx.fillStyle = T('#1a1e24');
    ctx.beginPath();
    ctx.ellipse(px, y + h * 0.45, w * 0.18, h * 0.45, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#ffffff');
    ctx.beginPath();
    ctx.ellipse(px + 3, y + h * 0.52, w * 0.11, h * 0.33, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#f0b030');
    ctx.fillRect(px + w * 0.12, y + h * 0.1, 6, 2.4);
    ctx.fillStyle = T('#ffffff');
    ctx.beginPath();
    ctx.arc(px + 4, y + h * 0.08, 1.4, 0, TAU);
    ctx.fill();
  },
  icyRocks(ctx, o, T) {
    const { x, y, w, h } = o;
    // black rocks glazed with ice, sharp as anything: jump them
    for (let k = 0; k < 4; k++) {
      const rx = x + k * (w / 4);
      const rh = h * (0.55 + hash(o.seed + k) * 0.45);
      ctx.fillStyle = vg(ctx, y + h - rh, y + h, T('#4a525c'), T('#1a1e24'));
      ctx.beginPath();
      ctx.moveTo(rx, y + h);
      ctx.lineTo(rx + w * 0.06, y + h - rh * 0.6);
      ctx.lineTo(rx + w * 0.13, y + h - rh);
      ctx.lineTo(rx + w * 0.26, y + h);
      ctx.fill();
      ctx.fillStyle = alpha('#d8f0ff', 0.7);
      ctx.beginPath();
      ctx.moveTo(rx + w * 0.13, y + h - rh);
      ctx.lineTo(rx + w * 0.16, y + h - rh * 0.6);
      ctx.lineTo(rx + w * 0.1, y + h - rh * 0.7);
      ctx.fill();
    }
  },
  flagLine(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a rope of survey flags strung between two poles, keeping people off the nests: slide under
    backPost(ctx, x + 2, y - 20, o.ground, 4, T('#3a3a40'));
    backPost(ctx, x + w - 2, y - 20, o.ground, 4, T('#3a3a40'));
    ctx.strokeStyle = T('#2a2a30');
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y + 10, x + w, y);
    ctx.stroke();
    const cols = ['#e84a2a', '#f0c030', '#3a7ac8', '#5aa85a'];
    for (let k = 0; k < 10; k++) {
      const f = (k + 0.5) / 10;
      const fx = x + w * f;
      const fy = y + Math.sin(f * Math.PI) * 10 * 0.5 + 2;
      ctx.fillStyle = T(cols[k % cols.length]);
      ctx.beginPath();
      ctx.moveTo(fx - 5, fy);
      ctx.lineTo(fx + 5, fy);
      ctx.lineTo(fx + Math.sin(t * 5 + k) * 2, fy + h - 4);
      ctx.fill();
    }
    void P;
  },
  nestingRock(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a big flat-topped rock, white with snow, a few penguins on the top step
    ctx.fillStyle = vg(ctx, y, y + h, T('#5a6470'), T('#22282e'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x + 4, y + 8);
    ctx.quadraticCurveTo(x + w / 2, y - 2, x + w - 4, y + 8);
    ctx.lineTo(x + w, y + h);
    ctx.fill();
    ctx.fillStyle = T('#ffffff');
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 10);
    ctx.quadraticCurveTo(x + w / 2, y - 4, x + w - 2, y + 10);
    ctx.lineTo(x + w - 8, y + 14);
    ctx.quadraticCurveTo(x + w / 2, y + 6, x + 8, y + 14);
    ctx.fill();
    ctx.fillStyle = alpha('#ffffff', 0.4);
    for (let k = 0; k < 5; k++) ctx.fillRect(x + 10 + hash(o.seed + k) * (w - 30), y + 24 + hash(k * 3) * (h - 30), 12, 2);
    void P;
  },

  // ---------- Research Station
  supplyCrates(ctx, o, T) {
    const { x, y, w, h } = o;
    // supply crates stencilled for the station, snow on the lids
    crate(ctx, x, y + h * 0.45, w * 0.6, h * 0.55, T, '#8a9a6a', '#4a5a3a');
    crate(ctx, x + w * 0.55, y + h * 0.3, w * 0.45, h * 0.7, T, '#c8a060', '#7a5a30');
    ctx.fillStyle = T('#ffffff');
    ctx.fillRect(x, y + h * 0.45 - 2, w * 0.6, 3);
    ctx.fillRect(x + w * 0.55, y + h * 0.3 - 2, w * 0.45, 3);
    ctx.fillStyle = alpha('#2a1a0a', 0.6);
    ctx.font = 'bold 8px Georgia, serif';
    ctx.fillText('FRAGILE', x + 4, y + h * 0.8);
  },
  drillBits(ctx, o, T) {
    const { x, y, w, h } = o;
    // ice-core drill bits stood up in a rack, teeth at the top: jump them
    ctx.fillStyle = T('#3a3a44');
    ctx.fillRect(x, y + h - 8, w, 8);
    for (let k = 0; k < 4; k++) {
      const bx = x + 6 + k * ((w - 12) / 3);
      ctx.fillStyle = vg(ctx, y, y + h, T('#c8ccd4'), T('#6a7078'));
      ctx.fillRect(bx - 4, y + 8, 8, h - 16);
      ctx.strokeStyle = T('#4a4e56');
      ctx.lineWidth = 1;
      for (let j = y + 12; j < y + h - 10; j += 5) {
        ctx.beginPath();
        ctx.moveTo(bx - 4, j);
        ctx.lineTo(bx + 4, j + 3);
        ctx.stroke();
      }
      ctx.fillStyle = T('#e8e8f0');
      for (let j = -1; j <= 1; j++) {
        ctx.beginPath();
        ctx.moveTo(bx + j * 3 - 1.5, y + 8);
        ctx.lineTo(bx + j * 3, y);
        ctx.lineTo(bx + j * 3 + 1.5, y + 8);
        ctx.fill();
      }
    }
  },
  pipeBridge(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a lagged heating pipe running between two huts on trestles, steam leaking: slide under it
    backPost(ctx, x + 4, y + h, o.ground, 5, T('#3a3a44'));
    backPost(ctx, x + w - 4, y + h, o.ground, 5, T('#3a3a44'));
    ctx.fillStyle = vg(ctx, y, y + h, T('#d8d8e0'), T('#8a8a98'));
    rr(ctx, x - 20, y + 4, w + 40, h - 8, (h - 8) / 2);
    ctx.fill();
    ctx.fillStyle = T('#c84a2a');
    for (let k = 0; k < w + 40; k += 30) ctx.fillRect(x - 20 + k, y + 4, 4, h - 8);
    for (let k = 0; k < 5; k++) {
      const f = fract(t * 0.6 + k / 5);
      ctx.fillStyle = `rgba(240,248,255,${0.4 * (1 - f)})`;
      ctx.beginPath();
      ctx.arc(x + w * 0.6 + f * 10, y - f * 40, 4 + f * 10, 0, TAU);
      ctx.fill();
    }
    void P;
  },
  fieldHut(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a red field hut, round-ended like a caravan, a lit porthole: flat on top
    ctx.fillStyle = T('#3a3a44');
    ctx.fillRect(x + 8, y + h - 10, 4, 10);
    ctx.fillRect(x + w - 12, y + h - 10, 4, 10);
    ctx.fillStyle = vg(ctx, y, y + h - 10, T('#e8503a'), T('#8a2a1a'));
    rr(ctx, x, y, w, h - 10, 14);
    ctx.fill();
    ctx.fillStyle = T('#ffffff');
    ctx.fillRect(x + 10, y, w - 20, 5);
    ctx.fillStyle = T('#3a3a44');
    ctx.beginPath();
    ctx.arc(x + w * 0.3, y + h * 0.4, 9, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#ffe0a0');
    ctx.beginPath();
    ctx.arc(x + w * 0.3, y + h * 0.4, 7, 0, TAU);
    ctx.fill();
    glow(ctx, x + w * 0.3, y + h * 0.4, 30, P.lamp, 0.3);
    ctx.fillStyle = T('#5a1a10');
    ctx.fillRect(x + w * 0.6, y + h * 0.25, w * 0.18, h * 0.6 - 10);
    ctx.fillStyle = alpha(P.light, 0.4);
    ctx.fillRect(x + 10, y, w - 20, 1.4);
  },

  // ---------- Ice Caves
  iceCube(ctx, o, T) {
    const { x, y, w, h } = o;
    // a fallen block of clear blue ice with bubbles frozen in it
    ctx.fillStyle = vg(ctx, y, y + h, T('#c8ecff'), T('#4a9ad0'));
    rr(ctx, x, y, w, h, 4);
    ctx.fill();
    ctx.fillStyle = alpha('#ffffff', 0.5);
    ctx.fillRect(x + 4, y + 3, w - 8, 2);
    ctx.fillRect(x + 4, y + 3, 2, h - 8);
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      ctx.arc(x + 10 + hash(o.seed + k) * (w - 20), y + 10 + hash(k * 3 + o.seed) * (h - 16), 1.6, 0, TAU);
      ctx.fill();
    }
  },
  iceDaggers(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // a cluster of ice crystals growing up from the floor, glinting: jump them
    for (let k = 0; k < 7; k++) {
      const cx = x + 4 + k * ((w - 8) / 6);
      const ch = h * (0.45 + hash(o.seed + k) * 0.55);
      const lean = (hash(k * 5) - 0.5) * 8;
      ctx.fillStyle = vg(ctx, y + h - ch, y + h, T('#e8faff'), T('#5aa8e0'));
      ctx.beginPath();
      ctx.moveTo(cx - 4, y + h);
      ctx.lineTo(cx - 3 + lean, y + h - ch * 0.8);
      ctx.lineTo(cx + lean, y + h - ch);
      ctx.lineTo(cx + 3 + lean, y + h - ch * 0.8);
      ctx.lineTo(cx + 4, y + h);
      ctx.fill();
    }
    const k = Math.floor(fract(t * 0.3 + o.seed) * 7);
    glow(ctx, x + 4 + k * ((w - 8) / 6), y + h * 0.3, 10, '#ffffff', 0.7);
    void P;
  },
  hangingIce(ctx, o, T) {
    const { x, y, w, h } = o;
    // a curtain of ice hanging from the cave roof down almost to your head: slide under it
    ctx.fillStyle = vg(ctx, y - 300, y + h, T('#7ac0ec'), T('#d8f4ff'));
    ctx.beginPath();
    ctx.moveTo(x - 10, y - 300);
    ctx.lineTo(x + w + 10, y - 300);
    ctx.lineTo(x + w + 6, y + h * 0.4);
    for (let k = 10; k >= 0; k--) ctx.lineTo(x + k * (w / 10), y + h * (0.5 + (k % 2 ? 0.5 : 0.15) * (0.6 + hash(o.seed + k) * 0.4)));
    ctx.lineTo(x - 6, y + h * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = alpha('#ffffff', 0.3);
    for (let k = 0; k < 4; k++) ctx.fillRect(x + 6 + k * (w / 4), y - 300, 2, 300 + h * 0.4);
  },
  iceColumn(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a thick pillar where an icicle met the floor, sliced flat by the old meltwater: climb it
    ctx.fillStyle = vg(ctx, y, y + h, T('#d8f4ff'), T('#3a8ac8'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.quadraticCurveTo(x + w * 0.12, y + h * 0.5, x + 4, y);
    ctx.lineTo(x + w - 4, y);
    ctx.quadraticCurveTo(x + w * 0.88, y + h * 0.5, x + w, y + h);
    ctx.fill();
    ctx.strokeStyle = alpha('#ffffff', 0.3);
    ctx.lineWidth = 1.4;
    for (let k = 1; k < 5; k++) {
      ctx.beginPath();
      ctx.moveTo(x + w * 0.1, y + (k * h) / 5);
      ctx.quadraticCurveTo(x + w / 2, y + (k * h) / 5 + 4, x + w * 0.9, y + (k * h) / 5);
      ctx.stroke();
    }
    ctx.fillStyle = alpha(P.light, 0.6);
    ctx.fillRect(x + 4, y, w - 8, 2);
  },

  // ---------- Whale Bay
  buoyPile(ctx, o, T) {
    const { x, y, w, h } = o;
    // orange marker buoys and a coil of rope from the survey boat
    ctx.fillStyle = T('#c8b890');
    ctx.beginPath();
    ctx.ellipse(x + w * 0.3, y + h - 6, w * 0.3, 6, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = T('#8a7a50');
    ctx.lineWidth = 1.4;
    for (let k = 1; k < 4; k++) {
      ctx.beginPath();
      ctx.ellipse(x + w * 0.3, y + h - 6 - k * 2, w * 0.3 - k * 3, 5 - k, 0, 0, TAU);
      ctx.stroke();
    }
    for (let k = 0; k < 3; k++) {
      const bx = x + w * 0.5 + k * (w * 0.17);
      const by = y + h - (k === 1 ? h * 0.6 : h * 0.35);
      ctx.fillStyle = vg(ctx, by - 12, by + 12, T('#ffa040'), T('#c85a10'));
      ctx.beginPath();
      ctx.arc(bx, by, w * 0.12, 0, TAU);
      ctx.fill();
    }
  },
  barnacleRock(ctx, o, T) {
    const { x, y, w, h } = o;
    // a rock crusted with barnacles and limpets, sharp enough to cut: jump it
    ctx.fillStyle = vg(ctx, y, y + h, T('#5a6068'), T('#22262c'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.quadraticCurveTo(x + w * 0.1, y + h * 0.1, x + w * 0.5, y);
    ctx.quadraticCurveTo(x + w * 0.9, y + h * 0.1, x + w, y + h);
    ctx.fill();
    for (let k = 0; k < 16; k++) {
      const bx = x + w * 0.1 + hash(o.seed + k) * w * 0.8;
      const by = y + h * 0.15 + hash(o.seed + k * 3) * h * 0.75;
      ctx.fillStyle = T('#d8d0c0');
      ctx.beginPath();
      ctx.moveTo(bx - 3, by + 2);
      ctx.lineTo(bx, by - 4);
      ctx.lineTo(bx + 3, by + 2);
      ctx.fill();
    }
  },
  whaleTail(ctx, o, T) {
    const { x, y, w, h } = o;
    // a whale's tail flukes, arching right over the shingle as it dives: slide under it
    ctx.fillStyle = vg(ctx, y - 80, y + h, T('#4a5460'), T('#1a1e24'));
    ctx.beginPath();
    ctx.moveTo(x + w * 0.42, o.ground);
    ctx.quadraticCurveTo(x + w * 0.4, y + h + 20, x + w * 0.46, y + h);
    ctx.lineTo(x - 10, y + h * 0.3);
    ctx.quadraticCurveTo(x - 4, y - 10, x + w * 0.2, y);
    ctx.quadraticCurveTo(x + w * 0.4, y + h * 0.3, x + w * 0.5, y + h * 0.4);
    ctx.quadraticCurveTo(x + w * 0.6, y + h * 0.3, x + w * 0.8, y);
    ctx.quadraticCurveTo(x + w + 4, y - 10, x + w + 10, y + h * 0.3);
    ctx.lineTo(x + w * 0.54, y + h);
    ctx.quadraticCurveTo(x + w * 0.6, y + h + 20, x + w * 0.58, o.ground);
    ctx.fill();
    ctx.fillStyle = alpha('#f0f0f0', 0.5);
    for (let k = 0; k < 6; k++) ctx.fillRect(x + w * 0.1 + k * (w * 0.14), y + h * 0.2 + hash(k) * 6, 4, 3);
    ctx.fillStyle = 'rgba(220,240,255,0.6)';
    for (let k = 0; k < 8; k++) ctx.fillRect(x + hash(k * 7 + o.seed) * w, y + h * 0.5 + hash(k) * 10, 2, 3);
  },
  zodiacBoat(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // an inflatable boat pulled up on the shingle, upside down so its flat bottom is on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#5a5a64'), T('#2a2a30'));
    ctx.fillRect(x + 8, y, w - 16, h * 0.35);
    ctx.fillStyle = vg(ctx, y + h * 0.3, y + h, T('#f0603a'), T('#8a2a14'));
    rr(ctx, x, y + h * 0.3, w, h * 0.7, h * 0.35);
    ctx.fill();
    ctx.fillStyle = alpha('#000000', 0.25);
    for (let k = 1; k < 5; k++) ctx.fillRect(x + (k * w) / 5, y + h * 0.3, 1.4, h * 0.7);
    ctx.fillStyle = T('#1a1a1e');
    ctx.fillRect(x + w - 20, y + h * 0.1, 16, h * 0.4);
    ctx.fillStyle = alpha(P.light, 0.4);
    ctx.fillRect(x + 8, y, w - 16, 1.4);
  },

  // ---------- Midnight Sun
  campBoxes(ctx, o, T) {
    const { x, y, w, h } = o;
    // food boxes and a sledge stacked up outside base camp
    ctx.fillStyle = T('#5a4030');
    ctx.fillRect(x - 4, y + h - 5, w + 8, 3);
    ctx.fillRect(x - 6, y + h - 8, 3, 6);
    crate(ctx, x, y + h * 0.35, w * 0.5, h * 0.55, T, '#3a6ab0', '#1a3a6a');
    crate(ctx, x + w * 0.48, y, w * 0.52, h * 0.9, T, '#e8b030', '#8a6010');
    ctx.fillStyle = T('#ffffff');
    ctx.fillRect(x + w * 0.48, y - 2, w * 0.52, 3);
  },
  tentPegs(ctx, o, T) {
    const { x, y, w, h } = o;
    // a row of ice screws and tent pegs left standing in the snow: jump them
    ctx.fillStyle = T('#f4e4ec');
    ctx.fillRect(x, y + h - 4, w, 4);
    for (let k = 0; k < 7; k++) {
      const px = x + 4 + k * ((w - 8) / 6);
      const ph = h * (0.6 + hash(o.seed + k) * 0.4);
      ctx.fillStyle = T(k % 2 ? '#c8c8d0' : '#e84a2a');
      ctx.fillRect(px - 1.5, y + h - ph, 3, ph);
      ctx.fillStyle = T('#8a8a98');
      ctx.beginPath();
      ctx.arc(px, y + h - ph, 3, 0, TAU);
      ctx.fill();
    }
  },
  expeditionFlags(ctx, o, T, P, t) {
    const { x, y, w, h } = o;
    // bunting of flags from every country on the expedition, strung across the way: slide under
    backPost(ctx, x + 2, y - 30, o.ground, 4, T('#5a4a5a'));
    backPost(ctx, x + w - 2, y - 30, o.ground, 4, T('#5a4a5a'));
    ctx.strokeStyle = T('#3a2a3a');
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + w / 2, y + 12, x + w, y);
    ctx.stroke();
    const cols = ['#e84a2a', '#3a6ab0', '#f0c030', '#ffffff', '#5aa85a', '#c83a6a'];
    for (let k = 0; k < 8; k++) {
      const f = (k + 0.5) / 8;
      const fx = x + w * f;
      const fy = y + Math.sin(f * Math.PI) * 6 + 1;
      const fw = w / 10;
      ctx.fillStyle = T(cols[k % cols.length]);
      ctx.fillRect(fx - fw / 2, fy, fw, h - 6 + Math.sin(t * 5 + k) * 2);
      ctx.fillStyle = alpha('#000000', 0.12);
      ctx.fillRect(fx - fw / 2, fy + (h - 6) / 2, fw, 2);
    }
    void P;
  },
  basecampTent(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // the big mess tent: a long orange tunnel, guy lines, a lamp lit inside, snow on its ridge
    ctx.strokeStyle = T('#3a2a3a');
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 10);
    ctx.lineTo(x - 18, o.ground);
    ctx.moveTo(x + w - 4, y + 10);
    ctx.lineTo(x + w + 18, o.ground);
    ctx.stroke();
    ctx.fillStyle = vg(ctx, y, y + h, T('#f08a3a'), T('#a8401a'));
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + 12);
    ctx.quadraticCurveTo(x, y, x + 12, y);
    ctx.lineTo(x + w - 12, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + 12);
    ctx.lineTo(x + w, y + h);
    ctx.fill();
    ctx.fillStyle = alpha('#000000', 0.2);
    for (let k = 1; k < 5; k++) ctx.fillRect(x + (k * w) / 5, y, 2, h);
    ctx.fillStyle = T('#ffe0a0');
    ctx.beginPath();
    ctx.moveTo(x + w * 0.4, y + h);
    ctx.lineTo(x + w * 0.5, y + h * 0.45);
    ctx.lineTo(x + w * 0.6, y + h);
    ctx.fill();
    glow(ctx, x + w / 2, y + h * 0.8, 40, P.lamp, 0.35);
    ctx.fillStyle = T('#ffffff');
    ctx.fillRect(x + 8, y - 2, w - 16, 4);
  },
};

// ---------------------------------------------------------------- rollers

export function roller(ctx, m, r, T, P) {
  if (m.skin === 'iceBoulder') {
    ball(ctx, r, T, '#ffffff', '#7ab0d8');
    ctx.fillStyle = alpha('#3a7ab0', 0.4);
    ctx.fillRect(-r * 0.6, -r * 0.1, r * 1.2, 2);
  } else if (m.skin === 'slidingPenguin') {
    // a penguin tobogganing on its tummy, flippers out (it is having the time of its life)
    ctx.fillStyle = T('#1a1e24');
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.1, r * 0.75, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#ffffff');
    ctx.beginPath();
    ctx.ellipse(0, r * 0.25, r * 0.85, r * 0.45, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#f0b030');
    ctx.fillRect(-r * 1.35, -r * 0.15, r * 0.3, r * 0.15);
    ctx.fillStyle = T('#ffffff');
    ctx.beginPath();
    ctx.arc(-r * 0.8, -r * 0.25, r * 0.1, 0, TAU);
    ctx.fill();
  } else if (m.skin === 'gasBottle') {
    // a gas bottle for the station heaters, rolling on its side
    ctx.fillStyle = vg(ctx, -r, r, T('#e8603a'), T('#8a2a14'));
    rr(ctx, -r, -r * 0.7, r * 2, r * 1.4, r * 0.6);
    ctx.fill();
    ctx.fillStyle = T('#3a3a44');
    ctx.fillRect(r * 0.9, -r * 0.2, r * 0.25, r * 0.4);
  } else if (m.skin === 'iceMarble') {
    glow(ctx, 0, 0, r * 2, '#a8e0ff', 0.35);
    ball(ctx, r, T, '#e8faff', '#3a8ac8');
  } else if (m.skin === 'trawlFloat') {
    ball(ctx, r, T, '#ffb060', '#c85a10', '#5a3010');
  } else if (m.skin === 'snowGlobe') {
    // a snow globe from someone's luggage with a tiny base camp inside, still snowing
    ball(ctx, r, T, '#e8f4ff', '#8ab0d8');
    ctx.fillStyle = T('#e84a2a');
    ctx.beginPath();
    ctx.moveTo(-r * 0.4, r * 0.3);
    ctx.lineTo(0, -r * 0.2);
    ctx.lineTo(r * 0.4, r * 0.3);
    ctx.fill();
    ctx.fillStyle = T('#ffffff');
    for (let k = 0; k < 6; k++) ctx.fillRect(Math.cos(k * 1.7) * r * 0.6, Math.sin(k * 2.3) * r * 0.6, 1.6, 1.6);
  } else return false;
  void P;
  return true;
}

export const DECOR = {};

// ---------------------------------------------------------------- foreground

export function foreground(g, kind, x, H, rng) {
  if (kind === 'packice' || kind === 'whalebay' || kind === 'midnightsun' || kind === 'penguins') {
    // a block of ice or a snowy rock close to the lens
    g.beginPath();
    g.moveTo(x - 60, H);
    g.lineTo(x - 40, H - 60 - rng() * 30);
    g.lineTo(x + 30, H - 70 - rng() * 30);
    g.lineTo(x + 60, H);
    g.fill();
  } else if (kind === 'research') {
    g.fillRect(x - 3, H - 180, 6, 180);
    g.fillRect(x + 30, H - 30, 60, 30);
  } else if (kind === 'icecave') {
    g.beginPath();
    g.moveTo(x - 30, 0);
    g.lineTo(x, 120 + rng() * 80);
    g.lineTo(x + 30, 0);
    g.fill();
  } else return false;
  return true;
}

// ---------------------------------------------------------------- finale

/** Base camp under the midnight sun: the big tent lit, every flag flying, the whole team out. */
function drawBaseCamp(ctx, x, y, T, P, t, open) {
  // the flagpoles
  const cols = ['#e84a2a', '#3a6ab0', '#f0c030', '#ffffff', '#5aa85a', '#c83a6a', '#e86a2a'];
  for (let k = 0; k < 7; k++) {
    const px = x + 20 + k * 52;
    ctx.fillStyle = T('#5a4a5a');
    ctx.fillRect(px, y - 150, 3, 150);
    ctx.fillStyle = cols[k];
    ctx.beginPath();
    ctx.moveTo(px + 3, y - 150);
    for (let j = 0; j <= 6; j++) ctx.lineTo(px + 3 + j * 6, y - 150 + Math.sin(t * 5 + j + k) * 2.4);
    for (let j = 6; j >= 0; j--) ctx.lineTo(px + 3 + j * 6, y - 128 + Math.sin(t * 5 + j + k) * 2.4);
    ctx.fill();
  }
  // the dome tents and the big tunnel tent, the glow of the stove inside it
  const tx = x + 420;
  for (let k = 0; k < 3; k++) {
    ctx.fillStyle = T(['#f0603a', '#f0b030', '#3a7ac8'][k]);
    ctx.beginPath();
    ctx.ellipse(tx + k * 70, y, 30, 34, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = T('#ffffff');
    ctx.fillRect(tx + k * 70 - 20, y - 34, 40, 3);
  }
  ctx.fillStyle = vg(ctx, y - 90, y, T('#f08a3a'), T('#a8401a'));
  rr(ctx, tx + 220, y - 90, 200, 90, 30);
  ctx.fill();
  ctx.fillStyle = open ? '#ffe0a0' : alpha('#ffe0a0', 0.5);
  ctx.beginPath();
  ctx.moveTo(tx + 290, y);
  ctx.lineTo(tx + 320, y - 56);
  ctx.lineTo(tx + 350, y);
  ctx.fill();
  glow(ctx, tx + 320, y - 30, 70, P.lamp, open ? 0.5 : 0.25);
  // a pot of cocoa steaming on the stove outside
  ctx.fillStyle = T('#3a3a44');
  ctx.fillRect(tx + 440, y - 20, 24, 20);
  for (let k = 0; k < 4; k++) {
    const f = fract(t * 0.4 + k / 4);
    ctx.fillStyle = `rgba(255,255,255,${0.4 * (1 - f)})`;
    ctx.beginPath();
    ctx.arc(tx + 452 + Math.sin(f * 6) * 4, y - 26 - f * 50, 4 + f * 8, 0, TAU);
    ctx.fill();
  }
  crowd(ctx, x + 30, y - 2, 6, T, 30);
}

export const FINALES = { midnightsun: drawBaseCamp };
