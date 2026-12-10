// Chapter 23 world art: the lollipop wood, the chocolate river, gingerbread village, the cotton
// candy clouds, the gummy cave and the cake castle. Same contract as art.js (world coordinates,
// tone function T).

import { hash } from './rng.js';
import { rr, vg, backPost, edgeShade } from './art.js';
import { body, topBand, grit, darkPit, waterPit, glow, ball, crowd } from './art-kit.js';
import { mix, alpha, TAU, fract } from './util.js';

const SWEETS = ['#ff6aa8', '#6ad0ff', '#ffd040', '#8ae08a', '#c88aff', '#ff8a4a'];
const sweet = (seed) => SWEETS[Math.floor(hash(seed) * SWEETS.length) % SWEETS.length];

// ---------------------------------------------------------------- ground

function plain(ctx, s, sx0, sx1, bottom, P, T, band = 9) {
  const G = P.ground;
  body(ctx, s, sx0, sx1, bottom, T, G, 120);
  grit(ctx, s, sx0, sx1, alpha('#000000', 0.12), 13, 90);
  topBand(ctx, s, sx0, sx1, T, G, band, 1.4);
}

/** Hundreds-and-thousands scattered in the top of the ground. */
function sprinkle(ctx, s, sx0, sx1, every = 9, a = 0.85) {
  for (let x = Math.floor(sx0 / every) * every; x < sx1; x += every) {
    if (x < sx0 || x > sx1 - 4 || hash(x) < 0.4) continue;
    ctx.fillStyle = alpha(sweet(x * 3), a);
    ctx.save();
    ctx.translate(x, s.y + 3 + hash(x * 5) * 8);
    ctx.rotate(hash(x * 7) * 3);
    ctx.fillRect(-2.5, -0.8, 5, 1.6);
    ctx.restore();
  }
}

/** Icing dripping over the top edge. */
function drips(ctx, s, sx0, sx1, col, every = 18) {
  ctx.fillStyle = col;
  ctx.fillRect(sx0, s.y - 1, sx1 - sx0, 5);
  for (let x = Math.floor(sx0 / every) * every; x < sx1; x += every) {
    if (x < sx0 + 4 || x > sx1 - 8) continue;
    const l = 4 + hash(x) * 10;
    rr(ctx, x, s.y, 7, l, 3.5);
    ctx.fill();
  }
}

export const SEG = {
  lollipopwood(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    plain(ctx, s, sx0, sx1, bottom, P, T);
    sprinkle(ctx, s, sx0, sx1);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.3));
  },
  chocolateriver(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    plain(ctx, s, sx0, sx1, bottom, P, T);
    // squares scored into the chocolate
    ctx.fillStyle = alpha('#000000', 0.2);
    for (let x = Math.floor(sx0 / 40) * 40; x < sx1; x += 40) {
      if (x < sx0 || x > sx1 - 2) continue;
      ctx.fillRect(x, s.y + 2, 1.6, 40);
    }
    ctx.fillRect(sx0, s.y + 22, sx1 - sx0, 1.6);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.4));
  },
  gingerbread(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    plain(ctx, s, sx0, sx1, bottom, P, T, 6);
    drips(ctx, s, sx0, sx1, T('#ffffff'));
    sprinkle(ctx, s, sx0, sx1, 14);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.35));
  },
  cottoncandy(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    // a soft bank of floss, pink and blue
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 90);
    for (let x = Math.floor(sx0 / 26) * 26; x < sx1; x += 26) {
      if (x < sx0 - 6 || x > sx1 - 8) continue;
      ctx.fillStyle = T(hash(x) < 0.5 ? G.top : '#d8e4ff');
      ctx.beginPath();
      ctx.arc(x + 13, s.y + 6, 12 + hash(x * 3) * 5, Math.PI, 0);
      ctx.fill();
    }
    ctx.fillStyle = T(G.top);
    ctx.fillRect(sx0, s.y + 5, sx1 - sx0, 8);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#a86a9a', 0.35));
  },
  gummycave(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    plain(ctx, s, sx0, sx1, bottom, P, T);
    // jelly lumps glowing in the floor
    for (let x = Math.floor(sx0 / 60) * 60; x < sx1; x += 60) {
      if (x < sx0 + 4 || x > sx1 - 20 || hash(x) < 0.45) continue;
      const col = sweet(x);
      ctx.fillStyle = alpha(col, 0.7);
      ctx.beginPath();
      ctx.ellipse(x + 8, s.y + 18 + hash(x * 3) * 30, 7, 5, 0, 0, TAU);
      ctx.fill();
      glow(ctx, x + 8, s.y + 20 + hash(x * 3) * 30, 18, col, 0.2 + 0.1 * Math.sin(t * 1.5 + x));
    }
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.5));
  },
  cakecastle(ctx, s, sx0, sx1, bottom, P, T, t, openL, openR) {
    // a slice of cake: icing on top, then sponge and jam in layers
    const G = P.ground;
    body(ctx, s, sx0, sx1, bottom, T, G, 140);
    ctx.fillStyle = T('#e83a6a');
    ctx.fillRect(sx0, s.y + 30, sx1 - sx0, 6);
    ctx.fillStyle = T('#fff0e0');
    ctx.fillRect(sx0, s.y + 64, sx1 - sx0, 5);
    drips(ctx, s, sx0, sx1, T(G.top2), 22);
    sprinkle(ctx, s, sx0, sx1, 12);
    edgeShade(ctx, s, sx0, sx1, bottom, openL, openR, alpha('#000000', 0.45));
  },
};

