// BLACK SECTOR rooms on Cloudflare: the Worker `playrush-sector`, apart from `playrush-rooms`, so that a new version of one never
// throws people out of the other. Every room code has a Durable Object of its own = one match = its own clock.
// wss://playrush-sector.<account>.workers.dev/?new=1 makes a room, ?room=CODE joins it.
const { Room, newCode } = require('../sector.js');
class Sock { // the small part of the `ws` package that sector.js uses
  constructor(ws, max) {
    this.ws = ws; this.h = {}; this.readyState = 1;
    ws.addEventListener('message', e => { if (typeof e.data === 'string' && e.data.length <= max) this.emit('message', e.data); });
    ws.addEventListener('close', () => this.gone()); ws.addEventListener('error', () => this.gone());
  }
  on(ev, fn) { (this.h[ev] = this.h[ev] || []).push(fn); return this; }
  emit(ev, ...a) { for (const fn of this.h[ev] || []) { try { fn(...a); } catch (e) { console.log('handler error', ev, e && e.stack || e); } } }
  gone() { if (this.readyState === 3) return; this.readyState = 3; try { this.ws.close(1000, 'bye'); } catch (e) { } this.emit('close'); }
  send(s) { if (this.readyState !== 1) return; try { this.ws.send(s); } catch (e) { this.gone(); } }
  close(code, why) { if (this.readyState !== 1) return; try { this.ws.close(code || 1000, why || ''); } catch (e) { } this.gone(); }
}
const CORS = { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' };
const json = o => new Response(JSON.stringify(o), { headers: { 'Content-Type': 'application/json', ...CORS } });
export class Sector {
  constructor(state, env) { this.room = null; }
  async fetch(req) {
    const q = new URL(req.url).searchParams, make = q.has('new'), R = this.room; if (make && R && R.on().length) return new Response('taken', { status: 409 });
    if (make && !R) this.room = new Room(q.get('room'), { onEmpty: () => { this.room = null; } });
    const [client, server] = Object.values(new WebSocketPair()); server.accept(); const s = new Sock(server, 2048);
    if (this.room) this.room.attach(s, make); else { s.send('{"t":"err","e":"nocode"}'); s.close(1000, 'nocode'); }
    return new Response(null, { status: 101, webSocket: client });
  }
}
export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...CORS, 'Access-Control-Allow-Methods': 'GET', 'Access-Control-Allow-Headers': '*' } });
    if (req.headers.get('Upgrade') !== 'websocket') return json({ ok: 1, game: 'black-sector' });
    const url = new URL(req.url), make = url.searchParams.has('new');
    for (let i = 0; i < 4; i++) {
      const code = make ? newCode() : String(url.searchParams.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5) || '-'; url.searchParams.set('room', code);
      const r = await env.SECTOR.get(env.SECTOR.idFromName(code)).fetch(new Request(url, req)); if (r.status !== 409) return r;
    }
    return new Response('busy', { status: 503 });
  },
};
