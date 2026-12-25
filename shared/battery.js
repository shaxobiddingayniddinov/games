// Play Rush battery saver: when nobody touches the screen for a while, draw fewer frames.
// Loaded before a game's own scripts. It wraps requestAnimationFrame, so every game (2D, three.js, Matter.js)
// gets it without changes. Callbacks still receive the real timestamp, so games that move by elapsed time
// keep the same speed; only the number of frames per second drops.
//   touching / holding a button / pressing keys -> full rate, but never more than 60 fps: a 90/120/144 Hz screen
//                                                would otherwise draw up to twice the frames for the same game
//   a held key counts until it is let go; PR_battery.busy = true (a race is on) keeps a computer at 60 fps
//   no input for 2-8 s -> ~30 fps   (menus, results, watching a battle; 2 s on phones in 3D games, 4 s in 2D games)
//   no input for 120 s -> ~10 fps   (phone left on the table)
// COOL PHONE (2026-12-24, the owner's phone got hot): the heavy 3D games set PR_battery.heavy = true for their AUTO
// graphics: on a phone they run at an even part of the screen's own rate (60 Hz -> 30, 90 -> 45, 120 -> 40 fps).
// In every other game a phone that cannot hold 60 fps would run flat out all the time and get hot. After three
// slow stretches the game is locked to an even 30 fps, so the phone rests half of the time; remembered for a day.
// A game's own quality check must ask PR_battery.slow(fps, limit), never compare with a fixed number.
// A game can opt out with window.PR_FULL_FPS = true, or only out of the 30 fps lock with PR_battery.free = true.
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
  var gl = 0, cool = false, KEY = 'pr_cool_' + slug;
  try { cool = phone && now() + performance.timeOrigin - (+localStorage.getItem(KEY) || 0) < 864e5; } catch (e) {}
  if (phone) try {
    var GC = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (k) { if (/webgl/.test(k)) gl = 1; return GC.apply(this, arguments); };
  } catch (e) {}
  // the screen's own rate, from the shortest steps between two display frames
  var rt = 0, ds = [], hz = 60;
  function rate(t) {
    var d = t - rt; if (d <= 0) return; rt = t;
    if (d < 60) ds.push(d);
    if (ds.length < 60) return;
    ds.sort(function (a, b) { return a - b; }); d = ds[12]; ds.length = 0;
    hz = d < 7.6 ? 144 : d < 9.7 ? 120 : d < 13.5 ? 90 : 60;
  }
  var STEPC = { 60: 33.3, 90: 22.2, 120: 25, 144: 27.7 };
  function locked() { return cool && !api.free; }
  var capT = -1e9, capG = 33; // when the frames were held back last
  function gap() {
    if (window.PR_FULL_FPS) return 0;
    var idle = now() - lastIn, on = held > 0 || keysOn(idle) || (!phone && api.busy && idle < 90000);
    if (!on && idle > 120000) return 100;
    if (locked() || (!on && idle > (!phone || BEAT ? 8000 : gl ? 2000 : 4000))) return 33;
    return phone && api.heavy && !api.free ? STEPC[hz] : 0;
  }
  // how fast do the frames really come while the game asks for 60?
  var mT = 0, mN = 0, bad = 0, prev = 0;
  function watch(t, g) {
    var d = t - prev; prev = t;
    if (g) { capT = t; capG = g; }
    if (!phone || cool || api.free || g > 30 || window.PR_FULL_FPS || document.hidden) { mT = mN = 0; return; }
    if (d > 120 || d <= 0) return; // loading, a shader being built, coming back
    mT += d; mN++;
    if (mT < 3000) return;
    bad = mN / mT * 1000 < (g ? 840 / g : 50) ? bad + 1 : 0; mT = mN = 0;
    if (bad >= 3) { cool = true; try { localStorage.setItem(KEY, Math.round(now() + performance.timeOrigin)); } catch (e) {} }
  }
  var api = window.PR_battery = {
    free: false, heavy: false, phone: phone,
    busy: false, // a game may set this while a race or a match is running: on a computer it then stays at 60 fps without input
    poke: poke, // a game steered without touches (by tilting the phone) calls this while the phone is being turned
    idle: function () { return now() - lastIn; }, gap: gap,
    // for a game's own quality check: is `fps` really slow, or is it only this saver holding frames back?
    slow: function (fps, lim) { return fps < (now() - capT < 4000 ? (gap() > 50 ? 0 : Math.min(lim, 830 / capG)) : lim); },
    cool: function (v) { if (v != null) cool = !!v; return locked(); }
  };
  var raw = window.requestAnimationFrame.bind(window), rawCancel = window.cancelAnimationFrame.bind(window);
  var seq = 0, live = {}, allowT = -1, next = 0, STEP = 1000 / 60;
  window.requestAnimationFrame = function (cb) {
    var id = ++seq;
    function tick(t) {
      rate(t);
      var g = gap();
      // one decision per display frame, shared by every loop on the page
      if (t !== allowT) {
        if (g ? t - allowT < g - 4 : !window.PR_FULL_FPS && t < next - 3) { live[id] = raw(tick); return; }
        allowT = t;
        watch(t, g);
        next = Math.max(next + STEP, t); // keeps the average at 60 on screens whose rate is not a multiple of it
      }
      delete live[id];
      cb(t);
    }
    live[id] = raw(tick);
    return id;
  };
  window.cancelAnimationFrame = function (id) { if (live[id] != null) { rawCancel(live[id]); delete live[id]; } };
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
