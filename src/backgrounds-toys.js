// Chapter 24 backgrounds: Toy Town. A giant bedroom seen from toy height: wallpapered walls with a
// sunny window, the rows of books on the shelf, a train set winding round the rug, a city of
// building blocks, the rooms of a dollhouse, the dusty dark under the bed and the toys' party by
// the night-light. A wind-up train, toy cars, a ticking clock, blinking eyes, a night-light and
// bobbing toys move, drawn each frame by dyn below.

import { TW, layer, hazeOver } from './backgrounds.js';
import { hash } from './rng.js';
import { mix, alpha, TAU, fract } from './util.js';

const PRIMARY = ['#e84a4a', '#3a7ae0', '#f0c030', '#4ab05a', '#a85ad0', '#ff8a3a'];

// ---------------------------------------------------------------- pieces

/** Wallpaper: soft vertical stripes with a row of little dots. */
function wallpaper(g, y0, y1, col, a = 0.08) {
  g.fillStyle = alpha(col, a);
  for (let x = 0; x < TW; x += 64) g.fillRect(x, y0, 24, y1 - y0);
  for (let x = 44; x < TW; x += 64) {
    for (let y = y0 + 20; y < y1; y += 48) {
      g.beginPath();
      g.arc(x, y, 3, 0, TAU);
      g.fill();
    }
  }
}

/** A big window with sunlight pouring through, and a curtain each side. */
function windowPane(g, x, y, w, h, frame, curtain) {
  const sky = g.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#8ac8ff');
  sky.addColorStop(1, '#e0f0ff');
  g.fillStyle = sky;
  g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(255,255,255,0.8)';
  g.beginPath();
  g.ellipse(x + w * 0.3, y + h * 0.3, w * 0.15, h * 0.06, 0, 0, TAU);
  g.ellipse(x + w * 0.7, y + h * 0.5, w * 0.12, h * 0.05, 0, 0, TAU);
  g.fill();
  g.fillStyle = frame;
  g.fillRect(x - 10, y - 10, w + 20, 10);
  g.fillRect(x - 10, y + h, w + 20, 14);
  g.fillRect(x - 10, y, 10, h);
  g.fillRect(x + w, y, 10, h);
  g.fillRect(x + w / 2 - 4, y, 8, h);
  g.fillRect(x, y + h / 2 - 4, w, 8);
  g.fillStyle = curtain;
  for (const cx of [x - 50, x + w + 10]) {
    g.beginPath();
    g.moveTo(cx, y - 20);
    g.lineTo(cx + 40, y - 20);
    g.quadraticCurveTo(cx + 30, y + h * 0.6, cx + 44, y + h + 20);
    g.lineTo(cx - 4, y + h + 20);
    g.quadraticCurveTo(cx + 10, y + h * 0.6, cx, y - 20);
    g.fill();
  }
}

/** A row of book spines standing on a shelf, the tops uneven. */
function books(g, x0, x1, yb, hMin, hMax, rng, a = 1) {
  let x = x0;
  while (x < x1) {
    const w = 18 + rng() * 22;
    const h = hMin + rng() * (hMax - hMin);
    const col = PRIMARY[Math.floor(rng() * PRIMARY.length)];
    g.fillStyle = alpha(col, a);
    g.fillRect(x, yb - h, w - 2, h);
    g.fillStyle = alpha('#ffffff', 0.3 * a);
    g.fillRect(x + 3, yb - h + 10, w - 8, 3);
    g.fillRect(x + 3, yb - 16, w - 8, 3);
    x += w;
    if (rng() < 0.08) x += 30;
  }
}

/** A toy building block with a letter-like mark on it. */
function block(g, x, yb, s, col) {
  g.fillStyle = col;
  g.fillRect(x, yb - s, s, s);
  g.fillStyle = 'rgba(255,255,255,0.25)';
  g.fillRect(x, yb - s, s, 4);
  g.strokeStyle = 'rgba(255,255,255,0.55)';
  g.lineWidth = Math.max(2, s * 0.08);
  g.strokeRect(x + s * 0.25, yb - s * 0.75, s * 0.5, s * 0.5);
}

// ---------------------------------------------------------------- themes

