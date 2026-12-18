// Rebound FC — 2 vs 2 mini futsal. Shared by the game page (browser, offline vs AI) and the online room server (Node / Cloudflare).
// Pitch: x 0..W (left→right), y 0..L (top→bottom). Walls all around (no throw-ins, no corners), goals in the middle of both short walls.
// Team 0 (blue) defends the bottom goal and attacks up; team 1 (red) defends the top goal. Seat i plays for team i % 2.
// Every footballer always runs forward; LEFT / RIGHT turn him around himself; actions: pass, shoot, tackle (slide).
// Optional per-player multipliers (offline upgrades only): p.sp run speed, p.tn turn speed, p.pw shot power.
(function (root) {
  'use strict';
  var W = 14, L = 22, GW = 4.2, GD = 1.3, PR = 0.55, BR = 0.3, POST = 0.17;
  var RUN = 4.9, RUN_BALL = 4.35, TURN = 3.7, SHOT = 13.5, PASS = 11.5, TACK_V = 10.5, TACK_T = 0.3, TACK_CD = 1.1, STUN = 0.8, KICK_CD = 0.32;
  var DUR = 120, GOLDEN = 60, BUF = 0.2;
  var TAU = Math.PI * 2;

  function wrap(a) { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; }
  function dist(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return Math.sqrt(dx * dx + dy * dy); }
  function goalOf(team) { return { x: W / 2, y: team === 0 ? 0 : L }; }   // the goal a team attacks
  function homeOf(team) { return { x: W / 2, y: team === 0 ? L : 0 }; }   // the goal a team defends
  function fwd(team) { return team === 0 ? -1 : 1; }                       // y direction of attack

  function newMatch(o) {
    o = o || {};
    var M = { t: 0, clock: o.dur || DUR, phase: 'kick', pt: 1.6, score: [0, 0], players: [], ball: { x: W / 2, y: L / 2, vx: 0, vy: 0, z: 0 },
      owner: -1, last: -1, passTo: -1, ev: [], kickTeam: 0, golden: false, over: false, endAfter: false, rand: o.rand || Math.random, k: 0 };
    for (var i = 0; i < 4; i++) M.players.push({ i: i, team: i % 2, x: 0, y: 0, a: 0, vx: 0, vy: 0, l: 0, r: 0, act: null, actT: 0, tk: 0, tkcd: 0, stun: 0, kcd: 0, bot: true, lvl: 1, ai: { t: 0, tx: W / 2, ty: L / 2 }, goals: 0 });
    kickoff(M, o.first == null ? (M.rand() < 0.5 ? 0 : 1) : o.first);
    return M;
  }
  function kickoff(M, team) {
    M.kickTeam = team; M.phase = 'kick'; M.pt = 1.6; M.owner = -1; M.passTo = -1;
    var b = M.ball; b.x = W / 2; b.y = L / 2; b.vx = b.vy = 0; b.z = 0;
    var spots = [[0.5, 0.6], [0.5, 0.4], [0.72, 0.84], [0.28, 0.16]];   // forward + back for each team
    for (var i = 0; i < 4; i++) {
      var p = M.players[i], s = spots[i];
      p.x = W * s[0]; p.y = L * s[1]; p.a = p.team === 0 ? -Math.PI / 2 : Math.PI / 2;
      if (i < 2 && p.team !== team) { p.x = W * (p.team === 0 ? 0.3 : 0.7); p.y = L * (p.team === 0 ? 0.66 : 0.34); }  // the side without the ball waits further back
      if (i < 2 && p.team === team) p.y = L / 2 - fwd(p.team) * 1.25;
      p.vx = p.vy = 0; p.tk = p.stun = p.kcd = 0; p.tkcd = 0.4; p.act = null; p.l = p.r = 0;
    }
  }
  function ev(M, o) { o.t = M.t; M.ev.push(o); }

  // ---- actions ----
  function aimAssist(p, a, pull) { var g = goalOf(p.team), ga = Math.atan2(g.y - p.y, g.x - p.x), d = wrap(ga - a); return Math.abs(d) < 0.65 ? a + d * pull : a; }
  function kick(M, p, a, sp, kind, to) {
    var b = M.ball; b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp; b.z = kind === 'shot' ? 0.25 : 0.08;
    M.owner = -1; M.last = p.i; M.passTo = to == null ? -1 : to; p.kcd = KICK_CD;
    ev(M, { k: kind, p: p.i, x: b.x, y: b.y, s: sp });
  }
  function doAct(M, p) {
    var a = p.act, b = M.ball, mine = M.owner === p.i;
    var near = !mine && M.owner < 0 && p.kcd <= 0 && dist(p.x, p.y, b.x, b.y) < PR + BR + 0.55 && Math.cos(Math.atan2(b.y - p.y, b.x - p.x) - p.a) > 0.2;
    if (a === 's' && (mine || near)) { kick(M, p, aimAssist(p, p.a, p.bot ? 0.35 : 0.5) + (p.bot ? (M.rand() - 0.5) * (0.62 - p.lvl * 0.14) : 0), SHOT * (p.pw || 1), 'shot'); return true; }
    if (a === 'p' && (mine || near)) {
      var m = M.players[p.i ^ 2], d = dist(p.x, p.y, m.x, m.y), sp = Math.min(PASS, 6 + d * 0.75), lead = d / sp * 0.85;
      var tx = m.x + m.vx * lead, ty = m.y + m.vy * lead;
      kick(M, p, Math.atan2(ty - b.y, tx - b.x), sp, 'pass', m.i); return true;
    }
    if (a === 't' && !mine && p.tkcd <= 0 && p.stun <= 0) { p.tk = TACK_T; p.tkcd = TACK_CD; ev(M, { k: 'slide', p: p.i, x: p.x, y: p.y }); return true; }
    return false;
  }
  function press(M, i, a) { var p = M.players[i]; if (!p || (a !== 'p' && a !== 's' && a !== 't')) return; p.act = a; p.actT = BUF; }

  // ---- simulation ----
  function step(M, dt) {
    if (M.over) return;
    M.t += dt; M.k++;
    var P = M.players, b = M.ball, i, p;
    for (i = 0; i < 4; i++) { p = P[i]; if (p.bot && M.phase !== 'end') botThink(M, p, dt); }
    if (M.phase === 'kick') { // countdown: players may turn on the spot
      for (i = 0; i < 4; i++) { p = P[i]; p.a = wrap(p.a + ((p.r ? 1 : 0) - (p.l ? 1 : 0)) * TURN * dt); p.act = null; }
      M.pt -= dt; if (M.pt <= 0) { M.phase = 'play'; ev(M, { k: 'go' }); }
      return;
    }
    if (M.phase === 'goal') {
      M.pt -= dt; moveBallFree(M, dt, true);
      for (i = 0; i < 4; i++) { p = P[i]; p.vx *= Math.exp(-4 * dt); p.vy *= Math.exp(-4 * dt); p.x += p.vx * dt; p.y += p.vy * dt; clampP(p); }
      if (M.pt <= 0) { if (M.endAfter) end(M); else kickoff(M, M.kickTeam); }
      return;
    }
    M.clock -= dt;
    if (M.clock <= 0) {
      if (M.score[0] === M.score[1] && !M.golden) { M.golden = true; M.clock = GOLDEN; ev(M, { k: 'golden' }); }
      else { M.clock = 0; end(M); return; }
    }
    // players
    for (i = 0; i < 4; i++) {
      p = P[i];
      if (p.tk > 0) p.tk -= dt; if (p.tkcd > 0) p.tkcd -= dt; if (p.stun > 0) p.stun -= dt; if (p.kcd > 0) p.kcd -= dt;
      if (p.act) { if (doAct(M, p)) p.act = null; else { p.actT -= dt; if (p.actT <= 0) p.act = null; } }
      if (p.tk <= 0) p.a = wrap(p.a + ((p.r ? 1 : 0) - (p.l ? 1 : 0)) * TURN * (p.tn || 1) * dt * (p.stun > 0 ? 0.6 : 1));
      var sp = p.tk > 0 ? TACK_V : p.stun > 0 ? 0 : (M.owner === i ? RUN_BALL : RUN) * (p.sp || 1) * (p.l !== p.r ? 0.72 : 1); // slower while turning = tighter turns
      p.vx = Math.cos(p.a) * sp; p.vy = Math.sin(p.a) * sp;
      p.x += p.vx * dt; p.y += p.vy * dt; clampP(p);
    }
    // bodies: push apart; a slide into the ball carrier wins the ball
    for (i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) {
      var A = P[i], B = P[j], dx = B.x - A.x, dy = B.y - A.y, d = Math.sqrt(dx * dx + dy * dy) || 0.001, min = PR * 2;
      if (d < min + (A.tk > 0 || B.tk > 0 ? 0.25 : 0) && A.team !== B.team) {
        var T = A.tk > 0 && M.owner === B.i ? A : B.tk > 0 && M.owner === A.i ? B : null;
        if (T) { var V = T === A ? B : A; M.owner = -1; V.stun = STUN; V.kcd = 0.5; M.last = T.i; b.vx = Math.cos(T.a) * 7 + (M.rand() - 0.5) * 3; b.vy = Math.sin(T.a) * 7 + (M.rand() - 0.5) * 3; T.kcd = 0.12; ev(M, { k: 'tackle', p: T.i, v: V.i, x: V.x, y: V.y }); }
      }
      if (d < min) { var o = (min - d) / 2, ux = dx / d, uy = dy / d; A.x -= ux * o; A.y -= uy * o; B.x += ux * o; B.y += uy * o; clampP(A); clampP(B); }
    }
    // ball
    if (M.owner >= 0) {
      p = P[M.owner];
      var reach = PR + BR + 0.04;
      b.x = p.x + Math.cos(p.a) * reach; b.y = p.y + Math.sin(p.a) * reach; b.vx = p.vx; b.vy = p.vy; b.z = 0;
      b.x = Math.max(BR, Math.min(W - BR, b.x)); b.y = Math.max(BR, Math.min(L - BR, b.y));
    } else moveBallFree(M, dt, false);
  }
  function clampP(p) {
    p.x = Math.max(PR, Math.min(W - PR, p.x)); p.y = Math.max(PR, Math.min(L - PR, p.y));
  }
  function moveBallFree(M, dt, inGoal) {
    var b = M.ball, P = M.players, sub = Math.max(1, Math.ceil(Math.sqrt(b.vx * b.vx + b.vy * b.vy) * dt / 0.15)), h = dt / sub;
    for (var s = 0; s < sub; s++) {
      var spd = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
      if (spd > 0) { var nsp = Math.max(0, spd * Math.exp(-0.5 * h) - 2.2 * h); b.vx *= nsp / spd; b.vy *= nsp / spd; }
      b.z = Math.max(0, b.z - h * 0.6);
      b.x += b.vx * h; b.y += b.vy * h;
      if (inGoal) { // rolling into the net
        var top = b.y < L / 2, back = top ? -GD + BR : L + GD - BR;
        if (top ? b.y < back : b.y > back) { b.y = back; b.vy = -b.vy * 0.25; }
        var lx = W / 2 - GW / 2 + BR, rx = W / 2 + GW / 2 - BR;
        if ((top ? b.y < 0 : b.y > L) && (b.x < lx || b.x > rx)) { b.x = Math.max(lx, Math.min(rx, b.x)); b.vx = -b.vx * 0.3; }
        continue;
      }
      var mouth = Math.abs(b.x - W / 2) < GW / 2 - BR * 0.4;
      if (b.x < BR) { b.x = BR; b.vx = Math.abs(b.vx) * 0.8; wallEv(M); }
      if (b.x > W - BR) { b.x = W - BR; b.vx = -Math.abs(b.vx) * 0.8; wallEv(M); }
      if (b.y < BR && !mouth) { b.y = BR; b.vy = Math.abs(b.vy) * 0.8; wallEv(M); }
      if (b.y > L - BR && !mouth) { b.y = L - BR; b.vy = -Math.abs(b.vy) * 0.8; wallEv(M); }
      // posts
      for (var q = 0; q < 4; q++) {
        var px = W / 2 + (q & 1 ? 1 : -1) * GW / 2, py = q < 2 ? 0 : L, dx = b.x - px, dy = b.y - py, d = Math.sqrt(dx * dx + dy * dy);
        if (d < BR + POST && d > 0) { var nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; b.x = px + nx * (BR + POST); b.y = py + ny * (BR + POST); if (vn < 0) { b.vx -= 1.75 * vn * nx; b.vy -= 1.75 * vn * ny; ev(M, { k: 'post', x: px, y: py }); } }
      }
      if (b.y < 0 && mouth) return goal(M, 0);
      if (b.y > L && mouth) return goal(M, 1);
      // players: trap the ball, or block a hard shot
      for (var i = 0; i < 4; i++) {
        var p = P[i];
        if (p.stun > 0 || p.kcd > 0) continue;
        var ddx = b.x - p.x, ddy = b.y - p.y, dd = Math.sqrt(ddx * ddx + ddy * ddy);
        if (dd > PR + BR + (M.last >= 0 && P[M.last].team !== p.team ? 0.3 : 0.1)) continue; // defenders reach a bit further for shots
        var rx2 = b.vx - p.vx, ry2 = b.vy - p.vy, rel = Math.sqrt(rx2 * rx2 + ry2 * ry2);
        if (p.tk > 0) { // a slide pokes a loose ball forward
          b.vx = Math.cos(p.a) * 8.5; b.vy = Math.sin(p.a) * 8.5; M.last = p.i; p.kcd = 0.15; ev(M, { k: 'poke', p: i, x: b.x, y: b.y }); continue;
        }
        if (rel < (M.passTo === i ? 17 : 12.5)) {
          if (M.owner !== i) { M.owner = i; M.last = i; M.passTo = -1; ev(M, { k: 'trap', p: i, x: b.x, y: b.y, s: rel }); }
          return;
        }
        var nx2 = ddx / (dd || 1), ny2 = ddy / (dd || 1), vn2 = b.vx * nx2 + b.vy * ny2;
        if (vn2 < 0) { b.vx = (b.vx - 2 * vn2 * nx2) * 0.45 + p.vx * 0.3; b.vy = (b.vy - 2 * vn2 * ny2) * 0.45 + p.vy * 0.3; M.last = i; ev(M, { k: 'block', p: i, x: b.x, y: b.y }); }
        b.x = p.x + nx2 * (PR + BR + 0.1); b.y = p.y + ny2 * (PR + BR + 0.1);
      }
    }
  }
  function wallEv(M) { var b = M.ball, s = Math.sqrt(b.vx * b.vx + b.vy * b.vy); if (s > 2.5) ev(M, { k: 'wall', x: b.x, y: b.y, s: s }); }
  function goal(M, team) {
    M.score[team]++;
    var by = M.last >= 0 ? M.players[M.last] : null, own = !!(by && by.team !== team);
    if (by && !own) by.goals++;
    M.phase = 'goal'; M.pt = 2.6; M.kickTeam = 1 - team; M.owner = -1;
    var b = M.ball; b.vx *= 0.55; b.vy *= 0.55;
    if (M.golden) M.endAfter = true;
    ev(M, { k: 'goal', team: team, by: M.last, own: own, x: b.x, y: b.y });
  }
  function end(M) { M.over = true; M.phase = 'end'; ev(M, { k: 'end', score: M.score.slice() }); }

  // ---- bots: same controls as a human (turn left/right + buttons) ----
  function steer(p, tx, ty, tol) {
    var d = wrap(Math.atan2(ty - p.y, tx - p.x) - p.a); tol = tol || 0.12;
    p.l = d < -tol ? 1 : 0; p.r = d > tol ? 1 : 0; return d;
  }
  function laneClear(M, p, tx, ty) { // no opponent within reach of the straight line from me to (tx,ty)
    var x0 = M.ball.x, y0 = M.ball.y, dx = tx - x0, dy = ty - y0, L2 = dx * dx + dy * dy || 1;
    for (var i = 0; i < 4; i++) { var q = M.players[i]; if (q.team === p.team) continue;
      var u = Math.max(0, Math.min(1, ((q.x - x0) * dx + (q.y - y0) * dy) / L2)), cx = x0 + dx * u - q.x, cy = y0 + dy * u - q.y;
      if (cx * cx + cy * cy < 1.0) return false; }
    return true;
  }
  function inCone(p, q, cone, range) { var d = dist(p.x, p.y, q.x, q.y); if (d > range) return false; return Math.abs(wrap(Math.atan2(q.y - p.y, q.x - p.x) - p.a)) < cone; }
  function botThink(M, p, dt) {
    var ai = p.ai, b = M.ball, P = M.players, mate = P[p.i ^ 2], o1 = P[(p.i + 1) % 4], o2 = P[(p.i + 3) % 4];
    ai.t -= dt;
    if (ai.t <= 0 && M.phase === 'play') {
      ai.t = [0.24, 0.15, 0.09][p.lvl] + M.rand() * 0.06;
      var G = goalOf(p.team), H = homeOf(p.team), f = fwd(p.team), ow = M.owner, mine = ow === p.i;
      if (mine) {
        var dG = dist(p.x, p.y, G.x, G.y), ga = wrap(Math.atan2(G.y - p.y, G.x - p.x) - p.a);
        var press = inCone(p, o1, 0.8, 2.6) || inCone(p, o2, 0.8, 2.6);
        var mateOpen = dist(mate.x, mate.y, o1.x, o1.y) > 2.5 && dist(mate.x, mate.y, o2.x, o2.y) > 2.5 && (mate.y - p.y) * f > -1;
        var aimX = G.x + (M.rand() - 0.5) * GW * 0.6;
        if (dG < 5 + p.lvl * 0.7 && Math.abs(ga) < 0.36 && (laneClear(M, p, aimX, G.y) || M.rand() < 0.12)) p.act = 's', p.actT = BUF;
        else if (press && mateOpen && M.rand() < 0.55 + p.lvl * 0.15) p.act = 'p', p.actT = BUF;
        else if (dG < 3.5 && Math.abs(ga) < 0.9 && M.rand() < 0.25) p.act = 's', p.actT = BUF;
        // run at goal, swerving round a defender in front
        var tx = G.x + (p.x < W / 2 ? -1 : 1) * 0.8, ty = G.y;
        var blk = inCone(p, o1, 0.5, 3.2) ? o1 : inCone(p, o2, 0.5, 3.2) ? o2 : null;
        if (blk) { tx = blk.x + (blk.x > p.x ? -3 : 3); ty = blk.y + f * 1.5; }
        ai.tx = tx; ai.ty = ty;
      } else if (ow >= 0 && P[ow].team === p.team) { // mate has it: get open ahead on the other lane
        ai.tx = mate.x < W / 2 ? W * 0.74 : W * 0.26; ai.ty = Math.max(2, Math.min(L - 2, mate.y + f * 4));
      } else {
        var bx = b.x + b.vx * 0.35, by = b.y + b.vy * 0.35, dMe = dist(p.x, p.y, bx, by), dMate = dist(mate.x, mate.y, bx, by);
        var chase = dMe <= dMate + (mate.bot ? 0 : 1.5);
        if (chase) {
          ai.tx = bx; ai.ty = by;
          if (ow >= 0 && P[ow].team !== p.team && p.tkcd <= 0 && inCone(p, P[ow], 0.38, 2.2) && M.rand() < 0.45 + p.lvl * 0.2) p.act = 't', p.actT = 0.05;
        } else if (dist(b.x, b.y, H.x, H.y) < L * 0.6) { // ball in my half: guard the goal mouth like a keeper
          var kd = dist(b.x, b.y, H.x, H.y) || 1; ai.tx = H.x + (b.x - H.x) / kd * 1.8; ai.ty = H.y + (b.y - H.y) / kd * 1.8; ai.ty = Math.max(1.1, Math.min(L - 1.1, ai.ty)); ai.keep = 1;
        } else { // cover: between the ball and my own goal
          ai.keep = 0; ai.tx = H.x + (b.x - H.x) * 0.45; ai.ty = H.y + (b.y - H.y) * 0.4;
        }
      }
    }
    // when close to the target, circle around it instead of overshooting
    var dd = dist(p.x, p.y, ai.tx, ai.ty);
    if (dd < 0.7 && M.owner !== p.i) { var fb = wrap(Math.atan2(b.y - p.y, b.x - p.x) - p.a); p.r = fb >= 0 ? 1 : 0; p.l = fb < 0 ? 1 : 0; } // at the spot: keep turning to face the ball
    else steer(p, ai.tx, ai.ty, 0.1);
    // never run face-first into a wall for long
    var ahx = p.x + Math.cos(p.a) * 1.1, ahy = p.y + Math.sin(p.a) * 1.1;
    if (ahx < 0.3 || ahx > W - 0.3 || ahy < 0.3 || ahy > L - 0.3) { var c = wrap(Math.atan2(L / 2 - p.y, W / 2 - p.x) - p.a); p.l = c < 0 ? 1 : 0; p.r = c >= 0 ? 1 : 0; }
  }

  // ---- network snapshot ----
  var r2 = function (v) { return Math.round(v * 100); };
  function snap(M) {
    var p = [];
    for (var i = 0; i < 4; i++) { var q = M.players[i]; p.push([r2(q.x), r2(q.y), Math.round(q.a * 1000), (q.tk > 0 ? 1 : 0) | (q.stun > 0 ? 2 : 0) | (q.l ? 4 : 0) | (q.r ? 8 : 0)]); }
    var b = M.ball;
    return { k: M.k, ph: M.phase, pt: Math.round(M.pt * 10), c: Math.round(M.clock * 10), g: M.golden ? 1 : 0, sc: M.score, o: M.owner, b: [r2(b.x), r2(b.y), r2(b.vx), r2(b.vy), Math.round(b.z * 100)], p: p };
  }

  var F = { W: W, L: L, GW: GW, GD: GD, PR: PR, BR: BR, POST: POST, DUR: DUR, TURN: TURN, TACK_CD: TACK_CD, newMatch: newMatch, step: step, press: press, snap: snap, goalOf: goalOf, homeOf: homeOf, wrap: wrap };
  if (typeof module !== 'undefined' && module.exports) module.exports = F; else root.FUTSAL = F;
})(this);
