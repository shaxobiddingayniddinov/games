// BURA CLUB rules engine: two old card games with 36 cards. One file for the phone (bots) and for the room server.
// bura  = 3 cards in hand, the first who opens 31 points in his tricks wins the deal.
// kozel = 4 cards in hand (burkozel), all 120 points are played; who has less than 60 gets penalty points, 12 of them = the goat.
// State is plain data; every change goes through act()/tick(); what happened is written to T.ev (for sounds and animation).
(function (root, make) { const m = make(); if (typeof module === 'object' && module.exports) module.exports = m; else root.BURAE = m; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // a card = number 0..35: suit*9 + rank. suits 0 spades, 1 hearts, 2 clubs, 3 diamonds; ranks 0 = six .. 3 = nine, 4 J, 5 Q, 6 K, 7 ten, 8 ace
  const PT = [0, 0, 0, 0, 2, 3, 4, 10, 11], S = c => c / 9 | 0, R = c => c % 9, pt = c => PT[c % 9], sum = a => a.reduce((s, c) => s + pt(c), 0);
  // turn = seconds to think, to = wins (bura) or penalty points (kozel) that end the match, dark = thrown cards lie face down, team = 2 against 2
  const DEF = { mode: 'bura', turn: 25, to: 0, dark: 1, team: 0 }, MODES = ['bura', 'kozel'], TOS = { bura: [1, 2, 3, 5], kozel: [4, 6, 12] };
  const HAND = { bura: 3, kozel: 4 }, MAXN = { bura: 6, kozel: 4 };
  function rng(seed) { let s = seed >>> 0 || 1; const f = () => { s = s + 0x6D2B79F5 >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.get = () => s; f.set = v => { s = v >>> 0; }; return f; }
  function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function cleanOpts(o) {
    const q = Object.assign({}, DEF); if (o && typeof o === 'object') for (const k in DEF) if (o[k] != null) q[k] = k === 'mode' ? (MODES.includes(o[k]) ? o[k] : DEF.mode) : +o[k] || 0;
    q.turn = [10, 15, 25, 40].includes(q.turn) ? q.turn : 25; q.to = TOS[q.mode].includes(q.to) ? q.to : q.mode === 'bura' ? 3 : 12; q.dark = q.dark ? 1 : 0; q.team = q.team ? 1 : 0; return q;
  }
  // ---- a table. seats: [{id, name, hero, back, bot, lv}]
  function create(seats, opts, seed) {
    const o = cleanOpts(opts), n = seats.length; if (n !== 4) o.team = 0; if (n > MAXN[o.mode]) o.mode = 'bura', o.to = 3;
    return { o, H: HAND[o.mode], seed: seed >>> 0, r: rng(seed), n, P: seats.map((s, i) => Object.assign({ i, hand: [], got: [], off: 0, sc: 0, st: null, tot: { tr: 0, pts: 0, bura: 0, open: 0, bad: 0, dry: 0 } }, s)), deck: [], trump: 0, tc: -1, lead: 0, turn: 0, tr: [], best: -1, ph: 'deal', t: 0, dl: 0, round: 0, stake: 1, seen: {}, last: -1, call: null, ev: [], seq: 0, first: 0, res: null };
  }
  const side = (T, i) => T.o.team ? i % 2 : i, mate = (T, a, b) => a !== b && side(T, a) === side(T, b), sides = T => T.o.team ? [0, 1] : T.P.map(p => p.i);
  const gotOf = (T, s) => T.P.filter(p => side(T, p.i) === s).reduce((a, p) => a.concat(p.got), []), ptsOf = (T, s) => sum(gotOf(T, s).map(g => g.c));
  const HOLD = { round: 0, lead: 350, beat: 350, drop: 250, take: 1000, call: 1500, open: 2600, draw: 120 };
  const say = (T, k, o) => { T.hold = (T.hold || 0) + (HOLD[k] || 0); const e = Object.assign({ k, n: ++T.seq }, o); T.ev.push(e); return e; };
  function startRound(T) {
    T.round++; T.deck = shuffle(T.fix ? T.fix.slice() : [...Array(36).keys()], T.r); if (T.fix) { T.deck = T.fix.slice(); T.fix = null; } T.tr = []; T.best = -1; T.seen = {}; T.last = -1; T.call = null; T.res = null; T.moves = 0; T.hold = 0;
    for (const p of T.P) { p.hand = []; p.got = []; p.miss = 0; p.st = { tr: 0, top: 0 }; }
    T.first = T.round === 1 ? Math.floor(T.r() * T.n) : (T.first + 1) % T.n; if (T.f0 >= 0 && T.round === 1) T.first = T.f0;
    for (let k = 0; k < T.H; k++) for (let j = 0; j < T.n; j++) T.P[(T.first + j) % T.n].hand.push(T.deck.pop());
    // a deal where somebody already holds a winning hand is dealt again
    if (T.o.mode === 'bura' && T.deck.length) { const tr = S(T.deck[0]); if (T.P.some(p => ['bura', 'moscow'].includes(comboOf(T, p.hand, tr)))) { T.round--; if (T.round) T.first = (T.first + T.n - 1) % T.n; return startRound(T); } }
    T.tc = T.deck[0]; T.trump = S(T.tc); T.seen[T.tc] = 1; T.lead = T.turn = T.first; T.ph = 'deal'; T.dl = T.t + 1500 + T.n * T.H * 130; say(T, 'round', { r: T.round, tc: T.tc, lead: T.lead, stake: T.stake });
  }
  // ---- what beats what
  const over = (a, b, tr) => S(a) === S(b) ? R(a) > R(b) : S(a) === tr; // does a beat b
  // can the cards A beat the cards B, each its own one (any order)
  function beats(A, B, tr) { if (A.length !== B.length) return false; const n = B.length, u = []; const go = k => { if (k === n) return true; for (let i = 0; i < n; i++) if (!u[i] && over(A[i], B[k], tr)) { u[i] = 1; if (go(k + 1)) return true; u[i] = 0; } return false; }; return go(0); }
  // the hand as a combination: '' or its name
  function comboOf(T, h, tr) {
    if (h.length !== T.H) return ''; const t = tr == null ? T.trump : tr, n = f => h.filter(f).length, same = h.every(c => S(c) === S(h[0]));
    if (T.H === 3) { if (n(c => R(c) === 8) === 3) return 'moscow'; if (n(c => S(c) === t) === 3) return 'bura'; if (n(c => R(c) === 0) === 3 && h.some(c => S(c) === t)) return 'small'; return same ? 'young' : ''; }
    if (same) return S(h[0]) === t ? 'bura' : 'young'; if (n(c => R(c) === 8) === 4 || n(c => R(c) === 7) === 4) return 'ends'; if (n(c => R(c) === 8) === 3 && h.includes(t * 9 + 8)) return 'moscow'; return '';
  }
  const RANK = { bura: { moscow: 4, bura: 3, small: 2, young: 1 }, kozel: { bura: 4, young: 3, moscow: 2, ends: 1 } }, cr = (T, k) => k ? RANK[T.o.mode][k] : 0, wins = (T, k) => T.o.mode === 'bura' && (k === 'bura' || k === 'moscow');
  // may these cards be led
  function canLead(T, h, c) { if (!c.length || c.length > h.length) return false; if (c.every(x => S(x) === S(c[0]))) return true; return c.length === T.H && h.length === T.H && !!comboOf(T, c); }
  const bestSet = T => T.best < 0 ? null : T.tr[T.best].c;
  // ---- the turn of a player starts
  function begin(T, i) { if (T.ph === 'over') return; const h = Math.min(T.hold || 0, 4200); T.hold = 0; T.turn = i; T.ph = 'play'; T.hu = T.t + h; T.dl = T.hu + T.o.turn * 1000; const p = T.P[i]; p.bt = 0; say(T, 'turn', { p: i, lead: T.tr.length ? 0 : 1 }); }
  // a new trick: who holds a combination may ask to lead out of turn
  function newTrick(T) {
    T.tr = []; T.best = -1; const lc = cr(T, comboOf(T, T.P[T.lead].hand)), w = [];
    for (let k = 1; k < T.n; k++) { const i = (T.lead + k) % T.n, c = comboOf(T, T.P[i].hand); if (c && cr(T, c) > lc) w.push(i); }
    if (!w.length) return begin(T, T.lead); const h = Math.min(T.hold || 0, 4200); T.hold = 0; T.ph = 'call'; T.call = { w, yes: [] }; T.hu = T.t + h; T.dl = T.hu + 6500; for (const i of w) T.P[i].bt = 0; say(T, 'ask', {});
  }
  function callEnd(T) {
    const y = T.call.yes; T.call = null; if (!y.length) return begin(T, T.lead); y.sort((a, b) => cr(T, comboOf(T, T.P[b].hand)) - cr(T, comboOf(T, T.P[a].hand)) || (a - T.lead + T.n) % T.n - (b - T.lead + T.n) % T.n); announce(T, y[0]);
  }
  function announce(T, i) { // a combination is shown
    const p = T.P[i], k = comboOf(T, p.hand); p.tot.bura++; say(T, 'call', { p: i, w: k, c: p.hand.slice() }); if (wins(T, k)) return finish(T, i, k); T.lead = T.turn = i; T.ph = 'play'; lay(T, i, p.hand.slice(), k);
  }
  function lay(T, i, c, combo, fold) { // cards go on the table
    const p = T.P[i]; p.hand = p.hand.filter(x => !c.includes(x)); T.moves++;
    if (!T.tr.length) { T.lead = i; T.tr.push({ p: i, c }); T.best = 0; for (const x of c) T.seen[x] = 1; say(T, 'lead', { p: i, c, w: combo || '' }); }
    else if (!fold && beats(c, bestSet(T), T.trump)) { const old = T.tr[T.best].p; T.tr.push({ p: i, c }); T.best = T.tr.length - 1; for (const x of c) T.seen[x] = 1; say(T, 'beat', { p: i, c, o: old }); }
    else { T.tr.push({ p: i, c, d: 1 }); if (!T.o.dark) for (const x of c) T.seen[x] = 1; say(T, 'drop', { p: i, c }); }
    if (T.tr.length < T.n) return begin(T, (i + 1) % T.n); T.ph = 'take'; T.dl = T.t + 1150 + Math.min(T.hold, 900); T.hold = 0;
  }
  function take(T) { // the best one takes the trick, everybody draws
    const w = T.tr[T.best].p, p = T.P[w], all = []; let pts = 0; for (const q of T.tr) for (const c of q.c) { all.push(c); pts += pt(c); p.got.push({ c, d: q.d && T.o.dark ? q.p + 1 : 0 }); }
    p.st.tr++; p.tot.tr++; p.tot.pts += pts; if (pts > p.st.top) p.st.top = pts; T.lead = T.turn = w; T.last = w; T.tr = []; T.best = -1; say(T, 'take', { p: w, m: all.length, pts: T.o.dark ? 0 : pts });
    const need = Math.min(T.H - p.hand.length, Math.floor(T.deck.length / T.n)); if (need > 0) { const g = T.P.map(() => []); for (let k = 0; k < need; k++) for (let j = 0; j < T.n; j++) { const i = (w + j) % T.n, c = T.deck.pop(); T.P[i].hand.push(c); g[i].push(c); } say(T, 'draw', { from: w, c: g, left: T.deck.length }); }
    if (!p.hand.length) return finish(T, -1, 'end'); newTrick(T);
  }
  // ---- the deal is over. bura: who won gets the stake. kozel: penalty points
  function finish(T, i, why) {
    if (T.ph === 'over') return; T.ph = 'over'; T.call = null; const A = sides(T), pts = A.map(s => ptsOf(T, s)), trk = A.map(s => T.P.filter(p => side(T, p.i) === s).reduce((a, p) => a + p.st.tr, 0)), add = A.map(() => 0), st = T.stake; let win = -1, bad = -1;
    if (T.o.mode === 'bura') {
      if (why === 'bad') { bad = i; T.P[i].tot.bad++; if (A.length === 2) win = 1 - side(T, i); else T.stake = Math.min(4, T.stake * 2); } else if (i >= 0) win = side(T, i); else { const m = Math.max(...pts); const l = A.filter(s => pts[s] === m); if (l.length === 1) win = l[0]; else T.stake = Math.min(4, T.stake * 2); }
      if (win >= 0) { add[win] = st; T.stake = 1; }
    } else {
      const m = Math.max(...pts); if (A.length === 2 && pts[0] === pts[1]) T.stake = Math.min(4, T.stake * 2); else { A.forEach(s => { if (pts[s] < m && pts[s] < 60) add[s] = (trk[s] ? pts[s] > 30 ? 2 : 4 : 6) * st; if (!trk[s]) for (const p of T.P) if (side(T, p.i) === s) p.tot.dry++; }); T.stake = 1; const l = A.filter(s => pts[s] === m); win = l.length === 1 ? l[0] : -1; }
    }
    for (const p of T.P) p.sc += add[side(T, p.i)]; const sc = A.map(s => T.P.find(p => side(T, p.i) === s).sc), last = sc.some(v => v >= T.o.to);
    const ord = A.slice().sort((a, b) => T.o.mode === 'bura' ? sc[b] - sc[a] || pts[b] - pts[a] : sc[a] - sc[b] || pts[b] - pts[a]); // best side first
    T.res = { why, p: i, win, bad, pts, trk, add, sc, ord, st, last: last ? 1 : 0, champ: last ? ord[0] : -1, goat: last ? ord[ord.length - 1] : -1, next: T.stake }; T.dl = T.t + 1e9;
    say(T, 'over', { res: T.res, hands: T.P.map(p => p.hand.slice()), got: T.P.map(p => p.got.map(g => g.c)) });
  }
  const canOpen = (T, i) => T.o.mode === 'bura' && T.ph === 'play' && !T.tr.length && T.turn === i && T.last >= 0 && side(T, T.last) === side(T, i) && T.P[i].got.length > 0;
  // ---- what a player asks for. returns true when it was allowed
  function act(T, i, a) {
    const p = T.P[i]; if (!p || !a) return false;
    if (a.t === 'call' && T.ph === 'call') { const w = T.call.w, j = w.indexOf(i); if (j < 0) return false; w.splice(j, 1); if (a.y) T.call.yes.push(i); if (!w.length) callEnd(T); return true; }
    if (T.ph !== 'play' || T.turn !== i) return false; const lead = !T.tr.length;
    if (a.t === 'call' && lead && a.y) { const k = comboOf(T, p.hand); if (!k) return false; announce(T, i); return true; }
    if (a.t === 'open' && canOpen(T, i)) { const v = ptsOf(T, side(T, i)), ok = v >= 31; p.tot.open += ok ? 1 : 0; say(T, 'open', { p: i, pts: v, ok: ok ? 1 : 0, c: gotOf(T, side(T, i)).map(g => g.c) }); finish(T, i, ok ? 'open' : 'bad'); return true; }
    if (a.t === 'play' && Array.isArray(a.c)) {
      const c = [...new Set(a.c.map(x => x | 0))]; if (c.length !== a.c.length || c.some(x => !p.hand.includes(x))) return false;
      if (lead) { if (!canLead(T, p.hand, c)) return false; const k = c.length === T.H ? comboOf(T, c) : ''; lay(T, i, c, k && !wins(T, k) ? k : ''); return true; }
      if (c.length !== T.tr[0].c.length) return false; lay(T, i, c, '', a.d ? 1 : 0); return true;
    }
    return false;
  }
  // ---- all ways to choose k cards
  function choose(h, k) { const o = []; const go = (i, a) => { if (a.length === k) { o.push(a); return; } for (let j = i; j < h.length; j++) go(j + 1, a.concat(h[j])); }; go(0, []); return o; }
  const leads = (T, h) => { const o = []; for (let k = 1; k <= h.length; k++) for (const a of choose(h, k)) if (canLead(T, h, a)) o.push(a); return o; };
  // how much a card is worth when it stays in the hand
  // W = numbers found by playing the bots against each other (tools/bura/t/tune.js): [trump six, trump step, ten, ace, plain step, plain ten, plain ace, | lead: tempo, risk, price of cards | answer: tempo, price, loss, count of my points]
  const W = { bura: [10.35, 1.02, 2.44, 4.35, 0, 1.37, 2.36, 2.57, 1.51, 1.15, 2.65, 1.12, .38, 1.19], kozel: [7, 1, 4.6, 6, .25, .45, 4.2, 2.1, 1, .95, 1.6, .5, .5, .86], mid: [5, .7, 4, 7, .3, .6, 4.6, 2.2, 1.05, .62, 2, .62, .75, .9], easy: [1.5, .5, 1, 2, 1.2, 3, 5, 2, .4, .4, 1, .3, .4, .6] }; let w_ = W.bura;
  const keep = (c, tr, end) => { const q = R(c); return (S(c) === tr ? w_[0] + w_[1] * Math.min(q, 6) + (q > 6 ? w_[q - 5] - w_[1] * 2 : 0) : q < 7 ? w_[4] * q : w_[q - 2]) * end; };
  // the cheapest way to beat a set, or null
  function reply(h, B, tr, end) { let b = null, v = 1e9; for (const a of choose(h, B.length)) if (beats(a, B, tr)) { let q = 0; for (const c of a) q += keep(c, tr, end); if (q < v) { v = q; b = a; } } return b && { c: b, v }; }
  function cheap(h, k, tr, end, mateWins) { let b = null, v = 1e9; for (const a of choose(h, k)) { let q = 0; for (const c of a) q += keep(c, tr, end) + pt(c) * (mateWins ? -1.1 : 1); if (q < v) { v = q; b = a; } } return b; }
  // points a player may be sure of: open cards, own cards; m = cards nobody showed him
  function known(T, i) { let v = 0, m = 0; for (const p of T.P) if (side(T, p.i) === side(T, i)) for (const g of p.got) if (!g.d || g.d - 1 === i) v += pt(g.c); else m++; return { v, m }; }
  // ---- bots: guess the hands of the others many times and see how one trick ends
  function botMove(T, i) {
    const p = T.P[i]; if (p.scr && p.scr.length) { const m = p.scr.shift(); if ((m.c || []).every(c => p.hand.includes(c))) return m; } // the first lesson is a small play
    const lv = p.lv == null ? 1 : p.lv, w0 = w_ = p.w || (lv > 1 ? W[T.o.mode] : lv ? W.mid : W.easy), h = p.hand, tr = T.trump, r = T.r, k = T.tr.length ? T.tr[0].c.length : 0, B = bestSet(T); if (p.sl && r() < p.sl) { const L = k ? choose(h, k) : leads(T, h).filter(a => a.length < 3); return { t: 'play', c: L[Math.floor(r() * L.length)] }; }
    const all = T.deck.length + T.P.reduce((a, q) => a + q.hand.length, 0), end = Math.max(.12, Math.min(1, T.deck.length / 12)), un = []; for (let c = 0; c < 36; c++) if (!h.includes(c) && (lv ? !T.seen[c] || c === T.tc && T.deck.length : r() < all / 36 || !T.seen[c])) un.push(c); if (T.deck.length) { const j = un.indexOf(T.tc); if (j >= 0) un.splice(j, 1); }
    const mine = known(T, i), base = T.o.mode === 'bura';
    if (!k) { // lead
      if (comboOf(T, h) && (wins(T, comboOf(T, h)))) return { t: 'call', y: 1 };
      if (canOpen(T, i)) { const e = mine.v + mine.m * 1.25; if (mine.v >= 31 || lv && e >= 34.5 && r() < .55 || !lv && e >= 29 && r() < .5) return { t: 'open' }; }
      const N = [14, 26, 44][lv], L = leads(T, h), G = []; for (let s = 0; s < N; s++) { const u = shuffle(un.slice(), r), H = []; let q = 0; for (let j = 1; j < T.n; j++) { const m = T.P[(i + j) % T.n].hand.length; H.push(u.slice(q, q + m)); q += m; } G.push(H); }
      let b = L[0], bv = -1e9; for (const a of L) { let v = 0; const own = sum(a), c0 = a.reduce((x, c) => x + keep(c, tr, end), 0);
        for (const H of G) { let best = a, w = i, pts = own; for (let j = 0; j < H.length; j++) { const q = (i + j + 1) % T.n, hh = H[j]; if (hh.length < a.length) continue; const on = mate(T, q, w) || q === w, y = on ? null : reply(hh, best, tr, end); if (y && pts + sum(y.c) * .5 + 1.5 + a.length > y.v * .62) { best = y.c; w = q; pts += sum(y.c); } else pts += sum(cheap(hh, a.length, tr, end, on)); } v += side(T, w) === side(T, i) ? pts + w0[7] + (base && mine.v + pts >= 31 ? 14 : 0) : -pts * w0[8] - own * .2; }
        v = v / N - c0 * w0[9] + r() * [9, 3, .6][lv]; if (v > bv) { bv = v; b = a; } }
      return { t: 'play', c: b };
    }
    const w = T.tr[T.best].p, lie = sum(T.tr.reduce((a, q) => a.concat(q.d && T.o.dark && q.p !== i ? [] : q.c), [])), more = T.n - T.tr.length - 1, mw = mate(T, w, i), y = reply(h, B, tr, end), d = cheap(h, k, tr, end, mw && !more), dv = d.reduce((x, c) => x + keep(c, tr, end), 0) + (mw ? 0 : sum(d));
    if (!y || mw && (more === 0 || r() < .8)) return { t: 'play', c: d, d: 1 };
    const safe = more ? .72 : 1, gain = (lie + sum(y.c)) * safe - sum(y.c) * (1 - safe) + w0[10] + k * .8 + lie * w0[13] + (base && mine.v + lie + sum(y.c) >= 31 ? 14 : 0) - y.v * w0[11], lose = -dv * w0[12]; // take it or throw
    return gain + (r() - .5) * [16, 5, 1][lv] > lose ? { t: 'play', c: y.c } : { t: 'play', c: d, d: 1 };
  }
  // what the clock does for a person who does not answer
  function lazy(T, i) { const p = T.P[i], end = 1; if (!T.tr.length) { const c = p.hand.slice().sort((a, b) => keep(a, T.trump, end) + pt(a) - keep(b, T.trump, end) - pt(b))[0]; return { t: 'play', c: [c] }; } return { t: 'play', c: cheap(p.hand, T.tr[0].c.length, T.trump, end), d: 1 }; }
  function tick(T, now) { // now in ms, always growing
    T.t = now; if (T.ph === 'deal') { if (now >= T.dl) newTrick(T); return; } if (T.ph === 'over') return; if (T.ph === 'take') { if (now >= T.dl) take(T); return; }
    if (T.ph === 'call') { for (const i of T.call.w.slice()) { const p = T.P[i]; if (p.bot || p.off || p.auto) { if (!p.bt) p.bt = Math.max(now, T.hu) + (T.fast ? 30 : 900 + T.r() * 1100); if (now >= p.bt) { p.bt = 0; act(T, i, { t: 'call', y: wins(T, comboOf(T, p.hand)) || T.r() < .92 ? 1 : 0 }); if (T.ph !== 'call') return; } } } if (now >= T.dl) { T.call.w = []; callEnd(T); } return; }
    const p = T.P[T.turn]; if (p.bot || p.off || p.auto) { if (!p.bt) p.bt = Math.max(now, T.fast ? 0 : T.hu || 0) + (T.fast ? 40 : 750 + T.r() * (T.tr.length ? 900 : 1300)); if (now >= p.bt) { p.bt = 0; if (!act(T, p.i, botMove(T, p.i))) act(T, p.i, lazy(T, p.i)); } }
    else if (now >= T.dl) { p.miss++; if (p.miss >= 2) { p.auto = 1; say(T, 'auto', { p: p.i, on: 1 }); } act(T, p.i, lazy(T, p.i)); }
  }
  // ---- what one player may see
  function view(T, i) {
    const me = T.P[i], my = i >= 0 && (T.ph === 'play' && T.turn === i), k = i >= 0 ? comboOf(T, me.hand) : '';
    return { o: T.o, n: T.n, H: T.H, me: i, ph: T.ph, r: T.round, trump: T.trump, tc: T.tc, dn: T.deck.length, turn: T.turn, lead: T.lead, stake: T.stake, left: Math.max(0, Math.round(T.dl - T.t)), tr: T.tr.map(q => ({ p: q.p, d: q.d ? 1 : 0, c: q.d && T.o.dark && q.p !== i ? q.c.map(() => -1) : q.c.slice() })), best: T.best, hand: i >= 0 ? me.hand.slice() : [],
      ask: T.ph === 'call' && T.call.w.includes(i) ? k : '', combo: my && !T.tr.length ? k : '', open: i >= 0 && canOpen(T, i) ? 1 : 0, kn: i >= 0 ? known(T, i) : { v: 0, m: 0 }, seq: T.seq, res: T.res, P: T.P.map(p => ({ id: p.id, nm: p.name, h: p.hero, b: p.back, n: p.hand.length, g: p.got.length, off: p.off ? 1 : 0, bot: p.bot ? 1 : 0, auto: p.auto ? 1 : 0, sc: p.sc, tot: T.ph === 'over' ? p.tot : undefined })) };
  }
  // an event as one player sees it (cards of the others stay hidden)
  function seen(T, e, i) { if (e.k === 'draw') return Object.assign({}, e, { c: e.c.map((c, j) => j === i ? c : c.length) }); if (e.k === 'drop' && T.o.dark && e.p !== i) return Object.assign({}, e, { c: e.c.map(() => -1) }); return e; }
  // what the bots do with their faces and things that fly. returns [player, thing, target] or null. things: 0-7 faces, 20-27 thrown
  function social(T, e) {
    const b = i => i >= 0 && T.P[i] && T.P[i].bot, r = T.r();
    if (e.k === 'beat' && sum(e.c) + sum(T.tr[0] ? T.tr[0].c : []) > 13) { if (b(e.o) && !mate(T, e.o, e.p)) return r < .3 ? [e.o, 20 + Math.floor(T.r() * 5), e.p] : r < .6 ? [e.o, 2 + Math.floor(T.r() * 2), -1] : null; if (b(e.p)) return r < .5 ? [e.p, 1, -1] : null; }
    if (e.k === 'call' && b(e.p)) return [e.p, 1, -1]; if (e.k === 'over') { const l = T.P.filter(p => p.bot && (T.res.win === side(T, p.i))); return l.length ? [l[0].i, 1, -1] : null; } return null;
  }
  function wake(T, i) { const p = T.P[i]; p.miss = 0; if (p.auto) { p.auto = 0; if (T.turn === i && T.ph === 'play') T.dl = Math.max(T.dl, T.t + 8000); say(T, 'auto', { p: i, on: 0 }); } }
  function check(T) { const s = new Set(), all = T.deck.concat(...T.P.map(p => p.hand), ...T.P.map(p => p.got.map(g => g.c)), ...T.tr.map(q => q.c)); for (const c of all) { if (s.has(c)) return 'double ' + c; s.add(c); } return s.size === 36 ? '' : 'lost ' + (36 - s.size); }
  return { create, startRound, act, tick, view, seen, social, wake, check, cleanOpts, rng, shuffle, side, mate, sides, beats, canLead, comboOf, wins, choose, leads, reply, known, ptsOf, S, R, pt, sum, DEF, MODES, TOS, HAND, MAXN, botMove, W };
});
