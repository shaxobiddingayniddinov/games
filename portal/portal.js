// Play Rush games on a web portal (CrazyGames). Loaded first in the page of a portal build (see build.py).
// It stands in for shared/pr.js (window.PR: wallet, saves, toasts) without anything from Telegram, and talks to the
// CrazyGames SDK v3 (window.PORTAL): saves in the player's account, "playing now" signals, sound switch, video ads.
// Without the SDK (blocked, offline, own test) the game runs as usual and saves in the browser.
(function () {
  // ---- one switch for all sound: the portal's mute button and running ads
  var outs = [], why = {}, quiet = false;
  function hush() {
    var q = false; for (var k in why) if (why[k]) q = true;
    if (q === quiet) return; quiet = q;
    outs.forEach(function (o) { try { o.g.gain.setTargetAtTime(q ? 0 : 1, o.c.currentTime, 0.03); } catch (e) {} });
  }
  function wrap(N) {
    return class extends N {
      constructor(o) {
        super(o);
        try { var g = this.createGain(); g.gain.value = quiet ? 0 : 1; g.connect(this.destination); outs.push({ c: this, g: g }); Object.defineProperty(this, 'destination', { configurable: true, get: function () { return g; } }); } catch (e) {}
      }
    };
  }
  try { var A = window.AudioContext, W = window.webkitAudioContext; if (A) window.AudioContext = wrap(A); if (W) window.webkitAudioContext = W === A ? window.AudioContext : wrap(W); } catch (e) {}

  var S = null, ls = null; try { ls = window.localStorage; ls.getItem('x'); } catch (e) { ls = null; }
  var mem = {};
  function safe(f) { try { var r = f(); if (r && r.catch) r.catch(function () {}); return r; } catch (e) {} }
  // ---- saves: the account of the player where there is one, else the browser
  function read(k) { var v = null; if (S) v = safe(function () { return S.data.getItem(k); }); if (v == null && ls) v = safe(function () { return ls.getItem(k); }); return v == null ? (k in mem ? mem[k] : null) : v; }
  function write(k, v) { mem[k] = v; var ok = false; if (S) safe(function () { S.data.setItem(k, v); ok = true; }); if (!ok && ls) safe(function () { ls.setItem(k, v); }); }

  // ---- video ads. Nothing is ever forced on a player in Uzbekistan (rule of the owner of the games).
  var noAds = false, adsOn = null, busy = false, cover = null;
  function shade(on) {
    if (on && !cover) { cover = document.createElement('div'); cover.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#05080cee;display:grid;place-items:center'; cover.innerHTML = '<div style="width:44px;height:44px;border-radius:50%;border:4px solid #ffffff22;border-top-color:#fff;animation:po_s 1s linear infinite"></div><style>@keyframes po_s{to{transform:rotate(360deg)}}</style>'; document.body.appendChild(cover); }
    else if (!on && cover) { cover.remove(); cover = null; }
  }
  function ad(type, done) {
    if (!S || noAds || adsOn === false && type === 'rewarded' || busy) { done(false); return; }
    busy = true; PO.hold = true; shade(true);
    var over = false, started = false;
    function end(ok) { if (over) return; over = true; busy = false; PO.hold = false; why.ad = 0; hush(); shade(false); done(ok); }
    var t = setTimeout(function () { if (!started) end(false); }, 9000);
    try {
      S.ad.requestAd(type, {
        adStarted: function () { started = true; clearTimeout(t); adsOn = true; if (!over) { why.ad = 1; hush(); } },
        adFinished: function () { clearTimeout(t); adsOn = true; end(true); },
        adError: function (e) { clearTimeout(t); var c = e && (e.code || e.reason) || ''; adsOn = !/^(adsDisabled|adblock)/.test(c) ; end(false); }
      });
    } catch (e) { clearTimeout(t); end(false); }
  }

  var on = false, PO = window.PORTAL = {
    hold: false,
    // the game says in every frame whether the player is playing right now
    play: function (v) { v = !!v; if (v === on) return; on = v; if (S) safe(function () { return v ? S.game.gameplayStart() : S.game.gameplayStop(); }); },
    happy: function () { if (S) safe(function () { return S.game.happytime(); }); },
    // a natural break; the portal itself keeps the pause between two ads (about 3 minutes)
    mid: function (go) { ad('midgame', function () { go(); }); },
    // offers for a video are shown only when the portal has ads for this player
    can: function () { return !!S && !noAds && adsOn === true; },
    reward: function (yes, no) { ad('rewarded', function (ok) { (ok ? yes : no || function () {})(); }); },
    // big computer windows: menus and signs grow with the window (they are made in phone pixels)
    zoom: function (ids, w, h) {
      var f = function () { var z = matchMedia('(pointer: coarse)').matches ? 1 : Math.max(1, Math.min(2.2, innerWidth / w, innerHeight / h)); ids.forEach(function (i) { var e = document.getElementById(i); if (e) e.style.zoom = z > 1.02 ? z.toFixed(3) : ''; }); };
      f(); addEventListener('resize', f);
    },
    loaded: function () { if (S) safe(function () { return S.game.loadingStop(); }); },
    // starts the game's own script when the saves can be read
    boot: function (src) {
      var gone = false;
      function go() {
        if (gone) return; gone = true; load();
        var s = document.createElement('script'); s.src = src; document.body.appendChild(s);
      }
      var C = window.CrazyGames && window.CrazyGames.SDK;
      if (!C) { go(); return; }
      setTimeout(go, 5000);
      Promise.resolve().then(function () { return C.init(); }).then(function () {
        if (gone || C.environment === 'disabled') { go(); return; }
        S = C; safe(function () { return S.game.loadingStart(); });
        safe(function () { var i = S.user.systemInfo || {}; noAds = String(i.countryCode || '').toUpperCase() === 'UZ'; });
        safe(function () { var f = function (q) { why.site = q && q.muteAudio ? 1 : 0; hush(); }; f(S.game.settings); S.game.addSettingsChangeListener(f); });
        go();
      }).catch(go);
    }
  };

  // ---- the part of shared/pr.js the games use
  var KEY = 'pr_meta_v1', D = { coins: 0 };
  function load() { try { var s = JSON.parse(read(KEY) || '{}'); for (var k in s) D[k] = s[k]; } catch (e) {} bars(); }
  var dirty = 0;
  function save() { if (!dirty) dirty = setTimeout(flush, 250); }
  function flush() { clearTimeout(dirty); dirty = 0; write(KEY, JSON.stringify(D)); }
  addEventListener('pagehide', flush); document.addEventListener('visibilitychange', function () { if (document.hidden && dirty) flush(); });
  function bars() { var e = document.querySelectorAll('[data-coins]'); for (var i = 0; i < e.length; i++) e[i].textContent = D.coins.toLocaleString('en-US'); }
  var css = document.createElement('style'); css.textContent = '.pr-toast{position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:9999;display:flex;flex-direction:column;gap:6px;pointer-events:none;align-items:center}.pr-toast>div{background:rgba(14,18,26,.94);color:#fff;border-radius:14px;padding:9px 15px;font:700 13px system-ui,sans-serif;text-align:center;box-shadow:0 6px 20px #0008;animation:pr_t .25s}.pr-toast small{display:block;font-weight:500;opacity:.75}@keyframes pr_t{from{transform:translateY(-14px);opacity:0}}';
  document.head.appendChild(css); var box = null;
  function toast(t, s) { if (!box) { box = document.createElement('div'); box.className = 'pr-toast'; document.body.appendChild(box); } var d = document.createElement('div'); d.textContent = t; if (s) { var m = document.createElement('small'); m.textContent = s; d.appendChild(m); } box.appendChild(d); while (box.children.length > 3) box.firstChild.remove(); setTimeout(function () { d.remove(); }, 2600); }
  var nop = function () {};
  window.PR = {
    get coins() { return D.coins; },
    add: function (n) { D.coins = Math.max(0, Math.round(D.coins + n)); save(); bars(); },
    spend: function (n) { if (D.coins < n) return false; D.coins -= n; save(); bars(); return true; },
    get: function (k, d) { return D[k] === undefined ? d : D[k]; }, set: function (k, v) { D[k] = v; save(); },
    toast: toast, track: nop, notify: nop, updateBars: bars, hap: function (k) { try { if (navigator.vibrate) navigator.vibrate(k === 'heavy' ? 24 : k === 'medium' ? 14 : 7); } catch (e) {} }
  };
  addEventListener('keydown', function (e) { if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return; if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) { try { if (window.PR_back) window.PR_back(true); } catch (x) {} } }, true);
})();
