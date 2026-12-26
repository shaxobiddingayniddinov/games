// BLACK SECTOR online: rooms for up to 10 friends (5 v 5). The whole match runs here (sector-sim.js, 30 steps a second):
// a phone sends only its sticks and buttons, it gets back what its own team may see. Empty seats are played by bots;
// who drops out is played by a bot too and comes back to the same seat with a token.
// One Room = one match. On Cloudflare every room has a Durable Object of its own (cf/sector.js), on a computer they live in a Map (attach below).
const B = require('./sector-sim.js');
const GV = 1, CH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', STEP = 1000 / 30, HIST = 16, BACK = 11; // BACK: a shot looks at most 11 steps (.37 s) into the past
const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(typeof o === 'string' ? o : JSON.stringify(o)); };
const clean = (s, n) => String(s || '').replace(/[<>&"\\\u0000-\u001f]/g, '').trim().slice(0, n), now = () => Date.now();
const rnd = n => { let s = ''; for (let i = 0; i < n; i++) s += CH[Math.random() * CH.length | 0]; return s; }, num = (v, a, b) => { v = +v; return v >= a && v <= b ? v : v > b ? b : a; }, int = (v, a, b) => Math.round(num(v, a, b));
const c2 = v => Math.round(v * 100), GUNS = ['rifle', 'smg', 'shot'], PH = { prep: 0, act: 1, end: 2, over: 3 }, NK = ['flash', 'smoke', 'frag'];
// events that the phone of the person has already shown by itself
const MINE = { shot: 1, step: 1, swap: 1, rl: 1, rl2: 1, shell: 1, dry: 1, vault: 1, land: 1, hand: 1, work: 1, kick: 1, kick2: 1, box: 1, throw: 1, door: 1 };
// quiet things that others do: only for who sees them or stands near
const NEAR = { swap: 9, rl: 9, shell: 9, dry: 7, vault: 9, land: 9, hand: 5, work: 10, kick: 14, box: 8, throw: 9, unbar: 9 };

class Room {
  constructor(code, o) { o = o || {}; Object.assign(this, { code, seats: Array(10).fill(null), host: 0, owner: 0, next: 1, st: 'lobby', lv: 1, need: 5, first: 0, S: null, mid: 0, seen: now(), timer: null, t: 0, ops: [], onEmpty: o.onEmpty, delay: o.delay || 0 }); this.care = setInterval(() => this.watch(), 1000); if (this.care.unref) this.care.unref(); }
  list() { return this.seats.filter(Boolean); }
  on() { return this.seats.filter(s => s && s.ws); }
  all(o) { const m = JSON.stringify(o); for (const s of this.on()) send(s.ws, m); }
  info() { const seats = this.seats.map(s => s ? { p: s.pid, n: s.nm, h: s.h, g: s.g, on: s.ws ? 1 : 0, w: s.won, b: s.away ? 1 : 0 } : 0); this.seats.forEach((s, i) => { if (s && s.ws) send(s.ws, { t: 'room', code: this.code, you: i, pid: s.pid, tok: s.tok, host: this.host, st: this.st, lv: this.lv, need: this.need, first: this.first, seats }); }); }
  setHost() { const own = this.on().find(s => s.pid === this.owner); if (own) this.host = own.pid; else if (!this.on().some(s => s.pid === this.host)) { const o = this.on()[0]; if (o) this.host = o.pid; } }
  // ---- a phone comes in
  attach(ws, make) {
    let s = null, cnt = 0, ct = now();
    ws.on('message', buf => {
      const t = now(); if (t - ct > 1000) { ct = t; cnt = 0; } if (++cnt > 90) { if (cnt > 400) ws.close(1008, 'flood'); return; }
      let m; try { m = JSON.parse(buf); } catch (e) { return; } if (!m || typeof m !== 'object') return;
      if (m.t === 'ping') { if (s && s.ws === ws) s.at = this.seen = t; return send(ws, { t: 'pong', id: m.id }); }
      if (!s) { if (m.t === 'hi') s = this.enter(ws, m, make); return; } if (s.ws !== ws) return;
      s.at = this.seen = t; this.msg(s, m);
    });
    ws.on('close', () => { if (s && s.ws === ws) this.off(s); s = null; }); ws.on('error', () => { });
  }
  look(s, m) { if (m.n != null) s.nm = clean(m.n, 14) || 'Player'; if (Array.isArray(m.h)) s.h = [0, 1].map(k => B.TEAM[k].includes(m.h[k]) ? m.h[k] : s.h ? s.h[k] : B.TEAM[k][0]); if (Array.isArray(m.g)) s.g = [0, 1].map(k => GUNS.includes(m.g[k]) ? m.g[k] : s.g ? s.g[k] : 'rifle'); }
  enter(ws, m, make) {
    if ((m.v | 0) !== GV) { send(ws, { t: 'err', e: 'old' }); return null; } if (!make && !this.list().length && !this.S) { send(ws, { t: 'err', e: 'nocode' }); return null; }
    let i = m.tok ? this.seats.findIndex(x => x && x.tok === m.tok) : -1, s = i >= 0 ? this.seats[i] : null;
    if (s) { if (s.ws && s.ws !== ws) { const w = s.ws; s.ws = null; send(w, { t: 'closed', why: 'other' }); w.close(1000, 'other'); } }
    else {
      // a new friend sits down with the host's team; if the match runs, a bot (standing, if there is one) gives its seat away
      const n = [0, 1].map(k => this.seats.filter((x, j) => x && (j < 5 ? 0 : 1) === k).length), h = this.seats.findIndex(x => x && x.pid === this.host), ht = h < 0 ? 0 : h < 5 ? 0 : 1, both = n[0] > 0 && n[1] > 0, tm = both ? (n[0] <= n[1] ? 0 : 1) : ht, L = []; for (const k of [tm, 1 - tm]) for (let j = 0; j < 5; j++) if (!this.seats[k * 5 + j]) L.push(k * 5 + j);
      if (this.S && this.st === 'play') { const T = L.filter(j => (j < 5 ? 0 : 1) === tm), al = T.find(j => this.S.p[j].al); i = al != null ? al : L.length ? L[0] : -1; } else i = L.length ? L[0] : -1;
      if (i < 0) { const g = this.seats.findIndex(x => !x.ws && now() - x.gone > 20000); if (g < 0) { send(ws, { t: 'err', e: 'full' }); return null; } i = g; }
      s = { pid: this.next++, tok: rnd(14), won: 0, nm: 'Player', h: null, g: null, away: 1 }; this.look(s, { h: [], g: [] }); this.seats[i] = s; if (!this.owner) this.owner = this.host = s.pid;
    }
    this.look(s, m); Object.assign(s, { ws, gone: 0, at: now(), q: [], sq: -1, bud: 6, tgt: 1, wait: 0, vt: 0, mi: '', full: 1, sg: 0 }); this.seen = now(); this.setHost(); this.info(); if (this.S && this.st === 'play') this.full(s); return s;
  }
  off(s) { s.ws = null; s.gone = now(); this.seen = now(); const h = this.host; if (this.st === 'lobby') { this.setHost(); } this.info(); }
  leave(s) { const i = this.seats.indexOf(s); if (i < 0) return; this.seats[i] = null; if (this.S && this.st === 'play') { this.S.p[i].nm = ''; if (this.S.p[i].hum) B.take(this.S, i, 0); this.fresh = 1; } if (this.owner === s.pid) this.owner = 0; const w = s.ws; s.ws = null; this.setHost(); if (!this.owner) this.owner = this.host; this.info(); if (w) w.close(1000, 'bye'); if (!this.on().length) this.close(); }
  close() { this.stop(); clearInterval(this.care); for (const s of this.on()) { send(s.ws, { t: 'closed', why: 'end' }); s.ws.close(1000, 'end'); } this.seats.fill(null); this.S = null; if (this.onEmpty) this.onEmpty(this); }
  // ---- what a phone says
  msg(s, m) {
    const host = s.pid === this.host, S = this.S, i = this.seats.indexOf(s);
    switch (m.t) {
      case 'i': this.input(s, m, i); return;
      case 'me': this.look(s, m); if (S && this.st === 'play') { const p = S.p[i]; p.hh = s.h; p.gg = s.g; } this.info(); return;
      case 'seat': { const j = m.i | 0; if (this.st !== 'lobby' || j < 0 || j > 9 || this.seats[j]) return; this.seats[i] = null; this.seats[j] = s; this.info(); return; }
      case 'set': if (!host || this.st !== 'lobby') return; if (m.lv != null) this.lv = int(m.lv, 0, 2); if (m.need != null) this.need = [3, 5, 7].includes(+m.need) ? +m.need : 5; if (m.first != null) this.first = m.first ? 1 : 0; this.info(); return;
      case 'mix': { if (!host || this.st !== 'lobby') return; const L = this.list(); for (let k = L.length - 1; k > 0; k--) { const j = Math.random() * (k + 1) | 0; [L[k], L[j]] = [L[j], L[k]]; } this.seats.fill(null); L.forEach((x, k) => { this.seats[(k & 1) * 5 + (k >> 1)] = x; }); this.info(); return; }
      case 'kick': { if (!host || this.st !== 'lobby') return; const k = this.list().find(x => x.pid === m.p && x !== s); if (!k) return; send(k.ws, { t: 'closed', why: 'kick' }); this.leave(k); return; }
      case 'start': if (host && this.st === 'lobby') this.begin(); return;
      case 'stop': if (host && this.st === 'play') { this.stop(); this.st = 'lobby'; this.S = null; this.all({ t: 'stop' }); this.info(); } return;
      case 'ch': if (S && this.st === 'play' && B.choose(S, i, m.k ? 1 : 0)) this.pump(); return;
      case 'sg': { const t = now(); if (!S || t - s.sg < 600) return; s.sg = t; const o = { t: 'sg', i, k: int(m.k, 0, 7) }; if (m.x != null) { o.x = int(m.x, 0, 20000); o.y = int(m.y, 0, 20000); } const sd = S.p[i].sd; this.seats.forEach((x, j) => { if (x && x.ws && S.p[j].sd === sd) send(x.ws, o); }); return; }
      case 'bye': this.leave(s); return;
    }
  }
  // commands wait in a short line: one is done per step, so a shaky connection does not make a shaky walk
  input(s, m, i) {
    const S = this.S; if (!S || this.st !== 'play' || !Array.isArray(m.c) || m.c.length > 40) return; if (m.m !== this.mid) return; let n = m.n | 0; const v = num(m.v, 0, 1e9);
    if (s.away) { s.away = 0; s.sq = n - 1; s.q = []; B.take(S, i, 1, s); this.fresh = 1; this.info(); }
    for (const c of m.c) { if (!Array.isArray(c)) return; const r = int(c[0], 1, 45), k = [int(c[1], -100, 100), int(c[2], -100, 100), int(c[3], -7000, 7000), int(c[4], 0, 63)]; let x = null; const y = c[5]; if (y && typeof y === 'object') { x = {}; if (y.g) x.g = 1; if (y.r) x.r = 1; if (y.w != null) x.w = y.w ? 1 : 0; if (NK.includes(y.k)) x.k = y.k; if (Array.isArray(y.n) && NK.includes(y.n[0])) x.n = [y.n[0], int(y.n[1], 0, 20000), int(y.n[2], 0, 20000)]; }
      for (let j = 0; j < r; j++, n++) { if (n <= s.sq || (s.q.length && n <= s.q[s.q.length - 1].n)) continue; s.q.push({ n, c: j || !x ? k : [...k, x], v }); } }
    if (s.q.length > 40) s.q.splice(0, s.q.length - 40);
  }
  drain(s, i) {
    const S = this.S, p = S.p[i]; if (s.away) return; s.bud = Math.min(12, s.bud + 1); const q = s.q; if (!q.length) { if (!s.wait) { s.wait = 1; s.tgt = Math.min(4, s.tgt + .5); } return; } if (s.wait) { if (q.length < Math.floor(s.tgt)) return; s.wait = 0; } s.tgt = Math.max(1, s.tgt - .004);
    let n = q.length > s.tgt + 7 ? 4 : q.length > s.tgt + 2 ? 2 : 1; while (n-- && q.length && s.bud >= 1) { s.bud--; const c = q.shift(); s.sq = c.n; p.sq = c.n; s.vt = c.v; if (p.al) B.runCmd(S, p, c.c); }
  }
  // where everybody was: for shots of somebody whose picture is a little late
  remember() { const S = this.S, h = this.H[S.tk % HIST]; h.k = S.tk; for (const p of S.p) { const o = p.i * 4; h.d[o] = p.x; h.d[o + 1] = p.y; h.d[o + 2] = p.h; h.d[o + 3] = p.pk; } }
  lag(S, p, on) {
    if (!on) { if (this.sv) for (const [q, x, y, h, k] of this.sv) { q.x = x; q.y = y; q.h = h; q.pk = k; } this.sv = null; return; }
    const s = this.seats[p.i], v = s ? Math.min(S.tk, Math.max(S.tk - BACK, s.vt)) : S.tk; this.sv = null; if (v >= S.tk - .05) return; const k = Math.floor(v), f = v - k, a = this.H[k % HIST], b = this.H[(k + 1) % HIST]; if (a.k !== k || b.k !== k + 1) return;
    this.sv = []; for (const q of S.p) { if (q === p || !q.al || q.sd === p.sd) continue; const o = q.i * 4, A = a.d, D = b.d, X = A[o] + (D[o] - A[o]) * f, Y = A[o + 1] + (D[o + 1] - A[o + 1]) * f; if (Math.hypot(X - q.x, Y - q.y) > 2.2) continue; this.sv.push([q, q.x, q.y, q.h, q.pk]); q.x = X; q.y = Y; q.h = A[o + 2] + (D[o + 2] - A[o + 2]) * f; q.pk = D[o + 3]; }
  }
  // ---- the match
  begin() {
    const n = [0, 1].map(k => this.seats.filter((x, j) => x && x.ws && (j < 5 ? 0 : 1) === k).length); if (!n[0] && !n[1]) return; this.seats.forEach((s, i) => { if (s && !s.ws) this.seats[i] = null; });
    const lv = k => n[0] && n[1] ? this.lv : n[k] ? Math.max(1, this.lv) : this.lv, hum = []; this.seats.forEach((s, i) => { if (s) hum.push({ i, nm: s.nm, h: s.h, g: s.g }); });
    const S = this.S = B.create({ seed: Math.random() * 4294967296 >>> 0, lvA: lv(0), lvB: lv(1), need: this.need, first: this.first, ease: [.5, .72, .95][this.lv], hum }); S.lag = (S, p, on) => this.lag(S, p, on); this.H = Array.from({ length: HIST }, () => ({ k: -1, d: new Float32Array(40) })); this.ops = []; this.w0 = this.w1 = this.sh = this.pu = ''; this.st = 'play'; this.mid++; S.ev.length = 0; this.world();
    this.seats.forEach((s, i) => { if (s) { Object.assign(s, { q: [], sq: -1, bud: 6, tgt: 1, wait: 0, vt: 0, mi: '', away: 0, at: now() }); S.p[i].net = 1; } }); this.info(); for (const s of this.on()) this.full(s); this.t = now(); this.stop(); this.timer = setInterval(() => this.loop(), STEP / 2);
  }
  stop() { if (this.timer) clearInterval(this.timer); this.timer = null; }
  loop() { const S = this.S; if (!S) return this.stop(); const t = now(); if (t - this.t > 1500) this.t = t - STEP; let n = 0; while (t - this.t >= STEP && n++ < 8) { this.t += STEP; this.tick(); if (!this.S || this.st !== 'play') return; } }
  tick() {
    const S = this.S, t = now(); this.seats.forEach((s, i) => { if (!s) return; if (!s.away && (s.ws ? t - s.at > 4000 : t - s.gone > 2500)) { s.away = 1; s.q = []; B.take(S, i, 0); this.fresh = 1; this.info(); } this.drain(s, i); });
    B.step(S); this.remember(); const urgent = S.ev.some(e => e.k !== 'nz' && e.k !== 'step' && e.k !== 'nb'); if (urgent || this.fresh || (S.tk & 1) === 0) this.pump();
  }
  // ---- what goes to the phones
  opSt(i) { const o = this.S.op[i], c = o.chg; return [i, c2(o.o), o.br, Math.ceil(o.bar), o.hv, o.gl, o.dir, o.bs || 0, c ? c.by : -1, c ? c.s : 0, c && c.go > 0 ? 1 : 0]; }
  world() { // what changed since the last message: doors, shields, lights
    const S = this.S, w = {}; let L = null; S.op.forEach((o, i) => { const a = this.opSt(i), k = a.join(); if (this.ops[i] !== k) { this.ops[i] = k; (L = L || []).push(a); } }); if (L) w.o = L; const h = S.sd.map(b => [c2(b.x), c2(b.y), b.ax, b.sg, b.by]), k = JSON.stringify(h); if (k !== this.sh) { if (this.sh !== '' || h.length) w.h = h; this.sh = k; } const u = [S.pw > 0 ? 1 : 0, S.pwu], q = u.join(); if (q !== this.pu) { this.pu = q; w.u = u; } return w;
  }
  dev(sd) { const D = this.S.dev, k = sd === 1 || D.known || this.S.ph === 'end' || this.S.ph === 'over'; return [D.by, D.known, D.done, c2(D.pr), k ? D.site : -1, k ? c2(D.x) : 0, k ? c2(D.y) : 0]; }
  seenBy(p, sd) { const S = this.S; return p.sd === sd || S.ph === 'over' || (S.ph === 'end' && S.pt < 4.8) || S.t - S.vis[sd][p.i] < .19; }
  body(p) { const A = p.act, a = Math.round(p.a * 100), e = [p.i, c2(p.x), c2(p.y), a, (p.c ? 1 : 0) | (p.in.aim || p.fire ? 2 : 0) | (p.fire ? 4 : 0) | (p.pk > 0 ? 8 : 0) | (p.w ? 16 : 0) | Math.round(p.h * 7) << 5 | (A ? B.ACK.indexOf(A.k) : 0) << 8 | (A && A.kick ? 4096 : 0), Math.ceil(p.hp)]; if (A || p.fl > .05 || p.rl > 0) { const x = {}; if (p.fl > .05) x.f = Math.round(p.fl * 10); if (p.rl > 0) x.r = Math.round(p.rl * 30); if (A) { x.t = Math.round(A.t * 30); x.T = Math.round((A.T || 1) * 30); if (A.o != null) x.o = A.o; } e.push(x); } return e; }
  me(s, i) { const p = this.S.p[i], m = [s.sq, Math.round(p.x * 1000), Math.round(p.y * 1000), Math.round(p.vx * 1000), Math.round(p.vy * 1000), Math.ceil(p.hp), Math.ceil(p.ar), c2(p.fl), c2(p.st), c2(p.h)]; return m; }
  tab() { return this.S.p.map(p => [p.k_, p.d_, Math.round(p.dmg), Math.round(p.sc * 10)]); }
  // everything at once: a new round, a new guest, somebody who came back
  full(s) {
    const S = this.S, i = this.seats.indexOf(s), p = S.p[i], sd = p.sd; s.full = 0; s.mi = ''; s.rd = S.rd;
    send(s.ws, { t: 'f', m: this.mid, k: S.tk, you: i, rd: S.rd, sw: S.sw, need: S.need, sc: S.sc, ph: PH[S.ph], pt: c2(S.pt), st: S.start, w: this.dev(sd), u: [S.pw > 0 ? 1 : 0, S.pwu], pl: S.p.map(q => { const v = this.seenBy(q, sd); return [q.hero, q.g[0], q.hum, q.nm, q.al, q.sd, v || !q.al ? c2(q.x) : -1, v || !q.al ? c2(q.y) : -1, Math.round(q.a * 100), Math.ceil(q.hp)]; }), tb: this.tab(), o: S.op.map((o, j) => this.opSt(j)), h: S.sd.map(b => [c2(b.x), c2(b.y), b.ax, b.sg, b.by]), sm: (S.smk || []).filter(() => S.smN).map(q => [c2(q.x), c2(q.y), c2(q.t)]), d: S.dr.map(d => [d.i, c2(d.x), c2(d.y), Math.round(d.a * 100), d.on]), me: this.me(s, i), own: B.own(p), nk: p.nk });
  }
  hears(p, x, y, r, S) { if (p.al) return Math.hypot(p.x - x, p.y - y) <= r; return S.p.some(q => q.al && q.sd === p.sd && Math.hypot(q.x - x, q.y - y) <= r); }
  want(e, me, S, s) { // does this person hear or see it?
    const q = e.i != null ? S.p[e.i] : null; if (e.i === me.i && MINE[e.k] && !s.away) return 0;
    switch (e.k) { case 'nz': case 'rl2': case 'round': return 0; case 'step': return q.sd !== me.sd && !this.seenBy(q, me.sd) && this.hears(me, e.x, e.y, e.v > 2.75 ? 11.5 : e.v < 1.8 || q.h > .5 ? 3.2 : 7, S); case 'chose': return q.sd === me.sd; case 'found': return me.sd === 0; case 'hit': return e.by === me.i || q.sd === me.sd || this.seenBy(q, me.sd); case 'blind': return q.sd === me.sd || this.seenBy(q, me.sd); }
    const r = NEAR[e.k]; return r && q && q.sd !== me.sd && !this.seenBy(q, me.sd) ? this.hears(me, q.x, q.y, r, S) : 1;
  }
  pump() {
    const S = this.S, E = S.ev; S.ev = []; this.fresh = 0; const nr = E.some(e => e.k === 'round'), over = E.some(e => e.k === 'over'); if (nr) this.world(); const w = this.world(), L = [];
    for (const e of E) { if (e.k === 'nz' || e.k === 'rl2') continue; const o = {}; for (const k in e) { const v = e[k]; if (k === 't') continue; o[k] = typeof v === 'number' ? Math.round(v * 100) / 100 : k === 'h' && Array.isArray(v) ? v.map(h => h.map(z => typeof z === 'number' ? Math.round(z * 100) / 100 : z)) : v; } if (e.k === 'kill') { if (e.by >= 0) o.hp = Math.ceil(S.p[e.by].hp); o.A = Math.round(S.p[e.i].a * 100) / 100; o.x = c2(S.p[e.i].x) / 100; o.y = c2(S.p[e.i].y) / 100; o.tb = this.tab(); } if (e.k === 'end' || e.k === 'over') o.tb = this.tab(); if (e.k === 'end') { o.sc = S.sc; o.al = S.p.map(p => p.al); } if (e.k !== 'shot' && o.x == null && e.i != null) { o.X = c2(S.p[e.i].x) / 100; o.Y = c2(S.p[e.i].y) / 100; } L.push([e, JSON.stringify(o)]); }
    const sh = [0, 1].map(sd => { const o = { k: S.tk, h: PH[S.ph], T: c2(S.pt), P: S.p.filter(p => p.al && this.seenBy(p, sd)).map(p => this.body(p)) }, d = this.dev(sd), dk = d.filter((v, j) => j !== 3).join(); if (this['w' + sd] !== dk) { this['w' + sd] = dk; o.w = d; } if (w.o) o.o = w.o; if (w.h) o.q = w.h; if (w.u) o.u = w.u; if (S.ph === 'prep') o.d = S.dr.map(d => [c2(d.x), c2(d.y), Math.round(d.a * 100), d.on]); if (S.nd.length) o.n = S.nd.map(n => [n.id, NK.indexOf(n.k), c2(n.x), c2(n.y), c2(n.z), n.by]); return JSON.stringify(o).slice(1, -1); });
    this.seats.forEach((s, i) => {
      if (!s || !s.ws) return; const me = S.p[i]; if (nr || s.rd !== S.rd || E.some(e => e.k === 'chose' && this.want(e, me, S, s))) { this.full(s); if (nr) return; }
      const ev = L.filter(x => this.want(x[0], me, S, s)).map(x => x[1]); let m = `{"t":"s",${sh[me.sd]},"m":${JSON.stringify(this.me(s, i))}`; if (ev.length) m += `,"e":[${ev.join()}]`;
      const mi = JSON.stringify(B.own(me)); if (mi !== s.mi || S.tk % 16 === 0) { s.mi = mi; m += `,"i":${mi}`; } if (S.ph === 'prep' && !me.sd) { const d = S.dr.find(d => d.i === i); if (d) m += `,"c":[${[d.x, d.y, d.vx, d.vy].map(v => Math.round(v * 1000))}]`; } send(s.ws, m + '}');
    });
    if (over) { this.stop(); const w = S.sc[0] >= S.need ? 0 : 1; this.seats.forEach((s, i) => { if (s && (i < 5 ? 0 : 1) === w) s.won++; }); this.st = 'lobby'; this.S = null; this.info(); }
  }
  watch() { // once a second: who is gone, who leads the room
    const t = now(); if (!this.on().length) { if (t - this.seen > (this.st === 'play' ? 60000 : 90000)) this.close(); return; } if (this.st === 'lobby') { let n = 0; this.seats.forEach((s, i) => { if (s && !s.ws && t - s.gone > 40000) { this.seats[i] = null; n = 1; } }); if (n) { this.setHost(); this.info(); } }
    const h = this.seats.find(s => s && s.pid === this.host); if (!h || (!h.ws && t - h.gone > 6000)) { const o = this.host; this.setHost(); if (o !== this.host) this.info(); }
  }
}
// ---- rooms on one computer (server.js, tests)
const rooms = new Map(); const LOCAL = { delay: 0 };
function attach(ws, url) {
  const q = new URL(url || '/', 'http://x').searchParams; let code = String(q.get('room') || '').toUpperCase(), make = false; if (q.has('new')) { do code = rnd(5); while (rooms.has(code)); rooms.set(code, new Room(code, { onEmpty: r => rooms.delete(r.code) })); make = true; }
  const r = rooms.get(code); if (!r) { send(ws, { t: 'err', e: 'nocode' }); setTimeout(() => ws.close(1000, 'nocode'), 200); return; } r.attach(ws, make);
}
const stats = () => ({ rooms: rooms.size, players: [...rooms.values()].reduce((n, r) => n + r.on().length, 0) });
module.exports = { Room, attach, stats, rooms, newCode: () => rnd(5), GV, LOCAL };
