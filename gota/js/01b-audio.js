'use strict';
// ===== Audio engine: synthesized SFX with reverb, stereo position and a dynamic score =====
// Everything is generated in Web Audio: no sound files. Melody is an original tune in a
// Central-Asian flavoured mode (D hijaz-like), played on a plucked "dutar" voice with doira drums.
const Snd = {
  ctx: null, on: true, vol: { master: .8, sfx: .9, mus: .55 }, last: {}, intensity: 0, musicOn: false, mode: 'menu',
  init() {
    if (this.ctx || HEADLESS) { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext; const c = this.ctx = new C();
      this.comp = c.createDynamicsCompressor(); this.comp.threshold.value = -14; this.comp.knee.value = 10; this.comp.ratio.value = 4; this.comp.attack.value = .004; this.comp.release.value = .2;
      this.master = c.createGain(); this.master.gain.value = this.vol.master; this.master.connect(this.comp); this.comp.connect(c.destination);
      this.sfx = c.createGain(); this.sfx.gain.value = this.vol.sfx; this.sfx.connect(this.master);
      this.mus = c.createGain(); this.mus.gain.value = this.vol.mus * .5; this.mus.connect(this.master);
      // reverb: generated impulse (stereo, exponential decay)
      this.verb = c.createConvolver(); this.verb.buffer = this.impulse(2.4, 2.8);
      this.verbIn = c.createGain(); this.verbIn.gain.value = .5; this.verbIn.connect(this.verb);
      const vOut = c.createGain(); vOut.gain.value = .55; this.verb.connect(vOut); vOut.connect(this.master);
      this.musVerb = c.createGain(); this.musVerb.gain.value = .35; this.mus.connect(this.musVerb); this.musVerb.connect(this.verbIn);
      const len = c.sampleRate * 2; this.nb = c.createBuffer(1, len, c.sampleRate);
      const d = this.nb.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      // pink-ish noise for wind/ambience
      this.pb = c.createBuffer(1, len, c.sampleRate); const p = this.pb.getChannelData(0); let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b0 = .997 * b0 + w * .029; b1 = .985 * b1 + w * .032; b2 = .95 * b2 + w * .048; p[i] = (b0 + b1 + b2) * 2.2; }
      try { const s = JSON.parse(localStorage.getItem('toj_vol') || 'null'); if (s) { Object.assign(this.vol, s); this.applyVol(); } } catch (e) { }
    } catch (e) { this.ctx = null; }
  },
  impulse(sec, decay) {
    const c = this.ctx, n = c.sampleRate * sec, b = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay) * (i < c.sampleRate * .012 ? i / (c.sampleRate * .012) : 1); }
    return b;
  },
  applyVol() { if (!this.ctx) return; this.master.gain.value = this.on ? this.vol.master : 0; this.sfx.gain.value = this.vol.sfx; this.mus.gain.value = this.vol.mus * .5; try { localStorage.setItem('toj_vol', JSON.stringify(this.vol)); } catch (e) { } },
  toggle() { this.on = !this.on; this.applyVol(); return this.on; },
  // output chain for one sound: optional stereo pan + distance gain + reverb send
  out(pos, wet = .25, gain = 1) {
    const c = this.ctx; const g = c.createGain(); g.gain.value = gain; let node = g;
    if (pos && typeof camTarget !== 'undefined' && camTarget && c.createStereoPanner) {
      const dx = pos.x - camTarget.x, dz = pos.z - camTarget.z, d = Math.hypot(dx, dz);
      g.gain.value = gain * clamp(1.15 - d / 55, .08, 1);
      const pn = c.createStereoPanner(); pn.pan.value = clamp(dx / 38, -.85, .85); g.connect(pn); node = pn;
      wet *= 1 + clamp(d / 40, 0, 1);
    }
    node.connect(this.sfx); if (wet > 0) { const s = c.createGain(); s.gain.value = wet; node.connect(s); s.connect(this.verbIn); }
    return g;
  },
  // oscillator voice with attack/decay envelope, optional pitch slide and lowpass
  tone(f, dur, type = 'sine', vol = .2, slide = 0, at = 0, dest, o2 = {}) {
    const c = this.ctx; if (!c) return; const t = c.currentTime + at;
    const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * slide), t + dur);
    if (o2.detune) o.detune.value = o2.detune;
    if (o2.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o2.vib; lg.gain.value = f * .012; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + .1); }
    const atk = o2.atk ?? .008;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + atk); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let n = o; if (o2.lp) { const f2 = c.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.setValueAtTime(o2.lp, t); if (o2.lpEnd) f2.frequency.exponentialRampToValueAtTime(o2.lpEnd, t + dur); f2.Q.value = o2.q || .7; o.connect(f2); n = f2; }
    n.connect(g); g.connect(dest || this.sfx); o.start(t); o.stop(t + dur + .05);
  },
  noise(dur, vol, freq, ft = 'lowpass', at = 0, dest, sweep, q = 1, pink) {
    const c = this.ctx; if (!c) return; const t = c.currentTime + at;
    const s = c.createBufferSource(); s.buffer = pink ? this.pb : this.nb;
    const f = c.createBiquadFilter(); f.type = ft; f.Q.value = q; f.frequency.setValueAtTime(freq, t); if (sweep) f.frequency.exponentialRampToValueAtTime(Math.max(30, freq * sweep), t + dur);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || this.sfx); s.start(t, Math.random() * 1.2); s.stop(t + dur + .05);
  },
  // metallic ring: a few inharmonic partials (sword clash, coins, bells)
  metal(f, dur, vol, at = 0, dest) { [1, 2.76, 5.4, 8.93].forEach((m, i) => this.tone(f * m, dur * (1 - i * .18), 'sine', vol / (i + 1.3), 1, at, dest)); },
  // plucked string voice (dutar-like): bright saw through a closing lowpass
  pluck(f, dur, vol, at = 0, dest) { this.tone(f, dur, 'sawtooth', vol, 1, at, dest, { atk: .004, lp: f * 7, lpEnd: f * 1.2, q: 2 }); this.tone(f * 2, dur * .5, 'triangle', vol * .25, 1, at, dest); },
  play(n, pos) {
    if (!this.ctx || !this.on) return;
    if (pos && typeof camTarget !== 'undefined' && camTarget && dst(pos, camTarget) > 62) return;
    const now = performance.now(); if (this.last[n] && now - this.last[n] < (n === 'hit' || n === 'shoot' ? 45 : 70)) return; this.last[n] = now;
    const o = (w, g) => this.out(pos, w, g);
    switch (n) {
      case 'hit': { const d = o(.12); this.noise(.07, .35, 2400, 'bandpass', 0, d, .5, 1.4); this.metal(rand(700, 950), .18, .06, 0, d); this.tone(160, .08, 'sine', .25, .5, 0, d); break; }
      case 'blunt': { const d = o(.15); this.noise(.12, .4, 700, 'lowpass', 0, d, .3); this.tone(110, .15, 'sine', .4, .45, 0, d); break; }
      case 'shoot': { const d = o(.1); this.tone(150, .14, 'triangle', .2, .6, 0, d); this.noise(.16, .14, 1800, 'bandpass', 0, d, 3, 2); break; }
      case 'bolt': { const d = o(.1); this.tone(320, .09, 'square', .07, .5, 0, d, { lp: 1600 }); this.noise(.12, .16, 3000, 'highpass', 0, d, 1.5); break; }
      case 'magic': { const d = o(.4); [0, 4, 7, 12].forEach((s, i) => this.tone(440 * Math.pow(2, s / 12), .45, 'sine', .07, 1.5, i * .03, d)); this.noise(.4, .08, 5000, 'highpass', 0, d, 2); break; }
      case 'fire': { const d = o(.3); this.noise(.5, .3, 600, 'lowpass', 0, d, 4, .8, true); this.tone(90, .4, 'sawtooth', .08, .6, 0, d, { lp: 400 }); break; }
      case 'whoosh': { const d = o(.2); this.noise(.38, .32, 350, 'bandpass', 0, d, 7, 1.5, true); break; }
      case 'boom': { const d = o(.45, 1.1); this.noise(.9, .6, 1200, 'lowpass', 0, d, .08, .7); this.tone(62, .7, 'sine', .55, .45, 0, d); this.noise(.25, .3, 3000, 'bandpass', .02, d, .4); break; }
      case 'ice': { const d = o(.5); [1568, 2093, 2637, 3136].forEach((f, i) => this.tone(f, .5 - i * .06, 'sine', .06, 1.02, i * .035, d)); this.noise(.35, .12, 6000, 'highpass', 0, d, .6); break; }
      case 'zap': { const d = o(.3); this.tone(1200, .25, 'sawtooth', .08, .3, 0, d, { lp: 4000 }); this.noise(.2, .25, 4000, 'bandpass', 0, d, .3, 3); break; }
      case 'heal': { const d = o(.6); [523, 659, 784, 1046].forEach((f, i) => this.tone(f, .8, 'sine', .07, 1, i * .07, d, { atk: .05 })); break; }
      case 'gold': { const d = o(.2, .8); this.metal(2093, .25, .06, 0, d); this.metal(2637, .35, .05, .06, d); break; }
      case 'level': { const d = o(.6); [523, 659, 784, 1046, 1318].forEach((f, i) => { this.tone(f, .6, 'triangle', .1, 1, i * .07, d); this.metal(f * 2, .4, .02, i * .07, d); }); break; }
      case 'die': { const d = o(.6); this.tone(330, .9, 'sawtooth', .07, .3, 0, d, { lp: 1200, lpEnd: 200 }); this.tone(165, 1.1, 'sine', .15, .5, .05, d); break; }
      case 'tower': { const d = o(.5, 1.2); this.noise(1.6, .7, 500, 'lowpass', 0, d, .1, .6, true); this.tone(48, 1.4, 'sine', .5, .6, 0, d); for (let i = 0; i < 6; i++) this.noise(.15, .2, rand(800, 2400), 'bandpass', .2 + i * .14, d, .5, 2); break; }
      case 'win': { const d = this.out(null, .5); [392, 494, 587, 784, 988, 1175].forEach((f, i) => { this.tone(f, 1.4, 'triangle', .13, 1, i * .13, d); this.pluck(f / 2, 1, .06, i * .13, d); }); this.drum(0, d, 1); break; }
      case 'lose': { const d = this.out(null, .5); [392, 370, 311, 262, 196].forEach((f, i) => this.tone(f, 1.3, 'sine', .14, 1, i * .25, d, { vib: 5 })); break; }
      case 'click': this.tone(880, .05, 'triangle', .07, 1.3, 0, this.out(null, 0)); break;
      case 'tap': this.tone(520, .04, 'sine', .05, 1.2, 0, this.out(null, 0)); break;
      case 'buy': { const d = this.out(null, .2); this.metal(1568, .3, .06, 0, d); this.tone(1046, .2, 'triangle', .07, 1, .05, d); break; }
      case 'horn': { const d = this.out(null, .6); [147, 220, 294].forEach((f, i) => this.tone(f, 1.6, 'sawtooth', .07 - i * .015, 1.01, i * .02, d, { atk: .12, lp: 900, vib: 4.5 })); break; }
      case 'streak': { const d = this.out(null, .5); [294, 370, 440, 587].forEach((f, i) => this.tone(f, .7, 'sawtooth', .06, 1, i * .05, d, { lp: 2500, atk: .02 })); this.drum(0, d, .8); break; }
      case 'recall': { const d = o(.6); this.tone(220, 3.8, 'sine', .08, 2, 0, d, { atk: .4, vib: 6 }); this.tone(330, 3.8, 'sine', .05, 2, 0, d, { atk: .5 }); break; }
      case 'portal': { const d = o(.6); this.tone(880, .6, 'sine', .12, .25, 0, d); this.noise(.6, .25, 2000, 'bandpass', 0, d, .2, 2); break; }
      case 'warn': { const d = this.out(null, .2); this.tone(660, .12, 'square', .05, 1, 0, d, { lp: 1800 }); this.tone(660, .12, 'square', .05, 1, .16, d, { lp: 1800 }); break; }
      case 'roar': { const d = o(.4, 1.1); this.tone(80, 1.1, 'sawtooth', .18, .7, 0, d, { lp: 600, vib: 9 }); this.noise(1, .3, 500, 'bandpass', 0, d, .6, 1, true); break; }
      case 'step': { const d = o(0, .35); this.noise(.06, .12, 500, 'lowpass', 0, d); break; }
    }
  },
  drum(at, dest, v = 1, low = true) {
    if (low) { this.tone(95, .3, 'sine', .45 * v, .45, at, dest); this.noise(.05, .12 * v, 900, 'lowpass', at, dest); }
    else { this.noise(.07, .22 * v, 2800, 'bandpass', at, dest, .8, 1.5); this.tone(380, .05, 'triangle', .05 * v, .7, at, dest); }
  },
  // --- dynamic score: layers come in with Snd.intensity (0 calm .. 1 big fight) ---
  startMusic(mode = 'game') {
    if (!this.ctx) return; this.mode = mode; if (this.musicOn) return; this.musicOn = true;
    const c = this.ctx;
    const drone = (f, v) => { const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(); o.type = 'sawtooth'; o2.type = 'sawtooth'; o.frequency.value = f; o2.frequency.value = f * 1.004; lp.type = 'lowpass'; lp.frequency.value = 320; g.gain.value = v; o.connect(lp); o2.connect(lp); lp.connect(g); g.connect(this.mus); o.start(); o2.start(); return { g, lp }; };
    this.dr1 = drone(73.42, .045); this.dr2 = drone(110, .03);
    // ambience: wind
    const wind = c.createBufferSource(); wind.buffer = this.pb; wind.loop = true; const wf = c.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 420; wf.Q.value = .6; this.windG = c.createGain(); this.windG.gain.value = .05; wind.connect(wf); wf.connect(this.windG); this.windG.connect(this.master); wind.start();
    const scale = [293.66, 311.13, 369.99, 392, 440, 466.16, 523.25, 587.33, 622.25, 739.99];
    // a composed motif that varies, instead of a pure random walk
    const motifs = [[0, 2, 3, 4, 3, 2, 1, 0], [4, 5, 4, 3, 2, 3, 1, 0], [7, 6, 5, 4, 5, 3, 2, 0], [2, 3, 4, 7, 6, 4, 3, 2]];
    const patCalm = 'D...T..TD.T.T...', patFight = 'D.TTD.T.DDT.T.TT';
    let step = 0, bar = 0, motif = 0; let next = c.currentTime + .15;
    this.musTimer = setInterval(() => {
      if (!this.ctx) return;
      const I = this.mode === 'menu' ? .1 : this.intensity;
      const bpm = 92 + I * 34, spb = 60 / bpm / 2;
      this.dr1.lp.frequency.value = 280 + I * 500; this.dr2.g.gain.value = .02 + I * .03;
      if (this.windG) this.windG.gain.value = this.mode === 'menu' ? .07 : .045 * (1 - I * .6);
      while (next < c.currentTime + .3) {
        const at = next - c.currentTime, s16 = step % 16;
        const pat = I > .45 ? patFight : patCalm; const ch = pat[s16];
        if (ch === 'D') this.drum(at, this.mus, .9 + I * .3, true);
        if (ch === 'T') this.drum(at, this.mus, .7 + I * .4, false);
        if (I > .7 && s16 % 2 === 1) this.noise(.03, .05, 7000, 'highpass', at, this.mus);
        if (s16 % 2 === 0) {
          const m = motifs[motif], deg = m[(s16 / 2) | 0];
          if (Math.random() < .82) this.pluck(scale[deg] * .5, .55, .07 + I * .03, at, this.mus);
          if (I > .35 && s16 % 4 === 0) this.pluck(scale[deg] * .25, .7, .06, at, this.mus);
        }
        if (s16 === 0 && I > .55) this.tone(146.8, spb * 15, 'sawtooth', .025 + I * .02, 1, at, this.mus, { atk: .3, lp: 900, vib: 4 });
        step++; next += spb;
        if (step % 16 === 0) { bar++; if (bar % 2 === 0) motif = (motif + 1 + (Math.random() < .3 ? 1 : 0)) % motifs.length; }
      }
    }, 80);
  }
};
