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
// PR_prep(options) = loading card that builds all shaders before the game goes on; PR_warm = the same at once, no card.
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
    hold: 0, // more than 0 = the loading card is up (PR_prep): the game's own loop stands still
    top: 2, // the lowest picture quality whose shaders are ready: a game must not go below it during play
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
  // three.js throws a shader away with the last thing that used it and builds it again for the next explosion: keep them all
  var kRD = null, kN = 0;
  function keep() { kRD.info.programs.forEach(function (p) { if (!p.kept) { p.kept = 1; p.usedTimes++; } }); kN = kRD.info.programs.length; }
  window.requestAnimationFrame = function (cb) {
    var id = ++seq;
    function tick(t) {
      if (t !== seenT) { // one decision per step of the screen, shared by every loop on the page
        seenT = t; screenStep(t); cnt++;
        var w = want(), n = steps(w);
        go = cnt >= n || t - goT > (n - .3) * P;
        if (go) { cnt = 0; goT = t; watch(t, w, n); clock(t); }
      }
      if (!go || api.hold > 0) { live[id] = raw(tick); return; }
      delete live[id];
      cb(clk);
      if (kRD && kRD.info.programs.length !== kN) keep();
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
  function matKey(o) { var m = Array.isArray(o.material) ? o.material[0] : o.material; return m ? m.uuid + (o.isInstancedMesh ? 'i' : o.isSkinnedMesh ? 's' : '') : ''; }
  window.PR_warm = function (scene, draw, small, skip, RD, only) { // scene: one or a list; RD: the renderer keeps every shader it has built; only: {material key: 1}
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
          if (only && !only[matKey(o)]) set(o.layers, 'mask', 0); // (children are still visited)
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
    if (RD && RD.info.programs) { kRD = RD; keep(); }
  };
  // LOADING CARD (2026-12-26, the owner: "load the shaders at the beginning"). PR_prep does the same as PR_warm, but in
  // small pieces with a card and a bar that really moves, and it waits until the graphics chip has finished every piece
  // (a phone builds shaders in another process: without waiting the card went away too early). The game's loop stands
  // still meanwhile. On phones the shaders of the next picture quality are built too, so a step down during play costs
  // nothing. Returns a promise. o = { scene, draw, small, RD, lang: 0 en 1 uz 2 ru, name, color,
  //   q, setQ: quality now and how to change it, pre: [functions to run first], done: called before the game goes on,
  //   mats: materials of things that are made only during play (explosions), as a list,
  //   on: function (0..1) = the game shows its own bar, no card }
  var TXT = [['Loading', 'Getting the graphics ready'], ['Yuklanmoqda', 'Grafika tayyorlanmoqda'], ['Загрузка', 'Готовим графику']];
  function card(o) {
    var d = document.createElement('div'), l = o.lang, c = o.color || '#ffb52e';
    if (l == null) { try { l = window.Telegram.WebApp.initDataUnsafe.user.language_code; } catch (e) {} l = /^uz/.test(l || navigator.language) ? 1 : /^(ru|be|uk|kk|ky|tg)/.test(l || navigator.language) ? 2 : 0; }
    d.id = 'prLoad';
    d.style.cssText = 'position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;color:#fff;text-align:center;touch-action:none;user-select:none;-webkit-user-select:none;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:radial-gradient(120% 90% at 50% 38%,#1c2333,#0a0d14 72%);transition:opacity .28s';
    d.innerHTML = '<b style="font-size:clamp(24px,7vmin,44px);font-weight:900;letter-spacing:.06em;line-height:1.05;text-transform:uppercase"></b>' +
      '<div style="width:min(300px,62vw);height:8px;border-radius:9px;background:#ffffff1f;overflow:hidden"><i style="display:block;height:100%;width:100%;border-radius:9px;transform:translateX(-97%);transition:transform .18s linear;background:' + c + ';box-shadow:0 0 14px ' + c + '"></i></div>' +
      '<span style="font-size:15px;font-weight:700"><em style="font-style:normal"></em> <u style="text-decoration:none;font-variant-numeric:tabular-nums">0%</u></span><small style="font-size:13px;opacity:.6;margin-top:-8px"></small>';
    d.querySelector('b').textContent = o.name || document.title.split(/[|·—–]/)[0].replace(/play rush/i, '').trim();
    d.querySelector('em').textContent = (TXT[l] || TXT[0])[0]; d.querySelector('small').textContent = (TXT[l] || TXT[0])[1];
    ['pointerdown', 'touchstart', 'click', 'mousedown'].forEach(function (k) { d.addEventListener(k, function (e) { e.stopPropagation(); if (k === 'touchstart') e.preventDefault(); }, { passive: false }); });
    (document.fullscreenElement || document.body).appendChild(d);
    var bar = d.querySelector('i'), per = d.querySelector('u'), t0 = now();
    return {
      on: function (p) { bar.style.transform = 'translateX(' + (p * 97 - 97) + '%)'; per.textContent = Math.round(p * 100) + '%'; },
      off: function () { setTimeout(function () { d.style.opacity = 0; d.style.pointerEvents = 'none'; setTimeout(function () { d.remove(); }, 300); }, Math.max(0, 380 - (now() - t0))); }
    };
  }
  var px = new Uint8Array(4);
  window.PR_prep = function (o) {
    var RD = o.RD, q = o.q || 0, steps = [q], c = o.on ? { on: o.on, off: function () {} } : card(o), jobs = (o.pre || []).slice(), n0 = jobs.length;
    if (phone && o.setQ && !api.free && !api.half) (lvl ? [1, 2, 3].filter(function (x) { return x > q; }) : q < 3 ? [1, 2] : []).forEach(function (x) { if (x !== q) steps.push(x); });
    var cur = q, at = 0, keys = null, k0 = 0, k = 2, T0 = now(), errs = 0;
    function sync() { try { var g = RD.getContext(); RD.setRenderTarget(null); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); } catch (e) {} }
    function warm(only) { RD.shadowMap.needsUpdate = true; window.PR_warm(o.scene, o.draw, o.small && o.small.call ? o.small() : o.small, null, RD, only); sync(); }
    function list() { var a = [], s = {}; [].concat(o.scene).forEach(function (S) { S.traverse(function (x) { if (x.geometry && x.material) { var i = matKey(x); if (!s[i]) { s[i] = 1; a.push(i); } } }); }); return a; }
    function show() { var n = keys ? keys.length : 1; c.on(Math.min(1, ((n0 - jobs.length) * 6 + at * n + k0) / (n0 * 6 + steps.length * n))); }
    var X = [], T = o.T || window.THREE;
    if (o.mats && T) o.mats.forEach(function (m) { var x = new T.Mesh(new T.PlaneGeometry(.01, .01), m); X.push(x); [].concat(o.scene)[0].add(x); });
    api.hold++;
    return new Promise(function (res) {
      var w = 0, wait = 0;
      if (o.wait) { wait = 1; var go1 = function () { wait = 0; }; o.wait.then(go1, go1); setTimeout(go1, 4000); } // things still on their way, 4 s at most
      function next() { if (document.hidden) setTimeout(step, 30); else raw(step); }
      function end() {
        try { if (cur !== q) o.setQ(q); warm(); } catch (e) { if (window.console) console.warn('prep', e); }
        X.forEach(function (x) { x.removeFromParent(); x.geometry.dispose(); });
        c.on(1); api.top = Math.max(2, Math.max.apply(null, steps));
        if (o.done) try { o.done(); } catch (e) { if (window.console) console.warn('prep', e); }
        raw(function () { raw(function () { api.hold = Math.max(0, api.hold - 1); chT = now(); mT = mN = 0; c.off(); res(); }); });
      }
      function step() {
        if (w++ < 2) return next(); // the card is on the screen first
        if (wait) return next();
        try {
          if (jobs.length) { jobs.shift()(); show(); return next(); }
          if (!RD || !o.scene) return end();
          if (!keys) { if (steps[at] !== cur) { cur = steps[at]; o.setQ(cur); } keys = list(); k0 = 0; k = Math.max(2, k >> 1); }
          var only = {}, t = now(), i;
          for (i = k0; i < Math.min(keys.length, k0 + k); i++) only[keys[i]] = 1;
          warm(only); k0 += k; t = now() - t;
          if (t < 45) k *= 2; else if (t > 160) k = Math.max(1, k >> 1);
          show();
          if (k0 >= keys.length) { warm(); keys = null; at++; k0 = 0; if (at >= steps.length || now() - T0 > 9000) return end(); }
        } catch (e) { if (window.console) console.warn('prep', e); if (++errs > 2) return end(); keys = null; at++; if (at >= steps.length) return end(); }
        next();
      }
      next();
    });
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
