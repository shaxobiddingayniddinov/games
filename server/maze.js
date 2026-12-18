// Maze Clash online: authoritative rooms for 2 or 4 players (invite code or quick match).
// The server keeps the real game state (shared rules in maze-engine.js), checks every move,
// runs the turn clock, plays bots for empty / abandoned seats and resyncs clients that drift.
// Coordinates on the wire are canonical (seat 0 at the bottom); each client rotates its own view.
const E = require('./maze-engine.js');
const CH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const EMO = ['👍', '😂', '😮', '😡', '🔥', '👋'];
const BOTS = [['Nova', '🤖'], ['Bolt', '👾'], ['Pixel', '🦾'], ['Orbit', '🛸'], ['Echo', '🤖'], ['Volt', '👾']];
const TURN = 20e3, GRACE = 6e3, BOT_LVL = 1;
const rooms = new Map();
const queues = { c: null, r: null }; let conns = 0; // quick-match waiting room per mode (classic / race)
const qk = r => (r.race ? 'r' : 'c');

const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
const clean = (s, n) => String(s || '').replace(/[<>&"'\\\u0000-\u001f]/g, '').trim().slice(0, n);
function newCode() { let s; do { s = ''; for (let i = 0; i < 5; i++) s += CH[Math.random() * CH.length | 0]; } while (rooms.has(s)); return s; }
function sanitize(a, N) { // N = board size (9 classic, 11 race)
  if (!a || typeof a !== 'object') return null;
  const r = a.r | 0, c = a.c | 0; N = N || 9;
  if (a.t === 'm' && r >= 0 && r <= N - 1 && c >= 0 && c <= N - 1) return { t: 'm', r, c };
  if (a.t === 'w' && (a.o === 'h' || a.o === 'v') && r >= 0 && r <= N - 2 && c >= 0 && c <= N - 2) return { t: 'w', o: a.o, r, c };
  if (a.t === 'p') return { t: 'p' };
  return null;
}
const pub = pl => ({ name: pl.name, av: pl.av, bot: pl.bot ? 1 : 0, off: pl.off ? 1 : 0 });
const humans = r => r.p.filter(pl => !pl.bot);
const each = (r, fn) => { for (const pl of r.p) if (!pl.bot && pl.ws) fn(pl); };
const bcast = (r, o, except) => each(r, pl => { if (pl.ws !== except) send(pl.ws, o); });

function lobby(r) { r.p.forEach((pl, i) => { if (!pl.bot) send(pl.ws, { t: 'room', code: r.code, n: r.n, race: r.race ? 1 : 0, quick: r.quick, you: i, seats: r.p.map(pub) }); }); }
function startMsg(r, s) { return { t: 'start', code: r.code, mid: r.mid, n: r.n, race: r.race ? 1 : 0, you: s, first: r.first, seats: r.p.map(pub) }; }
function syncMsg(r, s) { return { t: 'sync', code: r.code, mid: r.mid, n: r.n, race: r.race ? 1 : 0, you: s, first: r.first, seats: r.p.map(pub), round: r.round, score: r.score, k: r.k, state: r.state, winner: r.winner, S: E.pack(r.S) }; }

function begin(r, rematch) {
  if (!rematch) {
    let b = 0;
    while (r.p.length < r.n) { const t = BOTS[(Math.random() * BOTS.length + b++) % BOTS.length | 0]; r.p.push({ name: t[0], av: t[1], bot: true, tok: '' }); }
  }
  r.state = 'play'; r.mid++; r.round = 0; r.k = 0; r.winner = -1; r.again = new Set(); r.t = Date.now();
  r.score = new Array(r.n).fill(0);
  r.S = E.newState(r.n, r.first, r.race ? 'race' : 0);
  if (queues[qk(r)] === r.code) queues[qk(r)] = null;
  r.p.forEach((pl, s) => { pl.seat = s; if (!pl.bot) send(pl.ws, startMsg(r, s)); });
  schedule(r, rematch ? 1800 : 3200); // clients show "rival found" + round banner first
}
// next turn: bots think, humans get the clock (plus grace for latency/animations)
function schedule(r, extra) {
  clearTimeout(r.timer);
  if (r.state !== 'play' || r.S.win >= 0) return;
  const s = r.S.turn, pl = r.p[s], mid = r.mid, k = r.k;
  const fire = fn => () => { if (r.state === 'play' && r.mid === mid && r.k === k && rooms.has(r.code)) fn(); };
  if (pl.bot) r.timer = setTimeout(fire(() => act(r, s, E.aiMulti(E.clone(r.S), BOT_LVL), null)), extra + 650 + Math.random() * 900);
  else r.timer = setTimeout(fire(() => act(r, s, E.autoMove(r.S), null)), extra + TURN + GRACE);
}
// apply an action for seat s; `from` = the socket that sent it (it has already applied it locally)
function act(r, s, a, from) {
  if (r.state !== 'play' || r.S.turn !== s || !E.legal(r.S, a)) { if (from) send(from, syncMsg(r, s)); return false; }
  E.apply(r.S, a);
  const k = r.k++; r.t = Date.now();
  bcast(r, { t: 'act', s, a, k }, from);
  if (r.S.win >= 0) roundOver(r); else schedule(r, 600);
  return true;
}
function roundOver(r) {
  clearTimeout(r.timer);
  const w = r.S.win; r.score[w]++;
  if (r.score[w] >= (r.n === 2 ? 2 : 1)) { r.state = 'done'; r.winner = w; r.t = Date.now(); return; }
  const mid = r.mid;
  r.timer = setTimeout(() => {
    if (r.mid !== mid || r.state !== 'play' || !rooms.has(r.code)) return;
    r.round++; r.S = E.newState(r.n, (r.first + r.round) % r.n, r.race ? 'race' : 0);
    bcast(r, { t: 'round', round: r.round, first: r.first, k: r.k });
    schedule(r, 1600);
  }, 2600);
}
function closeRoom(r, why, win) {
  if (!rooms.has(r.code)) return;
  clearTimeout(r.timer); rooms.delete(r.code); if (queues[qk(r)] === r.code) queues[qk(r)] = null;
  for (const pl of r.p) { clearTimeout(pl.drop); if (!pl.bot) send(pl.ws, { t: 'end', why, win }); }
}
// a player is gone for good (left, or offline too long)
function drop(r, pl) {
  if (!rooms.has(r.code)) return;
  clearTimeout(pl.drop);
  if (r.state === 'wait') {
    r.p.splice(r.p.indexOf(pl), 1);
    if (!r.p.length) { rooms.delete(r.code); if (queues[qk(r)] === r.code) queues[qk(r)] = null; } else lobby(r);
    return;
  }
  const s = r.p.indexOf(pl), rest = humans(r).filter(h => h !== pl);
  if (r.n === 2 || !rest.length) {                         // duel: the other player wins by forfeit
    closeRoom(r, 'left', r.state === 'play' ? 1 - s : -1); return;
  }
  pl.bot = true; pl.ws = null; pl.off = false; pl.tok = '';  // 4 players: a bot takes the seat over
  r.again.delete(s);
  bcast(r, Object.assign({ t: 'seat', s }, pub(pl)));
  if (r.state === 'play' && r.S.turn === s && r.S.win < 0) schedule(r, 0);
  if (r.state === 'done') maybeRematch(r);
}
function maybeRematch(r) {
  const hs = humans(r);
  if (r.state === 'done' && hs.length && hs.every(h => r.again.has(h.seat))) { r.first = (r.first + 1) % r.n; begin(r, true); }
}

function attach(ws) {
  let room = null, me = null;
  conns++; ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  const enter = (r, m) => {
    me = { name: clean(m.name, 18) || 'Player', av: clean(m.av, 8) || '😎', tok: clean(m.tok, 40), ws, off: false, bot: false };
    r.p.push(me); room = r;
  };
  const leave = () => { const r = room, pl = me; room = null; me = null; if (r && pl) drop(r, pl); };
  ws.on('message', buf => {
    let m; try { m = JSON.parse(buf); } catch (e) { return; }
    if (!m || typeof m.t !== 'string') return;
    const r = room;
    switch (m.t) {
      case 'ping': return send(ws, { t: 'pong' });
      case 'host': case 'quick': {
        leave();
        const tok = clean(m.tok, 40);
        const race = m.race ? 1 : 0, key = race ? 'r' : 'c';
        if (m.t === 'quick') {
          const q = queues[key] && rooms.get(queues[key]);
          if (q && q.state === 'wait' && q.p.length === 1 && !q.p[0].off && q.p[0].tok !== tok) { enter(q, m); return begin(q); }
        }
        const n = m.t === 'host' && m.n === 4 ? 4 : 2;
        const nr = { code: newCode(), n, race, p: [], first: Math.random() * n | 0, mid: 0, round: 0, k: 0, state: 'wait', quick: m.t === 'quick', again: new Set(), score: [], winner: -1, S: null, t: Date.now() };
        rooms.set(nr.code, nr); enter(nr, m);
        if (nr.quick) queues[key] = nr.code;
        return lobby(nr);
      }
      case 'join': {
        const j = rooms.get(clean(m.code, 8).toUpperCase());
        if (!j) return send(ws, { t: 'err', e: 'nf' });
        if (j === r) return;
        const tok = clean(m.tok, 40), mine = tok && j.p.find(pl => !pl.bot && pl.tok === tok);
        if (mine) { if (j.p.indexOf(mine) === 0 && j.state === 'wait' && j.p.length === 1) return send(ws, { t: 'err', e: 'self' }); return rejoin(j, mine); }
        if (j.state !== 'wait' || j.p.length >= j.n) return send(ws, { t: 'err', e: 'full' });
        leave(); enter(j, m);
        if (j.p.length === j.n) return begin(j);
        return lobby(j);
      }
      case 'rejoin': {
        const j = rooms.get(clean(m.code, 8)), tok = clean(m.tok, 40), pl = j && tok && j.p.find(x => !x.bot && x.tok === tok);
        if (!pl) return send(ws, { t: 'end', why: 'gone' });
        return rejoin(j, pl);
      }
      case 'go': // host starts a 4-player room early; bots fill the empty seats
        if (r && r.state === 'wait' && r.n === 4 && r.p[0] === me && humans(r).length >= 2) begin(r);
        return;
      case 'act': {
        if (!r || r.state !== 'play') return;
        const a = sanitize(m.a, r.S && r.S.N), s = r.p.indexOf(me);
        if (!a || (m.k | 0) !== r.k) return send(ws, syncMsg(r, s));
        return void act(r, s, a, ws);
      }
      case 'resync': if (r && r.state !== 'wait') send(ws, syncMsg(r, r.p.indexOf(me))); return;
      case 'emo': if (r && EMO.includes(m.e)) bcast(r, { t: 'emo', s: r.p.indexOf(me), e: m.e }, ws); return;
      case 'again': {
        if (!r || r.state !== 'done') return;
        const s = r.p.indexOf(me); r.again.add(s); r.t = Date.now();
        bcast(r, { t: 'again', s }, ws);
        return maybeRematch(r);
      }
      case 'leave': return leave();
    }
  });
  function rejoin(j, pl) {
    if (pl.ws && pl.ws !== ws) { const old = pl.ws; old.removeAllListeners('close'); try { old.close(); } catch (e) {} conns--; }
    clearTimeout(pl.drop); pl.ws = ws; pl.off = false; room = j; me = pl;
    if (j.state === 'wait') return lobby(j);
    const s = j.p.indexOf(pl);
    send(ws, syncMsg(j, s));
    bcast(j, Object.assign({ t: 'seat', s }, pub(pl)), ws);
  }
  ws.on('close', () => {
    conns--;
    const r = room, pl = me; if (!r || !pl || pl.ws !== ws) return;
    pl.ws = null; pl.off = true;
    if (r.state === 'wait') {
      if (r.quick) return drop(r, pl);
      lobby(r);
      pl.drop = setTimeout(() => drop(r, pl), 10 * 60e3); // invite stays valid while the host shares it
      return;
    }
    bcast(r, Object.assign({ t: 'seat', s: r.p.indexOf(pl) }, pub(pl)));
    pl.drop = setTimeout(() => drop(r, pl), r.state === 'play' ? 45e3 : 20e3);
  });
  ws.on('error', () => {});
}

// keep sockets alive through proxies and drop dead ones; expire stale rooms
setInterval(() => {
  const now = Date.now();
  for (const r of rooms.values()) {
    if ((r.state === 'done' && now - r.t > 5 * 60e3) || now - r.t > 3 * 3600e3) { closeRoom(r, 'gone', -1); continue; }
    for (const pl of r.p) if (pl.ws) { if (!pl.ws.alive) { pl.ws.terminate(); continue; } pl.ws.alive = false; try { pl.ws.ping(); } catch (e) {} }
  }
}, 25e3).unref();

function stats() {
  let playing = 0, waiting = 0;
  for (const r of rooms.values()) { if (r.state === 'wait') waiting++; else playing += humans(r).length; }
  return { ok: true, online: conns, playing, waiting, quick: queues.c ? 1 : 0, quickRace: queues.r ? 1 : 0 };
}
module.exports = { attach, stats };
