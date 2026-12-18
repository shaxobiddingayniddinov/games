// Coil Clash online (same logic as server.js), but the 30 Hz sim only runs while someone is connected.
module.exports = function (Sim) {
  const TICK = 1 / 30, MAX = 80, VIEW = 1400, LINGER = 75;
  const sim = new Sim({ minSnakes: 20, trackFood: true });
  sim.fa.length = 0;
  const clients = new Set();
  const t0 = Date.now(); const now = () => Date.now() - t0;
  const send = (c, o) => { if (c.ws.readyState === 1) c.ws.send(typeof o === 'string' ? o : JSON.stringify(o)); };
  const R1 = v => Math.round(v * 10) / 10;
  let n = 0, loop = null, idleSince = 0;
  function attach(ws) {
    if (clients.size >= MAX) { ws.close(1013, 'full'); return; }
    const c = { ws, snake: null, seen: new Set(), cx: 0, cy: 0, active: -1, full: true };
    clients.add(c); start();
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
  }
  function start() { idleSince = 0; if (!loop) loop = setInterval(tick, TICK * 1000); }
  function tick() {
    if (!clients.size) { // nobody here: stop after a minute so the object can sleep
      if (!idleSince) idleSince = Date.now(); else if (Date.now() - idleSince > 60e3) { clearInterval(loop); loop = null; return; }
    } else idleSince = 0;
    let humans = 0; for (const c of clients) if (c.snake && c.snake.alive) humans++;
    sim.minSnakes = Math.max(8, 22 - humans);
    sim.step(TICK); n++;
    for (const e of sim.events.splice(0)) for (const c of clients) if (c.snake && c.snake.id === e.id) {
      send(c, { t: 'dead', by: e.byName, mass: e.mass, kills: e.kills });
      c.cx = e.x; c.cy = e.y; c.snake = null; c.active = n + LINGER;
    }
    let fa = null, fd = null;
    if (sim.fa.length) { fa = []; for (const f of sim.fa) fa.push(Math.round(f.x), Math.round(f.y), Math.round(f.v * 10), f.c, f.id); sim.fa.length = 0; }
    if (sim.fd.length) { fd = sim.fd.splice(0); }
    let fullFood = null;
    const st = now(), lb = n % 15 === 0;
    const ranked = lb ? sim.snakes.slice().sort((a, b) => b.mass - a.mass) : null;
    const board = lb ? ranked.slice(0, 10).map(s => [s.id, s.name, Math.floor(s.mass * 10)]) : null;
    for (const c of clients) {
      if (c.ws.readyState !== 1 || n > c.active) continue;
      const me = c.snake && c.snake.alive ? c.snake : null;
      if (me) { c.cx = me.pts[0]; c.cy = me.pts[1]; }
      const R = VIEW + (me ? me.r * 18 : 0), R2 = R * R, list = [], vis = new Set();
      for (const s of sim.snakes) {
        const P = s.pts; let near = false;
        for (let j = 0; j < P.length; j += 10) { const dx = P[j] - c.cx, dy = P[j + 1] - c.cy; if (dx * dx + dy * dy < R2) { near = true; break; } }
        if (!near) continue; vis.add(s.id);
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
  }
  // warm up the world a little so the first player does not land in an empty arena
  for (let i = 0; i < 90; i++) sim.step(TICK);
  sim.fa.length = 0; sim.fd.length = 0; sim.events.length = 0;
  return { attach, count: () => clients.size };
};
