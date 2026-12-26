// BLACK SECTOR match engine: a tactical 5 v 5 seen from above. One file for the phone (bots) and for the room server (sector.js).
// S.pred = 1 on a phone in an online match: only my own steps are counted there, the world (doors stay open for me at once,
// but wounds, glass, planks, grenades, the device) changes when the server says so.
// No pictures, no sound, no DOM: plain data that moves 30 times a second. What happened is written to S.ev for the view.
(function (root, make) { const m = make(); if (typeof module === 'object' && module.exports) module.exports = m; else root.BSIM = m; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const DT = 1 / 30, PI = Math.PI, TAU = PI * 2, RAD = .3, hyp = Math.hypot, abs = Math.abs, sin = Math.sin, cos = Math.cos, atan2 = Math.atan2, max = Math.max, min = Math.min, floor = Math.floor;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, wrap = a => { a = (a + PI) % TAU; if (a < 0) a += TAU; return a - PI; };
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s = s + 0x6D2B79F5 >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ================= NUMBERS =================
  const TIME = { prep: 22, act: 150, dark: 22, end: 6, defuse: 7, need: 5, swap: 4 };
  // how fast people walk, metres a second. Calm on purpose: a tactical game, every step is a decision
  const PACE = { run: 3.25, aim: 2.15, quiet: 1.45, low: 1.5, rl: 2.5, car: 3.3 };
  const VIEW = { cone: 110 * PI / 180, far: 18, near: 3.5, dark: 6 };
  // heights: eye, barrel, chest, head top. standing / crouching
  const HT = { eye: [1.62, .98], muz: [1.36, .82], peek: 1.2, chest: [1.15, .6], head: [1.62, .93] };
  // dmg one hit, rof seconds between shots, mag, rl reload, r0/r1 full and weak distance, sp spread still, k spread per shot, pel pellets, auto
  const GUN = {
    rifle: { n: 'TUFAN R5', dmg: 21, rof: .125, mag: 30, res: 120, rl: 2.35, r0: 15, r1: 30, lo: .62, sp: .011, k: .0075, mx: .085, auto: 1, mv: 1, nz: 30 },
    smg: { n: 'CHAQIN 9', dmg: 15, rof: .09, mag: 32, res: 160, rl: 1.95, r0: 8, r1: 20, lo: .5, sp: .017, k: .0062, mx: .10, auto: 1, mv: 1.07, nz: 24 },
    shot: { n: 'GURZI 12', dmg: 11, rof: .95, mag: 6, res: 36, rl: .52, r0: 5, r1: 13, lo: .25, sp: .062, k: .02, mx: .09, pel: 8, shell: 1, mv: 1.02, nz: 32 },
    pist: { n: 'TIG‘ 9', dmg: 22, rof: .22, mag: 14, res: 56, rl: 1.45, r0: 9, r1: 22, lo: .55, sp: .014, k: .013, mx: .08, mv: 1.08, nz: 24 }
  };
  const NADE = { flash: { t: 1.25 }, smoke: { t: 1.35 }, frag: { t: 2.1 } };
  // attackers and defenders. g = first gun, gd = gadget. Only TEMUR and ZANJIR can be chosen in the first stage, the others are played by bots
  const HERO = {
    temur: { sd: 0, g: 'rifle', gd: 'shield' }, lochin: { sd: 0, g: 'smg', gd: '' }, bolga: { sd: 0, g: 'shot', gd: '' }, shifo: { sd: 0, g: 'smg', gd: '' }, nur: { sd: 0, g: 'rifle', gd: '' },
    zanjir: { sd: 1, g: 'shot', gd: 'heavy' }, tuman: { sd: 1, g: 'smg', gd: '' }, ilon: { sd: 1, g: 'rifle', gd: '' }, sirena: { sd: 1, g: 'smg', gd: '' }, niqob: { sd: 1, g: 'rifle', gd: '' }
  };
  const TEAM = [['temur', 'lochin', 'bolga', 'shifo', 'nur'], ['zanjir', 'tuman', 'ilon', 'sirena', 'niqob']];
  // bots: how fast they react, how badly they aim, how fast they turn
  const SKILL = [{ rt: .90, er: .115, tr: 4, bu: .46 }, { rt: .62, er: .070, tr: 5.5, bu: .34 }, { rt: .42, er: .044, tr: 7.5, bu: .24 }];

  // ================= MAP: BANK =================
  // things in the rooms: kind, middle x, y, quarter turns. PK = size (width, depth, height); height under 1.3 = you can shoot over it
  const PK = {
    desk: [1.9, .95, .79], desk2: [1.5, .75, .76], chair: [0, 0, 0], sofa: [1.85, .86, .75], sofa3: [2.7, .95, .85], arm: [.85, .95, .85], ctab: [1.2, .62, .4], cab: [1.14, .5, 1.88], lowcab: [2.44, .52, .7], shelf: [1.1, .5, 2.1], shelf2: [2.35, .72, 2.2],
    plant: [.62, .62, 1.6], plantbox: [2.2, .6, .95], lockers: [2.4, .5, 2.05], gold: [1.2, 1.0, .95], cash: [1.3, .8, 1.0], vtable: [2.4, 1.1, .95], safe: [.9, .8, 1.7], teller: [2.4, .75, 1.12], kiosk: [.7, .6, 1.6], pillar: [.9, .9, 3], reception: [3.2, 1.1, 1.1], bench: [2.2, .7, .8],
    rack: [.8, 1.05, 2.05], ups: [1.2, .8, 1.1], cooler: [1.4, .7, 1.9], ktable: [2.2, 1.0, .85], fridge: [.85, .75, 1.9], kitchen: [2.4, .65, .95], vend: [1.1, .85, 1.9], car: [4.3, 1.85, 1.42], van: [5.0, 2.0, 2.3], carc: [4.4, 1.8, 1.41], chest: [1.3, .6, 1.0], tyres: [1.1, 1.1, 1.0], crate: [1.2, 1.0, 1.0], pallet: [1.2, 1.2, 1.15],
    barrier: [1.6, .55, .95], bin: [1.9, .75, 1.1], trash: [2.0, 1.2, 1.25], elbox: [1.0, .45, 1.2], ac: [1.8, .5, 1.0], pol: [4.7, 1.9, 1.42], conf: [2.8, 1.2, .78], copier: [.7, .65, 1.1], guard: [1.0, .7, 1.1], arch: [.3, .8, 2.1], vdoor: [.55, 1.7, 2.3], tree: [.5, .5, 3]
  };
  const BANK = {
    id: 'bank', w: 56, h: 40,
    rooms: [
      { id: 'vault', site: 0, r: [10, 6, 10, 10], lg: 0 }, { id: 'guard', r: [10, 16, 10, 8], lg: 0, win: 1 }, { id: 'lounge', r: [10, 24, 10, 10], lg: 0, win: 1 }, { id: 'office', r: [20, 6, 10, 4], lg: 1, win: 1 }, { id: 'boss', r: [30, 6, 8, 4], lg: 1, win: 1 },
      { id: 'hall', r: [20, 10, 18, 4], lg: 1 }, { id: 'cash', r: [20, 14, 18, 6], lg: 0 }, { id: 'lobby', r: [20, 20, 18, 14], lg: 0, win: 1 }, { id: 'server', site: 1, r: [38, 6, 12, 10], lg: 1, win: 1 }, { id: 'kitchen', r: [38, 16, 12, 7], lg: 1 }, { id: 'garage', r: [38, 23, 12, 11], lg: 1 }],
    // x0, y0, x1, y1
    doors: [[20, 11.2, 20, 12.8], [14.2, 16, 15.7, 16], [20, 21.3, 20, 22.8], [14.2, 24, 15.7, 24], [20, 28, 20, 30, 2], [24, 10, 25.4, 10], [33, 10, 34.4, 10], [38, 11.2, 38, 12.8], [22, 14, 23.4, 14], [34.6, 14, 36, 14], [28, 20, 30, 20, 2], [43.4, 16, 44.9, 16], [38, 17.2, 38, 18.7], [43.4, 23, 44.9, 23], [38, 27, 38, 28.6], [27.6, 34, 30.4, 34, 2], [10, 28, 10, 29.6], [42, 34, 46, 34, 3], [50, 18.5, 50, 20]],
    wins: [[12, 34, 15, 34], [22, 34, 25, 34], [33, 34, 36, 34], [43, 6, 46, 6], [24, 6, 26, 6], [33, 6, 35, 6], [10, 18.5, 10, 21]],
    brk: [[10, 9.5, 10, 12], [50, 9.5, 50, 12], [30, 6.6, 30, 9.2], [20, 7, 20, 9]],
    props: [
      // vault A
      ['lockers', 12.4, 6.42, 0], ['lockers', 14.8, 6.42, 0], ['lockers', 17.2, 6.42, 0], ['gold', 12.2, 8.4, 0], ['vtable', 15.2, 9.9, 0], ['cash', 18.3, 14.4, 1], ['gold', 12.6, 13.4, 1], ['cash', 16.7, 12.9, 0], ['safe', 10.65, 14.6, 1], ['vdoor', 20.75, 10.45, 0],
      // guard room
      ['desk', 12.2, 21.9, 0], ['cab', 17.6, 16.42, 0], ['lockers', 19.55, 18.2, 1], ['sofa', 11.0, 17.3, 0], ['desk2', 16.6, 20.3, 1], ['shelf', 11.0, 23.55, 0],
      // lounge
      ['sofa3', 13.4, 27.0, 0], ['ctab', 13.4, 28.5, 0], ['sofa3', 13.4, 30.0, 0], ['arm', 16.6, 28.5, 1], ['plantbox', 17.2, 31.6, 1], ['plant', 10.65, 24.65, 0], ['plant', 19.3, 33.3, 0], ['kiosk', 18.8, 24.5, 0], ['lowcab', 11.8, 32.9, 0],
      // office and boss
      ['desk2', 21.6, 7.4, 1], ['desk2', 23.4, 8.3, 0], ['desk2', 27.4, 7.5, 0], ['cab', 29.0, 9.62, 0], ['copier', 20.6, 9.5, 0], ['plant', 26.6, 9.5, 0],
      ['desk', 35.6, 7.5, 1], ['sofa', 31.6, 9.45, 0], ['shelf', 37.6, 9.2, 1], ['plant', 30.55, 6.5, 0],
      // corridor
      ['bench', 28.6, 10.55, 0], ['plantbox', 28.9, 13.5, 0], ['cab', 37.1, 13.65, 0], ['pallet', 31.3, 12.9, 0],
      // cash desks
      ['teller', 22.4, 17.6, 0], ['teller', 24.8, 17.6, 0], ['teller', 31.4, 17.6, 0], ['teller', 33.8, 17.6, 0], ['cash', 28.3, 15.3, 0], ['safe', 20.6, 15.0, 1], ['shelf', 31.2, 14.4, 0], ['desk2', 36.9, 16.0, 1],
      // big hall
      ['pillar', 24.2, 24.0, 0], ['pillar', 33.8, 24.0, 0], ['pillar', 24.2, 30.0, 0], ['pillar', 33.8, 30.0, 0], ['reception', 29.0, 26.6, 0], ['bench', 26.4, 23.0, 0], ['bench', 31.6, 23.0, 0], ['plantbox', 24.2, 27.0, 1], ['plantbox', 33.8, 27.0, 1], ['kiosk', 20.6, 25.4, 1], ['kiosk', 20.6, 26.6, 1], ['desk2', 21.5, 31.6, 1], ['desk2', 36.4, 32.0, 1], ['plant', 37.3, 20.7, 0], ['plant', 20.65, 33.3, 0], ['guard', 31.6, 31.8, 0], ['arch', 28.0, 32.0, 0], ['arch', 30.0, 32.0, 0], ['sofa', 36.6, 25.2, 1], ['ctab', 35.4, 21.6, 0],
      // server room B
      ['rack', 40.4, 8.0, 0], ['rack', 41.2, 8.0, 0], ['rack', 42.0, 8.0, 0], ['rack', 46.2, 8.0, 0], ['rack', 47.0, 8.0, 0], ['rack', 47.8, 8.0, 0], ['rack', 40.6, 12.9, 0], ['rack', 41.4, 12.9, 0], ['rack', 46.6, 13.0, 0], ['rack', 47.4, 13.0, 0], ['ups', 44.2, 10.6, 0], ['cooler', 48.9, 15.45, 0], ['desk2', 39.0, 14.9, 1], ['ups', 48.6, 10.7, 1], ['elbox', 38.75, 9.0, 1],
      // kitchen
      ['ktable', 41.6, 20.2, 0], ['ktable', 46.6, 19.4, 1], ['kitchen', 41.0, 16.5, 0], ['fridge', 39.0, 16.55, 0], ['vend', 47.6, 16.6, 0], ['plant', 49.4, 22.4, 0], ['kitchen', 47.8, 22.5, 0], ['cab', 39.2, 22.6, 0],
      // garage
      ['van', 40.6, 29.6, 1], ['car', 47.4, 29.6, 1], ['chest', 38.6, 24.2, 1], ['tyres', 49.2, 24.0, 0], ['shelf2', 41.4, 23.55, 0], ['crate', 44.0, 26.6, 0], ['pallet', 49.2, 33.0, 0], ['elbox', 47.0, 23.4, 0],
      // street
      ['carc', 5.2, 22.2, 1], ['pol', 18.0, 37.2, 0], ['car', 40.0, 37.4, 0], ['van', 53.2, 28.4, 1], ['barrier', 7.6, 27.4, 1], ['barrier', 5.6, 14.6, 0], ['trash', 8.6, 7.2, 1], ['barrier', 26.0, 37.0, 0], ['barrier', 31.6, 36.4, 0], ['tree', 12.0, 37.8, 0], ['tree', 23.2, 38.2, 0], ['tree', 35.0, 38.2, 0], ['tree', 47.4, 37.8, 0], ['bin', 3.0, 30.4, 1], ['ac', 9.4, 32.0, 1], ['ac', 50.7, 15.4, 1], ['trash', 52.4, 22.0, 0], ['barrier', 53.4, 17.0, 0], ['barrier', 53.0, 9.4, 1], ['car', 20.0, 2.6, 0], ['trash', 28.6, 4.9, 0], ['van', 37.0, 2.4, 0], ['barrier', 11.6, 3.4, 1], ['bin', 46.6, 1.4, 0], ['barrier', 4.0, 5.4, 1], ['crate', 43.0, 3.6, 0], ['tree', 2.4, 18.0, 0], ['tree', 54.4, 12.8, 0], ['plantbox', 9.3, 24.4, 1], ['elbox', 2.6, 11.0, 1], ['pallet', 51.0, 33.6, 0]],
    // small things with no body: only the view uses them (chairs, screens, papers ...) are in the page
    fuse: [[16.0, 23.72, 0, -1], [49.72, 25.6, -1, 0]],
    starts: [[4.6, 36.2], [52.6, 3.6]],
    sites: [{ room: 0, spot: [[11.0, 9.9], [15.2, 7.3], [18.9, 10.0]], mid: [15, 11] }, { room: 8, spot: [[44.2, 7.2], [39.2, 11.0], [44.4, 14.6]], mid: [44, 11] }],
    dsp: [[13.6, 11.6], [44, 12.4]]
  };
  const MAPS = { bank: BANK };

  // ================= WALLS out of rooms, boxes, a grid of boxes, rays =================
  const NC = .35;
  function build(id) {
    const M = MAPS[id], G = { M, w: M.w, h: M.h, bx: [], op: [], wall: [] }, lines = { x: {}, y: {} };
    for (const o of M.rooms) { const [x, y, w, h] = o.r; for (const [ax, c, a, b, s] of [['x', x, y, y + h, 1], ['x', x + w, y, y + h, -1], ['y', y, x, x + w, 1], ['y', y + h, x, x + w, -1]]) (lines[ax][c] = lines[ax][c] || []).push([a, b, s]); }
    const add = (k, d) => { for (const q of M[k] || []) { const v = q[0] === q[2]; G.op.push({ i: G.op.length, k: d === 'door' && q[4] === 3 ? 'gate' : d, v, c: v ? q[0] : q[1], a: v ? q[1] : q[0], b: v ? q[3] : q[2], dbl: q[4] === 2 }); } };
    add('doors', 'door'); add('wins', 'win'); add('brk', 'brk');
    for (const ax of ['x', 'y']) for (const c of Object.keys(lines[ax]).map(Number)) {
      const L = lines[ax][c], cut = [...new Set(L.flatMap(q => [q[0], q[1]]))].sort((a, b) => a - b); let run = null; const out = [];
      for (let i = 0; i < cut.length - 1; i++) { const m = (cut[i] + cut[i + 1]) / 2, n = L.filter(q => q[0] < m && q[1] > m), e = n.length === 1 ? n[0][2] : 0; if (!n.length) { run = null; continue; } if (run && run.e === e) run.b = cut[i + 1]; else { run = { a: cut[i], b: cut[i + 1], e }; out.push(run); } }
      for (const r of out) { // cut the openings
        const t = r.e ? .15 : .10; let segs = [[r.a - (r.e ? .15 : 0), r.b + (r.e ? .15 : 0)]]; for (const o of G.op) if (o.v === (ax === 'x') && o.c === c && o.a < r.b && o.b > r.a) { o.t = t; o.e = r.e; segs = segs.flatMap(([p, q]) => [[p, min(q, o.a)], [max(p, o.b), q]].filter(z => z[1] - z[0] > .001)); }
        for (const [p, q] of segs) { const w = ax === 'x' ? { x0: c - t, x1: c + t, y0: p, y1: q } : { x0: p, x1: q, y0: c - t, y1: c + t }; w.h = 3; w.t = 'w'; w.m = r.e ? 'stone' : 'plaster'; w.e = r.e; G.wall.push(w); G.bx.push(w); }
      }
    }
    for (const q of [[-1, -1, M.w + 1, 0], [-1, M.h, M.w + 1, M.h + 1], [-1, 0, 0, M.h], [M.w, 0, M.w + 1, M.h]]) G.bx.push({ x0: q[0], y0: q[1], x1: q[2], y1: q[3], h: 3, t: 'w', m: 'stone', edge: 1 });
    G.props = M.props.map(([k, x, y, r], i) => { const [w, d, h] = PK[k], a = r & 1 ? d : w, b = r & 1 ? w : d; const o = { i, k, x, y, r, x0: x - a / 2, x1: x + a / 2, y0: y - b / 2, y1: y + b / 2, h, t: 'p', m: MAT[k] || 'wood' }; G.bx.push(o); return o; });
    G.pwr = G.props.filter(q => q.k === 'elbox');
    for (const o of G.op) { const t = o.t || .1; o.w = o.b - o.a; o.x = o.v ? o.c : (o.a + o.b) / 2; o.y = o.v ? (o.a + o.b) / 2 : o.c; o.nx = o.v ? 1 : 0; o.ny = o.v ? 0 : 1; const b = o.v ? { x0: o.c - t, x1: o.c + t, y0: o.a, y1: o.b } : { x0: o.a, x1: o.b, y0: o.c - t, y1: o.c + t }; b.t = 'o'; b.o = o; b.h = 3; b.m = o.k === 'brk' ? 'plaster' : o.k === 'gate' ? 'metal' : 'wood'; o.bx = b; G.bx.push(b); o.rm = [roomOf(M, o.x - o.nx * .6, o.y - o.ny * .6), roomOf(M, o.x + o.nx * .6, o.y + o.ny * .6)]; }
    G.bx.forEach((b, i) => { b.i = i; });
    G.cell = Array.from({ length: M.w * M.h }, () => []); for (const b of G.bx) for (let y = max(0, floor(b.y0)); y <= min(M.h - 1, floor(b.y1)); y++) for (let x = max(0, floor(b.x0)); x <= min(M.w - 1, floor(b.x1)); x++) G.cell[y * M.w + x].push(b);
    // walking grid: 0 = closed, 1 = free; oc = the opening in this cell
    const nw = G.nw = Math.ceil(M.w / NC), nh = G.nh = Math.ceil(M.h / NC); G.free = new Uint8Array(nw * nh); G.oc = new Int16Array(nw * nh).fill(-1); G.near = new Uint8Array(nw * nh);
    for (let j = 0; j < nh; j++) for (let i = 0; i < nw; i++) { const x = (i + .5) * NC, y = (j + .5) * NC; let d = 9; for (const b of G.cell[min(M.h - 1, floor(y)) * M.w + min(M.w - 1, floor(x))].concat(around(G, x, y))) if (b.t !== 'o') d = min(d, bd(b, x, y)); G.free[j * nw + i] = d > .31 ? 1 : 0; G.near[j * nw + i] = d < .55 ? 1 : 0; }
    for (const o of G.op) { const b = o.bx; for (let j = 0; j < nh; j++) for (let i = 0; i < nw; i++) { const x = (i + .5) * NC, y = (j + .5) * NC; if (bd(b, x, y) < .30) G.oc[j * nw + i] = o.i; } }
    G.links = M.rooms.map((_, i) => G.op.filter(o => o.rm[0] === i || o.rm[1] === i).map(o => o.i));
    anchors(G); return G;
  }
  const MAT = { sofa: 'cloth', sofa3: 'cloth', arm: 'cloth', plant: 'leaf', plantbox: 'stone', lockers: 'metal', gold: 'metal', cash: 'paper', vtable: 'metal', safe: 'metal', teller: 'stone', kiosk: 'metal', pillar: 'stone', reception: 'stone', bench: 'wood', rack: 'metal', ups: 'metal', cooler: 'metal', fridge: 'metal', kitchen: 'metal', vend: 'glass', car: 'metal', van: 'metal', carc: 'cloth', chest: 'metal', tyres: 'rubber', barrier: 'stone', bin: 'metal', trash: 'metal', elbox: 'metal', ac: 'metal', pol: 'metal', copier: 'metal', guard: 'metal', arch: 'metal', vdoor: 'metal', tree: 'wood', shield: 'metal' };
  const bd = (b, x, y) => { const dx = max(b.x0 - x, 0, x - b.x1), dy = max(b.y0 - y, 0, y - b.y1); return hyp(dx, dy); };
  function* cellsAround(G, x, y, r) { const M = G.M; for (let j = max(0, floor(y - r)); j <= min(M.h - 1, floor(y + r)); j++) for (let i = max(0, floor(x - r)); i <= min(M.w - 1, floor(x + r)); i++) yield G.cell[j * M.w + i]; }
  function around(G, x, y) { const o = []; for (const c of cellsAround(G, x, y, .8)) for (const b of c) o.push(b); return o; }
  function roomOf(M, x, y) { for (let i = 0; i < M.rooms.length; i++) { const r = M.rooms[i].r; if (x >= r[0] && x < r[0] + r[2] && y >= r[1] && y < r[1] + r[3]) return i; } return -1; }
  // does a box stop something now? tall = full height. An opening depends on its state
  function boxH(S, b) { if (b.t === 'o') { const o = S.op[b.o.i]; return o.k === 'win' ? (o.bar > 0 ? 3 : .92) : o.k === 'door' ? ((o.o || o.br) && !(o.bar > 0) ? 0 : 3) : o.k === 'gate' ? (o.o > .55 || o.br ? 0 : 3) : o.br ? 0 : 3; } return b.dead ? 0 : b.h; }
  const seg = new Float64Array(2);
  function slab(b, x, y, dx, dy) { let a = 0, c = 1; for (const [p, d, lo, hi] of [[x, dx, b.x0, b.x1], [y, dy, b.y0, b.y1]]) { if (abs(d) < 1e-9) { if (p < lo || p > hi) return false; } else { let t = (lo - p) / d, u = (hi - p) / d; if (t > u) { const q = t; t = u; u = q; } if (t > a) a = t; if (u < c) c = u; if (a > c) return false; } } seg[0] = a; seg[1] = c; return true; }
  function slabF(b, x, y, dx, dy) { let a = 0, c = 1, t, u, q; if (dx < 1e-9 && dx > -1e-9) { if (x < b.x0 || x > b.x1) return false; } else { t = (b.x0 - x) / dx; u = (b.x1 - x) / dx; if (t > u) { q = t; t = u; u = q; } if (t > a) a = t; if (u < c) c = u; if (a > c) return false; } if (dy < 1e-9 && dy > -1e-9) { if (y < b.y0 || y > b.y1) return false; } else { t = (b.y0 - y) / dy; u = (b.y1 - y) / dy; if (t > u) { q = t; t = u; u = q; } if (t > a) a = t; if (u < c) c = u; if (a > c) return false; } seg[0] = a; seg[1] = c; return true; }
  let stamp = 1; const HIT = { t: 1, b: null, n: 0, lt: new Float64Array(24), lu: new Float64Array(24), lb: new Array(24) };
  // walk through the 1 m cells: HIT.t = first tall thing (0..1), HIT.l* = low things on the way. tall = from which height a thing stops the ray
  function ray(S, x, y, X, Y, tall) {
    const G = S.G, W = G.M.w, H = G.M.h, dx = X - x, dy = Y - y; HIT.t = 1; HIT.b = null; HIT.n = 0; const id = ++stamp; let cx = clamp(floor(x), 0, W - 1), cy = clamp(floor(y), 0, H - 1); const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, ax = abs(dx) > 1e-9 ? abs(1 / dx) : 1e9, ay = abs(dy) > 1e-9 ? abs(1 / dy) : 1e9;
    let tx = dx > 0 ? (cx + 1 - x) * ax : (x - cx) * ax, ty = dy > 0 ? (cy + 1 - y) * ay : (y - cy) * ay, t = 0;
    for (let g = 0; g < 160; g++) {
      const c = G.cell[cy * W + cx]; for (let i = 0; i < c.length; i++) { const b = c[i]; if (b.st === id) continue; b.st = id; if (!slabF(b, x, y, dx, dy)) continue; const h = boxH(S, b); if (h <= 0) continue; const s0 = seg[0], s1 = seg[1]; if (h >= tall) { if (s0 < HIT.t) { HIT.t = s0; HIT.b = b; } } else if (HIT.n < 24) { HIT.lt[HIT.n] = s0; HIT.lu[HIT.n] = s1; HIT.lb[HIT.n++] = b; } }
      for (let i = 0; i < S.sd.length; i++) { const b = S.sd[i]; if (b.st === id) continue; b.st = id; if (slabF(b, x, y, dx, dy) && HIT.n < 24) { HIT.lt[HIT.n] = seg[0]; HIT.lu[HIT.n] = seg[1]; HIT.lb[HIT.n++] = b; } }
      t = min(tx, ty); if (t > HIT.t || t > 1) break; if (tx < ty) { cx += sx; tx += ax; if (cx < 0 || cx >= W) break; } else { cy += sy; ty += ay; if (cy < 0 || cy >= H) break; }
    }
    return HIT;
  }
  // smoke: how many metres of smoke are on the line
  function smokeOn(S, x, y, X, Y) { if (!S.smN) return 0; const d = hyp(X - x, Y - y), n = Math.ceil(d / .3), G = S.G; let s = 0; for (let i = 0; i <= n; i++) { const t = i / (n || 1), a = floor((x + (X - x) * t) / NC), b = floor((y + (Y - y) * t) / NC); if (S.sm[b * G.nw + a] > .35) s += d / (n || 1); } return s; }
  // can an eye at height e see a point at height z
  function clear(S, x, y, e, X, Y, z) { const h = ray(S, x, y, X, Y, 1.3); if (h.t < .9999) return false; for (let i = 0; i < h.n; i++) { const a = h.lt[i], b = h.lu[i], q = min(e + (z - e) * a, e + (z - e) * b); if (q < boxH(S, h.lb[i]) - .001) return false; } return !(S.smN && smokeOn(S, x, y, X, Y) > .7); }

  // ================= WALKING WAYS (A*) =================
  const PF = {};
  function pathMem(n) { if (PF.n !== n) { PF.n = n; PF.g = new Float32Array(n); PF.f = new Float32Array(n); PF.p = new Int32Array(n); PF.s = new Int32Array(n); PF.id = 0; PF.h = new Int32Array(n * 4); } }
  // what it costs a player to get through an opening: 0 = open, -1 = never
  function opCost(S, p, o) { const q = S.op[o]; if (p && p.drone) return q.k === 'win' || (q.k === 'brk' && !q.br) ? -1 : 0; const def = !p || p.sd === 1; if (q.k === 'brk') return q.br ? 0 : p && p.b && p.b.brk === o ? 1 : -1; if (q.k === 'win') return q.bar > 0 ? (def ? -1 : 16) : 5; if (q.k === 'gate') return q.o > .55 || q.br ? 0 : 6; if (q.bar > 0) return def ? (S.ph === 'prep' ? 3 : 14) : p && p.b && p.b.brk === o ? 2 : 13; return q.o || q.br ? 0 : 1; }
  const cellOf = (G, x, y) => clamp(floor(y / NC), 0, G.nh - 1) * G.nw + clamp(floor(x / NC), 0, G.nw - 1);
  function freeNear(G, c) { if (G.free[c]) return c; const x = c % G.nw, y = c / G.nw | 0; for (let r = 1; r < 9; r++) { let bc = -1, bd_ = 1e9; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= G.nw || Y >= G.nh || !G.free[Y * G.nw + X]) continue; const d = i * i + j * j; if (d < bd_) { bd_ = d; bc = Y * G.nw + X; } } if (bc >= 0) return bc; } return c; }
  function path(S, p, x, y, X, Y, extra) {
    const G = S.G, nw = G.nw, N = nw * G.nh; pathMem(N); const id = ++PF.id, a = freeNear(G, cellOf(G, x, y)), z = freeNear(G, cellOf(G, X, Y)), zx = z % nw, zy = z / nw | 0, H = PF.h; let hn = 0; const oc = {}; const cost = o => oc[o] != null ? oc[o] : (oc[o] = opCost(S, p, o));
    const push = (c, f) => { PF.f[c] = f; let i = hn++; while (i) { const q = i - 1 >> 1; if (PF.f[H[q]] <= f) break; H[i] = H[q]; i = q; } H[i] = c; }, pop = () => { const r = H[0], l = H[--hn], f = PF.f[l]; let i = 0; for (; ;) { let k = i * 2 + 1; if (k >= hn) break; if (k + 1 < hn && PF.f[H[k + 1]] < PF.f[H[k]]) k++; if (PF.f[H[k]] >= f) break; H[i] = H[k]; i = k; } H[i] = l; return r; };
    const est = c => { const dx = abs(c % nw - zx), dy = abs((c / nw | 0) - zy); return (max(dx, dy) + .414 * min(dx, dy)) * NC; };
    PF.g[a] = 0; PF.p[a] = -1; PF.s[a] = id; push(a, est(a)); let ok = 0, best = a, be = 1e9, it = 0; const done = PF.d || (PF.d = new Int32Array(N)); if (done.length !== N) PF.d = new Int32Array(N);
    while (hn && it++ < 30000) { const c = pop(); if (PF.d[c] === id) continue; PF.d[c] = id; if (c === z) { ok = 1; break; } const e = est(c); if (e < be) { be = e; best = c; } const cx = c % nw, cy = c / nw | 0, co = G.oc[c];
      for (let k = 0; k < 8; k++) { const dx = DX[k], dy = DY[k], X_ = cx + dx, Y_ = cy + dy; if (X_ < 0 || Y_ < 0 || X_ >= nw || Y_ >= G.nh) continue; const n = Y_ * nw + X_; if (!G.free[n] || PF.d[n] === id) continue; if (k > 3 && (!G.free[cy * nw + X_] || !G.free[Y_ * nw + cx])) continue; let w = k > 3 ? 1.414 * NC : NC; const o = G.oc[n]; if (o >= 0) { const q = cost(o); if (q < 0) continue; if (o !== co) w += q; } else if (G.near[n]) w += .10; if (extra) { const q = extra(n); if (q < 0) continue; w += q * NC; } const g = PF.g[c] + w; if (PF.s[n] === id && PF.g[n] <= g) continue; PF.s[n] = id; PF.g[n] = g; PF.p[n] = c; push(n, g + est(n)); } }
    const L = []; for (let c = ok ? z : best; c >= 0; c = PF.p[c]) L.push(c); L.reverse(); const out = []; // straighten
    let i = 0; const cx = c => (c % nw + .5) * NC, cy = c => ((c / nw | 0) + .5) * NC; while (i < L.length - 1) { let lim = min(L.length - 1, i + 60); for (let q = i + 1; q <= lim; q++) { const o = G.oc[L[q]]; if (o >= 0 && o !== G.oc[L[i]] && cost(o) > 0) { lim = max(i + 1, q - 1); break; } } let j = lim; while (j > i + 1 && !lineFree(G, cx(L[i]), cy(L[i]), cx(L[j]), cy(L[j]))) j--; out.push({ x: cx(L[j]), y: cy(L[j]), o: G.oc[L[j]] }); i = j; }
    if (ok && out.length && G.free[cellOf(G, X, Y)]) { out[out.length - 1].x = X; out[out.length - 1].y = Y; } out.ok = ok; out.len = ok ? PF.g[z] : 1e9; return out;
  }
  const DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1];
  function lineFree(G, x, y, X, Y) { const d = hyp(X - x, Y - y), n = Math.ceil(d / (NC * .45)); for (let i = 1; i <= n; i++) { const t = i / n; if (!G.free[floor((y + (Y - y) * t) / NC) * G.nw + floor((x + (X - x) * t) / NC)]) return false; } return true; }

  // good places to stand and watch, found once per map: for every room, where one sees one or two entrances and has cover
  function anchors(G) {
    const M = G.M, S = { G, op: G.op.map(o => ({ k: o.k, o: 1, br: 1, bar: 0 })), sd: [], smN: 0 }; G.an = M.rooms.map((R, ri) => {
      const L = [], [rx, ry, rw, rh] = R.r, P = G.links[ri].map(i => G.op[i]); for (let y = ry + .5; y < ry + rh - .3; y += .5) for (let x = rx + .5; x < rx + rw - .3; x += .5) {
        if (!G.free[cellOf(G, x, y)]) continue; let sc = 0, n = 0, bo = -1, bs = 0, cr = 0; const see = []; for (const o of P) { const d = hyp(o.x - x, o.y - y); if (d < 1.6) { sc -= 1.5; continue; } if (!clear(S, x, y, 1.62, o.x, o.y, 1.6)) continue; n++; see.push(o.i); const low = !clear(S, x, y, .9, o.x, o.y, .9) && lowNear(S, x, y, o.x, o.y); let q = (o.k === 'door' || o.k === 'gate' ? 1 : .7) * (d < 3 ? .5 : d < 10 ? 1.1 : .8) + (low ? .9 : 0); if (q > bs) { bs = q; bo = o.i; cr = low ? 1 : 0; } }
        if (!n) continue; sc += bs - (n > 2 ? .35 * (n - 2) : 0) + (G.near[cellOf(G, x, y)] ? .35 : 0) + (n === 2 ? .25 : 0); L.push({ x, y, s: sc, o: bo, cr, see, r: ri }); }
      L.sort((a, b) => b.s - a.s); const out = []; for (const a of L) { if (out.every(b => hyp(a.x - b.x, a.y - b.y) > 1.2)) out.push(a); if (out.length >= 26) break; } return out; });
    // where a squad waits beside an opening: side 0 = the room before it, 1 = after it
    for (const o of G.op) o.stk = [-1, 1].map(s => { const L = []; for (const k of [.50, 1.25, 2.0]) for (const q of [-1, 1]) { const al = q * (o.w / 2 + k), x = o.x + (o.v ? s * .62 : al), y = o.y + (o.v ? al : s * .62); let b = null; for (const e of [0, .35, .7]) { const X = x + (o.v ? s * e : 0), Y = y + (o.v ? 0 : s * e); if (X > .4 && Y > .4 && X < M.w - .4 && Y < M.h - .4 && G.free[cellOf(G, X, Y)] && lineFree(G, X, Y, o.x + o.nx * s * .8, o.y + o.ny * s * .8)) { b = [X, Y]; break; } } if (b) L.push(b); } return L; });
    // first steps inside: the two corners beside the opening and forward
    for (const o of G.op) o.ent = [-1, 1].map(s => { const L = []; for (const [al, d] of [[-2.4, 1.5], [2.4, 1.5], [-1, 3.4], [1, 3.4], [0, 2.2]]) { const x = o.x + (o.v ? s * d : al), y = o.y + (o.v ? al : s * d), c = cellOf(G, x, y); if (x > 0 && y > 0 && x < M.w && y < M.h) { const f = freeNear(G, c); L.push([(f % G.nw + .5) * NC, ((f / G.nw | 0) + .5) * NC]); } } return L; });
  }
  function lowNear(S, x, y, X, Y) { const d = hyp(X - x, Y - y), h = ray(S, x, y, x + (X - x) / d * 1.25, y + (Y - y) / d * 1.25, 1.3); for (let i = 0; i < h.n; i++) { const q = boxH(S, h.lb[i]); if (q > .7 && q < 1.3) return h.lb[i]; } return null; }

  // ================= A MATCH =================
  function mkPlayer(S, i, tm, k, o) { return { i, tm, sd: tm, k, hero: '', hum: 0, x: 0, y: 0, vx: 0, vy: 0, a: 0, hp: 100, ar: 50, al: 1, c: 0, h: 0, pk: 0, gun: 'rifle', g: ['rifle', 'pist'], w: 0, mag: [0, 0], res: [0, 0], rl: 0, cd: 0, sp: 0, sw: 0, fl: 0, st: 0, act: null, nade: { flash: 0, smoke: 0, frag: 0 }, nk: 'flash', chg: 0, bars: 0, gad: 0, dist: 0, spd: 0, see: 0, fire: 0, lf: -9, k_: 0, d_: 0, dmg: 0, sc: 0, in: { mx: 0, my: 0, a: 0, fire: 0, c: 0, act: 0, qt: 0 }, pi: { act: 0, fire: 0 }, b: null, lv: o && o.lv != null ? o.lv : 1 }; }
  function create(o) {
    o = o || {}; const S = { v: 1, map: o.map || 'bank', G: GEO[o.map || 'bank'] || (GEO[o.map || 'bank'] = build(o.map || 'bank')), R: rng(o.seed || 1), t: 0, tk: 0, ph: 'prep', pt: TIME.prep, rd: 0, sw: 0, sc: [0, 0], p: [], op: [], sd: [], nd: [], dr: [], ev: [], sm: null, smN: 0, lit: [1, 1], dev: null, win: null, need: o.need || TIME.need, o };
    S.sm = new Float32Array(S.G.nw * S.G.nh); S.T = [{ m: 0 }, { m: 1 }]; const lv = o.lv != null ? o.lv : 1; for (let i = 0; i < 10; i++) S.p.push(mkPlayer(S, i, i < 5 ? 0 : 1, i % 5, { lv: i < 5 ? (o.lvA != null ? o.lvA : lv) : (o.lvB != null ? o.lvB : lv) }));
    for (const h of o.hum || []) setHum(S, h); S.first = o.first || 0; round(S); return S;
  }
  const GEO = {};
  // a person sits down: h = {i, nm, h:[hero for the police side, hero for the gang], g:[gun, gun]}
  function setHum(S, h) { const p = S.p[h.i]; p.hum = h.off ? 0 : 1; p.nm = h.nm || ''; p.hh = h.h || null; p.gg = h.g || null; }
  // who plays which hero: people choose first, the bots take the rest
  function cast(S) { for (let t = 0; t < 2; t++) { const L = S.p.filter(p => p.tm === t), sd = L[0].sd, free = TEAM[sd].slice(); for (const p of L) p.hero = ''; for (const p of L) if (p.hum && p.hh && free.includes(p.hh[sd])) { p.hero = p.hh[sd]; free.splice(free.indexOf(p.hero), 1); } for (const p of L) if (!p.hero) { const d = TEAM[sd][p.i % 5], k = free.includes(d) ? d : free[0]; p.hero = k; free.splice(free.indexOf(k), 1); } } }
  function gunSet(p, g) { p.g = [g, 'pist']; p.w = 0; p.gun = g; p.mag = [GUN[g].mag, GUN.pist.mag]; p.res = [GUN[g].res, GUN.pist.res]; }
  function round(S) {
    S.rd++; if (S.rd > 1 && (S.rd - 1) % TIME.swap === 0) S.sw ^= 1; S.ph = 'prep'; S.pt = TIME.prep; S.win = null; S.nd = []; S.sd = []; S.dr = []; S.sm.fill(0); S.smN = 0; S.lit = [1, 1]; S.pw = 0; S.pwu = 0; S.ot = 0; const M = S.G.M, R = S.R;
    S.op = S.G.op.map(o => ({ k: o.k, o: 0, br: 0, bar: 0, hv: 0, gl: o.k === 'win' ? 1 : 0, dir: 1, chg: null, mv: 0 })); for (const b of S.G.bx) if (b.dead) b.dead = 0;
    const site = R() < .5 ? 0 : 1; S.dev = { site, spot: floor(R() * 3), x: 0, y: 0, pr: 0, by: -1, known: 0, done: 0 }; S.start = floor(R() * M.starts.length); setSite(S, site);
    for (const p of S.p) p.sd = p.tm ^ S.sw ^ S.first; cast(S); for (const p of S.p) { const H = HERO[p.hero]; gunSet(p, (p.hum && p.gg && p.gg[p.sd]) || H.g); Object.assign(p, { al: 1, hp: 100, ar: 50, vx: 0, vy: 0, c: 0, h: 0, pk: 0, rl: 0, cd: 0, sp: 0, sw: 0, fl: 0, st: 0, act: null, see: 0, lf: -9, dist: 0, sc: 0, dt: -9, trail: [], hitT: -9 }); p.nade = p.sd ? { flash: 0, smoke: 1, frag: 1 } : { flash: 2, smoke: 1, frag: 1 }; p.nk = p.sd ? 'frag' : 'flash'; p.chg = p.sd ? 0 : 1; p.bars = p.sd ? 2 : 0; p.gad = H.gd ? 1 : 0; p.b = newBrain(S, p); }
    place(S); S.vis = [new Float32Array(10).fill(-9), new Float32Array(10).fill(-9)]; S.ls = S.vis.map(() => Array.from({ length: 10 }, () => null)); S.mk = new Float32Array(10).fill(-9); planRound(S); ev(S, { k: 'round', n: S.rd, sw: S.rd > 1 && (S.rd - 1) % TIME.swap === 0 });
  }
  function setSite(S, s) { const q = S.G.M.sites[s]; S.dev.site = s; S.dev.x = q.spot[S.dev.spot][0]; S.dev.y = q.spot[S.dev.spot][1]; }
  // the first person of a side may choose in the first seconds: the gang where the device stands, the police where they start
  function choose(S, i, k) { const p = S.p[i]; if (S.ph !== 'prep' || S.pt < TIME.prep - 7 || !p || boss(S, p.sd) !== p) return false; if (p.sd) { if (S.dev.site === k) return true; setSite(S, k); } else { if (S.start === k || k >= S.G.M.starts.length) return true; S.start = k; } place(S, p.sd); for (const q of S.p) if (q.sd === p.sd || !p.sd) q.b = newBrain(S, q); planRound(S); ev(S, { k: 'chose', i, s: p.sd, n: k }); return true; }
  function place(S, only) { // stand in a small group
    const M = S.G.M, st = M.starts[S.start]; let n = 0; for (const p of S.p) { if (only != null && p.sd !== only) continue; const c = p.sd ? M.dsp[S.dev.site] : st, a = (p.i % 5) * TAU / 5, f = freeNear(S.G, cellOf(S.G, c[0] + cos(a) * 1.1, c[1] + sin(a) * 1.1)); p.x = (f % S.G.nw + .5) * NC; p.y = ((f / S.G.nw | 0) + .5) * NC; p.a = atan2(M.h / 2 - p.y, M.w / 2 - p.x); p.in.a = p.a; if (!p.sd) S.dr[n++] = { i: p.i, x: p.x + cos(p.a) * .6, y: p.y + sin(p.a) * .6, vx: 0, vy: 0, a: p.a, on: 1, b: null }; } }
  const ev = (S, e) => { e.t = S.t; S.ev.push(e); if (S.ev.length > 400) S.ev.shift(); };
  function noise(S, x, y, r, k, by) { if (S.pred) return; ev(S, { k: 'nz', x, y, r, n: k, i: by }); const q = S.p[by]; for (const p of S.p) { if (!p.al || !p.b || p.hum || (q && p.sd === q.sd)) continue; const d = hyp(p.x - x, p.y - y); if (d > r) continue; if (d > r * .72 && ray(S, p.x, p.y, x, y, 1.3).t < 1) continue; const b = p.b, w = k === 'step' ? 1 : k === 'shot' ? 2 : 1.6; if (!b.hr || S.t - b.hr.t > .5 || w >= b.hr.w) b.hr = { x: x + (S.R() - .5) * d * .16, y: y + (S.R() - .5) * d * .16, t: S.t, w, k }; } }

  // ================= ONE STEP =================
  function step(S) {
    S.t += DT; S.tk++; S.pt -= DT; if (S.ph === 'over') return; if (S.ph === 'end') { if (S.pt <= 0) { if (max(S.sc[0], S.sc[1]) >= S.need) { S.ph = 'over'; ev(S, { k: 'over', w: S.sc[0] >= S.need ? 0 : 1 }); return; } round(S); } }
    if (S.ph === 'prep' && S.pt <= 0) { S.ph = 'act'; S.pt = TIME.act; for (const d of S.dr) d.on = d.on ? 2 : 0; for (const p of S.p) p.act = null; ev(S, { k: 'go' }); }
    if (S.pw > 0) { S.pw -= DT; if (S.pw <= 0 || S.ph === 'end') { S.pw = 0; S.lit = [1, 1]; ev(S, { k: 'power', on: 1 }); } }
    if (S.tk % 3 === 0) vision(S); if (S.smN) smokeStep(S);
    think(S);
    for (const o of S.op) { if (o.k === 'gate' && o.mv) { o.o = clamp(o.o + o.mv * DT / 1.5, 0, 1); if (o.o <= 0 || o.o >= 1) o.mv = 0; } }
    for (const d of S.dr) if (d.on === 1 && !S.p[d.i].net) droneStep(S, d);
    for (const p of S.p) if (p.al && !p.net) playerStep(S, p); for (let i = S.nd.length - 1; i >= 0; i--) if (nadeStep(S, S.nd[i])) S.nd.splice(i, 1);
    for (const o of S.op) if (o.chg && o.chg.go > 0) { o.chg.go -= DT; if (o.chg.go <= 0) breach(S, o); }
    if (S.ph === 'act') { const A = S.p.some(p => p.al && !p.sd), D = S.p.some(p => p.al && p.sd); if (!D) finish(S, 0, 'kill'); else if (!A) finish(S, 1, 'kill'); else if (S.pt <= 0) { if (S.dev.by >= 0) { S.pt = 0; S.ot = 1; } else finish(S, 1, 'time'); } }
  }
  function finish(S, sd, why) { if (S.ph === 'end' || S.ph === 'over') return; const tm = S.p.find(p => p.sd === sd).tm; S.sc[tm]++; S.win = { sd, tm, why }; S.ph = 'end'; S.pt = TIME.end; ev(S, { k: 'end', sd, tm, why }); }

  // ---- who sees whom. S.vis[side][i] = last moment when player i was seen by that side
  const darkAt = (S, x, y) => { const r = roomOf(S.G.M, x, y); if (r < 0) return 0; const q = S.G.M.rooms[r]; return S.lit[q.lg] || q.win ? 0 : 1; };
  function sees(S, p, q) { const dx = q.x - p.x, dy = q.y - p.y, d = hyp(dx, dy); if (d > VIEW.far) return 0; if (p.fl > .5) return 0; if (d > VIEW.near && abs(wrap(atan2(dy, dx) - p.a)) > VIEW.cone / 2) return 0; if (d > VIEW.dark && darkAt(S, q.x, q.y) && S.t - q.lf > .4) return 0; const e = lerp(HT.eye[0], HT.eye[1], p.h), z = lerp(HT.head[0], HT.head[1], q.h); if (clear(S, p.x, p.y, e, q.x, q.y, z)) return 1; const nx = -dy / d * .24, ny = dx / d * .24; return clear(S, p.x, p.y, e, q.x + nx, q.y + ny, z) || clear(S, p.x, p.y, e, q.x - nx, q.y - ny, z) ? 1 : 0; }
  function vision(S) {
    for (const p of S.p) { p.see = 0; if (!p.al) continue; for (const q of S.p) if (q.al && q.sd !== p.sd && sees(S, p, q)) { p.see |= 1 << q.i; S.vis[p.sd][q.i] = S.t; S.ls[p.sd][q.i] = { x: q.x, y: q.y, t: S.t, vx: q.vx, vy: q.vy }; } if (!p.sd && !S.dev.known && (hyp(S.dev.x - p.x, S.dev.y - p.y) < 3 || (hyp(S.dev.x - p.x, S.dev.y - p.y) < 11 && abs(wrap(atan2(S.dev.y - p.y, S.dev.x - p.x) - p.a)) < .9)) && clear(S, p.x, p.y, 1.62, S.dev.x, S.dev.y, 1.1)) { S.dev.known = 1; ev(S, { k: 'found', x: S.dev.x, y: S.dev.y, i: p.i, s: S.dev.site }); } }
    for (const d of S.dr) if (d.on === 1) { for (const q of S.p) if (q.al && q.sd === 1 && hyp(q.x - d.x, q.y - d.y) < 8 && abs(wrap(atan2(q.y - d.y, q.x - d.x) - d.a)) < 1 && clear(S, d.x, d.y, .5, q.x, q.y, 1.4)) { S.vis[0][q.i] = S.t; S.mk[q.i] = S.t; S.ls[0][q.i] = { x: q.x, y: q.y, t: S.t, vx: 0, vy: 0 }; } if (!S.dev.known && hyp(S.dev.x - d.x, S.dev.y - d.y) < 5.5 && clear(S, d.x, d.y, .6, S.dev.x, S.dev.y, 1.1)) { S.dev.known = 1; ev(S, { k: 'found', x: S.dev.x, y: S.dev.y, i: d.i, s: S.dev.site }); } }
  }
  // ---- walking with walls, things and other people
  function moveCircle(S, o, r, drone) {
    const G = S.G, M = G.M; for (let it = 0; it < 3; it++) { let any = 0; for (let j = max(0, floor(o.y - r)); j <= min(M.h - 1, floor(o.y + r)); j++) for (let i = max(0, floor(o.x - r)); i <= min(M.w - 1, floor(o.x + r)); i++) for (const b of G.cell[j * M.w + i]) { const h = boxH(S, b); if (h <= 0 || (drone && b.t === 'o' && b.o.k !== 'win' && !(b.o.k === 'brk')) || (drone && b.t === 'p' && DRU[b.k])) continue; any |= pushOut(o, b, r); } for (const b of S.sd) any |= pushOut(o, b, r); if (!any) break; } o.x = clamp(o.x, r, M.w - r); o.y = clamp(o.y, r, M.h - r); }
  const DRU = { desk: 1, desk2: 1, ctab: 1, ktable: 1, car: 1, van: 1, carc: 1, pol: 1, arch: 1 };
  function pushOut(o, b, r) { const cx = clamp(o.x, b.x0, b.x1), cy = clamp(o.y, b.y0, b.y1); let dx = o.x - cx, dy = o.y - cy; const d2 = dx * dx + dy * dy; if (d2 >= r * r) return 0; if (d2 > 1e-9) { const d = Math.sqrt(d2), k = (r - d) / d; o.x += dx * k; o.y += dy * k; } else { const l = o.x - b.x0, q = b.x1 - o.x, u = o.y - b.y0, w = b.y1 - o.y, m = min(l, q, u, w); if (m === l) o.x = b.x0 - r; else if (m === q) o.x = b.x1 + r; else if (m === u) o.y = b.y0 - r; else o.y = b.y1 + r; } return 1; }
  const gunOf = p => GUN[p.g[p.w]];
  function maxSpeed(S, p) { const g = gunOf(p), aim = p.fire || p.in.aim; let v = p.in.qt ? PACE.quiet : aim ? PACE.aim : PACE.run; if (p.h > .5) v = min(v, p.in.qt ? PACE.quiet * .65 : PACE.low); if (p.rl > 0) v = min(v, PACE.rl); if (p.st > 0) v *= .45; return v * g.mv; }
  // the feet alone: wish mx, my at speed v, then walls and people. The phone uses it to count its last steps again from the server's place
  function walk(S, p, mx, my, v) {
    const l = min(1, hyp(mx, my)), tx = l ? mx / hyp(mx, my) * l * v : 0, ty = l ? my / hyp(mx, my) * l * v : 0, ex = tx - p.vx, ey = ty - p.vy, e = hyp(ex, ey); if (e > .03) { const k = min(e * (l ? .26 : .31), (12 + 1.6 * e) * DT) / e; p.vx += ex * k; p.vy += ey * k; } else { p.vx = tx; p.vy = ty; } // a soft start and a soft stop: the body has weight
    p.x += p.vx * DT; p.y += p.vy * DT; for (const q of S.p) if (q !== p && q.al) { const dx = p.x - q.x, dy = p.y - q.y, d = hyp(dx, dy); if (d < .56 && d > 1e-4) { const k = (.56 - d) * .35 / d; p.x += dx * k; p.y += dy * k; if (!S.pred && (!q.act || q.act.k !== 'vault')) { q.x -= dx * k * .6; q.y -= dy * k * .6; } } } moveCircle(S, p, RAD);
  }
  function playerStep(S, p) {
    const I = p.in, g = gunOf(p); p.fl = max(0, p.fl - DT); p.st = max(0, p.st - DT); p.cd -= DT; p.sw = max(0, p.sw - DT); p.pk = max(0, p.pk - DT); const ended = S.ph === 'end';
    // turn
    if (!p.act || p.act.k !== 'vault') { const da = wrap(I.a - p.a), m = (p.hum ? 13 : p.b.tr || 6) * DT; p.a = wrap(p.a + clamp(da, -m, m) * (abs(da) < m ? 1 : 1)); }
    const wc = I.c ? 1 : 0; p.c = wc; p.h = clamp(p.h + (wc && !(p.act && p.act.k === 'vault') ? 1 : -1) * DT / .30, 0, 1);
    // prep: attackers wait for their drones
    let mx = I.mx, my = I.my; if ((S.ph === 'prep' && !p.sd) || ended) { mx = my = 0; } const A = p.act; if (A) { if (A.k === 'vault') { p.wv = -1; vaultStep(S, p, A); return; } if (A.hold) { const l = hyp(mx, my); if (l > .35 && A.k !== 'reload') { stopAct(S, p); } else mx = my = 0; } }
    const ox = p.x, oy = p.y; p.wx = mx; p.wy = my; p.wv = maxSpeed(S, p); walk(S, p, mx, my, p.wv); p.spd = hyp(p.x - ox, p.y - oy) / DT; if (p.spd > 9) p.spd = 9;
    p.dist += hyp(p.x - ox, p.y - oy); const run = p.spd > 2.75, qt = p.spd < 1.8, L = lerp(.80, 1.40, clamp((p.spd - 1.6) / 1.7, 0, 1)) * (p.h > .5 ? .88 : 1); if (p.dist > L) { p.dist -= L; ev(S, { k: 'step', i: p.i, x: p.x, y: p.y, v: p.spd }); if (S.ph === 'act' && p.spd > .6) noise(S, p.x, p.y, run ? 11.5 : qt || p.h > .5 ? 3.2 : 7, 'step', p.i); }
    if (p.hum) { const q = p.trail[p.trail.length - 1]; if (!q || hyp(q[0] - p.x, q[1] - p.y) > .7) { p.trail.push([p.x, p.y]); if (p.trail.length > 24) p.trail.shift(); } }
    // spread
    const still = g.sp * (p.h > .5 ? .72 : 1), base = still + (p.spd > .4 ? .010 + p.spd * .0075 : 0) + (p.st > 0 ? .06 : 0) + (p.fl > .4 ? .16 : 0); p.sp = p.sp > base ? max(base, p.sp - DT * (p.h > .5 ? .24 : .17)) : min(base, p.sp + DT * .5);
    if (ended) { p.fire = 0; p.pi.act = I.act; p.pi.fire = I.fire; return; }
    // hands
    if (I.wp != null && I.wp !== p.w && !p.sw) { p.w = I.wp; p.gun = p.g[p.w]; p.sw = .50; p.rl = 0; p.act = null; ev(S, { k: 'swap', i: p.i, w: p.w }); } I.wp = null;
    const G = gunOf(p); if (I.rl) { I.rl = 0; reload(S, p); } if (p.rl > 0) { p.rl -= DT; if (p.rl <= 0) { const n = G.shell ? 1 : min(G.mag - p.mag[p.w], p.res[p.w]); p.mag[p.w] += n; p.res[p.w] -= n; p.rl = 0; ev(S, { k: 'rl2', i: p.i }); if (G.shell && p.mag[p.w] < G.mag && p.res[p.w] > 0 && !I.fire) { p.rl = G.rl; ev(S, { k: 'shell', i: p.i }); } } }
    if (I.nade) { const q = I.nade; I.nade = null; throwNade(S, p, q); } if (I.nk) { p.nk = I.nk; I.nk = null; }
    actStep(S, p); p.fire = 0; const canF = S.ph === 'act' || p.sd === 1; if (I.fire && canF && !p.sw && !(p.act && p.act.k !== 'defuse')) { p.fire = 1; if (p.act) stopAct(S, p); if (p.rl > 0 && G.shell && p.mag[p.w] > 0) p.rl = 0; if (p.h > .5) { const b = lowNear(S, p.x, p.y, p.x + cos(p.a) * 3, p.y + sin(p.a) * 3); if (b) p.pk = .45; } if (p.cd <= 0 && p.rl <= 0 && (G.auto || !p.pi.fire || G.shell || !p.hum)) { if (p.mag[p.w] > 0) shoot(S, p); else { if (!p.pi.fire) ev(S, { k: 'dry', i: p.i }); reload(S, p); } } }
    p.pi.act = I.act; p.pi.fire = I.fire;
  }
  function reload(S, p) { const g = gunOf(p); if (p.rl > 0 || p.mag[p.w] >= g.mag || p.res[p.w] <= 0) return; p.rl = g.rl; if (p.act && p.act.k !== 'vault') p.act = null; ev(S, { k: 'rl', i: p.i, g: p.g[p.w], e: p.mag[p.w] === 0 }); noise(S, p.x, p.y, 5, 'rl', p.i); }
  // ---- shooting
  const muzH = p => p.pk > 0 ? HT.peek : lerp(HT.muz[0], HT.muz[1], p.h);
  function shoot(S, p) {
    const g = gunOf(p), n = g.pel || 1; p.mag[p.w]--; p.cd = g.rof; p.lf = S.t; const mx = p.x + cos(p.a) * .62, my = p.y + sin(p.a) * .62, z = muzH(p), H = []; let hit = 0; const wall = ray(S, p.x, p.y, mx, my, z), R = p.net || S.pred ? rng((p.sq | 0) * 7919 + p.i * 31 + 7) : S.R; if (S.lag && p.net) S.lag(S, p, 1);
    for (let k = 0; k < n; k++) { const s = p.sp, r = (R() + R() + R()) / 1.5 - 1, a = p.a + r * s; hit += bullet(S, p, wall.t < 1 ? p.x : mx, wall.t < 1 ? p.y : my, z, a, g, H); }
    if (S.lag && p.net) S.lag(S, p, 0); p.sp = min(g.mx + .05, p.sp + g.k); ev(S, { k: 'shot', i: p.i, g: p.g[p.w], x: mx, y: my, z, a: p.a, h: H }); noise(S, p.x, p.y, g.nz, 'shot', p.i); if (g.shell && p.mag[p.w] === 0) reload(S, p); return hit;
  }
  function bullet(S, p, x, y, z, a, g, H) {
    const R = 42, dx = cos(a), dy = sin(a); let sx = x, sy = y, trav = 0, dmg = g.dmg, res = 0; const zAt = d => z + (1.12 - z) * min(1, d / 10);
    for (let pass = 0; pass < 3; pass++) {
      const L = R - trav, h = ray(S, sx, sy, sx + dx * L, sy + dy * L, 1.3); let end = h.t * L, box = h.b, best = null, bd_ = end; const lows = []; for (let i = 0; i < h.n; i++) lows.push([h.lt[i] * L, h.lu[i] * L, h.lb[i]]); lows.sort((a, b) => a[0] - b[0]);
      // glass on the way breaks
      for (const q of S.p) { if (q === p || !q.al || q.sd === p.sd) continue; const rx = q.x - sx, ry = q.y - sy, t = rx * dx + ry * dy; if (t < 0 || t > bd_) continue; const off = abs(rx * dy - ry * dx); if (off > .32) continue; let vis = 2, cz = lerp(HT.chest[0], HT.chest[1], q.h) + (q.pk > 0 ? .5 : 0), hz = lerp(HT.head[0], HT.head[1], q.h) + (q.pk > 0 ? .45 : 0); const D = trav + t; for (const w of lows) { if (w[0] > t) break; const wh = boxH(S, w[2]), f = min(1, (trav + w[1]) / max(.01, D)), f0 = (trav + w[0]) / max(.01, D); if (min(z + (cz - z) * f, z + (cz - z) * f0) < wh) vis = min(vis, 1); if (min(z + (hz - z) * f, z + (hz - z) * f0) < wh) { vis = 0; break; } } if (!vis || (vis === 1 && off > .21)) continue; bd_ = t; best = { q, off, vis, d: D, z: vis === 1 ? hz : cz }; }
      if (p.sd === 1 && p.hum) for (const d of S.dr) if (d.on === 1 || d.on === 2) { const rx = d.x - sx, ry = d.y - sy, t = rx * dx + ry * dy; if (t > 0 && t < bd_ && t < 14 && abs(rx * dy - ry * dx) < .24) { killDrone(S, d, p.i); p.sc += .2; } }
      for (const w of lows) { if (w[0] > bd_) break; const b = w[2]; if (b.t === 'o' && b.o.k === 'win' && S.op[b.o.i].gl && !S.pred) { S.op[b.o.i].gl = 0; ev(S, { k: 'glass', o: b.o.i, x: sx + dx * w[0], y: sy + dy * w[0], a }); noise(S, b.o.x, b.o.y, 14, 'glass', p.i); } if (!best) { const zz = zAt(trav + w[0]); if (zz < boxH(S, b)) { end = w[0]; box = b; break; } } }
      if (best) { const q = best.q, hd = best.off < .075 || (best.vis === 1 && best.off < .12); let k = 1; if (best.d > g.r0) k = lerp(1, g.lo, clamp((best.d - g.r0) / (g.r1 - g.r0), 0, 1)); const D = dmg * k * (hd && !g.pel ? 1.5 : 1); H.push([sx + dx * bd_, sy + dy * bd_, best.z, q.i, hd ? 1 : 0]); hurt(S, q, D, p, hd, a, 'gun'); return res + 1; }
      const X = sx + dx * end, Y = sy + dy * end; H.push([X, Y, zAt(trav + end), -1, box ? box.m || 'stone' : 'none', box && box.t === 'o' ? box.o.i : -1, box ? box.i : -1]); if (!box) return res;
      if (box.t === 'o') { const o = S.op[box.o.i]; if (o.bar > 0) { if (!o.hv) { barHit(S, box.o.i, g.pel ? 5 : 4); dmg *= .5; } else return res; } else if (box.o.k === 'door') { dmg *= .55; if (g.pel && trav + end < 2.2 && !S.pred) { o.dh = (o.dh || 0) + 1; if (o.dh > 9) { o.br = 1; o.o = 1; ev(S, { k: 'dbr', o: box.o.i, a }); noise(S, X, Y, 16, 'door', p.i); } } } else return res; slabF(box, sx, sy, dx * L, dy * L); const out = seg[1] * L + .02; sx += dx * out; sy += dy * out; trav += out; continue; }
      return res;
    } return res;
  }
  function barHit(S, i, d) { const o = S.op[i]; if (S.pred || !(o.bar > 0)) return; o.bar -= d; ev(S, { k: 'barhit', o: i, h: o.bar }); if (o.bar <= 0) { o.bar = 0; o.hv = 0; ev(S, { k: 'barbr', o: i }); noise(S, S.G.op[i].x, S.G.op[i].y, 14, 'door', -1); } }
  function hurt(S, q, d, p, hd, a, how) {
    if (S.pred || !q.al || S.ph !== 'act') return; if (p && p.hum !== q.hum && S.o.ease != null) d *= q.hum ? S.o.ease : 1; let s = 0; if (q.ar > 0 && how !== 'boom') { s = min(q.ar, d * .35); q.ar -= s; d -= s; } q.hp -= d; q.hitT = S.t; q.ha = a; if (p) { p.dmg += d + s; q.by = p.i; } if (q.act && q.act.hold) stopAct(S, q); ev(S, { k: 'hit', i: q.i, by: p ? p.i : -1, d: d + s, hd: hd ? 1 : 0, a, ar: s > 0 ? 1 : 0, how }); if (q.b && p) { q.b.hurt = { t: S.t, x: p.x, y: p.y, i: p.i }; }
    if (q.hp <= 0) { q.hp = 0; q.al = 0; q.d_++; q.act = null; q.fire = 0; q.dt = S.t; q.vx = cos(a) * 2; q.vy = sin(a) * 2; if (p && p.sd !== q.sd) { p.k_++; p.sc++; } ev(S, { k: 'kill', i: q.i, by: p ? p.i : -1, hd: hd ? 1 : 0, a, how, g: p ? p.g[p.w] : '', x: q.x, y: q.y }); if (S.dev.by === q.i) S.dev.by = -1; }
  }

  // ================= HANDS: doors, barricades, charges, the device =================
  const blocked = (S, i) => { const o = S.op[i]; return o.k === 'door' ? o.bar > 0 || (!o.o && !o.br) : o.k === 'win' ? 1 : o.k === 'gate' ? !(o.o > .55 || o.br) : !o.br; };
  const sideOf = (G, i, x, y) => { const o = G.op[i]; return ((x - o.x) * o.nx + (y - o.y) * o.ny) >= 0 ? 1 : -1; };
  function nearOp(S, p, f) { let b = -1, bv = 1.05; for (const o of S.G.op) { const d = bd(o.bx, p.x, p.y); if (d > .95 || !f(S.op[o.i], o)) continue; const an = abs(wrap(atan2(clamp(p.y, o.bx.y0, o.bx.y1) - p.y || o.y - p.y, clamp(p.x, o.bx.x0, o.bx.x1) - p.x || o.x - p.x) - p.a)), v = d + an * .16; if (an < 2 && v < bv) { bv = v; b = o.i; } } return b; }
  const inWay = (S, o) => { const b = S.G.op[o].bx; return S.p.some(p => p.al && bd(b, p.x, p.y) < RAD - .02); };
  // what the USE button would do here, and what the GADGET button would do (the page shows the button only when there is something)
  function useOf(S, p) {
    if (!p.al || S.ph === 'end' || S.ph === 'over') return null; if (!p.sd && S.ph === 'prep') return null; const D = S.dev; if (!p.sd && S.ph === 'act' && !D.done && hyp(D.x - p.x, D.y - p.y) < 1.35 && (D.by < 0 || D.by === p.i)) return { k: 'defuse' };
    if (S.ph === 'act' && !(S.pw > 0)) { const b = S.G.pwr.findIndex((q, j) => !(S.pwu & 1 << j) && bd(q, p.x, p.y) < .8); if (b >= 0) return { k: 'power', b }; }
    const i = nearOp(S, p, (o, g) => o.k === 'brk' ? 0 : o.k === 'door' ? !o.br || o.bar > 0 : 1); if (i >= 0) { const o = S.op[i]; if (o.bar > 0) return p.sd ? { k: 'unbar', o: i } : { k: 'kickbar', o: i }; if (o.k === 'door') return { k: o.o ? 'close' : 'open', o: i }; if (o.k === 'gate') return { k: 'gate', o: i }; if (o.k === 'win') return { k: 'vault', o: i }; }
    const l = lowNear(S, p.x, p.y, p.x + cos(p.a), p.y + sin(p.a)); if (l && l.t === 'p' && landing(S, p, l)) return { k: 'vault', b: l }; return null;
  }
  function landing(S, p, b) { const dx = cos(p.a), dy = sin(p.a), ax = abs(dx) > abs(dy); const x = ax ? (dx > 0 ? b.x1 + RAD + .06 : b.x0 - RAD - .06) : p.x, y = ax ? p.y : (dy > 0 ? b.y1 + RAD + .06 : b.y0 - RAD - .06); if (hyp(x - p.x, y - p.y) > 2.1 || bd(b, p.x, p.y) > .75) return null; if (!S.G.free[cellOf(S.G, x, y)] && !around(S.G, x, y).every(q => boxH(S, q) <= 0 || bd(q, x, y) > RAD - .02)) return null; if (ray(S, p.x, p.y, x, y, 1.3).t < 1) return null; return [x, y]; }
  function gadOf(S, p) {
    if (!p.al || S.ph === 'end' || S.ph === 'over') return null; if (!p.sd) { if (S.ph === 'prep') return null; const m = S.op.findIndex(o => o.chg && o.chg.by === p.i && !(o.chg.go > 0)); if (m >= 0) return { k: 'blow', o: m }; if (p.chg > 0) { const i = nearOp(S, p, o => (o.k === 'brk' && !o.br) || (o.k !== 'brk' && o.bar > 0) || (o.k === 'door' && !o.o && !o.br) || (o.k === 'gate' && o.o < .55 && !o.br)); if (i >= 0 && !S.op[i].chg) return { k: 'charge', o: i }; }
      const own = S.sd.findIndex(b => b.by === p.i); if (own >= 0) return hyp((S.sd[own].x0 + S.sd[own].x1) / 2 - p.x, (S.sd[own].y0 + S.sd[own].y1) / 2 - p.y) < 1.2 ? { k: 'take' } : null; return p.gad > 0 && HERO[p.hero].gd === 'shield' ? { k: 'shield' } : null; }
    if (p.bars > 0 || (p.gad > 0 && HERO[p.hero].gd === 'heavy')) { const i = nearOp(S, p, o => (o.k === 'door' || o.k === 'win') && !(o.bar > 0)); if (i >= 0 && !inWay(S, i)) return { k: p.gad > 0 && HERO[p.hero].gd === 'heavy' ? 'heavy' : 'bar', o: i }; } return null;
  }
  const ACT = { bar: 1.6, heavy: 2.4, charge: 1.4, unbar: .9, defuse: TIME.defuse };
  function startAct(S, p, q) {
    if (!q || (p.act && p.act.k === 'vault')) return false; const G = S.G, o = q.o != null ? S.op[q.o] : null, g = q.o != null ? G.op[q.o] : null; p.rl = 0; switch (q.k) {
      case 'open': p.act = { k: 'open', o: q.o, t: 0, T: .34, kick: q.kick || 0 }; ev(S, { k: 'hand', i: p.i, o: q.o }); return true;
      case 'power': p.act = { k: 'power', b: q.b, t: 0, T: 1.1, hold: 1 }; ev(S, { k: 'box', i: p.i, b: q.b }); return true;
      case 'close': if (inWay(S, q.o)) return false; o.o = 0; ev(S, { k: 'door', o: q.o, i: p.i, s: 0 }); noise(S, g.x, g.y, 5, 'door', p.i); return true;
      case 'gate': if (o.mv) return false; if (S.pred) return true; o.mv = o.o > .5 ? -1 : 1; if (o.mv < 0 && inWay(S, q.o)) { o.mv = 0; return false; } ev(S, { k: 'gate', o: q.o, i: p.i, s: o.mv }); noise(S, g.x, g.y, 17, 'door', p.i); return true;
      case 'vault': { let t; if (q.o != null) { const s = sideOf(G, q.o, p.x, p.y), al = g.v ? clamp(p.y, g.a + .4, g.b - .4) : clamp(p.x, g.a + .4, g.b - .4); t = g.v ? [g.x - s * .62, al] : [al, g.y - s * .62]; if (o.gl && !S.pred) { o.gl = 0; ev(S, { k: 'glass', o: q.o, x: g.x, y: g.y, a: p.a }); noise(S, g.x, g.y, 14, 'glass', p.i); } } else t = landing(S, p, q.b); if (!t) return false; p.act = { k: 'vault', t: 0, T: .42 + hyp(t[0] - p.x, t[1] - p.y) * .36, x0: p.x, y0: p.y, x1: t[0], y1: t[1] }; p.fire = 0; p.vx = p.vy = 0; p.a = atan2(t[1] - p.y, t[0] - p.x); ev(S, { k: 'vault', i: p.i, T: p.act.T }); return true; }
      case 'kickbar': p.act = { k: 'kickbar', o: q.o, t: 0, T: .55, hold: 1 }; ev(S, { k: 'kick', i: p.i, o: q.o }); return true;
      case 'blow': if (S.pred) return true; o.chg.go = .28; ev(S, { k: 'beep', o: q.o, i: p.i }); return true;
      case 'shield': { if (S.pred) return true; const x = p.x + cos(p.a) * .85, y = p.y + sin(p.a) * .85, ax = abs(cos(p.a)) > abs(sin(p.a)), w = ax ? .12 : .62, d = ax ? .62 : .12, b = { x0: x - w, x1: x + w, y0: y - d, y1: y + d, h: 1.12, t: 's', m: 'metal', by: p.i, x, y, ax: ax ? 1 : 0, sg: ax ? Math.sign(cos(p.a)) : Math.sign(sin(p.a)) }; if (around(G, x, y).some(c => boxH(S, c) > 0 && c.x0 < b.x1 && c.x1 > b.x0 && c.y0 < b.y1 && c.y1 > b.y0)) return false; S.sd.push(b); p.gad = 0; ev(S, { k: 'shield', i: p.i, x, y, s: 1 }); return true; }
      case 'take': { if (S.pred) return true; const n = S.sd.findIndex(b => b.by === p.i); if (n < 0) return false; S.sd.splice(n, 1); p.gad = 1; ev(S, { k: 'shield', i: p.i, x: p.x, y: p.y, s: 0 }); return true; }
      case 'defuse': p.act = { k: 'defuse', t: S.dev.pr, T: TIME.defuse, hold: 1 }; if (S.pred) return true; S.dev.by = p.i; ev(S, { k: 'dfs', i: p.i }); noise(S, S.dev.x, S.dev.y, 15, 'beep', p.i); return true;
      default: p.act = { k: q.k, o: q.o, t: 0, T: ACT[q.k] || 1, hold: 1 }; ev(S, { k: 'work', i: p.i, w: q.k, o: q.o }); return true;
    }
  }
  function stopAct(S, p) { const A = p.act; if (!A) return; if (A.k === 'defuse' && !S.pred) { S.dev.by = -1; S.dev.pr = S.dev.pr >= TIME.defuse / 2 ? TIME.defuse / 2 : 0; ev(S, { k: 'dfx', i: p.i }); } p.act = null; }
  function openDoor(S, p, i, kick) {
    const o = S.op[i], g = S.G.op[i], s = sideOf(S.G, i, p.x, p.y); o.o = 1; o.dir = -s; ev(S, { k: 'door', o: i, i: p.i, s: kick ? 2 : 1 }); noise(S, g.x, g.y, kick ? 15 : 5.5, 'door', p.i);
    if (kick && !S.pred) for (const q of S.p) if (q.al && q !== p && sideOf(S.G, i, q.x, q.y) !== s && bd(g.bx, q.x, q.y) < .75) { q.st = max(q.st, .8); if (q.sd !== p.sd) hurt(S, q, 12, p, 0, atan2(q.y - p.y, q.x - p.x), 'door'); }
  }
  function actStep(S, p) {
    const I = p.in, edge = I.act && !p.pi.act; if (I.gad) { I.gad = 0; if (!p.act) startAct(S, p, gadOf(S, p)); else if (p.act.hold && p.act.k !== 'defuse') stopAct(S, p); } if (edge && !p.act) { const q = useOf(S, p); if (q) startAct(S, p, q); }
    const A = p.act; if (!A) return; const o = A.o != null ? S.op[A.o] : null; A.t += DT;
    if (A.k === 'open') { if (I.act && p.hum) A.kick = A.t > .26 ? 1 : 0; if ((p.hum && !I.act && A.t > .06) || A.t >= A.T) { openDoor(S, p, A.o, A.kick); p.act = null; } return; }
    if (A.k === 'power') { const b = S.G.pwr[A.b]; if (bd(b, p.x, p.y) > 1.1) { stopAct(S, p); return; } if (A.t >= A.T) { p.act = null; if (S.pred) return; S.pwu |= 1 << A.b; S.pw = TIME.dark; S.lit = [0, 0]; ev(S, { k: 'power', on: 0, i: p.i, x: b.x, y: b.y }); noise(S, b.x, b.y, 14, 'clang', p.i); } return; }
    if (A.k === 'kickbar') { if (A.t >= A.T) { ev(S, { k: 'kick2', i: p.i, o: A.o, hv: o.hv }); noise(S, p.x, p.y, 15, 'door', p.i); if (!o.hv) barHit(S, A.o, 36); p.act = null; if (o.bar > 0 && I.act) startAct(S, p, { k: 'kickbar', o: A.o }); } return; }
    if (A.k === 'defuse') { if (p.hum ? !I.act : 0) { stopAct(S, p); return; } if (hyp(S.dev.x - p.x, S.dev.y - p.y) > 1.5) { stopAct(S, p); return; } if (S.pred) { A.t = min(A.t, A.T); return; } S.dev.pr = A.t; if (S.tk % 30 === 0) noise(S, S.dev.x, S.dev.y, 13, 'beep', p.i); if (A.t >= A.T) { S.dev.done = 1; p.act = null; p.sc += 2; ev(S, { k: 'defused', i: p.i }); finish(S, 0, 'defuse'); } return; }
    if (A.k === 'bar' || A.k === 'heavy' || A.k === 'charge' || A.k === 'unbar') { const g = S.G.op[A.o]; if (bd(g.bx, p.x, p.y) > 1.1) { stopAct(S, p); return; } if (A.t < A.T) return; p.act = null; if (S.pred) return; if (A.k === 'unbar') { if (o.bar > 0) { o.bar = 0; if (o.hv) { o.hv = 0; p.gad = 1; } else p.bars++; ev(S, { k: 'unbar', o: A.o, i: p.i }); } return; } if (A.k === 'charge') { if (o.chg || !(p.chg > 0)) return; p.chg--; o.chg = { by: p.i, s: sideOf(S.G, A.o, p.x, p.y), go: 0 }; ev(S, { k: 'charge', o: A.o, i: p.i }); return; } if (o.bar > 0 || inWay(S, A.o)) return; o.o = 0; o.br = o.br ? 1 : 0; o.bar = 100; o.hv = A.k === 'heavy' ? 1 : 0; o.bs = sideOf(S.G, A.o, p.x, p.y); if (o.hv) p.gad = 0; else p.bars--; ev(S, { k: 'bar', o: A.o, i: p.i, hv: o.hv }); noise(S, g.x, g.y, 8, 'door', p.i); }
  }
  function vaultStep(S, p, A) { A.t += DT; const u = clamp(A.t / A.T, 0, 1); p.x = lerp(A.x0, A.x1, u); p.y = lerp(A.y0, A.y1, u); p.spd = hyp(A.x1 - A.x0, A.y1 - A.y0) / A.T; if (u >= 1) { p.act = null; if (p.b) { p.b.path = null; p.b.goal = null; } moveCircle(S, p, RAD); ev(S, { k: 'land', i: p.i, x: p.x, y: p.y }); noise(S, p.x, p.y, 7, 'step', p.i); } }
  // a wall, a door or a barricade is blown in
  function breach(S, o) {
    const i = S.op.indexOf(o), g = S.G.op[i], c = o.chg, s = c.s, by = S.p[c.by]; o.chg = null; o.br = 1; o.o = 1; o.dir = -s; o.bar = 0; o.hv = 0; o.gl = 0; ev(S, { k: 'breach', o: i, i: c.by, s, x: g.x, y: g.y }); noise(S, g.x, g.y, 38, 'boom', c.by);
    for (const q of S.p) if (q.al) { const d = hyp(q.x - g.x, q.y - g.y), sd = sideOf(S.G, i, q.x, q.y); if (sd === s) { if (bd(g.bx, q.x, q.y) < .7) hurt(S, q, 22, by, 0, atan2(q.y - g.y, q.x - g.x), 'boom'); continue; } if (d < 4.6 && ray(S, g.x - g.nx * s * .4, g.y - g.ny * s * .4, q.x, q.y, 1.3).t >= .999) { q.st = max(q.st, 1.7 * (1 - d / 6)); q.fl = max(q.fl, 1.1 * (1 - d / 5)); if (d < 2.2 && q.sd !== by.sd) hurt(S, q, lerp(62, 12, d / 2.2), by, 0, atan2(q.y - g.y, q.x - g.x), 'boom'); } }
  }
  // ---- grenades
  let NID = 1;
  function throwNade(S, p, q) { const k = q.k || p.nk; if (!(p.nade[k] > 0) || (S.ph !== 'act')) return; if (p.act && p.act.hold) stopAct(S, p); if (p.act || p.sw > .1) return; p.nade[k]--; if (!p.nade[k]) { const n = ['flash', 'smoke', 'frag'].find(z => p.nade[z] > 0); if (n) p.nk = n; } let dx = q.x - p.x, dy = q.y - p.y; const d = clamp(hyp(dx, dy), .8, 13), a = atan2(dy, dx); p.a = a; const T = .38 + d * .052; if (!S.pred) S.nd.push({ id: NID++, k, by: p.i, x: p.x + cos(a) * .35, y: p.y + sin(a) * .35, z: 1.55, vx: cos(a) * (d - .35) / T, vy: sin(a) * (d - .35) / T, vz: (.5 * 9.8 * T * T - 1.5) / T, t: NADE[k].t + T * .4, sp: 8 }); p.sw = .34; ev(S, { k: 'throw', i: p.i, n: k, a }); }
  function nadeStep(S, n) {
    n.t -= DT; n.vz -= 9.8 * DT; const h = ray(S, n.x, n.y, n.x + n.vx * DT, n.y + n.vy * DT, 1.3); let hitB = h.t < 1 ? h.b : null; for (let i = 0; i < h.n && !hitB; i++) { const b = h.lb[i], H = boxH(S, b); if (b.t === 'o' && b.o.k === 'win') { if (n.z < H) hitB = b; else if (S.op[b.o.i].gl) { S.op[b.o.i].gl = 0; ev(S, { k: 'glass', o: b.o.i, x: n.x, y: n.y, a: atan2(n.vy, n.vx) }); } } else if (n.z < H - .02 && h.lt[i] > 0) hitB = b; }
    if (hitB) { const cx = clamp(n.x, hitB.x0, hitB.x1) - n.x, cy = clamp(n.y, hitB.y0, hitB.y1) - n.y; if (abs(cx) > abs(cy)) n.vx *= -.42; else n.vy *= -.42; ev(S, { k: 'nb', x: n.x, y: n.y, z: n.z, v: hyp(n.vx, n.vy) }); } else { n.x += n.vx * DT; n.y += n.vy * DT; }
    let fl = 0; for (const b of S.G.cell[clamp(floor(n.y), 0, S.G.M.h - 1) * S.G.M.w + clamp(floor(n.x), 0, S.G.M.w - 1)]) if (b.t === 'p' && b.h < 1.3 && n.x > b.x0 && n.x < b.x1 && n.y > b.y0 && n.y < b.y1) fl = b.h; n.z += n.vz * DT; if (n.z < fl + .05) { n.z = fl + .05; if (n.vz < -1.2) { ev(S, { k: 'nb', x: n.x, y: n.y, z: n.z, v: -n.vz }); n.vz *= -.34; n.vx *= .55; n.vy *= .55; } else { n.vz = 0; n.vx *= .90; n.vy *= .90; } }
    n.x = clamp(n.x, .2, S.G.M.w - .2); n.y = clamp(n.y, .2, S.G.M.h - .2); if (n.t > 0) return false; const by = S.p[n.by], R = S.R;
    if (n.k === 'flash') { ev(S, { k: 'flash', x: n.x, y: n.y, z: n.z }); noise(S, n.x, n.y, 26, 'boom', n.by); for (const q of S.p) if (q.al) { const d = hyp(q.x - n.x, q.y - n.y); if (d > 12 || !clear(S, n.x, n.y, 1.5, q.x, q.y, 1.6)) continue; const f = abs(wrap(atan2(n.y - q.y, n.x - q.x) - q.a)), w = f < 1.05 ? 1 : f < 1.8 ? .6 : .28, v = (q.sd === by.sd ? .45 : 1) * 3.1 * (1 - d / 15) * w * (d < 2.5 ? 1.15 : 1); q.fl = max(q.fl, v); if (v > .5) ev(S, { k: 'blind', i: q.i, v }); } }
    else if (n.k === 'frag') { ev(S, { k: 'boom', x: n.x, y: n.y }); noise(S, n.x, n.y, 38, 'boom', n.by); for (const q of S.p) if (q.al) { const d = hyp(q.x - n.x, q.y - n.y); if (d > 5.2 || ray(S, n.x, n.y, q.x, q.y, 1.3).t < .999) continue; if (q.sd === by.sd && q !== by) continue; let D = d < 1.3 ? 135 : lerp(120, 0, (d - 1.3) / 3.9); if (!clear(S, n.x, n.y, .4, q.x, q.y, q.h > .5 ? .7 : 1.2)) D *= .35; if (q === by) D *= .7; q.st = max(q.st, .9 * (1 - d / 6)); hurt(S, q, D, by, 0, atan2(q.y - n.y, q.x - n.x), 'boom'); } for (const o of S.G.op) { const t = S.op[o.i]; if (hyp(o.x - n.x, o.y - n.y) < 3 && ((o.k === 'win' && t.gl) || t.bar > 0)) { if (t.gl) { t.gl = 0; ev(S, { k: 'glass', o: o.i, x: o.x, y: o.y, a: atan2(o.y - n.y, o.x - n.x) }); } if (!t.hv) barHit(S, o.i, 70); } } }
    else { n.x = Math.round(n.x * 100) / 100; n.y = Math.round(n.y * 100) / 100; S.smk = (S.smk || []).filter(q => q.t < 16); S.smk.push(cloud(S, n.x, n.y)); S.smN = 1; ev(S, { k: 'smoke', x: n.x, y: n.y }); noise(S, n.x, n.y, 12, 'hiss', n.by); } return true;
  }
  // smoke fills the room it is in: it flows round walls and through open doors
  function cloud(S, x, y) { const R = rng(floor(x * 100) * 7919 + floor(y * 100) + 1), G = S.G, nw = G.nw, s = cellOf(G, x, y), D = new Map([[s, 0]]), Q = [], F = [s], done = new Set(); let h = 0; const lim = 4.0; while (F.length && D.size < 420) { let m = 0; for (let i = 1; i < F.length; i++) if (D.get(F[i]) < D.get(F[m])) m = i; const c = F[m]; F[m] = F[F.length - 1]; F.pop(); if (done.has(c)) continue; done.add(c); Q.push(c); h++; const cx = c % nw, cy = c / nw | 0; const d = D.get(c); if (d > lim) continue; for (let k = 0; k < 8; k++) { const X = c % nw + DX[k], Y = (c / nw | 0) + DY[k]; if (X < 0 || Y < 0 || X >= nw || Y >= G.nh) continue; const n = Y * nw + X, nd = d + NC * (k > 3 ? 1.414 : 1) * (1 + R() * .22); if (D.has(n)) { if (nd < D.get(n) - .01) D.set(n, nd); continue; } if (k > 3 && (!D.has(cy * nw + X) && !D.has(Y * nw + cx))) continue; let bl = 0; const px = (X + .5) * NC, py = (Y + .5) * NC; for (const b of G.cell[clamp(floor(py), 0, G.M.h - 1) * G.M.w + clamp(floor(px), 0, G.M.w - 1)]) if (px > b.x0 - .04 && px < b.x1 + .04 && py > b.y0 - .04 && py < b.y1 + .04 && boxH(S, b) >= 1.9) bl = 1; if (bl) continue; D.set(n, nd); F.push(n); } if (h > 300) break; } return { x, y, t: 0, c: Q.map(c => [c, D.get(c)]) }; }
  function smokeStep(S) { for (const q of S.smk) q.t += DT; if (S.tk % 4) return; S.sm.fill(0); S.smk = S.smk.filter(q => q.t < 14.5); S.smN = S.smk.length; for (const q of S.smk) for (const [c, d] of q.c) { const v = clamp((q.t * 4.2 - d) * 1.2, 0, 1) * clamp((14 - q.t) / 2.6 - d * .08, 0, 1); if (v > S.sm[c]) S.sm[c] = v; } }
  // ---- the little car with a camera
  function droneStep(S, d) { const p = S.p[d.i], I = p.in; let mx = 0, my = 0; if (p.hum) { const l = hyp(I.mx, I.my); if (l > .1) { mx = I.mx / max(1, l); my = I.my / max(1, l); } } else if (d.b) { const n = d.b[d.k || 0]; if (n) { const dx = n.x - d.x, dy = n.y - d.y, l = hyp(dx, dy); if (l < .3) d.k = (d.k || 0) + 1; else { mx = dx / l * .85; my = dy / l * .85; } } else if (!d.w) d.w = 1; } const v = PACE.car; d.vx += clamp((mx * v - d.vx) * .22, -11 * DT, 11 * DT); d.vy += clamp((my * v - d.vy) * .22, -11 * DT, 11 * DT); if (hyp(d.vx, d.vy) > .4) d.a = wrap(d.a + clamp(wrap(atan2(d.vy, d.vx) - d.a), -7 * DT, 7 * DT)); else if (d.w) d.a = wrap(d.a + DT * 1.2); d.x += d.vx * DT; d.y += d.vy * DT; const ox = d.x, oy = d.y; moveCircle(S, d, .15, true); if (hyp(ox - d.x, oy - d.y) > .03 && d.b) d.st = (d.st || 0) + DT; if (d.st > 2.5) { d.b = null; d.w = 1; } }
  function killDrone(S, d, i) { if (S.pred || !d.on) return; d.on = 0; ev(S, { k: 'drone', x: d.x, y: d.y, i, o: d.i }); }

  // ================= THE HEADS OF THE BOTS =================
  function newBrain(S, p) { const k = SKILL[p.lv] || SKILL[1]; return { k, tr: k.tr, path: null, n: 0, goal: null, rp: 0, tg: -1, rt: 0, ex: 0, ey: 0, bn: 0, bp: 0, md: '', mt: 0, sx: 0, look: p.a, lt: 0, hr: null, hurt: null, ord: null, task: [], stuck: 0, lx: p.x, ly: p.y, cv: null, brk: -1, wt: 0, pl: null, plt: 0, mem: null, nt: S.R() * 4 + 2, loud: S.R() < .4 }; }
  const alive = (S, sd) => S.p.filter(p => p.al && p.sd === sd), oth = (S, o, r) => { const m = S.G.op[o].rm; return m[0] === r ? m[1] : m[0]; }, sideFor = (S, o, r) => S.G.op[o].rm[0] === r ? 0 : 1; // the outer side index of an opening of room r is 1 - sideFor
  function planRound(S) {
    const G = S.G, M = G.M, R = S.R, r = M.sites[S.dev.site].room; S.T = [{ seen: new Float32Array(M.w * M.h).fill(-30), gr: [], cmd: 0 }, { gr: [] }];
    // defenders: what to barricade, where to stand
    const bots = S.p.filter(p => p.sd === 1 && !p.hum), W = i => S.G.op[i]; const cand = []; for (const i of G.links[r]) { const o = W(i); if (o.k === 'win' || o.k === 'door') cand.push([i, (o.k === 'win' ? 2.4 : o.dbl ? .4 : 1.7) + R() * 1.6]); } for (const q of new Set(G.links[r].map(i => oth(S, i, r)).filter(q => q >= 0))) for (const i of G.links[q]) { const o = W(i); if ((o.k === 'win' || (o.k === 'door' && !o.dbl)) && !cand.some(c => c[0] === i)) cand.push([i, (o.rm.includes(-1) ? 1.5 : .3) + R() * 1.4]); }
    cand.sort((a, b) => b[1] - a[1]); const sd = cand.filter(c => W(c[0]).k === 'door' && W(c[0]).rm.includes(r)); if (sd.length > 1) { const k = sd[sd.length - 1]; cand.splice(cand.indexOf(k), 1); } const n = min(cand.length, bots.length + 1 + floor(R() * 2)); const jobs = cand.slice(0, n).map(c => c[0]);
    for (const j of jobs) { const o = W(j); let b = null, bv = 1e9; for (const p of bots) { if (p.b.task.length >= 2 || (HERO[p.hero].gd === 'heavy' && p.b.task.length >= 3)) continue; const l = p.b.task[p.b.task.length - 1], v = hyp((l != null ? W(l).x : p.x) - o.x, (l != null ? W(l).y : p.y) - o.y) + p.b.task.length * 5; if (v < bv) { bv = v; b = p; } } if (b) b.b.task.push(j); }
    const used = [], pickA = (room, k) => { const L = G.an[room].slice(0, k || 14); let b = null, bv = -1e9; for (const a of L) { let v = a.s + R() * .9; for (const u of used) { const d = hyp(u.x - a.x, u.y - a.y); if (d < 3) v -= (3 - d) * .7; if (u.o === a.o) v -= .5; } if (v > bv) { bv = v; b = a; } } if (b) used.push(b); return b; };
    S.T[1].pick = pickA; const near = [...new Set(G.links[r].map(i => oth(S, i, r)).filter(q => q >= 0))]; bots.forEach((p, k) => { const roam = k >= bots.length - 2; p.b.roam = roam ? 1 : 0; p.b.an = pickA(roam ? near[floor(R() * near.length)] : r); p.b.rt0 = 14 + R() * 14; });
    // a drone or two of the bots look for the device
    let k = 0; const at = S.p.filter(p => !p.sd && !p.hum); for (const d of S.dr) { const p = S.p[d.i]; if (p.hum) continue; const s = (k++ % 2); if (k > 3) continue; const q = M.sites[s], t = q.mid; d.b = path(S, { drone: 1 }, d.x, d.y, t[0] + (R() - .5) * 3, t[1] + (R() - .5) * 3); d.k = 0; }
  }
  // ---- attackers make their plan when the doors open
  function planAttack(S) {
    const G = S.G, M = G.M, R = S.R, T = S.T[0], hum = S.p.find(p => p.al && !p.sd && p.hum), bots = S.p.filter(p => p.al && !p.sd && !p.hum); const s = S.dev.known ? S.dev.site : R() < .5 ? 0 : 1; T.site = s; T.gr = []; T.done = {}; const A = [], B = []; bots.forEach((p, i) => (hum ? (i < 2 ? A : B) : (i < 3 ? A : B)).push(p.i)); T.gr.push(group(S, A, s, hum && T.cmd !== 2 ? hum.i : -1)); if (B.length) T.gr.push(group(S, B, s, -1, T.gr[0]));
  }
  function group(S, m, s, hum, ng) { const g = { m, s, hum, st: 'go', t: 0, por: -1, wt: 0, tr: 0 }; if (hum < 0) pickPortal(S, g, -1, ng); return g; }
  // which way into the room? One way is measured per step (a path costs a phone some milliseconds), then the best is taken
  function pickPortal(S, g, not, ng) { g.por = -1; g.pl = { q: S.G.links[S.G.M.sites[g.s].room].slice(), L: [], not, ng }; }
  function planStep(S, g) {
    const G = S.G, P = g.pl, r = G.M.sites[g.s].room, p = S.p[g.m.find(i => S.p[i].al)]; if (!p) { g.pl = null; return; }
    while (P.q.length) { const i = P.q.pop(), o = G.op[i], q = S.op[i], os = 1 - sideFor(S, i, r); if (!o.stk[os].length) continue; if (o.k === 'brk' && !q.br && !g.m.some(j => S.p[j].al && S.p[j].chg > 0)) continue; const st = o.stk[os][0], W = path(S, p, p.x, p.y, st[0], st[1]); if (W.ok) P.L.push({ i, v: W.len + (o.k === 'win' ? 9 : o.k === 'brk' ? -3 : 0) + (q.bar > 0 ? 4 : 0) + S.R() * 16 }); return; }
    const not = P.ng ? P.ng.por : P.not; for (const l of P.L) if (l.i === not) l.v += 14; P.L.sort((a, b) => a.v - b.v); g.por = P.L.length ? P.L[0].i : -1; g.pl = null; if (g.por < 0) { g.st = 'clear'; g.t = 0; }
  }
  function groupStep(S, g, dt) {
    const G = S.G, T = S.T[0], M = G.M; g.m = g.m.filter(i => S.p[i].al); if (!g.m.length) return; if (g.pl) return; g.t += dt; g.wt = max(0, g.wt - dt); const r = M.sites[g.s].room, os = g.por >= 0 ? 1 - sideFor(S, g.por, r) : 0, o = g.por >= 0 ? G.op[g.por] : null, q = g.por >= 0 ? S.op[g.por] : null, ps = g.m.map(i => S.p[i]), B = ps.map(p => p.b);
    const set = st => { g.st = st; g.t = 0; };
    if (S.dev.known && S.dev.site !== g.s && g.st !== 'defuse') { g.s = S.dev.site; set('go'); if (g.hum < 0) pickPortal(S, g, -1); return; }
    // together with a person: walk behind, wait at the door, go in with them
    if (g.hum >= 0) { const h = S.p[g.hum]; if (!h || !h.al || T.cmd === 2 || (g.hs || 0) > 12) { /* a person who only stands: friends go on without them */ g.hum = -1; set('go'); pickPortal(S, g, -1); return; } const known = S.dev.known && hyp(S.dev.x - h.x, S.dev.y - h.y) < 7; const mv = h.spd > .8; g.hs = mv ? 0 : (g.hs || 0) + dt; let near = -1, nd = 1.9; for (const w of G.op) if (blocked(S, w.i) && w.k !== 'win') { const d = bd(w.bx, h.x, h.y); if (d < nd) { nd = d; near = w.i; } } ps.forEach((p, k) => { if (near >= 0 && g.hs > .35) { const w = G.op[near], s = sideOf(G, near, h.x, h.y) > 0 ? 1 : 0, L = w.stk[s].filter(z => hyp(z[0] - h.x, z[1] - h.y) > .8); const z = L[k] || L[0]; if (z) { p.b.ord = { k: 'stack', x: z[0], y: z[1], a: atan2(w.y - z[1], w.x - z[0]) }; return; } } const tr = h.trail, n = tr[max(0, tr.length - 3 - k * 2)] || [h.x, h.y]; if (g.hs > 1.2 && hyp(p.x - h.x, p.y - h.y) < 4.5) { p.b.ord = { k: 'guard', x: p.x, y: p.y, a: h.a + (k ? 1 : -1) * 1.9 }; return; } p.b.ord = { k: 'follow', x: n[0], y: n[1] }; }); if (known && S.pt < 40 && g.hs > 2 && S.dev.by < 0) { set('defuse'); g.hum = -1; } return; }
    if (g.st === 'go') {
      if (g.por < 0) { pickPortal(S, g, -1); return; } const L = o.stk[os]; let ok = 0; ps.forEach((p, k) => { const z = L[k % L.length]; p.b.ord = { k: 'stack', x: z[0], y: z[1], a: atan2(o.y - z[1], o.x - z[0]), run: 1 }; if (hyp(p.x - z[0], p.y - z[1]) < .9) ok++; }); if (ok && !g.a0) g.a0 = S.t; if (ok === ps.length || (g.a0 && S.t - g.a0 > 7)) { g.a0 = 0; set('stack'); } if (g.t > 50) { set('go'); g.a0 = 0; pickPortal(S, g, g.por); } return;
    }
    if (g.st === 'stack') { const L = o.stk[os]; ps.forEach((p, k) => { const z = L[k % L.length]; p.b.ord = { k: 'stack', x: z[0], y: z[1], a: k ? atan2(o.y - z[1], o.x - z[0]) + (k > 1 ? PI : 0) : atan2(o.y - z[1], o.x - z[0]) }; }); const w = T.gr.find(x => x !== g && x.m.length && x.hum < 0 && x.s === g.s && x.st === 'go'); if (g.t > .7 && (!w || g.t > 6.5 || S.pt < 55)) { T.gr.forEach(x => { if (x !== g && x.st === 'stack') x.go = 1; }); set('breach'); g.by = -1; } if (g.go) { g.go = 0; set('breach'); g.by = -1; } return; }
    if (g.st === 'breach') {
      const bl = blocked(S, g.por) && !(o.k === 'win' && !(q.bar > 0)); if (bl) { if (q.chg) { const c = S.p[q.chg.by], far = ps.every(p => bd(o.bx, p.x, p.y) > .85 || sideOf(G, g.por, p.x, p.y) === 0); const z = o.stk[os]; ps.forEach((p, k) => { const L = z.filter(w => bd(o.bx, w[0], w[1]) > .9), w = L[k % max(1, L.length)] || z[k % z.length]; p.b.ord = { k: 'stack', x: w[0], y: w[1], a: atan2(o.y - w[1], o.x - w[0]) }; }); q.chg.w = (q.chg.w || 0) + dt; if (!(q.chg.go > 0) && (far || q.chg.w > 2.2)) { q.chg.go = .28; ev(S, { k: 'beep', o: g.por, i: q.chg.by }); } if (!c) q.chg.go = .1; g.t = 0; return; }
        if (g.by < 0 || !S.p[g.by].al) { const can = ps.filter(p => p.chg > 0), kick = q.k === 'door' && !(q.bar > 0) && S.R() < .6; const p = (!kick && can.length ? can : ps)[0]; g.by = p.i; g.how = kick || !can.length ? 'kick' : 'charge'; if (o.k === 'brk' && !can.length) { set('go'); pickPortal(S, g, g.por); return; } } const p = S.p[g.by]; p.b.ord = { k: 'door', o: g.por, how: g.how }; if (g.t > 14) { set('go'); pickPortal(S, g, g.por); } return; }
      // open: a flash first, then everybody in
      if (!g.fz) { g.fz = 1; const p = ps.find(p => p.nade.flash > 0 && !p.act && !p.see), T2 = o.ent[1 - os][2 + floor(S.R() * 3)]; if (p && T2 && S.R() < .75) { p.b.ord = { k: 'nade', n: 'flash', x: T2[0], y: T2[1], o: g.por }; g.wt = 1.7; g.t = 0; return; } } if (g.wt > 0) { if (S.nd.some(n => n.k === 'flash' && g.m.includes(n.by))) g.wt = max(g.wt, .1); return; } g.fz = 0; set('enter'); return;
    }
    if (g.st === 'enter') { ps.forEach((p, k) => { const E = o.ent[1 - os], e = E[k % E.length] || [o.x, o.y]; if (g.t > k * .32) { p.b.ord = { k: 'enter', x: e[0], y: e[1] }; } }); if (g.t > 2.6 + ps.length * .3) { set('clear'); } return; }
    if (g.st === 'clear') {
      const R0 = M.rooms[r].r; if (S.dev.known && S.dev.site === g.s) { if (!ps.some(p => p.see) && g.t > 1.2) { set('defuse'); return; } } else { let old = 0, n = 0; for (let y = R0[1]; y < R0[1] + R0[3]; y++) for (let x = R0[0]; x < R0[0] + R0[2]; x++) { n++; if (S.t - T.seen[y * M.w + x] > 25) old++; } if (old / n < .34 || g.t > 14) { T.done[g.s] = 1; g.s = 1 - g.s; set('go'); pickPortal(S, g, -1); return; } }
      ps.forEach(p => { const b = p.b; if (!b.ord || b.ord.k !== 'clear' || hyp(b.ord.x - p.x, b.ord.y - p.y) < .8 || S.t - b.ord.t > 4) { let bx = null, bv = -1; for (let i = 0; i < 14; i++) { const x = R0[0] + .6 + S.R() * (R0[2] - 1.2), y = R0[1] + .6 + S.R() * (R0[3] - 1.2), c = cellOf(G, x, y); if (!G.free[c]) continue; const v = min(30, S.t - T.seen[floor(y) * M.w + floor(x)]) - hyp(x - p.x, y - p.y) * 1.1 + S.R() * 3; if (v > bv) { bv = v; bx = [x, y]; } } if (bx) b.ord = { k: 'clear', x: bx[0], y: bx[1], t: S.t }; } }); return;
    }
    if (g.st === 'defuse') {
      const D = S.dev; let w = ps.find(p => D.by === p.i); if (!w) { w = ps.filter(p => !p.see).sort((a, b) => hyp(a.x - D.x, a.y - D.y) - hyp(b.x - D.x, b.y - D.y))[0] || ps[0]; if (D.by >= 0) w = null; } ps.forEach(p => { if (p === w) { p.b.ord = { k: 'defuse' }; return; } if (!p.b.ord || p.b.ord.k !== 'hold' || S.t - p.b.ord.t > 9) { const L = G.an[r]; let a = null, bv = -1e9; for (const c of L) { const v = c.s - hyp(c.x - p.x, c.y - p.y) * .16 + S.R(); if (v > bv && !ps.some(z => z !== p && z.b.ord && z.b.ord.k === 'hold' && hyp(z.b.ord.x - c.x, z.b.ord.y - c.y) < 2)) { bv = v; a = c; } } if (a) p.b.ord = { k: 'hold', x: a.x, y: a.y, an: a, t: S.t }; } }); if (!g.sm && w && D.by === w.i && S.R() < .3) { const p = ps.find(p => p.nade.smoke > 0 && p !== w && !p.see); g.sm = 1; if (p) { const L = G.links[r].filter(i => !blocked(S, i) || S.op[i].k === 'win').map(i => G.op[i]).filter(o => ray(S, p.x, p.y, o.x, o.y, 1.3).t > .9); const o = L[floor(S.R() * L.length)]; if (o) p.in.nade = { k: 'smoke', x: o.x, y: o.y }; } }
    }
  }
  function think(S) {
    if (S.ph === 'act' && !S.T[0].on) { S.T[0].on = 1; planAttack(S); } if (S.ph === 'act') { const g = S.T[0].gr.find(g => g.pl); if (g) planStep(S, g); } if (S.ph === 'act' && S.tk % 5 === 0) for (const g of S.T[0].gr) groupStep(S, g, DT * 5);
    if (S.ph === 'act') seenMap(S); for (const p of S.p) if (p.al && !p.hum) brain(S, p); else if (p.hum && p.al && p.auto) brain(S, p);
  }
  function seenMap(S) { const T = S.T[0], M = S.G.M; for (const p of S.p) if ((S.tk + p.i * 2) % 9 === 0 && p.al && !p.sd && p.fl < .4) { const c = cos(p.a), s = sin(p.a), R = 11; for (let y = max(0, floor(p.y - R)); y <= min(M.h - 1, floor(p.y + R)); y++) for (let x = max(0, floor(p.x - R)); x <= min(M.w - 1, floor(p.x + R)); x++) { const dx = x + .5 - p.x, dy = y + .5 - p.y, d = hyp(dx, dy); if (d > R || (d > 3 && dx * c + dy * s < d * .574)) continue; if (S.t - T.seen[y * M.w + x] < .5) continue; if (ray(S, p.x, p.y, x + .5, y + .5, 1.3).t > .96) T.seen[y * M.w + x] = S.t; } } }
  // walk along the way to a goal; opens what is closed. returns the wish [mx, my]
  function follow(S, p, x, y, slow) {
    const b = p.b, G = S.G; b.rp -= DT; if (!b.goal || hyp(b.goal[0] - x, b.goal[1] - y) > .45 || (b.rp <= 0 && !b.path)) { b.goal = [x, y]; b.path = path(S, p, p.x, p.y, x, y); b.n = 0; b.rp = 1.5 + S.R(); }
    const P = b.path; if (!P) return [0, 0]; let n = P[b.n]; while (n && hyp(n.x - p.x, n.y - p.y) < (b.n === P.length - 1 ? .16 : .34)) { b.n++; n = P[b.n]; } if (!n) { b.path = b.n >= P.length && hyp(x - p.x, y - p.y) > .6 && b.rp < 0 ? null : P; return [0, 0]; }
    // stuck?
    b.stuck += DT; if (b.stuck > .8) { if (hyp(p.x - b.lx, p.y - b.ly) < .22 && !p.act) { b.jam = (b.jam || 0) + 1; b.path = null; b.goal = null; b.side = .35; b.sa = S.R() * TAU; if (b.jam > 6) { b.jam = 0; b.ord = b.ord && b.ord.k === 'clear' ? null : b.ord; } } else b.jam = 0; b.lx = p.x; b.ly = p.y; b.stuck = 0; } if (b.side > 0) { b.side -= DT; return [cos(b.sa) * .7, sin(b.sa) * .7]; }
    // the next opening on the way
    for (let k = b.n; k < min(P.length, b.n + 3); k++) { const o = P[k].o; if (o == null || o < 0) continue; const w = G.op[o], q = S.op[o]; if (!blocked(S, o)) continue; const d = bd(w.bx, p.x, p.y); if (d > (w.k === 'win' ? .62 : .8)) break; const wa = atan2(clamp(p.y, w.bx.y0, w.bx.y1) - p.y || w.y - p.y, clamp(p.x, w.bx.x0, w.bx.x1) - p.x || w.x - p.x); b.look = wa; b.lt = S.t + .3; if (p.act) return [0, 0]; if (S.op[o].chg) return [0, 0]; if (S.ph === 'prep' && !p.sd) return [0, 0];
      if (q.bar > 0) { startAct(S, p, { k: p.sd ? 'unbar' : 'kickbar', o }); return [0, 0]; } if (w.k === 'door') { startAct(S, p, { k: 'open', o, kick: b.loud && !p.sd && S.R() < .5 ? 1 : 0 }); return [0, 0]; } if (w.k === 'win') { startAct(S, p, { k: 'vault', o }); return [0, 0]; } if (w.k === 'gate') { startAct(S, p, { k: 'gate', o }); return [0, 0]; } break; }
    const dx = n.x - p.x, dy = n.y - p.y, d = hyp(dx, dy), s = slow || 1; return [dx / d * s, dy / d * s];
  }
  // the point where the way to something leaves my eyes: that is where it will come from
  function edgeLook(S, p, x, y) { const P = path(S, { sd: 1 - p.sd, b: null }, p.x, p.y, x, y); let l = null; for (const n of P) { if (hyp(n.x - p.x, n.y - p.y) > 1 && ray(S, p.x, p.y, n.x, n.y, 1.3).t < .98) { if (!l) l = n; break; } l = n; } return l ? atan2(l.y - p.y, l.x - p.x) : p.a; }
  function oldLook(S, p, dir) { const T = S.T[0], M = S.G.M; let ba = dir, bv = -1e9; for (let k = -5; k <= 5; k++) { const a = dir + k * .30, h = ray(S, p.x, p.y, p.x + cos(a) * 11, p.y + sin(a) * 11, 1.3), L = h.t * 11; let v = -abs(k) * .55 + min(L, 7) * .16; for (let d = 1.5; d < L - .3; d += 1.4) v += min(12, S.t - T.seen[clamp(floor(p.y + sin(a) * d), 0, M.h - 1) * M.w + clamp(floor(p.x + cos(a) * d), 0, M.w - 1)]) * .045; if (v > bv) { bv = v; ba = a; } } return ba; }
  function hideSpot(S, p, q) { let b = null, bv = 1e9; for (let i = 0; i < 18; i++) { const a = S.R() * TAU, r = .8 + S.R() * 3.2, x = p.x + cos(a) * r, y = p.y + sin(a) * r; if (x < .5 || y < .5 || x > S.G.M.w - .5 || y > S.G.M.h - .5 || !S.G.free[cellOf(S.G, x, y)] || !lineFree(S.G, p.x, p.y, x, y)) continue; if (ray(S, p.x, p.y, x, y, .3).t < .99) continue; if (clear(S, q.x, q.y, 1.55, x, y, 1.6)) continue; const v = r + S.R() * .6; if (v < bv) { bv = v; b = [x, y]; } } return b; }
  function brain(S, p) {
    const b = p.b, I = p.in, G = S.G, R = S.R, k = b.k, T = S.T[p.sd]; I.fire = 0; I.act = 0; I.c = 0; I.qt = 0; I.aim = 0; I.mx = I.my = 0; if (S.ph === 'end') return; if (p.act && p.act.k === 'vault') return;
    if (S.ph === 'prep') { if (!p.sd) return; prepDef(S, p); I.a = b.look; return; }
    // choose whom to fight
    let q = null; if (p.see) { let bv = 1e9; for (const e of S.p) if (p.see >> e.i & 1 && e.al) { const v = hyp(e.x - p.x, e.y - p.y) + abs(wrap(atan2(e.y - p.y, e.x - p.x) - p.a)) * 3 - (e.i === b.tg ? 2.5 : 0); if (v < bv) { bv = v; q = e; } } }
    if (q) { if (b.tg !== q.i || S.t - b.seenT > 1.4) { const an = abs(wrap(atan2(q.y - p.y, q.x - p.x) - p.a)), kn = S.T[p.sd].warn && S.t - S.T[p.sd].warn < 3; b.rt = k.rt * (.75 + R() * .55) * (kn ? .8 : 1) + (an > 1 ? .12 : 0) + (p.fl > 0 ? .5 : 0); b.ex = (R() - .5) * 2 * k.er * 4; b.md = ''; b.bn = 0; b.bp = 0; } b.tg = q.i; b.seenT = S.t; S.T[p.sd].warn = S.t; b.mem = { x: q.x, y: q.y, t: S.t, i: q.i }; fight(S, p, q); I.a = b.look; return; }
    if (b.tg >= 0 && S.t - b.seenT > 1.6) b.tg = -1; b.rt = max(b.rt, .12);
    if (p.fl > .7) { const s = b.hurt && S.t - b.hurt.t < 1 ? b.hurt : null; I.c = 1; I.mx = cos(p.a + PI) * .5; I.my = sin(p.a + PI) * .5; if (s && R() < .2) I.fire = 1; I.a = p.a + sin(S.t * 3 + p.i) * .3; return; }
    if (p.mag[p.w] < gunOf(p).mag * .45 && p.rl <= 0 && !p.act) I.rl = 1; if (p.w && p.res[0] + p.mag[0] > 0 && S.t - (b.seenT || 0) > 2) I.wp = 0;
    p.sd ? defend(S, p) : attack(S, p);
    // look where it matters: a shot in the back, the last enemy, a noise
    if (b.hurt && S.t - b.hurt.t < 1.3) { b.look = atan2(b.hurt.y - p.y, b.hurt.x - p.x); I.aim = 1; } else if (b.mem && S.t - b.mem.t < 1.5) { b.look = atan2(b.mem.y - p.y, b.mem.x - p.x); I.aim = 1; if (S.t - b.mem.t < .5 && R() < .25 && p.mag[p.w] > 8) I.fire = 1; } else if (b.hr && S.t - b.hr.t < 2.2 && !(p.act && p.act.hold) && (!b.ord || b.ord.k !== 'follow')) { if (b.hr.lk == null) b.hr.lk = R() < .6 ? edgeLook(S, p, b.hr.x, b.hr.y) : atan2(b.hr.y - p.y, b.hr.x - p.x); b.look = b.hr.lk; }
    if (p.act && p.act.o != null) { const w = G.op[p.act.o]; b.look = atan2(clamp(p.y, w.bx.y0, w.bx.y1) - p.y || w.y - p.y, clamp(p.x, w.bx.x0, w.bx.x1) - p.x || w.x - p.x); } if (p.act && p.act.k === 'defuse') b.look = atan2(S.dev.y - p.y, S.dev.x - p.x); I.a = b.look;
  }
  function fight(S, p, q) {
    const b = p.b, I = p.in, k = b.k, R = S.R, g = gunOf(p), dx = q.x - p.x, dy = q.y - p.y, d = hyp(dx, dy), t = atan2(dy, dx); b.rt -= DT; I.aim = 1; if (p.act && p.act.hold && (d < 9 || q.b && q.b.tg === p.i)) stopAct(S, p);
    // the aim wanders, slowly gets better while the target is in sight
    const s = k.er * (1 + p.spd * .21 + q.spd * .13 + (p.fl > 0 ? 3 : 0) + (q.hum && S.t - (b.first || 0) > 4 ? .5 : 0)) * clamp(7 / (d + 2.5), .45, 1.25); b.ex += -b.ex * DT * 3.4 + (R() - .5) * s * 1.75; b.look = t + b.ex; b.lt = S.t + .4;
    const off = abs(wrap(p.a - t)), ok = off < .06 + .34 / max(1, d) + k.er * .5; if (b.rt <= 0 && ok && p.rl <= 0) { if (b.bp > 0) b.bp -= DT; else { I.fire = 1; b.bn += DT; const mxb = g.pel ? .1 : d < 5 ? .75 : d < 11 ? .42 : .26; if (b.bn > mxb * (.7 + R() * .7)) { b.bn = 0; b.bp = g.pel ? .05 : k.bu * (.6 + R() * .8) * (d < 5 ? .5 : 1); } } if (!b.first || S.t - b.first > 6) b.first = S.t; }
    if (p.mag[p.w] === 0 && !p.w && d < 8 && p.mag[1] > 0 && !g.shell) I.wp = 1; else if (p.mag[p.w] === 0 && p.rl <= 0) I.rl = 1;
    // feet
    b.mt -= DT; if (b.mt <= 0 || !b.md) { b.mt = .5 + R() * .7; const u = R(), weak = p.hp < 42 || p.rl > 0 || p.mag[p.w] < 4; if (weak && u < .8) { b.cv = hideSpot(S, p, q); b.md = b.cv ? 'cover' : 'strafe'; b.mt = 1.3; } else if (g.pel && d > 6) b.md = 'push'; else if (lowNear(S, p.x, p.y, q.x, q.y) && u < .7) b.md = 'low'; else if (!p.sd && u < .3 && d > 5) b.md = 'push'; else if (u < (p.sd ? .42 : .30)) b.md = 'hold'; else { b.md = 'strafe'; b.sx = R() < .5 ? -1 : 1; } b.cr = R() < .22; }
    const ox = -dy / d, oy = dx / d; if (b.md === 'strafe') { I.mx = ox * b.sx * .85; I.my = oy * b.sx * .85; const w = ray(S, p.x, p.y, p.x + I.mx * .8, p.y + I.my * .8, .3); if (w.t < 1) b.sx *= -1; if (d < 2.4) { I.mx -= dx / d * .5; I.my -= dy / d * .5; } } else if (b.md === 'push') { const m = follow(S, p, q.x, q.y); I.mx = m[0] * .9; I.my = m[1] * .9; if (d < 3.4) b.md = 'strafe', b.sx = R() < .5 ? -1 : 1; } else if (b.md === 'cover' && b.cv) { const x = b.cv[0] - p.x, y = b.cv[1] - p.y, l = hyp(x, y); if (l > .2) { I.mx = x / l; I.my = y / l; I.aim = 0; } } else if (b.md === 'low') I.c = I.fire || R() < .5 ? 1 : 1; else if (b.cr && d > 5) I.c = 1; b.path = null; b.goal = null;
  }
  function prepDef(S, p) {
    const b = p.b, I = p.in; for (const d of S.dr) if (d.on && hyp(d.x - p.x, d.y - p.y) < 6.5 && clear(S, p.x, p.y, 1.6, d.x, d.y, .5)) { b.dz = (b.dz || 0) + DT; if (b.dz > k_dr[p.lv]) { b.look = atan2(d.y - p.y, d.x - p.x); if (abs(wrap(p.a - b.look)) < .1) { killDrone(S, d, p.i); ev(S, { k: 'shot', i: p.i, g: p.g[p.w], x: p.x + cos(p.a) * .6, y: p.y + sin(p.a) * .6, z: 1.3, a: p.a, h: [[d.x, d.y, .1, -1, 'metal', -1, -1]] }); b.dz = 0; } return; } }
    if (p.act) { const w = S.G.op[p.act.o]; if (w) b.look = atan2(clamp(p.y, w.bx.y0, w.bx.y1) - p.y || w.y - p.y, clamp(p.x, w.bx.x0, w.bx.x1) - p.x || w.x - p.x); return; }
    const j = b.task[0]; if (j != null) { const w = S.G.op[j], r = S.G.M.sites[S.dev.site].room, ins = w.rm[0] === r ? 0 : w.rm[1] === r ? 1 : w.rm[0] < 0 ? 1 : 0, s = ins ? 1 : -1, x = w.x + w.nx * s * .72, y = w.y + w.ny * s * .72; if (S.op[j].bar > 0 || (p.bars <= 0 && p.gad <= 0)) { b.task.shift(); return; } if (hyp(p.x - x, p.y - y) < .34 || (bd(w.bx, p.x, p.y) < .7 && sideOf(S.G, j, p.x, p.y) === s)) { b.look = atan2(w.y - p.y, w.x - p.x); if (inWay(S, j)) return; startAct(S, p, { k: p.gad > 0 && HERO[p.hero].gd === 'heavy' ? 'heavy' : 'bar', o: j }); return; } const m = follow(S, p, x, y); I.mx = m[0]; I.my = m[1]; if (hyp(...m) > .1 && b.lt < S.t) b.look = atan2(m[1], m[0]); return; }
    holdAt(S, p, b.an);
  }
  const k_dr = [2.2, 1.1, .5];
  function holdAt(S, p, a) {
    const b = p.b, I = p.in; if (!a) return; const d = hyp(a.x - p.x, a.y - p.y); if (d > .3) { const m = follow(S, p, a.x, a.y); I.mx = m[0] * (S.ph === 'act' && d < 6 ? .55 : 1); I.my = m[1] * (S.ph === 'act' && d < 6 ? .55 : 1); if (S.ph === 'act' && d < 6) I.qt = 1; if (hyp(...m) > .1 && b.lt < S.t) b.look = atan2(m[1], m[0]); return; }
    if (a.cr) I.c = 1; if (b.lt < S.t) { b.lt = S.t + 1.2 + S.R() * 2; const L = a.see.filter(i => S.op[i].k !== 'brk' || S.op[i].br); let o = S.G.op[a.o]; if (L.length > 1 && S.R() < .35) o = S.G.op[L[floor(S.R() * L.length)]]; b.look = atan2(o.y - p.y, o.x - p.x) + (S.R() - .5) * .12; }
  }
  function defend(S, p) {
    const b = p.b, I = p.in, R = S.R, D = S.dev, T = S.T[1]; if (p.act && p.act.hold) return;
    // the device is being taken: go there
    if (D.by >= 0 || (b.rush && S.t < b.rush)) { if (D.by >= 0) b.rush = S.t + 3; const e = S.p[D.by], far = hyp(D.x - p.x, D.y - p.y); if (b.wait == null) b.wait = R() * 1.0; b.wait -= DT; if (b.wait > 0) return; if (p.nade.frag > 0 && far < 11 && far > 3.5 && ray(S, p.x, p.y, D.x, D.y, 1.3).t > .95 && R() < .03) { I.nade = { k: 'frag', x: D.x, y: D.y }; return; } const m = follow(S, p, D.x + (R() - .5) * .1, D.y); I.mx = m[0]; I.my = m[1]; if (far < 7) { I.aim = 1; b.look = e ? atan2(e.y - p.y, e.x - p.x) : b.look; } else if (hyp(...m) > .1) b.look = atan2(m[1], m[0]); return; } b.wait = null;
    // a friend sees somebody close: turn there, or go round (roamers)
    let c = null, cd = 1e9; for (const e of S.p) if (e.al && !e.sd) { const l = S.ls[1][e.i]; if (!l || S.t - l.t > 5) continue; const d = hyp(l.x - p.x, l.y - p.y); if (d < cd) { cd = d; c = l; } } if (c && cd < 15) { if (b.plt < S.t) { b.plt = S.t + .9 + R() * .4; b.pl = edgeLook(S, p, c.x, c.y); } b.look = b.pl; b.lt = S.t + .5; I.aim = 1; if (b.roam && cd > 4 && b.go !== 0) { const m = follow(S, p, c.x, c.y, 1); I.mx = m[0] * .8; I.my = m[1] * .8; return; } if (b.an && b.an.cr && hyp(b.an.x - p.x, b.an.y - p.y) < .4) I.c = 1; }
    // roamers go and look at a noise
    if (b.roam && b.hr && S.t - b.hr.t < 4 && b.hr.w > .9 && hyp(b.hr.x - p.x, b.hr.y - p.y) < 13 && hyp(b.hr.x - p.x, b.hr.y - p.y) > 3 && (b.hr.go = b.hr.go == null ? R() < .5 : b.hr.go)) { const m = follow(S, p, b.hr.x, b.hr.y); I.qt = 1; I.mx = m[0] * .6; I.my = m[1] * .6; if (hyp(...m) > .1 && b.lt < S.t) b.look = atan2(m[1], m[0]); return; }
    b.nt -= DT; if (b.nt < 0 && b.hr && S.t - b.hr.t < 1.2 && b.hr.k !== 'beep') { b.nt = 5 + R() * 8; const d = hyp(b.hr.x - p.x, b.hr.y - p.y); if (p.nade.frag > 0 && d > 4 && d < 11 && ray(S, p.x, p.y, b.hr.x, b.hr.y, 1.3).t > .82 && R() < .5) I.nade = { k: 'frag', x: b.hr.x, y: b.hr.y }; else if (p.nade.smoke > 0 && R() < .16) I.nade = { k: 'smoke', x: b.hr.x, y: b.hr.y }; }
    b.rt0 -= DT; if (b.rt0 < 0) { b.rt0 = 13 + R() * 14; const r = S.G.M.sites[D.site].room; if (R() < (b.roam ? .8 : .4)) { const near = S.G.links[r].map(i => oth(S, i, r)).filter(q => q >= 0); b.an = T.pick(b.roam ? near[floor(R() * near.length)] : r); } }
    holdAt(S, p, b.an);
  }
  function attack(S, p) {
    const b = p.b, I = p.in, R = S.R, o = b.ord; if (!o) return; if (p.act && p.act.hold) { return; }
    const walk = (x, y, how) => { const far = hyp(x - p.x, y - p.y), m = follow(S, p, x, y), l = hyp(...m); I.mx = m[0]; I.my = m[1]; const inside = roomOf(S.G.M, p.x, p.y) >= 0; let danger = inside || near3(S, p); if (how === 'run' && !danger) { if (l > .1 && b.lt < S.t) b.look = atan2(m[1], m[0]); } else { if (how !== 'follow' || far < 3) { I.aim = 1; } if (how === 'run' && far > 2) { I.mx *= .9; I.my *= .9; } if (b.plt < S.t) { b.plt = S.t + .28 + R() * .15; b.pl = oldLook(S, p, l > .1 ? atan2(m[1], m[0]) : p.a); } if (b.lt < S.t) b.look = b.pl; } return far; };
    switch (o.k) {
      case 'stack': { const d = hyp(o.x - p.x, o.y - p.y); if (d > .22) walk(o.x, o.y, 'run'); if (d < .6 && b.lt < S.t) { b.look = o.a; I.c = 0; } return; }
      case 'guard': if (b.lt < S.t) { b.lt = S.t + 1.5 + R(); b.look = oldLook(S, p, o.a); } I.c = 1; return;
      case 'follow': walk(o.x, o.y, 'follow'); return;
      case 'door': { const w = S.G.op[o.o], r = S.G.M.sites[S.T[0].gr.find(g => g.m.includes(p.i)).s].room, s = sideFor(S, o.o, r) ? -1 : 1, x = w.x + w.nx * s * .70, y = w.y + w.ny * s * .70; b.brk = o.o; if (hyp(x - p.x, y - p.y) > .3 && !(bd(w.bx, p.x, p.y) < .62 && sideOf(S.G, o.o, p.x, p.y) === s)) { walk(x, y, 'run'); return; } b.look = atan2(w.y - p.y, w.x - p.x); b.lt = S.t + .3; const q = S.op[o.o]; if (!blocked(S, o.o) || p.act) return; if (o.how === 'charge' && p.chg > 0) startAct(S, p, { k: 'charge', o: o.o }); else if (q.bar > 0) startAct(S, p, { k: 'kickbar', o: o.o }); else if (q.k === 'door') startAct(S, p, { k: 'open', o: o.o, kick: 1 }); else if (q.k === 'gate') startAct(S, p, { k: 'gate', o: o.o }); return; }
      case 'nade': { const a = atan2(o.y - p.y, o.x - p.x), w = S.G.op[o.o]; if (o.done) return; const ok = ray(S, p.x, p.y, w.x, w.y, 1.3).t > .97; if (!ok) { const m = follow(S, p, w.x + w.nx * sideOf(S.G, o.o, p.x, p.y) * .9, w.y + w.ny * sideOf(S.G, o.o, p.x, p.y) * .9); I.mx = m[0]; I.my = m[1]; } b.look = ok ? atan2(w.y - p.y, w.x - p.x) : a; b.lt = S.t + .3; if (ok) { let x = o.x, y = o.y; if (ray(S, p.x, p.y, x, y, 1.9).t < 1) { x = w.x + cos(b.look) * 2.4; y = w.y + sin(b.look) * 2.4; } I.nade = { k: o.n, x, y }; o.done = 1; } return; }
      case 'enter': { if (hyp(o.x - p.x, o.y - p.y) > .4) walk(o.x, o.y, 'in'); else if (b.plt < S.t) { b.plt = S.t + .4; b.look = oldLook(S, p, p.a); } I.aim = 1; return; }
      case 'clear': walk(o.x, o.y, 'in'); I.aim = 1; return;
      case 'hold': holdAt(S, p, o.an); return;
      case 'defuse': { const D = S.dev, d = hyp(D.x - p.x, D.y - p.y); if (d > 1.05) walk(D.x, D.y, 'in'); else if (D.by < 0) startAct(S, p, { k: 'defuse' }); return; }
    }
  }
  function near3(S, p) { for (const o of S.G.op) if (o.rm.includes(-1) && hyp(o.x - p.x, o.y - p.y) < 5) return true; return false; }

  // ================= ONLINE =================
  // one command of a person = 1/30 s: [mx, my (-100..100), a (thousandths), bits (1 shoot, 2 aim, 4 low, 8 use, 16 quiet, 32 I still steer the car), extra {g, r, w, k, n}]
  function runCmd(S, p, c) {
    if (!p.al || S.ph === 'over') return; const I = p.in, b = c[3]; I.mx = c[0] / 100; I.my = c[1] / 100; I.a = c[2] / 1000; I.fire = b & 1; I.aim = b >> 1 & 1; I.c = b >> 2 & 1; I.act = b >> 3 & 1; I.qt = b >> 4 & 1;
    const x = c[4]; if (x) { if (x.g) I.gad = 1; if (x.r) I.rl = 1; if (x.w != null) I.wp = x.w; if (x.k) I.nk = x.k; if (x.n) I.nade = { k: x.n[0], x: x.n[1] / 100, y: x.n[2] / 100 }; }
    if (b & 32 && S.ph !== 'prep') I.mx = I.my = 0; if (S.ph === 'prep' && !p.sd) { const d = S.dr.find(d => d.i === p.i); if (d && d.on === 1) droneStep(S, d); I.gad = I.rl = 0; I.nade = null; }
    playerStep(S, p);
  }
  // what I carry and what my hands do, as numbers: the phone compares it with what it thought at the same command
  const ACK = ['', 'open', 'power', 'vault', 'kickbar', 'defuse', 'bar', 'heavy', 'charge', 'unbar'];
  const own = p => [p.w, p.act ? ACK.indexOf(p.act.k) : 0, p.mag[0], p.mag[1], p.res[0], p.res[1], p.nade.flash, p.nade.smoke, p.nade.frag, p.chg, p.bars, p.gad, Math.round(p.rl * 30)];
  // a person takes the body of a bot (on = 1) or leaves it to a bot
  function take(S, i, on, h) {
    const p = S.p[i], T = S.T[p.sd]; p.net = on ? 1 : 0; p.hum = on ? 1 : 0; if (h) { p.nm = h.nm || ''; p.hh = h.h || null; p.gg = h.g || null; } const I = p.in; I.mx = I.my = I.fire = I.act = I.aim = I.gad = I.rl = 0; I.nade = I.wp = null; I.c = p.c; I.a = p.a; if (p.act && p.act.k !== 'vault') stopAct(S, p);
    if (on) { for (const g of T.gr) g.m = g.m.filter(k => k !== i); return; } p.b = newBrain(S, p); if (!p.al) return; if (!p.sd) { if (S.ph !== 'act') return; const g = T.gr.find(g => g.hum === i); if (g) { g.hum = -1; g.m.push(i); g.st = 'go'; g.t = 0; pickPortal(S, g, -1); return; } const l = T.gr.filter(g => g.m.length).sort((a, b) => a.m.length - b.m.length)[0]; if (l) l.m.push(i); else if (T.on) T.gr.push(group(S, [i], S.dev.known ? S.dev.site : T.site || 0, -1)); } else { p.b.roam = 0; p.b.an = T.pick(S.G.M.sites[S.dev.site].room); p.b.rt0 = 20; }
  }
  // the person who may choose the start (police) or the room (gang) in the first seconds
  const boss = (S, sd) => S.p.find(q => q.hum && q.sd === sd);
  function geo(id) { return GEO[id] || (GEO[id] = build(id)); }
  return { DT, TIME, PACE, VIEW, HT, GUN, HERO, TEAM, MAPS, PK, RAD, NC, NADE, SKILL, create, step, geo, useOf, gadOf, clear, ray, boxH, roomOf, darkAt, muzH, path, blocked, nearOp, sees, clamp, wrap, bd, cellOf, setSite, setHum, choose, maxSpeed, gunSet, startAct, walk, runCmd, own, ACK, take, boss, cloud, smokeStep, rng, pred: S => { S.pred = 1; return S; } };
});
