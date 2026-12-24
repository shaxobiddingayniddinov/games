// Rebound FC online: rooms for up to 4 friends (2 vs 2). The server runs the match (futsal-sim.js) at 60 steps/s,
// sends 30 snapshots/s, and bots play every empty or disconnected seat. Seat i plays for team i % 2 (0 blue, 1 red).
const F = require('./futsal-sim.js');
const CH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const BOTS = [['Rex', '🤖'], ['Nitro', '👾'], ['Blitz', '🦾'], ['Turbo', '🛸'], ['Flash', '🤖'], ['Dash', '👾']];
const rooms = new Map();
let conns = 0;

const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(typeof o === 'string' ? o : JSON.stringify(o)); };
const clean = (s, n) => String(s || '').replace(/[<>&"'\\\u0000-\u001f]/g, '').trim().slice(0, n);
function newCode() { let s; do { s = ''; for (let i = 0; i < 5; i++) s += CH[Math.random() * CH.length | 0]; } while (rooms.has(s)); return s; }
const humans = r => r.seats.filter(s => s && !s.bot);
const NH = F.HEROES.length, int = (v, n) => { v = v | 0; return v >= 0 && v < n ? v : 0; };
const pub = s => s ? { name: s.name, av: s.av, bot: s.bot ? 1 : 0, off: s.ws ? 0 : 1, h: s.h | 0, c: s.c | 0 } : null;   // h hero, c celebration
function info(r) { // lobby / seat list for everybody in the room
  r.seats.forEach((s, i) => { if (s && s.ws) send(s.ws, { t: 'room', code: r.code, you: i, host: r.host, state: r.state, mode: r.mode || 'classic', ar: r.ar | 0, seats: r.seats.map(pub) }); });
}
function bcast(r, o) { const m = JSON.stringify(o); for (const s of r.seats) if (s && s.ws) send(s.ws, m); }

function start(r) {
  if (r.loop) clearInterval(r.loop);
  let b = Math.random() * BOTS.length | 0;
  for (let i = 0; i < 4; i++) if (!r.seats[i]) {
    const t = BOTS[b++ % BOTS.length], used = r.seats.map(s => (s ? s.h : -1)); let h = Math.random() * NH | 0; for (let k = 0; k < NH && used.includes(h); k++) h = (h + 1) % NH;
    r.seats[i] = { name: t[0], av: t[1], bot: true, tok: '', h, c: 1 + (Math.random() * 6 | 0) };
  }
  r.state = 'play'; r.mid = (r.mid || 0) + 1; r.t = Date.now();
  const M = r.M = F.newMatch({ magic: r.mode === 'magic', ar: r.ar | 0, heroes: r.seats.map(s => s.h | 0) });
  r.seats.forEach((s, i) => { M.players[i].bot = !!(s.bot || !s.ws); M.players[i].lvl = 1; });
  bcast(r, { t: 'start', mid: r.mid, ar: r.ar | 0, seats: r.seats.map(pub) });
  info(r);
  let n = 0;
  r.loop = setInterval(() => {
    if (!rooms.has(r.code)) { clearInterval(r.loop); return; }
    F.step(M, 1 / 60); F.step(M, 1 / 60); n++;
    const ev = M.ev.splice(0);
    const sn = F.snap(M); sn.t = 's'; if (ev.length) sn.e = ev.map(e => { const o = Object.assign({}, e); delete o.t; for (const k of ['x', 'y', 's', 'z', 'r']) if (typeof o[k] === 'number') o[k] = Math.round(o[k] * 100) / 100; return o; });
    bcast(r, sn);
    if (M.over) {
      clearInterval(r.loop); r.loop = null; r.state = 'done'; r.t = Date.now();
      bcast(r, { t: 'end', sc: M.score, goals: M.players.map(p => p.goals), poss: M.poss.map(v => Math.round(v)), ps: M.players.map(p => ({ h: p.hero, g: p.goals, s: p.st2.shots, ps: p.st2.pass, w: p.st2.wins + p.st2.blocks })) });
      // bots that only filled empty seats leave again, so friends can join the next match
      r.seats = r.seats.map(s => (s && s.ws ? s : null));
      if (r.host < 0 || !r.seats[r.host]) r.host = r.seats.findIndex(s => s);
      info(r);
    }
  }, 1000 / 30);
}
function seatFree(r, team) { for (let i = 0; i < 4; i++) if (!r.seats[i] && (team == null || i % 2 === team)) return i; return -1; }
function dropSeat(r, i) {
  const s = r.seats[i]; if (!s) return;
  if (r.state === 'play') { s.ws = null; s.bot = true; if (r.M) r.M.players[i].bot = true; } // a bot keeps playing for them
  else r.seats[i] = null;
  if (r.host === i) { const h = r.seats.findIndex(x => x && x.ws && !x.bot); r.host = h; }
  if (!humans(r).some(x => x.ws) && r.state !== 'play') { closeRoom(r); return; }
  info(r);
}
function closeRoom(r) { if (r.loop) clearInterval(r.loop); rooms.delete(r.code); for (const s of r.seats) if (s && s.ws) send(s.ws, { t: 'gone' }); }

function attach(ws) {
  conns++;
  let room = null, seat = -1;
  const me = () => room && room.seats[seat];
  const leave = () => { const r = room, i = seat; room = null; seat = -1; if (r && i >= 0) dropSeat(r, i); };
  ws.on('message', buf => {
    let m; try { m = JSON.parse(buf); } catch (e) { return; }
    if (!m || typeof m.t !== 'string') return;
    const r = room;
    switch (m.t) {
      case 'ping': return send(ws, { t: 'pong', id: m.id });
      case 'in': { // held controls: turn, sprint, stop, shoot charge
        if (!r || !r.M || r.state !== 'play') return;
        const p = r.M.players[seat]; if (!p || p.bot) return;
        F.input(r.M, seat, { l: m.l ? 1 : 0, r: m.r ? 1 : 0, run: m.run ? 1 : 0, stop: m.stop ? 1 : 0, sh: m.sh ? 1 : 0, j: m.j ? 1 : 0, a: typeof m.a === 'number' ? m.a : null }); return;
      }
      case 'act': { if (r && r.M && r.state === 'play' && !r.M.players[seat].bot) F.press(r.M, seat, m.a); return; }
      case 'host': {
        leave();
        const nr = { code: newCode(), seats: [null, null, null, null], host: 0, state: 'lobby', M: null, loop: null, t: Date.now(), mid: 0 };
        rooms.set(nr.code, nr);
        nr.seats[0] = { name: clean(m.name, 16) || 'Player', av: clean(m.av, 8) || '😎', tok: clean(m.tok, 40), ws, bot: false, h: int(m.h, NH), c: int(m.c, 7) };
        room = nr; seat = 0; return info(nr);
      }
      case 'join': {
        const j = rooms.get(clean(m.code, 8).toUpperCase()), tok = clean(m.tok, 40);
        if (!j) return send(ws, { t: 'err', e: 'nf' });
        const mine = tok ? j.seats.findIndex(s => s && s.tok === tok) : -1;
        if (mine >= 0) { if (room !== j) leave(); return rejoin(j, mine); }
        if (j.state === 'play') return send(ws, { t: 'err', e: 'busy' });
        let blue = 0, red = 0; j.seats.forEach((s, k) => { if (s && !s.bot) { if (k % 2) red++; else blue++; } });
        let i = seatFree(j, blue <= red ? 0 : 1); if (i < 0) i = seatFree(j);
        if (i < 0) return send(ws, { t: 'err', e: 'full' });
        leave();
        j.seats[i] = { name: clean(m.name, 16) || 'Player', av: clean(m.av, 8) || '😎', tok, ws, bot: false, h: int(m.h, NH), c: int(m.c, 7) };
        room = j; seat = i; j.t = Date.now(); return info(j);
      }
      case 'rejoin': {
        const j = rooms.get(clean(m.code, 8)), tok = clean(m.tok, 40), i = j && tok ? j.seats.findIndex(s => s && s.tok === tok) : -1;
        if (i < 0) return send(ws, { t: 'gone' });
        return rejoin(j, i);
      }
      case 'team': { // move to a free seat on the other team (lobby only)
        if (!r || r.state === 'play') return;
        const to = seatFree(r, 1 - (seat % 2)); if (to < 0) return send(ws, { t: 'err', e: 'teamfull' });
        r.seats[to] = r.seats[seat]; r.seats[seat] = null; if (r.host === seat) r.host = to; seat = to; return info(r);
      }
      case 'mode': if (r && r.host === seat && r.state !== 'play') { r.mode = m.m === 'magic' ? 'magic' : 'classic'; info(r); } return;
      case 'arena': if (r && r.host === seat && r.state !== 'play') { r.ar = int(m.a, F.ARENAS.length); info(r); } return;
      case 'hero': { const s = me(); if (s && r.state !== 'play') { s.h = int(m.h, NH); s.c = int(m.c, 7); info(r); } return; }
      case 'emo': { const s = me(), t = Date.now(); if (s && r.state === 'play' && t - (s.et || 0) > 700) { s.et = t; bcast(r, { t: 'emo', i: seat, e: int(m.e, 6) }); } return; }
      case 'start': if (r && r.host === seat && r.state !== 'play') start(r); return;
      case 'leave': return leave();
    }
  });
  function rejoin(j, i) {
    const s = j.seats[i];
    if (s.ws && s.ws !== ws) { try { s.ws.removeAllListeners('close'); s.ws.close(); } catch (e) {} conns--; }
    s.ws = ws; s.bot = false; room = j; seat = i;
    if (j.M && j.state === 'play') { j.M.players[i].bot = false; F.input(j.M, i, { l: 0, r: 0, run: 0, stop: 0, sh: 0 }); send(ws, { t: 'start', mid: j.mid, ar: j.ar | 0, seats: j.seats.map(pub), re: 1 }); }
    if (j.host < 0) j.host = i;
    info(j);
  }
  ws.on('close', () => { conns--; leave(); });
  ws.on('error', () => {});
}
// rooms nobody is connected to any more are closed after a minute
setInterval(() => {
  const now = Date.now();
  for (const r of rooms.values()) {
    const live = humans(r).some(s => s.ws);
    if (live) r.t = now; else if (now - r.t > 60e3) closeRoom(r);
  }
}, 20e3).unref();
function stats() { let players = 0; for (const r of rooms.values()) players += humans(r).filter(s => s.ws).length; return { ok: true, rooms: rooms.size, players, online: conns }; }
module.exports = { attach, stats };
