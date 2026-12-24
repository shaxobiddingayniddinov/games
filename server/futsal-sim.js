// Rebound FC — 2 vs 2 mini futsal. Shared by the game page (browser, offline vs AI) and the online room server (Node / Cloudflare).
// Pitch: x 0..W (left→right), y 0..L (top→bottom). Walls all around (no throw-ins, no corners), goals in the middle of both short walls.
// Team 0 (blue) defends the bottom goal and attacks up; team 1 (red) defends the top goal. Seat i plays for team i % 2.
// Controls (same for humans and bots): hold LEFT / RIGHT to turn, hold SPRINT (stamina), STOP (stand and turn on the spot),
// hold SHOOT to charge a harder shot, PASS, TACKLE (slide), and a quick double tap on LEFT / RIGHT = a sharp cut that dodges tackles.
// v3: the ball has a height (z, vz): shots rise with the charge (a PERFECT zone, too much = over the bar), passes fly over a blocked lane,
// headers / first-time shots, crossbar, glass above the boards. Every player is a HERO with small strengths and one SUPER (energy bar, act 'u').
// ARENAS have their own twist (bumpers, speed strips, slick floor, low gravity). Input: arrows (l, r) or a stick (j = 1, a = angle or null).
// MAGIC mode: orbs drop in the middle of the pitch; whoever runs through one gets its power.
// Optional per-player multipliers (offline upgrades only): p.sp run speed, p.tn turn speed, p.pw shot power, p.sm stamina use.
(function (root) {
  'use strict';
  var W = 14, L = 22, GW = 4.2, GD = 1.3, GH = 2.05, PR = 0.55, BR = 0.3, POST = 0.17;
  var RUN = 4.6, RUN_BALL = 4.15, SPRINT = 1.42, TURN = 4.1, STOP_TURN = 1.4, STICK = 7.2, GRAV = 14, REACH_H = 1.5;
  var SHOT_MIN = 12.5, SHOT_MAX = 21, CHG_T = 0.75, PERF0 = 0.74, PERF1 = 0.98, FIRE_SHOT = 24, PASS = 12.5;
  var TACK_V = 10, TACK_T = 0.3, TACK_CD = 1.1, STUN = 0.8, KICK_CD = 0.32;
  var STAM_USE = 0.42, STAM_REG = 0.2, CUT_T = 0.24, CUT_CD = 0.7, CUT_ANG = 1.05;
  var DUR = 120, GOLDEN = 60, BUF = 0.2, GOAL_T = 5, INTRO = 3.4;
  var TAU = Math.PI * 2;
  // magic orbs: personal powers, team powers and neutral chaos
  var ORBS = ['speed', 'fire', 'freeze', 'magnet', 'giant', 'big', 'small', 'ice', 'bomb', 'tornado'];
  var ORB_W = [12, 12, 11, 8, 9, 9, 9, 8, 8, 7];
  var FX_T = { speed: 6, fire: 10, magnet: 7, giant: 8, big: 10, small: 10, ice: 8, bomb: 6, tornado: 7, freeze: 2.6 };

  // heroes: small strengths (run, turn, shot, tiredness) and the super
  var HEROES = [
    { k: 'rio', su: 'meteor', sp: 1, tn: 1, pw: 1.02, sm: 1 }, { k: 'kira', su: 'ghost', sp: 1.02, tn: 1.05, pw: 0.97, sm: 1 },
    { k: 'temur', su: 'quake', sp: 0.99, tn: 1, pw: 1.06, sm: 0.9 }, { k: 'zed', su: 'dash', sp: 1.05, tn: 1.02, pw: 0.98, sm: 1.05 },
    { k: 'nila', su: 'frost', sp: 1, tn: 1.08, pw: 0.98, sm: 0.92 }, { k: 'bruno', su: 'titan', sp: 0.98, tn: 0.98, pw: 1.05, sm: 0.88 },
    { k: 'luna', su: 'curve', sp: 1.02, tn: 1.06, pw: 1.02, sm: 1 }, { k: 'volt', su: 'magnet', sp: 1.04, tn: 1.03, pw: 1, sm: 0.95 }];
  var SU_T = { meteor: 8, ghost: 2.3, dash: 0.36, titan: 4.6, curve: 8, magnet: 4.5 };
  // arenas: bump = pinball bumpers on the boards, pad = speed strips, slick = 0..1, g = gravity
  var ARENAS = [
    { k: 'cage' }, { k: 'neon', bump: [[0, 6.6], [W, 6.6], [0, L - 6.6], [W, L - 6.6]] },
    { k: 'registan', pad: [[0.5, 7.5, 1.9, 7, -1], [W - 2.4, 7.5, 1.9, 7, 1]] },
    { k: 'ice', slick: 1 }, { k: 'orbit', g: 0.5 },
    { k: 'grand', bump: [[0, L / 2], [W, L / 2]], pad: [[0.5, 3.6, 1.7, 5, -1], [W - 2.2, 3.6, 1.7, 5, 1], [0.5, L - 8.6, 1.7, 5, -1], [W - 2.2, L - 8.6, 1.7, 5, 1]] }];
  var BUMP_R = 0.95;

  function wrap(a) { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; }
  function dist(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return Math.sqrt(dx * dx + dy * dy); }
  function goalOf(team) { return { x: W / 2, y: team === 0 ? 0 : L }; }   // the goal a team attacks
  function homeOf(team) { return { x: W / 2, y: team === 0 ? L : 0 }; }   // the goal a team defends
  function fwd(team) { return team === 0 ? -1 : 1; }                       // y direction of attack
  function rad(p) { return p.big > 0 ? PR * 1.45 : PR; }
  function down(p) { return p.ko > 0 || p.frz > 0; }                      // knocked out or frozen: can't move or act

  function newMatch(o) {
    o = o || {};
    var M = { t: 0, first: 1, clock: o.dur || DUR, phase: 'kick', pt: 1.6, score: [0, 0], players: [], ball: { x: W / 2, y: L / 2, vx: 0, vy: 0, z: 0, vz: 0, fire: 0, cv: null },
      to: o.to | 0, enk: o.enk || 1, owner: -1, last: -1, passTo: -1, ev: [], kickTeam: 0, golden: false, over: false, endAfter: false, rand: o.rand || Math.random, k: 0,
      magic: !!o.magic, gk: [0, 1].map(function (t) { return { t: t, x: W / 2, y: t ? 0.55 : L - 0.55, vx: 0, dv: 0, dx: 0, ds: 0, rt: -1, hold: 0, frz: 0, ko: 0, cd: 0, lvl: 1, saves: 0 }; }), px: 0, py: 0, free: 0, sh: -1, shT: -9, ar: o.ar | 0, A: ARENAS[o.ar | 0] || ARENAS[0], rb: -9, poss: [0, 0], lastPass: -1, passT: -9, orbs: [], orbT: 4, oid: 0, gw: [GW, GW], gwK: [GW, GW], gwT: [0, 0], ice: 0, bomb: 0, tor: null };
    for (var i = 0; i < 4; i++) M.players.push({ i: i, team: i % 2, x: 0, y: 0, a: 0, vx: 0, vy: 0, kvx: 0, kvy: 0, l: 0, r: 0, run: 0, stop: 0, sh: 0, shWas: 0, chg: 0, st: 1,
      act: null, actT: 0, pow: 0, tk: 0, tkcd: 0, stun: 0, kcd: 0, cut: 0, cutD: 0, cutcd: 0, evade: 0, ko: 0, frz: 0, big: 0, spd: 0, fire: 0, mag: 0, sprinting: 0,
      bot: true, lvl: 1, hero: o.heroes ? o.heroes[i] | 0 : 0, en: 0.25, gh: 0, da: 0, cv: 0, js: 0, ja: null, call: 0, emo: 0, st2: { shots: 0, wins: 0, pass: 0, blocks: 0, sup: 0 }, ai: { t: 0, tx: W / 2, ty: L / 2, rel: 0 }, goals: 0 });
    for (i = 0; i < 4; i++) setHero(M.players[i]);
    if (o.gkl) for (i = 0; i < 2; i++) M.gk[i].lvl = o.gkl[i] | 0;
    kickoff(M, o.first == null ? (M.rand() < 0.5 ? 0 : 1) : o.first);
    return M;
  }
  function setHero(p, h) { if (h != null) p.hero = h | 0; var H = HEROES[p.hero] || HEROES[0]; p.sp = H.sp; p.tn = H.tn; p.pw = H.pw; p.sm = H.sm; }
  function kickoff(M, team) {
    M.kickTeam = team; M.phase = 'kick'; M.pt = M.first ? INTRO : 1.7; M.first = 0; M.rb = -9; M.lastPass = -1; M.owner = -1; M.passTo = -1; M.bomb = 0; M.tor = null;
    var b = M.ball; b.x = W / 2; b.y = L / 2; b.vx = b.vy = 0; b.z = b.vz = 0; b.fire = 0; b.cv = null;
    M.gk.forEach(function (k) { k.x = W / 2; k.dv = k.hold = k.frz = k.ko = k.cd = 0; k.rt = -1; });
    var spots = [[0.5, 0.6], [0.5, 0.4], [0.72, 0.84], [0.28, 0.16]];   // forward + back for each team
    for (var i = 0; i < 4; i++) {
      var p = M.players[i], s = spots[i];
      p.x = W * s[0]; p.y = L * s[1]; p.a = p.team === 0 ? -Math.PI / 2 : Math.PI / 2;
      if (i < 2 && p.team !== team) { p.x = W * (p.team === 0 ? 0.3 : 0.7); p.y = L * (p.team === 0 ? 0.66 : 0.34); }  // the side without the ball waits further back
      if (i < 2 && p.team === team) p.y = L / 2 - fwd(p.team) * 1.25;
      p.vx = p.vy = p.kvx = p.kvy = 0; p.tk = p.stun = p.kcd = p.ko = p.frz = p.cut = p.evade = p.gh = p.da = p.big = 0; p.tkcd = 0.4; p.act = null; p.l = p.r = 0; p.chg = 0; p.stop = 0; p.st = Math.max(p.st, 0.6);
    }
  }
  function ev(M, o) { o.t = M.t; M.ev.push(o); }

  // ---- actions ----
  function aimAssist(M, p, a, pull) { // helps towards the half of the goal the player looks at
    var g = goalOf(p.team), gw = M.gw[p.team], d = wrap(Math.atan2(g.y - p.y, g.x - p.x) - a); if (Math.abs(d) > 0.7) return a;
    var c = Math.cos(a), sn = Math.sin(a), u = Math.abs(sn) > 0.15 ? p.x + c / sn * (g.y - p.y) - g.x : (c > 0 ? 9 : -9), t = Math.max(-0.35 * gw, Math.min(0.35 * gw, u)); if (Math.abs(t) < 0.24 * gw) t = (t < 0 ? -1 : 1) * 0.24 * gw;
    return a + wrap(Math.atan2(g.y - p.y, g.x + t - p.x) - a) * pull; }
  function gain(M, p, v) { if (!p || M.over) return; v *= 0.7 * M.enk; var o = p.en; p.en = Math.min(1, p.en + v); if (o < 1 && p.en >= 1) ev(M, { k: 'full', p: p.i }); }
  function kick(M, p, a, sp, vz, o, to) {
    var b = M.ball; b.vx = Math.cos(a) * sp; b.vy = Math.sin(a) * sp; b.vz = vz; b.z = Math.max(b.z, 0.02);
    M.owner = -1; M.last = p.i; M.passTo = to == null ? -1 : to; M.rb = -9; p.kcd = KICK_CD; if (o.k === 'shot') { M.sh = p.i; M.shT = M.t; }
    o.p = p.i; o.x = b.x; o.y = b.y; o.s = Math.round(sp * 10) / 10; if (b.fire) o.fire = 1;
    ev(M, o);
  }
  function safeA(p, a) { var f = fwd(p.team); if (Math.sin(a) * f < 0.15) { var sx = Math.cos(a) >= 0 ? 1 : -1; if (p.x < 2.5) sx = 1; if (p.x > W - 2.5) sx = -1; return Math.atan2(f * 0.3, sx); } return a; } // never clear the ball towards the own goal
  function near(M, p) { var b = M.ball, r = rad(p); return M.owner < 0 && p.kcd <= 0 && b.z < 2 && dist(p.x, p.y, b.x, b.y) < r + BR + 0.6 && (b.z > 0.9 || Math.cos(Math.atan2(b.y - p.y, b.x - p.x) - p.a) > 0.1); }
  function openCorner(M, p) { // the side of the goal with more room
    var g = goalOf(p.team), gw = M.gw[p.team], best = 0, bd = -1;
    for (var k = -1; k <= 1; k += 2) { var x = g.x + k * gw * 0.36, md = 9; for (var i = 0; i < 4; i++) { var q = M.players[i]; if (q.team === p.team || down(q)) continue;
      var dx = x - p.x, dy = g.y - p.y, L2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((q.x - p.x) * dx + (q.y - p.y) * dy) / L2)); md = Math.min(md, dist(p.x + dx * u, p.y + dy * u, q.x, q.y)); }
      var gk = M.gk[1 - p.team]; md = Math.min(md, Math.abs(x - gk.x) * 0.9) + M.rand() * 0.25; if (md > bd) { bd = md; best = k; } }
    return { x: g.x + best * gw * 0.39, y: g.y, k: best };
  }
  function lift(d, sp, h, g) { var t = Math.max(0.12, d / (sp * 0.93)); return h / t + 0.5 * g * t; } // vz that brings the ball to height h after d metres
  function doAct(M, p) {
    var a = p.act, mine = M.owner === p.i, b = M.ball, g = GRAV * (M.A.g || 1), i, q;
    if (a === 's' && (mine || near(M, p))) {
      var k = p.pow, kk = Math.min(1, k), G = goalOf(p.team), dG = dist(p.x, p.y, G.x, G.y), off = Math.abs(wrap(Math.atan2(G.y - p.y, G.x - p.x) - p.a)), atGoal = off < 0.75;
      var o = { k: 'shot', w: Math.round(kk * 100) }, sp = (SHOT_MIN + (SHOT_MAX - SHOT_MIN) * Math.pow(kk, 1.2)) * (p.pw || 1), perf = k >= PERF0 && k <= PERF1, ang, h;
      if (!mine && (b.z > 0.5 || b.vx * b.vx + b.vy * b.vy > 20)) { o.ft = b.z > 1.15 ? 2 : 1; sp = Math.max(sp, 18.5 * (p.pw || 1)); perf = perf || M.rand() < 0.4; } // first time: 1 volley, 2 header
      if (p.fire > 0) { sp = FIRE_SHOT * (p.pw || 1); b.fire = 1; p.fire = 0; perf = true; }
      if (perf && !b.fire) { sp *= 1.07; o.pf = 1; }
      var noise = p.bot ? (M.rand() - 0.5) * Math.max(0.06, 0.6 - p.lvl * 0.16) * (0.7 + kk * 0.5) : 0;
      if (atGoal && (perf || b.fire || p.cv > 0) && off < 0.62) { var c = openCorner(M, p); ang = Math.atan2(c.y - p.y, c.x - p.x); ang = p.a + wrap(ang - p.a) * 0.85; if (p.bot) noise *= 0.55; }
      else ang = aimAssist(M, p, p.a, p.bot ? 0.5 : 0.65);
      h = k > PERF1 + 0.06 ? 2.1 + (k - PERF1) * 5 : perf ? 0.8 + M.rand() * 0.85 : k > 0.3 ? 0.25 + k * 0.7 : 0.05;
      if (k > PERF1 + 0.06 && !b.fire) o.ov = 1;
      if (b.fire) h = 0.7;
      if (p.cv > 0 && atGoal) { // curve shot: leaves wide, bends round the defender into the corner
        var t = openCorner(M, p); b.cv = { x: G.x + t.k * M.gw[p.team] * 0.37, y: G.y, t: 1.6 }; ang = Math.atan2(b.cv.y - p.y, b.cv.x - p.x) + (t.k || 1) * fwd(p.team) * -Math.min(0.75, dG * 0.1); sp = 20; h = 1.35; p.cv = 0; o.cv = 1; noise = 0; delete o.ov;
      } else b.cv = null;
      p.st2.shots++; if (atGoal) gain(M, p, 0.05);
      kick(M, p, ang + noise, sp, atGoal ? lift(Math.max(2.2, dG), sp, h, g) : 0.8 + kk * 3, o); return true;
    }
    if (a === 'p' && (mine || near(M, p))) {
      var m = M.players[p.i ^ 2], d = dist(p.x, p.y, m.x, m.y), sp2 = Math.min(PASS + 1, 8 + d * 0.75), lead = d / sp2 * 0.85, lob = d > 3.5 && !laneClear(M, p, m.x + m.vx * lead, m.y + m.vy * lead), vz = 0.6;
      if (lob) { vz = 7.7 * Math.sqrt(M.A.g || 1); lead = 2 * vz / g; }
      var tx = Math.max(0.7, Math.min(W - 0.7, m.x + m.vx * lead)), ty = Math.max(0.7, Math.min(L - 0.7, m.y + m.vy * lead)), dd = dist(b.x, b.y, tx, ty);
      if (lob) sp2 = Math.max(3.5, dd / (lead * 0.93));
      b.cv = null; M.lastPass = p.i; M.passT = M.t; M.px = tx; M.py = ty; M.free = lob ? 0.32 : 0.08;
      kick(M, p, Math.atan2(ty - b.y, tx - b.x), sp2, vz, lob ? { k: 'pass', lob: 1 } : { k: 'pass' }, m.i); return true;
    }
    if (a === 'p' && M.owner === (p.i ^ 2) && M.players[M.owner].bot && !p.bot) { M.players[M.owner].call = 0.9; ev(M, { k: 'call', p: p.i }); return true; }
    if (a === 't' && !mine && p.tkcd <= 0 && p.stun <= 0) { p.tk = TACK_T; p.tkcd = TACK_CD; p.stop = 0; ev(M, { k: 'slide', p: p.i, x: p.x, y: p.y }); return true; }
    if ((a === 'fl' || a === 'fr' || a === 'k') && p.cutcd <= 0 && p.tk <= 0 && p.stun <= 0) {
      if (a === 'k') { // the skill button picks the side away from the closest rival
        var nq = null, nd = 1e9; for (i = 0; i < 4; i++) { q = M.players[i]; if (q.team === p.team) continue; var dq = dist(p.x, p.y, q.x, q.y); if (dq < nd) { nd = dq; nq = q; } }
        var sd = nd < 5 ? wrap(Math.atan2(nq.y - p.y, nq.x - p.x) - p.a) : wrap(Math.atan2(goalOf(p.team).y - p.y, goalOf(p.team).x - p.x) - p.a) * -1; a = sd > 0 ? 'fl' : 'fr';
      }
      p.cut = CUT_T; p.cutD = a === 'fl' ? -1 : 1; p.cutcd = CUT_CD; p.evade = CUT_T + 0.2;
      ev(M, { k: 'cut', p: p.i, d: p.cutD, x: p.x, y: p.y }); return true;
    }
    if (a === 'u' && p.en >= 1 && p.stun <= 0) return superMove(M, p);
    return false;
  }
  function superMove(M, p) {
    var t = HEROES[p.hero].su, b = M.ball, i, q, e = { k: 'super', p: p.i, h: p.hero, x: p.x, y: p.y };
    p.en = 0; p.st2.sup++; p.st = 1;
    if (t === 'meteor') p.fire = SU_T.meteor;
    else if (t === 'curve') p.cv = SU_T.curve;
    else if (t === 'ghost') p.gh = SU_T.ghost;
    else if (t === 'titan') p.big = SU_T.titan;
    else if (t === 'dash') { p.da = SU_T.dash; p.cut = 0; }
    else if (t === 'magnet') {
      p.mag = SU_T.magnet; q = M.owner >= 0 ? M.players[M.owner] : null;
      if (q && q !== p && dist(q.x, q.y, p.x, p.y) < 9) { M.owner = -1; q.kcd = 0.8; var a = Math.atan2(p.y - b.y, p.x - b.x); b.vx = Math.cos(a) * 11; b.vy = Math.sin(a) * 11; b.vz = 2; M.last = p.i; M.passTo = p.i; e.v = q.i; }
      var gh = held(M); if (gh) gh.hold = 0.01;
    }
    else { // frost wave and quake hit every rival around
      var R = 5.5; e.r = R; e.vs = [];
      for (i = 0; i < 4; i++) { q = M.players[i]; if (q.team === p.team || q.gh > 0) continue; var d = dist(q.x, q.y, p.x, p.y); if (d > R) continue; e.vs.push(i);
        if (t === 'frost') { q.frz = 1.6; q.tk = 0; q.chg = 0; if (M.owner === i) { M.owner = -1; b.vx = Math.cos(q.a) * 2; b.vy = Math.sin(q.a) * 2; } }
        else { knock(M, q, q.x - p.x, q.y - p.y, 5.5, 1.5); } }
      var gk = M.gk[1 - p.team]; if (dist(gk.x, gk.y, p.x, p.y) < R && gk.hold <= 0) { if (t === 'frost') gk.frz = 1.6; else gk.ko = 1.3; e.gk = gk.t; }
      if (t === 'quake' && M.owner < 0 && !held(M)) { b.vz = 4; }
    }
    ev(M, e); return true;
  }
  function press(M, i, a) { var p = M.players[i]; if (!p || ['p', 's', 't', 'fl', 'fr', 'k', 'u'].indexOf(a) < 0) return; p.act = a; p.actT = BUF; if (a === 's') p.pow = 0.15; }
  // held controls: l, r (turn), run (sprint), stop (stand still), sh (shoot charge: the shot goes when it is released)
  function input(M, i, o) {
    var p = M.players[i]; if (!p) return;
    p.l = o.l ? 1 : 0; p.r = o.r ? 1 : 0; p.run = o.run ? 1 : 0; p.stop = o.stop ? 1 : 0; p.sh = o.sh ? 1 : 0;
    p.js = o.j ? 1 : 0; p.ja = p.js && typeof o.a === 'number' && isFinite(o.a) ? wrap(o.a % TAU) : null; if (p.js) { p.l = p.r = 0; p.stop = p.ja == null ? 1 : 0; }
  }

  // ---- magic ----
  function spawnOrb(M) {
    var tot = 0, i; for (i = 0; i < ORB_W.length; i++) tot += ORB_W[i];
    var r = M.rand() * tot, k = 0; for (i = 0; i < ORB_W.length; i++) { r -= ORB_W[i]; if (r <= 0) { k = i; break; } }
    var x = 0, y = 0;
    for (var tries = 0; tries < 12; tries++) {
      x = 2 + M.rand() * (W - 4); y = L * (0.3 + M.rand() * 0.4);
      var ok = true; for (i = 0; i < 4; i++) if (dist(x, y, M.players[i].x, M.players[i].y) < 2.2) ok = false;
      for (i = 0; i < M.orbs.length; i++) if (dist(x, y, M.orbs[i].x, M.orbs[i].y) < 3) ok = false;
      if (ok) break;
    }
    var o = { id: ++M.oid, k: k, x: x, y: y, life: 13 };
    M.orbs.push(o); ev(M, { k: 'orb', id: o.id, o: k, x: x, y: y });
  }
  function pickOrb(M, p, o) {
    var t = ORBS[o.k], i, opp = 1 - p.team, e = { k: 'pick', p: p.i, o: o.k, x: o.x, y: o.y };
    if (t === 'speed') { p.spd = FX_T.speed; p.st = 1; }
    else if (t === 'fire') p.fire = FX_T.fire;
    else if (t === 'magnet') p.mag = FX_T.magnet;
    else if (t === 'giant') p.big = FX_T.giant;
    else if (t === 'freeze') { // freeze the rival closest to the ball (the carrier first)
      var best = null, bd = 1e9;
      for (i = 0; i < 4; i++) { var q = M.players[i]; if (q.team !== opp || q.frz > 0) continue; var d = M.owner === q.i ? -1 : dist(q.x, q.y, M.ball.x, M.ball.y); if (d < bd) { bd = d; best = q; } }
      if (best) { best.frz = FX_T.freeze; best.tk = 0; best.chg = 0; if (M.owner === best.i) { M.owner = -1; M.ball.vx = Math.cos(best.a) * 3; M.ball.vy = Math.sin(best.a) * 3; } e.v = best.i; }
    }
    else if (t === 'big') { M.gwK[p.team] = 6.4; M.gwT[p.team] = FX_T.big; e.g = p.team; }      // the goal I attack grows
    else if (t === 'small') { M.gwK[opp] = 2.5; M.gwT[opp] = FX_T.small; e.g = opp; }           // the goal I defend shrinks
    else if (t === 'ice') M.ice = FX_T.ice;
    else if (t === 'bomb') { M.bomb = FX_T.bomb; M.ball.fire = 0; }
    else if (t === 'tornado') { var ang = M.rand() * TAU; M.tor = { x: W / 2 + (M.rand() - 0.5) * 4, y: L / 2 + (M.rand() - 0.5) * 6, vx: Math.cos(ang) * 1.6, vy: Math.sin(ang) * 1.6, t: FX_T.tornado }; }
    ev(M, e);
  }
  function knock(M, q, dx, dy, pow, ko) {
    if (q.gh > 0) return; // q flies away along (dx,dy) and lies down
    var d = Math.sqrt(dx * dx + dy * dy) || 1;
    q.kvx = dx / d * pow; q.kvy = dy / d * pow; q.ko = Math.max(q.ko, ko); q.tk = 0; q.chg = 0; q.cut = 0;
    if (M.owner === q.i) { M.owner = -1; M.ball.vx = dx / d * pow * 0.6; M.ball.vy = dy / d * pow * 0.6; }
  }
  function magicStep(M, dt) {
    var P = M.players, b = M.ball, i, g;
    for (g = 0; g < 2; g++) {
      if (M.gwT[g] > 0) { M.gwT[g] -= dt; if (M.gwT[g] <= 0) ev(M, { k: 'gwend', g: g }); }
      var tgt = M.gwT[g] > 0 ? M.gwK[g] : GW; M.gw[g] += (tgt - M.gw[g]) * Math.min(1, dt * 3);
      if (Math.abs(M.gw[g] - GW) < 0.002) M.gw[g] = GW;
    }
    if (M.ice > 0) { M.ice -= dt; if (M.ice <= 0) { M.ice = 0; ev(M, { k: 'iceend' }); } }
    if (M.bomb > 0) {
      M.bomb -= dt;
      if (M.bomb <= 0) { // boom: everybody close flies away
        M.bomb = 0; ev(M, { k: 'boom', x: b.x, y: b.y });
        for (i = 0; i < 4; i++) { var q = P[i], d = dist(q.x, q.y, b.x, b.y); if (d < 2.6) knock(M, q, (q.x - b.x) || 0.1, q.y - b.y, 11 * (1 - d / 3.2), 1.8); }
        var ba = M.rand() * TAU; M.owner = -1; b.vx = Math.cos(ba) * 9; b.vy = Math.sin(ba) * 9; b.vz = 7; b.cv = null;
      }
    }
    if (M.tor) {
      var T = M.tor; T.t -= dt;
      T.vx += (M.rand() - 0.5) * 6 * dt; T.vy += (M.rand() - 0.5) * 6 * dt;
      var ts = Math.sqrt(T.vx * T.vx + T.vy * T.vy) || 1; T.vx = T.vx / ts * 1.8; T.vy = T.vy / ts * 1.8;
      T.x += T.vx * dt; T.y += T.vy * dt;
      if (T.x < 2 || T.x > W - 2) T.vx = -T.vx; if (T.y < 3 || T.y > L - 3) T.vy = -T.vy;
      T.x = Math.max(2, Math.min(W - 2, T.x)); T.y = Math.max(3, Math.min(L - 3, T.y));
      for (i = 0; i < 4; i++) {
        var p = P[i], dx = p.x - T.x, dy = p.y - T.y, dd = Math.sqrt(dx * dx + dy * dy);
        if (dd < 2.1 && dd > 0.01) { var f = (1 - dd / 2.1); p.x += (-dy / dd * 3.4 - dx / dd * 0.9) * f * dt; p.y += (dx / dd * 3.4 - dy / dd * 0.9) * f * dt; p.a = wrap(p.a + 4 * f * dt); clampP(p); }
      }
      var bdx = b.x - T.x, bdy = b.y - T.y, bd2 = Math.sqrt(bdx * bdx + bdy * bdy);
      if (bd2 < 2.3 && bd2 > 0.01) { if (M.owner >= 0 && bd2 < 1.3) M.owner = -1; if (M.owner < 0) { var ff = (1 - bd2 / 2.3); b.vx += (-bdy / bd2 * 22 - bdx / bd2 * 5) * ff * dt; b.vy += (bdx / bd2 * 22 - bdy / bd2 * 5) * ff * dt; b.vz += (16 - b.vz * 3) * ff * dt * 2; } }
      if (T.t <= 0) { M.tor = null; ev(M, { k: 'torend' }); }
    }
    if (!M.magic) return;
    for (i = M.orbs.length - 1; i >= 0; i--) {
      var o = M.orbs[i]; o.life -= dt;
      if (o.life <= 0) { M.orbs.splice(i, 1); ev(M, { k: 'orbgone', id: o.id, x: o.x, y: o.y }); continue; }
      for (var j = 0; j < 4; j++) { var pj = P[j]; if (down(pj)) continue; if (dist(pj.x, pj.y, o.x, o.y) < rad(pj) + 0.42) { M.orbs.splice(i, 1); pickOrb(M, pj, o); break; } }
    }
    M.orbT -= dt;
    if (M.orbT <= 0) { M.orbT = 6 + M.rand() * 4; if (M.orbs.length < 2) spawnOrb(M); }
  }

  // ---- simulation ----
  function step(M, dt) {
    if (M.over) return;
    M.t += dt; M.k++;
    var P = M.players, b = M.ball, i, p;
    for (i = 0; i < 4; i++) { p = P[i]; if (p.bot && M.phase !== 'end') botThink(M, p, dt); }
    if (M.phase === 'kick') { // countdown: players may turn on the spot
      for (i = 0; i < 4; i++) { p = P[i]; if (p.js) { if (p.ja != null) p.a = wrap(p.a + Math.max(-STICK * dt, Math.min(STICK * dt, wrap(p.ja - p.a)))); } else p.a = wrap(p.a + ((p.r ? 1 : 0) - (p.l ? 1 : 0)) * TURN * dt); p.act = null; p.chg = 0; p.shWas = p.sh; }
      M.pt -= dt; if (M.pt <= 0) { M.phase = 'play'; ev(M, { k: 'go' }); }
      return;
    }
    if (M.phase === 'goal') {
      M.pt -= dt; moveBallFree(M, dt, true);
      for (i = 0; i < 4; i++) { p = P[i]; p.vx *= Math.exp(-4 * dt); p.vy *= Math.exp(-4 * dt); p.kvx *= Math.exp(-3 * dt); p.kvy *= Math.exp(-3 * dt); p.x += (p.vx + p.kvx) * dt; p.y += (p.vy + p.kvy) * dt; clampP(p); p.shWas = p.sh; p.chg = 0; if (p.ko > 0) p.ko -= dt; if (p.frz > 0) p.frz -= dt; }
      if (M.pt <= 0) { if (M.endAfter) end(M); else kickoff(M, M.kickTeam); }
      return;
    }
    M.clock -= dt;
    if (M.clock <= 0) {
      if (M.score[0] === M.score[1] && !M.golden) { M.golden = true; M.clock = GOLDEN; ev(M, { k: 'golden' }); }
      else { M.clock = 0; end(M); return; }
    }
    magicStep(M, dt);
    if (M.owner >= 0) M.poss[P[M.owner].team] += dt;
    var ice = M.ice > 0, slick = M.A.slick || 0;
    // players
    for (i = 0; i < 4; i++) {
      p = P[i];
      if (p.tk > 0) p.tk -= dt; if (p.tkcd > 0) p.tkcd -= dt; if (p.stun > 0) p.stun -= dt; if (p.kcd > 0) p.kcd -= dt;
      if (p.cut > 0) p.cut -= dt; if (p.cutcd > 0) p.cutcd -= dt; if (p.evade > 0) p.evade -= dt;
      if (p.spd > 0) p.spd -= dt; if (p.fire > 0) p.fire -= dt; if (p.mag > 0) p.mag -= dt; if (p.big > 0) p.big -= dt;
      if (p.gh > 0) { p.gh -= dt; p.evade = Math.max(p.evade, 0.05); if (p.gh <= 0) ev(M, { k: 'ghend', p: i, x: p.x, y: p.y }); } if (p.cv > 0) p.cv -= dt; if (p.call > 0) p.call -= dt; if (p.en < 1) gain(M, p, 0.012 * dt);
      if (p.frz > 0) { p.frz -= dt; if (p.frz <= 0) ev(M, { k: 'thaw', p: i, x: p.x, y: p.y }); }
      if (p.ko > 0) p.ko -= dt;
      var dn = down(p);
      // shoot: hold to charge, release to kick
      if (!dn && p.sh) p.chg = Math.min(CHG_T * 1.6, p.chg + dt);
      if (!p.sh && p.shWas && !dn && p.chg > 0) { p.act = 's'; p.actT = BUF; p.pow = p.chg / CHG_T; p.chg = 0; }
      if (dn) p.chg = 0;
      p.shWas = p.sh;
      if (dn) { p.act = null; p.da = 0; }
      else if (p.act) { if (doAct(M, p)) p.act = null; else { p.actT -= dt; if (p.actT <= 0) p.act = null; } }
      // facing
      var turn = ((p.r ? 1 : 0) - (p.l ? 1 : 0)) * TURN * (p.tn || 1) * (p.stop ? STOP_TURN : 1) * (p.stun > 0 ? 0.6 : 1);
      var jd = 0; if (p.js && p.cut <= 0) { jd = p.ja == null ? 0 : wrap(p.ja - p.a); turn = Math.max(-1, Math.min(1, jd / (STICK * dt * (p.tn || 1)))) * STICK * (p.tn || 1) * (p.stun > 0 ? 0.6 : 1); }
      if (p.cut > 0) turn = p.cutD * CUT_ANG / CUT_T; if (p.da > 0) turn = 0;
      if (p.tk <= 0 && !dn) p.a = wrap(p.a + turn * dt);
      // speed
      var spr = !dn && p.run && !p.stop && p.tk <= 0 && (p.spd > 0 || p.st > 0.03);
      p.sprinting = spr ? 1 : 0;
      if (spr && p.spd <= 0) p.st = Math.max(0, p.st - STAM_USE * (p.sm || 1) * dt); else if (!spr) p.st = Math.min(1, p.st + STAM_REG * dt * (p.stop ? 1.6 : 1));
      var base = M.owner === i ? RUN_BALL : RUN, sp;
      if (dn || p.stun > 0) sp = 0;
      else if (p.da > 0) sp = 17;
      else if (p.tk > 0) sp = TACK_V;
      else if (p.stop && p.cut <= 0) sp = 0;
      else sp = base * (p.sp || 1) * (spr ? SPRINT : 1) * (p.spd > 0 ? 1.18 : 1) * (p.gh > 0 ? 1.13 : 1) * (p.big > 0 ? 0.94 : 1) * ((p.js ? Math.abs(jd) > 0.35 : p.l !== p.r) && p.cut <= 0 ? 0.76 : 1) * (p.cut > 0 ? 1.3 : 1) * (p.sh && p.chg > 0.1 ? 0.82 : 1) * 1;
      if (sp > 0 && M.A.pad && p.tk <= 0) { var pd = onPad(M, p.x, p.y); if (pd && Math.sin(p.a) * pd > 0.35) sp *= 1.38; }
      var dvx = Math.cos(p.a) * sp, dvy = Math.sin(p.a) * sp;
      if (ice && p.tk <= 0) { var kk = 1 - Math.exp(-1.5 * dt); p.vx += (dvx - p.vx) * kk; p.vy += (dvy - p.vy) * kk; }
      else if (slick && p.tk <= 0) { var k3 = 1 - Math.exp(-5.5 * dt); p.vx += (dvx - p.vx) * k3; p.vy += (dvy - p.vy) * k3; }
      else if (p.stop && !dn) { var k2 = 1 - Math.exp(-10 * dt); p.vx += (dvx - p.vx) * k2; p.vy += (dvy - p.vy) * k2; }
      else { p.vx = dvx; p.vy = dvy; }
      p.kvx *= Math.exp(-3.2 * dt); p.kvy *= Math.exp(-3.2 * dt);
      p.x += (p.vx + p.kvx) * dt; p.y += (p.vy + p.kvy) * dt; clampP(p); if (M.A.bump) bumpP(M, p);
      if (p.da > 0) { p.da -= dt; for (var z = 0; z < 4; z++) { var vq = P[z]; if (vq.team !== p.team && vq.ko <= 0 && dist(vq.x, vq.y, p.x, p.y) < 1.5) { knock(M, vq, vq.x - p.x + p.vx * 0.1, vq.y - p.y + p.vy * 0.1, 8, 1.3); ev(M, { k: 'ram', p: i, v: z, x: vq.x, y: vq.y }); } } }
      if (dn && M.owner === i) M.owner = -1;
    }
    // bodies: push apart; a slide into the ball carrier wins the ball (unless he just cut away, or he is a giant)
    for (i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) {
      var A = P[i], B = P[j], dx = B.x - A.x, dy = B.y - A.y, d = Math.sqrt(dx * dx + dy * dy) || 0.001, min = rad(A) + rad(B);
      if (A.gh > 0 || B.gh > 0) continue;
      if (d < min + (A.tk > 0 || B.tk > 0 ? 0.25 : 0) && A.team !== B.team) {
        var T = A.tk > 0 && M.owner === B.i ? A : B.tk > 0 && M.owner === A.i ? B : null;
        if (T) {
          var V = T === A ? B : A;
          if (V.evade > 0 || V.big > 0) { // dodged!
            T.tk = 0; T.stun = 0.45; V.evade = 0; gain(M, V, 0.2); ev(M, { k: 'dodge', p: V.i, v: T.i, x: V.x, y: V.y, g: V.big > 0 ? 1 : 0 });
          } else { M.owner = -1; gain(M, T, 0.2); T.st2.wins++; V.stun = STUN; V.kcd = 0.5; V.chg = 0; M.last = T.i; var ta = safeA(T, T.a); b.vx = Math.cos(ta) * 7 + (M.rand() - 0.5) * 2; b.vy = Math.sin(ta) * 7 + (M.rand() - 0.5) * 2; b.vz = 1.5; T.kcd = 0.12; ev(M, { k: 'tackle', p: T.i, v: V.i, x: V.x, y: V.y }); }
        }
      }
      if (d < min) {
        if (A.team !== B.team && (A.big > 0) !== (B.big > 0)) { var gi = A.big > 0 ? A : B, sm = gi === A ? B : A; if (sm.ko <= 0 && sm.kvx * sm.kvx + sm.kvy * sm.kvy < 4) { knock(M, sm, sm.x - gi.x, sm.y - gi.y, 5, 0.6); ev(M, { k: 'ram', p: gi.i, v: sm.i, x: sm.x, y: sm.y }); } }
        var wa = A.big > 0 && !(B.big > 0) ? 0.15 : B.big > 0 && !(A.big > 0) ? 0.85 : 0.5; // a giant barely moves
        var o = (min - d), ux = dx / d, uy = dy / d; A.x -= ux * o * wa; A.y -= uy * o * wa; B.x += ux * o * (1 - wa); B.y += uy * o * (1 - wa); clampP(A); clampP(B);
      }
    }
    // ball
    if (M.owner >= 0) {
      p = P[M.owner];
      var reach = rad(p) + BR + 0.04 + (p.sprinting ? 0.12 : 0);
      b.x = p.x + Math.cos(p.a) * reach; b.y = p.y + Math.sin(p.a) * reach; b.vx = p.vx; b.vy = p.vy; b.z = 0; b.vz = 0; b.fire = 0; b.cv = null;
      b.x = Math.max(BR, Math.min(W - BR, b.x)); b.y = Math.max(BR, Math.min(L - BR, b.y));
    } else if (!held(M)) moveBallFree(M, dt, false);
    keepers(M, dt);
  }
  function clampP(p) {
    p.x = Math.max(PR, Math.min(W - PR, p.x)); p.y = Math.max(PR, Math.min(L - PR, p.y));
  }
  // ---- goalkeepers ----
  function held(M) { return M.gk[0].hold > 0 ? M.gk[0] : M.gk[1].hold > 0 ? M.gk[1] : null; }
  function grab(M, k, o) { var b = M.ball; k.hold = 1.05; k.dv = Math.min(k.dv, 0.25); M.owner = -1; M.passTo = -1; b.vx = b.vy = b.vz = 0; b.fire = 0; b.cv = null; k.saves++; M.lastPass = -1; o.k = 'save'; o.g = k.t; o.c = 1; o.x = b.x; o.y = b.y; ev(M, o); }
  function keepers(M, dt) {
    var b = M.ball, P = M.players;
    for (var t = 0; t < 2; t++) {
      var k = M.gk[t], f = t ? 1 : -1, line = t ? 0 : L, gw = M.gw[1 - t] || GW, i, q; // team 0 keeps the bottom goal (gw[1])
      if (k.cd > 0) k.cd -= dt; if (k.frz > 0) { k.frz -= dt; k.vx = 0; continue; } if (k.ko > 0) { k.ko -= dt; k.vx = 0; continue; }
      if (k.hold > 0) { // hands on the ball, then a throw to the free mate
        k.hold -= dt; k.dv = Math.max(0, k.dv - dt); k.vx = 0; b.x = k.x; b.y = k.y + f * 0.42; b.z = 0.95; b.vx = b.vy = b.vz = 0;
        if (k.hold <= 0) {
          k.hold = 0; k.cd = 0.5; var best = null, bs = -1e9;
          for (i = 0; i < 4; i++) { q = P[i]; if (q.team !== t || down(q)) continue; var o1 = 99; for (var j = 0; j < 4; j++) if (P[j].team !== t && !down(P[j])) o1 = Math.min(o1, dist(q.x, q.y, P[j].x, P[j].y)); var sc = Math.min(o1, 5) - Math.abs(dist(q.x, q.y, k.x, k.y) - 7) * 0.25; if (sc > bs) { bs = sc; best = q; } }
          var g = GRAV * (M.A.g || 1), vz = 5.6 * Math.sqrt(M.A.g || 1), T = 2 * vz / g + 0.12, tx = W / 2, ty = k.y + f * 7; if (best) { tx = Math.max(0.8, Math.min(W - 0.8, best.x + best.vx * T)); ty = Math.max(0.8, Math.min(L - 0.8, best.y + best.vy * T)); }
          b.vx = (tx - b.x) / T; b.vy = (ty - b.y) / T; b.vz = vz; M.last = -1; M.passTo = best ? best.i : -1; M.px = tx; M.py = ty; M.free = 0.3; ev(M, { k: 'throw', g: t, x: b.x, y: b.y });
        }
        continue;
      }
      // read the ball: where will it cross the line? A bounce or a bend on the way fools him
      var to = M.owner < 0 && b.vy * -f > 4.5, T2 = to ? (line - b.y) / b.vy : 9, px = b.x + b.vx * T2, shot = to && T2 > 0 && T2 < 0.95 && Math.abs(px - W / 2) < gw / 2 + 0.35;
      if (shot) { if (k.rt < 0) { k.rt = 0; k.rr = (M.rand() - 0.35) * 0.12; } k.rt += dt; } else k.rt = -1;
      if (k.dv > 0) { k.dv -= dt; if (k.dv > 0.25) k.vx = k.dx * k.ds; else k.vx *= Math.exp(-9 * dt); }
      else if (shot && k.rt > [0.31, 0.25, 0.21, 0.17][k.lvl] + k.rr && T2 < 0.5 && Math.abs(px - k.x) > 0.4) { k.dv = 0.62; k.dx = px > k.x ? 1 : -1; k.ds = Math.min([4.6, 5.2, 5.8, 6.4][k.lvl], Math.abs(px - k.x) / Math.max(0.09, T2)); k.vx = k.dx * k.ds; ev(M, { k: 'dive', g: t, d: k.dx, x: k.x, y: k.y }); }
      else {
        var dg = dist(b.x, b.y, W / 2, line), tx2 = W / 2 + (b.x - W / 2) * Math.min(1, 1.9 / Math.max(1.9, dg)), m = Math.max(0.2, gw / 2 - 0.4); tx2 = Math.max(W / 2 - m, Math.min(W / 2 + m, tx2));
        if (shot && k.rt > 0.15) tx2 = px; k.vx = Math.max(-2.9, Math.min(2.9, (tx2 - k.x) * 9));
      }
      k.x = Math.max(W / 2 - gw / 2 - 0.2, Math.min(W / 2 + gw / 2 + 0.2, k.x + k.vx * dt));
      // a striker who brings the ball to his feet loses it, unless he cuts past, rams or is a giant
      if (M.owner >= 0 && k.cd <= 0) { q = P[M.owner]; if (q.team !== t && dist(b.x, b.y, k.x, k.y) < 0.95) { if (q.evade > 0 || q.big > 0 || q.da > 0) { k.cd = 0.7; if (q.big > 0 || q.da > 0) k.ko = 1.2; else k.dv = 0.4, k.dx = b.x > k.x ? -1 : 1, k.ds = 3; ev(M, { k: 'dodge', p: q.i, x: q.x, y: q.y, gk: 1 }); } else { q.stun = 0.35; q.chg = 0; grab(M, k, { sm: 1 }); } } }
    }
  }
  function keeperHit(M, k) { // called on every small step of a loose ball
    var b = M.ball, f = k.t ? 1 : -1; if (k.cd > 0 || k.frz > 0 || k.ko > 0 || k.hold > 0) return;
    var dive = k.dv > 0.12, cx = k.x + (dive ? k.dx * 0.35 : 0), r = (dive ? 0.7 : 0.48) - (b.z > 1.2 ? 0.3 : 0); if (Math.abs(b.y - k.y) > 0.42 || Math.abs(b.x - cx) > r || b.z > 1.95) return;
    var sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy), tow = b.vy * -f > 0; if (!tow && sp > 5) return;
    if (b.fire) { k.ko = 1.6; k.cd = 1; ev(M, { k: 'burn', g: k.t, x: k.x, y: k.y }); b.vx *= 0.9; b.vy *= 0.9; return; }
    var by = M.last >= 0 && M.players[M.last].team !== k.t; k.cd = 0.3;
    if (sp < (dive ? 11 : 16)) { grab(M, k, { s: Math.round(sp) }); }
    else { b.vy = f * (2.5 + sp * 0.16); b.vx = (b.x - k.x) * 5 + (dive ? k.dx * 3.5 : (M.rand() - 0.5) * 6); b.vz = 3 + M.rand() * 2.5; b.cv = null; k.saves++; M.sh = -1; M.rb = -9; ev(M, { k: 'save', g: k.t, x: b.x, y: b.y, z: b.z, s: Math.round(sp) }); }
    if (by) for (var i = 0; i < 4; i++) if (M.players[i].team === k.t) gain(M, M.players[i], 0.08);
  }
  function onPad(M, x, y) { for (var i = 0; i < M.A.pad.length; i++) { var q = M.A.pad[i]; if (x > q[0] && x < q[0] + q[2] && y > q[1] && y < q[1] + q[3]) return q[4]; } return 0; }
  function bumpP(M, p) { for (var i = 0; i < M.A.bump.length; i++) { var q = M.A.bump[i], dx = p.x - q[0], dy = p.y - q[1], d = Math.sqrt(dx * dx + dy * dy) || 0.01, m = BUMP_R + rad(p) * 0.8; if (d < m) { p.x = q[0] + dx / d * m; p.y = q[1] + dy / d * m; clampP(p); } } }
  function moveBallFree(M, dt, inGoal) {
    var b = M.ball, P = M.players, sub = Math.max(1, Math.ceil(Math.sqrt(b.vx * b.vx + b.vy * b.vy) * dt / 0.15)), h = dt / sub, fr = M.ice > 0 ? 0.35 : M.A.slick ? 0.5 : 1, G = GRAV * (M.A.g || 1);
    for (var s = 0; s < sub; s++) {
      var spd = Math.sqrt(b.vx * b.vx + b.vy * b.vy), fly = b.z > 0.03 || b.vz > 0.5;
      if (spd > 0) { var nsp = fly ? spd * Math.exp(-0.14 * h) : Math.max(0, spd * Math.exp(-0.5 * h * fr) - 2.2 * h * fr); b.vx *= nsp / spd; b.vy *= nsp / spd; }
      if (b.fire && spd < 6) b.fire = 0; if (M.free > 0) M.free -= h;
      if (b.cv) { // curve shot: steer towards the corner
        b.cv.t -= h; var ca = Math.atan2(b.cv.y - b.y, b.cv.x - b.x), va = Math.atan2(b.vy, b.vx), cd = wrap(ca - va); if (b.cv.t <= 0 || Math.abs(cd) > 1.9) b.cv = null; else { va += Math.max(-4.6 * h, Math.min(4.6 * h, cd)); b.vx = Math.cos(va) * spd; b.vy = Math.sin(va) * spd; }
      }
      b.vz -= (b.fire ? 0.35 : 1) * G * h; b.z += b.vz * h;
      if (b.z <= 0) { b.z = 0; if (b.vz < -1.6) { if (b.vz < -3.5) ev(M, { k: 'bounce', x: b.x, y: b.y, s: Math.round(-b.vz) }); b.vz = -b.vz * 0.52; } else b.vz = 0; }
      if (b.z > 5.2 && b.vz > 0) b.vz = 0;
      // magnet: a loose ball curves to the player who has it
      if (!inGoal && spd < 16) for (var m = 0; m < 4; m++) { var pm = P[m]; if (pm.mag > 0 && !down(pm)) { var mx = pm.x - b.x, my = pm.y - b.y, md = Math.sqrt(mx * mx + my * my); if (md < 6 && md > 0.3) { b.vx += mx / md * 20 * h; b.vy += my / md * 20 * h; } } }
      if (!inGoal && M.A.pad && !fly) { var pd = onPad(M, b.x, b.y); if (pd && b.vy * pd < 15) b.vy += pd * 16 * h; }
      b.x += b.vx * h; b.y += b.vy * h;
      if (inGoal) { // rolling into the net
        var top = b.y < L / 2, gw = M.gw[top ? 0 : 1], back = top ? -GD + BR : L + GD - BR, ins = top ? b.y < 0 : b.y > L;
        if (top ? b.y < back : b.y > back) { b.y = back; b.vy = -b.vy * 0.2; b.vx *= 0.6; }
        if (ins && b.z > GH - BR * 2) { b.z = GH - BR * 2; b.vz = -Math.abs(b.vz) * 0.2; }
        var lx = W / 2 - gw / 2 + BR, rx = W / 2 + gw / 2 - BR;
        if (ins && (b.x < lx || b.x > rx)) { b.x = Math.max(lx, Math.min(rx, b.x)); b.vx = -b.vx * 0.3; }
        continue;
      }
      if (M.A.bump) for (var u = 0; u < M.A.bump.length; u++) { var bq = M.A.bump[u], ux = b.x - bq[0], uy = b.y - bq[1], ud = Math.sqrt(ux * ux + uy * uy) || 0.01;
        if (ud < BUMP_R + BR && b.z < 1.4) { ux /= ud; uy /= ud; var un = b.vx * ux + b.vy * uy; b.x = bq[0] + ux * (BUMP_R + BR + 0.02); b.y = bq[1] + uy * (BUMP_R + BR + 0.02);
          if (un < 0) { b.vx -= 2 * un * ux; b.vy -= 2 * un * uy; var us = Math.sqrt(b.vx * b.vx + b.vy * b.vy) || 1, ns = Math.min(20, Math.max(12, us * 1.25)); b.vx *= ns / us; b.vy *= ns / us; b.cv = null; M.rb = M.t; ev(M, { k: 'bump', x: b.x, y: b.y, i: u }); } } }
      var mouthT = Math.abs(b.x - W / 2) < M.gw[0] / 2 - BR * 0.4, mouthB = Math.abs(b.x - W / 2) < M.gw[1] / 2 - BR * 0.4, bh = b.z + BR;
      if (b.x < BR) { b.x = BR; b.vx = Math.abs(b.vx) * 0.8; wallEv(M); }
      if (b.x > W - BR) { b.x = W - BR; b.vx = -Math.abs(b.vx) * 0.8; wallEv(M); }
      if (b.y < BR && b.vy < 0) { if (!mouthT || bh > GH + 0.2) { b.y = BR; b.vy = -b.vy * 0.8; wallEv(M); } else if (bh > GH - 0.16) bar(M, 0, BR); }
      if (b.y > L - BR && b.vy > 0) { if (!mouthB || bh > GH + 0.2) { b.y = L - BR; b.vy = -b.vy * 0.8; wallEv(M); } else if (bh > GH - 0.16) bar(M, L, L - BR); }
      // posts
      if (b.z < GH) for (var q = 0; q < 4; q++) {
        var gw2 = M.gw[q < 2 ? 0 : 1], px = W / 2 + (q & 1 ? 1 : -1) * gw2 / 2, py = q < 2 ? 0 : L, dx = b.x - px, dy = b.y - py, d = Math.sqrt(dx * dx + dy * dy);
        if (d < BR + POST && d > 0) { var nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; b.x = px + nx * (BR + POST); b.y = py + ny * (BR + POST); if (vn < 0) { b.vx -= 1.75 * vn * nx; b.vy -= 1.75 * vn * ny; b.cv = null; M.rb = M.t; ev(M, { k: 'post', x: px, y: py, z: b.z }); } }
      }
      if (b.y < 0 && mouthT) return goal(M, 0);
      if (b.y > L && mouthB) return goal(M, 1);
      keeperHit(M, M.gk[b.y < L / 2 ? 1 : 0]); if (held(M)) return;
      // players: trap the ball, or block a hard shot
      for (var i = 0; i < 4; i++) {
        var p = P[i];
        if (p.stun > 0 || p.kcd > 0 || p.ko > 0 || b.z > (p.big > 0 ? 2.6 : M.last >= 0 && P[M.last].team !== p.team ? REACH_H + 0.2 : REACH_H)) continue;
        var ddx = b.x - p.x, ddy = b.y - p.y, dd = Math.sqrt(ddx * ddx + ddy * ddy), opp = M.last >= 0 && P[M.last].team !== p.team;
        if (opp && M.free > 0) continue; // a chip starts over the closest boot
        if (dd > rad(p) + BR + (opp ? 0.42 : 0.1)) continue; // defenders reach a bit further for shots
        var nx2 = ddx / (dd || 1), ny2 = ddy / (dd || 1), vn2 = b.vx * nx2 + b.vy * ny2;
        if (b.fire && opp) { // a fire shot blasts the player away
          var bs = Math.sqrt(b.vx * b.vx + b.vy * b.vy) || 1;
          knock(M, p, b.vx / bs, b.vy / bs, 9.5, 1.8); p.kcd = 0.6; b.vx *= 0.82; b.vy *= 0.82; b.vz = 1.2; if (b.fire > 1) b.fire = 0; else b.fire = 2;
          ev(M, { k: 'burn', p: i, x: p.x, y: p.y }); continue;
        }
        if (p.frz > 0) { if (vn2 < 0) { b.vx -= 1.8 * vn2 * nx2; b.vy -= 1.8 * vn2 * ny2; ev(M, { k: 'block', p: i, x: b.x, y: b.y, ice: 1 }); } b.x = p.x + nx2 * (rad(p) + BR + 0.1); b.y = p.y + ny2 * (rad(p) + BR + 0.1); continue; }
        var rx2 = b.vx - p.vx, ry2 = b.vy - p.vy, rel = Math.sqrt(rx2 * rx2 + ry2 * ry2);
        if (p.tk > 0) { // a slide pokes a loose ball forward
          var pa = safeA(p, p.a); b.vx = Math.cos(pa) * 8.5; b.vy = Math.sin(pa) * 8.5; b.vz = 1.5; b.cv = null; M.last = p.i; p.kcd = 0.15; b.fire = 0; ev(M, { k: 'poke', p: i, x: b.x, y: b.y }); continue;
        }
        if (rel < (M.passTo === i ? 18 : p.big > 0 ? 18 : p.mag > 0 ? 18 : 13.2)) {
          if (M.owner !== i) { trapped(M, p); M.owner = i; M.last = i; M.passTo = -1; b.fire = 0; ev(M, { k: 'trap', p: i, x: b.x, y: b.y, s: Math.round(rel), z: b.z }); }
          return;
        }
        if (vn2 < 0) { b.vx = (b.vx - 2 * vn2 * nx2) * 0.45 + p.vx * 0.3; b.vy = (b.vy - 2 * vn2 * ny2) * 0.45 + p.vy * 0.3; M.last = i; p.kcd = 0.14; b.fire = 0; b.cv = null; b.vz = Math.abs(b.vz) * 0.4 + 2; if (opp) { gain(M, p, 0.14); p.st2.blocks++; } ev(M, { k: 'block', p: i, x: b.x, y: b.y, z: b.z }); }
        b.x = p.x + nx2 * (rad(p) + BR + 0.1); b.y = p.y + ny2 * (rad(p) + BR + 0.1);
      }
    }
  }
  function bar(M, y, by) { var b = M.ball; b.y = by; b.vy = -b.vy * 0.62; b.vz = b.z + BR > GH ? Math.abs(b.vz) * 0.5 + 2 : -Math.abs(b.vz) * 0.5; b.cv = null; M.rb = M.t; ev(M, { k: 'post', bar: 1, x: b.x, y: y, z: GH }); }
  function trapped(M, p) { // who gets energy when the ball is controlled
    var l = M.last >= 0 ? M.players[M.last] : null;
    if (M.lastPass >= 0 && M.lastPass !== p.i && M.t - M.passT < 3 && l && l.i === M.lastPass && l.team === p.team) { l.st2.pass++; gain(M, l, 0.12); gain(M, p, 0.08); if (M.t - M.rb < 2) { gain(M, l, 0.12); ev(M, { k: 'oneTwo', p: l.i, x: p.x, y: p.y }); } }
    else if (l && l.team !== p.team) gain(M, p, 0.08);
    M.lastPass = -1;
  }
  function wallEv(M) { var b = M.ball, s = Math.sqrt(b.vx * b.vx + b.vy * b.vy); if (s > 2.5) ev(M, { k: 'wall', x: b.x, y: b.y, s: Math.round(s * 10) / 10, z: b.z }); if (b.cv) b.cv = null; M.rb = M.t; }
  function goal(M, team) {
    M.score[team]++;
    if (M.sh >= 0 && M.t - M.shT < 1.6 && M.players[M.sh].team === team && (M.last < 0 || M.players[M.last].team !== team)) M.last = M.sh;
    var by = M.last >= 0 ? M.players[M.last] : null, own = !!(by && by.team !== team), b = M.ball;
    if (by && !own) by.goals++;
    M.phase = 'goal'; M.pt = GOAL_T; M.kickTeam = 1 - team; M.owner = -1; M.bomb = 0; M.tor = null;
    var e = { k: 'goal', team: team, by: M.last, own: own, x: b.x, y: b.y, s: Math.round(Math.sqrt(b.vx * b.vx + b.vy * b.vy)) };
    if (b.fire) e.fire = 1; if (b.cv) e.cv = 1; e.z = b.z;
    if (!own && M.t - M.rb < 1.7) e.rb = 1;
    for (var i = 0; i < 4; i++) gain(M, M.players[i], M.players[i].team === team ? (i === M.last ? 0.2 : 0.1) : 0.25);
    b.cv = null; b.vx *= 0.55; b.vy *= 0.55; b.fire = 0;
    if (M.golden || (M.to && Math.max(M.score[0], M.score[1]) >= M.to)) M.endAfter = true;
    ev(M, e);
  }
  function end(M) { M.over = true; M.phase = 'end'; ev(M, { k: 'end', score: M.score.slice() }); }
  function stats(M) { return M.players.map(function (p) { var q = p.st2; return [p.goals, q.shots, q.pass, q.wins, q.blocks, q.sup]; }); }

  // ---- bots: same controls as a human ----
  function steer(p, tx, ty, tol) {
    var d = wrap(Math.atan2(ty - p.y, tx - p.x) - p.a); tol = tol || 0.12;
    p.l = d < -tol ? 1 : 0; p.r = d > tol ? 1 : 0; return d;
  }
  function laneClear(M, p, tx, ty) { // no opponent within reach of the straight line from the ball to (tx,ty)
    var x0 = M.ball.x, y0 = M.ball.y, dx = tx - x0, dy = ty - y0, L2 = dx * dx + dy * dy || 1;
    for (var i = 0; i < 4; i++) { var q = M.players[i]; if (q.team === p.team || down(q)) continue;
      var u = Math.max(0, Math.min(1, ((q.x - x0) * dx + (q.y - y0) * dy) / L2)), cx = x0 + dx * u - q.x, cy = y0 + dy * u - q.y;
      if (cx * cx + cy * cy < 1.0) return false; }
    return true;
  }
  function inCone(p, q, cone, range) { if (down(q)) return false; var d = dist(p.x, p.y, q.x, q.y); if (d > range) return false; return Math.abs(wrap(Math.atan2(q.y - p.y, q.x - p.x) - p.a)) < cone; }
  function shootHold(M, p, dur) { p.sh = 1; p.ai.rel = M.t + dur; }
  function nearestOrb(M, p) { var best = null, bd = 1e9; for (var i = 0; i < M.orbs.length; i++) { var o = M.orbs[i], d = dist(p.x, p.y, o.x, o.y); if (d < bd) { bd = d; best = o; } } return best; }
  function wantSuper(M, p, mine, o1, o2) {
    if (M.rand() > 0.25 + p.lvl * 0.2) return false;
    var t = HEROES[p.hero].su, G = goalOf(p.team), dG = dist(p.x, p.y, G.x, G.y), d1 = down(o1) ? 99 : dist(p.x, p.y, o1.x, o1.y), d2 = down(o2) ? 99 : dist(p.x, p.y, o2.x, o2.y), n = Math.min(d1, d2), ow = M.owner, theirs = ow >= 0 && M.players[ow].team !== p.team;
    if (t === 'meteor' || t === 'curve') return mine && dG < 13;
    if (t === 'ghost' || t === 'titan') return mine && n < 5;
    if (t === 'dash') return mine ? n < 4 && inCone(p, n === d1 ? o1 : o2, 0.7, 4) : theirs && inCone(p, M.players[ow], 0.35, 5);
    if (t === 'magnet') return theirs && dist(p.x, p.y, M.ball.x, M.ball.y) < 8;
    return t === 'frost' ? (d1 < 6 && d2 < 6) || (theirs && dist(p.x, p.y, M.players[ow].x, M.players[ow].y) < 5.5) : n < 4.5 && (theirs || mine || Math.max(d1, d2) < 5.2);
  }
  function botThink(M, p, dt) {
    var ai = p.ai, b = M.ball, P = M.players, mate = P[p.i ^ 2], o1 = P[(p.i + 1) % 4], o2 = P[(p.i + 3) % 4];
    if (p.sh && M.t >= ai.rel) { p.sh = 0; ai.t = Math.max(ai.t, 0.14); }   // release a charged shot
    p.stop = 0;
    if (down(p)) { p.l = p.r = 0; p.sh = 0; p.run = 0; return; }
    ai.t -= dt;
    if (ai.t <= 0 && M.phase === 'play' && !p.sh) {
      ai.t = [0.24, 0.15, 0.09, 0.06][p.lvl] + M.rand() * 0.06;
      var G = goalOf(p.team), H = homeOf(p.team), f = fwd(p.team), ow = M.owner, mine = ow === p.i, gw = M.gw[p.team];
      p.run = 0;
      if (p.en >= 1 && !p.act && wantSuper(M, p, mine, o1, o2)) { p.act = 'u'; p.actT = 0.05; }
      if (mine) {
        var dG = dist(p.x, p.y, G.x, G.y), ga = wrap(Math.atan2(G.y - p.y, G.x - p.x) - p.a);
        var pressd = inCone(p, o1, 0.8, 2.6) || inCone(p, o2, 0.8, 2.6);
        var mateOpen = !down(mate) && dist(mate.x, mate.y, o1.x, o1.y) > 2.5 && dist(mate.x, mate.y, o2.x, o2.y) > 2.5 && (mate.y - p.y) * f > -1;
        var gkp = M.gk[1 - p.team], aimX = G.x + (gkp.x > G.x ? -1 : 1) * gw * (0.2 + M.rand() * 0.2), range = 5 + p.lvl * 0.7 + (p.fire > 0 ? 4 : 0) + (gw > 5 ? 2.5 : 0);
        var hot = M.bomb > 0 && M.bomb < 2.6;
        if ((dG < range + 1 && Math.abs(ga) < 0.4 && (laneClear(M, p, aimX, G.y) || M.rand() < 0.12)) || (hot && Math.abs(ga) < 0.8)) shootHold(M, p, dG > 4.5 ? (M.rand() < 0.1 + p.lvl * 0.2 ? 0.57 + M.rand() * 0.14 : 0.2 + M.rand() * (M.rand() < 0.25 ? 0.62 : 0.36)) : 0.06 + M.rand() * 0.3);
        else if (p.call > 0 && !down(mate)) { p.call = 0; p.act = 'p'; p.actT = BUF; }
        else if ((pressd || hot) && mateOpen && M.rand() < 0.55 + p.lvl * 0.15) { p.act = 'p'; p.actT = BUF; }
        else if (mateOpen && dG > 6 && (mate.y - p.y) * f > 2 && M.rand() < 0.06 + p.lvl * 0.04) { p.act = 'p'; p.actT = BUF; }
        else if (dG < 3.5 && Math.abs(ga) < 0.9 && M.rand() < 0.25) shootHold(M, p, 0.08);
        // run at goal, swerving round a defender in front (or cutting past him)
        var tx = G.x + (p.x < W / 2 ? -1 : 1) * 0.8, ty = G.y;
        var blk = inCone(p, o1, 0.5, 3.2) ? o1 : inCone(p, o2, 0.5, 3.2) ? o2 : null;
        if (blk) {
          tx = blk.x + (blk.x > p.x ? -3 : 3); ty = blk.y + f * 1.5;
          if (p.cutcd <= 0 && !p.act && dist(p.x, p.y, blk.x, blk.y) < 2.1 && M.rand() < 0.25 + p.lvl * 0.15) { var side = wrap(Math.atan2(blk.y - p.y, blk.x - p.x) - p.a); p.act = side > 0 ? 'fl' : 'fr'; p.actT = BUF; }
        } else if (p.st > 0.45 && dG > 6) p.run = 1;
        ai.tx = tx; ai.ty = ty;
      } else if (ow < 0 && M.passTo === p.i) { // the ball is coming to me: go and meet it
        ai.tx = M.px; ai.ty = M.py; if (b.z < 0.6) { ai.tx = b.x + b.vx * 0.3; ai.ty = b.y + b.vy * 0.3; } if (dist(p.x, p.y, ai.tx, ai.ty) > 2) p.run = 1;
      } else if (ow >= 0 && P[ow].team === p.team) { // mate has it: get open ahead on the other lane
        ai.tx = mate.x < W / 2 ? W * 0.74 : W * 0.26; ai.ty = Math.max(2, Math.min(L - 2, mate.y + f * 4));
        var orb = M.orbs.length ? nearestOrb(M, p) : null; if (orb && dist(p.x, p.y, orb.x, orb.y) < 5) { ai.tx = orb.x; ai.ty = orb.y; }
      } else {
        var bx = b.x + b.vx * 0.35, by = b.y + b.vy * 0.35, dMe = dist(p.x, p.y, bx, by), dMate = down(mate) ? 99 : dist(mate.x, mate.y, bx, by);
        var chase = dMe <= dMate + (mate.bot ? 0 : 1.5);
        var orb2 = M.orbs.length ? nearestOrb(M, p) : null, od = orb2 ? dist(p.x, p.y, orb2.x, orb2.y) : 99;
        if (chase) {
          ai.tx = bx; ai.ty = by; if (dMe > 3.5 && p.st > 0.35) p.run = 1;
          if (od < 1.6) { ai.tx = orb2.x; ai.ty = orb2.y; }
          if (ow >= 0 && P[ow].team !== p.team && p.tkcd <= 0 && inCone(p, P[ow], 0.38, 2.2) && M.rand() < 0.45 + p.lvl * 0.2) { p.act = 't'; p.actT = 0.05; }
        } else if (orb2 && od < 4.5 && dist(b.x, b.y, H.x, H.y) > L * 0.45) { ai.tx = orb2.x; ai.ty = orb2.y; if (p.st > 0.5) p.run = 1; ai.keep = 0; }
        else if (dist(b.x, b.y, H.x, H.y) < L * 0.6) { // ball in my half: guard the goal mouth like a keeper
          var kd = dist(b.x, b.y, H.x, H.y) || 1; ai.tx = H.x + (b.x - H.x) / kd * 1.8; ai.ty = H.y + (b.y - H.y) / kd * 1.8; ai.ty = Math.max(1.1, Math.min(L - 1.1, ai.ty)); ai.keep = 1;
        } else { // cover: between the ball and my own goal
          ai.keep = 0; ai.tx = H.x + (b.x - H.x) * 0.45; ai.ty = H.y + (b.y - H.y) * 0.4;
        }
      }
    }
    // when close to the target, circle around it instead of overshooting
    var dd = dist(p.x, p.y, ai.tx, ai.ty);
    if (p.sh && M.owner === p.i) { var G2 = goalOf(p.team); steer(p, G2.x, G2.y, 0.05); }
    else if (dd < 0.7 && M.owner !== p.i) { var fb = wrap(Math.atan2(b.y - p.y, b.x - p.x) - p.a); p.r = fb >= 0 ? 1 : 0; p.l = fb < 0 ? 1 : 0; } // at the spot: keep turning to face the ball
    else steer(p, ai.tx, ai.ty, 0.1);
    // never run face-first into a wall for long
    var ahx = p.x + Math.cos(p.a) * 1.1, ahy = p.y + Math.sin(p.a) * 1.1;
    if (ahx < 0.3 || ahx > W - 0.3 || ahy < 0.3 || ahy > L - 0.3) { var c = wrap(Math.atan2(L / 2 - p.y, W / 2 - p.x) - p.a); p.l = c < 0 ? 1 : 0; p.r = c >= 0 ? 1 : 0; }
  }

  // ---- network snapshot ----
  var r2 = function (v) { return Math.round(v * 100); };
  function flags(q) {
    return (q.tk > 0 ? 1 : 0) | (q.stun > 0 ? 2 : 0) | (q.l ? 4 : 0) | (q.r ? 8 : 0) | (q.frz > 0 ? 16 : 0) | (q.ko > 0 ? 32 : 0) | (q.big > 0 ? 64 : 0) | (q.spd > 0 ? 128 : 0) |
      (q.fire > 0 ? 256 : 0) | (q.cut > 0 ? 512 : 0) | (q.mag > 0 ? 1024 : 0) | (q.sprinting ? 2048 : 0) | (q.stop ? 4096 : 0) | (q.sh && q.chg > 0 ? 8192 : 0) |
      (q.gh > 0 ? 16384 : 0) | (q.da > 0 ? 32768 : 0) | (q.cv > 0 ? 65536 : 0);
  }
  function snap(M) {
    var p = [];
    for (var i = 0; i < 4; i++) { var q = M.players[i]; p.push([r2(q.x), r2(q.y), Math.round(q.a * 1000), flags(q), Math.round(q.st * 100), Math.round(Math.min(1.6, q.chg / CHG_T) * 100), Math.round(q.en * 100)]); }
    var b = M.ball, s = { k: M.k, p: p, ph: M.phase, pt: Math.round(M.pt * 10), c: Math.round(M.clock * 10), g: M.golden ? 1 : 0, sc: M.score, o: M.owner, b: [r2(b.x), r2(b.y), r2(b.vx), r2(b.vy), Math.round(b.z * 100), b.fire ? 1 : b.cv ? 2 : 0] };
    if (M.magic) s.mg = 1;
    if (M.orbs.length) s.ob = M.orbs.map(function (o) { return [o.id, o.k, r2(o.x), r2(o.y), Math.round(o.life * 10)]; });
    if (M.gw[0] !== GW || M.gw[1] !== GW) s.gw = [r2(M.gw[0]), r2(M.gw[1])];
    if (M.ice > 0) s.ice = Math.round(M.ice * 10);
    if (M.bomb > 0) s.bm = Math.round(M.bomb * 10);
    s.gk = M.gk.map(function (k) { return [r2(k.x), (k.dv > 0 ? 1 : 0) | (k.hold > 0 ? 2 : 0) | (k.frz > 0 ? 4 : 0) | (k.ko > 0 ? 8 : 0) | (k.dx > 0 ? 16 : 0), r2(k.vx)]; });
    if (M.tor) s.tor = [r2(M.tor.x), r2(M.tor.y), Math.round(M.tor.t * 10)];
    return s;
  }

  var F = { V: 3, W: W, L: L, GW: GW, GD: GD, GH: GH, GOAL_T: GOAL_T, INTRO: INTRO, PERF0: PERF0, PERF1: PERF1, HEROES: HEROES, ARENAS: ARENAS, BUMP_R: BUMP_R, SU_T: SU_T, setHero: setHero, stats: stats, STICK: STICK, PR: PR, BR: BR, POST: POST, DUR: DUR, TURN: TURN, TACK_CD: TACK_CD, CUT_CD: CUT_CD, CHG_T: CHG_T, ORBS: ORBS, FX_T: FX_T,
    newMatch: newMatch, step: step, press: press, input: input, snap: snap, goalOf: goalOf, homeOf: homeOf, wrap: wrap };
  if (typeof module !== 'undefined' && module.exports) module.exports = F; else root.FUTSAL = F;
})(this);