export const THEMES = {
  toyshelf(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.03, 0.5, (g) => {
        wallpaper(g, 0, 620, P.near);
        for (let x = 200; x < TW + 200; x += 2048) windowPane(g, x, 60, 300, 260, '#ffffff', mix(P.far, '#e86a8a', 0.4));
        // a picture frame on the wall
        for (let x = 1200; x < TW; x += 2048) {
          g.fillStyle = mix(P.far, '#8a5a30', 0.6);
          g.fillRect(x, 100, 160, 120);
          g.fillStyle = '#a8d8a0';
          g.fillRect(x + 10, 110, 140, 100);
          g.fillStyle = '#ffd040';
          g.beginPath();
          g.arc(x + 110, 140, 14, 0, TAU);
          g.fill();
        }
      })
    );
    layers.push(
      layer(200, 640, 0.14, 0.6, (g, dyn) => {
        // the shelf above, books on it, a pencil pot and a snow globe
        g.fillStyle = mix(P.mid, '#8a5a30', 0.4);
        g.fillRect(0, 300, TW, 14);
        books(g, 0, TW, 300, 60, 110, rng, 0.75);
        g.fillStyle = mix(P.mid, '#8a5a30', 0.5);
        g.fillRect(0, 402, TW, 240);
        for (let x = 300; x < TW; x += 700) {
          g.fillStyle = alpha('#c8e8ff', 0.5);
          g.beginPath();
          g.arc(x, 370, 30, 0, TAU);
          g.fill();
          g.fillStyle = mix(P.mid, '#3a2a1a', 0.4);
          g.fillRect(x - 26, 392, 52, 12);
          dyn.push({ type: 'tySnow', x, y: 370, s: 1, span: 36 });
        }
      })
    );
    layers.push(
      layer(300, 660, 0.4, 0.8, (g) => {
        // the near row of books along the edge of this shelf
        g.fillStyle = P.near;
        g.fillRect(0, 430, TW, 230);
        books(g, 0, TW, 432, 14, 34, rng, 0.8);
      })
    );
    return { layers };
  },
  trainset(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.03, 0.5, (g) => {
        wallpaper(g, 0, 620, '#3a6ab0');
        for (let x = 900; x < TW + 900; x += 2048) windowPane(g, x, 50, 320, 260, '#ffffff', '#f0c030');
        // the skirting board
        g.fillStyle = '#ffffff';
        g.fillRect(0, 360, TW, 30);
        g.fillStyle = mix(P.far, '#8a6a4a', 0.5);
        g.fillRect(0, 390, TW, 230);
      })
    );
    layers.push(
      layer(200, 640, 0.14, 0.6, (g, dyn) => {
        // the rug and the far loop of track, with the wind-up train going round
        g.fillStyle = P.mid;
        g.fillRect(0, 392, TW, 248);
        g.fillStyle = mix(P.mid, '#ffffff', 0.2);
        for (let x = 0; x < TW; x += 40) g.fillRect(x, 392, 20, 4);
        g.fillStyle = '#c8925a';
        g.fillRect(0, 384, TW, 8);
        g.fillStyle = '#8a5a30';
        for (let x = 0; x < TW; x += 30) g.fillRect(x, 384, 3, 8);
        // a rocking horse and a toy bridge on the rug
        for (let x = 500; x < TW; x += 1024) {
          g.fillStyle = mix(P.mid, '#ffffff', 0.5);
          g.beginPath();
          g.ellipse(x, 300, 60, 26, 0, 0, TAU);
          g.fill();
          g.fillRect(x + 40, 240, 22, 50);
          g.beginPath();
          g.ellipse(x + 64, 240, 26, 14, 0.4, 0, TAU);
          g.fill();
          g.fillRect(x - 40, 320, 10, 50);
          g.fillRect(x + 30, 320, 10, 50);
          g.strokeStyle = mix(P.mid, '#ffffff', 0.5);
          g.lineWidth = 8;
          g.beginPath();
          g.arc(x, 210, 180, Math.PI * 0.35, Math.PI * 0.65);
          g.stroke();
        }
        dyn.push({ type: 'tyTrain', x: 200, y: 384, s: 1, vx: 60, span: 220 });
      })
    );
    layers.push(
      layer(300, 660, 0.4, 0.8, (g) => {
        g.fillStyle = P.near;
        g.fillRect(0, 432, TW, 228);
        g.fillStyle = mix(P.near, '#ffffff', 0.2);
        for (let x = 0; x < TW; x += 16) g.fillRect(x, 428, 4, 10);
      })
    );
    return { layers };
  },
  blockcity(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.03, 0.5, (g) => {
        wallpaper(g, 0, 620, '#4ab05a');
        for (let x = 1400; x < TW + 1400; x += 2048) windowPane(g, x, 60, 300, 240, '#ffffff', '#3a7ae0');
        g.fillStyle = '#ffffff';
        g.fillRect(0, 360, TW, 30);
      })
    );
    layers.push(
      layer(100, 640, 0.14, 0.6, (g, dyn) => {
        // towers of blocks of every colour, and a road along the bottom with toy cars on it
        const yb = 402;
        let x = 0;
        while (x < TW - 60) {
          const s = 36 + Math.floor(rng() * 3) * 8;
          const n = 2 + Math.floor(rng() * 5);
          for (let k = 0; k < n; k++) block(g, x + (k % 2) * 2, yb - k * s, s, PRIMARY[Math.floor(rng() * 6)]);
          if (rng() < 0.3) {
            // a plank bridge to the next tower
            g.fillStyle = '#d8a060';
            g.fillRect(x, yb - n * s - 8, s * 2.6, 8);
          }
          x += s + 14 + rng() * 40;
        }
        g.fillStyle = '#5a5a62';
        g.fillRect(0, yb, TW, 240);
        g.fillStyle = '#ffffff';
        for (let x2 = 0; x2 < TW; x2 += 50) g.fillRect(x2, yb + 10, 24, 3);
        dyn.push({ type: 'tyCar', x: 300, y: yb + 8, s: 1, vx: 50, seed: 1, span: 40 });
        dyn.push({ type: 'tyCar', x: 1300, y: yb + 8, s: 1, vx: 38, seed: 2, span: 40 });
      })
    );
    layers.push(
      layer(300, 660, 0.4, 0.8, (g) => {
        g.fillStyle = P.near;
        g.fillRect(0, 430, TW, 230);
        let x = 0;
        while (x < TW) {
          block(g, x, 432, 26, mix(PRIMARY[Math.floor(rng() * 6)], '#000000', 0.15));
          x += 30 + rng() * 120;
        }
      })
    );
    return { layers };
  },
  dollhouse(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.03, 0.5, (g) => {
        // inside the dollhouse: patterned wallpaper, framed pictures, a staircase going up
        wallpaper(g, 0, 620, '#c84a6a', 0.1);
        for (let x = 100; x < TW; x += 360) {
          g.fillStyle = '#c8a050';
          g.fillRect(x, 120, 70, 90);
          g.fillStyle = PRIMARY[Math.floor(rng() * 6)];
          g.fillRect(x + 8, 128, 54, 74);
        }
        g.fillStyle = mix(P.far, '#8a5a30', 0.5);
        g.fillRect(0, 380, TW, 14);
        g.fillRect(0, 0, TW, 30);
      })
    );
    layers.push(
      layer(100, 640, 0.14, 0.6, (g, dyn) => {
        // the furniture of the rooms: a dresser, a grandfather clock, a rocking chair, a lamp
        const yb = 402;
        g.fillStyle = mix(P.mid, '#8a5a30', 0.3);
        g.fillRect(0, yb, TW, 240);
        for (let x = 150; x < TW; x += 512) {
          g.fillStyle = mix(P.mid, '#6a3a20', 0.5);
          g.fillRect(x, yb - 110, 120, 110);
          g.fillStyle = mix(P.mid, '#ffe8a0', 0.4);
          for (let k = 0; k < 3; k++) g.fillRect(x + 50, yb - 95 + k * 34, 20, 4);
          // the clock
          g.fillStyle = mix(P.mid, '#6a3a20', 0.6);
          g.fillRect(x + 220, yb - 220, 50, 220);
          g.fillStyle = '#fff8e8';
          g.beginPath();
          g.arc(x + 245, yb - 190, 18, 0, TAU);
          g.fill();
          dyn.push({ type: 'tyClock', x: x + 245, y: yb - 190, s: 1, span: 60 });
          // a lamp, lit
          g.fillStyle = mix(P.mid, '#3a2a1a', 0.5);
          g.fillRect(x + 360, yb - 90, 6, 90);
          g.fillStyle = '#ffe8a0';
          g.beginPath();
          g.moveTo(x + 340, yb - 90);
          g.lineTo(x + 386, yb - 90);
          g.lineTo(x + 374, yb - 120);
          g.lineTo(x + 352, yb - 120);
          g.fill();
          dyn.push({ type: 'tyGlow', x: x + 363, y: yb - 100, s: 1, col: '#ffe0a0', span: 70 });
        }
      })
    );
    layers.push(
      layer(300, 660, 0.4, 0.8, (g) => {
        // the near floorboards and a rug
        g.fillStyle = P.near;
        g.fillRect(0, 430, TW, 230);
        g.fillStyle = mix(P.near, '#ffffff', 0.08);
        for (let x = 0; x < TW; x += 80) g.fillRect(x, 430, 2, 230);
      })
    );
    return { layers };
  },
  underbed(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.03, 0.5, (g, dyn) => {
        // the underside of the bed far above: slats and springs, the light of the room far off
        g.fillStyle = P.far;
        g.fillRect(0, 0, TW, 140);
        g.fillStyle = mix(P.far, '#000000', 0.3);
        for (let x = 0; x < TW; x += 120) g.fillRect(x, 0, 60, 150);
        const light = g.createLinearGradient(0, 300, 0, 420);
        light.addColorStop(0, 'rgba(255,230,180,0)');
        light.addColorStop(1, 'rgba(255,230,180,0.15)');
        g.fillStyle = light;
        g.fillRect(0, 300, TW, 120);
        dyn.push({ type: 'tyEyes', x: 700, y: 330, s: 1, seed: 1, span: 30 });
        dyn.push({ type: 'tyEyes', x: 1700, y: 350, s: 0.8, seed: 2, span: 30 });
      })
    );
    layers.push(
      layer(120, 640, 0.14, 0.6, (g) => {
        // lost things in the dark: a sock, a book, a ball, a box, dust bunnies
        const yb = 404;
        g.fillStyle = P.mid;
        g.fillRect(0, yb, TW, 240);
        for (let x = 80; x < TW; x += 260 + rng() * 120) {
          const kind = Math.floor(rng() * 4);
          g.fillStyle = mix(P.mid, PRIMARY[Math.floor(rng() * 6)], 0.25);
          if (kind === 0) {
            g.fillRect(x, yb - 70, 26, 70);
            g.beginPath();
            g.ellipse(x + 30, yb - 12, 34, 12, 0, 0, TAU);
            g.fill();
          } else if (kind === 1) {
            g.fillRect(x, yb - 26, 100, 26);
          } else if (kind === 2) {
            g.beginPath();
            g.arc(x + 30, yb - 30, 30, 0, TAU);
            g.fill();
          } else g.fillRect(x, yb - 80, 140, 80);
          g.fillStyle = alpha('#8a8090', 0.35);
          g.beginPath();
          g.arc(x + 160, yb - 10, 14 + rng() * 10, 0, TAU);
          g.fill();
        }
        hazeOver(g, P.haze, 200, 640, 0.15, 0.2, 0);
      })
    );
    layers.push(
      layer(300, 660, 0.4, 0.8, (g) => {
        g.fillStyle = P.near;
        g.fillRect(0, 430, TW, 230);
        g.fillStyle = alpha('#8a8090', 0.25);
        for (let x = 20; x < TW; x += 90 + rng() * 80) {
          g.beginPath();
          g.arc(x, 428, 10 + rng() * 8, 0, TAU);
          g.fill();
        }
      })
    );
    return { layers };
  },
  nightlight(P, rng) {
    const layers = [];
    layers.push(
      layer(0, 620, 0.03, 0.5, (g, dyn) => {
        // the bedroom wall at night, glow-in-the-dark stars stuck on it, and the night-light
        wallpaper(g, 0, 620, '#8a8ac8', 0.05);
        g.fillStyle = 'rgba(200,255,200,0.35)';
        for (let k = 0; k < 18; k++) {
          const x = rng() * TW;
          const y = 40 + rng() * 240;
          const r = 6 + rng() * 6;
          g.beginPath();
          for (let j = 0; j < 10; j++) {
            const a = -Math.PI / 2 + (j * Math.PI) / 5;
            const rr = j % 2 ? r * 0.45 : r;
            (j ? g.lineTo : g.moveTo).call(g, x + Math.cos(a) * rr, y + Math.sin(a) * rr);
          }
          g.fill();
        }
        for (let x = 1000; x < TW + 1000; x += 2048) {
          g.fillStyle = '#ffffff';
          g.fillRect(x - 20, 340, 40, 20);
          g.fillStyle = '#ffe8a0';
          g.beginPath();
          g.arc(x, 330, 24, Math.PI, 0);
          g.fill();
          dyn.push({ type: 'tyGlow', x, y: 330, s: 4, col: '#ffd890', span: 300 });
        }
      })
    );
    layers.push(
      layer(100, 640, 0.14, 0.6, (g, dyn) => {
        // paper chains overhead, and the toys dancing on the rug
        const yb = 402;
        g.fillStyle = P.mid;
        g.fillRect(0, yb, TW, 240);
        for (let x = 0; x < TW; x += 18) {
          const y = 80 + Math.sin((x / TW) * TAU * 4) * 30;
          g.strokeStyle = PRIMARY[(x / 18) % 6 | 0];
          g.lineWidth = 3;
          g.beginPath();
          g.ellipse(x, y, 9, 6, 0, 0, TAU);
          g.stroke();
        }
        for (let k = 0; k < 8; k++) dyn.push({ type: 'tyToy', x: 120 + k * 256, y: yb, s: 1, seed: k, span: 70 });
      })
    );
    layers.push(
      layer(300, 660, 0.4, 0.8, (g) => {
        g.fillStyle = P.near;
        g.fillRect(0, 432, TW, 228);
        g.fillStyle = mix(P.near, '#ffd890', 0.12);
        for (let x = 0; x < TW; x += 16) g.fillRect(x, 428, 4, 10);
      })
    );
    return { layers, stars: true };
  },
};

