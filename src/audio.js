// All sound is synthesized with Web Audio — no audio files.
// Footsteps per surface, ambient beds per stage (wind, birdsong, rain, surf, city hum) and a
// gentle score of Karplus-Strong plucked strings run through a generated room reverb.

const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  minor: [0, 2, 3, 5, 7, 8, 10],
  minorPent: [0, 2, 3, 5, 7, 8, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  hijaz: [0, 1, 4, 5, 7, 8, 10],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
};

const STEP = {
  grass: { f: 1700, q: 0.9, d: 0.07, g: 0.11 },
  leaf: { f: 2400, q: 0.7, d: 0.09, g: 0.12 },
  sand: { f: 3200, q: 0.6, d: 0.08, g: 0.1 },
  roof: { f: 900, q: 1.2, d: 0.06, g: 0.14, thump: 110 },
  wood: { f: 700, q: 1.4, d: 0.07, g: 0.16, thump: 130 },
  snow: { f: 2600, q: 0.5, d: 0.13, g: 0.12 },
  mud: { f: 520, q: 0.8, d: 0.11, g: 0.15, thump: 80 },
  stone: { f: 1300, q: 1.6, d: 0.05, g: 0.13, thump: 150 },
  gravel: { f: 2100, q: 0.8, d: 0.09, g: 0.13 },
};

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ks = new Map();
    this.timers = [];
    this.amb = [];
    this.music = null;
  }

  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      this.ctx = ctx;
      this.master = ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.9;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.ratio.value = 3;
      this.master.connect(comp).connect(ctx.destination);
      this.sfx = ctx.createGain();
      this.sfx.gain.value = 0.9;
      this.sfx.connect(this.master);
      this.ambBus = ctx.createGain();
      this.ambBus.gain.value = 0.55;
      this.ambBus.connect(this.master);
      this.musicBus = ctx.createGain();
      this.musicBus.gain.value = 0.32;
      const tone = ctx.createBiquadFilter();
      tone.type = 'lowpass';
      tone.frequency.value = 4200;
      this.musicBus.connect(tone).connect(this.master);
      this.reverb = ctx.createConvolver();
      this.reverb.buffer = this.impulse(2.4);
      const wet = ctx.createGain();
      wet.gain.value = 0.32;
      this.reverb.connect(wet).connect(this.master);
      this.musicBus.connect(this.reverb);
      const len = ctx.sampleRate * 2;
      this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  get ready() {
    return !!this.ctx && this.ctx.state === 'running';
  }

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.9, this.ctx.currentTime, 0.05);
  }

  impulse(sec) {
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * sec);
    const b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    return b;
  }

  // ---------------------------------------------------------------- building blocks

  env(g, t, a, peak, d) {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }

  noiseHit({ t = this.ctx.currentTime, type = 'bandpass', f = 1000, q = 1, a = 0.002, d = 0.1, g = 0.2, sweep = null, dest = this.sfx, pan = 0 }) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.playbackRate.value = 0.8 + Math.random() * 0.4;
    const flt = ctx.createBiquadFilter();
    flt.type = type;
    flt.frequency.setValueAtTime(f, t);
    if (sweep) flt.frequency.exponentialRampToValueAtTime(sweep, t + a + d);
    flt.Q.value = q;
    const gn = ctx.createGain();
    this.env(gn, t, a, g, d);
    let node = src.connect(flt).connect(gn);
    if (pan && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      node = node.connect(p);
    }
    node.connect(dest);
    src.start(t, Math.random() * 1.5);
    src.stop(t + a + d + 0.05);
  }

  tone({ t = this.ctx.currentTime, type = 'sine', f = 440, f2 = null, a = 0.005, d = 0.2, g = 0.2, dest = this.sfx }) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + a + d);
    const gn = ctx.createGain();
    this.env(gn, t, a, g, d);
    o.connect(gn).connect(dest);
    o.start(t);
    o.stop(t + a + d + 0.05);
  }

  /** Karplus-Strong plucked string, cached per note. */
  pluckBuffer(midi) {
    let b = this.ks.get(midi);
    if (b) return b;
    const ctx = this.ctx;
    const sr = ctx.sampleRate;
    const f = mtof(midi);
    const N = Math.max(2, Math.round(sr / f));
    const len = Math.floor(sr * 2.2);
    const out = new Float32Array(len);
    const buf = new Float32Array(N);
    for (let i = 0; i < N; i++) buf[i] = Math.random() * 2 - 1;
    for (let k = 0; k < 2; k++) for (let i = 0; i < N; i++) buf[i] = (buf[i] + buf[(i + 1) % N]) * 0.5;
    const decay = 0.9985 - Math.min(0.004, f / 400000);
    let idx = 0;
    let peak = 0;
    for (let n = 0; n < len; n++) {
      const a = buf[idx];
      const nx = (idx + 1) % N;
      buf[idx] = (a + buf[nx]) * 0.5 * decay;
      out[n] = a;
      if (Math.abs(a) > peak) peak = Math.abs(a);
      idx = nx;
    }
    for (let n = 0; n < len; n++) out[n] /= peak || 1;
    b = ctx.createBuffer(1, len, sr);
    b.copyToChannel(out, 0);
    this.ks.set(midi, b);
    return b;
  }

  pluck(midi, t, vel = 0.6, dest = this.musicBus) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.pluckBuffer(midi);
    const g = ctx.createGain();
    g.gain.value = vel;
    let node = src.connect(g);
    if (ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = (Math.random() - 0.5) * 0.5;
      node = node.connect(p);
    }
    node.connect(dest);
    src.start(t);
  }

  // ---------------------------------------------------------------- effects

  step(surface) {
    if (!this.ready) return;
    const s = STEP[surface] || STEP.grass;
    const f = s.f * (0.85 + Math.random() * 0.3);
    this.noiseHit({ f, q: s.q, d: s.d, g: s.g * (0.75 + Math.random() * 0.4) });
    if (s.thump) this.tone({ f: s.thump, f2: s.thump * 0.6, d: 0.05, g: 0.08 });
  }

  jump() {
    if (!this.ready) return;
    this.noiseHit({ f: 500, sweep: 1900, q: 1.4, a: 0.02, d: 0.16, g: 0.12 });
  }

  djump() {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    this.noiseHit({ t, f: 900, sweep: 3200, q: 1.6, a: 0.02, d: 0.2, g: 0.12 });
    for (let k = 0; k < 3; k++) this.noiseHit({ t: t + 0.05 + k * 0.06, f: 1400, q: 2, d: 0.03, g: 0.05 });
  }

  land(v) {
    if (!this.ready) return;
    const k = Math.min(1, v / 1400);
    this.tone({ f: 150, f2: 55, d: 0.1, g: 0.12 + k * 0.18 });
    this.noiseHit({ type: 'lowpass', f: 900, d: 0.08, g: 0.06 + k * 0.08 });
  }

  slide(surface) {
    if (!this.ready) return;
    const s = STEP[surface] || STEP.grass;
    this.noiseHit({ type: 'bandpass', f: s.f * 0.7, sweep: s.f * 0.4, q: 0.8, a: 0.01, d: 0.4, g: 0.1 });
  }

  coin(combo) {
    if (!this.ready) return;
    const scale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
    const m = 81 + scale[Math.min(combo, scale.length - 1)];
    const t = this.ctx.currentTime;
    this.tone({ t, f: mtof(m), d: 0.32, g: 0.07 });
    this.tone({ t, f: mtof(m) * 2.76, d: 0.12, g: 0.025 });
    this.tone({ t: t + 0.01, type: 'triangle', f: mtof(m + 12), d: 0.18, g: 0.02 });
  }

  hit() {
    if (!this.ready) return;
    this.tone({ f: 120, f2: 40, d: 0.22, g: 0.32 });
    this.noiseHit({ f: 600, q: 0.8, d: 0.16, g: 0.2 });
  }

  heart() {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    [76, 79, 84].forEach((m, i) => this.pluck(m, t + i * 0.07, 0.5, this.sfx));
  }

  rescue() {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    this.noiseHit({ t, f: 300, sweep: 2400, q: 1, a: 0.05, d: 0.3, g: 0.1 });
    this.tone({ t: t + 0.05, f: 520, f2: 880, d: 0.3, g: 0.05 });
  }

  finish() {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    [67, 71, 74, 79, 83].forEach((m, i) => this.pluck(m, t + i * 0.09, 0.55, this.sfx));
    this.tone({ t: t + 0.45, f: mtof(91), d: 1.2, g: 0.04 });
  }

  fail() {
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    this.pluck(64, t, 0.5, this.sfx);
    this.pluck(60, t + 0.22, 0.5, this.sfx);
    this.pluck(55, t + 0.44, 0.45, this.sfx);
  }

  thunder(delay) {
    if (!this.ready) return;
    const t = this.ctx.currentTime + delay;
    this.noiseHit({ t, type: 'lowpass', f: 380, sweep: 90, q: 0.5, a: 0.04, d: 2.8, g: 0.5, dest: this.ambBus });
    this.noiseHit({ t: t + 0.3, type: 'lowpass', f: 200, sweep: 60, q: 0.5, a: 0.3, d: 2.2, g: 0.35, dest: this.ambBus });
  }

  click() {
    if (!this.ready) return;
    this.noiseHit({ f: 3000, q: 3, d: 0.025, g: 0.08 });
  }

  // ---------------------------------------------------------------- ambience + music

  loopNoise(type, f, q, g, lfo = null) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const flt = ctx.createBiquadFilter();
    flt.type = type;
    flt.frequency.value = f;
    flt.Q.value = q;
    const gn = ctx.createGain();
    gn.gain.value = 0;
    gn.gain.setTargetAtTime(g, ctx.currentTime, 0.8);
    src.connect(flt).connect(gn).connect(this.ambBus);
    const nodes = [src];
    if (lfo) {
      const o = ctx.createOscillator();
      o.frequency.value = lfo.rate;
      const og = ctx.createGain();
      og.gain.value = lfo.depth;
      o.connect(og).connect(lfo.target === 'gain' ? gn.gain : flt.frequency);
      o.start();
      nodes.push(o);
    }
    src.start(0, Math.random() * 1.5);
    this.amb.push({ nodes, gain: gn });
  }

  every(minS, maxS, fn) {
    const tick = () => {
      if (!this.ctx) return;
      fn();
      this.timers.push(setTimeout(tick, (minS + Math.random() * (maxS - minS)) * 1000));
    };
    this.timers.push(setTimeout(tick, (minS + Math.random() * (maxS - minS)) * 1000));
  }

  bird() {
    const ctx = this.ctx;
    let t = ctx.currentTime;
    const base = 2600 + Math.random() * 1800;
    const notes = 2 + Math.floor(Math.random() * 4);
    for (let i = 0; i < notes; i++) {
      const o = ctx.createOscillator();
      o.type = 'sine';
      const f0 = base * (0.9 + Math.random() * 0.25);
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(f0 * (1.2 + Math.random() * 0.4), t + 0.05);
      o.frequency.exponentialRampToValueAtTime(f0 * 0.85, t + 0.1);
      const g = ctx.createGain();
      this.env(g, t, 0.01, 0.025 + Math.random() * 0.02, 0.1);
      let node = o.connect(g);
      if (ctx.createStereoPanner) {
        const p = ctx.createStereoPanner();
        p.pan.value = Math.random() * 1.6 - 0.8;
        node = node.connect(p);
      }
      node.connect(this.ambBus);
      node.connect(this.reverb);
      o.start(t);
      o.stop(t + 0.15);
      t += 0.12 + Math.random() * 0.08;
    }
  }

  startStage(stage) {
    if (!this.ctx) return;
    this.stopStage();
    const id = stage.id;
    if (id === 'meadow') {
      this.loopNoise('lowpass', 500, 0.5, 0.05, { rate: 0.08, depth: 250, target: 'freq' });
      this.every(1.2, 4, () => this.bird());
    } else if (id === 'forest') {
      this.loopNoise('bandpass', 1400, 0.4, 0.05, { rate: 0.11, depth: 600, target: 'freq' });
      this.every(1.8, 5, () => this.bird());
      this.every(9, 16, () => {
        const t = this.ctx.currentTime;
        for (let k = 0; k < 10; k++) this.noiseHit({ t: t + k * 0.06, f: 1600, q: 4, d: 0.02, g: 0.05, dest: this.ambBus, pan: 0.6 });
      });
    } else if (id === 'canyon') {
      this.loopNoise('bandpass', 520, 6, 0.09, { rate: 0.07, depth: 220, target: 'freq' });
      this.loopNoise('lowpass', 300, 0.5, 0.04);
      this.every(10, 18, () => this.tone({ f: 2300, f2: 1300, a: 0.05, d: 0.7, g: 0.025, dest: this.ambBus }));
    } else if (id === 'roofs') {
      this.loopNoise('lowpass', 160, 0.5, 0.09);
      this.loopNoise('bandpass', 900, 0.5, 0.015, { rate: 0.05, depth: 300, target: 'freq' });
      this.every(8, 15, () => {
        const t = this.ctx.currentTime;
        this.tone({ t, f: 660, d: 2, g: 0.02, dest: this.ambBus });
        this.tone({ t, f: 990, d: 1.4, g: 0.012, dest: this.ambBus });
      });
    } else if (id === 'harbor') {
      this.loopNoise('highpass', 1200, 0.3, 0.12);
      this.loopNoise('lowpass', 320, 0.6, 0.11, { rate: 0.15, depth: 0.08, target: 'gain' });
    } else if (id === 'snow') {
      this.loopNoise('lowpass', 700, 0.6, 0.11, { rate: 0.06, depth: 400, target: 'freq' });
      this.loopNoise('bandpass', 1800, 2, 0.03, { rate: 0.09, depth: 900, target: 'freq' });
    } else if (id === 'dunes') {
      // wind singing over the crests, and now and then a camel bell far off
      this.loopNoise('bandpass', 640, 5, 0.07, { rate: 0.05, depth: 260, target: 'freq' });
      this.loopNoise('highpass', 2600, 0.4, 0.025, { rate: 0.12, depth: 0.02, target: 'gain' });
      this.every(7, 14, () => {
        const t = this.ctx.currentTime;
        for (let k = 0; k < 3; k++) this.tone({ t: t + k * 0.42, type: 'triangle', f: 1180, d: 0.6, g: 0.012, dest: this.ambBus });
      });
    } else if (id === 'terraces') {
      this.loopNoise('highpass', 1800, 0.3, 0.07);
      this.loopNoise('lowpass', 420, 0.6, 0.05, { rate: 0.1, depth: 0.03, target: 'gain' });
      // frogs in the paddies
      this.every(2.5, 6, () => {
        const t = this.ctx.currentTime;
        for (let k = 0; k < 2 + Math.floor(Math.random() * 3); k++) this.tone({ t: t + k * 0.16, type: 'square', f: 220 + Math.random() * 60, f2: 180, d: 0.06, g: 0.012, dest: this.ambBus });
      });
    } else if (id === 'ruins') {
      this.loopNoise('bandpass', 4200, 3, 0.03, { rate: 0.3, depth: 1200, target: 'freq' });
      this.loopNoise('lowpass', 380, 0.5, 0.04);
      this.every(1.4, 4, () => this.bird());
      this.every(9, 16, () => this.tone({ f: 900, f2: 1400, a: 0.08, d: 0.5, g: 0.02, dest: this.ambBus }));
    } else if (id === 'canals') {
      this.loopNoise('lowpass', 380, 0.7, 0.06, { rate: 0.18, depth: 0.04, target: 'gain' });
      this.loopNoise('bandpass', 1100, 0.6, 0.015, { rate: 0.05, depth: 300, target: 'freq' });
      this.every(9, 18, () => {
        const t = this.ctx.currentTime;
        for (let k = 0; k < 4; k++) this.tone({ t: t + k * 0.7, f: [523, 659, 587, 392][k], d: 2.4, g: 0.012, dest: this.ambBus });
      });
    } else if (id === 'savanna') {
      // dusk insects and a low, warm wind
      this.loopNoise('bandpass', 5200, 8, 0.03, { rate: 6, depth: 0.02, target: 'gain' });
      this.loopNoise('lowpass', 300, 0.5, 0.05, { rate: 0.06, depth: 120, target: 'freq' });
      this.every(5, 11, () => this.bird());
    } else if (id === 'lanterns') {
      // the crowd along the river, and fireworks thudding far off
      this.loopNoise('bandpass', 700, 0.8, 0.05, { rate: 0.2, depth: 200, target: 'freq' });
      this.loopNoise('lowpass', 260, 0.6, 0.05, { rate: 0.12, depth: 0.03, target: 'gain' });
      this.every(2.6, 5, () => {
        const t = this.ctx.currentTime;
        this.noiseHit({ t, type: 'lowpass', f: 160, q: 0.7, d: 0.5, g: 0.09, dest: this.ambBus, pan: Math.random() * 1.2 - 0.6 });
        this.noiseHit({ t: t + 0.05, type: 'highpass', f: 3000, q: 0.5, d: 0.9, g: 0.012, dest: this.ambBus });
      });
    } else if (id === 'orchard') {
      // birdsong in the blossom and the hum of the hives
      this.loopNoise('lowpass', 520, 0.5, 0.04, { rate: 0.08, depth: 200, target: 'freq' });
      this.loopNoise('bandpass', 220, 8, 0.02, { rate: 3, depth: 0.01, target: 'gain' });
      this.every(1.2, 3.5, () => this.bird());
    } else if (id === 'lavender') {
      // cicadas in the heat
      this.loopNoise('bandpass', 4600, 10, 0.035, { rate: 7, depth: 0.025, target: 'gain' });
      this.loopNoise('lowpass', 400, 0.5, 0.03);
      this.every(4, 9, () => this.bird());
    } else if (id === 'volcano') {
      // a deep rumble that never quite stops, and the hiss of vents
      this.loopNoise('lowpass', 90, 0.8, 0.16, { rate: 0.09, depth: 0.08, target: 'gain' });
      this.loopNoise('highpass', 3200, 0.4, 0.02, { rate: 0.2, depth: 0.015, target: 'gain' });
      this.every(6, 12, () => this.noiseHit({ type: 'lowpass', f: 70, q: 0.6, d: 1.4, g: 0.12, dest: this.ambBus }));
    } else if (id === 'cloudforest') {
      // dripping leaves and strange birds in the cloud
      this.loopNoise('bandpass', 1600, 0.6, 0.03, { rate: 0.1, depth: 500, target: 'freq' });
      this.every(0.8, 2.4, () => this.tone({ f: 1800 + Math.random() * 1400, f2: 900, d: 0.05, g: 0.018, dest: this.ambBus }));
      this.every(5, 10, () => this.tone({ f: 600, f2: 1200, a: 0.1, d: 0.6, g: 0.02, dest: this.ambBus }));
    } else if (id === 'maple') {
      // a waterfall somewhere below, and leaves skittering
      this.loopNoise('bandpass', 900, 0.7, 0.06, { rate: 0.12, depth: 150, target: 'freq' });
      this.loopNoise('highpass', 2600, 0.5, 0.02, { rate: 0.3, depth: 0.012, target: 'gain' });
      this.every(3, 7, () => this.bird());
    } else if (id === 'geyser') {
      // boiling, hissing ground, and now and then the big one goes
      this.loopNoise('bandpass', 260, 2, 0.05, { rate: 4, depth: 0.03, target: 'gain' });
      this.loopNoise('highpass', 3600, 0.4, 0.025, { rate: 0.15, depth: 0.015, target: 'gain' });
      this.every(9, 14, () => this.noiseHit({ type: 'highpass', f: 1200, q: 0.4, a: 0.4, d: 2.4, g: 0.06, dest: this.ambBus }));
    } else if (id === 'bamboo') {
      // bamboo knocking in the wind, leaves hissing overhead
      this.loopNoise('highpass', 3000, 0.4, 0.035, { rate: 0.2, depth: 0.025, target: 'gain' });
      this.every(1.5, 4, () => {
        const t = this.ctx.currentTime;
        const f = 300 + Math.random() * 260;
        this.tone({ t, type: 'triangle', f, f2: f * 0.8, d: 0.12, g: 0.03, dest: this.ambBus });
        if (Math.random() < 0.5) this.tone({ t: t + 0.11, type: 'triangle', f: f * 1.2, f2: f, d: 0.1, g: 0.02, dest: this.ambBus });
      });
    } else if (id === 'rainbow') {
      // dry wind, a hawk, crickets in the sage
      this.loopNoise('bandpass', 560, 4, 0.06, { rate: 0.06, depth: 220, target: 'freq' });
      this.loopNoise('bandpass', 4800, 9, 0.02, { rate: 6, depth: 0.015, target: 'gain' });
      this.every(10, 18, () => this.tone({ f: 2400, f2: 1600, a: 0.05, d: 0.9, g: 0.02, dest: this.ambBus }));
    } else if (id === 'tulips') {
      // windmill sails creaking round, larks
      this.loopNoise('lowpass', 500, 0.5, 0.04, { rate: 0.08, depth: 200, target: 'freq' });
      this.every(2.2, 4.5, () => this.tone({ type: 'sawtooth', f: 90, f2: 70, a: 0.2, d: 0.5, g: 0.008, dest: this.ambBus }));
      this.every(1.5, 4, () => this.bird());
    } else if (id === 'glacier') {
      // the ice groaning and cracking, and water lapping at its foot
      this.loopNoise('lowpass', 360, 0.6, 0.06, { rate: 0.2, depth: 0.04, target: 'gain' });
      this.every(6, 12, () => this.tone({ type: 'sawtooth', f: 70, f2: 40, a: 0.3, d: 1.4, g: 0.02, dest: this.ambBus }));
      this.every(8, 15, () => this.noiseHit({ type: 'lowpass', f: 400, q: 0.6, d: 0.6, g: 0.08, dest: this.ambBus }));
    } else if (id === 'home') {
      // crickets, an owl, the same birds as the very first morning
      this.loopNoise('bandpass', 4400, 10, 0.03, { rate: 6, depth: 0.02, target: 'gain' });
      this.every(3, 7, () => this.bird());
      this.every(10, 18, () => {
        const t = this.ctx.currentTime;
        this.tone({ t, f: 420, f2: 390, a: 0.05, d: 0.4, g: 0.02, dest: this.ambBus });
        this.tone({ t: t + 0.55, f: 410, f2: 380, a: 0.05, d: 0.6, g: 0.02, dest: this.ambBus });
      });
    } else if (id === 'chimneys') {
      // the roar of burners in the still dawn, and doves in the rock
      this.loopNoise('lowpass', 400, 0.5, 0.03);
      this.every(3, 7, () => this.noiseHit({ type: 'bandpass', f: 500, q: 0.8, a: 0.1, d: 1.2, g: 0.05, dest: this.ambBus, pan: Math.random() * 1.4 - 0.7 }));
      this.every(4, 9, () => {
        const t = this.ctx.currentTime;
        for (let k = 0; k < 3; k++) this.tone({ t: t + k * 0.4, f: 520, f2: 480, a: 0.05, d: 0.3, g: 0.01, dest: this.ambBus });
      });
    } else if (id === 'karst') {
      // water against the rafts, a fisherman calling, birds in the mist
      this.loopNoise('lowpass', 480, 0.6, 0.05, { rate: 0.4, depth: 0.03, target: 'gain' });
      this.every(3, 7, () => this.bird());
      this.every(12, 20, () => this.tone({ type: 'triangle', f: 330, f2: 392, a: 0.2, d: 1.2, g: 0.01, dest: this.ambBus }));
    } else if (id === 'steppe') {
      // wind over the grass and a lark that never stops
      this.loopNoise('bandpass', 600, 2, 0.07, { rate: 0.08, depth: 260, target: 'freq' });
      this.every(0.8, 2, () => this.bird());
      this.every(8, 15, () => {
        const t = this.ctx.currentTime;
        for (let k = 0; k < 6; k++) this.noiseHit({ t: t + k * 0.18, type: 'lowpass', f: 200, q: 1, d: 0.08, g: 0.03, dest: this.ambBus, pan: -0.6 + k * 0.2 });
      });
    } else if (id === 'monastery') {
      // flags snapping in the wind, and the long horns from the walls
      this.loopNoise('bandpass', 900, 1.5, 0.05, { rate: 0.3, depth: 300, target: 'freq' });
      this.every(12, 20, () => {
        const t = this.ctx.currentTime;
        this.tone({ t, type: 'sawtooth', f: 73, a: 0.4, d: 3, g: 0.012, dest: this.ambBus });
        this.tone({ t, type: 'sawtooth', f: 73.6, a: 0.4, d: 3, g: 0.01, dest: this.ambBus });
      });
      this.every(5, 9, () => this.tone({ type: 'sine', f: 1400, a: 0.005, d: 2, g: 0.008, dest: this.ambBus }));
    } else if (id === 'stepwell') {
      // the city in the evening: pigeons, a far-off drum, water dripping in the well
      this.loopNoise('bandpass', 700, 0.8, 0.03, { rate: 0.1, depth: 150, target: 'freq' });
      this.every(1.4, 3, () => this.tone({ type: 'sine', f: 1800 + Math.random() * 600, f2: 900, d: 0.06, g: 0.008, dest: this.ambBus }));
      this.every(2, 4, () => this.noiseHit({ type: 'lowpass', f: 140, q: 1, d: 0.2, g: 0.03, dest: this.ambBus, pan: 0.4 }));
    } else if (id === 'wadi') {
      // a dawn breeze over the sand, camel bells somewhere along the bank, a lark going up
      this.loopNoise('lowpass', 420, 0.5, 0.04, { rate: 0.08, depth: 160, target: 'freq' });
      this.every(2.5, 5, () => {
        const t = this.ctx.currentTime;
        for (let k = 0; k < 3; k++) this.tone({ t: t + k * 0.35, type: 'triangle', f: 1180 + k * 40, a: 0.002, d: 0.5, g: 0.012, dest: this.ambBus });
      });
      this.every(4, 8, () => this.bird());
    } else if (id === 'oasis') {
      // water trickling from the spring, the creak of the water wheel, birds in the palms
      this.loopNoise('bandpass', 2200, 1.2, 0.02, { rate: 1.5, depth: 0.01, target: 'gain' });
      this.every(3, 5, () => this.noiseHit({ type: 'bandpass', f: 420, q: 8, a: 0.05, d: 0.4, g: 0.02, dest: this.ambBus, pan: -0.3 }));
      this.every(1.2, 3, () => this.bird());
    } else if (id === 'kasbah') {
      // the hot still hum of noon, a hammer on brass, a call from a rooftop
      this.loopNoise('lowpass', 300, 0.5, 0.03, { rate: 0.05, depth: 0.01, target: 'gain' });
      this.every(2, 4, () => {
        const t = this.ctx.currentTime;
        for (let k = 0; k < 3; k++) this.tone({ t: t + k * 0.22, type: 'triangle', f: 1600, a: 0.001, d: 0.3, g: 0.01, dest: this.ambBus });
      });
      this.every(10, 18, () => this.tone({ type: 'sine', f: 440, f2: 392, a: 0.4, d: 2, g: 0.008, dest: this.ambBus }));
    } else if (id === 'arches') {
      // wind through the stone windows: a low moan rising and falling, sand hissing
      this.loopNoise('bandpass', 260, 3, 0.05, { rate: 0.15, depth: 120, target: 'freq' });
      this.loopNoise('highpass', 4000, 0.4, 0.02, { rate: 0.3, depth: 0.015, target: 'gain' });
    } else if (id === 'whitedesert') {
      // almost silence: a faint wind, and now and then a fox's yip far off
      this.loopNoise('lowpass', 300, 0.4, 0.02, { rate: 0.04, depth: 100, target: 'freq' });
      this.every(9, 16, () => this.tone({ type: 'sine', f: 900, f2: 1400, a: 0.01, d: 0.18, g: 0.01, dest: this.ambBus }));
    } else if (id === 'souk') {
      // the market at night: voices, a darbuka drum, glasses clinking, crickets at the edges
      this.loopNoise('bandpass', 650, 0.8, 0.05, { rate: 0.2, depth: 200, target: 'freq' });
      const beat = [1, 0, 0, 1, 0, 1, 0, 0];
      let i = 0;
      this.every(0.27, 0.28, () => {
        if (beat[i++ % beat.length]) this.noiseHit({ type: 'lowpass', f: 160, q: 1, d: 0.18, g: 0.04, dest: this.ambBus, pan: 0.3 });
        else if (Math.random() < 0.4) this.noiseHit({ type: 'bandpass', f: 2400, q: 4, d: 0.05, g: 0.015, dest: this.ambBus, pan: 0.3 });
      });
      this.every(2, 5, () => this.tone({ type: 'sine', f: 2600 + Math.random() * 400, a: 0.001, d: 0.4, g: 0.01, dest: this.ambBus }));
      this.every(0.4, 0.9, () => this.tone({ type: 'square', f: 4400, a: 0.001, d: 0.03, g: 0.004, dest: this.ambBus }));
    } else if (id === 'canopy') {
      // dawn high in the trees: mist dripping, howler monkeys far off, a toucan's croak
      this.loopNoise('lowpass', 500, 0.5, 0.03, { rate: 0.06, depth: 140, target: 'freq' });
      this.every(1.5, 3.5, () => this.noiseHit({ type: 'bandpass', f: 2800, q: 6, d: 0.04, g: 0.012, dest: this.ambBus, pan: Math.random() * 1.6 - 0.8 }));
      this.every(8, 15, () => this.tone({ type: 'sawtooth', f: 140, f2: 110, a: 0.3, d: 1.6, g: 0.006, dest: this.ambBus }));
      this.every(3, 7, () => this.bird());
    } else if (id === 'falls') {
      // the roar of the waterfall under everything, spray on the leaves
      this.loopNoise('lowpass', 900, 0.4, 0.09, { rate: 0.1, depth: 0.02, target: 'gain' });
      this.loopNoise('highpass', 3200, 0.3, 0.02, { rate: 0.4, depth: 0.01, target: 'gain' });
      this.every(4, 8, () => this.bird());
    } else if (id === 'riverboat') {
      // the river slapping the piles, the steamer's whistle, crates being stacked
      this.loopNoise('bandpass', 420, 1.2, 0.03, { rate: 0.5, depth: 0.015, target: 'gain' });
      this.every(12, 22, () => this.tone({ type: 'sine', f: 330, a: 0.2, d: 1.8, g: 0.012, dest: this.ambBus }));
      this.every(2.5, 5, () => this.noiseHit({ type: 'lowpass', f: 240, q: 1, d: 0.12, g: 0.03, dest: this.ambBus, pan: 0.4 }));
      this.every(3, 6, () => this.bird());
    } else if (id === 'igapo') {
      // still black water: drips, a paddle dipping, frogs and a dolphin's puff
      this.loopNoise('lowpass', 320, 0.5, 0.02, { rate: 0.05, depth: 80, target: 'freq' });
      this.every(1.5, 3, () => this.tone({ type: 'sine', f: 900, f2: 500, a: 0.002, d: 0.12, g: 0.012, dest: this.ambBus }));
      this.every(6, 12, () => this.noiseHit({ type: 'bandpass', f: 600, q: 2, a: 0.02, d: 0.35, g: 0.025, dest: this.ambBus, pan: -0.5 }));
      this.every(0.6, 1.4, () => this.tone({ type: 'square', f: 380 + Math.random() * 60, a: 0.002, d: 0.06, g: 0.004, dest: this.ambBus }));
    } else if (id === 'firefly') {
      // dusk on the creek: frogs and cicadas tuning up, water running over stones
      this.loopNoise('bandpass', 1800, 1.5, 0.015, { rate: 1.2, depth: 0.01, target: 'gain' });
      this.loopNoise('highpass', 5200, 2, 0.012, { rate: 7, depth: 0.008, target: 'gain' });
      this.every(0.5, 1.2, () => this.tone({ type: 'square', f: 320 + Math.random() * 80, a: 0.002, d: 0.05, g: 0.004, dest: this.ambBus }));
    } else if (id === 'greattree') {
      // night in the forest: crickets, an owl, a little music drifting down from the platforms
      this.loopNoise('highpass', 4800, 2, 0.01, { rate: 6, depth: 0.006, target: 'gain' });
      this.every(7, 13, () => {
        const t = this.ctx.currentTime;
        this.tone({ t, type: 'sine', f: 420, f2: 380, a: 0.05, d: 0.35, g: 0.012, dest: this.ambBus });
        this.tone({ t: t + 0.5, type: 'sine', f: 400, f2: 360, a: 0.05, d: 0.5, g: 0.012, dest: this.ambBus });
      });
      const notes = [523, 659, 784, 659, 587, 523];
      let i = 0;
      this.every(0.6, 0.62, () => this.tone({ type: 'triangle', f: notes[i++ % notes.length], a: 0.01, d: 0.4, g: 0.006, dest: this.ambBus }));
    } else if (id === 'olives') {
      // dawn in the grove: cicadas starting up, a goat bell, a cockerel down in the village
      this.loopNoise('highpass', 5400, 3, 0.01, { rate: 9, depth: 0.008, target: 'gain' });
      this.every(3, 6, () => this.tone({ type: 'triangle', f: 1500 + Math.random() * 200, a: 0.002, d: 0.5, g: 0.01, dest: this.ambBus, pan: -0.4 }));
      this.every(14, 24, () => this.tone({ type: 'sawtooth', f: 620, f2: 880, a: 0.05, d: 0.7, g: 0.005, dest: this.ambBus, pan: 0.6 }));
      this.every(3, 6, () => this.bird());
    } else if (id === 'lemons') {
      // bees in the blossom, a breeze off the sea, the sea itself far below
      this.loopNoise('lowpass', 500, 0.5, 0.03, { rate: 0.1, depth: 0.02, target: 'gain' });
      this.loopNoise('bandpass', 240, 8, 0.008, { rate: 5, depth: 0.006, target: 'gain' });
      this.every(2, 5, () => this.bird());
    } else if (id === 'whitevillage') {
      // noon heat: cicadas loud, a church bell, someone's radio through a window
      this.loopNoise('highpass', 5000, 3, 0.018, { rate: 11, depth: 0.012, target: 'gain' });
      this.every(12, 20, () => {
        const t = this.ctx.currentTime;
        for (let k = 0; k < 3; k++) this.tone({ t: t + k * 1.2, type: 'sine', f: 660, a: 0.005, d: 1.6, g: 0.012, dest: this.ambBus });
      });
    } else if (id === 'fishport') {
      // water slapping the quay, gulls, a diesel engine puttering out of the harbour
      this.loopNoise('bandpass', 380, 1.2, 0.03, { rate: 0.5, depth: 0.015, target: 'gain' });
      this.loopNoise('lowpass', 90, 4, 0.012, { rate: 8, depth: 0.008, target: 'gain' });
      this.every(2, 5, () => this.tone({ type: 'sine', f: 1400, f2: 900, a: 0.02, d: 0.35, g: 0.01, dest: this.ambBus, pan: Math.random() * 1.4 - 0.7 }));
    } else if (id === 'grotto') {
      // waves booming in the caves, the hiss as they run back out
      this.loopNoise('lowpass', 300, 0.6, 0.05, { rate: 0.12, depth: 0.04, target: 'gain' });
      this.every(4, 7, () => this.noiseHit({ type: 'lowpass', f: 140, q: 1, a: 0.1, d: 1.2, g: 0.05, dest: this.ambBus, pan: -0.3 }));
      this.every(4, 7, () => this.noiseHit({ type: 'highpass', f: 3000, q: 0.5, a: 0.3, d: 1.4, g: 0.012, dest: this.ambBus, pan: 0.3 }));
    } else if (id === 'festa') {
      // the band on the quay: an oom-pah bass and a tune, voices, and fireworks booming over the bay
      this.loopNoise('bandpass', 700, 0.8, 0.04, { rate: 0.2, depth: 200, target: 'freq' });
      const bass = [110, 165, 110, 165, 123, 185, 123, 185];
      const tune = [659, 587, 523, 587, 659, 659, 659, 0, 587, 587, 587, 0, 659, 784, 784, 0];
      let i = 0;
      this.every(0.3, 0.31, () => {
        this.tone({ type: 'triangle', f: bass[i % bass.length], a: 0.005, d: 0.2, g: 0.01, dest: this.ambBus });
        const f = tune[i % tune.length];
        if (f) this.tone({ type: 'square', f, a: 0.01, d: 0.22, g: 0.004, dest: this.ambBus });
        i++;
      });
      this.every(5, 10, () => this.noiseHit({ type: 'lowpass', f: 120, q: 1, a: 0.01, d: 1.4, g: 0.05, dest: this.ambBus, pan: Math.random() * 1.2 - 0.6 }));
    } else if (id === 'prairie') {
      // wind through the dry grass, the telegraph wires humming, a train whistle far off
      this.loopNoise('lowpass', 600, 0.5, 0.03, { rate: 0.15, depth: 0.02, target: 'gain' });
      this.loopNoise('bandpass', 220, 20, 0.006, { rate: 0.3, depth: 0.004, target: 'gain' });
      this.every(12, 22, () => this.tone({ type: 'triangle', f: 440, f2: 415, a: 0.2, d: 1.6, g: 0.01, dest: this.ambBus, pan: -0.5 }));
      this.every(3, 7, () => this.bird());
    } else if (id === 'station') {
      // the echoing hall: footsteps, the announcement chime, a steam engine breathing
      this.loopNoise('bandpass', 500, 0.7, 0.025, { rate: 0.2, depth: 0.012, target: 'gain' });
      this.every(14, 24, () => {
        const t = this.ctx.currentTime;
        [523, 659, 784].forEach((f, k) => this.tone({ t: t + k * 0.35, type: 'sine', f, a: 0.01, d: 0.9, g: 0.012, dest: this.ambBus }));
      });
      this.every(4, 8, () => this.noiseHit({ type: 'highpass', f: 2000, q: 0.5, a: 0.2, d: 1.2, g: 0.014, dest: this.ambBus, pan: 0.4 }));
    } else if (id === 'trestle') {
      // a river far below, wind in the timbers, the bridge creaking
      this.loopNoise('lowpass', 400, 0.5, 0.035, { rate: 0.1, depth: 0.02, target: 'gain' });
      this.every(5, 10, () => this.tone({ type: 'sawtooth', f: 90, f2: 70, a: 0.2, d: 0.8, g: 0.004, dest: this.ambBus, pan: Math.random() * 1.2 - 0.6 }));
      this.every(4, 8, () => this.bird());
    } else if (id === 'tunnels') {
      // mountain wind, snow sliding off a roof, water dripping in the tunnel mouths
      this.loopNoise('bandpass', 700, 0.6, 0.03, { rate: 0.12, depth: 0.025, target: 'gain' });
      this.every(1.5, 4, () => this.tone({ type: 'sine', f: 1800 + Math.random() * 600, f2: 1200, a: 0.002, d: 0.15, g: 0.008, dest: this.ambBus, pan: Math.random() * 1.2 - 0.6 }));
      this.every(10, 18, () => this.noiseHit({ type: 'lowpass', f: 400, q: 0.6, a: 0.3, d: 1.6, g: 0.02, dest: this.ambBus }));
    } else if (id === 'nightcity') {
      // rain on the roofs, a tram bell below, the hum of a sleeping city
      this.loopNoise('highpass', 2600, 0.5, 0.025, { rate: 0.4, depth: 0.008, target: 'gain' });
      this.loopNoise('lowpass', 120, 1, 0.02, { rate: 0.05, depth: 0.008, target: 'gain' });
      this.every(9, 16, () => {
        const t = this.ctx.currentTime;
        for (let k = 0; k < 2; k++) this.tone({ t: t + k * 0.25, type: 'triangle', f: 1320, a: 0.002, d: 0.4, g: 0.01, dest: this.ambBus, pan: 0.5 });
      });
    } else if (id === 'terminus') {
      // the engine sighing at rest, crickets by the line, a station clock ticking
      this.loopNoise('highpass', 4800, 4, 0.008, { rate: 7, depth: 0.006, target: 'gain' });
      this.every(1, 1.01, () => this.noiseHit({ type: 'bandpass', f: 3000, q: 4, a: 0.001, d: 0.03, g: 0.01, dest: this.ambBus, pan: -0.3 }));
      this.every(6, 11, () => this.noiseHit({ type: 'highpass', f: 1500, q: 0.5, a: 0.4, d: 2, g: 0.02, dest: this.ambBus, pan: 0.5 }));
    } else if (id === 'flowermarket') {
      // early traffic, stallholders calling, pigeons, a bicycle bell
      this.loopNoise('lowpass', 300, 0.6, 0.03, { rate: 0.2, depth: 0.015, target: 'gain' });
      this.every(6, 12, () => this.tone({ type: 'sine', f: 2200, a: 0.002, d: 0.5, g: 0.008, dest: this.ambBus, pan: 0.4 }));
      this.every(3, 6, () => this.tone({ type: 'sine', f: 420, f2: 360, a: 0.05, d: 0.4, g: 0.008, dest: this.ambBus, pan: -0.5 }));
      this.every(3, 7, () => this.bird());
    } else if (id === 'citypark') {
      // birds and leaves in the trees, ducks on the pond, the city humming beyond
      this.loopNoise('lowpass', 180, 0.6, 0.02, { rate: 0.1, depth: 0.008, target: 'gain' });
      this.loopNoise('highpass', 3000, 0.4, 0.008, { rate: 0.3, depth: 0.006, target: 'gain' });
      this.every(1.5, 4, () => this.bird());
      this.every(8, 14, () => this.noiseHit({ type: 'bandpass', f: 700, q: 6, a: 0.01, d: 0.12, g: 0.03, dest: this.ambBus, pan: 0.5 }));
    } else if (id === 'subway') {
      // the echoing tiles, a busker's saxophone, a train roaring through every so often
      this.loopNoise('bandpass', 400, 0.6, 0.025, { rate: 0.15, depth: 0.01, target: 'gain' });
      const sax = [294, 349, 392, 440, 392, 349, 294, 0];
      let i = 0;
      this.every(0.5, 0.51, () => {
        const f = sax[i++ % sax.length];
        if (f) this.tone({ type: 'sawtooth', f, a: 0.04, d: 0.42, g: 0.003, dest: this.ambBus });
      });
      this.every(10, 16, () => this.noiseHit({ type: 'lowpass', f: 600, sweep: 200, q: 0.6, a: 0.8, d: 2.4, g: 0.05, dest: this.ambBus }));
    } else if (id === 'buildsite') {
      // hammers, a drill, the cement mixer turning, the crane's warning beep
      this.loopNoise('lowpass', 140, 2, 0.02, { rate: 1.5, depth: 0.01, target: 'gain' });
      this.every(0.6, 2, () => this.noiseHit({ type: 'bandpass', f: 1800, q: 3, a: 0.001, d: 0.06, g: 0.03, dest: this.ambBus, pan: Math.random() * 1.2 - 0.6 }));
      this.every(8, 14, () => {
        const t = this.ctx.currentTime;
        for (let k = 0; k < 4; k++) this.tone({ t: t + k * 0.5, type: 'square', f: 1000, a: 0.005, d: 0.2, g: 0.004, dest: this.ambBus, pan: -0.4 });
      });
    } else if (id === 'highrise') {
      // wind at the top of the world, the city a soft roar far below, a helicopter going over
      this.loopNoise('bandpass', 600, 0.5, 0.035, { rate: 0.12, depth: 0.03, target: 'gain' });
      this.loopNoise('lowpass', 200, 0.5, 0.015, { rate: 0.05, depth: 0.006, target: 'gain' });
      this.every(18, 30, () => this.noiseHit({ type: 'lowpass', f: 300, q: 2, a: 1.5, d: 3, g: 0.02, dest: this.ambBus, pan: 0.5 }));
    } else if (id === 'towertop') {
      // high wind, far-off sirens and horns, music from the party on the deck
      this.loopNoise('bandpass', 500, 0.5, 0.025, { rate: 0.1, depth: 0.02, target: 'gain' });
      const tune = [523, 659, 784, 659, 587, 698, 880, 698];
      let i = 0;
      this.every(0.45, 0.46, () => this.tone({ type: 'triangle', f: tune[i++ % tune.length], a: 0.01, d: 0.35, g: 0.004, dest: this.ambBus }));
      this.every(14, 24, () => this.tone({ type: 'sine', f: 700, f2: 950, a: 0.4, d: 1.4, g: 0.004, dest: this.ambBus, pan: -0.6 }));
    } else if (id === 'packice') {
      // wind over the ice, floes grinding and creaking, the ship's horn far behind
      this.loopNoise('bandpass', 700, 0.5, 0.03, { rate: 0.12, depth: 0.025, target: 'gain' });
      this.every(3, 7, () => this.tone({ type: 'sawtooth', f: 70 + Math.random() * 40, f2: 50, a: 0.3, d: 1.2, g: 0.004, dest: this.ambBus, pan: Math.random() * 1.4 - 0.7 }));
      this.every(20, 34, () => this.tone({ type: 'sawtooth', f: 110, a: 0.3, d: 2.4, g: 0.006, dest: this.ambBus, pan: -0.6 }));
    } else if (id === 'penguins') {
      // ten thousand penguins braying, the sea slapping the rocks
      this.loopNoise('lowpass', 400, 0.6, 0.02, { rate: 0.3, depth: 0.012, target: 'gain' });
      this.every(0.4, 1.4, () => this.tone({ type: 'sawtooth', f: 300 + Math.random() * 200, f2: 220, a: 0.03, d: 0.35, g: 0.004, dest: this.ambBus, pan: Math.random() * 1.6 - 0.8 }));
    } else if (id === 'research') {
      // the generator humming, the anemometer spinning, the radio crackling in the mess
      this.loopNoise('lowpass', 100, 3, 0.02, { rate: 4, depth: 0.006, target: 'gain' });
      this.loopNoise('bandpass', 900, 0.5, 0.02, { rate: 0.1, depth: 0.015, target: 'gain' });
      this.every(6, 12, () => this.noiseHit({ type: 'bandpass', f: 2400, q: 2, a: 0.02, d: 0.6, g: 0.012, dest: this.ambBus, pan: 0.5 }));
    } else if (id === 'icecave') {
      // drips echoing, and the glacier groaning deep down
      this.loopNoise('lowpass', 200, 0.5, 0.02, { rate: 0.05, depth: 0.01, target: 'gain' });
      this.every(0.8, 2.4, () => this.tone({ type: 'sine', f: 1400 + Math.random() * 900, f2: 900, a: 0.002, d: 0.3, g: 0.012, dest: this.ambBus, pan: Math.random() * 1.6 - 0.8 }));
      this.every(12, 22, () => this.tone({ type: 'sawtooth', f: 55, f2: 40, a: 1, d: 2.6, g: 0.006, dest: this.ambBus }));
    } else if (id === 'whalebay') {
      // waves on the shingle, spouts blowing, and whale song under it all
      this.loopNoise('lowpass', 500, 0.6, 0.035, { rate: 0.15, depth: 0.03, target: 'gain' });
      this.every(5, 10, () => this.noiseHit({ type: 'bandpass', f: 900, q: 0.7, a: 0.05, d: 0.9, g: 0.03, dest: this.ambBus, pan: Math.random() * 1.4 - 0.7 }));
      this.every(9, 16, () => this.tone({ type: 'sine', f: 280, f2: 520, a: 0.6, d: 2.2, g: 0.01, dest: this.ambBus, pan: -0.3 }));
    } else if (id === 'midnightsun') {
      // a still bright midnight: a soft wind, a flag snapping, someone playing a harmonica at camp
      this.loopNoise('bandpass', 600, 0.5, 0.02, { rate: 0.1, depth: 0.012, target: 'gain' });
      const tune = [392, 440, 494, 523, 494, 440, 392, 0];
      let i = 0;
      this.every(0.6, 0.61, () => {
        const f = tune[i++ % tune.length];
        if (f) this.tone({ type: 'square', f, a: 0.05, d: 0.5, g: 0.003, dest: this.ambBus });
      });
      this.every(3, 6, () => this.noiseHit({ type: 'highpass', f: 1800, q: 0.6, a: 0.005, d: 0.1, g: 0.012, dest: this.ambBus, pan: 0.4 }));
    } else if (id === 'castlegate') {
      // a busy gate in the morning: cart wheels on cobbles, a cockerel, bells in the town below
      this.loopNoise('lowpass', 500, 0.6, 0.025, { rate: 0.2, depth: 0.012, target: 'gain' });
      this.every(0.25, 0.4, () => this.noiseHit({ type: 'bandpass', f: 700, q: 2, a: 0.002, d: 0.05, g: 0.008, dest: this.ambBus, pan: -0.4 }));
      this.every(9, 16, () => this.tone({ type: 'sawtooth', f: 620, f2: 880, a: 0.05, d: 0.7, g: 0.004, dest: this.ambBus, pan: 0.6 }));
      this.every(12, 20, () => {
        const t = this.ctx.currentTime;
        for (let k = 0; k < 3; k++) this.tone({ t: t + k * 0.6, type: 'sine', f: [523, 440, 392][k], a: 0.005, d: 1.6, g: 0.006, dest: this.ambBus, pan: -0.6 });
      });
    } else if (id === 'joust') {
      // the crowd cheering, a herald's trumpet, hooves thudding along the lists
      this.loopNoise('bandpass', 900, 0.5, 0.025, { rate: 0.3, depth: 0.018, target: 'gain' });
      this.every(0.35, 0.36, () => this.noiseHit({ type: 'lowpass', f: 180, q: 1, a: 0.002, d: 0.12, g: 0.02, dest: this.ambBus, pan: Math.sin(this.ctx.currentTime * 0.3) * 0.7 }));
      this.every(14, 24, () => {
        const t = this.ctx.currentTime;
        [392, 523, 659, 784].forEach((f, k) => this.tone({ t: t + k * 0.18, type: 'sawtooth', f, a: 0.01, d: k === 3 ? 0.8 : 0.16, g: 0.004, dest: this.ambBus }));
      });
    } else if (id === 'enchantedwood') {
      // a hush, wind in very old trees, little bells where the wisps are
      this.loopNoise('lowpass', 420, 0.5, 0.03, { rate: 0.06, depth: 160, target: 'freq' });
      this.every(1.2, 3.4, () => this.tone({ type: 'sine', f: 1568 + Math.random() * 1200, a: 0.002, d: 0.8, g: 0.006, dest: this.ambBus, pan: Math.random() * 1.6 - 0.8 }));
      this.every(6, 11, () => this.tone({ type: 'sine', f: 330, f2: 300, a: 0.04, d: 0.6, g: 0.006, dest: this.ambBus, pan: 0.5 }));
    } else if (id === 'moat') {
      // water lapping the walls, a swan hissing, the drawbridge chains clanking up
      this.loopNoise('lowpass', 380, 0.6, 0.03, { rate: 0.18, depth: 0.02, target: 'gain' });
      this.every(10, 18, () => this.noiseHit({ type: 'highpass', f: 2200, q: 0.6, a: 0.05, d: 0.5, g: 0.01, dest: this.ambBus, pan: 0.5 }));
      this.every(16, 26, () => {
        const t = this.ctx.currentTime;
        for (let k = 0; k < 8; k++) this.noiseHit({ t: t + k * 0.22, type: 'bandpass', f: 2600, q: 4, a: 0.001, d: 0.08, g: 0.01, dest: this.ambBus, pan: -0.5 });
      });
    } else if (id === 'greathall') {
      // the fire crackling, a busy hall, a lute playing somewhere
      this.loopNoise('lowpass', 260, 0.6, 0.025, { rate: 0.4, depth: 0.015, target: 'gain' });
      this.every(0.15, 0.6, () => this.noiseHit({ type: 'highpass', f: 2400, q: 0.5, a: 0.001, d: 0.03, g: 0.012, dest: this.ambBus, pan: -0.3 }));
      const lute = [294, 370, 440, 587, 440, 370, 330, 0];
      let i = 0;
      this.every(0.42, 0.43, () => {
        const f = lute[i++ % lute.length];
        if (f) this.tone({ type: 'triangle', f, a: 0.003, d: 0.5, g: 0.005, dest: this.ambBus, pan: 0.4 });
      });
    } else if (id === 'battlements') {
      // a night wind round the towers, braziers roaring, a tune from the banquet up top
      this.loopNoise('bandpass', 520, 0.5, 0.025, { rate: 0.1, depth: 0.02, target: 'gain' });
      this.loopNoise('lowpass', 160, 0.8, 0.012, { rate: 2, depth: 0.006, target: 'gain' });
      const tune = [392, 494, 587, 523, 494, 440, 392, 0];
      let i = 0;
      this.every(0.5, 0.51, () => {
        const f = tune[i++ % tune.length];
        if (f) this.tone({ type: 'square', f, a: 0.02, d: 0.42, g: 0.003, dest: this.ambBus });
      });
    } else if (id === 'redroad') {
      // a dawn wind over the plain, a road train rumbling past, crows calling
      this.loopNoise('lowpass', 420, 0.5, 0.025, { rate: 0.08, depth: 0.015, target: 'gain' });
      this.every(14, 24, () => this.tone({ type: 'sawtooth', f: 70, f2: 50, a: 1.5, d: 3, g: 0.008, dest: this.ambBus }));
      this.every(5, 10, () => {
        const t = this.ctx.currentTime;
        for (let k = 0; k < 3; k++) this.tone({ t: t + k * 0.45, type: 'sawtooth', f: 420, f2: 300, a: 0.02, d: 0.35, g: 0.004, dest: this.ambBus, pan: 0.5 });
      });
    } else if (id === 'billabong') {
      // still water, frogs, a kookaburra laughing in the gums
      this.loopNoise('lowpass', 300, 0.6, 0.02, { rate: 0.15, depth: 0.01, target: 'gain' });
      this.every(0.4, 1.4, () => this.tone({ type: 'square', f: 600 + Math.random() * 200, a: 0.002, d: 0.06, g: 0.003, dest: this.ambBus, pan: Math.random() * 1.6 - 0.8 }));
      this.every(12, 22, () => {
        const t = this.ctx.currentTime;
        for (let k = 0; k < 10; k++) this.tone({ t: t + k * 0.12, type: 'triangle', f: 700 + (k % 3) * 220, a: 0.005, d: 0.1, g: 0.006, dest: this.ambBus, pan: -0.5 });
      });
    } else if (id === 'termites') {
      // the noon heat: cicadas shrilling, a hot wind, flies
      this.loopNoise('bandpass', 5200, 8, 0.012, { rate: 6, depth: 0.008, target: 'gain' });
      this.loopNoise('lowpass', 500, 0.5, 0.02, { rate: 0.1, depth: 0.012, target: 'gain' });
      this.every(3, 7, () => this.tone({ type: 'sawtooth', f: 220, f2: 240, a: 0.1, d: 0.8, g: 0.002, dest: this.ambBus, pan: Math.random() * 1.6 - 0.8 }));
    } else if (id === 'cattlestation') {
      // the windpump creaking, cattle lowing, galahs squawking
      this.loopNoise('lowpass', 500, 0.5, 0.02, { rate: 0.12, depth: 0.012, target: 'gain' });
      this.every(2.6, 2.7, () => this.tone({ type: 'sawtooth', f: 900, f2: 700, a: 0.08, d: 0.4, g: 0.002, dest: this.ambBus, pan: 0.4 }));
      this.every(8, 15, () => this.tone({ type: 'sawtooth', f: 140, f2: 110, a: 0.3, d: 1.4, g: 0.006, dest: this.ambBus, pan: -0.4 }));
      this.every(4, 9, () => this.noiseHit({ type: 'bandpass', f: 2600, q: 3, a: 0.01, d: 0.18, g: 0.012, dest: this.ambBus, pan: Math.random() * 1.6 - 0.8 }));
    } else if (id === 'duststorm') {
      // a roaring gale full of sand, gusts and flapping canvas
      this.loopNoise('bandpass', 700, 0.4, 0.06, { rate: 0.2, depth: 0.04, target: 'gain' });
      this.loopNoise('highpass', 3000, 0.4, 0.02, { rate: 0.5, depth: 0.015, target: 'gain' });
      this.every(2, 5, () => this.noiseHit({ type: 'lowpass', f: 400, q: 0.6, a: 0.3, d: 1.2, g: 0.04, dest: this.ambBus, pan: Math.random() * 1.4 - 0.7 }));
      this.every(0.6, 1.8, () => this.noiseHit({ type: 'bandpass', f: 1200, q: 2, a: 0.002, d: 0.05, g: 0.012, dest: this.ambBus, pan: 0.5 }));
    } else if (id === 'bigsky') {
      // a still night, crickets, the campfire popping, a guitar at the camp
      this.loopNoise('lowpass', 220, 0.6, 0.012, { rate: 0.05, depth: 0.006, target: 'gain' });
      this.every(0.3, 0.32, () => this.tone({ type: 'sine', f: 4200, a: 0.002, d: 0.04, g: 0.003, dest: this.ambBus, pan: -0.5 }));
      this.every(0.2, 0.9, () => this.noiseHit({ type: 'highpass', f: 2600, q: 0.5, a: 0.001, d: 0.03, g: 0.01, dest: this.ambBus, pan: 0.3 }));
      const strum = [196, 247, 294, 392, 0, 220, 262, 330, 0, 0];
      let i = 0;
      this.every(0.55, 0.56, () => {
        const f = strum[i++ % strum.length];
        if (f) this.tone({ type: 'triangle', f, a: 0.004, d: 1.2, g: 0.004, dest: this.ambBus, pan: 0.4 });
      });
    } else if (id === 'atoll') {
      // gentle surf on the reef, palm fronds clattering, terns
      this.loopNoise('lowpass', 700, 0.5, 0.04, { rate: 0.12, depth: 0.03, target: 'gain' });
      this.every(2, 5, () => this.noiseHit({ type: 'highpass', f: 2400, q: 0.5, a: 0.02, d: 0.3, g: 0.008, dest: this.ambBus, pan: Math.random() * 1.6 - 0.8 }));
      this.every(4, 8, () => this.bird());
    } else if (id === 'outrigger') {
      // log drums on the beach, the crowd cheering, paddles splashing
      this.loopNoise('bandpass', 900, 0.5, 0.02, { rate: 0.3, depth: 0.014, target: 'gain' });
      const beat = [1, 0, 1, 1, 0, 1, 0, 1];
      let i = 0;
      this.every(0.2, 0.21, () => {
        if (beat[i++ % beat.length]) this.tone({ type: 'sine', f: i % 4 ? 110 : 82, f2: 60, a: 0.002, d: 0.18, g: 0.02, dest: this.ambBus });
      });
      this.every(0.5, 0.9, () => this.noiseHit({ type: 'bandpass', f: 1500, q: 1, a: 0.005, d: 0.12, g: 0.01, dest: this.ambBus, pan: 0.5 }));
    } else if (id === 'volcanolagoon') {
      // a deep rumble far down, steam hissing, parrots squawking
      this.loopNoise('lowpass', 90, 0.8, 0.03, { rate: 0.05, depth: 0.015, target: 'gain' });
      this.every(4, 9, () => this.noiseHit({ type: 'highpass', f: 3200, q: 0.5, a: 0.1, d: 1.2, g: 0.01, dest: this.ambBus, pan: Math.random() * 1.4 - 0.7 }));
      this.every(3, 7, () => this.tone({ type: 'sawtooth', f: 1100, f2: 800, a: 0.01, d: 0.18, g: 0.004, dest: this.ambBus }));
    } else if (id === 'turtlebeach') {
      // slow waves washing up and back, a soft evening breeze
      this.loopNoise('lowpass', 600, 0.5, 0.05, { rate: 0.1, depth: 0.04, target: 'gain' });
      this.every(6, 10, () => this.noiseHit({ type: 'lowpass', f: 900, q: 0.5, a: 0.8, d: 2, g: 0.03, dest: this.ambBus, pan: -0.3 }));
      this.every(7, 13, () => this.bird());
    } else if (id === 'stiltmarket') {
      // water slapping the stilts, a busy market, a little string band
      this.loopNoise('lowpass', 340, 0.6, 0.025, { rate: 0.25, depth: 0.012, target: 'gain' });
      this.loopNoise('bandpass', 1000, 0.5, 0.015, { rate: 0.4, depth: 0.01, target: 'gain' });
      const tune = [440, 554, 659, 554, 494, 587, 554, 0];
      let i = 0;
      this.every(0.34, 0.35, () => {
        const f = tune[i++ % tune.length];
        if (f) this.tone({ type: 'triangle', f, a: 0.003, d: 0.3, g: 0.005, dest: this.ambBus, pan: 0.4 });
      });
    } else if (id === 'lastlight') {
      // a big slow sea against the rocks, the wind on the headland, boat horns
      this.loopNoise('lowpass', 420, 0.5, 0.045, { rate: 0.08, depth: 0.03, target: 'gain' });
      this.loopNoise('bandpass', 600, 0.6, 0.015, { rate: 0.15, depth: 0.01, target: 'gain' });
      this.every(9, 16, () => this.tone({ type: 'sawtooth', f: 147, a: 0.2, d: 1.6, g: 0.005, dest: this.ambBus }));
    } else if (id === 'fairgates') {
      // a crowd at the gates, a barker calling, the rides humming beyond
      this.loopNoise('bandpass', 900, 0.5, 0.025, { rate: 0.3, depth: 0.014, target: 'gain' });
      this.loopNoise('lowpass', 200, 0.6, 0.012, { rate: 0.5, depth: 0.006, target: 'gain' });
      this.every(5, 10, () => this.tone({ type: 'triangle', f: 880, f2: 1320, a: 0.01, d: 0.25, g: 0.004, dest: this.ambBus, pan: 0.5 }));
    } else if (id === 'gallopers') {
      // the fair organ wheezing out a waltz, the steam engine chuffing
      this.loopNoise('lowpass', 300, 0.6, 0.015, { rate: 1.5, depth: 0.01, target: 'gain' });
      const waltz = [392, 494, 587, 587, 494, 440, 392, 330, 392];
      let i = 0;
      this.every(0.36, 0.37, () => {
        const f = waltz[i++ % waltz.length];
        this.tone({ type: 'square', f, a: 0.01, d: 0.3, g: 0.003, dest: this.ambBus });
        if (i % 3 === 1) this.tone({ type: 'triangle', f: f / 2, a: 0.01, d: 0.3, g: 0.004, dest: this.ambBus });
      });
    } else if (id === 'bigtop') {
      // a brass band warming up inside the tent, laughter, a slide whistle
      this.loopNoise('bandpass', 700, 0.5, 0.018, { rate: 0.2, depth: 0.01, target: 'gain' });
      this.every(3, 7, () => this.tone({ type: 'sine', f: 600, f2: 1400, a: 0.05, d: 0.6, g: 0.005, dest: this.ambBus, pan: -0.4 }));
      this.every(6, 12, () => {
        const t = this.ctx.currentTime;
        [262, 330, 392, 523].forEach((f, k) => this.tone({ t: t + k * 0.15, type: 'sawtooth', f, a: 0.01, d: 0.2, g: 0.003, dest: this.ambBus }));
      });
    } else if (id === 'coaster') {
      // the chain clanking up the lift hill, the cars roaring down, screams
      this.loopNoise('lowpass', 400, 0.5, 0.02, { rate: 0.1, depth: 0.012, target: 'gain' });
      this.every(0.12, 0.13, () => this.noiseHit({ type: 'bandpass', f: 1800, q: 4, a: 0.001, d: 0.03, g: 0.004, dest: this.ambBus, pan: -0.5 }));
      this.every(8, 14, () => {
        this.noiseHit({ type: 'lowpass', f: 300, q: 0.6, a: 0.4, d: 2, g: 0.05, dest: this.ambBus });
        this.tone({ type: 'sine', f: 900, f2: 1300, a: 0.2, d: 1.2, g: 0.003, dest: this.ambBus, pan: 0.5 });
      });
    } else if (id === 'mirrormaze') {
      // a wobbly funhouse tune, neon buzzing, footsteps echoing
      this.loopNoise('bandpass', 120, 6, 0.008, { rate: 8, depth: 0.004, target: 'gain' });
      const tune = [523, 494, 466, 440, 0, 392, 415, 440];
      let i = 0;
      this.every(0.4, 0.41, () => {
        const f = tune[i++ % tune.length];
        if (f) this.tone({ type: 'sine', f, f2: f * 0.97, a: 0.02, d: 0.35, g: 0.005, dest: this.ambBus });
      });
    } else if (id === 'fireworknight') {
      // the sea under the pier, the crowd, rockets whooshing and booming far off
      this.loopNoise('lowpass', 420, 0.5, 0.03, { rate: 0.1, depth: 0.02, target: 'gain' });
      this.loopNoise('bandpass', 900, 0.5, 0.012, { rate: 0.3, depth: 0.008, target: 'gain' });
      this.every(3, 7, () => {
        const t = this.ctx.currentTime;
        this.noiseHit({ t, type: 'highpass', f: 1600, q: 0.5, a: 0.4, d: 0.5, g: 0.008, dest: this.ambBus });
        this.noiseHit({ t: t + 1, type: 'lowpass', f: 160, q: 0.8, a: 0.005, d: 1.2, g: 0.05, dest: this.ambBus, pan: Math.random() * 1.2 - 0.6 });
      });
    } else if (id === 'countrylane') {
      // birdsong in the hedges, a cockerel, the bicycle ticking as it freewheels
      this.loopNoise('bandpass', 2600, 1.2, 0.006, { rate: 0.4, depth: 0.004, target: 'gain' });
      this.every(1.5, 4, () => this.tone({ type: 'sine', f: 2600 + Math.random() * 900, f2: 3400, a: 0.01, d: 0.12, g: 0.003, dest: this.ambBus, pan: Math.random() - 0.5 }));
      this.every(14, 24, () => this.tone({ type: 'sawtooth', f: 620, f2: 420, a: 0.05, d: 0.9, g: 0.002, dest: this.ambBus, pan: -0.6 }));
      this.every(0.09, 0.1, () => this.noiseHit({ type: 'bandpass', f: 4200, q: 6, a: 0.001, d: 0.015, g: 0.0015, dest: this.ambBus }));
    } else if (id === 'villagerace') {
      // the crowd cheering, cowbells, the man with the megaphone
      this.loopNoise('bandpass', 900, 0.5, 0.028, { rate: 0.4, depth: 0.016, target: 'gain' });
      this.every(0.6, 1.6, () => this.tone({ type: 'triangle', f: 1180 + Math.random() * 200, a: 0.002, d: 0.3, g: 0.004, dest: this.ambBus, pan: Math.random() * 1.4 - 0.7 }));
      this.every(6, 11, () => this.noiseHit({ type: 'bandpass', f: 1200, q: 2, a: 0.05, d: 0.8, g: 0.01, dest: this.ambBus, pan: 0.4 }));
    } else if (id === 'sunflowers') {
      // cicadas in the heat, bees humming, a warm wind through the stalks
      this.loopNoise('bandpass', 5200, 4, 0.006, { rate: 9, depth: 0.004, target: 'gain' });
      this.loopNoise('bandpass', 220, 6, 0.006, { rate: 0.7, depth: 0.004, target: 'gain' });
      this.loopNoise('lowpass', 600, 0.5, 0.012, { rate: 0.12, depth: 0.008, target: 'gain' });
      this.every(0.09, 0.1, () => this.noiseHit({ type: 'bandpass', f: 4200, q: 6, a: 0.001, d: 0.015, g: 0.0012, dest: this.ambBus }));
    } else if (id === 'foresttrail') {
      // wind high in the pines, a woodpecker, a stream somewhere below
      this.loopNoise('lowpass', 700, 0.5, 0.022, { rate: 0.08, depth: 0.014, target: 'gain' });
      this.loopNoise('bandpass', 1800, 0.8, 0.005, { rate: 0.3, depth: 0.003, target: 'gain' });
      this.every(6, 12, () => {
        const t = this.ctx.currentTime;
        for (let k = 0; k < 8; k++) this.noiseHit({ t: t + k * 0.06, type: 'bandpass', f: 1400, q: 5, a: 0.001, d: 0.03, g: 0.008, dest: this.ambBus, pan: 0.6 });
      });
    } else if (id === 'coastroad') {
      // the motorbike puttering, gulls, the sea below the cliffs
      this.loopNoise('lowpass', 420, 0.5, 0.03, { rate: 0.09, depth: 0.02, target: 'gain' });
      this.every(0.075, 0.08, () => this.noiseHit({ type: 'lowpass', f: 150, q: 1.2, a: 0.002, d: 0.05, g: 0.016, dest: this.ambBus }));
      this.every(5, 10, () => this.tone({ type: 'sine', f: 1500, f2: 1100, a: 0.02, d: 0.35, g: 0.003, dest: this.ambBus, pan: Math.random() - 0.5 }));
    } else if (id === 'drivein') {
      // the motorbike ticking over, crickets, the film's soundtrack from a hundred car speakers
      this.every(0.075, 0.08, () => this.noiseHit({ type: 'lowpass', f: 140, q: 1.2, a: 0.002, d: 0.05, g: 0.012, dest: this.ambBus }));
      this.every(0.5, 0.9, () => this.tone({ type: 'sine', f: 4400, a: 0.002, d: 0.05, g: 0.0025, dest: this.ambBus, pan: Math.random() - 0.5 }));
      const tune = [392, 440, 494, 523, 494, 440, 392, 330];
      let i = 0;
      this.every(0.6, 0.61, () => this.tone({ type: 'triangle', f: tune[i++ % tune.length], a: 0.04, d: 0.5, g: 0.003, dest: this.ambBus, pan: -0.3 }));
    } else if (['harbourdive', 'kelpforest', 'coralreef', 'shipwreck', 'whalesong', 'deepstation'].includes(id)) {
      // under the sea: a deep hush, the propeller, bubbles blipping up, and per place something else
      const deep = id === 'whalesong' || id === 'deepstation';
      this.loopNoise('lowpass', deep ? 180 : 260, 0.7, deep ? 0.07 : 0.06, { rate: 0.08, depth: 0.03, target: 'gain' });
      this.every(0.09, 0.1, () => this.noiseHit({ type: 'lowpass', f: 120, q: 1.4, a: 0.002, d: 0.06, g: 0.008, dest: this.ambBus }));
      this.every(0.4, 1.4, () => {
        const f = 500 + Math.random() * 700;
        this.tone({ type: 'sine', f, f2: f * 1.8, a: 0.004, d: 0.07, g: 0.006, dest: this.ambBus, pan: Math.random() - 0.5 });
      });
      if (id === 'harbourdive') this.every(6, 12, () => this.tone({ type: 'sine', f: 70, f2: 64, a: 0.4, d: 1.6, g: 0.01, dest: this.ambBus }));
      if (id === 'kelpforest') this.every(2, 5, () => this.noiseHit({ type: 'bandpass', f: 340, q: 4, a: 0.3, d: 0.9, g: 0.012, dest: this.ambBus, pan: Math.random() - 0.5 }));
      if (id === 'coralreef') this.every(0.3, 0.9, () => this.noiseHit({ type: 'highpass', f: 5000, q: 1, d: 0.02, g: 0.006, dest: this.ambBus, pan: Math.random() * 1.6 - 0.8 }));
      if (id === 'shipwreck') this.every(5, 10, () => this.tone({ type: 'triangle', f: 110, f2: 98, a: 0.3, d: 1.2, g: 0.006, dest: this.ambBus, pan: -0.4 }));
      if (id === 'whalesong') this.every(4, 9, () => {
        const f = 180 + Math.random() * 160;
        this.tone({ type: 'sine', f, f2: f * (Math.random() < 0.5 ? 1.6 : 0.6), a: 0.6, d: 2.4, g: 0.02, dest: this.ambBus, pan: Math.random() - 0.5 });
      });
      if (id === 'deepstation') this.every(3.5, 3.6, () => this.tone({ type: 'sine', f: 1320, a: 0.005, d: 1.4, g: 0.008, dest: this.ambBus, pan: 0.3 }));
    } else if (['launchpad', 'cloudtops', 'spacestation', 'asteroids', 'moonplain', 'moonbase'].includes(id)) {
      // the rocket's low rumble under everything, then per place the pad, the wind, or the hush of space
      const space = id !== 'launchpad' && id !== 'cloudtops';
      this.loopNoise('lowpass', space ? 110 : 200, 0.8, space ? 0.04 : 0.06, { rate: 0.1, depth: 0.02, target: 'gain' });
      if (id === 'launchpad') {
        this.loopNoise('highpass', 3000, 0.7, 0.012, { rate: 0.3, depth: 0.008, target: 'gain' });
        this.every(5, 9, () => this.tone({ type: 'square', f: 880, a: 0.005, d: 0.12, g: 0.004, dest: this.ambBus, pan: -0.4 }));
      }
      if (id === 'cloudtops') this.loopNoise('bandpass', 700, 0.8, 0.03, { rate: 0.15, depth: 0.02, target: 'gain' });
      if (id === 'spacestation') this.every(2.5, 4, () => this.tone({ type: 'sine', f: 1760, f2: 1660, a: 0.01, d: 0.3, g: 0.004, dest: this.ambBus, pan: 0.4 }));
      if (id === 'asteroids') this.every(2, 5, () => this.noiseHit({ type: 'lowpass', f: 300, q: 1.5, a: 0.01, d: 0.4, g: 0.012, dest: this.ambBus, pan: Math.random() * 1.6 - 0.8 }));
      if (id === 'moonplain') this.every(4, 8, () => {
        const f = 660 + Math.random() * 440;
        this.tone({ type: 'sine', f, a: 0.3, d: 2, g: 0.004, dest: this.ambBus, pan: Math.random() - 0.5 });
      });
      if (id === 'moonbase') this.every(1.2, 1.25, () => this.tone({ type: 'triangle', f: 990, a: 0.004, d: 0.2, g: 0.004, dest: this.ambBus, pan: 0.3 }));
    } else if (['fernvalley', 'herdplain', 'tarpits', 'rivercrossing', 'eggnest', 'volcanosunset'].includes(id)) {
      // the valley: warm air, insects, the herd calling from far off, and per place something else
      this.loopNoise('lowpass', 500, 0.6, 0.04, { rate: 0.1, depth: 0.02, target: 'gain' });
      this.every(5, 11, () => {
        const f = 90 + Math.random() * 60;
        this.tone({ type: 'sawtooth', f, f2: f * 0.7, a: 0.4, d: 1.8, g: 0.006, dest: this.ambBus, pan: Math.random() - 0.5 });
      });
      if (id === 'fernvalley') this.every(0.8, 2.5, () => this.bird());
      if (id === 'herdplain') this.every(0.2, 0.5, () => this.noiseHit({ type: 'highpass', f: 6000, q: 1, d: 0.03, g: 0.004, dest: this.ambBus, pan: Math.random() * 1.6 - 0.8 }));
      if (id === 'tarpits') this.every(1, 3, () => this.tone({ type: 'sine', f: 120, f2: 260, a: 0.01, d: 0.12, g: 0.012, dest: this.ambBus, pan: Math.random() - 0.5 }));
      if (id === 'rivercrossing') this.loopNoise('bandpass', 900, 0.7, 0.03, { rate: 0.5, depth: 0.015, target: 'gain' });
      if (id === 'eggnest') this.every(3, 6, () => this.noiseHit({ type: 'bandpass', f: 2400, q: 6, d: 0.05, g: 0.01, dest: this.ambBus, pan: 0.2 }));
      if (id === 'volcanosunset') {
        this.loopNoise('lowpass', 90, 0.9, 0.05, { rate: 0.06, depth: 0.03, target: 'gain' });
        this.every(1.5, 4, () => this.noiseHit({ type: 'highpass', f: 3000, q: 1, d: 0.4, g: 0.006, dest: this.ambBus, pan: -0.5 }));
      }
    } else if (['lollipopwood', 'chocolateriver', 'gingerbread', 'cottoncandy', 'gummycave', 'cakecastle'].includes(id)) {
      // Candy Land: a soft breeze, little sugar chimes, and per place something else
      this.loopNoise('lowpass', 700, 0.6, 0.035, { rate: 0.12, depth: 0.02, target: 'gain' });
      const chime = [1047, 1175, 1319, 1568, 1760];
      this.every(1.5, 4, () => this.tone({ type: 'sine', f: chime[Math.floor(Math.random() * chime.length)], a: 0.005, d: 0.8, g: 0.004, dest: this.ambBus, pan: Math.random() - 0.5 }));
      if (id === 'lollipopwood') this.every(1.2, 4, () => this.bird());
      if (id === 'chocolateriver') this.loopNoise('lowpass', 320, 0.8, 0.04, { rate: 0.3, depth: 0.015, target: 'gain' });
      if (id === 'gingerbread') this.every(4, 8, () => this.tone({ type: 'triangle', f: 1568, a: 0.003, d: 0.6, g: 0.006, dest: this.ambBus, pan: -0.3 }));
      if (id === 'cottoncandy') this.loopNoise('bandpass', 1200, 0.6, 0.02, { rate: 0.2, depth: 0.012, target: 'gain' });
      if (id === 'gummycave') this.every(1, 3, () => {
        const f = 300 + Math.random() * 300;
        this.tone({ type: 'sine', f, f2: f * 1.5, a: 0.01, d: 0.15, g: 0.008, dest: this.ambBus, pan: Math.random() - 0.5 });
      });
      if (id === 'cakecastle') {
        const tune = [523, 523, 587, 523, 698, 659];
        let i = 0;
        this.every(0.7, 0.71, () => this.tone({ type: 'triangle', f: tune[i++ % tune.length], a: 0.03, d: 0.5, g: 0.003, dest: this.ambBus, pan: 0.3 }));
      }
    } else if (['pumpkinpatch', 'crookedlane', 'oldhouse', 'attic', 'sockyard', 'lanternparty'].includes(id)) {
      // Haunted Hill: an autumn wind, crickets out of doors, an owl, creaks and a far-off party
      const inside = id === 'oldhouse' || id === 'attic';
      this.loopNoise('lowpass', inside ? 260 : 520, 0.7, inside ? 0.03 : 0.05, { rate: 0.1, depth: 0.03, target: 'gain' });
      if (!inside) this.loopNoise('bandpass', 4200, 10, 0.02, { rate: 6, depth: 0.015, target: 'gain' });
      if (id === 'pumpkinpatch') this.every(4, 9, () => this.tone({ type: 'square', f: 520, f2: 380, a: 0.01, d: 0.25, g: 0.006, dest: this.ambBus, pan: 0.4 }));
      if (id === 'crookedlane' || inside) this.every(5, 11, () => this.tone({ type: 'sawtooth', f: 180, f2: 140, a: 0.2, d: 0.5, g: 0.004, dest: this.ambBus, pan: Math.random() - 0.5 }));
      if (id === 'oldhouse') {
        const tune = [440, 523, 494, 392, 440];
        let i = 0;
        this.every(0.9, 0.91, () => this.tone({ type: 'triangle', f: tune[i++ % tune.length], a: 0.02, d: 0.7, g: 0.003, dest: this.ambBus, pan: -0.4 }));
      }
      if (id === 'sockyard' || id === 'pumpkinpatch') {
        this.every(9, 16, () => {
          const t = this.ctx.currentTime;
          this.tone({ t, f: 400, f2: 370, a: 0.05, d: 0.4, g: 0.018, dest: this.ambBus });
          this.tone({ t: t + 0.55, f: 390, f2: 360, a: 0.05, d: 0.6, g: 0.018, dest: this.ambBus });
        });
      }
      if (id === 'lanternparty') this.every(0.5, 0.51, () => this.noiseHit({ type: 'lowpass', f: 180, q: 2, a: 0.002, d: 0.12, g: 0.016, dest: this.ambBus, pan: -0.3 }));
    } else if (['toyshelf', 'trainset', 'blockcity', 'dollhouse', 'underbed', 'nightlight'].includes(id)) {
      // the giant bedroom: a quiet room hum, a clock ticking somewhere, and per place the toys
      const dark = id === 'underbed' || id === 'nightlight';
      this.loopNoise('lowpass', dark ? 220 : 400, 0.6, dark ? 0.03 : 0.025, { rate: 0.08, depth: 0.01, target: 'gain' });
      this.every(1, 1.01, () => this.noiseHit({ type: 'highpass', f: 4000, q: 2, d: 0.015, g: 0.005, dest: this.ambBus, pan: -0.5 }));
      if (id === 'toyshelf') this.every(1.5, 5, () => this.bird());
      if (id === 'trainset') this.every(0.25, 0.26, () => this.noiseHit({ type: 'bandpass', f: 1400, q: 5, d: 0.03, g: 0.006, dest: this.ambBus, pan: 0.3 }));
      if (id === 'blockcity') this.every(3, 7, () => this.tone({ type: 'square', f: 660, f2: 550, a: 0.005, d: 0.2, g: 0.004, dest: this.ambBus, pan: Math.random() - 0.5 }));
      if (id === 'dollhouse') {
        const tune = [784, 659, 523, 659, 784, 1047];
        let i = 0;
        this.every(0.5, 0.51, () => this.tone({ type: 'sine', f: tune[i++ % tune.length], a: 0.005, d: 0.4, g: 0.003, dest: this.ambBus, pan: 0.4 }));
      }
      if (id === 'underbed') this.every(6, 12, () => this.tone({ type: 'sine', f: 140, f2: 180, a: 0.3, d: 0.8, g: 0.006, dest: this.ambBus }));
      if (id === 'nightlight') this.every(0.5, 0.51, () => this.noiseHit({ type: 'lowpass', f: 160, q: 2, a: 0.002, d: 0.12, g: 0.02, dest: this.ambBus, pan: 0.3 }));
    } else if (id === 'kites') {
      // a sea wind, kites humming and rattling on their strings, people laughing
      this.loopNoise('lowpass', 600, 0.6, 0.06, { rate: 0.12, depth: 0.04, target: 'gain' });
      this.loopNoise('bandpass', 220, 6, 0.02, { rate: 3, depth: 0.012, target: 'gain' });
      this.every(1.5, 4, () => this.noiseHit({ type: 'bandpass', f: 1600, q: 3, d: 0.15, g: 0.02, dest: this.ambBus, pan: Math.random() * 1.6 - 0.8 }));
      this.every(3, 6, () => this.bird());
    } else if (id === 'birchwood') {
      // the hush after snow: a little wind, snow sliding off a branch, a woodpecker
      this.loopNoise('lowpass', 380, 0.5, 0.03, { rate: 0.05, depth: 140, target: 'freq' });
      this.every(5, 10, () => this.noiseHit({ type: 'lowpass', f: 900, q: 0.5, a: 0.05, d: 0.6, g: 0.03, dest: this.ambBus, pan: Math.random() * 1.4 - 0.7 }));
      this.every(9, 16, () => {
        const t = this.ctx.currentTime;
        for (let k = 0; k < 12; k++) this.noiseHit({ t: t + k * 0.05, f: 1400, q: 5, d: 0.02, g: 0.03, dest: this.ambBus, pan: 0.5 });
      });
    } else if (id === 'icelake') {
      // skates hissing on the ice, children shouting far off, the ice booming now and then
      this.loopNoise('highpass', 3000, 0.4, 0.02, { rate: 0.6, depth: 0.015, target: 'gain' });
      this.loopNoise('bandpass', 800, 0.8, 0.025, { rate: 0.2, depth: 200, target: 'freq' });
      this.every(8, 16, () => this.tone({ type: 'sine', f: 180, f2: 60, a: 0.01, d: 1.2, g: 0.03, dest: this.ambBus }));
    } else if (id === 'tundra') {
      // a cold wind over open snow, reindeer bells, and the fire crackling at the camp
      this.loopNoise('bandpass', 560, 3, 0.06, { rate: 0.06, depth: 220, target: 'freq' });
      this.every(1.5, 4, () => {
        const t = this.ctx.currentTime;
        for (let k = 0; k < 3; k++) this.tone({ t: t + k * 0.14, type: 'triangle', f: 1500 + Math.random() * 300, d: 0.25, g: 0.006, dest: this.ambBus });
      });
      this.every(0.3, 1.2, () => this.noiseHit({ f: 3000, q: 2, d: 0.02, g: 0.012, dest: this.ambBus, pan: -0.3 }));
    } else if (id === 'skihill') {
      // the lift humming and clanking over each tower, skis carving past
      this.loopNoise('lowpass', 140, 0.6, 0.04);
      this.every(3, 5, () => this.tone({ type: 'square', f: 90, f2: 70, d: 0.08, g: 0.01, dest: this.ambBus }));
      this.every(4, 9, () => this.noiseHit({ type: 'highpass', f: 2200, q: 0.5, a: 0.2, d: 0.6, g: 0.025, dest: this.ambBus, pan: Math.random() * 1.4 - 0.7 }));
    } else if (id === 'sculptures') {
      // a hushed crowd, and a glass harmonica somewhere among the ice
      this.loopNoise('bandpass', 600, 0.8, 0.025, { rate: 0.1, depth: 150, target: 'freq' });
      this.every(1.4, 3, () => {
        const f = [784, 880, 988, 1175, 1319][Math.floor(Math.random() * 5)];
        this.tone({ type: 'sine', f, a: 0.15, d: 1.6, g: 0.008, dest: this.ambBus });
      });
    } else if (id === 'square') {
      // the crowd in the square, bells from the church, and carols carried on the cold
      this.loopNoise('bandpass', 700, 0.8, 0.05, { rate: 0.2, depth: 200, target: 'freq' });
      this.every(10, 18, () => {
        const t = this.ctx.currentTime;
        [659, 587, 523, 392].forEach((f, k) => this.tone({ t: t + k * 0.6, type: 'sine', f, d: 2.4, g: 0.012, dest: this.ambBus }));
      });
      const carol = [67, 67, 69, 67, 72, 71, 0, 0, 67, 67, 69, 67, 74, 72, 0, 0];
      let i = 0;
      this.every(0.42, 0.43, () => {
        const n = carol[i++ % carol.length];
        if (!n) return;
        this.tone({ type: 'triangle', f: 440 * Math.pow(2, (n - 69) / 12), a: 0.06, d: 0.4, g: 0.005, dest: this.ambBus });
      });
    } else if (id === 'pasture') {
      // cowbells all over the hillside, near and far, and larks
      this.loopNoise('lowpass', 460, 0.5, 0.035, { rate: 0.07, depth: 180, target: 'freq' });
      this.every(0.5, 1.6, () => {
        const t = this.ctx.currentTime;
        const f = 900 + Math.random() * 700;
        const g = 0.004 + Math.random() * 0.01;
        for (let k = 0; k < 1 + Math.floor(Math.random() * 3); k++) {
          this.tone({ t: t + k * 0.22, type: 'triangle', f, d: 0.35, g, dest: this.ambBus });
          this.tone({ t: t + k * 0.22, type: 'sine', f: f * 2.76, d: 0.2, g: g * 0.5, dest: this.ambBus });
        }
      });
      this.every(2, 5, () => this.bird());
    } else if (id === 'cliffpath') {
      // the waterfall roaring across the gorge, wind on the rock, choughs calling
      this.loopNoise('bandpass', 700, 0.5, 0.09, { rate: 0.2, depth: 160, target: 'freq' });
      this.loopNoise('lowpass', 200, 0.6, 0.06);
      this.every(5, 10, () => {
        const t = this.ctx.currentTime;
        this.tone({ t, f: 2200, f2: 1700, a: 0.01, d: 0.18, g: 0.014, dest: this.ambBus });
        this.tone({ t: t + 0.25, f: 2300, f2: 1800, a: 0.01, d: 0.16, g: 0.01, dest: this.ambBus });
      });
    } else if (id === 'lake') {
      // water lapping on the stones, a loon far out, somebody splashing
      this.loopNoise('lowpass', 520, 0.6, 0.05, { rate: 0.5, depth: 0.03, target: 'gain' });
      this.every(3, 7, () => this.bird());
      this.every(12, 22, () => {
        const t = this.ctx.currentTime;
        this.tone({ t, f: 600, f2: 900, a: 0.3, d: 1.2, g: 0.012, dest: this.ambBus });
        this.tone({ t: t + 1.6, f: 880, f2: 640, a: 0.2, d: 1.4, g: 0.01, dest: this.ambBus });
      });
      this.every(6, 12, () => this.noiseHit({ type: 'highpass', f: 1800, q: 0.5, d: 0.3, g: 0.025, dest: this.ambBus, pan: Math.random() * 1.2 - 0.6 }));
    } else if (id === 'pumpkin') {
      // a cold still morning: crows arguing over the field, a cockerel somewhere
      this.loopNoise('lowpass', 420, 0.5, 0.04, { rate: 0.06, depth: 160, target: 'freq' });
      this.every(3, 7, () => {
        const t = this.ctx.currentTime;
        const n = 2 + Math.floor(Math.random() * 2);
        for (let k = 0; k < n; k++) this.tone({ t: t + k * 0.32, type: 'sawtooth', f: 640, f2: 470, a: 0.01, d: 0.2, g: 0.01, dest: this.ambBus });
      });
      this.every(14, 24, () => {
        const t = this.ctx.currentTime;
        [520, 660, 780, 620].forEach((f, k) => this.tone({ t: t + k * 0.16, type: 'triangle', f, f2: f * 0.95, d: k === 3 ? 0.5 : 0.15, g: 0.008, dest: this.ambBus }));
      });
    } else if (id === 'mill') {
      // the race pouring through the wheel, the wheel creaking round, birds in the trees
      this.loopNoise('bandpass', 900, 0.7, 0.07, { rate: 0.3, depth: 200, target: 'freq' });
      this.loopNoise('lowpass', 260, 0.6, 0.05, { rate: 0.6, depth: 0.02, target: 'gain' });
      this.every(2.2, 3.4, () => this.tone({ type: 'sawtooth', f: 120, f2: 95, a: 0.15, d: 0.45, g: 0.008, dest: this.ambBus }));
      this.every(2, 5, () => this.bird());
    } else if (id === 'moor') {
      // wind with nothing to stop it, and a curlew far off
      this.loopNoise('bandpass', 520, 3, 0.09, { rate: 0.09, depth: 260, target: 'freq' });
      this.loopNoise('highpass', 2400, 0.4, 0.02, { rate: 0.2, depth: 0.015, target: 'gain' });
      this.every(9, 16, () => {
        const t = this.ctx.currentTime;
        this.tone({ t, f: 1300, f2: 2100, a: 0.25, d: 1.2, g: 0.016, dest: this.ambBus });
        this.tone({ t: t + 1.3, f: 1500, f2: 2300, a: 0.2, d: 0.9, g: 0.012, dest: this.ambBus });
      });
    } else if (id === 'viaduct') {
      // a breeze across the valley; now and then the train, chuffing and whistling
      this.loopNoise('lowpass', 520, 0.5, 0.05, { rate: 0.07, depth: 200, target: 'freq' });
      this.every(12, 20, () => {
        const t = this.ctx.currentTime;
        for (let k = 0; k < 10; k++) this.noiseHit({ t: t + k * 0.28, type: 'lowpass', f: 300, q: 0.8, d: 0.16, g: 0.03 * (1 - k / 14), dest: this.ambBus, pan: -0.4 + k * 0.08 });
        this.tone({ t: t + 0.6, type: 'triangle', f: 880, d: 1.1, a: 0.08, g: 0.012, dest: this.ambBus });
        this.tone({ t: t + 0.6, type: 'triangle', f: 1108, d: 1.1, a: 0.08, g: 0.01, dest: this.ambBus });
      });
      this.every(5, 10, () => this.bird());
    } else if (id === 'vineyard') {
      // the last crickets of the year, swallows, and the bell from the hill town
      this.loopNoise('bandpass', 4600, 10, 0.022, { rate: 5, depth: 0.016, target: 'gain' });
      this.loopNoise('lowpass', 360, 0.5, 0.03);
      this.every(3, 7, () => this.bird());
      this.every(16, 26, () => {
        const t = this.ctx.currentTime;
        for (let k = 0; k < 3; k++) {
          this.tone({ t: t + k * 1.6, f: 392, d: 3, a: 0.005, g: 0.016, dest: this.ambBus });
          this.tone({ t: t + k * 1.6, f: 940, d: 1.6, a: 0.005, g: 0.006, dest: this.ambBus });
        }
      });
    } else if (id === 'fair') {
      // the crowd, a fairground organ playing somewhere, and fireworks later on
      this.loopNoise('bandpass', 700, 0.8, 0.05, { rate: 0.2, depth: 200, target: 'freq' });
      this.loopNoise('lowpass', 240, 0.6, 0.04, { rate: 0.12, depth: 0.03, target: 'gain' });
      const tune = [67, 72, 76, 74, 72, 71, 72, 74, 67, 71, 74, 72, 71, 69, 67, 0];
      let i = 0;
      this.every(0.26, 0.27, () => {
        const n = tune[i++ % tune.length];
        if (!n) return;
        const f = 440 * Math.pow(2, (n - 69) / 12);
        this.tone({ type: 'square', f, d: 0.22, a: 0.01, g: 0.004, dest: this.ambBus });
        this.tone({ type: 'triangle', f: f / 2, d: 0.2, a: 0.01, g: 0.005, dest: this.ambBus });
      });
      this.every(4, 8, () => {
        const t = this.ctx.currentTime;
        this.noiseHit({ t, type: 'lowpass', f: 160, q: 0.7, d: 0.5, g: 0.07, dest: this.ambBus, pan: Math.random() * 1.2 - 0.6 });
        this.noiseHit({ t: t + 0.05, type: 'highpass', f: 3000, q: 0.5, d: 0.9, g: 0.01, dest: this.ambBus });
      });
    } else if (id === 'saltflat') {
      // nothing for miles: a soft wind, and the crust ticking as it warms
      this.loopNoise('bandpass', 480, 2, 0.05, { rate: 0.04, depth: 160, target: 'freq' });
      this.every(2, 5, () => this.noiseHit({ f: 5200, q: 6, d: 0.02, g: 0.02, dest: this.ambBus, pan: Math.random() * 1.6 - 0.8 }));
    } else if (id === 'beach') {
      // surf rolling in, and gulls
      this.loopNoise('lowpass', 700, 0.6, 0.12, { rate: 0.12, depth: 0.09, target: 'gain' });
      this.loopNoise('highpass', 2400, 0.4, 0.03, { rate: 0.12, depth: 0.025, target: 'gain' });
      this.every(4, 9, () => this.tone({ f: 1400, f2: 900, a: 0.03, d: 0.35, g: 0.025, dest: this.ambBus }));
    } else if (id === 'lagoon') {
      // water lapping at the piles, insects in the heat
      this.loopNoise('lowpass', 380, 0.6, 0.06, { rate: 0.4, depth: 0.04, target: 'gain' });
      this.loopNoise('bandpass', 5000, 9, 0.025, { rate: 5, depth: 0.02, target: 'gain' });
      this.every(3, 8, () => this.bird());
    } else if (id === 'cave') {
      // drips in a big echoing space, and the sea breathing somewhere outside
      this.loopNoise('lowpass', 200, 0.6, 0.07, { rate: 0.1, depth: 0.05, target: 'gain' });
      this.every(0.7, 2.2, () => {
        const t = this.ctx.currentTime;
        const f = 1200 + Math.random() * 1600;
        this.tone({ t, f, f2: f * 0.6, a: 0.002, d: 0.08, g: 0.03, dest: this.reverb });
      });
    } else if (id === 'village') {
      // boats creaking at their moorings, a bell, water under the boards
      this.loopNoise('lowpass', 420, 0.6, 0.06, { rate: 0.25, depth: 0.04, target: 'gain' });
      this.every(5, 10, () => this.tone({ f: 180, f2: 160, a: 0.2, d: 0.6, type: 'triangle', g: 0.012, dest: this.ambBus }));
      this.every(12, 20, () => {
        const t = this.ctx.currentTime;
        this.tone({ t, f: 880, d: 2.6, g: 0.014, dest: this.ambBus });
        this.tone({ t, f: 1320, d: 1.8, g: 0.008, dest: this.ambBus });
      });
    } else if (id === 'bonfire') {
      // the fire crackling, waves on the sand, a lighthouse that does not make a sound
      this.loopNoise('lowpass', 600, 0.6, 0.08, { rate: 0.1, depth: 0.06, target: 'gain' });
      this.every(0.15, 0.6, () => this.noiseHit({ type: 'highpass', f: 2500 + Math.random() * 3000, q: 0.7, d: 0.02, g: 0.03 + Math.random() * 0.03, dest: this.ambBus, pan: 0.2 }));
    } else if (id === 'summit') {
      // thin cold wind, and the quiet of a very big sky
      this.loopNoise('bandpass', 700, 3, 0.05, { rate: 0.05, depth: 300, target: 'freq' });
      this.every(9, 16, () => {
        const t = this.ctx.currentTime;
        this.tone({ t, f: 1568, d: 2.6, g: 0.008, dest: this.ambBus });
        this.tone({ t: t + 0.4, f: 2093, d: 2.2, g: 0.006, dest: this.ambBus });
      });
    }
    this.startMusic(stage.music);
  }

  startMusic(m) {
    const ctx = this.ctx;
    const scale = SCALES[m.scale] || SCALES.major;
    const eighth = 60 / m.bpm / 2;
    const note = (deg, oct = 0) => {
      const o = Math.floor(deg / 7);
      return m.root + scale[((deg % 7) + 7) % 7] + 12 * (o + oct);
    };
    let next = ctx.currentTime + 0.4;
    let step = 0;
    let melody = 4;
    const pattern = [0, 1, 2, 1, 3, 2, 1, 2];
    const state = { stop: false };
    const id = setInterval(() => {
      if (state.stop || !this.ctx) return;
      while (next < ctx.currentTime + 0.15) {
        const bar = Math.floor(step / 8);
        const pos = step % 8;
        const deg = m.prog[bar % m.prog.length];
        const chord = [note(deg), note(deg + 2), note(deg + 4), note(deg, 1)];
        const hum = (Math.random() - 0.5) * 0.012;
        if (pos === 0) this.pluck(note(deg, -1), next + hum, 0.75);
        if (Math.random() > 0.12 || pos === 0) this.pluck(chord[pattern[pos]] + 12, next + hum, 0.28 + Math.random() * 0.18);
        if (bar % 4 >= 2 && (pos === 2 || pos === 5 || (pos === 7 && Math.random() < 0.5))) {
          melody = Math.max(0, Math.min(11, melody + Math.floor(Math.random() * 5) - 2));
          this.pluck(note(melody, 1) + 12, next + hum + 0.01, 0.22);
        }
        next += eighth * (pos % 2 ? 0.94 : 1.06);
        step++;
      }
    }, 25);
    this.music = { id, state };
  }

  stopStage() {
    for (const t of this.timers) clearTimeout(t);
    this.timers = [];
    if (this.music) {
      clearInterval(this.music.id);
      this.music.state.stop = true;
      this.music = null;
    }
    const now = this.ctx ? this.ctx.currentTime : 0;
    for (const a of this.amb) {
      a.gain.gain.setTargetAtTime(0, now, 0.3);
      for (const n of a.nodes) {
        try {
          n.stop(now + 1.5);
        } catch {
          /* already stopped */
        }
      }
    }
    this.amb = [];
  }
}
