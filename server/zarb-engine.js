// LAST CARD rules engine: a shedding card game with four colours. One file for the phone (solo) and for the room server.
// State is plain data; every change goes through act()/tick(); what happened is written to T.ev (for sounds and animation).
(function (root, make) { const m = make(); if (typeof module === 'object' && module.exports) module.exports = m; else root.ZARBE = m; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // colours: 0 red, 1 yellow, 2 green, 3 blue
  const SUITS = 4, VAL = { num: 0, stop: 20, turn: 20, two: 20, any: 50, four: 50, duel: 30, bomb: 30, gift: 30, bolt: 30, clear: 30, mirror: 40, storm: 40, six: 60, ten: 80 };
  const WILD = { any: 1, four: 1, mirror: 1, storm: 1, six: 1, ten: 1 }, DRAW = { two: 2, four: 4, six: 6, ten: 10 }, NEEDS = { duel: 1, gift: 1 };
  // classic = the well known rules: 108 cards, no answer to a + card, +4 may be checked. chaos and ko have the extra cards.
  // gt = seconds for a round (0 = no limit): when they are over, the fewest points in hand win
  const DEF = { mode: 'classic', stack: 0, gt: 300, jump: 0, seven: 0, till: 0, bluff: 1, team: 0, turn: 15, rounds: 1, hand: 0, limit: 0, hp: 0 };
  const MODES = ['classic', 'chaos', 'ko', 'roul'], GTS = [0, 180, 300, 600];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  function rng(seed) { let s = seed >>> 0 || 1; const f = () => { s = s + 0x6D2B79F5 >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.get = () => s; f.set = v => { s = v >>> 0; }; return f; }
  function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function cleanOpts(o) {
    const q = Object.assign({}, DEF); if (o && (o.mode === 'chaos' || o.mode === 'ko')) q.stack = 1; if (o && typeof o === 'object') for (const k in DEF) if (o[k] != null) q[k] = k === 'mode' ? (MODES.includes(o[k]) ? o[k] : DEF.mode) : +o[k] || 0;
    q.turn = [6, 10, 15, 30].includes(q.turn) ? q.turn : 15; q.rounds = [1, 3, 5].includes(q.rounds) ? q.rounds : 1; q.gt = GTS.includes(q.gt) ? q.gt : 300; q.hand = q.hand ? clamp(q.hand | 0, 3, 10) : 0; q.limit = q.limit ? clamp(q.limit | 0, 10, 30) : 0;
    for (const k of ['stack', 'jump', 'seven', 'till', 'bluff', 'team']) q[k] = q[k] ? 1 : 0; if (q.mode === 'ko') { q.stack = 1; q.till = 1; q.bluff = 0; q.team = 0; } q.hp = clamp(q.hp | 0, 0, 3); if (q.mode === 'roul') { q.stack = q.jump = q.seven = q.till = q.team = q.hand = q.limit = 0; q.bluff = 1; } else q.hp = 0; return q;
  }
  // the deck of a mode; two decks for big tables
  function makeDeck(mode, n) {
    const L = [], add = (k, s, v, c) => { for (let i = 0; i < (c || 1); i++) L.push({ k, s, v: v == null ? -1 : v }); };
    for (let d = 0; d < (n > 6 ? 2 : 1); d++) {
      for (let s = 0; s < SUITS; s++) {
        add('num', s, 0); for (let v = 1; v <= 9; v++) add('num', s, v, mode === 'classic' ? 2 : v < 4 ? 1 : 2);
        add('stop', s, null, 2); add('turn', s, null, 2); add('two', s, null, 2);
        if (mode === 'chaos') { add('duel', s); add('bomb', s); add('gift', s); if (!d) add('bolt', s); add('clear', s, null, d + 1); }
        if (mode === 'ko') { add('clear', s, null, 2); add('gift', s); add('bolt', s); }
      }
      add('any', -1, null, 4); add('four', -1, null, 4);
      if (mode === 'chaos') { add('mirror', -1, null, 4); if (!d) add('storm', -1, null, 2); }
      if (mode === 'ko') { add('six', -1, null, 4); add('ten', -1, null, 2); add('mirror', -1, null, 4); }
    }
    return L;
  }
  const cardVal = c => c.k === 'num' ? c.v : VAL[c.k];
  // ---- a table. seats: [{id, name, hero, back, bot, lv}]
  function create(seats, opts, seed) {
    const o = cleanOpts(opts), n = seats.length; if (!o.hand) o.hand = n < 6 ? 7 : n < 8 ? 6 : 5; if (!o.limit) o.limit = n < 4 ? 20 : n < 6 ? 18 : n < 8 ? 16 : 14; if (n % 2 || n < 4) o.team = 0; if (o.mode === 'roul' && !o.hp) o.hp = n < 4 ? 2 : 1;
    const T = { o, seed: seed >>> 0, r: rng(seed), n, P: seats.map((s, i) => Object.assign({ i, hand: [], safe: 0, out: 0, off: 0, sc: 0, won: 0, miss: 0, st: { drew: 0, put: 0, act: 0, zarb: 0, caught: 0, miss: 0 } }, s)), C: {}, deck: [], pile: [], suit: 0, dir: 1, turn: 0, pend: null, drawn: 0, ph: 'deal', t: 0, dl: 0, bomb: null, duel: null, ask: null, round: 0, ev: [], seq: 0, first: 0, res: null };
    return T;
  }
  // how long the table needs to show a thing (ms): the clock of the next player waits for it
  const HOLD = { last: 0, stop: 700, dir: 350, mirror: 900, bolt: 700, gift: 900, storm: 1900, swap: 1000, round1: 1000, bomb: 600, boom: 900, duel: 500, duelend: 1300, doubt: 1300, ko: 1300, clear: 500, catch: 600, mix: 400, jump: 300, rdeal: 2300, put: 550, spin: 1200, press: 2300, full: 1500 };
  const say = (T, k, o) => { T.hold = (T.hold || 0) + (HOLD[k] || 0) + (k === 'draw' ? 100 * o.c.length : k === 'show' ? 1700 + 520 * o.c.length : 0); const e = Object.assign({ k, n: ++T.seq }, o); T.ev.push(e); return e; };
  function startRound(T) {
    if (T.o.mode === 'roul') return rStart(T);
    T.round++; T.C = {}; T.deck = []; T.pile = []; T.dir = 1; T.pend = null; T.drawn = 0; T.bomb = null; T.duel = null; T.res = null; T.moves = 0; T.te = 0; T.w60 = T.w10 = 0;
    let id = 1; for (const c of makeDeck(T.o.mode, T.n)) { c.id = id++; T.C[c.id] = c; T.deck.push(c.id); } shuffle(T.deck, T.r); T.N = id - 1;
    for (const p of T.P) { p.hand = []; p.safe = 0; p.out = 0; p.miss = 0; p.st = { drew: 0, put: 0, act: 0, zarb: 0, caught: 0, miss: 0 }; }
    for (let k = 0; k < T.o.hand + 4; k++) for (const p of T.P) if (k < Math.max(2, T.o.hand + (p.hd | 0) - (p.tl === 'swift' ? 1 : 0))) p.hand.push(T.deck.pop());
    for (const p of T.P) { p.half = p.tl === 'half' ? 1 : 0; for (const w of [p.tl === 'luck' ? 'any' : '', p.gift || '']) if (w) { const j = T.deck.findIndex(x => T.C[x].k === w); if (j >= 0) { const o = p.hand.pop(); p.hand.push(T.deck.splice(j, 1)[0]); T.deck.unshift(o); } } }
    let i = T.deck.length - 1; while (T.C[T.deck[i]].k !== 'num') i--; const c = T.deck.splice(i, 1)[0]; T.pile.push(c); T.suit = T.C[c].s;
    T.turn = T.round === 1 ? T.first = Math.floor(T.r() * T.n) : T.first = (T.first + 1) % T.n; T.ph = 'deal'; T.dl = T.t + 1700 + T.o.hand * 130 + T.n * 60; T.hold = 0; if (T.o.gt) T.te = T.dl + T.o.gt * 1000; say(T, 'round', { r: T.round, c, turn: T.turn });
  }
  const top = T => T.C[T.pile[T.pile.length - 1]], alive = T => T.P.filter(p => !p.out), mate = (T, a, b) => !!T.o.team && (a - b) % 2 === 0;
  function next(T, i, k) { let j = i; for (let s = k || 1; s > 0;) { j = (j + T.dir + T.n) % T.n; if (!T.P[j].out) s--; if (j === i && !T.P.some((p, q) => q !== i && !p.out)) break; } return j; }
  // may this card go on the pile now (for the player whose turn it is)
  function fits(T, id) {
    const c = T.C[id], t = top(T); if (!c) return false;
    if (T.pend) { if (c.k === 'mirror') return true; if (!T.o.stack || !DRAW[c.k]) return false; return DRAW[c.k] >= T.pend.k; }
    if (WILD[c.k]) return true; if (c.s === T.suit) return true; return c.k === t.k && (c.k !== 'num' || c.v === t.v);
  }
  const legal = (T, i) => T.P[i].hand.filter(id => fits(T, id)), same = (a, b) => a.k === b.k && a.s === b.s && a.v === b.v;
  function refill(T) { if (T.deck.length || T.pile.length < 2) return; const t = T.pile.pop(); T.deck = shuffle(T.pile, T.r); T.pile = [t]; for (const id of T.deck) if (WILD[T.C[id].k]) T.C[id].s = -1; say(T, 'mix'); }
  function give(T, i, n, why, by) { // n cards from the deck into a hand
    const p = T.P[i], got = []; if (p.half && n > 1 && why !== 'self') { p.half = 0; n = Math.ceil(n / 2); say(T, 'half', { p: i }); } for (let k = 0; k < n; k++) { refill(T); if (!T.deck.length) break; const id = T.deck.pop(); p.hand.push(id); got.push(id); }
    if (got.length) { p.safe = 0; p.arm = 0; p.st.drew += got.length; say(T, 'draw', { p: i, c: got, why, by: by == null ? -1 : by }); koCheck(T, i); } return got;
  }
  function koCheck(T, i) { const p = T.P[i]; if (T.o.mode !== 'ko' || p.out || p.hand.length < T.o.limit) return; p.out = T.P.filter(q => q.out).length + 1; const h = p.hand; p.hand = []; for (const id of h) { if (WILD[T.C[id].k]) T.C[id].s = -1; } T.deck = shuffle(T.deck.concat(h), T.r); say(T, 'ko', { p: i, c: h.length }); if (T.zw === i) T.zw = -1; const a = alive(T); if (a.length === 1) finish(T, a[0].i, 'last'); }
  function begin(T, i) { // the turn of player i starts
    if (T.ph === 'over') return; const h = Math.min(T.hold || 0, 4500); T.hold = 0; T.hu = T.t + h; T.turn = i; T.drawn = 0; T.ph = 'play'; T.dl = T.hu + (T.o.turn + (T.pend ? 2 : 0)) * 1000; T.t0 = T.hu; T.moves++; if (T.bomb && T.bomb.p !== i) { say(T, 'pass', { p: i, f: T.bomb.p }); T.bomb.p = i; } const p = T.P[i]; p.bt = 0; say(T, 'turn', { p: i, pend: T.pend ? T.pend.n : 0 });
  }
  // the time of the round is over: the fewest points in hand win (a team counts together)
  function timeUp(T) { const v = p => p.hand.reduce((a, id) => a + cardVal(T.C[id]), 0), g = p => T.o.team ? T.P.filter(q => q.i === p.i || mate(T, q.i, p.i)).reduce((a, q) => a + v(q), 0) : v(p); finish(T, alive(T).sort((a, b) => g(a) - g(b) || v(a) - v(b))[0].i, 'time'); }
  function finish(T, i, why) {
    if (T.ph === 'over') return; T.ph = 'over'; T.bomb = null; T.duel = null; T.pend = null; let sum = 0; const win = T.P[i], pts = T.P.map(p => p.hand.reduce((a, id) => a + cardVal(T.C[id]), 0));
    for (const p of T.P) if (p.i !== i && !mate(T, p.i, i)) sum += T.o.mode === 'ko' || T.o.mode === 'roul' ? 50 : pts[p.i]; for (const p of T.P) if (p.i === i || mate(T, p.i, i)) { p.sc += sum; p.won++; }
    const ord = T.P.map(p => p.i).sort((a, b) => (b === i) - (a === i) || (mate(T, b, i) ? 1 : 0) - (mate(T, a, i) ? 1 : 0) || (T.P[a].out ? 1 : 0) - (T.P[b].out ? 1 : 0) || (T.P[b].out - T.P[a].out) || pts[a] - pts[b]);
    let last = T.round >= T.o.rounds; const need = Math.floor(T.o.rounds / 2) + 1; if (!last && T.o.rounds > 1) { const m = Math.max(...T.P.map(p => p.won)); if (m >= need) last = true; }
    if (last && T.o.rounds > 1) { const m = Math.max(...T.P.map(p => p.won)), b = Math.max(...T.P.filter(p => p.won === m).map(p => p.sc)); T.champ = T.P.find(p => p.won === m && p.sc === b).i; } else T.champ = i;
    T.res = { win: i, why, pts, ord, sum, last: last ? 1 : 0, champ: last ? T.champ : -1 }; T.dl = T.t + 1e9; void win; say(T, 'over', { p: i, res: T.res, hands: T.P.map(p => p.hand.slice()) });
  }
  function ended(T, i) { if (T.P[i].hand.length || T.P[i].out) return false; finish(T, i, 'empty'); return true; }
  // a card leaves the hand and does its work. o: {s: chosen suit, to: chosen player, jump}
  function play(T, i, id, o) {
    const p = T.P[i], c = T.C[id], old = T.suit; p.hand.splice(p.hand.indexOf(id), 1); T.pile.push(id); p.st.put++; if (c.k !== 'num') p.st.act++; const could = p.hand.some(x => T.C[x].s === old && !WILD[T.C[x].k]);
    if (WILD[c.k]) { c.s = o.s >= 0 && o.s < 4 ? o.s | 0 : best(T, i); T.suit = c.s; } else T.suit = c.s;
    let to = o.to; if (NEEDS[c.k] || c.k === 'num' && c.v === 7 && T.o.seven) { if (!(to >= 0 && to < T.n) || to === i || T.P[to].out) to = pick(T, i); }
    say(T, 'play', { p: i, c: id, s: T.suit, to: to == null ? -1 : to, jump: o.jump ? 1 : 0, left: p.hand.length });
    // one card left: say ZARB! before somebody notices
    T.zw = -1; if (p.hand.length === 1) { if (p.arm || p.tl === 'auto') { p.safe = 1; p.st.zarb++; say(T, 'zarb', { p: i }); } else { p.safe = 0; T.zw = i; T.zt = T.t; } } p.arm = 0;
    if (c.k === 'clear') { const g = p.hand.filter(x => T.C[x].s === c.s && !WILD[T.C[x].k]); if (g.length) { p.hand = p.hand.filter(x => !g.includes(x)); T.pile.splice(T.pile.length - 1, 0, ...g); p.st.put += g.length; say(T, 'clear', { p: i, c: g }); if (p.hand.length === 1 && !p.safe) { T.zw = i; T.zt = T.t; } else if (!p.hand.length) T.zw = -1; } }
    if (ended(T, i)) return;
    if (DRAW[c.k]) { T.pend = { n: (T.pend ? T.pend.n : 0) + DRAW[c.k], k: DRAW[c.k], by: i, could: c.k === 'four' && !T.pend ? could : null, was: old }; return begin(T, next(T, i)); }
    if (c.k === 'mirror' && T.pend) { const q = T.pend; T.pend = null; say(T, 'mirror', { p: i, to: q.by, n: q.n }); give(T, q.by, q.n, 'mirror', i); if (T.ph === 'over') return; return begin(T, next(T, i)); }
    if (c.k === 'stop') { const v = next(T, i); say(T, 'stop', { p: v, by: i }); return begin(T, next(T, v)); }
    if (c.k === 'turn') { T.dir = -T.dir; say(T, 'dir', { d: T.dir }); return begin(T, alive(T).length === 2 ? i : next(T, i)); }
    if (c.k === 'bolt') { say(T, 'bolt', { p: i }); for (const q of T.P) if (q.i !== i && !q.out && !mate(T, q.i, i) && T.ph !== 'over' && (T.moves < T.n * 16 || q.hand.length < 3)) give(T, q.i, 1, 'bolt', i); if (T.ph === 'over') return; return begin(T, next(T, i)); }
    if (c.k === 'gift') { const g = p.hand.slice().sort((a, b) => cardVal(T.C[b]) - cardVal(T.C[a]) || a - b).slice(0, Math.min(2, p.hand.length - 1)); if (g.length) { p.hand = p.hand.filter(x => !g.includes(x)); T.P[to].hand.push(...g); T.P[to].safe = 0; T.P[to].arm = 0; say(T, 'gift', { p: i, to, c: g }); koCheck(T, to); if (T.ph === 'over') return; if (p.hand.length === 1 && !p.safe) { T.zw = i; T.zt = T.t; } } return begin(T, next(T, i)); }
    if (c.k === 'storm') { const a = alive(T), all = []; const cnt = a.map(q => q.hand.length); for (const q of a) { all.push(...q.hand); q.hand = []; q.safe = 0; q.arm = 0; } shuffle(all, T.r); let k = 0; a.forEach((q, j) => { q.hand = all.slice(k, k + cnt[j]); k += cnt[j]; if (q.hand.length === 1) q.safe = 1; }); T.zw = -1; say(T, 'storm', { p: i }); return begin(T, next(T, i)); }
    if (c.k === 'num' && c.v === 7 && T.o.seven) { const q = T.P[to], h = p.hand; p.hand = q.hand; q.hand = h; p.safe = p.hand.length === 1 ? 1 : 0; q.safe = q.hand.length === 1 ? 1 : 0; T.zw = -1; say(T, 'swap', { p: i, to }); return begin(T, next(T, i)); }
    if (c.k === 'num' && c.v === 0 && T.o.seven) { const a = alive(T), hs = a.map(q => q.hand), m = a.length; a.forEach((q, j) => { q.hand = hs[(j - T.dir + m) % m]; q.safe = q.hand.length === 1 ? 1 : 0; }); T.zw = -1; say(T, 'round1', { p: i, d: T.dir }); return begin(T, next(T, i)); }
    if (c.k === 'bomb') { if (T.bomb) T.bomb.at = Math.max(T.t + 2500, T.bomb.at - 4000); else T.bomb = { p: i, at: T.t + 9000 + T.r() * 12000, by: i, t0: T.t }; say(T, 'bomb', { p: i }); return begin(T, next(T, i)); }
    if (c.k === 'duel') { const w = 3000 + T.r() * 2400; T.duel = { a: i, b: to, go: T.t + w, ms: {}, w }; T.ph = 'duel'; T.dl = T.t + w + 3200; say(T, 'duel', { p: i, to, w: Math.round(w) }); return; }
    begin(T, next(T, i));
  }
  const cost = T => T.moves > T.n * 16 ? 1 : T.n > 6 || T.moves > T.n * 10 ? 2 : 3;
  function duelEnd(T) { const D = T.duel; if (!D) return; const a = D.ms[D.a], b = D.ms[D.b], sc = v => v == null ? 9e3 : v < 0 ? 8e3 : v; const lose = sc(a) === sc(b) ? (T.r() < .5 ? D.a : D.b) : sc(a) < sc(b) ? D.b : D.a; T.duel = null; T.ph = 'play'; say(T, 'duelend', { a: D.a, b: D.b, ma: a == null ? null : a, mb: b == null ? null : b, lose }); give(T, lose, cost(T), 'duel', lose === D.a ? D.b : D.a); if (T.ph === 'over') return; begin(T, next(T, D.a)); }
  // the best suit for a hand, a target for a card
  function best(T, i) { const n = [0, 0, 0, 0]; for (const id of T.P[i].hand) { const c = T.C[id]; if (c.s >= 0 && !WILD[c.k]) n[c.s] += 1 + cardVal(c) * .02; } let b = 0; for (let s = 1; s < 4; s++) if (n[s] > n[b]) b = s; return n[b] ? b : Math.floor(T.r() * 4); }
  function pick(T, i) { let b = -1, v = 1e9; for (const p of T.P) if (p.i !== i && !p.out && !mate(T, p.i, i)) { const q = p.hand.length + T.r() * .9; if (q < v) { v = q; b = p.i; } } return b < 0 ? next(T, i) : b; }
  // ---- what a player asks for. returns true when it was allowed
  function act(T, i, a) {
    const p = T.P[i]; if (!p || p.out || !a) return false; if (T.o.mode === 'roul') return rAct(T, i, a); const my = T.turn === i && T.ph === 'play';
    if (a.t === 'play') {
      const id = a.c | 0; if (!p.hand.includes(id)) return false; if (T.ph !== 'play') return false; const o = { s: a.s == null ? -1 : a.s | 0, to: a.to == null ? -1 : a.to | 0 };
      if (my) { if (T.drawn && id !== T.drawn) return false; if (!fits(T, id)) return false; play(T, i, id, o); return true; }
      if (T.o.jump && !T.pend && !T.drawn && same(T.C[id], top(T)) && !WILD[T.C[id].k] && T.t - T.t0 < T.o.turn * 1000) { say(T, 'jump', { p: i }); T.turn = i; o.jump = 1; play(T, i, id, o); return true; } return false;
    }
    if (a.t === 'draw' && my) {
      if (T.pend) { const q = T.pend; T.pend = null; give(T, i, q.n, 'pend', q.by); if (T.ph === 'over') return true; begin(T, next(T, i)); return true; }
      if (T.drawn) return false; let g = [], k = 0; do { const h = give(T, i, 1, 'self'); if (!h.length) break; g = h; k++; if (p.out || T.ph === 'over') break; } while (T.o.till && !fits(T, g[0]) && k < 40);
      if (T.ph === 'over') return true; if (p.out) { begin(T, next(T, i)); return true; } if (g.length && fits(T, g[0])) { T.drawn = g[0]; T.dl = Math.max(T.dl, T.t + 5000); p.bt = 0; say(T, 'may', { p: i, c: g[0] }); } else begin(T, next(T, i)); return true;
    }
    if (a.t === 'pass' && my && T.drawn) { begin(T, next(T, i)); return true; }
    if (a.t === 'doubt' && my && T.pend && T.o.bluff && T.pend.could != null) { const q = T.pend, liar = q.could; T.pend = null; say(T, 'doubt', { p: i, by: q.by, ok: liar ? 1 : 0, s: q.was }); if (liar) { give(T, q.by, q.n, 'doubt', i); if (T.ph !== 'over') begin(T, i); } else { give(T, i, q.n + 2, 'doubt', q.by); if (T.ph !== 'over') begin(T, next(T, i)); } return true; }
    if (a.t === 'zarb') {
      if (T.zw === i && p.hand.length === 1) { p.safe = 1; T.zw = -1; p.st.zarb++; say(T, 'zarb', { p: i }); return true; }
      if (p.hand.length === 2 && my && !p.arm) { p.arm = 1; say(T, 'arm', { p: i }); return true; } return false;
    }
    if (a.t === 'catch') { const v = T.zw; if (v == null || v < 0 || v === i || mate(T, v, i) || T.t - T.zt < 900) return false; T.zw = -1; p.st.caught++; T.P[v].st.miss++; say(T, 'catch', { p: i, to: v }); const pd = T.turn; give(T, v, 2, 'catch', i); void pd; return true; }
    if (a.t === 'hit' && T.duel && (T.duel.a === i || T.duel.b === i) && T.duel.ms[i] == null) { const ms = Number(a.ms); T.duel.ms[i] = !(ms >= 0) ? -1 : clamp(Math.round(ms), 60, 3000); const D = T.duel; if (T.duel.ms[i] < 0) say(T, 'early', { p: i }); if (D.ms[D.a] != null && D.ms[D.b] != null) D.end = T.t + 350; return true; }
    return false;
  }
  // ---- bots
  function botMove(T, i) {
    const p = T.P[i], lv = p.lv == null ? 1 : p.lv, L = T.drawn ? (fits(T, T.drawn) ? [T.drawn] : []) : legal(T, i), nx = T.P[next(T, i)];
    if (p.sl && !T.pend && !T.drawn && T.r() < p.sl) return { t: 'draw' }; // a dreamer: overlooks his card (road of tables, first tables)
    if (T.pend && T.o.bluff && T.pend.could != null && T.r() < [.08, .16, .22][lv]) return { t: 'doubt' };
    if (!L.length) return { t: T.drawn ? 'pass' : 'draw' }; const cnt = [0, 0, 0, 0]; for (const id of p.hand) { const c = T.C[id]; if (c.s >= 0 && !WILD[c.k]) cnt[c.s]++; } const min = Math.min(...T.P.filter(q => q.i !== i && !q.out && !mate(T, q.i, i)).map(q => q.hand.length)), left = p.hand.length;
    let b = L[0], bv = -1e9; for (const id of L) { const c = T.C[id]; let v = cardVal(c) * .25 + (c.s >= 0 && !WILD[c.k] ? cnt[c.s] * 1.6 : 0);
      if (WILD[c.k]) v -= left > 3 ? 14 : -4; if (DRAW[c.k]) v += nx.hand.length <= 3 ? 16 : 2; if (T.o.team && mate(T, nx.i, i) && (DRAW[c.k] || c.k === 'stop')) v -= 14; if (c.k === 'stop') v += nx.hand.length <= 2 ? 12 : 1; if (c.k === 'clear') v += cnt[c.s] * 5; if (c.k === 'storm') v += (left - min) * 5 - 6; if (c.k === 'num' && c.v === 7 && T.o.seven) v += (left - 1 - min) * 6; if (c.k === 'mirror' && !T.pend) v -= 10; if (T.pend) v += 20; if (c.k === 'bolt') v += 5; if (c.k === 'duel') v += 4;
      v += T.r() * [26, 9, 2][lv]; if (v > bv) { bv = v; b = id; } }
    const a = { t: 'play', c: b, s: lv ? best(T, i) : Math.floor(T.r() * 4) }; if (lv === 2 && WILD[T.C[b].k]) { let bs = a.s, bq = -1; for (let s = 0; s < 4; s++) { const q = cnt[s] - (T.C[b].s === s ? 1 : 0); if (q > bq) { bq = q; bs = s; } } a.s = bs; } return a;
  }
  function tick(T, now) { // now in ms, always growing
    T.t = now; if (T.o.mode === 'roul') return rTick(T, now); if (T.ph === 'deal') { if (now >= T.dl) begin(T, T.turn); return; } if (T.ph === 'over') return;
    if (T.te) { if (!T.w60 && now >= T.te - 60000) { T.w60 = 1; if (T.o.gt > 60) say(T, 'last', { s: 60 }); } if (now >= T.te && !T.duel) return timeUp(T); }
    if (T.duel) { const D = T.duel; for (const i of [D.a, D.b]) { const p = T.P[i]; if ((p.bot || p.off) && D.ms[i] == null) { if (!D['r' + i]) D['r' + i] = [430, 330, 265][p.lv == null ? 1 : p.lv] + T.r() * 190 + (p.off ? 500 : 0); if (now >= D.go + D['r' + i]) act(T, i, { t: 'hit', ms: D['r' + i] }); } } if (D.end && now >= D.end || now >= T.dl) duelEnd(T); return; }
    if (T.bomb && now >= T.bomb.at) { const i = T.bomb.p, by = T.bomb.by; T.bomb = null; say(T, 'boom', { p: i }); give(T, i, cost(T), 'boom', by); if (T.ph === 'over') return; if (T.P[i].out && T.turn === i) { T.pend = null; begin(T, next(T, i)); } return; }
    // bots notice a forgotten ZARB!, and say their own
    if (T.zw >= 0) { const z = T.P[T.zw]; if (z.bot || z.off) { if (!z.zt || z.zf !== T.zt) { z.zf = T.zt; z.zt = T.zt + (T.r() < [.62, .84, .97][z.lv == null ? 1 : z.lv] ? 250 + T.r() * 500 : 1e9); } if (now >= z.zt) act(T, z.i, { t: 'zarb' }); }
      if (T.zw >= 0 && T.zc !== T.zt) { T.zc = T.zt; T.zb = []; for (const p of T.P) if (p.bot && !p.out && p.i !== T.zw && !mate(T, p.i, T.zw) && T.r() < [.12, .3, .55][p.lv == null ? 1 : p.lv]) T.zb.push([p.i, T.zt + 1700 + T.r() * 2600]); }
      if (T.zw >= 0) for (const [j, at] of T.zb || []) if (now >= at) { act(T, j, { t: 'catch' }); break; }
      if (T.zw >= 0 && now - T.zt > 6500) T.zw = -1; if (T.ph === 'over') return; }
    const p = T.P[T.turn]; if (p.bot || p.off || p.auto) { if (!p.bt) p.bt = Math.max(now, T.fast ? 0 : T.hu || 0) + (T.fast ? 60 : (T.drawn ? 550 : 850) + T.r() * (p.lv === 2 ? 700 : 1300)); if (now >= p.bt) { p.bt = 0; if (p.hand.length === 2 && T.r() < .5 && T.r() < [.5, .8, 1][p.lv == null ? 1 : p.lv]) p.arm = 1; if (!act(T, p.i, botMove(T, p.i))) { if (!act(T, p.i, { t: 'draw' })) act(T, p.i, { t: 'pass' }); } } }
    else if (now >= T.dl) { p.miss++; if (p.miss >= 2) { p.auto = 1; say(T, 'auto', { p: p.i, on: 1 }); } if (!act(T, p.i, { t: 'draw' })) act(T, p.i, { t: 'pass' }); if (T.ph === 'play' && T.turn === p.i && T.drawn) act(T, p.i, { t: 'pass' }); }
  }
  // ================= ROULETTE: cards face down, one colour is true, who is caught presses the button of the machine =================
  // the machine has 6 chambers, some are loaded. A quiet press makes the next one more dangerous; after a bang it is loaded anew.
  // phases: deal -> play (put 1-3 cards face down, or SHOW! = turn over the last ones) -> press -> deal ... until one is left
  const CHAM = 6, rTrue = (T, id) => { const c = T.C[id]; return c.s === T.suit || c.k === 'any'; };
  function rLoad(T) { const a = alive(T).length; T.ld = T.full ? CHAM : T.o.ld || (a > 5 ? 2 : 1); T.ch = shuffle(Array.from({ length: CHAM }, (_, i) => i < T.ld ? 1 : 0), T.r); T.sh = 0; }
  function rStart(T) {
    T.round++; T.dir = 1; T.pend = null; T.drawn = 0; T.bomb = null; T.duel = null; T.res = null; T.zw = -1; T.moves = 0; T.w60 = 0; T.full = 0; T.dn = 0; T.suit = -1; T.hold = 0;
    for (const p of T.P) { p.hand = []; p.out = 0; p.miss = 0; p.safe = 0; p.hp = T.o.hp + (p.xh | 0); p.mhp = p.hp; p.sp = 1; p.st = { drew: 0, put: 0, act: 0, zarb: 0, caught: 0, miss: 0, lie: 0, call: 0, press: 0 }; }
    rLoad(T); T.first = T.round === 1 ? Math.floor(T.r() * T.n) : (T.first + 1) % T.n; T.te = T.o.gt ? T.t + 3500 + T.o.gt * 1000 : 0; say(T, 'round', { r: T.round, rl: 1, turn: T.first }); rDeal(T, T.first);
  }
  function rDeal(T, i) { // five new cards for everybody and a new colour
    const A = alive(T), a = A.length, N = a * 5 + 3, old = T.suit, L = []; do T.suit = Math.floor(T.r() * SUITS); while (T.suit === old); T.dn++; T.C = {}; T.last = null; T.pile = []; T.cl = 0; T.must = 0; T.who = -1; T.x = 0; T.turn = i;
    const w = Math.max(1, Math.round(N * .06)), b = a < 6 ? 1 : 2, t = Math.round(N * .33); for (let k = 0; k < w; k++) L.push({ k: 'any', s: -1, v: -1 }); for (let k = 0; k < b; k++) L.push({ k: 'bomb', s: T.suit, v: -1 }); for (let k = 0; k < t; k++) L.push({ k: 'num', s: T.suit, v: Math.floor(T.r() * 10) });
    T.K = L.length; for (let k = 0; L.length < N; k++) L.push({ k: 'num', s: (T.suit + 1 + k % 3) % SUITS, v: Math.floor(T.r() * 10) });
    T.deck = shuffle(L.map((c, k) => { c.id = T.dn * 100 + k + 1; T.C[c.id] = c; return c.id; }), T.r); T.N = N; for (const p of T.P) { p.hand = []; p.mine = []; if (!p.out) for (let k = 0; k < 5; k++) p.hand.push(T.deck.pop()); }
    T.ph = 'deal'; say(T, 'rdeal', { s: T.suit, K: T.K, N, turn: i, d: T.dn, al: A.map(p => p.i) }); T.dl = T.t + Math.min(T.hold, 6000); T.hold = 0;
  }
  function rBegin(T, i) { const h = Math.min(T.hold || 0, 4500), p = T.P[i]; T.hold = 0; T.hu = T.t + h; T.turn = i; T.ph = 'play'; T.moves++; T.dl = T.hu + T.o.turn * 1000; T.t0 = T.hu; p.bt = 0; T.must = T.last && !T.P.some(q => q.i !== i && !q.out && q.hand.length) ? 1 : 0; say(T, 'turn', { p: i, pend: 0, must: T.must }); }
  function rNext(T, i) { let j = i; for (let k = 0; k < T.n; k++) { j = (j + 1) % T.n; if (!T.P[j].out && T.P[j].hand.length) return j; } return i; }
  function rReady(T) { const h = Math.min(T.hold || 0, 6000), p = T.P[T.who]; T.hold = 0; T.hu = T.t + h; T.ph = 'press'; T.turn = T.who; T.dl = T.hu + 9000; p.bt = 0; say(T, 'ready', { p: T.who, x: T.x, sh: T.sh, ld: T.ld }); }
  function rAct(T, i, a) {
    const p = T.P[i];
    if (T.ph === 'play' && T.turn === i) {
      if (a.t === 'put') {
        const c = Array.isArray(a.c) ? a.c.map(x => x | 0) : []; if (T.must || !c.length || c.length > 3 || new Set(c).size !== c.length || c.some(x => !p.hand.includes(x))) return false;
        p.hand = p.hand.filter(x => !c.includes(x)); p.mine.push(...c); T.pile.push(...c); T.last = { by: i, c }; T.cl += c.length; const lie = c.some(x => !rTrue(T, x)) ? 1 : 0; p.st.put += c.length; p.st.lie += lie; p.lied = lie;
        // a bot that lies may show it on the face; sometimes an honest one is nervous too
        const lv = p.lv == null ? 1 : p.lv, tell = p.bot && T.r() < (lie ? [.55, .3, .1][lv] : .06) ? 1 : 0; say(T, 'put', { p: i, c, left: p.hand.length, tell }); rBegin(T, rNext(T, i)); return true;
      }
      if (a.t === 'show' && T.last) {
        const q = T.last, bad = q.c.some(x => !rTrue(T, x)) ? 1 : 0, x = q.c.some(y => T.C[y].k === 'bomb') ? 2 : 1; T.who = bad ? q.by : i; T.x = x; T.last = null; p.st.call += bad; if (bad) T.P[q.by].st.caught++;
        say(T, 'show', { p: i, by: q.by, c: q.c, ok: bad, lose: T.who, x }); rReady(T); return true;
      }
      return false;
    }
    if (T.ph === 'press' && T.who === i) {
      if (a.t === 'spin' && p.sp > 0 && T.sh > 0 && !T.full) { p.sp--; rLoad(T); say(T, 'spin', { p: i, sh: 0, ld: T.ld }); rReady(T); return true; }
      if (a.t === 'press') {
        const hit = T.full || T.ch[T.sh] ? 1 : 0; T.x--; p.st.press++; if (hit) { p.hp--; T.x = 0; } else T.sh++; say(T, 'press', { p: i, hit, sh: T.sh, hp: p.hp, x: T.x, ld: T.ld });
        if (p.hp <= 0) { p.out = T.P.filter(q => q.out).length + 1; p.hand = []; say(T, 'ko', { p: i, c: 0 }); } const A = alive(T); if (A.length === 1) { finish(T, A[0].i, 'last'); return true; }
        if (T.te && T.t >= T.te && !T.full) { T.full = 1; rLoad(T); say(T, 'full', {}); } else if (hit) rLoad(T); if (T.x > 0) { rReady(T); return true; }
        rDeal(T, p.out ? next(T, i) : i); return true;
      }
    }
    return false;
  }
  // how a bot thinks: how likely is it that the last cards were true?
  function rLie(T, i) {
    const p = T.P[i], q = T.last, n = q.c.length, seen = p.hand.concat(p.mine), tu = T.K - seen.filter(x => rTrue(T, x)).length, un = T.N - seen.length; if (n > tu) return 1; const pr = clamp(tu / un, 0, 1), h = T.P[q.by].hand.length + n; let at = 0, c = 1;
    for (let k = 0; k <= h; k++) { if (k) c = c * (h - k + 1) / k; if (k >= n) at += c * Math.pow(pr, k) * Math.pow(1 - pr, h - k); } let tr = at * .84; const over = T.cl - p.mine.length - tu; if (over > 0) tr *= Math.pow(.55, over); return 1 - tr;
  }
  function rBot(T, i) {
    const p = T.P[i], lv = p.lv == null ? 1 : p.lv, g = p.hand.filter(x => rTrue(T, x)), j = p.hand.filter(x => !rTrue(T, x)); if (T.must) return { t: 'show' };
    if (T.last) { const v = rLie(T, i) + (T.r() - .5) * [.8, .4, .14][lv]; if (v > (g.length ? .58 : .48)) return { t: 'show' }; }
    g.sort((a, b) => (T.C[a].k === 'any') - (T.C[b].k === 'any') || a - b); const r = T.r(); if (g.length && r > (lv === 2 ? .1 : .05)) { let k = 1; if (g.length > 1 && T.r() < .45) k++; if (g.length > 2 && k === 2 && T.r() < .35) k++; const c = g.slice(0, k); if (k < 3 && j.length && T.r() < [.16, .12, .14][lv]) c.push(j[0]); return { t: 'put', c }; }
    const a = j.length ? j : g; return { t: 'put', c: a.slice(0, a.length > 1 && T.r() < [.4, .24, .16][lv] ? 2 : 1) };
  }
  function rTick(T, now) {
    if (T.ph === 'over') return; if (T.te && !T.w60 && T.o.gt > 60 && now >= T.te - 60000) { T.w60 = 1; say(T, 'last', { s: 60 }); } if (T.ph === 'deal') { if (now >= T.dl) rBegin(T, T.turn); return; }
    const p = T.P[T.turn], pr = T.ph === 'press'; if (p.bot || p.off || p.auto) { if (!p.bt) p.bt = Math.max(now, T.fast ? 0 : T.hu || 0) + (T.fast ? 60 : (pr ? 1000 : 1100) + T.r() * (pr ? 1300 : 1500)); if (now < p.bt) return; p.bt = 0;
      if (pr) { const d = T.ld / (CHAM - T.sh); if (p.sp > 0 && T.sh > 1 && d > .3 && T.r() < [.35, .7, .95][p.lv == null ? 1 : p.lv] && rAct(T, p.i, { t: 'spin' })) return; rAct(T, p.i, { t: 'press' }); } else if (!rAct(T, p.i, rBot(T, p.i))) rAct(T, p.i, T.must ? { t: 'show' } : { t: 'put', c: [p.hand[0]] }); }
    else if (now >= T.dl) { if (!pr) { p.miss++; if (p.miss >= 2) { p.auto = 1; say(T, 'auto', { p: p.i, on: 1 }); } } if (pr) rAct(T, p.i, { t: 'press' }); else if (T.must) rAct(T, p.i, { t: 'show' }); else rAct(T, p.i, { t: 'put', c: [p.hand.find(x => rTrue(T, x)) || p.hand[0]] }); }
  }
  // ---- what one player may see: own cards, the numbers of the others
  function view(T, i) {
    const D = T.duel; return { o: T.o, n: T.n, me: i, ph: T.ph, r: T.round, suit: T.suit, dir: T.dir, turn: T.turn, left: Math.max(0, Math.round(T.dl - T.t)), dn: T.o.mode === 'roul' ? 0 : T.deck.length, top: T.pile.length && T.o.mode !== 'roul' ? pub(T, T.pile[T.pile.length - 1]) : null, pend: T.pend ? { n: T.pend.n, k: T.pend.k, by: T.pend.by, d: T.o.bluff && T.pend.could != null ? 1 : 0 } : null, drawn: i >= 0 && T.turn === i ? T.drawn : 0, bomb: T.bomb ? { p: T.bomb.p } : null, duel: D ? { a: D.a, b: D.b, left: Math.round(D.go - T.t) } : null, zw: T.zw == null ? -1 : T.zw, seq: T.seq, rl: T.o.mode === 'roul' ? { by: T.last ? T.last.by : -1, c: T.last ? T.last.c.length : 0, all: T.pile.length, sh: T.sh, ld: T.ld, K: T.K, N: T.N, x: T.x, must: T.must, full: T.full } : undefined, tl: T.te ? Math.max(0, Math.round(T.te - T.t)) : -1, hand: i >= 0 ? T.P[i].hand.map(id => pub(T, id)) : [], arm: i >= 0 && T.P[i].arm ? 1 : 0, nx: i >= 0 && T.P[i].tl === 'eye' && T.deck.length ? pub(T, T.deck[T.deck.length - 1]) : null, res: T.res, P: T.P.map(p => ({ id: p.id, nm: p.name, h: p.hero, b: p.back, n: p.hand.length, out: p.out, off: p.off ? 1 : 0, bot: p.bot ? 1 : 0, auto: p.auto ? 1 : 0, safe: p.safe, hp: p.hp, mhp: p.mhp, sp: p.sp, sc: p.sc, won: p.won, st: T.ph === 'over' ? p.st : undefined })) };
  }
  const pub = (T, id) => { const c = T.C[id]; return [id, c.k, c.s, c.v]; };
  // an event as one player sees it (faces of other people's cards stay hidden)
  function seen(T, e, i) {
    if (e.k === 'draw') return Object.assign({}, e, { c: e.p === i ? e.c.map(x => pub(T, x)) : e.c.length });
    if (e.k === 'gift') return Object.assign({}, e, { c: e.p === i || e.to === i ? e.c.map(x => pub(T, x)) : e.c.length });
    if (e.k === 'may') return e.p === i ? e : { k: 'may', n: e.n, p: e.p }; if (e.k === 'arm') return e.p === i ? e : null;
    if (e.k === 'rdeal') return Object.assign({}, e, { h: i >= 0 ? T.P[i].hand.map(x => pub(T, x)) : null });
    if (e.k === 'put') return Object.assign({}, e, { c: e.p === i ? e.c.map(x => pub(T, x)) : e.c.length }); if (e.k === 'show') return Object.assign({}, e, { c: e.c.map(x => pub(T, x)) }); if (e.k === 'round' && e.rl) return e;
    if (e.k === 'play' || e.k === 'round') return Object.assign({}, e, { c: pub(T, e.c) }); if (e.k === 'clear') return Object.assign({}, e, { c: e.c.map(x => pub(T, x)) });
    if (e.k === 'over') return Object.assign({}, e, { hands: e.hands.map(h => h.map(x => pub(T, x))) }); return e;
  }
  // what the bots do with their faces and tomatoes. returns [player, thing, target] or null. things: 0-7 faces, 20-27 thrown
  function social(T, e) {
    const b = i => i >= 0 && T.P[i] && T.P[i].bot && !T.P[i].out, r = T.r();
    if (e.k === 'press') { if (!e.hit) return b(e.p) && e.sh > 2 && r < .6 ? [e.p, 1, -1] : null; const o = T.P.filter(p => b(p.i) && p.i !== e.p); return o.length && r < .7 ? [o[Math.floor(T.r() * o.length)].i, 0, -1] : null; } if (e.k === 'show') return e.ok && b(e.p) && r < .4 ? [e.p, 0, -1] : !e.ok && b(e.by) && r < .4 ? [e.by, 1, -1] : null;
    if (e.k === 'draw' && e.c.length > 2 && b(e.p)) return r < .34 && e.by >= 0 && e.by !== e.p ? [e.p, 20 + Math.floor(T.r() * 5), e.by] : r < .75 ? [e.p, 2 + Math.floor(T.r() * 2), -1] : null;
    if (e.k === 'catch' && b(e.p)) return [e.p, 0, -1]; if (e.k === 'mirror' && b(e.p)) return r < .7 ? [e.p, 1, -1] : null; if (e.k === 'duelend') { const w = e.lose === e.a ? e.b : e.a; return b(w) && r < .6 ? [w, 1, -1] : null; }
    if (e.k === 'boom') { const o = T.P.filter(p => b(p.i) && p.i !== e.p); return o.length && r < .6 ? [o[Math.floor(T.r() * o.length)].i, 0, -1] : null; } if (e.k === 'stop' && b(e.p)) return r < .3 ? [e.p, 2, -1] : null; if (e.k === 'over' && b(e.p)) return [e.p, 1, -1]; return null;
  }
  function wake(T, i) { const p = T.P[i]; p.miss = 0; if (p.auto) { p.auto = 0; if (T.turn === i && (T.ph === 'play' || T.ph === 'press')) T.dl = Math.max(T.dl, T.t + 6000); say(T, 'auto', { p: i, on: 0 }); } }
  function check(T) { if (T.o.mode === 'roul') { const all = T.deck.concat(T.pile, ...T.P.map(p => p.hand)); return new Set(all).size === all.length && (T.ph === 'over' || all.length === T.N) ? '' : 'roulette ' + all.length + '/' + T.N; } const s = new Set(), all = T.deck.concat(T.pile, ...T.P.map(p => p.hand)); for (const id of all) { if (s.has(id)) return 'double ' + id; s.add(id); } return s.size === T.N ? '' : 'lost ' + (T.N - s.size); }
  return { GTS, CHAM, rBot, rLie, create, startRound, act, tick, view, seen, wake, social, legal, fits, top, next, mate, check, cleanOpts, cost, cardVal, makeDeck, rng, shuffle, DEF, MODES, WILD, DRAW, NEEDS, VAL };
});
