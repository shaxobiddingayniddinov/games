// Play Rush online rooms on Cloudflare (Durable Object): the same game modules as server.js
// (Coil Clash sim, Maze Clash, Mafia, Gota), run inside one Durable Object instead of a Node server.
// Cloudflare WebSockets are wrapped so the modules see the `ws` (Node) socket API they were written for.
function patchTimers() { // Node timers have .unref(); Workers timers are plain numbers
  if (globalThis.__prTimers) return; globalThis.__prTimers = 1;
  const wrap = (set, clear) => [(f, ms, ...a) => ({ id: set(f, ms, ...a), unref() { return this; }, ref() { return this; }, hasRef() { return true; } }), t => clear(t && typeof t === 'object' ? t.id : t)];
  [globalThis.setTimeout, globalThis.clearTimeout] = wrap(setTimeout.bind(globalThis), clearTimeout.bind(globalThis));
  [globalThis.setInterval, globalThis.clearInterval] = wrap(setInterval.bind(globalThis), clearInterval.bind(globalThis));
}
class Sock { // the subset of the `ws` package API the modules use
  constructor(ws, maxPayload) {
    this.ws = ws; this.max = maxPayload; this.h = {}; this.readyState = 1; this.bufferedAmount = 0;
    ws.addEventListener('message', e => { const d = typeof e.data === 'string' ? e.data : new TextDecoder().decode(e.data); if (d.length <= this.max) this.emit('message', d); });
    ws.addEventListener('close', () => this.gone());
    ws.addEventListener('error', () => { this.emit('error', new Error('ws')); this.gone(); });
  }
  on(ev, fn) { (this.h[ev] = this.h[ev] || []).push(fn); return this; }
  removeAllListeners(ev) { if (ev) delete this.h[ev]; else this.h = {}; return this; }
  emit(ev, ...a) { for (const fn of this.h[ev] || []) { try { fn(...a); } catch (e) { console.log('handler error', ev, e && e.stack || e); } } }
  gone() { if (this.readyState === 3) return; this.readyState = 3; try { this.ws.close(1000, 'bye'); } catch (e) {} this.emit('close'); }
  send(s) { if (this.readyState !== 1) return; try { this.ws.send(s); } catch (e) { this.gone(); } }
  close(code, why) { if (this.readyState !== 1) return; try { this.ws.close(code || 1000, why || ''); } catch (e) {} this.gone(); }
  terminate() { this.close(1001, 'dead'); }
  ping() { if (this.readyState === 1) queueMicrotask(() => this.emit('pong')); } // Cloudflare answers pings itself
}
const CORS = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' };
const json = o => new Response(JSON.stringify(o), { headers: { 'Content-Type': 'application/json', ...CORS } });

export class Rooms {
  constructor(state, env) { this.state = state; this.env = env; this.ready = null; }
  init() {
    if (this.ready) return;
    patchTimers();
    const Sim = require('../sim.js');
    this.M = { maze: require('../maze.js'), mafia: require('../mafia.js'), gota: require('../gota.js'), futsal: require('../futsal.js'), zarb: require('../zarb.js'), bura: require('../bura.js') };
    this.coil = require('./coil.js')(Sim);
    this.ready = true;
  }
  async fetch(req) {
    this.init();
    const url = new URL(req.url), p = url.pathname;
    const key = p.startsWith('/mafia') ? 'mafia' : p.startsWith('/gota') ? 'gota' : p.startsWith('/maze') ? 'maze' : p.startsWith('/futsal') ? 'futsal' : p.startsWith('/zarb') ? 'zarb' : p.startsWith('/bura') ? 'bura' : 'coil';
    if (req.headers.get('Upgrade') !== 'websocket') {
      if (key === 'coil') return new Response('coil-clash ok ' + this.coil.count() + ' players', { headers: { 'Content-Type': 'text/plain', ...CORS } });
      return json(this.M[key].stats());
    }
    const pair = new WebSocketPair(), [client, server] = Object.values(pair);
    server.accept();
    const s = new Sock(server, key === 'gota' ? 64 * 1024 : 2048);
    if (key === 'coil') this.coil.attach(s); else this.M[key].attach(s);
    return new Response(null, { status: 101, webSocket: client });
  }
}
export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...CORS, 'Access-Control-Allow-Methods': 'GET', 'Access-Control-Allow-Headers': '*' } });
    // one shared room server (like the old Node process): every game and every player meets in the same object
    return env.ROOMS.get(env.ROOMS.idFromName('main')).fetch(req);
  },
};
