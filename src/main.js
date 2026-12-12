// App controller: game loop, screens, attract mode, audio wiring.

import { STAGES, CHAPTERS } from './stages.js';
import { ROSTER_ORDER, lookOf } from './cast.js';
import { DT, DIFFICULTY, GROUND_Y } from './config.js';
import { World } from './game.js';
import { Renderer } from './renderer.js';
import { Input } from './input.js';
import { AudioEngine } from './audio.js';
import { load, save, recordResult, recordEndless, endlessOpen, applyUnlock } from './storage.js';
import { UNITS_PER_METRE } from './endless.js';
import { buildBackground, drawBackground } from './backgrounds.js';
import { createAnim, updateAnim, drawFigure } from './figure.js';
import { createRunner } from './runner.js';
import { mix } from './util.js';

const $ = (id) => document.getElementById(id);
const canvas = $('game');
const renderer = new Renderer(canvas);
const input = new Input(canvas);
const audio = new AudioEngine();
const store = load();
// ?unlock=all opens every stage, to try any of them without playing through (see README)
if (applyUnlock(store, typeof location !== 'undefined' ? location.search : '')) save(store);
audio.muted = store.settings.muted;
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

/** Pseudo stage index for the endless road on the map. */
const ENDLESS = STAGES.length;
const chapterOf = (i) => CHAPTERS.findIndex((c) => i >= c.from && i <= c.to);
const endsChapter = (i) => CHAPTERS.some((c) => c.to === i);
const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const numWord = (n) =>
  n < 20 ? ONES[n] : n < 100 ? TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : '') : `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` and ${numWord(n % 100)}` : ''}`;
const NUM_WORDS = Array.from({ length: 200 }, (_, n) => numWord(n));

const app = {
  screen: 'title',
  current: 0,
  world: null,
  attract: true,
  attractIdx: 0,
  attractT: 0,
  paused: false,
  acc: 0,
  last: performance.now(),
  hud: { coins: -1, hearts: -2 },
  captionTimer: 0,
};

// ---------------------------------------------------------------- helpers

