// Coil Clash online server: authoritative sim at 30 Hz.
// Per tick each playing client gets: heads of snakes in view (full body only on first sight) + global food diffs.
const http = require('http');
const { WebSocketServer } = require('ws');
const Sim = require('./sim.js');
const Maze = require('./maze.js');
const Futsal = require('./futsal.js');
const Mafia = require('./mafia.js');
const Gota = require('./gota.js');
const Zarb = require('./zarb.js'), Bura = require('./bura.js');
const Sector = require('./sector.js');
const PORT = process.env.PORT || 8080, TICK = 1 / 30, MAX = 80, VIEW = 1400, LINGER = 75;
const sim = new Sim({ minSnakes: 20, trackFood: true });
sim.fa.length = 0;
const clients = new Set();
const t0 = Date.now(); const now = () => Date.now() - t0;
const server = http.createServer((req, res) => {
  if ((req.url || '').startsWith('/mafia')) { res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(Mafia.stats())); return; }
  if ((req.url || '').startsWith('/gota')) { res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(Gota.stats())); return; }
  if ((req.url || '').startsWith('/futsal')) { res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(Futsal.stats())); return; }
  if ((req.url || '').startsWith('/zarb')) { res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(Zarb.stats())); return; }
  if ((req.url || '').startsWith('/bura')) { res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(Bura.stats())); return; }
  if ((req.url || '').startsWith('/sector')) { res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(Sector.stats())); return; }
  if ((req.url || '').startsWith('/maze')) { res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(Maze.stats())); return; }
  res.writeHead(200, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' }); res.end('coil-clash ok ' + clients.size + ' players'); });
const wss = new WebSocketServer({ noServer: true, maxPayload: 2048, perMessageDeflate: false });
// Gota hosts send whole-match snapshots, so its sockets get a larger message limit of their own
const wssGota = new WebSocketServer({ noServer: true, maxPayload: 64 * 1024, perMessageDeflate: false });
wssGota.on('connection', ws => Gota.attach(ws));
server.on('upgrade', (req, socket, head) => {
  const w = (req.url || '').startsWith('/gota') ? wssGota : wss;
  w.handleUpgrade(req, socket, head, ws => w.emit('connection', ws, req));
});
const send = (c, o) => { if (c.ws.readyState === 1) c.ws.send(typeof o === 'string' ? o : JSON.stringify(o)); };
wss.on('connection', (ws, req) => {
  if ((req.url || '').startsWith('/mafia')) return Mafia.attach(ws);
  if ((req.url || '').startsWith('/futsal')) return Futsal.attach(ws);
  if ((req.url || '').startsWith('/maze')) return Maze.attach(ws);
  if ((req.url || '').startsWith('/zarb')) return Zarb.attach(ws);
  if ((req.url || '').startsWith('/bura')) return Bura.attach(ws);
  if ((req.url || '').startsWith('/sector')) return Sector.attach(ws, req.url);
  if (clients.size >= MAX) { ws.close(1013, 'full'); return; }
  const c = { ws, snake: null, seen: new Set(), cx: 0, cy: 0, active: -1, full: true };
  clients.add(c);
  ws.on('message', buf => {
    let m; try { m = JSON.parse(buf); } catch (e) { return; }
    if (m.t === 'join') {
      if (c.snake && c.snake.alive) return;
      const name = String(m.name || 'Player').replace(/[<>&"]/g, '').slice(0, 16) || 'Player';
      c.snake = sim.spawn(name, Math.max(0, Math.min(11, m.skin | 0)), false);
      c.seen.clear(); c.full = true; c.active = Infinity;
      send(c, { t: 'init', id: c.snake.id, world: Sim.WORLD, st: now() });
    } else if (m.t === 'in' && c.snake && c.snake.alive) {
      if (typeof m.a === 'number' && isFinite(m.a)) c.snake.ta = m.a;
      c.snake.boost = !!m.b;
    } else if (m.t === 'ping') send(c, { t: 'pong', id: m.id, st: now() });
  });
  ws.on('close', () => { if (c.snake && c.snake.alive) sim.kill(c.snake, null); clients.delete(c); });
  ws.on('error', () => {});
});
const R1 = v => Math.round(v * 10) / 10;
let n = 0;
setInterval(() => {
  let humans = 0; for (const c of clients) if (c.snake && c.snake.alive) humans++;
  sim.minSnakes = Math.max(8, 22 - humans);
  sim.step(TICK); n++;
  for (const e of sim.events.splice(0)) for (const c of clients) if (c.snake && c.snake.id === e.id) {
    send(c, { t: 'dead', by: e.byName, mass: e.mass, kills: e.kills });
    c.cx = e.x; c.cy = e.y; c.snake = null; c.active = n + LINGER;
  }
  // global food diff (same for every client)
  let fa = null, fd = null;
  if (sim.fa.length) { fa = []; for (const f of sim.fa) fa.push(Math.round(f.x), Math.round(f.y), Math.round(f.v * 10), f.c, f.id); sim.fa.length = 0; }
  if (sim.fd.length) { fd = sim.fd.splice(0); }
  let fullFood = null;
  const st = now(), lb = n % 15 === 0;
  const ranked = lb ? sim.snakes.slice().sort((a, b) => b.mass - a.mass) : null;
  const board = lb ? ranked.slice(0, 10).map(s => [s.id, s.name, Math.floor(s.mass * 10)]) : null;
  for (const c of clients) {
    if (c.ws.readyState !== 1 || n > c.active) continue;
    if (c.ws.bufferedAmount > 200e3) { c.full = true; continue; } // dropped a frame: resync food next time
    const me = c.snake && c.snake.alive ? c.snake : null;
    if (me) { c.cx = me.pts[0]; c.cy = me.pts[1]; }
    const R = VIEW + (me ? me.r * 18 : 0), R2 = R * R, list = [], vis = new Set();
    for (const s of sim.snakes) {
      const P = s.pts; let near = false;
      for (let j = 0; j < P.length; j += 10) { const dx = P[j] - c.cx, dy = P[j + 1] - c.cy; if (dx * dx + dy * dy < R2) { near = true; break; } }
      if (!near) continue; vis.add(s.id);
      // [id, hx, hy, ang, r*10, points, boosting] + on first sight [skin, name, body (every 2nd point, head side first)]
      const a = [s.id, R1(P[0]), R1(P[1]), Math.round(s.ang * 1000) / 1000, Math.round(s.r * 10), P.length / 2, s.boosting ? 1 : 0];
      if (!c.seen.has(s.id)) { const body = []; for (let j = 2; j < P.length; j += 4) body.push(Math.round(P[j]), Math.round(P[j + 1])); a.push(s.skin, s.name, body); c.seen.add(s.id); }
      list.push(a);
    }
    for (const id of c.seen) if (!vis.has(id)) c.seen.delete(id);
    const msg = { t: 's', st, s: list, m: me ? Math.round(me.mass * 10) : 0, k: me ? me.kills : 0 };
    if (c.full) {
      if (!fullFood) { fullFood = []; for (const o of sim.food) fullFood.push(Math.round(o.x), Math.round(o.y), Math.round(o.v * 10), o.c, o.id); }
      msg.ff = fullFood; c.full = false;
    } else { if (fa) msg.fa = fa; if (fd) msg.fd = fd; }
    if (board) { msg.b = board; msg.p = sim.snakes.length; if (me) msg.rk = ranked.indexOf(me) + 1; }
    send(c, msg);
  }
}, TICK * 1000);
server.listen(PORT, () => console.log('coil-clash on', PORT));
