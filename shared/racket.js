// The phone as a racket (or any stick in the hand) for a game on the computer. Needs shared/wheel.js first (QR picture).
//   const L=PR_racket.make({url, lang:'u|r|e', ws, n:0}); L.start(); L.on=what=>...   what: 'state' | 'lost' | 'key' (L.key) | 'tap'
//   L.read=s=>...  every new sample: {t: time on this computer's clock (ms), q:[x,y,z,w] phone -> earth (east, north, up), r: turning speed rad/s, v:[east,north,up] speed of the hand m/s, b: thumb on the glass}
//   L.tell(o) words for the phone ({k:'m',...} mode and score, {k:'h',...} a hit, {k:'v',n} shake). L.live() somebody holds it now.
// Same way of linking as the phone wheel: a room of the /gota kind, one more room always waiting (the server lets nobody into a room that has started),
// and a direct line between phone and computer when both are on the same Wi-Fi.
(function () {
  'use strict';
  const now = () => performance.now(), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function make(o) {
    const W = { st: 'off', code: '', rtt: 0, direct: false, key: '', last: -1e9, lt: -1, b: 0, on() { }, read() { }, o, off: 0, no: 0, off_: null,
      live() { return this.st === 'on' && now() - this.last < (this.direct ? 1200 : 2400); },
      url() { return this.o.url + '?' + this.code + (this.o.lang || 'e') + (this.o.more || ''); },
      start() { if (this.st === 'off') { this.st = 'wait'; this.no = 0; } if (!wait) room(); if (!tick) tick = setInterval(beat, 250); },
      rest() { if (this.st === 'wait') this.stop(); },
      stop() { const a = act; tell({ k: 'bye' }); act = null; this.st = 'off'; this.code = ''; clearInterval(tick); tick = 0; clearTimeout(again); again = 0; drop(wait); wait = null; if (a) setTimeout(() => drop(a), 120); this.on('state'); },
      // mode, score: only when something changed
      mode(s) { const j = JSON.stringify(s); if (j === said && now() - saidT < 2500) return; if (now() - saidT < 80 && s.m === saidM) return; said = j; saidT = now(); saidM = s.m; tell(Object.assign({ k: 'm' }, s)); },
      tell };
    let wait = null, act = null, tick = 0, again = 0, fails = 0, said = '', saidT = 0, saidM = -1;
    function drop(r) { if (!r) return; r.dead = 1; if (r.pc) try { r.pc.close(); } catch (e) { } r.pc = null; if (r.ws) try { r.ws.close(); } catch (e) { } }
    const put = (r, o) => { if (r && r.ws && r.ws.readyState === 1) try { r.ws.send(JSON.stringify(o)); } catch (e) { } };
    function tell(o) { const r = act; if (!r) return; const j = JSON.stringify(Object.assign({ t: 's' }, o)); if (r.k && r.k.readyState === 'open') try { r.k.send(j); return; } catch (e) { } if (r.ws && r.ws.readyState === 1) try { r.ws.send(j); } catch (e) { } }
    function room() {
      const r = wait = { ws: null, code: '', at: now() }; let ws;
      const bad = () => { if (r.dead || wait !== r) return; wait = null; W.code = ''; fails++; W.no = fails > 1 ? 1 : 0; W.on('state'); clearTimeout(again); again = setTimeout(() => { again = 0; if (W.st !== 'off' && !wait) room(); }, Math.min(12000, 600 * fails * fails)); };
      try { ws = new WebSocket(W.o.ws); } catch (e) { bad(); return; }
      r.ws = ws; const to = setTimeout(() => { if (ws.readyState !== 1) try { ws.close(); } catch (e) { } }, 9000);
      ws.onopen = () => { clearTimeout(to); put(r, { t: 'create', g: 'sw', name: 'PC', team: 0, hid: 'soya' }); };
      ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (_) { return; } if (!m || r.dead) return;
        if (m.t === 'room') { r.code = m.code; if (wait === r) { fails = 0; W.no = 0; W.code = m.code; if (act) tell({ k: 'next', c: m.code }); W.on('state'); } if ((m.seats || []).length > 1) put(r, { t: 'start' }); }
        else if (m.t === 'start') begin(r);
        else if (m.t === 'cmd' && Array.isArray(m.c) && act === r) hear(r, m.c, 0);
        else if (m.t === 'left' && act === r) { r.gone = 1; if (!r.live) lost(); }
        else if (m.t === 'closed' || m.t === 'err') { try { ws.close(); } catch (_) { } } };
      ws.onclose = () => { clearTimeout(to); if (r.dead) return; if (wait === r) bad(); }; ws.onerror = () => { };
    }
    function begin(r) {
      const old = act; act = r; r.live = 0;
      if (old && old !== r) { try { const j = '{"t":"s","k":"bye","w":1}'; if (old.k && old.k.readyState === 'open') old.k.send(j); else if (old.ws.readyState === 1) old.ws.send(j); } catch (e) { } setTimeout(() => drop(old), 150); }
      W.lt = -1; W.off_ = null; W.last = now(); W.direct = false; W.off = 0; W.st = 'on'; said = ''; wait = null; W.code = ''; tell({ k: 'hi', n: W.o.n | 0 }); line(r); room(); W.on('state');
    }
    function line(r) {
      if (typeof RTCPeerConnection === 'undefined') return; let pc; try { pc = r.pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] }); } catch (e) { return; }
      r.i = pc.createDataChannel('i', { ordered: false, maxRetransmits: 0 }); r.k = pc.createDataChannel('k');
      r.i.onmessage = e => { const d = String(e.data); if (act !== r) return; if (d[0] === 'p') { try { r.i.send(d); } catch (_) { } return; } r.dl = now(); r.live = 1; const k = d.indexOf('|'); if (k > 0) take(+d.slice(0, k), d.slice(k + 1), 1); };
      r.k.onmessage = e => { let c; try { c = JSON.parse(e.data); } catch (_) { return; } if (Array.isArray(c) && act === r) hear(r, c, 1); };
      pc.onicecandidate = e => { if (e.candidate && !r.dead) put(r, { t: 's', k: 'ice', c: e.candidate.candidate, l: e.candidate.sdpMLineIndex, d: e.candidate.sdpMid }); };
      pc.createOffer().then(o => pc.setLocalDescription(o)).then(() => { if (!r.dead) put(r, { t: 's', k: 'sdp', d: pc.localDescription.sdp }); }).catch(() => { });
    }
    function hear(r, c, d) {
      const k = c[0]; if (k !== 'S' && k !== 'C') r.gone = 0;
      if (k === 'i') take(+c[1], String(c[2]), 0); else if (k === 'k') { W.last = now(); W.key = String(c[1]); W.on(W.key === 'tap' ? 'tap' : 'key'); }
      else if (k === 'p') tell({ k: 'p', n: +c[1] || 0 }); else if (k === 'r') { W.rtt = clamp(+c[1] || 0, 0, 9999); }
      else if (k === 'h') { W.last = -1e9; } else if (k === 'bye') { r.live = 0; lost(1); }
      else if ((k === 'S' || k === 'C') && !d && r.pc) { const b = r.buf = r.buf || {}; b[k] = (c[1] ? b[k] || '' : '') + String(c[3]); if (b[k].length > 2e4) b[k] = ''; if (c[1] + 1 === c[2]) { const s = b[k]; b[k] = ''; try { if (k === 'S') r.pc.setRemoteDescription({ type: 'answer', sdp: s }).then(() => { r.rd = 1; (r.ic || []).forEach(q => r.pc.addIceCandidate(q).catch(() => { })); r.ic = []; }).catch(() => { }); else { const q = JSON.parse(s), o = { candidate: q[0], sdpMLineIndex: q[1], sdpMid: q[2] }; if (r.rd) r.pc.addIceCandidate(o).catch(() => { }); else (r.ic = r.ic || []).push(o); } } catch (e) { } } }
    }
    // samples "t,qx,qy,qz,qw,r,vx,vy,vz;..." oldest first; the same sample may come up to three times
    function take(b, s, d) {
      const n = now(), was = W.last; W.b = b & 1; let nw = 0;
      for (const p of s.split(';')) { const a = p.split(',').map(Number); if (a.length < 9 || !a.every(isFinite) || !(a[0] > W.lt)) continue; if (a[0] - W.lt > 3e3) W.off_ = null; W.lt = a[0]; nw = 1;
        // the phone's clock against ours: the quickest way a word took lately
        const of = n - a[0]; W.off_ = W.off_ == null || of < W.off_ ? of : W.off_ + Math.min(.02, (of - W.off_) * .002);
        const l = Math.hypot(a[1], a[2], a[3], a[4]) || 1; W.read({ t: a[0] + W.off_, q: [a[1] / l, a[2] / l, a[3] / l, a[4] / l], r: a[5] / 10, v: [a[6] / 100, a[7] / 100, a[8] / 100], b: W.b }); }
      if (!nw) return; W.last = n; if (d !== +W.direct && (d || n - (act.dl || -1e9) > 900)) { W.direct = !!d; W.on('state'); } if (W.off) { W.off = 0; W.on('state'); } else if (n - was > 1300) W.on('state');
    }
    function lost(by) { if (!act) return; W.last = -1e9; if (by) { const a = act; act = null; W.st = 'wait'; setTimeout(() => drop(a), 100); } W.off = 1; W.on('state'); W.on('lost'); }
    function beat() {
      /* the computer itself stood still (loading): the phone's words still wait in the queue */const t = now(); if (t - (beat.t || t) > 700) beat.g = t + 900; beat.t = t;
      if (act && !W.off && W.st === 'on' && t - W.last > (W.direct ? 1500 : 2700) && t > (beat.g || 0)) lost();
      const n = now(); for (const r of [wait, act]) if (r && r.ws && n - (r.hb || r.at || 0) > 20000) { r.hb = n; if (r === act) { if (r.ws.readyState === 1) r.ws.send('{"t":"s","k":"z"}'); } else put(r, { t: 'ping' }); }
      if (wait && n - wait.at > 25 * 60e3) { const w = wait; wait = null; drop(w); if (act) room(); else W.stop(); }
    }
    return W;
  }
  window.PR_racket = { make };
})();