const STAR = (on) =>
  `<svg viewBox="0 0 24 24" class="${on ? 'on' : ''}"><path d="M12 2.6l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.9l-5.8 3.2 1.4-6.4L2.7 9.3l6.5-.7z" fill="${on ? '#e9b44c' : 'none'}" stroke="${on ? '#9a6a14' : 'rgba(21,18,15,.35)'}" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
const HEART = (on) =>
  `<svg viewBox="0 0 24 22" class="${on ? '' : 'lost'}"><path d="M12 20.5C5 15.6 1.6 12 1.6 7.6 1.6 4.4 4 2 7 2c2 0 3.7 1.1 5 2.9C13.3 3.1 15 2 17 2c3 0 5.4 2.4 5.4 5.6 0 4.4-3.4 8-10.4 12.9z" fill="${on ? '#e5484d' : 'none'}" stroke="${on ? '#8a1e22' : '#f3ebdd'}" stroke-width="1.4"/></svg>`;

const esc = (str) => String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
/** A runner's name: the player's own name for them if they gave one, else the cast name. */
const nameOf = (id) => (store.settings.names[id] || '').trim() || lookOf(id).name;
const tagOf = (id) => lookOf(id).tag.split(' · ')[0];
/** The cast ids running right now: one team spot alone, or both. */
const runningTeam = () => {
  const t = store.settings.team;
  const r = store.settings.runner;
  return r === 'duo' ? [...t] : [t[r === 'b' ? 1 : 0]];
};
const runnerLabel = () => runningTeam().map(nameOf).join(' & ');
const fmtNum = (n) => Math.round(n).toLocaleString('en-US');
const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function fadeThrough(fn) {
  const f = $('fade');
  f.classList.add('on');
  setTimeout(() => {
    fn();
    requestAnimationFrame(() => f.classList.remove('on'));
  }, 460);
}

function showScreen(name) {
  app.screen = name;
  // on wide screens keep the runners clear of the text panels on the left
  const wide = window.innerWidth > 900;
  renderer.anchorFrac = wide && name === 'title' ? 0.6 : wide && name === 'ending' ? 0.56 : 0;
  for (const id of ['title', 'map', 'cast', 'ending']) $(`screen-${id}`).classList.toggle('active', id === name);
  $('hud').classList.toggle('active', name === 'play');
  $('rotate-hint').classList.toggle('when-playing', name === 'play');
  if (name !== 'play') {
    $('screen-pause').classList.remove('active');
    $('screen-results').classList.remove('active');
  }
}

function keysHint() {
  const duo = store.settings.runner === 'duo';
  const [n1, n2] = store.settings.team.map((id) => esc(nameOf(id)));
  if (isTouch) {
    return duo
      ? `Left half for ${n1}, right half for ${n2}. Tap high to jump, tap low to slide.`
      : 'Tap the right side to jump (hold for higher, tap again to flip). Hold the left side to slide.';
  }
  return duo
    ? `${n1}: <kbd>W</kbd> jump · <kbd>S</kbd> slide &nbsp; ${n2}: <kbd>↑</kbd> jump · <kbd>↓</kbd> slide<br><kbd>Esc</kbd> pause · <kbd>M</kbd> sound`
    : '<kbd>Space</kbd> or <kbd>↑</kbd> jump — hold for higher, tap again in the air to flip<br><kbd>↓</kbd> slide · <kbd>Esc</kbd> pause · <kbd>M</kbd> sound';
}

function syncSoundLabels() {
  const label = store.settings.muted ? 'Sound off' : 'Sound on';
  $('btn-sound-title').textContent = label;
  $('btn-sound').textContent = label;
}

function toggleMute() {
  store.settings.muted = !store.settings.muted;
  audio.setMuted(store.settings.muted);
  save(store);
  syncSoundLabels();
}

// ---------------------------------------------------------------- title

function bindChoice(groupId, key) {
  const group = $(groupId);
  const sync = () => {
    for (const b of group.querySelectorAll('button')) b.setAttribute('aria-checked', String(b.dataset.value === store.settings[key]));
    $('keys-hint').innerHTML = keysHint();
    syncWho();
  };
  group.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const before = store.settings[key];
    store.settings[key] = b.dataset.value;
    save(store);
    audio.click();
    sync();
    // the demo behind the title runs whoever was chosen: one runner or both
    if (key === 'runner' && before !== b.dataset.value && app.attract && !app.switching) {
      app.switching = true;
      fadeThrough(() => {
        app.switching = false;
        if (app.attract) startAttract(app.attractIdx, runningTeam());
      });
    }
  });
  sync();
}

/** Names and tags of the two team spots, wherever the page shows them. */
function syncWho() {
  const t = store.settings.team;
  document.querySelectorAll('[data-name]').forEach((el) => (el.textContent = nameOf(t[+el.dataset.name])));
  document.querySelectorAll('[data-tag]').forEach((el) => (el.textContent = tagOf(t[+el.dataset.tag])));
}

const icons = [...document.querySelectorAll('canvas[data-fig]')].map((c) => ({ c, kind: c.dataset.fig, ids: '', figs: [] }));

function drawIcons(dt) {
  const team = store.settings.team;
  for (const ic of icons) {
    const ids = ic.kind === 'duo' ? team : [team[ic.kind === 'b' ? 1 : 0]];
    if (ic.ids !== ids.join()) {
      ic.ids = ids.join();
      ic.figs = ids.map((k) => ({ a: createAnim(k), r: createRunner(k) }));
    }
    const g = ic.c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, ic.c.width, ic.c.height);
    const selected = store.settings.runner === ic.kind;
    const dark = selected;
    const duo = ic.figs.length > 1;
    ic.figs.forEach((f, i) => {
      const s = duo ? 0.62 : 0.9;
      const X = duo ? 22 + i * 26 : 30;
      g.setTransform(s, 0, 0, s, X * (1 - s), 86 * (1 - s));
      updateAnim(f.a, f.r, X, 86, selected ? 300 : 0, dt);
      drawFigure(g, f.a, { ink: dark ? '#15120f' : '#f3ebdd', far: dark ? '#6a6058' : 'rgba(243,235,221,.6)' });
    });
  }
}

// ---------------------------------------------------------------- map

const thumbs = new Map();
function makeThumb(i) {
  if (thumbs.has(i)) return thumbs.get(i);
  if (i === ENDLESS) return makeEndlessThumb();
  const st = STAGES[i];
  const c = document.createElement('canvas');
  c.width = 480;
  c.height = 300;
  const g = c.getContext('2d');
  const s = 300 / 540;
  g.setTransform(s, 0, 0, s, 0, 0);
  const view = { w: 480 / s, top: 0, bottom: 540 };
  const bg = buildBackground(st);
  drawBackground(g, bg, view, { x: 300 + i * 410, y: 0 }, 4, 0.55, 0);
  const G = st.palette.ground;
  const gr = g.createLinearGradient(0, GROUND_Y, 0, 540);
  gr.addColorStop(0, G.top);
  gr.addColorStop(0.08, G.body);
  gr.addColorStop(1, G.deep);
  g.fillStyle = gr;
  g.fillRect(0, GROUND_Y, view.w, 540 - GROUND_Y);
  const fig = (kind, x, ph) => {
    const a = createAnim(kind);
    a.phase = ph;
    const r = createRunner(kind);
    updateAnim(a, r, x, GROUND_Y, 460, 0.0001);
    drawFigure(g, a, { ink: st.palette.ink, far: mix(st.palette.ink, st.palette.haze, 0.3), outline: st.palette.outline });
  };
  g.save();
  g.translate(0, 0);
  const [t0, t1] = store.settings.team;
  fig(t1, 250, 0.55);
  fig(t0, 320, 0.12);
  g.restore();
  thumbs.set(i, c);
  return c;
}

// A soft sky-and-ground fill in the stage's own colours, shown until its postcard is painted.
function thumbPlaceholder(st) {
  const sky = st.palette.sky;
  const g = st.palette.ground;
  const horizon = ((GROUND_Y / 540) * 100).toFixed(1);
  return `linear-gradient(${sky.join(', ')} ${horizon}%, ${g.top} ${horizon}%, ${g.deep})`;
}

// Thin slanted stripes, one per stage in its middle sky colour, standing in for the Endless collage.
function endlessPlaceholder() {
  const n = STAGES.length;
  const stops = STAGES.map((st, k) => {
    const c = st.palette.sky[1] || st.palette.sky[0];
    return `${c} ${((k * 100) / n).toFixed(2)}% ${(((k + 1) * 100) / n).toFixed(2)}%`;
  });
  return `linear-gradient(98deg, ${stops.join(', ')})`;
}

function makeEndlessThumb() {
  const c = document.createElement('canvas');
  c.width = 480;
  c.height = 300;
  const g = c.getContext('2d');
  const n = STAGES.length;
  const slant = Math.min(46, (480 / n) * 0.6);
  for (let k = 0; k < n; k++) {
    const x0 = (k * 480) / n;
    const x1 = ((k + 1) * 480) / n;
    g.save();
    g.beginPath();
    g.moveTo(x0 + slant / 2 - (k === 0 ? 60 : 0), 0);
    g.lineTo(x1 + slant / 2 + (k === n - 1 ? 60 : 0), 0);
    g.lineTo(x1 - slant / 2 + (k === n - 1 ? 60 : 0), 300);
    g.lineTo(x0 - slant / 2 - (k === 0 ? 60 : 0), 300);
    g.closePath();
    g.clip();
    g.drawImage(makeThumb(k), 0, 0);
    g.restore();
  }
  g.strokeStyle = 'rgba(239,229,211,0.85)';
  g.lineWidth = 2;
  for (let k = 1; k < n; k++) {
    const x = (k * 480) / n;
    g.beginPath();
    g.moveTo(x + slant / 2, 0);
    g.lineTo(x - slant / 2, 300);
    g.stroke();
  }
  thumbs.set(ENDLESS, c);
  return c;
}

function openMap() {
  const diff = store.settings.diff;
  const prog = store.progress[diff];
  $('map-sub').textContent = `${runnerLabel()} · ${DIFFICULTY[diff].label}`;
  const route = $('route');
  route.innerHTML = '';
  const canvases = [];
  STAGES.forEach((st, i) => {
    const locked = i + 1 > prog.unlocked;
    const ch = CHAPTERS.find((c) => c.from === i);
    if (ch) {
      const n = CHAPTERS.indexOf(ch);
      const open = i < prog.unlocked;
      const head = document.createElement('li');
      head.className = 'chapter';
      head.innerHTML = `<span class="ch-no">Chapter ${NUM_WORDS[n + 1]}</span><span class="ch-name">${ch.name}</span><span class="ch-sub">${open ? ch.subtitle : `Opens after ${STAGES[ch.from - 1].name}`}</span>`;
      route.appendChild(head);
    }
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'card';
    b.disabled = locked;
    b.style.setProperty('--tilt', `${[-1.6, 1.1, -0.7, 1.5, -1.2, 0.8][i % 6]}deg`);
    const stars = prog.stars[i] || 0;
    b.innerHTML = `<canvas width="480" height="300"></canvas><span class="no">${String(i + 1).padStart(2, '0')}</span>${locked ? '<span class="lock">Locked</span>' : ''}<span class="name">${st.name}</span><span class="meta"><span class="time">${st.time}</span><span class="stars">${[0, 1, 2].map((k) => STAR(k < stars)).join('')}</span></span>`;
    b.setAttribute('aria-label', `Stage ${i + 1}, ${st.name}${locked ? ', locked' : `, ${stars} of 3 stars`}`);
    b.addEventListener('click', () => {
      audio.unlock();
      audio.click();
      startStage(i);
    });
    li.appendChild(b);
    route.appendChild(li);
    const cv = b.querySelector('canvas');
    cv.style.background = thumbPlaceholder(st);
    canvases.push(cv);
  });
  {
    const open = endlessOpen(store, diff);
    const best = prog.endlessBest || 0;
    const li = document.createElement('li');
    li.className = 'endless';
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'card';
    b.disabled = !open;
    b.style.setProperty('--tilt', '-0.9deg');
    b.innerHTML = `<canvas width="480" height="300"></canvas><span class="no">∞</span>${open ? '' : '<span class="lock">Finish stage 6 to open</span>'}<span class="name">The Long Way Round</span><span class="meta"><span class="time">Endless · all ${NUM_WORDS[STAGES.length]}, again and again</span><span class="best">${best ? `best ${fmtNum(best)} m` : open ? 'no run yet' : ''}</span></span>`;
    b.setAttribute('aria-label', `Endless mode, the long way round${open ? (best ? `, best ${best} metres` : '') : ', locked until stage 6 is finished'}`);
    b.addEventListener('click', () => {
      audio.unlock();
      audio.click();
      startStage(ENDLESS);
    });
    li.appendChild(b);
    route.appendChild(li);
    const cv = b.querySelector('canvas');
    cv.style.background = endlessPlaceholder();
    canvases.push(cv);
  }
  showScreen('map');
  // Paint the postcards one at a time so the menu stays responsive. Cards on (or near) the screen
  // go first, so a player who jumps to the bottom of the map is not left looking at empty cards
  // while the ones above are painted; the rest fill in behind, top to bottom.
  const painted = new Set();
  const urgent = new Set();
  const io =
    typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(
          (entries) => {
            for (const e of entries) if (e.isIntersecting) urgent.add(canvases.indexOf(e.target));
          },
          { rootMargin: '400px 0px' },
        )
      : null;
  if (io) canvases.forEach((c) => io.observe(c));
  let k = 0;
  const pick = () => {
    for (const u of urgent) {
      urgent.delete(u);
      // The Endless postcard is a collage of every stage's, so it always comes last, once they are cached.
      if (u !== ENDLESS && !painted.has(u)) return u;
    }
    while (k < canvases.length && painted.has(k)) k++;
    return k < canvases.length ? k : -1;
  };
  const next = () => {
    const j = app.screen === 'map' ? pick() : -1;
    if (j < 0) {
      if (io) io.disconnect();
      return;
    }
    painted.add(j);
    canvases[j].getContext('2d').drawImage(makeThumb(j), 0, 0);
    setTimeout(next, 16);
  };
  setTimeout(next, 30);
  const firstOpen = route.querySelector('.card:not(:disabled)');
  if (firstOpen && !isTouch) firstOpen.focus({ preventScroll: true });
}

// ---------------------------------------------------------------- attract mode

/** Attract mode shows the player's own runner (or pair) first, then random cast members,
 *  one or two at a time to match the "Who runs" choice. */
function randomPair() {
  const pick = () => ROSTER_ORDER[Math.floor(Math.random() * ROSTER_ORDER.length)];
  const a = pick();
  let b = pick();
  while (b === a) b = pick();
  return [a, b];
}

function randomTeam() {
  return store.settings.runner === 'duo' ? randomPair() : [randomPair()[0]];
}

function startAttract(i, team = null) {
  app.attract = true;
  app.attractIdx = i % STAGES.length;
  app.attractT = 0;
  const w = new World({ stageIndex: app.attractIdx, diffId: 'adult', team: team || randomTeam(), autopilot: true, invincible: true });
  app.world = w;
  renderer.setWorld(w);
  input.enabled = false;
  if (audio.ready) audio.startStage(w.stage);
}

// ---------------------------------------------------------------- play

function startStage(i) {
  fadeThrough(() => {
    app.attract = false;
    app.paused = false;
    app.acc = 0;
    app.current = i;
    app.hud = { coins: -1, hearts: -2, metres: -1 };
    const team = runningTeam();
    const mode = team.length > 1 ? 'duo' : 'solo';
    const endless = i === ENDLESS;
    const w = new World({ stageIndex: endless ? 0 : i, diffId: store.settings.diff, team, endless });
    w.on(onWorldEvent);
    app.world = w;
    renderer.setWorld(w);
    const best = store.progress[store.settings.diff].endlessBest || 0;
    renderer.bestX = endless && best > 0 ? best * UNITS_PER_METRE : null;
    renderer.bestLabel = best > 0 ? `${fmtNum(best)} m` : '';
    input.setMode(mode === 'duo');
    input.enabled = true;
    showScreen('play');
    hudInit(w);
    if (endless) showCaption(null, 0, 'Endless · the long way round', `No finish line this time. ${NUM_WORDS[STAGES.length][0].toUpperCase() + NUM_WORDS[STAGES.length].slice(1)} places, round and round. How far can you get?`);
    else showCaption(w.stage, i);
    showTouchHints(mode);
    audio.unlock();
    audio.startStage(w.stage);
  });
}

function hudStageLabel(w) {
  return w.endless ? `Leg ${w.leg + 1} · ${w.stage.name}` : `${w.stageIndex + 1} · ${w.stage.name}`;
}

function hudInit(w) {
  $('hud-stage').textContent = hudStageLabel(w);
  $('hud-dist').style.display = w.endless ? 'block' : 'none';
  $('hud').classList.toggle('endless', w.endless);
  const kinds = w.runners.map((r) => r.kind);
  $('dot-0').style.background = lookOf(kinds[0]).accent;
  $('dot-1').style.display = kinds.length > 1 ? 'block' : 'none';
  if (kinds[1]) $('dot-1').style.background = lookOf(kinds[1]).accent;
  $('hud-hearts').style.display = w.maxHearts === Infinity ? 'none' : 'flex';
}

function hudUpdate(w) {
  const p = w.progress;
  $('track-fill').style.width = `${(p * 100).toFixed(2)}%`;
  w.runners.forEach((r, i) => {
    // endless: the track shows the way through the current landscape
    const q = w.endless ? p : Math.max(0, Math.min(1, (w.d + r.offset) / w.L.length));
    $(`dot-${i}`).style.left = `${(q * 100).toFixed(2)}%`;
  });
  if (w.endless && w.metres !== app.hud.metres) {
    app.hud.metres = w.metres;
    $('hud-dist').textContent = `${fmtNum(w.metres)} m`;
  }
  if (w.coins !== app.hud.coins) {
    const el = $('hud-coins');
    el.textContent = w.coins;
    if (app.hud.coins >= 0 && w.coins > app.hud.coins) {
      const c = el.parentElement;
      c.classList.remove('bump');
      void c.offsetWidth;
      c.classList.add('bump');
    }
    app.hud.coins = w.coins;
  }
  if (w.hearts !== app.hud.hearts && w.maxHearts !== Infinity) {
    const h = $('hud-hearts');
    h.innerHTML = Array.from({ length: w.maxHearts }, (_, k) => HEART(k < w.hearts)).join('');
    if (app.hud.hearts > w.hearts) {
      h.classList.remove('hit');
      void h.offsetWidth;
      h.classList.add('hit');
    }
    app.hud.hearts = w.hearts;
  }
}

function showCaption(stage, i, label, text) {
  const c = $('caption');
  c.innerHTML = `<span class="stage-no">${label || `Stage ${i + 1} · ${stage.time}`}</span>${text || stage.caption}`;
  c.classList.add('on');
  clearTimeout(app.captionTimer);
  app.captionTimer = setTimeout(() => c.classList.remove('on'), 4200);
}

function showTouchHints(mode) {
  const el = $('touch-hints');
  if (!isTouch) {
    el.innerHTML = '';
    return;
  }
  const [n1, n2] = store.settings.team.map((id) => esc(nameOf(id)));
  el.innerHTML =
    mode === 'duo'
      ? `<div class="zone z-tl">${n1} · jump</div><div class="zone z-bl">${n1} · slide</div><div class="zone z-tr">${n2} · jump</div><div class="zone z-br">${n2} · slide</div>`
      : `<div class="zone z-hold">Hold · slide</div><div class="zone z-tap">Tap · jump</div>`;
  el.classList.add('on');
  setTimeout(() => el.classList.remove('on'), 4500);
}

function onWorldEvent(type, data) {
  const w = app.world;
  switch (type) {
    case 'jump':
      audio.jump();
      break;
    case 'djump':
      audio.djump();
      break;
    case 'land':
      audio.land(data.v);
      break;
    case 'slide':
      audio.slide(w.stage.surface);
      break;
    case 'coin':
      audio.coin(data.combo);
      break;
    case 'hit':
      audio.hit();
      break;
    case 'heart':
      audio.heart();
      break;
    case 'rescue':
      audio.rescue();
      break;
    case 'finish':
      audio.finish();
      input.enabled = false;
      break;
    case 'done':
      setTimeout(() => {
        if (app.world === w) showResults();
      }, endsChapter(w.stageIndex) ? 1600 : 900);
      break;
    case 'failed':
      audio.fail();
      input.enabled = false;
      break;
    case 'over':
      if (w.endless) showEndlessResults();
      else showFail();
      break;
    case 'leg':
      $('hud-stage').textContent = hudStageLabel(w);
      showCaption(null, 0, `Leg ${data.leg + 1} · ${data.stage.time}`, data.stage.name);
      audio.startStage(data.stage);
      break;
    default:
  }
}

function setPause(on) {
  if (app.screen !== 'play' || app.attract) return;
  const w = app.world;
  if (!w || w.status !== 'run') return;
  app.paused = on;
  $('screen-pause').classList.toggle('active', on);
  input.releaseAll();
  if (on) {
    $('pause-sub').textContent = w.endless ? `${fmtNum(w.metres)} m along the long way round` : `${w.stage.name} · ${Math.round(w.progress * 100)}% of the way`;
    $('pause-controls').innerHTML = keysHint();
    syncSoundLabels();
    if (!isTouch) $('btn-resume').focus({ preventScroll: true });
  }
}

function showResults() {
  const w = app.world;
  const s = w.summary();
  const i = w.stageIndex;
  const diff = store.settings.diff;
  recordResult(store, diff, i, s.stars, s.coins);
  if (endsChapter(i)) {
    showEnding(s, chapterOf(i));
    return;
  }
  const next = STAGES[i + 1];
  $('res-stars').innerHTML = [0, 1, 2].map((k) => STAR(k < s.stars)).join('');
  [...$('res-stars').children].forEach((el, k) => (el.style.animationDelay = `${0.15 + k * 0.18}s`));
  $('res-title').textContent = ['Made it.', 'Well run.', 'Flawless.'][s.stars - 1] || 'Made it.';
  $('res-sub').textContent = `Next up: ${next.name}, ${next.time.toLowerCase()}.`;
  const third = w.maxHearts === Infinity ? 'stumbles' : 'hearts left';
  const thirdVal = w.maxHearts === Infinity ? s.hits : `${s.hearts}/${w.maxHearts}`;
  $('res-stats').innerHTML = `<div><dt>Coins</dt><dd>${s.coins}<small class="unit">/${s.coinsTotal}</small></dd></div><div><dt>Time</dt><dd>${fmtTime(s.time)}</dd></div><div><dt>${third}</dt><dd>${thirdVal}</dd></div>`;
  const [a, b] = w.diff.starCoins;
  $('res-note').textContent =
    s.stars < 3
      ? `Stars: ${Math.round(a * 100)}% of the coins for two, ${Math.round(b * 100)}%${w.diff.id === 'kids' ? '' : ' without losing a heart'} for three.`
      : '';
  const btns = $('res-buttons');
  btns.innerHTML = '<button type="button" class="btn primary" data-act="next">Next stage</button><button type="button" class="btn" data-act="again">Run it again</button><button type="button" class="btn" data-act="map">Stage map</button>';
  btns.onclick = (e) => {
    const act = e.target.closest('button')?.dataset.act;
    if (!act) return;
    audio.click();
    if (act === 'next') startStage(i + 1);
    else if (act === 'again') startStage(i);
    else backToMap();
  };
  $('screen-results').classList.add('active');
  if (!isTouch) btns.querySelector('button').focus({ preventScroll: true });
}

function showFail() {
  const w = app.world;
  const s = w.summary();
  $('res-stars').innerHTML = '';
  $('res-title').textContent = 'Out of breath.';
  $('res-sub').textContent = 'Everybody falls. Get up and go again.';
  $('res-stats').innerHTML = `<div><dt>Made it</dt><dd>${Math.round(w.progress * 100)}%</dd></div><div><dt>Coins</dt><dd>${s.coins}</dd></div><div><dt>Time</dt><dd>${fmtTime(s.time)}</dd></div>`;
  $('res-note').textContent = 'Tip: watch the coin trails. They follow the exact arc of a full jump.';
  const btns = $('res-buttons');
  btns.innerHTML = '<button type="button" class="btn primary" data-act="again">Try again</button><button type="button" class="btn" data-act="map">Stage map</button>';
  btns.onclick = (e) => {
    const act = e.target.closest('button')?.dataset.act;
    if (!act) return;
    audio.click();
    if (act === 'again') startStage(w.stageIndex);
    else backToMap();
  };
  $('screen-results').classList.add('active');
  if (!isTouch) btns.querySelector('button').focus({ preventScroll: true });
}

function showEndlessResults() {
  const w = app.world;
  const s = w.summary();
  const diff = store.settings.diff;
  const before = store.progress[diff].endlessBest || 0;
  const isBest = recordEndless(store, diff, s.metres, s.coins);
  $('res-stars').innerHTML = '';
  $('res-title').textContent = isBest ? 'New best.' : 'The road goes on.';
  $('res-sub').textContent = `${fmtNum(s.metres)} m, as far as ${w.stage.name}.`;
  $('res-stats').innerHTML = `<div><dt>Distance</dt><dd>${fmtNum(s.metres)}<small class="unit"> m</small></dd></div><div><dt>Coins</dt><dd>${s.coins}</dd></div><div><dt>Best</dt><dd>${fmtNum(Math.max(before, s.metres))}<small class="unit"> m</small></dd></div>`;
  $('res-note').textContent = isBest
    ? before
      ? `${fmtNum(s.metres - before)} m further than ever. A flag on the road marks it now.`
      : 'A flag on the road will mark this spot next time.'
    : `${fmtNum(before - s.metres)} m short of your best. Heart pickups sit on the tall obstacles, one per landscape.`;
  const btns = $('res-buttons');
  btns.innerHTML = '<button type="button" class="btn primary" data-act="again">Run again</button><button type="button" class="btn" data-act="map">Stage map</button>';
  btns.onclick = (e) => {
    const act = e.target.closest('button')?.dataset.act;
    if (!act) return;
    audio.click();
    if (act === 'again') startStage(ENDLESS);
    else backToMap();
  };
  $('screen-results').classList.add('active');
  if (!isTouch) btns.querySelector('button').focus({ preventScroll: true });
}

const ENDINGS = [
  {
    title: 'Home.',
    text: (who) => `${who('kick', 'kicks')} the snow off at the cabin door. The kettle is already on. Six places, one long day, and the light in the window was worth every step.`,
    note: 'A postcard is waiting on the mat: chapter two is open. And the long way round is endless now.',
  },
  {
    title: 'Worth the trip.',
    text: (who) => `${who('find', 'finds')} the spot by the river that somebody kept, just as the first fireworks go up. Sand, rain, ruins, canals, that enormous sun and now the lanterns: six postcards, and every one of them worth the run.`,
    note: 'Another postcard, this one with a star drawn on it: chapter three is open.',
  },
  {
    title: 'The long way down.',
    text: (who) => `${who('run', 'runs')} the last of the path down to the lake, where the water is so clear and so blue it does not look real, and somebody is already in it. Blossom, lavender, fire, cloud, maple, a night of falling stars, the cows, the cliff and now this. That was the long way, and it was worth all of it.`,
    note: 'A last postcard, smelling of salt and woodsmoke: chapter four is open.',
  },
  {
    title: 'Everyone, together.',
    text: (who) => `${who('run', 'runs')} the last stretch of sand to the fire, where everybody is already waiting with a blanket and a spare marshmallow. The lighthouse goes round. Salt, sea, mangroves, caves, the village and now this. Twenty-seven places, and every one of them led here.`,
    note: 'One more postcard, in a hand you know: come home. Chapter five is open.',
  },
  {
    title: 'Home again.',
    text: (who) => `${who('come', 'comes')} up the same path as the very first morning. The porch lights are on, the table is laid outside, and the door is open. Steam, bamboo, painted hills, tulips, the glacier, and home. Thirty-three places, and the best one was here all along.`,
    note: 'Then a poster, pinned to the gate: the harvest fair, three valleys over. Chapter six is open.',
  },
  {
    title: 'All the lights of the fair.',
    text: (who) => `${who('run', 'runs')} in under the arch just as the big wheel lights up all at once. There are toffee apples, a band organ playing, and fireworks over the field. Pumpkins, the mill, the moor, the viaduct, the vines, and now the fair. Thirty-nine places, and the year still turning.`,
    note: 'In the morning there is snow on the window sill, and it is still falling. Chapter seven is open.',
  },
  {
    title: 'The longest night.',
    text: (who) => `${who('make', 'makes')} it into the square just as the countdown reaches one, and every light on the great tree comes on at once. Somebody hands over a cup of something hot. Birches, the lake, the reindeer, the ski hill, the sculptures, and the whole town together. Forty-five places, and the days start getting longer from here.`,
    note: 'Spring at last, and a kite arrives in the post with a map drawn on it. Chapter eight is open.',
  },
  {
    title: 'A sky full of kites.',
    text: (who) => `${who('reach', 'reaches')} the top of the hill just as the great dragon kite lifts off, and somebody puts the string in their hands. Balloons, the river, the steppe, the pass, the stepwells, and now this. Fifty-one places, and the whole sky to fly in.`,
    note: 'When the kite comes down, there is a little brass lamp tied to the string, and a note: follow the caravan. Chapter nine is open.',
  },
  {
    title: 'More stars than sky.',
    text: (who) => `${who('follow', 'follows')} the last lamp out of the market to a camp at the edge of the sand, where the caravan has a fire going, tea in the pot, and a place saved by the fire. The riverbed, the oasis, the kasbah, the arches, the white rocks, and the market. Fifty-seven places, and the whole night sky overhead.`,
    note: 'In the morning a green parrot lands on the tent pole with a leaf in its beak, and flies off south. Chapter ten is open.',
  },
  {
    title: 'The Great Tree.',
    text: (who) => `${who('climb', 'climbs')} the last of the root stairs into the Great Tree, where a whole village of lanterns is waiting, and the parrot from the desert is sitting on the rail. The walkways, the falls, the riverboat, the flooded forest, the fireflies, and now this. Sixty-three places, and a hammock strung up for the night.`,
    note: 'In the morning the hammock swings, and a postcard falls out of the branches: a white village above a blue sea. Chapter eleven is open.',
  },
  {
    title: 'Fireworks over the bay.',
    text: (who) => `${who('reach', 'reaches')} the end of the quay just as the first rocket goes up, and the whole town turns to watch the sky over the bay. The olive grove, the lemon terraces, the white village, the port, the sea caves, and now this. Sixty-nine places, and a seat saved at the long table.`,
    note: 'When the plates are cleared there is something tucked under one: a ticket for the night train, one berth, no return. Chapter twelve is open.',
  },
  {
    title: 'The kettle at the last stop.',
    text: (who) => `${who('step', 'steps')} down from the last carriage as the engine sighs to a stop, and the station master already has the kettle on. The prairie halt, the grand station, the trestle, the tunnels, the sleeping city, and now this. Seventy-five places, and a cup of tea waiting on the bench.`,
    note: 'In the morning a bus stops outside the station, its sign lit up: CITY CENTRE. Chapter thirteen is open.',
  },
  {
    title: 'All the lights of the city.',
    text: (who) => `${who('come', 'comes')} out on to the deck at the very top of the tallest tower, and the whole city is lit up below, all the way to the dark. The flower market, the park, the subway, the building site, the rooftops, and now this. Eighty-one places, and a table laid on top of the world.`,
    note: 'Down in the harbour, someone points out a ship with a red hull, loading up for the bottom of the world. There are two spare bunks. Chapter fourteen is open.',
  },
  {
    title: 'The sun that never sets.',
    text: (who) => `${who('come', 'comes')} over the last ridge at midnight with the sun still up, and base camp is there below, every flag flying and the cocoa on. The pack ice, the penguins, the station, the ice caves, the whales, and now this. Eighty-seven places, and the whole team out in the snow to cheer.`,
    note: 'On the way home the red ship puts in under a green hill with a castle on top, and a herald is pinning up a notice on the quay: a fair at the castle, all welcome. Chapter fifteen is open.',
  },
  {
    title: 'The banquet on the battlements.',
    text: (who) => `${who('climb', 'climbs')} the last turn of the spiral stair and out on to the top of the tallest tower, where the table is laid, the lanterns are lit, and the whole castle stands up and cheers. The gate, the fair, the wood, the moat, the hall, and now this. Ninety-three places, and the first firework going up over the valley.`,
    note: 'At the feast a royal messenger, very dusty, hands over a postcard from the other side of the world: red earth, a windmill, and the biggest sky you ever saw. Chapter sixteen is open.',
  },
  {
    title: 'More stars than anyone knew.',
    text: (who) => `${who('come', 'comes')} down the last stretch of track in the dark and there is the camp: the fire going, the billy on, and the whole sky lit up from edge to edge. The road, the billabong, the mounds, the station, the storm, and now this. Ninety-nine places, and a shooting star to wish on.`,
    note: 'In the morning a little seaplane lands on the claypan to drop off the mail, and the pilot says there is room for everyone if nobody minds sitting on the parcels. Chapter seventeen is open.',
  },
  {
    title: 'The last light on the last island.',
    text: (who) => `${who('come', 'comes')} up the headland path in the dark just as the keeper lights the lamp for the very last time, and every boat in the bay sounds its horn. The atoll, the race, the volcano, the turtles, the market, and now this. One hundred and five places, and the beam going round over all of them.`,
    note: 'On the boat home somebody has pinned a flyer up by the gangway: the biggest fun fair of the year, down by the pier, this weekend only. Chapter eighteen is open.',
  },
  {
    title: 'Fireworks over the pier.',
    text: (who) => `${who('run', 'runs')} the last length of the pier as the band strikes up and the first rocket goes whistling up over the big wheel, and everyone from every place is there. The gates, the gallopers, the big top, the coaster, the mirrors, and now this. One hundred and eleven places, and the sky full of light.`,
    note: 'In your pocket there is still a raffle ticket from the fair, and when they read out the winning number it is yours: a bicycle with a basket on the front. Chapter nineteen is open.',
  },
  {
    title: 'The front row at the drive-in.',
    text: (who) => `${who('roll', 'rolls')} into the front row just as the film starts, the engine ticks quiet, and the dog climbs out of the sidecar onto a blanket like he owns it. The lane, the race, the sunflowers, the forest, the coast road, and now this. One hundred and seventeen places, and a big white screen under the stars.`,
    note: 'The film was about the sea, and in the morning there is a little yellow submarine waiting in the harbour with your name painted on the side. Chapter twenty is open.',
  },
  {
    title: 'Every window lit on the sea floor.',
    text: (who) => `${who('glide', 'glides')} the little submarine up into the moon pool of the deep station, where every round window is lit and everyone is waiting on the edge to wave. The harbour, the kelp, the reef, the wreck, the whales, and now this. One hundred and twenty-three places, and the lantern fish going round and round.`,
    note: 'On the wall of the station there is a poster of the moon, and in the morning a little rocket is waiting on a launch pad with your name on the side. Chapter twenty-one is open.',
  },
  {
    title: 'Earthrise over the moon base.',
    text: (who) => `${who('bring', 'brings')} the little rocket down on the landing pad, the door of the big dome slides open, and everyone in their space suits comes out to wave. The pad, the clouds, the station, the rocks, the dusty plain, and now this. One hundred and twenty-nine places, and the whole blue Earth rising over the rim.`,
    note: 'On the way home the rocket comes down in the wrong valley, a hidden one full of ferns, and something with a very long neck pokes its head out to say hello. Chapter twenty-two is open.',
  },
  {
    title: 'Sunset with the herd.',
    text: (who) => `${who('ride', 'rides')} the little long-neck up the last hill as the volcano glows orange, and the whole herd is there round a campfire, with a brand new baby just out of its egg. The ferns, the herd, the tar, the river, the nest, and now this. One hundred and thirty-five places, and the sky going pink over all of them.`,
    note: 'In the morning the little long-neck walks you to the edge of the valley and points over the hill, where the trees look like lollipops and the air smells of peppermint. Chapter twenty-three is open.',
  },
  {
    title: 'A candle on every tower.',
    text: (who) => `${who('run', 'runs')} up the last iced hill to the cake castle just as they light the final candle, and there is a table as long as a street and the biggest slice saved for you. The lollipops, the chocolate, the gingerbread, the floss, the jelly, and now this. One hundred and forty-one places, and sprinkles coming down like snow.`,
    note: 'You take one bite of the very last cake, everything goes whoosh, and when you look round you are the size of a toy on a bookshelf in a big sunny bedroom. Chapter twenty-four is open.',
  },
  {
    title: 'The toys stay up late.',
    text: (who) => `${who('come', 'comes')} out from under the bed into the glow of the night-light, where the drum is going and the teddy bear has saved a seat at the table. The shelf, the train, the blocks, the dollhouse, the dark under the bed, and now this. One hundred and forty-seven places, and the stickers on the ceiling shining like stars.`,
    note: 'In the morning you wake up full size again, and out of the window there is a hill with a crooked old house on top and pumpkins all the way down. Chapter twenty-five is open.',
  },
  {
    title: 'Lanterns on the hill.',
    text: (who) => `${who('reach', 'reaches')} the top of the hill at midnight, where every pumpkin is lit, the soup is hot and a ghost in a bedsheet is waving everyone in to dance. The patch, the lane, the old house, the attic, the lost socks, and now this. One hundred and fifty-three places, and not one of them was really scary.`,
    note: `That is every stage. The long way round still goes on and on, through all ${NUM_WORDS[STAGES.length]} places.`,
  },
];

function showEnding(s, chapter = 0) {
  const diff = store.settings.diff;
  const total = store.progress[diff].stars.reduce((a, b) => a + b, 0);
  const t = runningTeam();
  const e = ENDINGS[chapter] || ENDINGS[0];
  const subject = (plural, single) => (t.length > 1 ? `${nameOf(t[0])} and ${nameOf(t[1])} ${plural}` : `${nameOf(t[0])} ${single}`);
  const last = CHAPTERS[chapter] ? CHAPTERS[chapter].to : 0;
  $('end-eyebrow').textContent = `Stage ${NUM_WORDS[last + 1]} · ${STAGES[last].name}`;
  $('end-title').textContent = e.title;
  $('end-text').textContent = e.text(subject);
  $('end-note').textContent = e.note;
  $('end-stats').innerHTML = `<div><dt>Stars</dt><dd>${total}/${STAGES.length * 3}</dd></div><div><dt>Coins this run</dt><dd>${s.coins}</dd></div><div><dt>Played on</dt><dd class="dd-word">${DIFFICULTY[diff].label}</dd></div>`;
  const next = CHAPTERS[chapter + 1];
  const nextBtn = $('btn-end-next');
  nextBtn.hidden = !next;
  if (next) nextBtn.innerHTML = `Chapter ${NUM_WORDS[chapter + 2]}: ${next.name} <span aria-hidden="true">→</span>`;
  $('btn-end-endless').className = next ? 'btn-light' : 'cta';
  $('btn-end-endless').innerHTML = next ? 'Keep running, endless' : 'Keep running <span aria-hidden="true">→</span>';
  input.enabled = false;
  showScreen('ending');
  if (!isTouch) (next ? nextBtn : $('btn-end-endless')).focus({ preventScroll: true });
}

function backToMap() {
  fadeThrough(() => {
    input.enabled = false;
    startAttract(app.world && !app.world.endless ? app.world.stageIndex : 0, runningTeam());
    openMap();
  });
}

// ---------------------------------------------------------------- cast

const cast = { slot: 0, cards: [], before: '' };

function openCast() {
  cast.before = store.settings.team.join();
  cast.slot = store.settings.runner === 'b' ? 1 : 0;
  if (!cast.cards.length) buildCastGrid();
  syncCast();
  showScreen('cast');
  if (!isTouch) cast.cards.find((c) => c.id === store.settings.team[cast.slot])?.b.focus({ preventScroll: true });
}

function buildCastGrid() {
  const grid = $('cast-grid');
  grid.innerHTML = '';
  cast.cards = ROSTER_ORDER.map((id, i) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cast-card';
    b.style.setProperty('--tilt', `${[-1.2, 0.9, -0.5, 1.2, -0.9, 0.6][i % 6]}deg`);
    b.innerHTML = `<canvas width="240" height="240"></canvas><span class="badge" hidden></span><span class="name"></span><span class="tag">${esc(lookOf(id).tag)}</span>`;
    b.addEventListener('click', () => pickCast(id));
    li.appendChild(b);
    grid.appendChild(li);
    return { id, b, c: b.querySelector('canvas'), a: createAnim(id), r: createRunner(id) };
  });
}

function pickCast(id) {
  const t = store.settings.team;
  const other = 1 - cast.slot;
  if (t[other] === id) t[other] = t[cast.slot];
  t[cast.slot] = id;
  store.settings.teamChosen = true;
  save(store);
  audio.unlock();
  audio.click();
  thumbs.clear();
  syncCast();
}

function syncCast(keepInput = false) {
  const t = store.settings.team;
  for (const s of document.querySelectorAll('.slot')) s.setAttribute('aria-selected', String(+s.dataset.slot === cast.slot));
  for (const card of cast.cards) {
    const k = t.indexOf(card.id);
    const badge = card.b.querySelector('.badge');
    badge.hidden = k < 0;
    badge.textContent = String(k + 1);
    card.b.setAttribute('aria-pressed', String(k === cast.slot));
    card.b.querySelector('.name').textContent = nameOf(card.id);
    card.b.setAttribute('aria-label', `${nameOf(card.id)}, ${lookOf(card.id).tag}${k >= 0 ? `, runner ${k + 1}` : ''}`);
  }
  const input = $('cast-name');
  if (!keepInput) input.value = nameOf(t[cast.slot]);
  input.placeholder = lookOf(t[cast.slot]).name;
  syncWho();
  $('keys-hint').innerHTML = keysHint();
}

function closeCast() {
  audio.click();
  const changed = store.settings.team.join() !== cast.before;
  if (changed) {
    fadeThrough(() => {
      startAttract(app.attractIdx, runningTeam());
      showScreen('title');
    });
  } else showScreen('title');
}

function drawCastCards(dt) {
  const t = store.settings.team;
  for (const card of cast.cards) {
    const g = card.c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, card.c.width, card.c.height);
    const inTeam = t.includes(card.id);
    const s = 2.15;
    g.setTransform(s, 0, 0, s, 120 * (1 - s), 214 * (1 - s));
    updateAnim(card.a, card.r, 120, 214, inTeam ? 330 : 0, dt);
    drawFigure(g, card.a, { ink: '#1b1816', far: '#5a5048' });
  }
}

// ---------------------------------------------------------------- wiring

bindChoice('pick-runner', 'runner');
bindChoice('pick-diff', 'diff');
syncSoundLabels();

$('btn-start').addEventListener('click', () => {
  audio.unlock();
  audio.click();
  openMap();
});
$('btn-cast').addEventListener('click', () => {
  audio.unlock();
  audio.click();
  openCast();
});
$('btn-cast-back').addEventListener('click', closeCast);
$('btn-cast-done').addEventListener('click', closeCast);
for (const s of document.querySelectorAll('.slot')) {
  s.addEventListener('click', () => {
    cast.slot = +s.dataset.slot;
    audio.click();
    syncCast();
  });
}
$('cast-name').addEventListener('input', (e) => {
  const id = store.settings.team[cast.slot];
  const v = e.target.value.trim().slice(0, 16);
  if (v && v !== lookOf(id).name) store.settings.names[id] = v;
  else delete store.settings.names[id];
  save(store);
  syncCast(true);
});
$('btn-map-back').addEventListener('click', () => {
  audio.click();
  showScreen('title');
});
$('btn-pause').addEventListener('click', () => setPause(true));
$('btn-resume').addEventListener('click', () => setPause(false));
$('btn-restart').addEventListener('click', () => {
  $('screen-pause').classList.remove('active');
  startStage(app.current);
});
$('btn-pause-map').addEventListener('click', () => {
  $('screen-pause').classList.remove('active');
  app.paused = false;
  backToMap();
});
$('btn-sound').addEventListener('click', toggleMute);
$('btn-sound-title').addEventListener('click', () => {
  audio.unlock();
  toggleMute();
});
$('btn-end-map').addEventListener('click', backToMap);
$('btn-end-next').addEventListener('click', () => {
  audio.click();
  const ch = CHAPTERS[chapterOf(app.world ? app.world.stageIndex : 0) + 1];
  startStage(ch ? ch.from : 0);
});
$('btn-end-endless').addEventListener('click', () => {
  audio.click();
  startStage(ENDLESS);
});

input.on('pause', () => {
  if (app.screen === 'play') setPause(!app.paused);
  else if (app.screen === 'cast') closeCast();
});
input.on('mute', toggleMute);
input.on('confirm', () => {
  if (app.screen === 'title') {
    audio.unlock();
    openMap();
  }
});

const unlock = () => {
  const was = audio.ready;
  audio.unlock();
  if (!was && app.attract && app.world) setTimeout(() => audio.ready && app.attract && audio.startStage(app.world.stage), 60);
};
window.addEventListener('pointerdown', unlock);
window.addEventListener('keydown', unlock);
window.addEventListener('resize', () => renderer.resize());
document.addEventListener('visibilitychange', () => {
  if (document.hidden && app.screen === 'play') setPause(true);
});

renderer.onFootstep = (surface) => {
  if (!app.attract) audio.step(surface);
};
renderer.onThunder = (delay) => audio.thunder(delay);

// ---------------------------------------------------------------- loop

function tick(now) {
  const dt = Math.min(0.05, (now - app.last) / 1000);
  app.last = now;
  input.pollPads();
  const w = app.world;
  if (w) {
    if (!app.paused) {
      app.acc += dt;
      let steps = 0;
      while (app.acc >= DT && steps < 10) {
        w.update(DT, app.attract ? null : [input.sample(0), input.sample(1)]);
        app.acc -= DT;
        steps++;
      }
      if (steps === 10) app.acc = 0;
      renderer.frame(dt, { attract: app.attract });
      if (!app.attract && app.screen === 'play') hudUpdate(w);
    } else {
      renderer.frame(0, { attract: false });
    }
    if (app.attract) {
      app.attractT += dt;
      if ((app.attractT > 32 || w.status === 'done') && !app.switching) {
        app.switching = true;
        fadeThrough(() => {
          app.switching = false;
          if (app.attract) startAttract(app.attractIdx + 1);
        });
      }
    }
  }
  if (app.screen === 'title') drawIcons(dt);
  if (app.screen === 'cast') drawCastCards(dt);
  requestAnimationFrame(tick);
}

startAttract(0, runningTeam());
syncWho();
showScreen('title');
requestAnimationFrame(tick);

// expose a tiny hook for automated screenshots / debugging
window.__game = { app, renderer, startStage, openMap, store };
