// Play Rush battery saver and frame clock. Loaded before a game's own scripts. It wraps requestAnimationFrame, so
// every game (2D, three.js, Matter.js) gets it without changes. Games move by elapsed time (the time given to the
// callback), so they keep their speed when the number of frames per second changes.
//
// EVEN PICTURE (2026-12-26, the owner saw games stutter on the phone). Frames are counted in steps of the screen, never
// in milliseconds: every frame stays on the screen for the same number of steps. Before, "33 ms since the last frame"
// was compared with a clock that shakes by a few ms on iPhones, so up to every fourth frame came too early or too late,
// and 60 frames on a 90 Hz screen meant one step, two steps, one step... The time handed to the games is also put on
// the grid of the screen, so a car or a camera moves by the same distance in every frame.
//   playing                       -> about 60 fps: 60 Hz 1 step, 90 Hz 1 step (heavy games 2 = 45), 120 Hz 2 steps
//   no input for 2-8 s            -> about 30 fps (menus, results, watching a battle)
//   no input for 120 s            -> about 10 fps (phone left on the table)
//   PR_battery.busy = true        -> a race or a match is on: stays at the playing rate also without touches
//   PR_battery.heavy = true       -> 3D game: on phones everything that is not `busy` (menus, garage, results) runs at 30
//   PR_battery.half = true        -> the game itself asks for an even 30 (saver graphics)
//   PR_battery.free = true        -> never lowered because the phone is slow (BEAUTY graphics)
// A phone that cannot hold the playing rate for a while gets one step more (60 Hz: an even 30, 90: 45, 120: 40),
// remembered for a day (a week the second time); PR_battery.onslow is called then, so the game can take back its better picture.
// A game's own quality check must ask PR_battery.slow(fps, limit), never compare with a fixed number.
// A game can opt out with window.PR_FULL_FPS = true.
// PR_warm(scene, draw, targets) = no freeze when something is seen for the first time, see below.
(function () {
  if (window.__prBattery || !window.requestAnimationFrame) return;
  window.__prBattery = true;
  var now = function () { return performance.now(); };
  var lastIn = now(), held = 0, down = {};
  function poke() { lastIn = now(); }
  var opt = { capture: true, passive: true };
  addEventListener('pointerdown', function () { held++; poke(); }, opt);
  addEventListener('pointerup', function () { held = Math.max(0, held - 1); poke(); }, opt);
  addEventListener('pointercancel', function () { held = Math.max(0, held - 1); poke(); }, opt);
  addEventListener('pointermove', poke, opt);
  addEventListener('touchstart', poke, opt);
  addEventListener('touchmove', poke, opt);
  addEventListener('wheel', poke, opt);
  // Every held key counts by itself: a computer stops repeating a held W as soon as another key is pressed, so
  // letting go of R must not look like "nobody is playing" (the game fell to 30 fps while the player still drove).
  addEventListener('keydown', function (e) { down[e.code || e.key] = 1; poke(); }, opt);
  addEventListener('keyup', function (e) { if (/^(Meta|OS)/.test(e.code || e.key)) down = {}; else delete down[e.code || e.key]; poke(); }, opt);
  addEventListener('blur', function () { held = 0; down = {}; });
  function keysOn(idle) { if (idle < 90000) for (var k in down) return true; return false; }
  document.addEventListener('visibilitychange', poke);
  var phone = false, slug = (location.pathname.match(/([\w-]+)\/(?:index\.html)?$/) || [])[1] || 'hub';
  try { phone = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 900; } catch (e) {}
  // games where a tap is all there is and seconds pass between two taps
  var BEAT = /^(neon-pulse|melody-tap|tower-stack|feather-dash|stick-swing)$/.test(slug);
  var gl = 0, lvl = 0, KEY = 'pr_pace_' + slug;
  // remembered for a day; for a week when it happened again
  var slowN = 0;
  try { var kv = (localStorage.getItem(KEY) || '').split(':'); slowN = +kv[2] || 0; if (phone && now() + performance.timeOrigin - (+kv[0] || 0) < 864e5 * (slowN > 1 ? 7 : 1)) lvl = +kv[1] || 0; } catch (e) {}
  if (phone) try {
    var GC = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (k) { if (/webgl/.test(k)) gl = 1; return GC.apply(this, arguments); };
  } catch (e) {}
  // One step of the screen in ms, one of the usual ones. Eight steps together do not care about a shaking clock, the
  // quicker quarter of them does not care about missed steps. The smallest value of the last stretches counts: a slow
  // game misses steps, the screen itself does not become slower by that.
  var RATES = [30, 60, 75, 90, 100, 120, 144, 165, 240], P = 1000 / 60, rt = 0, ts = [], ps = [];
  function screenStep(t) {
    if (!(t - rt > 0 && t - rt < 60)) ts.length = 0;
    rt = t; ts.push(t);
    if (ts.length < 60) return;
    var q = [], best = 9, i, k, r;
    for (i = 8; i < 60; i++) q.push((ts[i] - ts[i - 8]) / 8);
    q.sort(function (a, b) { return a - b; });
    for (i = 0; i < RATES.length; i++) { k = Math.abs(Math.log(q[13] * RATES[i] / 1000)); if (k < best) { best = k; r = RATES[i]; } }
    // a clock that does not shake (Android): a third of the steps being exactly alike tells the rate of a busy phone too
    RATES.forEach(function (z) { for (k = 0, i = 1; i < 60; i++) if (Math.abs((ts[i] - ts[i - 1]) * z / 1000 - 1) < .05) k++; if (k > 19 && z > r) r = z; });
    ts.length = 0;
    ps.push(1000 / r); if (ps.length > 20) ps.shift();
    P = Math.min.apply(null, ps);
  }
  // what is wanted now: 0 = the playing rate, 33 = calm, 100 = nobody is there
  function want() {
    if (window.PR_FULL_FPS) return 0;
    var idle = now() - lastIn, on = held > 0 || keysOn(idle) || (api.busy && idle < (phone ? 40000 : 90000));
    if (!on && idle > 120000) return 100;
    if (api.half || (phone && api.heavy && !api.busy && !api.free)) return 33;
    return !on && idle > (!phone || BEAT ? 8000 : gl ? 2000 : 4000) ? 33 : 0;
  }
  // steps of the screen for one frame
  function steps(w) {
    if (window.PR_FULL_FPS) return 1;
    if (w) return Math.max(1, Math.round(w / P));
    var r = 1000 / P / 60, n = Math.max(1, phone && api.heavy && !api.free ? Math.ceil(r - .3) : Math.floor(r + .25));
    if (phone && lvl && !(api.free && r / n < 1.1)) n += lvl;
    while (n > 1 && 1000 / P / n < 28) n--;
    return n;
  }
  // how fast do the frames really come?
  var mT = 0, mN = 0, bad = 0, prev = 0, lastN = 0, chT = -1e9;
  function watch(t, w, n) {
    var d = t - prev; prev = t;
    if (n !== lastN) { lastN = n; chT = t; mT = mN = 0; return; }
    if (!phone || w || window.PR_FULL_FPS || document.hidden) { mT = mN = 0; return; }
    if (d > 120 || d <= 0) return; // loading, a shader being built, coming back
    mT += d; mN++;
    if (mT < 3000) return;
    bad = mN * P * n < mT * .84 ? bad + 1 : 0; mT = mN = 0;
    if (bad < (api.heavy ? 6 : 3) || lvl > 1 || (api.free && 1000 / P / n < 62)) return;
    bad = 0; lvl++;
    if (steps(0) === n) { lvl--; return; }
    try { localStorage.setItem(KEY, Math.round(now() + performance.timeOrigin) + ':' + lvl + ':' + (slowN + 1)); } catch (e) {}
    if (api.onslow) try { api.onslow(); } catch (e) {}
  }
  var api = window.PR_battery = {
    free: false, heavy: false, busy: false, half: false, phone: phone, onslow: null,
    poke: poke, // a game steered without touches (by tilting the phone) calls this while the phone is being turned
    idle: function () { return now() - lastIn; },
    gap: function () { var n = steps(want()); return n > 1 && 1000 / P / n < 55 ? n * P : 0; }, // 0 = the full rate
    rate: function () { return 1000 / P / steps(want()); }, // frames per second asked for now
    // for a game's own quality check: is `fps` really slow, or is it only this saver holding frames back?
    slow: function (fps, lim) { return lim > 0 && now() - chT > 3500 && fps < api.rate() * .83; },
    cool: function (v) { if (v != null) lvl = v ? 1 : 0; return lvl > 0; }
  };
  var raw = window.requestAnimationFrame.bind(window), rawCancel = window.cancelAnimationFrame.bind(window);
  var seq = 0, live = {}, seenT = -1, go = true, cnt = 99, goT = -1e9, clk = 0;
  // the time given to the game: whole steps of the screen, pulled gently towards the real clock
  function clock(t) {
    var e = t - clk;
    if (!(e > -40 && e < 250)) { clk = t; return; }
    clk += Math.max(1, Math.round(e / P)) * P;
    e = t - clk;
    clk += e * (Math.abs(e) > P * .8 ? .2 : .06);
  }
  window.requestAnimationFrame = function (cb) {
    var id = ++seq;
    function tick(t) {
      if (t !== seenT) { // one decision per step of the screen, shared by every loop on the page
        seenT = t; screenStep(t); cnt++;
        var w = want(), n = steps(w);
        go = cnt >= n || t - goT > (n - .3) * P;
        if (go) { cnt = 0; goT = t; watch(t, w, n); clock(t); }
      }
      if (!go) { live[id] = raw(tick); return; }
      delete live[id];
      cb(clk);
    }
    live[id] = raw(tick);
    return id;
  };
  window.cancelAnimationFrame = function (id) { if (live[id] != null) { rawCancel(live[id]); delete live[id]; } };
  // NO FREEZE ON FIRST SIGHT (3D games, 2026-12-26): a phone builds a shader and loads a picture into the graphics chip
  // when the thing is drawn for the first time. That stopped the game for a moment exactly when an enemy came into view
  // or the first shot was fired. Behind the loading screen everything in the scene is therefore drawn once, also what is
  // hidden, empty or out of sight. draw = the game's own drawing (same passes, same targets); small = render targets of
  // which only a corner is filled, so it costs next to nothing. Lights keep their state: their number is part of a shader.
  window.PR_warm = function (scene, draw, small, skip, RD) { // scene: one or a list; RD: the renderer keeps every shader it has built
    var back = [];
    function set(o, k, v) { if (o[k] === v) return; var q = o[k]; back.push(function () { o[k] = q; }); o[k] = v; }
    function walk(o, seen) {
      if (skip && skip(o)) return;
      seen = seen && o.visible;
      if (o.isLight) { if (!seen) set(o, 'visible', false); }
      else {
        set(o, 'visible', true);
        if (o.geometry) {
          set(o, 'frustumCulled', false);
          if (o.isInstancedMesh && !o.count) set(o, 'count', 1);
          if (o.geometry.isInstancedBufferGeometry && o.geometry.instanceCount === 0) set(o.geometry, 'instanceCount', 1);
          if (o.geometry.drawRange.count === 0) set(o.geometry.drawRange, 'count', 3);
        }
      }
      for (var i = 0; i < o.children.length; i++) walk(o.children[i], seen);
    }
    [].concat(scene).forEach(function (s) { walk(s, true); });
    (small || []).forEach(function (t) {
      if (!t) return;
      var c = t.scissor.clone(); set(t, 'scissorTest', true); t.scissor.set(0, 0, 4, 4);
      back.push(function () { t.scissor.copy(c); });
    });
    try { draw(); } catch (e) { if (window.console) console.warn('warm', e); }
    while (back.length) back.pop()();
    // three.js throws a shader away with the last thing that used it, and builds it again a moment later: a freeze
    if (RD && RD.info.programs) RD.info.programs.forEach(function (p) { if (!p.kept) { p.kept = 1; p.usedTimes++; } });
  };
  // A blurred glass panel over a moving picture is drawn again in every frame: too dear for a phone.
  if (phone) try {
    var st = document.createElement('style');
    st.textContent = '*{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}';
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}
  // Sound off while the player is somewhere else: page hidden, Mini App minimised, or (on a computer) another
  // window in front, which the browser does not report as hidden. The sound is turned down at the very end of the
  // chain instead of stopping the clock, so nothing piles up and plays all at once on the way back.
  var ctxs = [], blurred = false, asleep = false, quiet = false;
  var pc = !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
  function hush() {
    var q = document.hidden || blurred || asleep;
    if (q === quiet) return;
    quiet = q;
    ctxs.forEach(function (c) { try { c.out.gain.setTargetAtTime(q ? 0 : 1, c.ctx.currentTime, q ? 0.04 : 0.12); } catch (e) {} });
  }
  function wrap(Native) {
    return class extends Native {
      constructor(o) {
        super(o);
        try {
          var real = this.destination, out = this.createGain();
          out.gain.value = quiet ? 0 : 1;
          out.connect(real);
          Object.defineProperty(this, 'destination', { configurable: true, get: function () { return out; } });
          ctxs.push({ ctx: this, out: out });
        } catch (e) {}
      }
    };
  }
  try {
    var A = window.AudioContext, W = window.webkitAudioContext;
    if (A) window.AudioContext = wrap(A);
    if (W) window.webkitAudioContext = W === A ? window.AudioContext : wrap(W);
  } catch (e) {}
  function back() { if (blurred || asleep) { blurred = asleep = false; hush(); } }
  document.addEventListener('visibilitychange', hush);
  addEventListener('blur', function () { if (pc) { blurred = true; hush(); } });
  addEventListener('focus', function () { blurred = false; hush(); });
  addEventListener('pointerdown', back, opt);
  addEventListener('keydown', back, opt);
  function tg() {
    var w = window.Telegram && window.Telegram.WebApp;
    if (!w || !w.onEvent) return;
    try {
      w.onEvent('deactivated', function () { asleep = true; hush(); });
      w.onEvent('activated', function () { asleep = false; hush(); });
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tg); else tg();
})();
