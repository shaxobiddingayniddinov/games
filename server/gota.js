// Gota online: rooms of up to 10 players (5 per team) joined by a 5-letter code.
// The room creator's phone runs the match (host-authoritative). This module only keeps the lobby
// (seats: team + hero, unique per team) and relays: guest commands -> host, host snapshots -> guests.
const CH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const HEROES = ['temirqal', 'boron', 'alanga', 'yelqanot', 'soya', 'qoyatosh', 'chaqin', 'ovchi', 'muzbek', 'tabib', 'zulmat', 'temirchi', 'qaroqchi', 'dev', 'yulduz', 'ilonchi', 'burgut', 'qumsor', 'nurbek', 'qorakoz', 'pahlavon', 'arslon', 'kozgu', 'bori', 'shamol', 'oroq', 'suyakchi', 'usta', 'alvasti', 'ajdar', 'pari', 'bogbon', 'otash', 'qilichboz', 'baxshi'];
const MAX_ROOMS = 300, MAX_SEATS = 10, IDLE_MS = 30 * 60e3, CMD_MAX = 300;
const rooms = new Map();
let conns = 0;

const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(typeof o === 'string' ? o : JSON.stringify(o)); };
const clean = (s, n) => String(s || '').replace(/[<>&"'\\\u0000-\u001f]/g, '').trim().slice(0, n);
function newCode() { let s; do { s = ''; for (let i = 0; i < 5; i++) s += CH[Math.random() * CH.length | 0]; } while (rooms.has(s)); return s; }
const pub = r => r.seats.map(s => ({ pid: s.pid, name: s.name, team: s.team, hid: s.hid, host: s.pid === r.host ? 1 : 0 }));
function lobby(r) { for (const s of r.seats) send(s.ws, { t: 'room', code: r.code, you: s.pid, host: r.host, state: r.state, seats: pub(r) }); }
const taken = (r, team, hid, except) => r.seats.some(s => s !== except && s.team === team && s.hid === hid);
// first free hero on the wanted team, else on the other team; null when the room is full
function freeSlot(r, team, hid) {
  for (const tm of [team, 1 - team]) {
    if (r.seats.filter(s => s.team === tm).length >= 5) continue;
    if (tm === team && HEROES.includes(hid) && !taken(r, tm, hid)) return { team: tm, hid };
    const h = HEROES.find(x => !taken(r, tm, x)); if (h) return { team: tm, hid: h };
  }
  return null;
}
function close(r, why) {
  for (const s of r.seats) send(s.ws, { t: 'closed', why });
  rooms.delete(r.code);
}
function leave(r, seat) {
  r.seats = r.seats.filter(s => s !== seat);
  if (seat.pid === r.host) { close(r, 'host'); return; }
  if (r.state === 'play') { const h = r.seats.find(s => s.pid === r.host); if (h) send(h.ws, { t: 'left', pid: seat.pid }); }
  else lobby(r);
}

function attach(ws) {
  conns++;
  let room = null, seat = null;
  ws.on('message', buf => {
    // the host's snapshots are relayed as they are, without parsing (they are the bulk of the traffic).
    // Node hands over a Buffer, the Cloudflare wrapper a string: compare as text so both work
    if (room && seat && seat.pid === room.host && room.state === 'play' && String(buf.slice(0, 7)) === '{"t":"s') {
      room.t = Date.now(); const str = buf.toString();
      for (const s of room.seats) if (s !== seat && s.ws.readyState === 1 && s.ws.bufferedAmount < 256e3) s.ws.send(str);
      return;
    }
    let m; try { m = JSON.parse(buf); } catch (e) { return; }
    if (!m || typeof m !== 'object') return;
    if (m.t === 'create' && !room) {
      if (rooms.size >= MAX_ROOMS) { send(ws, { t: 'err', e: 'busy' }); return; }
      const team = m.team === 1 ? 1 : 0, hid = HEROES.includes(m.hid) ? m.hid : HEROES[0];
      room = { code: newCode(), g: clean(m.g, 4) || '', host: 1, next: 2, seats: [], state: 'lobby', t: Date.now() };
      seat = { pid: 1, ws, name: clean(m.name, 16) || 'Player', team, hid };
      room.seats.push(seat); rooms.set(room.code, room); lobby(room);
    } else if (m.t === 'join' && !room) {
      const r = rooms.get(clean(m.code, 5).toUpperCase());
      if (!r || r.g !== (clean(m.g, 4) || '')) { send(ws, { t: 'err', e: 'nocode' }); return; } // several games share these rooms: a code opens only in its own game
      if (r.state !== 'lobby') { send(ws, { t: 'err', e: 'started' }); return; }
      if (r.seats.length >= (r.g === 'cc' ? 4 : MAX_SEATS)) { send(ws, { t: 'err', e: 'full' }); return; }
      const slot = freeSlot(r, m.team === 1 ? 1 : 0, m.hid);
      if (!slot) { send(ws, { t: 'err', e: 'full' }); return; }
      room = r; seat = { pid: r.next++, ws, name: clean(m.name, 16) || 'Player', team: slot.team, hid: slot.hid };
      r.seats.push(seat); r.t = Date.now(); lobby(r);
    } else if (m.t === 'pick' && room && room.state === 'lobby') {
      const team = m.team === 1 ? 1 : 0, hid = HEROES.includes(m.hid) ? m.hid : seat.hid;
      const full = team !== seat.team && room.seats.filter(s => s.team === team).length >= 5;
      if (full || taken(room, team, hid, seat)) { send(ws, { t: 'err', e: 'taken' }); lobby(room); return; }
      seat.team = team; seat.hid = hid; lobby(room);
    } else if (m.t === 'start' && room && seat.pid === room.host && room.state === 'lobby') {
      room.state = 'play'; room.t = Date.now();
      for (const s of room.seats) send(s.ws, { t: 'start', you: s.pid, host: room.host, seats: pub(room) });
    } else if (m.t === 'cmd' && room && room.state === 'play' && seat.pid !== room.host && Array.isArray(m.c)) {
      const c = JSON.stringify(m.c); if (c.length > CMD_MAX) return;
      const h = room.seats.find(s => s.pid === room.host);
      if (h && h.ws.readyState === 1) h.ws.send('{"t":"cmd","from":' + seat.pid + ',"c":' + c + '}');
    } else if (m.t === 'end' && room && seat.pid === room.host) {
      room.state = 'over';
    } else if (m.t === 'ping') send(ws, { t: 'pong', id: m.id });
  });
  ws.on('close', () => { conns--; if (room && seat) leave(room, seat); room = null; seat = null; });
  ws.on('error', () => { });
}
setInterval(() => { const now = Date.now(); for (const r of rooms.values()) if (now - r.t > IDLE_MS) close(r, 'idle'); }, 60e3).unref();
function stats() { let players = 0; for (const r of rooms.values()) players += r.seats.length; return { rooms: rooms.size, players, conns }; }
module.exports = { attach, stats };