// ---------------------------------------------------------------- moving parts

function bear(ctx, x, yb, s, col) {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.ellipse(x, yb - 22 * s, 16 * s, 20 * s, 0, 0, TAU);
  ctx.arc(x, yb - 50 * s, 13 * s, 0, TAU);
  ctx.arc(x - 10 * s, yb - 60 * s, 5 * s, 0, TAU);
  ctx.arc(x + 10 * s, yb - 60 * s, 5 * s, 0, TAU);
  ctx.fill();
}

export function dyn(ctx, d, x, y, t) {
  if (d.type === 'tySnow') {
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let k = 0; k < 10; k++) {
      const f = fract(t * 0.15 + k / 10);
      ctx.fillRect(x - 20 + hash(k) * 40 + Math.sin(t + k) * 3, y - 24 + f * 44, 2, 2);
    }
    return true;
  }
  if (d.type === 'tyTrain') {
    // a wooden engine and two carriages chuffing along the track
    const cols = ['#e84a4a', '#3a7ae0', '#f0c030'];
    for (let k = 0; k < 3; k++) {
      const cx = x - k * 62;
      ctx.fillStyle = cols[k];
      ctx.fillRect(cx - 26, y - 34, 52, 26);
      ctx.fillStyle = '#2a2a2a';
      for (const wx of [-14, 14]) {
        ctx.beginPath();
        ctx.arc(cx + wx, y - 6, 7, 0, TAU);
        ctx.fill();
      }
      if (k === 0) {
        ctx.fillStyle = '#2a2a2a';
        ctx.fillRect(cx + 10, y - 52, 10, 18);
        ctx.fillStyle = cols[0];
        ctx.fillRect(cx - 26, y - 52, 20, 18);
        for (let j = 0; j < 3; j++) {
          const f = fract(t * 0.8 + j / 3);
          ctx.fillStyle = `rgba(255,255,255,${0.5 * (1 - f)})`;
          ctx.beginPath();
          ctx.arc(cx + 15 - f * 40, y - 58 - f * 30, 5 + f * 8, 0, TAU);
          ctx.fill();
        }
      }
    }
    return true;
  }
  if (d.type === 'tyCar') {
    const col = PRIMARY[d.seed % 6];
    ctx.fillStyle = col;
    ctx.fillRect(x - 20, y - 16, 40, 10);
    ctx.fillRect(x - 10, y - 24, 22, 9);
    ctx.fillStyle = 'rgba(200,230,255,0.8)';
    ctx.fillRect(x - 6, y - 22, 14, 6);
    ctx.fillStyle = '#1a1a1a';
    for (const wx of [-12, 12]) {
      ctx.beginPath();
      ctx.arc(x + wx, y - 5, 5, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  if (d.type === 'tyClock') {
    const a = t * 0.5;
    ctx.strokeStyle = '#2a1a0e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * 13, y + Math.sin(a) * 13);
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a / 12) * 8, y + Math.sin(a / 12) * 8);
    ctx.stroke();
    const sw = Math.sin(t * 3) * 0.3;
    ctx.beginPath();
    ctx.moveTo(x, y + 30);
    ctx.lineTo(x + Math.sin(sw) * 50, y + 30 + Math.cos(sw) * 50);
    ctx.stroke();
    ctx.fillStyle = '#c8a050';
    ctx.beginPath();
    ctx.arc(x + Math.sin(sw) * 50, y + 30 + Math.cos(sw) * 50, 7, 0, TAU);
    ctx.fill();
    return true;
  }
  if (d.type === 'tyGlow') {
    const r = 60 * d.s;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, alpha(d.col, 0.4 + 0.05 * Math.sin(t * 1.5)));
    g.addColorStop(1, alpha(d.col, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    return true;
  }
  if (d.type === 'tyEyes') {
    // a pair of friendly eyes in the dark (it's only the cat), blinking now and then
    const open = fract(t * 0.25 + d.seed * 0.4) > 0.06;
    ctx.fillStyle = '#c8f060';
    for (const dx of [-12, 12]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * d.s, y, 6 * d.s, (open ? 5 : 0.8) * d.s, 0, 0, TAU);
      ctx.fill();
    }
    if (open) {
      ctx.fillStyle = '#101010';
      for (const dx of [-12, 12]) ctx.fillRect(x + dx * d.s - 1, y - 4 * d.s, 2, 8 * d.s);
    }
    return true;
  }
  if (d.type === 'tyToy') {
    // a toy dancing at the party: a teddy, a robot or a doll, bobbing to the drum
    const bob = Math.abs(Math.sin(t * 4 + d.seed)) * 8;
    const kind = d.seed % 3;
    if (kind === 0) bear(ctx, x, y - bob, 1, '#a8784a');
    else if (kind === 1) {
      ctx.fillStyle = '#a8b0c0';
      ctx.fillRect(x - 14, y - 40 - bob, 28, 30);
      ctx.fillRect(x - 10, y - 60 - bob, 20, 18);
      ctx.fillRect(x - 12, y - 10 - bob, 8, 10);
      ctx.fillRect(x + 4, y - 10 - bob, 8, 10);
      ctx.fillStyle = Math.sin(t * 6 + d.seed) > 0 ? '#ff4a3a' : '#5af0ff';
      ctx.fillRect(x - 6, y - 54 - bob, 4, 4);
      ctx.fillRect(x + 2, y - 54 - bob, 4, 4);
    } else {
      ctx.fillStyle = PRIMARY[d.seed % 6];
      ctx.beginPath();
      ctx.moveTo(x - 16, y - bob);
      ctx.lineTo(x, y - 40 - bob);
      ctx.lineTo(x + 16, y - bob);
      ctx.fill();
      ctx.fillStyle = '#f0d0b0';
      ctx.beginPath();
      ctx.arc(x, y - 48 - bob, 9, 0, TAU);
      ctx.fill();
    }
    return true;
  }
  return false;
}
