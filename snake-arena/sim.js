// Coil Clash simulation: shared by the browser (offline mode) and the Node server (online mode)
(function (root) {
  var WORLD = 2400, SEG = 9, SPEED = 165, BOOST = 330, TURN = 4.4, FOOD = 1000, CELL = 64;
  var COLORS = ['#ff5d5d', '#ffc94a', '#2fe0a8', '#45b8ff', '#a77bff', '#ff7fb2', '#ff9a3c', '#7ee8ff', '#b6ff4a', '#f2f2f2', '#ff4fd8', '#5dffb0'];
  var NAMES = ['Aziz', 'Malika', 'sardor_07', 'Jasur', 'Dilnoza', 'Bekzod', 'xX_Shadow_Xx', 'Kamila', 'Timur', 'nodira', 'Javohir', 'Sevara', 'Akmal99', 'Ulugbek', 'Madina', 'Otabek', 'Shahzod', 'Laylo', 'Abror', 'Nigora',
    'Alex', 'kevin', 'Lena', 'Max_pro', 'Anya', 'Dima', 'Sofia', 'TheKing', 'pro_gamer', 'Ivan', 'Mira', 'Leo', 'Nick', 'Zara', 'Emir', 'Ali', 'Omar', 'Yusuf', 'Ayaan', 'Elif',
    'snek', 'Doston', 'Bobur2011', 'Islom', 'Rustam', 'Farrux', 'Zuhra', 'Gulnoza', 'Sanjar', 'Mirjalol', 'killer_uz', 'noob123', 'Lucky', 'Ghost', 'Ninja', 'Dragon', 'Tiger', 'Wolf', 'Fox', 'ZeroCool',
    'Amir', 'Asel', 'Daniyar', 'Aruzhan', 'Murat', 'Baxtiyor', 'Shoxrux', 'Hilola', 'Komil', 'Nilufar'];
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function Sim(o) { o = o || {}; this.snakes = []; this.food = []; this.sid = 1; this.fid = 1; this.t = 0; this.minSnakes = o.minSnakes == null ? 14 : o.minSnakes; this.events = []; this.grid = new Map(); this.fa = []; this.fd = []; this.trackFood = !!o.trackFood; for (var i = 0; i < FOOD; i++) this.addFood(); }
  Sim.WORLD = WORLD;
  Sim.prototype.addFood = function (x, y, v, c) {
    if (x == null) { var a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * (WORLD - 40); x = Math.cos(a) * d; y = Math.sin(a) * d; }
    var f = { id: this.fid++, x: x, y: y, v: v || rnd(.6, 1.6), c: c == null ? (Math.random() * COLORS.length) | 0 : c }; this.food.push(f); if (this.trackFood) this.fa.push(f); return f;
  };
  Sim.prototype.spawn = function (name, skin, bot) {
    var x = 0, y = 0, ok = false;
    for (var k = 0; k < 30 && !ok; k++) { var a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * WORLD * .78; x = Math.cos(a) * d; y = Math.sin(a) * d; ok = true; for (var i = 0; i < this.snakes.length; i++) { var s = this.snakes[i]; if (Math.hypot(s.pts[0] - x, s.pts[1] - y) < 380) { ok = false; break; } } }
    var ang = Math.random() * 6.283, pts = [];
    for (var j = 0; j < 14; j++) pts.push(x - Math.cos(ang) * j * SEG, y - Math.sin(ang) * j * SEG);
    var s = { id: this.sid++, name: (name || NAMES[(Math.random() * NAMES.length) | 0]).slice(0, 16), skin: skin == null ? (Math.random() * 12) | 0 : skin, bot: !!bot, pts: pts, ang: ang, ta: ang, boost: false, mass: 10, r: 10, kills: 0, alive: true, dropT: 0, ai: { t: 0, skill: bot ? rnd(.55, 1) : 1, greed: Math.random() }, born: this.t };
    if (bot) { s.mass = Math.random() < .25 ? rnd(40, 160) : rnd(10, 45); var L2 = this.len(s); while (s.pts.length < L2 * 2) { var lx = s.pts[s.pts.length - 2], ly = s.pts[s.pts.length - 1]; s.pts.push(lx - Math.cos(ang) * SEG, ly - Math.sin(ang) * SEG); } }
    this.snakes.push(s); return s;
  };
  Sim.prototype.len = function (s) { return Math.floor(14 + s.mass * 1.15); };
  Sim.prototype.kill = function (s, by) {
    if (!s.alive) return; s.alive = false;
    var P = s.pts, n = P.length / 2, per = Math.max(.8, s.mass * .75 / Math.max(1, n / 2));
    for (var i = 0; i < n; i += 2) this.addFood(P[i * 2] + rnd(-8, 8), P[i * 2 + 1] + rnd(-8, 8), Math.min(per, 6), s.skin % COLORS.length);
    if (by) by.kills++;
    this.events.push({ t: 'die', id: s.id, by: by ? by.id : 0, byName: by ? by.name : '', mass: s.mass, kills: s.kills, x: P[0], y: P[1], skin: s.skin });
  };
  Sim.prototype.buildGrid = function () {
    var G = this.grid; G.clear();
    for (var i = 0; i < this.snakes.length; i++) { var s = this.snakes[i]; if (!s.alive) continue; var P = s.pts; for (var j = 6; j < P.length; j += 2) { var k = ((P[j] / CELL) | 0) * 100003 + ((P[j + 1] / CELL) | 0); var a = G.get(k); if (!a) G.set(k, a = []); a.push(s, j); } }
  };
  Sim.prototype.hitAt = function (x, y, r, me) {
    var cx = Math.floor(x / CELL), cy = Math.floor(y / CELL);
    for (var dx = -1; dx <= 1; dx++) for (var dy = -1; dy <= 1; dy++) { var a = this.grid.get((cx + dx) * 100003 + (cy + dy)); if (!a) continue; for (var i = 0; i < a.length; i += 2) { var s = a[i]; if (s === me) continue; var j = a[i + 1], ex = s.pts[j] - x, ey = s.pts[j + 1] - y, rr = r + s.r * .85; if (ex * ex + ey * ey < rr * rr) return s; } }
    return null;
  };
  Sim.prototype.botThink = function (s, dt) {
    var A = s.ai; A.t -= dt; var hx = s.pts[0], hy = s.pts[1];
    // danger probes: look ahead and to the sides
    var best = null, bd = 1e9;
    var danger = false;
    var probes = A.skill > .8 ? 3 : A.skill > .65 ? 2 : 1;
    for (var k = 1; k <= probes; k++) { var px = hx + Math.cos(s.ang) * k * 34, py = hy + Math.sin(s.ang) * k * 34; if (this.hitAt(px, py, s.r + 6, s) || Math.hypot(px, py) > WORLD - 60) { danger = true; break; } }
    if (danger) {
      var l = 0, r = 0; for (var q = 1; q <= 3; q++) { var la = s.ang - .9, ra = s.ang + .9; if (this.hitAt(hx + Math.cos(la) * q * 34, hy + Math.sin(la) * q * 34, s.r + 6, s) || Math.hypot(hx + Math.cos(la) * q * 34, hy + Math.sin(la) * q * 34) > WORLD - 60) l++; if (this.hitAt(hx + Math.cos(ra) * q * 34, hy + Math.sin(ra) * q * 34, s.r + 6, s) || Math.hypot(hx + Math.cos(ra) * q * 34, hy + Math.sin(ra) * q * 34) > WORLD - 60) r++; }
      s.ta = s.ang + (l <= r ? -1.4 : 1.4); s.boost = false; A.t = .25; return;
    }
    if (A.t > 0) return; A.t = rnd(.15, .35);
    for (var i = 0; i < this.food.length; i += 3) { var f = this.food[i], d = (f.x - hx) * (f.x - hx) + (f.y - hy) * (f.y - hy); if (d < 160000 && d / (f.v + .5) < bd) { bd = d / (f.v + .5); best = f; } }
    if (best) s.ta = Math.atan2(best.y - hy, best.x - hx); else s.ta = Math.atan2(-hy, -hx) + rnd(-1, 1);
    s.boost = s.mass > 25 && Math.random() < .05 + A.greed * .1;
    // big bots sometimes hunt nearby smaller snakes
    if (s.mass > 50 && Math.random() < A.greed * .4) for (var h = 0; h < this.snakes.length; h++) { var o = this.snakes[h]; if (o === s || o.mass > s.mass) continue; var dx = o.pts[0] - hx, dy = o.pts[1] - hy; if (dx * dx + dy * dy < 250000) { s.ta = Math.atan2(dy + Math.sin(o.ang) * 120, dx + Math.cos(o.ang) * 120); s.boost = true; break; } }
  };
  Sim.prototype.step = function (dt) {
    this.t += dt; this.buildGrid();
    for (var i = 0; i < this.snakes.length; i++) {
      var s = this.snakes[i]; if (!s.alive) continue;
      if (s.bot) this.botThink(s, dt);
      var da = s.ta - s.ang; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283;
      var turn = TURN * dt * (s.boost ? .75 : 1) / (1 + s.mass / 400); s.ang += Math.max(-turn, Math.min(turn, da));
      var boosting = s.boost && s.mass > 12; s.boosting = boosting; var sp = (boosting ? BOOST : SPEED) * dt;
      if (boosting) { s.mass -= 3.2 * dt; s.dropT -= dt; if (s.dropT <= 0) { s.dropT = .12; var L = s.pts.length; this.addFood(s.pts[L - 2] + rnd(-4, 4), s.pts[L - 1] + rnd(-4, 4), 1.1, s.skin % COLORS.length); } }
      var P = s.pts; P[0] += Math.cos(s.ang) * sp; P[1] += Math.sin(s.ang) * sp;
      if (Math.hypot(P[0] - P[2], P[1] - P[3]) >= SEG) { P.splice(2, 0, P[0], P[1]); }
      var tl = this.len(s) * 2; if (P.length > tl) P.length = tl;
      s.r = 9 + Math.sqrt(s.mass) * .9;
      if (Math.hypot(P[0], P[1]) > WORLD) this.kill(s, null);
    }
    // eat
    for (i = 0; i < this.snakes.length; i++) { s = this.snakes[i]; if (!s.alive) continue; var hx = s.pts[0], hy = s.pts[1], er = s.r + 14;
      for (var j = this.food.length - 1; j >= 0; j--) { var f = this.food[j], ex = f.x - hx, ey = f.y - hy; if (ex * ex + ey * ey < er * er) { s.mass += f.v; if (this.trackFood) this.fd.push(f.id); this.food[j] = this.food[this.food.length - 1]; this.food.pop(); } } }
    // collide heads with bodies
    this.buildGrid();
    for (i = 0; i < this.snakes.length; i++) { s = this.snakes[i]; if (!s.alive || this.t - s.born < 1.5) continue; var h = this.hitAt(s.pts[0], s.pts[1], s.r * .8, s); if (h) this.kill(s, h); }
    this.snakes = this.snakes.filter(function (x) { return x.alive; });
    while (this.food.length < FOOD) this.addFood();
    if (this.snakes.length < this.minSnakes && Math.random() < .04) this.spawn(null, null, true);
    if (this.snakes.length < this.minSnakes - 6) this.spawn(null, null, true);
  };
  Sim.prototype.board = function () { return this.snakes.slice().sort(function (a, b) { return b.mass - a.mass; }).slice(0, 10).map(function (s) { return [s.id, s.name, Math.floor(s.mass * 10)]; }); };
  Sim.SEG = SEG; Sim.SPEED = SPEED; Sim.BOOST = BOOST; Sim.TURN = TURN;
  Sim.COLORS = COLORS;
  if (typeof module !== 'undefined' && module.exports) module.exports = Sim; else root.CoilSim = Sim;
})(this);