/** Gaps: chocolate in the river, the sky under the floss, and dark drops everywhere else. */
export function pit(ctx, terr, P, T, a, b, bottom, t) {
  if (!(terr in SEG)) return false;
  if (terr === 'chocolateriver') {
    waterPit(ctx, T, a, b, bottom, t, 24, '#6a3a1e', '#c89a6a');
    return true;
  }
  if (terr === 'cottoncandy') {
    const top = Math.max(a.y, b.y) + 1;
    ctx.fillStyle = vg(ctx, top, top + 260, '#ffd8ec', '#a890e8');
    ctx.fillRect(a.x1, top, b.x0 - a.x1, bottom - top);
    return true;
  }
  darkPit(ctx, T, P, a, b, bottom, 110);
  return true;
}

// ---------------------------------------------------------------- props

/** A gumdrop: a sugary dome. */
function gumdrop(ctx, x, yb, w, h, T, col) {
  ctx.fillStyle = vg(ctx, yb - h, yb, T(mix(col, '#ffffff', 0.3)), T(mix(col, '#000000', 0.2)));
  ctx.beginPath();
  ctx.moveTo(x, yb);
  ctx.quadraticCurveTo(x, yb - h * 1.1, x + w / 2, yb - h);
  ctx.quadraticCurveTo(x + w, yb - h * 1.1, x + w, yb);
  ctx.fill();
  ctx.fillStyle = alpha('#ffffff', 0.6);
  for (let k = 0; k < 6; k++) ctx.fillRect(x + w * (0.2 + hash(x + k) * 0.6), yb - h * (0.3 + hash(x * 3 + k) * 0.55), 1.6, 1.6);
}

/** A row of points, for anything spiky. */
function points(ctx, x, y, w, h, n, T, light, dark, seed) {
  for (let k = 0; k < n; k++) {
    const cx = x + 6 + (k * (w - 12)) / (n - 1);
    const top = y + (k % 2 ? h * 0.25 : 0) + hash(seed + k) * 5;
    ctx.fillStyle = vg(ctx, top, y + h, T(light), T(dark));
    ctx.beginPath();
    ctx.moveTo(cx - 7, y + h);
    ctx.lineTo(cx, top);
    ctx.lineTo(cx + 7, y + h);
    ctx.fill();
  }
}

/** A gummy bear standing up. */
function gummyBear(ctx, x, yb, h, col) {
  ctx.fillStyle = alpha(col, 0.85);
  const s = h / 40;
  ctx.beginPath();
  ctx.ellipse(x, yb - 14 * s, 11 * s, 14 * s, 0, 0, TAU);
  ctx.arc(x, yb - 32 * s, 9 * s, 0, TAU);
  ctx.arc(x - 7 * s, yb - 39 * s, 3.4 * s, 0, TAU);
  ctx.arc(x + 7 * s, yb - 39 * s, 3.4 * s, 0, TAU);
  ctx.fill();
  ctx.fillStyle = alpha('#ffffff', 0.4);
  ctx.beginPath();
  ctx.ellipse(x - 4 * s, yb - 18 * s, 3 * s, 6 * s, 0, 0, TAU);
  ctx.fill();
}

