'use strict';
// ===== H: Play Rush hub (Telegram Mini App): Telegram full screen and landscape, coins and daily missions =====
// Active only when the game is served from the hub folder (…/gota/); the standalone build ignores it.
const IN_HUB = /\/(gota|toj-jangi)\//.test(location.pathname);
const HUB_GAME = 'toj';                      // mission key in shared/pr.js
const COINS_WIN = 150, COINS_LOSS = 40, COINS_PER_KILL = 10;

function loadScript(src) {
  return new Promise(resolve => { const s = document.createElement('script'); s.src = src; s.onload = s.onerror = resolve; document.head.appendChild(s); });
}
function tgApp() { return window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData !== undefined ? window.Telegram.WebApp : null; }

const Hub = {
  ready: false,
  async init() {
    if (!IN_HUB || HEADLESS) return;
    if (!window.Telegram) await loadScript('https://telegram.org/js/telegram-web-app.js');
    await loadScript('../shared/pr.js');
    this.ready = !!window.PR;
    if (tgApp() && tgApp().platform !== 'unknown') document.body.classList.add('tg');
  },
  track(ev, n) { if (!this.ready) return; try { PR.track(HUB_GAME, ev, n || 1); } catch (e) { } },
  // coins for a finished match; returns the amount so the end screen can show it
  reward(win, kills) {
    if (!this.ready) return 0;
    const coins = (win ? COINS_WIN : COINS_LOSS) + kills * COINS_PER_KILL;
    try { PR.add(coins); if (win) this.track('win'); if (PR.notify) PR.notify(win ? 'success' : 'warning'); } catch (e) { return 0; }
    return coins;
  },
  // Telegram's own full screen (the browser Fullscreen API does not work inside Telegram)
  fullscreen() {
    const T = tgApp(); if (!T || T.platform === 'unknown') return false;
    try { if (T.requestFullscreen && !T.isFullscreen) T.requestFullscreen(); } catch (e) { }
    return true;
  },
  // Telegram can only lock the orientation the phone is in now, so lock once it is landscape
  lockLandscape() {
    const T = tgApp(); if (!T || !T.lockOrientation || innerHeight > innerWidth) return;
    try { T.lockOrientation(); } catch (e) { }
  },
};
Hub.init();
