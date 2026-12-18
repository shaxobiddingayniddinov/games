// Maze Clash rules engine — shared by the game (browser) and the online server (Node).
// CLASSIC: board 9x9, players sit on sides: 0 bottom, 1 left, 2 top, 3 right (clockwise turn order).
//   2 players use sides bottom/top (10 walls each); 4 players use all sides (5 walls each).
// RACE: board 11x11, everybody starts on the bottom row and runs to the top row; 7 walls each (2 or 4 players).
// Wall (o,r,c): 'h' lies between rows r and r+1 covering columns c..c+1; 'v' between columns c and c+1 covering rows r..r+1.
// State: N = board size, M = N-1 = wall grid size, H/V = M*M wall flags.
(function (root) {
  'use strict';
  var START = [[8, 4], [4, 0], [0, 4], [4, 8]];
  var RACE_N = 11, RACE_WALLS = 7, RACE_COLS = { 2: [3, 7], 4: [1, 3, 7, 9] };
  var DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  var Q = new Int16Array(RACE_N * RACE_N), D = new Int16Array(RACE_N * RACE_N), PV = new Int16Array(RACE_N * RACE_N);

  function sideOf(n, p) { return n === 2 ? p * 2 : p; }
  function wallsFor(n, race) { return race ? RACE_WALLS : n === 4 ? 5 : 10; }
  function newState(n, first, mode) {
    n = n === 4 ? 4 : 2;
    var race = mode === 'race' || mode === 1 || mode === true, N = race ? RACE_N : 9, M = N - 1;
    var pos = [], walls = [];
    for (var p = 0; p < n; p++) { pos.push(race ? [N - 1, RACE_COLS[n][p]] : START[sideOf(n, p)].slice()); walls.push(wallsFor(n, race)); }
    return { n: n, N: N, M: M, race: race, pos: pos, walls: walls, H: new Uint8Array(M * M), V: new Uint8Array(M * M), turn: ((first | 0) % n + n) % n, win: -1 };
  }
  function clone(S) {
    var pos = [];
    for (var i = 0; i < S.n; i++) pos.push(S.pos[i].slice());
    return { n: S.n, N: S.N, M: S.M, race: S.race, pos: pos, walls: S.walls.slice(), H: S.H.slice(), V: S.V.slice(), turn: S.turn, win: S.win };
  }
  // isGoal(S, p, r, c); the old form isGoal(n, p, r, c) means the classic 9x9 board
  function isGoal(S, p, r, c) {
    if (typeof S !== 'object') { var s0 = sideOf(S, p); return s0 === 0 ? r === 0 : s0 === 1 ? c === 8 : s0 === 2 ? r === 8 : c === 0; }
    if (S.race) return r === 0;
    var L = S.N - 1, s = sideOf(S.n, p); return s === 0 ? r === 0 : s === 1 ? c === L : s === 2 ? r === L : c === 0;
  }
  function blocked(S, r, c, dr, dc) {
    var H = S.H, V = S.V, M = S.M;
    if (dr === 1) return !!((c < M && H[r * M + c]) || (c > 0 && H[r * M + c - 1]));
    if (dr === -1) { var r2 = r - 1; return !!((c < M && H[r2 * M + c]) || (c > 0 && H[r2 * M + c - 1])); }
    if (dc === 1) return !!((r < M && V[r * M + c]) || (r > 0 && V[(r - 1) * M + c]));
    var c2 = c - 1; return !!((r < M && V[r * M + c2]) || (r > 0 && V[(r - 1) * M + c2]));
  }
  function canStep(S, r, c, dr, dc) {
    var nr = r + dr, nc = c + dc, L = S.N - 1;
    if (nr < 0 || nr > L || nc < 0 || nc > L) return false;
    return !blocked(S, r, c, dr, dc);
  }
  // shortest path to the goal side, ignoring pawns (official rule for wall legality)
  function bfs(S, p, wantPath) {
    var N = S.N; D.fill(-1);
    var s = S.pos[p][0] * N + S.pos[p][1]; D[s] = 0; PV[s] = -1;
    var h = 0, t = 0; Q[t++] = s;
    while (h < t) {
      var k = Q[h++], r = (k / N) | 0, c = k % N;
      if (isGoal(S, p, r, c)) {
        var res = { d: D[k] };
        if (wantPath) { var path = []; for (var x = k; x >= 0; x = PV[x]) path.push(x); res.path = path.reverse(); }
        return res;
      }
      for (var i = 0; i < 4; i++) {
        var dr = DIRS[i][0], dc = DIRS[i][1];
        if (!canStep(S, r, c, dr, dc)) continue;
        var nk = k + dr * N + dc;
        if (D[nk] < 0) { D[nk] = D[k] + 1; PV[nk] = k; Q[t++] = nk; }
      }
    }
    return null;
  }
  function occupied(S, r, c, except) {
    for (var q = 0; q < S.n; q++) if (q !== except && S.pos[q][0] === r && S.pos[q][1] === c) return true;
    return false;
  }
  // legal pawn destinations: [r, c, jumped]
  // Step to a free neighbour. If a pawn stands there: jump straight over it when the square behind is
  // free and not walled off; otherwise step diagonally to either side of it (if free and not walled).
  function pawnMoves(S, p) {
    var res = [], seen = {}, me = S.pos[p];
    function add(r, c, j) { var k = r * S.N + c; if (seen[k]) return; seen[k] = 1; res.push([r, c, j]); }
    for (var i = 0; i < 4; i++) {
      var d = DIRS[i];
      if (!canStep(S, me[0], me[1], d[0], d[1])) continue;
      var nr = me[0] + d[0], nc = me[1] + d[1];
      if (!occupied(S, nr, nc, p)) { add(nr, nc, 0); continue; }
      if (canStep(S, nr, nc, d[0], d[1]) && !occupied(S, nr + d[0], nc + d[1], p)) { add(nr + d[0], nc + d[1], 1); continue; }
      var pd = d[0] ? [[0, -1], [0, 1]] : [[-1, 0], [1, 0]];
      for (var j = 0; j < 2; j++) {
        if (canStep(S, nr, nc, pd[j][0], pd[j][1]) && !occupied(S, nr + pd[j][0], nc + pd[j][1], p)) add(nr + pd[j][0], nc + pd[j][1], 1);
      }
    }
    return res;
  }
  function setWall(S, o, r, c, v) { (o === 'h' ? S.H : S.V)[r * S.M + c] = v ? 1 : 0; }
  function wallFree(S, o, r, c) {
    var M = S.M;
    if (r < 0 || r > M - 1 || c < 0 || c > M - 1) return false;
    var H = S.H, V = S.V, i = r * M + c;
    if (o === 'h') return !(H[i] || (c > 0 && H[i - 1]) || (c < M - 1 && H[i + 1]) || V[i]);
    return !(V[i] || (r > 0 && V[i - M]) || (r < M - 1 && V[i + M]) || H[i]);
  }
  // a wall may never cut ANY player off from their goal side
  function wallOK(S, o, r, c) {
    if (!wallFree(S, o, r, c)) return false;
    setWall(S, o, r, c, 1);
    var ok = true;
    for (var p = 0; p < S.n && ok; p++) if (!bfs(S, p)) ok = false;
    setWall(S, o, r, c, 0);
    return ok;
  }
  function legal(S, a) {
    if (!a || S.win >= 0) return false;
    var p = S.turn;
    if (a.t === 'm') { var ms = pawnMoves(S, p); for (var i = 0; i < ms.length; i++) if (ms[i][0] === a.r && ms[i][1] === a.c) return true; return false; }
    if (a.t === 'w') return S.walls[p] > 0 && (a.o === 'h' || a.o === 'v') && wallOK(S, a.o, a.r | 0, a.c | 0);
    if (a.t === 'p') return pawnMoves(S, p).length === 0; // boxed in by pawns: may pass
    return false;
  }
  function apply(S, a) {
    var p = S.turn;
    if (a.t === 'm') { S.pos[p] = [a.r, a.c]; if (isGoal(S, p, a.r, a.c)) S.win = p; }
    else if (a.t === 'w') { setWall(S, a.o, a.r, a.c, 1); S.walls[p]--; }
    S.turn = (p + 1) % S.n;
    return S;
  }
  // move used when the clock runs out: the step that shortens the path most (or pass if boxed in)
  function autoMove(S) {
    var p = S.turn, ms = pawnMoves(S, p), best = null, bd = 1e9;
    for (var i = 0; i < ms.length; i++) {
      var S2 = clone(S); S2.pos[p] = [ms[i][0], ms[i][1]];
      var b = bfs(S2, p), d = b ? b.d : 1e9;
      if (d < bd) { bd = d; best = ms[i]; }
    }
    return best ? { t: 'm', r: best[0], c: best[1] } : { t: 'p' };
  }

  // ---- board rotation (classic: each client sees itself at the bottom; race: nobody rotates) ----
  // one quarter turn clockwise on an N board: cell (r,c) -> (c, N-1-r); wall (o,r,c) -> (other o, c, N-2-r)
  function rotAct(a, q, N) {
    q = ((q % 4) + 4) % 4; N = N || 9; var b = { t: a.t };
    if (a.t === 'p') return b;
    var r = a.r, c = a.c, o = a.o, t;
    for (var i = 0; i < q; i++) {
      if (a.t === 'm') { t = r; r = c; c = N - 1 - t; }
      else { t = r; r = c; c = N - 2 - t; o = o === 'h' ? 'v' : 'h'; }
    }
    b.r = r; b.c = c; if (a.t === 'w') b.o = o;
    return b;
  }
  // quarter turns that bring seat `me` to the bottom (race: everyone already starts at the bottom)
  function viewTurns(n, me, race) { return race ? 0 : ((4 - sideOf(n, me)) % 4); }
  function toLocal(n, me, s) { return ((s - me) % n + n) % n; }
  function toSeat(n, me, l) { return (l + me) % n; }
  // canonical state -> state seen by seat `me` (player index 0 = me)
  function viewState(S, me) {
    var n = S.n, q = viewTurns(n, me, S.race), V = newState(n, 0, S.race ? 'race' : 0), N = S.N, M = S.M;
    for (var s = 0; s < n; s++) { var m = rotAct({ t: 'm', r: S.pos[s][0], c: S.pos[s][1] }, q, N); V.pos[toLocal(n, me, s)] = [m.r, m.c]; V.walls[toLocal(n, me, s)] = S.walls[s]; }
    for (var i = 0; i < M * M; i++) {
      if (S.H[i]) { var w = rotAct({ t: 'w', o: 'h', r: (i / M) | 0, c: i % M }, q, N); setWall(V, w.o, w.r, w.c, 1); }
      if (S.V[i]) { var w2 = rotAct({ t: 'w', o: 'v', r: (i / M) | 0, c: i % M }, q, N); setWall(V, w2.o, w2.r, w2.c, 1); }
    }
    V.turn = toLocal(n, me, S.turn); V.win = S.win < 0 ? -1 : toLocal(n, me, S.win);
    return V;
  }
  function pack(S) { return { n: S.n, race: S.race ? 1 : 0, pos: S.pos, walls: S.walls, H: Array.prototype.join.call(S.H, ''), V: Array.prototype.join.call(S.V, ''), turn: S.turn, win: S.win }; }
  function unpack(o) {
    var S = newState(o.n, o.turn, o.race ? 'race' : 0);
    for (var p = 0; p < S.n; p++) { S.pos[p] = [o.pos[p][0] | 0, o.pos[p][1] | 0]; S.walls[p] = o.walls[p] | 0; }
    for (var i = 0; i < S.M * S.M; i++) { S.H[i] = o.H.charAt(i) === '1' ? 1 : 0; S.V[i] = o.V.charAt(i) === '1' ? 1 : 0; }
    S.win = o.win | 0; if (o.win == null) S.win = -1;
    return S;
  }

  // ---- AI for any number of players (4-player bots) ----
  // Plan: win now if possible; otherwise find the most dangerous rival (shortest path, earliest turn).
  // If that rival is winning the race (or about to finish) and a wall slows them down enough, build it.
  // Otherwise walk the shortest path. Levels change how eagerly and how well walls are used.
  function wallCandsFor(S, p, q) {
    var res = [], seen = {}, b = bfs(S, q, true);
    if (!b || S.walls[p] <= 0) return res;
    var N = S.N, M = S.M;
    function add(o, r, c) { var k = o + (r * M + c); if (seen[k]) return; seen[k] = 1; if (wallOK(S, o, r, c)) res.push({ t: 'w', o: o, r: r, c: c }); }
    for (var i = 0; i < b.path.length - 1 && i < 8; i++) {
      var a1 = b.path[i], b1 = b.path[i + 1], r1 = (a1 / N) | 0, c1 = a1 % N, r2 = (b1 / N) | 0, c2 = b1 % N;
      if (r1 !== r2) { var rr = Math.min(r1, r2); add('h', rr, c1); add('h', rr, c1 - 1); }
      else { var cc = Math.min(c1, c2); add('v', r1, cc); add('v', r1 - 1, cc); }
    }
    return res;
  }
  function bestStep(S, p, rand, sloppy) {
    var ms = pawnMoves(S, p), best = [], bd = 1e9;
    for (var i = 0; i < ms.length; i++) {
      if (isGoal(S, p, ms[i][0], ms[i][1])) return { t: 'm', r: ms[i][0], c: ms[i][1] };
      var S2 = clone(S); S2.pos[p] = [ms[i][0], ms[i][1]];
      var b = bfs(S2, p), d = b ? b.d : 1e9;
      if (d < bd) { bd = d; best = [ms[i]]; } else if (d === bd) best.push(ms[i]);
    }
    if (!ms.length) return { t: 'p' };
    var m = sloppy ? ms[Math.floor(rand() * ms.length)] : best[Math.floor(rand() * best.length)];
    return { t: 'm', r: m[0], c: m[1] };
  }
  function aiMulti(S, lvl, rand) {
    rand = rand || Math.random;
    var p = S.turn, n = S.n, me = bfs(S, p), myD = me ? me.d : 99;
    var step = bestStep(S, p, rand, lvl === 0 && rand() < 0.12);
    if (step.t === 'm' && isGoal(S, p, step.r, step.c)) return step;
    if (S.walls[p] <= 0 || (lvl === 0 && rand() < 0.45)) return step;
    // rivals ordered by danger: shortest path first, then who moves sooner
    var riv = [];
    for (var k = 1; k < n; k++) { var q = (p + k) % n, b = bfs(S, q); riv.push({ q: q, d: b ? b.d : 99, ord: k }); }
    riv.sort(function (x, y) { return x.d - y.d || x.ord - y.ord; });
    var tries = lvl === 2 ? 2 : 1, bestW = null, bestGain = 0;
    for (var t = 0; t < tries && t < riv.length; t++) {
      var R = riv[t];
      // the rival beats me if they need no more moves than me after my step (they all move first)
      var losing = R.d <= myD - 1, urgent = R.d <= (lvl === 2 ? 3 : 2);
      if (!losing && !urgent) continue;
      var ws = wallCandsFor(S, p, R.q);
      for (var i = 0; i < ws.length; i++) {
        var S2 = clone(S); setWall(S2, ws[i].o, ws[i].r, ws[i].c, 1);
        var nd = bfs(S2, R.q).d, md = bfs(S2, p).d;
        var gain = (nd - R.d) - (md - myD) * (lvl === 2 ? 1 : 0.5) + rand() * (lvl === 0 ? 1 : 0.2);
        if (t > 0) gain -= 0.5;                     // prefer blocking the leader
        if (gain > bestGain) { bestGain = gain; bestW = ws[i]; }
      }
    }
    var need = S.walls[p] <= 2 ? 2 : (lvl === 2 ? 1 : 1.5);
    for (var u = 0; u < riv.length; u++) if (riv[u].d <= 1) need = 0.5;      // stop a rival about to finish
    if (bestW && bestGain >= need) return bestW;
    return step;
  }
  function evalMulti(S, p) { // kept for tools/tests: smallest race margin against any rival
    var me = bfs(S, p); if (!me) return -1e9; if (me.d === 0) return 1e6;
    var worst = 1e9;
    for (var q = 0; q < S.n; q++) { if (q === p) continue; var b = bfs(S, q); if (!b) return -1e9; if (b.d === 0) return -1e6; if (b.d - me.d < worst) worst = b.d - me.d; }
    return worst;
  }

  var E = {
    START: START, RACE_N: RACE_N, RACE_WALLS: RACE_WALLS, DIRS: DIRS, sideOf: sideOf, wallsFor: wallsFor, newState: newState, clone: clone, isGoal: isGoal,
    blocked: blocked, canStep: canStep, bfs: bfs, occupied: occupied, pawnMoves: pawnMoves, setWall: setWall, wallFree: wallFree,
    wallOK: wallOK, legal: legal, apply: apply, autoMove: autoMove, rotAct: rotAct, viewTurns: viewTurns, toLocal: toLocal,
    toSeat: toSeat, viewState: viewState, pack: pack, unpack: unpack, evalMulti: evalMulti, aiMulti: aiMulti
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = E; else root.MZE = E;
})(this);