export const OB = {
  // ---------- The Lollipop Wood
  gumdrops(ctx, o, T) {
    const { x, y, w, h } = o;
    // two big gumdrops side by side: jump on top
    gumdrop(ctx, x, y + h, w * 0.55, h * 0.85, T, sweet(o.seed));
    gumdrop(ctx, x + w * 0.42, y + h, w * 0.58, h, T, sweet(o.seed + 1));
  },
  candyCanes(ctx, o, T) {
    const { x, y, w, h } = o;
    // candy canes stuck in the ground, hooks up: hop over
    for (let k = 0; k < 3; k++) {
      const cx = x + 8 + (k * (w - 26)) / 2;
      const top = y + 8 + (k === 1 ? -4 : 4);
      ctx.strokeStyle = T('#ffffff');
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx, y + h);
      ctx.lineTo(cx, top);
      ctx.arc(cx + 7, top, 7, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = T('#e83a4a');
      ctx.setLineDash([4, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  },
  licoriceRope(ctx, o, T) {
    const { x, y, w, h } = o;
    // twisted ropes of licorice strung across between two lollipops: duck under
    for (const px of [x - 8, x + w + 8]) {
      backPost(ctx, px, y, o.ground, 6, T('#ffffff'));
      ctx.fillStyle = T(sweet(px));
      ctx.beginPath();
      ctx.arc(px, y - 6, 14, 0, TAU);
      ctx.fill();
    }
    for (const [col, dy] of [['#2a1a1a', 0.3], ['#e83a4a', 0.65]]) {
      ctx.strokeStyle = T(col);
      ctx.lineWidth = h * 0.3;
      ctx.beginPath();
      ctx.moveTo(x - 8, y + h * dy);
      ctx.quadraticCurveTo(x + w / 2, y + h * (dy + 0.2), x + w + 8, y + h * dy);
      ctx.stroke();
      ctx.strokeStyle = alpha('#ffffff', 0.25);
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
  },
  cupcakeStack(ctx, o, T) {
    const { x, y, w, h } = o;
    // a giant cupcake with a cherry: climb on top
    ctx.fillStyle = vg(ctx, y + h * 0.45, y + h, T('#6ad0ff'), T('#2a7ab0'));
    ctx.beginPath();
    ctx.moveTo(x + w * 0.08, y + h * 0.45);
    ctx.lineTo(x + w * 0.92, y + h * 0.45);
    ctx.lineTo(x + w * 0.82, y + h);
    ctx.lineTo(x + w * 0.18, y + h);
    ctx.fill();
    ctx.fillStyle = alpha('#ffffff', 0.25);
    for (let k = 1; k < 8; k++) ctx.fillRect(x + w * (0.12 + k * 0.1), y + h * 0.47, 2, h * 0.5);
    ctx.fillStyle = vg(ctx, y, y + h * 0.5, T('#ffe0f0'), T('#ff8ac8'));
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h * 0.42, w * 0.5, h * 0.14, 0, 0, TAU);
    ctx.ellipse(x + w / 2, y + h * 0.28, w * 0.38, h * 0.14, 0, 0, TAU);
    ctx.ellipse(x + w / 2, y + h * 0.15, w * 0.24, h * 0.12, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#e8203a');
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 4, 7, 0, TAU);
    ctx.fill();
    for (let k = 0; k < 10; k++) {
      ctx.fillStyle = sweet(o.seed + k);
      ctx.fillRect(x + w * (0.15 + hash(o.seed * 3 + k) * 0.7), y + h * (0.12 + hash(o.seed * 5 + k) * 0.32), 4, 1.6);
    }
  },
  // ---------- The Chocolate River
  chocoBar(ctx, o, T) {
    const { x, y, w, h } = o;
    // a fallen chocolate bar in squares: jump on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#8a5430'), T('#3a1e0e'));
    rr(ctx, x, y, w, h, 4);
    ctx.fill();
    ctx.fillStyle = alpha('#000000', 0.25);
    for (let k = 1; k < 4; k++) ctx.fillRect(x + (k * w) / 4, y + 2, 2, h - 4);
    ctx.fillRect(x + 2, y + h / 2, w - 4, 2);
    ctx.fillStyle = alpha('#ffffff', 0.15);
    ctx.fillRect(x + 3, y + 3, w - 6, 3);
    ctx.fillStyle = T('#e8d8c0');
    ctx.fillRect(x + w * 0.6, y, w * 0.4, h);
    ctx.fillStyle = T('#c83a2a');
    ctx.fillRect(x + w * 0.6, y + h * 0.35, w * 0.4, h * 0.3);
  },
  chocoDrops(ctx, o, T) {
    const { x, y, w, h } = o;
    // pointy chocolate drops in a row: hop over
    points(ctx, x, y, w, h, 4, T, '#8a5430', '#3a1e0e', o.seed);
    ctx.fillStyle = alpha('#ffffff', 0.25);
    for (let k = 0; k < 4; k++) ctx.fillRect(x + 4 + (k * (w - 12)) / 3, y + h * 0.5, 2, h * 0.3);
  },
  waferBridge(ctx, o, T) {
    const { x, y, w, h } = o;
    // a wafer biscuit bridge on pretzel legs: duck under
    backPost(ctx, x + 6, y + h / 2, o.ground, 8, T('#a8703e'));
    backPost(ctx, x + w - 6, y + h / 2, o.ground, 8, T('#a8703e'));
    ctx.fillStyle = vg(ctx, y, y + h, T('#f0cc90'), T('#b8884a'));
    ctx.fillRect(x - 16, y, w + 32, h);
    ctx.strokeStyle = alpha('#8a5a2a', 0.6);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let px = x - 16; px < x + w + 16; px += 10) {
      ctx.moveTo(px, y);
      ctx.lineTo(px + 10, y + h);
      ctx.moveTo(px + 10, y);
      ctx.lineTo(px, y + h);
    }
    ctx.stroke();
    ctx.fillStyle = T('#fff0e0');
    ctx.fillRect(x - 16, y + h * 0.45, w + 32, 3);
  },
  fudgeBlock(ctx, o, T) {
    const { x, y, w, h } = o;
    // a great block of fudge with a nut on top: climb on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#b8784a'), T('#5a321a'));
    rr(ctx, x, y, w, h, 8);
    ctx.fill();
    ctx.fillStyle = T('#6a3a1e');
    rr(ctx, x, y, w, 14, 7);
    ctx.fill();
    for (let k = 0; k < 6; k++) {
      ctx.fillStyle = T('#e8c088');
      ctx.beginPath();
      ctx.ellipse(x + w * (0.12 + hash(o.seed + k) * 0.76), y + 20 + hash(o.seed * 3 + k) * (h - 30), 5, 3, hash(k) * 3, 0, TAU);
      ctx.fill();
    }
  },
  // ---------- Gingerbread Village
  gingerCookies(ctx, o, T) {
    const { x, y, w, h } = o;
    // a stack of round iced cookies: jump on top
    for (let k = 0; k < 3; k++) {
      const cy = y + h - (k + 0.5) * (h / 3);
      ctx.fillStyle = T('#c87a3a');
      rr(ctx, x + k * 3, cy - h / 6, w - k * 6, h / 3 - 1, h / 6);
      ctx.fill();
      ctx.strokeStyle = T('#ffffff');
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let j = 0; j < 6; j++) {
        const px = x + 8 + (j * (w - 16)) / 5;
        ctx.moveTo(px - 3, cy - 2);
        ctx.quadraticCurveTo(px, cy + 3, px + 3, cy - 2);
      }
      ctx.stroke();
    }
  },
  peppermintFence(ctx, o, T) {
    const { x, y, w, h } = o;
    // sharp striped sugar posts: hop over
    for (let k = 0; k < 4; k++) {
      const px = x + 4 + (k * (w - 18)) / 3;
      const top = y + (k % 2 ? 8 : 0);
      ctx.fillStyle = T('#ffffff');
      ctx.beginPath();
      ctx.moveTo(px, y + h);
      ctx.lineTo(px, top + 8);
      ctx.lineTo(px + 5, top);
      ctx.lineTo(px + 10, top + 8);
      ctx.lineTo(px + 10, y + h);
      ctx.fill();
      ctx.fillStyle = T('#e83a4a');
      for (let j = 0; j < 4; j++) ctx.fillRect(px, top + 12 + j * ((y + h - top - 12) / 4), 10, 3);
    }
  },
  icingAwning(ctx, o, T) {
    const { x, y, w, h } = o;
    // a striped awning over the sweet shop, icing dripping off it: duck under
    backPost(ctx, x + w + 8, y, o.ground, 8, T('#8a4a20'));
    for (let k = 0; k < 8; k++) {
      ctx.fillStyle = T(k % 2 ? '#ffffff' : '#ff6aa8');
      ctx.fillRect(x - 12 + (k * (w + 24)) / 8, y, (w + 24) / 8 + 1, h * 0.6);
    }
    ctx.fillStyle = T('#ffffff');
    for (let k = 0; k < 8; k++) {
      ctx.beginPath();
      ctx.arc(x - 12 + ((k + 0.5) * (w + 24)) / 8, y + h * 0.6, (w + 24) / 16, 0, Math.PI);
      ctx.fill();
    }
  },
  gingerHouse(ctx, o, T, P) {
    const { x, y, w, h } = o;
    // a little gingerbread house with an iced roof you can stand on: climb on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#d88a4a'), T('#8a4a20'));
    ctx.fillRect(x + 4, y + 16, w - 8, h - 16);
    ctx.fillStyle = T('#ffffff');
    rr(ctx, x - 4, y, w + 8, 18, 8);
    ctx.fill();
    for (let k = 0; k < 7; k++) {
      ctx.beginPath();
      ctx.arc(x + 4 + (k * (w - 8)) / 6, y + 17, 4, 0, Math.PI);
      ctx.fill();
    }
    ctx.fillStyle = P.window;
    ctx.fillRect(x + w * 0.15, y + h * 0.35, w * 0.2, h * 0.22);
    ctx.fillStyle = T('#6a3214');
    rr(ctx, x + w * 0.6, y + h * 0.5, w * 0.22, h * 0.5, 8);
    ctx.fill();
    for (let k = 0; k < 5; k++) {
      ctx.fillStyle = sweet(o.seed + k);
      ctx.beginPath();
      ctx.arc(x + 8 + (k * (w - 16)) / 4, y + 6, 4, 0, TAU);
      ctx.fill();
    }
  },
  // ---------- The Cotton Candy Clouds
  marshmallows(ctx, o, T) {
    const { x, y, w, h } = o;
    // a pile of fat marshmallows: bounce on top
    const bw = w / 2;
    for (const [mx, my, col] of [[x, y + h / 2, '#ffffff'], [x + bw, y + h / 2, '#ffd0e4'], [x + bw / 2, y, '#ffe8f0']]) {
      ctx.fillStyle = vg(ctx, my, my + h / 2, T(col), T(mix(col, '#c8a0b8', 0.5)));
      rr(ctx, mx + 1, my, bw - 2, h / 2 - 1, 8);
      ctx.fill();
    }
  },
  rockCandy(ctx, o, T) {
    const { x, y, w, h } = o;
    // sharp crystals of rock candy: hop over
    points(ctx, x, y, w, h, 5, T, '#e0f0ff', '#a890e8', o.seed);
    ctx.fillStyle = alpha('#ffffff', 0.8);
    for (let k = 0; k < 5; k++) ctx.fillRect(x + hash(o.seed + k) * w, y + h * 0.3 + hash(o.seed * 3 + k) * h * 0.5, 2, 2);
  },
  candyRainbow(ctx, o, T) {
    const { x, y, w, h } = o;
    // a short bridge of striped hard candy: duck under
    backPost(ctx, x - 8, y + h / 2, o.ground, 8, T('#ffc8e4'));
    backPost(ctx, x + w + 8, y + h / 2, o.ground, 8, T('#ffc8e4'));
    const cols = ['#ff6a6a', '#ffa84a', '#ffe060', '#8ae08a', '#6ac0ff'];
    for (let k = 0; k < 5; k++) {
      ctx.fillStyle = T(cols[k]);
      rr(ctx, x - 20, y + (k * h) / 5, w + 40, h / 5 + 1, 3);
      ctx.fill();
    }
    ctx.fillStyle = alpha('#ffffff', 0.4);
    ctx.fillRect(x - 16, y + 2, w + 32, 2);
  },
  flossTower(ctx, o, T) {
    const { x, y, w, h } = o;
    // a tall swirl of candy floss on a paper stick: climb on top
    ctx.fillStyle = T('#ffffff');
    ctx.fillRect(x + w / 2 - 4, y + h * 0.7, 8, h * 0.3);
    ctx.fillStyle = vg(ctx, y, y + h * 0.75, T('#ffe0f0'), T('#ff8ac8'));
    ctx.beginPath();
    ctx.arc(x + w * 0.3, y + h * 0.5, h * 0.26, 0, TAU);
    ctx.arc(x + w * 0.7, y + h * 0.5, h * 0.26, 0, TAU);
    ctx.arc(x + w * 0.5, y + h * 0.3, h * 0.3, 0, TAU);
    ctx.fill();
    ctx.fillRect(x + w * 0.15, y + h * 0.2, w * 0.7, h * 0.4);
  },
  // ---------- The Gummy Cave
  gummyBears(ctx, o, T) {
    const { x, y, w, h } = o;
    // three gummy bears holding hands, very wobbly: jump on top
    for (let k = 0; k < 3; k++) gummyBear(ctx, x + w * (0.18 + k * 0.32), y + h, h, sweet(o.seed + k));
  },
  jellySpikes(ctx, o, T, P, t = 0) {
    const { x, y, w, h } = o;
    // jelly crystals glowing in the floor: hop over
    const col = sweet(o.seed);
    points(ctx, x, y, w, h, 4, T, mix(col, '#ffffff', 0.4), mix(col, '#000000', 0.3), o.seed);
    glow(ctx, x + w / 2, y + h * 0.6, w * 0.7, col, 0.2 + 0.08 * Math.sin(t * 2 + o.seed));
  },
  gummyWorm(ctx, o, T) {
    const { x, y, w, h } = o;
    // a giant sour gummy worm hanging across the cave: duck under
    backPost(ctx, x + w + 14, y - 200, y + h * 0.3, 6, T('#ffffff'));
    const cols = ['#ff6aa8', '#ffd040', '#6ad0ff'];
    ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      ctx.strokeStyle = T(cols[k]);
      ctx.lineWidth = h * 0.3;
      ctx.beginPath();
      ctx.moveTo(x - 16, y + h * (0.2 + k * 0.28));
      ctx.bezierCurveTo(x + w * 0.3, y + h * (0.05 + k * 0.28), x + w * 0.7, y + h * (0.45 + k * 0.28), x + w + 16, y + h * (0.2 + k * 0.28));
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
    ctx.fillStyle = alpha('#ffffff', 0.8);
    for (let k = 0; k < 14; k++) ctx.fillRect(x - 10 + hash(o.seed + k) * (w + 20), y + hash(o.seed * 3 + k) * h, 1.6, 1.6);
  },
  jellyBlock(ctx, o, T) {
    const { x, y, w, h } = o;
    // a great wobbly cube of jelly, see-through: climb on top
    const col = sweet(o.seed);
    ctx.fillStyle = alpha(col, 0.75);
    rr(ctx, x, y, w, h, 10);
    ctx.fill();
    ctx.fillStyle = alpha('#ffffff', 0.35);
    rr(ctx, x + 8, y + 6, w * 0.25, h * 0.6, 6);
    ctx.fill();
    ctx.fillStyle = alpha(mix(col, '#000000', 0.4), 0.5);
    ctx.fillRect(x + 4, y + h - 8, w - 8, 4);
    glow(ctx, x + w / 2, y + h / 2, w * 0.6, col, 0.18);
  },
  // ---------- The Cake Castle
  macarons(ctx, o, T) {
    const { x, y, w, h } = o;
    // two macarons stacked, pink and green: jump on top
    for (const [my, col] of [[y + h / 2, '#a8e0a0'], [y, '#ffb0cc']]) {
      ctx.fillStyle = T(col);
      rr(ctx, x + 2, my, w - 4, h * 0.2, h * 0.1);
      ctx.fill();
      rr(ctx, x + 2, my + h * 0.3, w - 4, h * 0.2, h * 0.1);
      ctx.fill();
      ctx.fillStyle = T('#fff4e8');
      ctx.fillRect(x + 6, my + h * 0.2, w - 12, h * 0.1);
    }
  },
  birthdayCandles(ctx, o, T, P, t = 0) {
    const { x, y, w, h } = o;
    // a row of lit birthday candles: hop over
    for (let k = 0; k < 4; k++) {
      const cx = x + 6 + (k * (w - 12)) / 3;
      const top = y + 12 + (k % 2 ? 6 : 0);
      ctx.fillStyle = T(sweet(o.seed + k));
      ctx.fillRect(cx - 3.5, top, 7, y + h - top);
      ctx.fillStyle = alpha('#ffffff', 0.6);
      for (let j = 0; j < 4; j++) ctx.fillRect(cx - 3.5, top + 4 + j * 8, 7, 2);
      const f = 0.85 + 0.15 * Math.sin(t * 10 + k * 2);
      ctx.fillStyle = '#ffd060';
      ctx.beginPath();
      ctx.moveTo(cx - 3, top);
      ctx.quadraticCurveTo(cx, top - 12 * f, cx + 3, top);
      ctx.fill();
      glow(ctx, cx, top - 4, 12, '#ffd060', 0.35);
    }
  },
  frostingBridge(ctx, o, T) {
    const { x, y, w, h } = o;
    // a bridge of piped frosting between the towers: duck under
    backPost(ctx, x - 6, y + h / 2, o.ground, 12, T('#f0c8d8'));
    backPost(ctx, x + w + 6, y + h / 2, o.ground, 12, T('#f0c8d8'));
    ctx.fillStyle = vg(ctx, y, y + h, T('#fff4ec'), T('#e8c0d0'));
    rr(ctx, x - 18, y + h * 0.15, w + 36, h * 0.7, h * 0.3);
    ctx.fill();
    ctx.fillStyle = T('#ffffff');
    for (let k = 0; k < 9; k++) {
      ctx.beginPath();
      ctx.arc(x - 12 + (k * (w + 24)) / 8, y + h * 0.15, 6, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = T('#e83a6a');
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.arc(x + (k + 0.5) * (w / 4), y + h * 0.55, 4, 0, TAU);
      ctx.fill();
    }
  },
  cakeTier(ctx, o, T) {
    const { x, y, w, h } = o;
    // a whole round cake, cream and jam inside: climb on top
    ctx.fillStyle = vg(ctx, y, y + h, T('#f4dcc0'), T('#b88a60'));
    ctx.fillRect(x, y + 10, w, h - 10);
    ctx.fillStyle = T('#e83a6a');
    ctx.fillRect(x, y + h * 0.45, w, 6);
    ctx.fillStyle = T('#fff4e8');
    ctx.fillRect(x, y + h * 0.7, w, 5);
    ctx.fillStyle = T('#ffffff');
    rr(ctx, x - 3, y, w + 6, 14, 6);
    ctx.fill();
    for (let k = 0; k < 9; k++) {
      ctx.beginPath();
      ctx.arc(x + 4 + (k * (w - 8)) / 8, y + 13, 4, 0, Math.PI);
      ctx.fill();
    }
    ctx.fillStyle = T('#e8203a');
    for (const f of [0.25, 0.5, 0.75]) {
      ctx.beginPath();
      ctx.arc(x + w * f, y - 1, 5, 0, TAU);
      ctx.fill();
    }
  },
};

// ---------------------------------------------------------------- rollers

export function roller(ctx, m, r, T, P) {
  if (m.skin === 'jawbreaker') {
    ball(ctx, r, T, '#ffffff', '#c8c8d8');
    for (let k = 0; k < 4; k++) {
      ctx.strokeStyle = SWEETS[k];
      ctx.lineWidth = r * 0.15;
      ctx.beginPath();
      ctx.arc(0, 0, r * (0.25 + k * 0.2), 0, TAU);
      ctx.stroke();
    }
  } else if (m.skin === 'truffle') {
    ball(ctx, r, T, '#8a5430', '#2a140a');
    ctx.fillStyle = alpha('#e8c088', 0.8);
    for (let k = 0; k < 10; k++) ctx.fillRect(Math.cos(k * 2.4) * r * 0.6 - 1, Math.sin(k * 2.4) * r * 0.6 - 1, 2.4, 1.4);
  } else if (m.skin === 'peppermint') {
    // a round peppermint swirl, red and white
    ball(ctx, r, T, '#ffffff', '#e0e0e8');
    ctx.fillStyle = T('#e83a4a');
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r * 0.95, (k * TAU) / 6, (k * TAU) / 6 + 0.5);
      ctx.fill();
    }
  } else if (m.skin === 'gumball') {
    ball(ctx, r, T, '#a8e0ff', '#3a8ac8');
    ctx.fillStyle = alpha('#ffffff', 0.6);
    ctx.beginPath();
    ctx.arc(-r * 0.35, -r * 0.35, r * 0.2, 0, TAU);
    ctx.fill();
  } else if (m.skin === 'jellyBean') {
    ctx.fillStyle = alpha('#ff6aa8', 0.9);
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.75, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = alpha('#ffffff', 0.4);
    ctx.beginPath();
    ctx.ellipse(-r * 0.3, -r * 0.3, r * 0.35, r * 0.15, -0.4, 0, TAU);
    ctx.fill();
    glow(ctx, 0, 0, r * 1.5, '#ff6aa8', 0.2);
  } else if (m.skin === 'cherryBall') {
    // a glacé cherry the size of a football
    ball(ctx, r, T, '#ff5a6a', '#8a0a1a');
    ctx.strokeStyle = T('#3a6a2a');
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.3, -r * 1.4, r * 0.6, -r * 1.5);
    ctx.stroke();
  } else return false;
  void P;
  return true;
}

