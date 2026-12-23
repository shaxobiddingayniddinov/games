// Play Rush battery saver: when nobody touches the screen for a while, draw fewer frames.
// Loaded before a game's own scripts. It wraps requestAnimationFrame, so every game (2D, three.js, Matter.js)
// gets it without changes. Callbacks still receive the real timestamp, so games that move by elapsed time
// keep the same speed; only the number of frames per second drops.
//   touching / holding a button / pressing keys -> full rate, but never more than 60 fps: a 90/120/144 Hz screen
//                                                would otherwise draw up to twice the frames for the same game
//   no input for 8 s   -> ~30 fps   (menus, results, watching a battle)
//   no input for 120 s -> ~10 fps   (phone left on the table)
// A game can opt out with window.PR_FULL_FPS = true.
(function () {
  if (window.__prBattery || !window.requestAnimationFrame) return;
  window.__prBattery = true;
  var now = function () { return performance.now(); };
  var lastIn = now(), held = 0, keys = 0;
  function poke() { lastIn = now(); }
  var opt = { capture: true, passive: true };
  addEventListener('pointerdown', function () { held++; poke(); }, opt);
  addEventListener('pointerup', function () { held = Math.max(0, held - 1); poke(); }, opt);
  addEventListener('pointercancel', function () { held = Math.max(0, held - 1); poke(); }, opt);
  addEventListener('pointermove', poke, opt);
  addEventListener('touchstart', poke, opt);
  addEventListener('touchmove', poke, opt);
  addEventListener('wheel', poke, opt);
  addEventListener('keydown', function () { keys = 1; poke(); }, opt);
  addEventListener('keyup', function () { keys = 0; poke(); }, opt);
  addEventListener('blur', function () { held = 0; keys = 0; });
  document.addEventListener('visibilitychange', poke);
  function gap() {
    if (window.PR_FULL_FPS || held > 0 || keys) return 0;
    var idle = now() - lastIn;
    return idle > 120000 ? 100 : idle > 8000 ? 33 : 0;
  }
  var raw = window.requestAnimationFrame.bind(window), rawCancel = window.cancelAnimationFrame.bind(window);
  var seq = 0, live = {}, allowT = -1, next = 0, STEP = 1000 / 60;
  window.requestAnimationFrame = function (cb) {
    var id = ++seq;
    function tick(t) {
      var g = gap();
      // one decision per display frame, shared by every loop on the page
      if (t !== allowT) {
        if (g ? t - allowT < g - 4 : !window.PR_FULL_FPS && t < next - 3) { live[id] = raw(tick); return; }
        allowT = t;
        next = Math.max(next + STEP, t); // keeps the average at 60 on screens whose rate is not a multiple of it
      }
      delete live[id];
      cb(t);
    }
    live[id] = raw(tick);
    return id;
  };
  window.cancelAnimationFrame = function (id) { if (live[id] != null) { rawCancel(live[id]); delete live[id]; } };
  window.PR_battery = { idle: function () { return now() - lastIn; }, gap: gap };
})();
