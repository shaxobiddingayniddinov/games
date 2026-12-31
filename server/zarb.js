// LAST CARD online: rooms of up to 10 people, joined by a 5-letter code. The rules run here (zarb-engine.js),
// every phone only sees its own cards. Who drops out is played by a bot and may come back with his token.
// make() builds the same kind of rooms for another card game (bura.js)
function make(E, C) {
const CH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', MAX_ROOMS = 300, MAX = C.max, TICK = 100, NEXT = 11000;
const NAMES = C.names;
const rooms = new Map(); let conns = 0;
const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(typeof o === 'string' ? o : JSON.stringify(o)); };
const clean = (s, n) => String(s || '').replace(/[<>&"'\\\u0000-\u001f]/g, '').trim().slice(0, n), key = (s, d) => /^[a-z0-9]{1,10}$/.test(String(s || '')) ? String(s) : d;
const rnd = n => { let s = ''; for (let i = 0; i < n; i++) s += CH[Math.random() * CH.length | 0]; return s; }, now = () => Date.now();
const on = r => r.seats.filter(s => s.ws);
function newCode() { let s; do s = rnd(5); while (rooms.has(s)); return s; }
function lobby(r) { const seats = r.seats.map(s => ({ pid: s.pid, name: s.name, hero: s.hero, back: s.back, on: s.ws ? 1 : 0, won: s.won, wait: r.T && s.i == null ? 1 : 0 })); for (const s of r.seats) send(s.ws, { t: 'room', code: r.code, you: s.pid, tok: s.tok, host: r.host, state: r.state, seats, o: r.o, bots: r.bots, lv: r.lv, place: r.place }); }
function close(r, why) { for (const s of r.seats) send(s.ws, { t: 'closed', why }); rooms.delete(r.code); }
const seatObj = m => ({ name: clean(m.name, 16) || 'Player', hero: key(m.hero, C.hero), back: key(m.back, C.back) });
function setHost(r) { const own = r.seats.find(s => s.pid === r.owner && s.ws); if (own) r.host = own.pid; else if (!r.seats.some(s => s.pid === r.host && s.ws)) { const o = on(r)[0]; if (o) r.host = o.pid; } }
function begin(r) {
  const P = r.seats.filter(s => s.ws).slice(0, E.MAXN ? E.MAXN[r.o.mode] : MAX); if (!P.length) return; const n = Math.min(E.MAXN ? E.MAXN[r.o.mode] : MAX, Math.max(2, P.length + r.bots)), hs = E.shuffle(C.heroes.slice().filter(h => !P.some(s => s.hero === h)), Math.random), nm = E.shuffle(NAMES.filter(x => !P.some(s => s.name === x)), Math.random);
  const A = P.map(s => ({ pid: s.pid, name: s.name, hero: s.hero, back: s.back })); for (let i = P.length, k = 0; i < n; i++, k++) A.push({ pid: 0, name: nm[k % nm.length], hero: hs[k % hs.length] || C.hero, back: C.back, bot: 1, lv: r.lv }); E.shuffle(A, Math.random);
  r.T = E.create(A.map((a, i) => Object.assign(a, { id: a.pid || -1 - i })), r.o, Math.random() * 4294967296); r.t0 = now(); r.state = 'play'; r.nx = 0; for (const s of r.seats) { const i = r.T.P.findIndex(p => p.pid === s.pid); s.i = i < 0 ? null : i; } E.startRound(r.T); r.fresh = 1; lobby(r); flush(r);
}
function flush(r) {
  const T = r.T, ev = T.ev; T.ev = []; if (!ev.length && !r.fresh) return; r.fresh = 0; for (const s of r.seats) if (s.ws) { const i = s.i == null ? -1 : s.i, l = []; for (const e of ev) { const q = E.seen(T, e, i); if (q) l.push(q); } send(s.ws, { t: 'g', v: E.view(T, i), e: l }); }
  for (const e of ev) { const q = E.social(T, e); if (q) all(r, { t: 'e', p: q[0], e: q[1], to: q[2] }); if (e.k === 'over') { r.state = 'over'; r.nx = e.res.last ? 0 : now() + NEXT; if (e.res.last) for (const s of r.seats) if (s.i != null && (s.i === e.res.champ || E.mate(T, s.i, e.res.champ))) s.won++; } }
}
const all = (r, o) => { const m = JSON.stringify(o); for (const s of r.seats) send(s.ws, m); };
function off(r, s) { s.ws = null; s.gone = now(); if (r.T && s.i != null && r.T.P[s.i]) { r.T.P[s.i].off = 1; r.fresh = 1; } const h = r.host; if (r.state !== 'lobby') setHost(r); if (h !== r.host || r.state === 'lobby') lobby(r); r.seen = now(); }
function attach(ws) {
  conns++; let r = null, s = null, nE = 0, tE = 0;
  const enter = (q, st) => { r = q; s = st; s.ws = ws; s.gone = 0; r.seen = now(); if (r.T && s.i != null && r.T.P[s.i]) { r.T.P[s.i].off = 0; E.wake(r.T, s.i); r.fresh = 1; } setHost(r); lobby(r); if (r.T) { send(ws, { t: 'g', v: E.view(r.T, s.i == null ? -1 : s.i), e: [], full: 1 }); if (r.state === 'play') flush(r); } };
  ws.on('message', buf => {
    let m; try { m = JSON.parse(buf); } catch (e) { return; } if (!m || typeof m !== 'object') return;
    if (m.t === 'ping') return send(ws, { t: 'pong', id: m.id });
    if (!r) {
      if (m.t === 'create') { if (rooms.size >= MAX_ROOMS) return send(ws, { t: 'err', e: 'busy' }); const q = { code: newCode(), host: 1, owner: 1, next: 2, seats: [], state: 'lobby', o: E.cleanOpts(m.o), bots: 0, lv: 1, place: key(m.place, C.place), T: null, seen: now() }; rooms.set(q.code, q); const st = Object.assign({ pid: 1, tok: rnd(12), won: 0, i: null }, seatObj(m)); q.seats.push(st); enter(q, st); }
      else if (m.t === 'join') {
        const q = rooms.get(clean(m.code, 5).toUpperCase()); if (!q) return send(ws, { t: 'err', e: 'nocode' });
        const old = m.tok && q.seats.find(x => x.tok === m.tok); if (old) { if (old.ws && old.ws !== ws) { const w = old.ws; old.ws = null; send(w, { t: 'closed', why: 'other' }); } Object.assign(old, seatObj(m)); return enter(q, old); }
        if (q.seats.length >= MAX) { const g = q.seats.findIndex(x => !x.ws && now() - x.gone > 20000); if (g < 0) return send(ws, { t: 'err', e: 'full' }); q.seats.splice(g, 1); }
        const st = Object.assign({ pid: q.next++, tok: rnd(12), won: 0, i: null }, seatObj(m)); q.seats.push(st);
        if (q.T && q.state === 'play') { const b = q.T.P.find(p => p.bot && !p.out); if (b) { b.bot = 0; b.auto = 0; b.miss = 0; b.pid = st.pid; b.id = st.pid; b.name = st.name; b.hero = st.hero; b.back = st.back; st.i = b.i; q.T.dl = Math.max(q.T.dl, q.T.t + 8000); all(q, { t: 'seat', i: b.i, name: b.name, hero: b.hero, back: b.back }); } } enter(q, st);
      } return;
    }
    r.seen = now(); const host = s.pid === r.host, T = r.T;
    if (m.t === 'a' && T && r.state === 'play' && s.i != null) { T.t = Math.max(T.t, now() - r.t0); E.wake(T, s.i); if (!E.act(T, s.i, m.a)) send(ws, { t: 'g', v: E.view(T, s.i), e: [], no: 1 }); flush(r); }
    else if (m.t === 'e') { const t = now(); if (t - tE > 6000) { tE = t; nE = 0; } if (++nE > 7) return; const e = m.e | 0, to = T && m.to >= 0 && m.to < T.n ? m.to | 0 : -1; if (e < 0 || e > 60 || s.i == null) return; all(r, { t: 'e', p: s.i, e, to }); }
    else if (m.t === 'me') { Object.assign(s, seatObj(Object.assign({ name: s.name }, m))); if (r.state === 'lobby') lobby(r); }
    else if (m.t === 'set' && host && r.state === 'lobby') { if (m.o) r.o = E.cleanOpts(m.o); if (m.bots != null) r.bots = Math.max(0, Math.min(MAX - 1, m.bots | 0)); if (m.lv != null) r.lv = Math.max(0, Math.min(2, m.lv | 0)); if (m.place) r.place = key(m.place, r.place); lobby(r); }
    else if (m.t === 'kick' && host && r.state === 'lobby') { const i = r.seats.findIndex(x => x.pid === m.pid && x.pid !== s.pid); if (i >= 0) { const k = r.seats.splice(i, 1)[0]; send(k.ws, { t: 'closed', why: 'kick' }); k.ws = null; k.dead = 1; lobby(r); } }
    else if (m.t === 'start' && host && r.state !== 'play') { r.seats = r.seats.filter(x => x.ws); begin(r); }
    else if (m.t === 'next' && host && r.state === 'over' && r.nx) r.nx = now();
    else if (m.t === 'lobby' && host && r.state !== 'lobby') { r.state = 'lobby'; r.T = null; for (const x of r.seats) x.i = null; r.seats = r.seats.filter(x => x.ws); lobby(r); }
    else if (m.t === 'bye') { const q = r, st = s; r = null; s = null; if (st.dead) return; off(q, st); if (q.state === 'lobby') { q.seats = q.seats.filter(x => x !== st); if (q.owner === st.pid) q.owner = 0; setHost(q); lobby(q); } if (!on(q).length) rooms.delete(q.code); }
  });
  ws.on('close', () => { conns--; if (r && s && s.ws === ws) off(r, s); r = null; s = null; }); ws.on('error', () => { });
}
setInterval(() => {
  const t = now(); for (const r of rooms.values()) {
    if (!on(r).length) { if (t - r.seen > 180000) rooms.delete(r.code); else if (r.state === 'play' && t - r.seen > 15000) { r.t0 += TICK; continue; } } // everybody is away: the game waits
    if (r.state === 'lobby') { const n = r.seats.length; r.seats = r.seats.filter(s => s.ws || t - s.gone < 180000); const h = r.host; if (r.seats.some(s => s.pid === r.host && !s.ws && t - s.gone > 45000)) setHost(r); if (n !== r.seats.length || h !== r.host) lobby(r); }
    else if (r.state === 'play') { E.tick(r.T, t - r.t0); if (r.T.ev.length || r.fresh) flush(r); }
    else if (r.state === 'over' && r.nx && t >= r.nx) { r.nx = 0; r.state = 'play'; for (const s of r.seats) if (s.i == null && s.ws) { const b = r.T.P.find(p => p.bot || p.off && !r.seats.some(x => x.i === p.i && x.ws)); if (b) { b.bot = 0; b.off = 0; b.pid = b.id = s.pid; b.name = s.name; b.hero = s.hero; b.back = s.back; s.i = b.i; all(r, { t: 'seat', i: b.i, name: b.name, hero: b.hero, back: b.back }); } } E.startRound(r.T); r.fresh = 1; lobby(r); flush(r); }
  }
}, TICK).unref();
function stats() { let players = 0; for (const r of rooms.values()) players += on(r).length; return { rooms: rooms.size, players, conns }; }
return { attach, stats };
}
module.exports = make(require('./zarb-engine.js'), { max: 10, hero: 'jasur', back: 'ikat', place: 'tom', names: ['Leo', 'Emma', 'Max', 'Nora', 'Oscar', 'Mia', 'Hugo', 'Clara', 'Felix', 'Alice'], heroes: ['tulki', 'robo', 'dev', 'malika', 'nova', 'sehr', 'pank', 'soya', 'lola', 'jasur'] });
module.exports.make = make;