// ---------------------------------------------------------------- decor

export const DECOR = {
  sprinkles(ctx, d) {
    for (let k = 0; k < 5; k++) {
      ctx.fillStyle = sweet(d.seed + k);
      ctx.save();
      ctx.translate(d.x - 8 + hash(d.seed * 3 + k) * 16, d.y - 1);
      ctx.rotate(hash(d.seed * 5 + k) * 3);
      ctx.fillRect(-2.5, -0.8, 5, 1.6);
      ctx.restore();
    }
  },
  mintSweet(ctx, d, T) {
    ctx.fillStyle = T('#ffffff');
    ctx.beginPath();
    ctx.arc(d.x, d.y - 4 * d.s, 4 * d.s, 0, TAU);
    ctx.fill();
    ctx.fillStyle = T('#e83a4a');
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.moveTo(d.x, d.y - 4 * d.s);
      ctx.arc(d.x, d.y - 4 * d.s, 4 * d.s, (k * TAU) / 3, (k * TAU) / 3 + 0.6);
      ctx.fill();
    }
  },
  candyFlower(ctx, d, T) {
    ctx.strokeStyle = T('#5ab86a');
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(d.x, d.y);
    ctx.lineTo(d.x, d.y - 12 * d.s);
    ctx.stroke();
    ctx.fillStyle = sweet(d.seed);
    for (let k = 0; k < 5; k++) {
      ctx.beginPath();
      ctx.arc(d.x + Math.cos((k * TAU) / 5) * 3, d.y - 12 * d.s + Math.sin((k * TAU) / 5) * 3, 2.4, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = T('#ffffff');
    ctx.beginPath();
    ctx.arc(d.x, d.y - 12 * d.s, 1.6, 0, TAU);
    ctx.fill();
  },
};

// ---------------------------------------------------------------- foreground

export function foreground(g, kind, x, H, rng) {
  if (kind === 'lollipopwood' || kind === 'chocolateriver') {
    // a huge lollipop right up close
    g.fillRect(x - 6, H * 0.35, 12, H);
    g.beginPath();
    g.arc(x, H * 0.3, 70 + rng() * 30, 0, TAU);
    g.fill();
  } else if (kind === 'gingerbread' || kind === 'cakecastle') {
    // a candy cane post
    g.fillRect(x - 10, H * 0.2, 20, H);
    g.beginPath();
    g.arc(x + 30, H * 0.2, 40, Math.PI, 0);
    g.arc(x + 30, H * 0.2, 20, 0, Math.PI, true);
    g.fill();
  } else if (kind === 'cottoncandy') {
    g.beginPath();
    g.arc(x, H, 70 + rng() * 40, Math.PI, 0);
    g.arc(x + 80, H, 50 + rng() * 30, Math.PI, 0);
    g.fill();
  } else if (kind === 'gummycave') {
    // a jelly stalactite
    g.beginPath();
    g.moveTo(x - 40, 0);
    g.quadraticCurveTo(x - 10, H * 0.4, x, H * 0.55);
    g.quadraticCurveTo(x + 10, H * 0.4, x + 40, 0);
    g.fill();
  } else return false;
  return true;
}

// ---------------------------------------------------------------- finale

/** The party at the cake castle: a long table, a cake with every candle lit, and everyone there. */
function drawCakeFinale(ctx, x, y, T, P, t, open) {
  // bunting between two lollipop posts
  for (const px of [x, x + 560]) {
    ctx.fillStyle = T('#ffffff');
    ctx.fillRect(px - 3, y - 180, 6, 180);
    ctx.fillStyle = T(sweet(px));
    ctx.beginPath();
    ctx.arc(px, y - 190, 22, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = T('#ffffff');
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x, y - 170);
  ctx.quadraticCurveTo(x + 280, y - 120, x + 560, y - 170);
  ctx.stroke();
  for (let k = 0; k < 14; k++) {
    const f = (k + 0.5) / 14;
    const bx = x + 560 * f;
    const by = y - 170 + Math.sin(f * Math.PI) * 38;
    ctx.fillStyle = SWEETS[k % 6];
    ctx.beginPath();
    ctx.moveTo(bx - 9, by);
    ctx.lineTo(bx + 9, by);
    ctx.lineTo(bx, by + 16);
    ctx.fill();
  }
  // the table and the great cake
  ctx.fillStyle = T('#f0e0f0');
  ctx.fillRect(x + 120, y - 46, 320, 10);
  ctx.fillStyle = T('#c8a8c8');
  ctx.fillRect(x + 130, y - 36, 8, 36);
  ctx.fillRect(x + 422, y - 36, 8, 36);
  let cy = y - 46;
  for (const [w, h, col] of [[160, 34, '#ffc8dc'], [116, 30, '#ffffff'], [72, 26, '#c8e8ff']]) {
    ctx.fillStyle = T(col);
    ctx.fillRect(x + 280 - w / 2, cy - h, w, h);
    ctx.fillStyle = T('#ffffff');
    ctx.fillRect(x + 280 - w / 2 - 3, cy - h - 3, w + 6, 6);
    cy -= h;
  }
  for (let k = 0; k < 5; k++) {
    const cx = x + 252 + k * 14;
    ctx.fillStyle = T(SWEETS[k]);
    ctx.fillRect(cx - 2, cy - 18, 4, 16);
    if (open || k % 2 === 0) {
      const f = 0.85 + 0.15 * Math.sin(t * 9 + k);
      ctx.fillStyle = '#ffd060';
      ctx.beginPath();
      ctx.moveTo(cx - 3, cy - 18);
      ctx.quadraticCurveTo(cx, cy - 30 * f, cx + 3, cy - 18);
      ctx.fill();
      glow(ctx, cx, cy - 22, 20, '#ffd060', 0.4);
    }
  }
  glow(ctx, x + 280, cy - 20, open ? 160 : 90, '#ffd890', 0.25);
  crowd(ctx, x + 60, y - 8, open ? 3 : 1, T, 26);
  crowd(ctx, x + 450, y - 8, open ? 3 : 2, T, 26);
  // confetti of sprinkles drifting down
  if (open) {
    for (let k = 0; k < 24; k++) {
      const f = fract(t * 0.2 + k / 24);
      ctx.fillStyle = SWEETS[k % 6];
      ctx.fillRect(x + 40 + hash(k) * 480 + Math.sin(t * 2 + k) * 10, y - 260 + f * 250, 5, 2);
    }
  }
}

export const FINALES = { cakecastle: drawCakeFinale };
