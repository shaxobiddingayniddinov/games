// Maze Clash online: turn-based rooms (invite code or quick match).
// Clients are deterministic; the server only orders, stores and relays moves so a dropped
// player can reconnect and catch up. Each client sends moves in its own (rotated) board view.
const CH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const EMO = ['👍', '😂', '😮', '😡', '🔥', '👋'];
const rooms = new Map();
let queue = null; // code of the open quick-match room
let conns = 0;

const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
const clean = (s, n) => String(s || '').replace(/[<>&"'\\\u0000-\u001f]/g, '').trim().slice(0, n);
function newCode() { let s; do { s = ''; for (let i = 0; i < 5; i++) s += CH[Math.random() * CH.length | 0]; } while (rooms.has(s)); return s; }
function prof(m) { return { name: clean(m.name, 18) || 'Player', av: clean(m.av, 8) || '😎', tok: clean(m.tok, 40) }; }
function act(a) {
  if (!a || typeof a !== 'object') return null;
  const r = a.r | 0, c = a.c | 0;
  if (a.t === 'm' && r >= 0 && r <= 8 && c >= 0 && c <= 8) return { t: 'm', r, c };
  if (a.t === 'w' && (a.o === 'h' || a.o === 'v') && r >= 0 && r <= 7 && c >= 0 && c <= 7) return { t: 'w', o: a.o, r, c };
  return null;
}
const other = (r, s) => r.p[1 - s] && r.p[1 - s].ws;
function startMsg(r, s) { const o = r.p[1 - s]; return { t: 'start', side: s, first: r.first, mid: r.mid, code: r.code, opp: { name: o.name, av: o.av } }; }
function begin(r) {
  r.state = 'play'; r.mid++; r.log = [[], []]; r.again = [0, 0]; r.t = Date.now();
  if (queue === r.code) queue = null;
  for (let s = 0; s < 2; s++) send(r.p[s].ws, startMsg(r, s));
}
function close(r, why, win) {
  if (!rooms.has(r.code)) return;
  rooms.delete(r.code); if (queue === r.code) queue = null;
  for (const p of r.p) if (p) { clearTimeout(p.drop); send(p.ws, { t: 'end', why, win, state: r.state }); }
}

function attach(ws) {
  let room = null, side = -1;
  conns++; ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  const seat = (r, s, m) => { const p = prof(m); p.ws = ws; p.off = false; r.p[s] = p; room = r; side = s; };
  const leave = () => {
    const r = room; if (!r) return; room = null;
    if (r.state === 'wait') { rooms.delete(r.code); if (queue === r.code) queue = null; }
    else close(r, 'left', 1 - side);
  };
  ws.on('message', buf => {
    let m; try { m = JSON.parse(buf); } catch (e) { return; }
    if (!m || typeof m.t !== 'string') return;
    const r = room;
    switch (m.t) {
      case 'ping': return send(ws, { t: 'pong' });
      case 'host': case 'quick': {
        leave();
        const q = m.t === 'quick' && queue && rooms.get(queue);
        if (q && q.state === 'wait' && !q.p[0].off && q.p[0].tok !== clean(m.tok, 40)) { seat(q, 1, m); return begin(q); }
        const nr = { code: newCode(), p: [null, null], log: [[], []], first: Math.random() < .5 ? 0 : 1, mid: 0, state: 'wait', again: [0, 0], quick: m.t === 'quick', t: Date.now() };
        rooms.set(nr.code, nr); seat(nr, 0, m);
        if (nr.quick) queue = nr.code;
        return send(ws, { t: 'room', code: nr.code, quick: nr.quick });
      }
      case 'join': {
        const j = rooms.get(clean(m.code, 8).toUpperCase());
        if (!j) return send(ws, { t: 'err', e: 'nf' });
        if (j === r) return;
        if (j.state !== 'wait') return send(ws, { t: 'err', e: 'full' });
        if (j.p[0].tok && j.p[0].tok === clean(m.tok, 40)) return send(ws, { t: 'err', e: 'self' });
        leave(); seat(j, 1, m); return begin(j);
      }
      case 'rejoin': {
        const j = rooms.get(clean(m.code, 8)), s = m.side === 1 ? 1 : 0, pl = j && j.p[s];
        if (!pl || !pl.tok || pl.tok !== clean(m.tok, 40)) return send(ws, { t: 'end', why: 'gone' });
        if (pl.ws && pl.ws !== ws) { pl.ws.removeAllListeners('close'); try { pl.ws.close(); } catch (e) {} }
        clearTimeout(pl.drop); pl.ws = ws; pl.off = false; room = j; side = s;
        if (j.state === 'wait') return send(ws, { t: 'room', code: j.code, quick: j.quick });
        send(other(j, s), { t: 'opp_on' });
        if ((m.mid | 0) !== j.mid) { send(ws, startMsg(j, s)); j.log[1 - s].forEach((a, i) => send(ws, { t: 'act', a, n: i + 1 })); }
        else send(ws, { t: 'resume', mine: j.log[s].length, got: m.got | 0, opp: j.log[1 - s].slice(m.got | 0) });
        if (j.state === 'done' && j.again[1 - s]) send(ws, { t: 'again' });
        return;
      }
      case 'act': {
        if (!r || r.state !== 'play' || !r.p[1]) return;
        const a = act(m.a), n = m.n | 0, L = r.log[side];
        if (!a || n !== L.length + 1) return; // duplicates after a resend are ignored
        L.push(a); r.t = Date.now();
        return send(other(r, side), { t: 'act', a, n });
      }
      case 'emo': if (r && r.p[1] && EMO.includes(m.e)) send(other(r, side), { t: 'emo', e: m.e }); return;
      case 'over': if (r && r.state === 'play') { r.state = 'done'; r.t = Date.now(); } return;
      case 'again': {
        if (!r || r.state !== 'done') return;
        r.again[side] = 1; r.t = Date.now();
        if (r.again[0] && r.again[1]) { r.first ^= 1; return begin(r); }
        return send(other(r, side), { t: 'again' });
      }
      case 'idle': // opponent let the clock run far past the limit
        if (r && r.state === 'play' && r.p[1] && Date.now() - r.t > 30000) close(r, 'idle', side);
        return;
      case 'leave': return leave();
    }
  });
  ws.on('close', () => {
    conns--;
    const r = room; if (!r) return;
    const pl = r.p[side]; if (!pl || pl.ws !== ws) return;
    pl.off = true; pl.ws = null;
    if (r.state === 'wait') {
      if (r.quick) { rooms.delete(r.code); if (queue === r.code) queue = null; return; }
      pl.drop = setTimeout(() => { if (pl.off && r.state === 'wait') rooms.delete(r.code); }, 10 * 60e3); // invite stays valid while the host shares it
      return;
    }
    const s = side;
    send(other(r, s), { t: 'opp_off', sec: r.state === 'play' ? 45 : 0 });
    pl.drop = setTimeout(() => { if (pl.off) close(r, 'left', 1 - s); }, r.state === 'play' ? 45e3 : 5e3);
  });
  ws.on('error', () => {});
}

// keep sockets alive through proxies and drop dead ones; expire stale rooms
setInterval(() => {
  const now = Date.now();
  for (const r of rooms.values()) {
    if ((r.state === 'done' && now - r.t > 5 * 60e3) || now - r.t > 3 * 3600e3) close(r, 'gone', -1);
    for (const p of r.p) if (p && p.ws) { if (!p.ws.alive) { p.ws.terminate(); continue; } p.ws.alive = false; try { p.ws.ping(); } catch (e) {} }
  }
}, 25e3).unref();

function stats() {
  let playing = 0, waiting = 0;
  for (const r of rooms.values()) { if (r.state === 'wait') waiting++; else playing += 2; }
  return { ok: true, online: conns, playing, waiting, quick: queue ? 1 : 0 };
}
module.exports = { attach, stats };
