// Coil Clash online server: one shared arena, authoritative simulation, bots fill empty slots
const http = require('http');
const { WebSocketServer } = require('ws');
const Sim = require('./sim.js');
const PORT = process.env.PORT || 8080, TICK = 1 / 30, SEND_EVERY = 2, MAX = 60;
const sim = new Sim({ minSnakes: 14 });
const clients = new Set();
const server = http.createServer((req, res) => { res.writeHead(200, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' }); res.end('coil-clash ok ' + clients.size + ' players'); });
const wss = new WebSocketServer({ server, maxPayload: 2048 });
wss.on('connection', ws => {
  if (clients.size >= MAX) { ws.close(1013, 'full'); return; }
  const c = { ws, snake: null, alive: false };
  clients.add(c);
  ws.on('message', buf => {
    let m; try { m = JSON.parse(buf); } catch (e) { return; }
    if (m.t === 'join') {
      if (c.snake && c.snake.alive) return;
      const name = String(m.name || 'Player').replace(/[<>]/g, '').slice(0, 16) || 'Player';
      c.snake = sim.spawn(name, Math.max(0, Math.min(9, m.skin | 0)), false);
      ws.send(JSON.stringify({ t: 'init', id: c.snake.id, world: Sim.WORLD }));
    } else if (m.t === 'in' && c.snake && c.snake.alive) {
      if (typeof m.a === 'number' && isFinite(m.a)) c.snake.ta = m.a;
      c.snake.boost = !!m.b;
    }
  });
  ws.on('close', () => { if (c.snake && c.snake.alive) sim.kill(c.snake, null); clients.delete(c); });
  ws.on('error', () => {});
});
let n = 0;
setInterval(() => {
  const humans = [...clients].filter(c => c.snake && c.snake.alive).length;
  sim.minSnakes = Math.max(8, 20 - humans);
  sim.step(TICK);
  const ev = sim.events.splice(0);
  for (const e of ev) for (const c of clients) if (c.snake && c.snake.id === e.id) { c.ws.readyState === 1 && c.ws.send(JSON.stringify({ t: 'dead', by: e.byName, mass: e.mass, kills: e.kills })); c.snake = null; }
  if (++n % SEND_EVERY) return;
  const board = n % 30 === 0 ? sim.board() : null;
  for (const c of clients) {
    if (c.ws.readyState !== 1 || c.ws.bufferedAmount > 256e3) continue;
    const s = c.snake && c.snake.alive ? c.snake : null;
    const x = s ? s.pts[0] : 0, y = s ? s.pts[1] : 0;
    const v = sim.view(x, y, s ? 900 + s.r * 20 : 1100);
    const msg = { t: 's', s: v.s, f: v.f, m: s ? Math.floor(s.mass * 10) : 0, k: s ? s.kills : 0, p: sim.snakes.length };
    if (board) msg.b = board;
    c.ws.send(JSON.stringify(msg));
  }
}, TICK * 1000);
server.listen(PORT, () => console.log('coil-clash on', PORT));
