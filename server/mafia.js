// Mafia online: rooms of 4–20 players (invite code). The full rules live in mafia-engine.js
// (the same file the client runs offline). Each player gets only the view the rules allow.
// Protocol (JSON): client → {t:'hello', tok, name, photo} then {t:'call', id, ev, d}; server → {t:'state', s} | {t:'ack', id, ok, error} | {t:'toast', text}.
const crypto = require('crypto');
const { MafiaGame, GameError } = require('./mafia-engine.js');
const CH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const INVITE = 'https://t.me/PlayRushGames_bot?start=mafia_';
const IDLE_MS = 15 * 60e3;
const rooms = new Map();     // code -> MafiaGame
const userRoom = new Map();  // uid -> code
const socks = new Map();     // uid -> Set(ws)

const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
const clean = (s, n) => String(s || '').replace(/[<>&"'\\\u0000-\u001f]/g, '').trim().slice(0, n);
function newCode() { let s; do { s = ''; for (let i = 0; i < 5; i++) s += CH[crypto.randomInt(CH.length)]; } while (rooms.has(s)); return s; }

function push(g) {
  for (const p of g.players) {
    if (p.isBot) continue;
    const set = socks.get(p.id); if (!set) continue;
    const view = JSON.stringify({ t: 'state', s: g.viewFor(p.id) });
    for (const ws of set) if (ws.readyState === 1) ws.send(view);
  }
}
function createRoom(hostId) {
  const code = newCode();
  const g = new MafiaGame({ code, hostId, allowBots: true, meta: { invite: INVITE + code }, onUpdate: push });
  rooms.set(code, g);
  return g;
}
function destroy(code) {
  const g = rooms.get(code); if (!g) return;
  g.destroy(); rooms.delete(code);
  for (const p of g.players) if (userRoom.get(p.id) === code) userRoom.delete(p.id);
}
function leave(uid) {
  const code = userRoom.get(uid); if (!code) return;
  userRoom.delete(uid);
  const g = rooms.get(code); if (!g) return;
  g.removePlayer(uid);
  for (const ws of socks.get(uid) || []) send(ws, { t: 'state', s: null });
  if (!g.humans().some(p => !p.left)) destroy(code);
}
setInterval(() => {
  const now = Date.now();
  for (const [code, g] of rooms) {
    const online = g.humans().some(p => p.connected && !p.left);
    if ((!online && now - g.lastActivity > IDLE_MS) || (g.phase === 'ended' && now - g.lastActivity > 60 * 60e3)) destroy(code);
  }
}, 60e3).unref();

function attach(ws) {
  let me = null, lastChat = 0;
  const cur = () => me && rooms.get(userRoom.get(me.id));
  const game = () => { const g = cur(); if (!g) throw new GameError('Siz hech qaysi xonada emassiz'); return g; };
  const enter = g => {
    if (userRoom.get(me.id) && userRoom.get(me.id) !== g.code) leave(me.id);
    g.addPlayer({ id: me.id, name: me.name, photo: me.photo });
    userRoom.set(me.id, g.code);
    push(g);
  };
  const H = {
    'room:create': () => { const g = createRoom(me.id); enter(g); return { code: g.code }; },
    'room:join': d => {
      const code = String(d.code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      const g = rooms.get(code);
      if (!g) throw new GameError('Bunday xona topilmadi');
      const p = g.player(me.id);
      if (p && p.left) throw new GameError("Siz bu o'yinni tark etgansiz");
      enter(g); return { code };
    },
    'room:leave': () => leave(me.id),
    'room:settings': d => game().updateSettings(me.id, d.patch),
    'room:addBot': () => game().addBot(me.id),
    'room:kick': d => {
      const g = game(), id = String(d.id);
      g.kick(me.id, id);
      if (userRoom.get(id) === g.code) { userRoom.delete(id); for (const w of socks.get(id) || []) { send(w, { t: 'state', s: null }); send(w, { t: 'toast', text: 'Siz xonadan chiqarildingiz' }); } }
    },
    'game:start': () => game().start(me.id),
    'game:restart': () => game().restart(me.id),
    'game:action': d => game().action(me.id, d.type, d.target),
    'game:vote': d => game().vote(me.id, d.target),
    'game:ready': () => game().setReady(me.id),
    'chat:send': d => {
      const now = Date.now();
      if (now - lastChat < 700) throw new GameError('Juda tez yozyapsiz 🙂');
      lastChat = now; game().chat(me.id, d.text);
    },
  };
  ws.on('message', buf => {
    let m; try { m = JSON.parse(buf); } catch (e) { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t === 'ping') return send(ws, { t: 'pong' });
    if (m.t === 'hello' && !me) {
      const tok = clean(m.tok, 64);
      if (tok.length < 16) return ws.close(1008, 'tok');
      // public id is a hash of the secret token, so other players can never reuse it
      me = { id: 'p' + crypto.createHash('sha256').update(tok).digest('hex').slice(0, 14), name: clean(m.name, 24) || "O'yinchi", photo: /^https:\/\/[^\s"'<>]{8,300}$/.test(m.photo || '') ? m.photo : null };
      if (!socks.has(me.id)) socks.set(me.id, new Set());
      socks.get(me.id).add(ws);
      const g = cur();
      if (g && g.player(me.id)) { g.setConnected(me.id, true); send(ws, { t: 'state', s: g.viewFor(me.id) }); }
      else send(ws, { t: 'state', s: null });
      return;
    }
    if (m.t !== 'call' || !me) return;
    const fn = H[m.ev];
    if (!fn) return send(ws, { t: 'ack', id: m.id, ok: false, error: "Noma'lum buyruq" });
    try {
      const r = fn(m.d && typeof m.d === 'object' ? m.d : {});
      send(ws, Object.assign({ t: 'ack', id: m.id, ok: true }, r || {}));
    } catch (e) {
      if (!(e instanceof GameError)) console.error('mafia', m.ev, e);
      send(ws, { t: 'ack', id: m.id, ok: false, error: e instanceof GameError ? e.message : 'Xatolik yuz berdi' });
    }
  });
  ws.on('close', () => {
    if (!me) return;
    const set = socks.get(me.id);
    if (set) { set.delete(ws); if (!set.size) socks.delete(me.id); }
    const g = cur();
    if (g && !socks.has(me.id)) g.setConnected(me.id, false);
  });
  ws.on('error', () => {});
}
function stats() { let players = 0; for (const g of rooms.values()) players += g.humans().filter(p => p.connected).length; return { rooms: rooms.size, players }; }
module.exports = { attach, stats };
