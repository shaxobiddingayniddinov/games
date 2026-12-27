// The phone as a steering wheel for a game on the computer (Silk Drift first, any driving game can use it).
// The computer side: a room code, a QR picture of the phone page (../wheel/), and the link itself. Loaded only when somebody opens the page.
//   const W=PR_wheel; W.start({url, lang:'u|r|e', ws}); W.on=what=>...   what: 'state' (waiting, connected, lost), 'key' + W.key
//   W.live() somebody steers now · W.steer(dt) -1..1 (right is +) · W.b buttons: 1 gas 2 brake 4 drift 8 nitro · W.hap(ms) shake the phone · W.tell({m,v}) mode and speed
// Two ways at once: a direct line between the phone and the computer (same Wi-Fi: a few milliseconds), and the room server as go-between.
// The server only knows rooms of the /gota kind: nobody can join a room that has started, so there is always one more room waiting. Its code
// is told to the phone, which comes back there by itself after a break; a friend's phone can take over with the QR picture on the screen.
(function () {
  'use strict';
  const now = () => performance.now(), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const W = window.PR_wheel = {
    st: 'off', code: '', u: 0, b: 0, rtt: 0, direct: false, key: '', cur: 0, last: -1e9, seq: -1, on() { }, o: null,
    live() { return this.st === 'on' && now() - this.last < 1300; },
    steer(dt) { const k = this.direct ? 38 : 17; this.cur += ((this.live() ? this.u : 0) - this.cur) * (1 - Math.exp(-k * dt)); return Math.abs(this.cur) < .002 ? 0 : this.cur; },
    url() { return this.o.url + '?' + this.code + (this.o.lang || 'e') + (this.o.more || ''); },
    start(o) { if (o) this.o = o; if (this.st === 'off') { this.st = 'wait'; this.no = 0; } if (!wait) room(); if (!tick) tick = setInterval(beat, 250); },
    // nobody came: no need to keep a room on the server
    rest() { if (this.st === 'wait') this.stop(); },
    stop() { const a = act; tell({ k: 'bye' }); act = null; this.st = 'off'; this.code = ''; this.u = this.b = 0; clearInterval(tick); tick = 0; clearTimeout(again); again = 0; drop(wait); wait = null; if (a) setTimeout(() => drop(a), 120); this.on('state'); },
    hap(ms) { if (this.live() && ms > 0) tell({ k: 'v', n: Math.round(ms) }); },
    // mode and speed for the phone's little screen; sent when they change
    tell(s) { const j = JSON.stringify(s); if (j === said && now() - saidT < 2500) return; if (now() - saidT < (this.direct ? 90 : 450) && s.m === saidM) return; said = j; saidT = now(); saidM = s.m; tell({ k: 'm', m: s.m, v: s.v | 0, d: s.d | 0 }); },
    qr
  };
  let wait = null, act = null, tick = 0, again = 0, fails = 0, said = '', saidT = 0, saidM = -1;

  function drop(r) { if (!r) return; r.dead = 1; if (r.pc) try { r.pc.close(); } catch (e) { } r.pc = null; if (r.ws) try { r.ws.close(); } catch (e) { } }
  const put = (r, o) => { if (r && r.ws && r.ws.readyState === 1) try { r.ws.send(JSON.stringify(o)); } catch (e) { } };
  // to the phone: over the direct line when it is there. The server passes on whatever begins with {"t":"s
  function tell(o) { const r = act; if (!r) return; const j = JSON.stringify(Object.assign({ t: 's' }, o)); if (r.k && r.k.readyState === 'open') try { r.k.send(j); return; } catch (e) { } if (r.ws && r.ws.readyState === 1) try { r.ws.send(j); } catch (e) { } }

  // the room that waits for a phone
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
  // a phone came in: it is the wheel now
  function begin(r) {
    const old = act; act = r; r.t0 = now(); r.live = 0;
    if (old && old !== r) { try { const j = '{"t":"s","k":"bye","w":1}'; if (old.k && old.k.readyState === 'open') old.k.send(j); else if (old.ws.readyState === 1) old.ws.send(j); } catch (e) { } setTimeout(() => drop(old), 150); }
    W.seq = -1; W.u = W.b = 0; W.last = now(); W.direct = false; W.off = 0; W.st = 'on'; said = ''; wait = null; W.code = ''; tell({ k: 'hi' }); line(r); room(); W.on('state');
  }
  // the direct line. If the two do not find each other the server goes on carrying everything
  function line(r) {
    if (typeof RTCPeerConnection === 'undefined') return; let pc; try { pc = r.pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }] }); } catch (e) { return; }
    r.i = pc.createDataChannel('i', { ordered: false, maxRetransmits: 0 }); r.k = pc.createDataChannel('k');
    r.i.onmessage = e => { const d = String(e.data); if (act !== r) return; if (d[0] === 'p') { try { r.i.send(d); } catch (_) { } return; } r.dl = now(); r.live = 1; const q = d.split(','); if (q.length > 2) take(+q[0], +q[1], +q[2], 1); };
    r.k.onmessage = e => { let c; try { c = JSON.parse(e.data); } catch (_) { return; } if (Array.isArray(c) && act === r) hear(r, c, 1); };
    pc.onicecandidate = e => { if (e.candidate && !r.dead) put(r, { t: 's', k: 'ice', c: e.candidate.candidate, l: e.candidate.sdpMLineIndex, d: e.candidate.sdpMid }); };
    pc.createOffer().then(o => pc.setLocalDescription(o)).then(() => { if (!r.dead) put(r, { t: 's', k: 'sdp', d: pc.localDescription.sdp }); }).catch(() => { });
  }
  // words of the phone: i input, k button, p ping, h hidden, S/C pieces of the talk about the direct line, r = its measured delay
  function hear(r, c, d) {
    const k = c[0]; if (k !== 'S' && k !== 'C') r.gone = 0;
    if (k === 'i') take(+c[1], +c[2], +c[3], 0); else if (k === 'k') { W.last = now(); W.key = String(c[1]); W.on('key'); }
    else if (k === 'p') tell({ k: 'p', n: +c[1] || 0 }); else if (k === 'r') { W.rtt = clamp(+c[1] || 0, 0, 9999); }
    else if (k === 'h') { W.last = -1e9; W.u = W.b = 0; } else if (k === 'bye') { r.live = 0; lost(1); }
    else if ((k === 'S' || k === 'C') && !d && r.pc) { const b = r.buf = r.buf || {}; b[k] = (c[1] ? b[k] || '' : '') + String(c[3]); if (b[k].length > 2e4) b[k] = ''; if (c[1] + 1 === c[2]) { const s = b[k]; b[k] = ''; try { if (k === 'S') r.pc.setRemoteDescription({ type: 'answer', sdp: s }).then(() => { r.rd = 1; (r.ic || []).forEach(q => r.pc.addIceCandidate(q).catch(() => { })); r.ic = []; }).catch(() => { }); else { const q = JSON.parse(s), o = { candidate: q[0], sdpMLineIndex: q[1], sdpMid: q[2] }; if (r.rd) r.pc.addIceCandidate(o).catch(() => { }); else (r.ic = r.ic || []).push(o); } } catch (e) { } } }
  }
  function take(n, u, b, d) { if (!(n > W.seq) || !isFinite(u)) return; W.seq = n; W.u = clamp(u / 1000, -1, 1); W.b = b & 15; const was = W.last; W.last = now(); if (d !== +W.direct && (d || now() - (act.dl || -1e9) > 900)) { W.direct = !!d; W.on('state'); } if (W.off) { W.off = 0; W.on('state'); } else if (W.last - was > 1300) W.on('state'); }
  function lost(by) { if (!act) return; W.last = -1e9; W.u = W.b = 0; if (by) { const a = act; act = null; W.st = 'wait'; setTimeout(() => drop(a), 100); } W.off = 1; W.on('state'); W.on('lost'); }
  function beat() {
    if (act && !W.off && W.st === 'on' && now() - W.last > 1300) lost();
    // the rooms sleep after half an hour without a word from here
    const n = now(); for (const r of [wait, act]) if (r && r.ws && n - (r.hb || r.at || 0) > 20000) { r.hb = n; if (r === act) { if (r.ws.readyState === 1) r.ws.send('{"t":"s","k":"z"}'); } else put(r, { t: 'ping' }); }
    if (wait && n - wait.at > 25 * 60e3) { const w = wait; wait = null; drop(w); if (act) room(); else W.stop(); }
  }

  // ---- QR picture: bytes, error correction M, versions 1-10
  function qr(txt) {
    const d = [...new TextEncoder().encode(txt)], EC = [0, [10, 1, 16], [16, 1, 28], [26, 1, 44], [18, 2, 32], [24, 2, 43], [16, 4, 27], [18, 4, 31], [22, 2, 38, 2, 39], [22, 3, 36, 2, 37], [26, 4, 43, 1, 44]], AL = [0, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
    let v = 1, cap; for (; v <= 10; v++) { const e = EC[v]; cap = e[1] * e[2] + (e[3] ? e[3] * e[4] : 0); if (d.length + (v > 9 ? 3 : 2) <= cap) break; } if (v > 10) return null;
    const bits = [], add = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push(x >> i & 1); }; add(4, 4); add(d.length, v > 9 ? 16 : 8); d.forEach(x => add(x, 8)); for (let i = 0; i < 4 && bits.length < cap * 8; i++) bits.push(0); while (bits.length % 8) bits.push(0); for (let p = 236; bits.length < cap * 8; p ^= 236 ^ 17) add(p, 8);
    const by = []; for (let i = 0; i < bits.length; i += 8) by.push(parseInt(bits.slice(i, i + 8).join(''), 2));
    const ex = [], lg = []; for (let i = 0, x = 1; i < 255; i++) { ex[i] = x; lg[x] = i; x <<= 1; if (x > 255) x ^= 285; } const mul = (a, b) => a && b ? ex[(lg[a] + lg[b]) % 255] : 0;
    const e = EC[v], ne = e[0]; let g = [1]; for (let i = 0; i < ne; i++) { const q = g.concat(0); g.forEach((c, j) => { q[j + 1] ^= mul(c, ex[i]); }); g = q; }
    const bl = []; let at = 0; for (const [n, l] of e[3] ? [[e[1], e[2]], [e[3], e[4]]] : [[e[1], e[2]]]) for (let i = 0; i < n; i++) { const a = by.slice(at, at + l); at += l; const r = a.concat(Array(ne).fill(0)); for (let j = 0; j < l; j++) { const f = r[j]; if (f) g.forEach((c, k) => { r[j + k] ^= mul(c, f); }); } bl.push([a, r.slice(l)]); }
    const out = [], mx = Math.max(...bl.map(b => b[0].length)); for (let i = 0; i < mx; i++) for (const b of bl) if (i < b[0].length) out.push(b[0][i]); for (let i = 0; i < ne; i++) for (const b of bl) out.push(b[1][i]);
    const N = v * 4 + 17, M = Array.from({ length: N }, () => Array(N).fill(0)), F = Array.from({ length: N }, () => Array(N).fill(0)), set = (y, x, b) => { if (y >= 0 && x >= 0 && y < N && x < N) { M[y][x] = b ? 1 : 0; F[y][x] = 1; } };
    for (const [y, x] of [[0, 0], [0, N - 7], [N - 7, 0]]) for (let i = -1; i < 8; i++) for (let j = -1; j < 8; j++) { const r = Math.max(Math.abs(i - 3), Math.abs(j - 3)); set(y + i, x + j, r !== 2 && r !== 4); }
    for (let i = 8; i < N - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    for (const y of AL[v]) for (const x of AL[v]) if (!(y < 8 && x < 8 || y < 8 && x > N - 9 || y > N - 9 && x < 8)) for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) set(y + i, x + j, Math.max(Math.abs(i), Math.abs(j)) !== 1);
    for (let i = 0; i < 9; i++) { F[8][i] = F[i][8] = 1; if (i < 8) F[8][N - 1 - i] = F[N - 1 - i][8] = 1; } set(N - 8, 8, 1);
    if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >> 11) * 7973; const q = v << 12 | r; for (let i = 0; i < 18; i++) { const b = q >> i & 1; set(i / 3 | 0, N - 11 + i % 3, b); set(N - 11 + i % 3, i / 3 | 0, b); } }
    let k = 0; for (let x = N - 1, up = 1; x > 0; x -= 2, up ^= 1) { if (x === 6) x--; for (let i = 0; i < N; i++) { const y = up ? N - 1 - i : i; for (const c of [x, x - 1]) if (!F[y][c]) { M[y][c] = k < out.length * 8 ? out[k >> 3] >> 7 - (k & 7) & 1 : 0; k++; } } }
    const MK = [(y, x) => (y + x) % 2, y => y % 2, (y, x) => x % 3, (y, x) => (y + x) % 3, (y, x) => ((y / 2 | 0) + (x / 3 | 0)) % 2, (y, x) => y * x % 2 + y * x % 3, (y, x) => (y * x % 2 + y * x % 3) % 2, (y, x) => ((y + x) % 2 + y * x % 3) % 2]; let best = null, bs = 1e9;
    for (let m = 0; m < 8; m++) {
      const q = M.map((r, y) => r.map((b, x) => F[y][x] ? b : b ^ (MK[m](y, x) === 0 ? 1 : 0))); let r = m; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >> 9) * 1335; const f = (m << 10 | r) ^ 21522, b = i => f >> i & 1; // level M = 00
      for (let i = 0; i < 6; i++) q[i][8] = b(i); q[7][8] = b(6); q[8][8] = b(7); q[8][7] = b(8); for (let i = 9; i < 15; i++) q[8][14 - i] = b(i); for (let i = 0; i < 8; i++) q[8][N - 1 - i] = b(i); for (let i = 8; i < 15; i++) q[N - 15 + i][8] = b(i); q[N - 8][8] = 1;
      let s = 0, dk = 0; for (let y = 0; y < N; y++) for (const t of [0, 1]) { let run = 0, l = -1; for (let x = 0; x < N; x++) { const c = t ? q[x][y] : q[y][x]; if (c === l) { run++; if (run === 5) s += 3; else if (run > 5) s++; } else { run = 1; l = c; } if (!t) { dk += c; if (y && x && q[y - 1][x] === c && q[y][x - 1] === c && q[y - 1][x - 1] === c) s += 3; } } const w = (t ? q.map(r => r[y]) : q[y]).join(''); for (const p of ['10111010000', '00001011101']) for (let i = w.indexOf(p); i >= 0; i = w.indexOf(p, i + 1)) s += 40; } s += Math.floor(Math.abs(dk * 20 / (N * N) - 10)) * 10; if (s < bs) { bs = s; best = q; }
    }
    return best;
  }
  // as an SVG with the white frame a camera needs
  W.svg = (txt, col) => { const q = qr(txt); if (!q) return ''; const n = q.length + 8; let p = ''; q.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x]) { let w = 1; while (r[x + w]) w++; p += `M${x + 4} ${y + 4}h${w}v1h-${w}z`; x += w; } }); return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${p}" fill="${col || '#0b0d10'}"/></svg>`; };
})();
