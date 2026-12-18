'use strict';
// ===== K: rebindable hotkeys, click-to-aim casting, attack-move =====
// Keys are matched by physical position (KeyboardEvent.code), so they work on any keyboard layout.
const KEYS_STORE = 'gota_keys';
const KEY_DEFAULT = {
  ab0: 'KeyQ', ab1: 'KeyW', ab2: 'KeyE', ab3: 'KeyR', spell: 'KeyD', recall: 'KeyF',
  move: 'KeyM', amove: 'KeyA', stop: 'KeyS', hold: 'KeyH', patrol: 'KeyP', shop: 'KeyB', board: 'Tab', cam: 'Space', mute: 'KeyN', glyph: 'KeyG', buyback: 'KeyY',
  it0: 'Digit1', it1: 'Digit2', it2: 'Digit3', it3: 'Digit4', it4: 'Digit5', it5: 'Digit6',
};
// these stay fixed: Esc cancels and closes, the rest are typing, zoom or browser keys
const KEY_RESERVED = new Set(['Escape', 'Enter', 'NumpadEnter', 'ShiftLeft', 'ShiftRight', 'ControlLeft', 'ControlRight', 'AltLeft', 'AltRight', 'MetaLeft', 'MetaRight', 'ContextMenu', 'Backspace', 'Equal', 'Minus', 'NumpadAdd', 'NumpadSubtract']);
const KEY_SIGN = { Backquote: '`', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\', CapsLock: 'Caps', Tab: 'Tab', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Delete: 'Del', Insert: 'Ins', Home: 'Home', End: 'End', PageUp: 'PgUp', PageDown: 'PgDn' };

const Keys = {
  bind: { ...KEY_DEFAULT }, clickCast: false, pending: null, listening: null,

  load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEYS_STORE) || '{}');
      // M and P became move and patrol, as in the classic games: an old saving that put another action there gives way
      if (s.bind) for (const a in KEY_DEFAULT) if (typeof s.bind[a] === 'string' && !KEY_RESERVED.has(s.bind[a]) && !(a !== 'move' && a !== 'patrol' && !s.bind.move && (s.bind[a] === 'KeyM' || s.bind[a] === 'KeyP'))) this.bind[a] = s.bind[a];
      this.clickCast = !!s.click;
    } catch (e) { }
  },
  save() { try { localStorage.setItem(KEYS_STORE, JSON.stringify({ bind: this.bind, click: this.clickCast })); } catch (e) { } },

  label(action) {
    const c = this.bind[action] || '';
    if (c.startsWith('Key')) return c.slice(3);
    if (c.startsWith('Digit')) return c.slice(5);
    if (c.startsWith('Numpad')) return 'Num' + c.slice(6);
    if (c === 'Space') return t('k_space');
    return KEY_SIGN[c] || c;
  },
  kbd(action) { return `<kbd>${escHtml(this.label(action))}</kbd>`; },
  actionOf(code) { for (const a in this.bind) if (this.bind[a] === code) return a; return null; },

  init() {
    this.load();
    if (IS_TOUCH) return;
    addEventListener('keydown', e => this.onKey(e), true);
    addEventListener('keyup', e => { if (started && this.bind.board === e.code) toggleBoard(false); });
    document.body.insertAdjacentHTML('beforeend', `<div id="aimhint" hidden></div>`);
    this.menu();
  },

  // ---------- in game ----------
  onKey(e) {
    if (this.listening) { this.capture(e); return; }
    if (e.code === 'Escape' && !$('keysm').hidden) { this.open(false); return; }
    if (!started || over || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const a = this.actionOf(e.code); if (!a) return;
    e.preventDefault();
    if (e.repeat && a !== 'board') return;
    const i = { ab0: 0, ab1: 1, ab2: 2, ab3: 3 }[a];
    if (i !== undefined) { castAuto(i); return; }
    if (a.startsWith('it')) { useSlot(+a[2]); return; }
    switch (a) {
      case 'spell': Ctl.castSpell(); break;
      case 'recall': Ctl.toggleRecall(); break;
      case 'glyph': if (!Modes.on) playerGlyph(); break;
      case 'buyback': if (!Modes.on) playerBuyback(); break;
      case 'amove': if (player && player.alive) this.aim({ amove: true, range: 0 }); break;
      case 'move': if (player && player.alive) this.aim({ move: true, range: 0 }); break;
      case 'patrol': if (player && player.alive) this.aim({ patrol: true, range: 0 }); break;
      case 'stop': this.cancel(); PATROL = FOLLOW = null; playerStop(); break;
      case 'hold': this.cancel(); PATROL = FOLLOW = null; playerHold(); break;
      case 'shop': if (Modes.on && Modes.cur() === 'hook') HKSHOP.toggle(); else if (Modes.on && Modes.cur() === 'fire') WLSHOP.toggle(); else toggleShop(); break;
      case 'board': toggleBoard(true); break;
      case 'cam': Ctl.camHome(); break;
      case 'mute': $('mute').click(); break;
    }
  },
  // waiting for a left click on the map: an ability's spot, or where to attack-move
  aim(p) {
    this.pending = p; document.body.classList.add('aiming');
    const h = $('aimhint'); h.textContent = t(p.amove ? 'k_amove_aim' : p.move ? 'k_move_aim' : p.patrol ? 'k_patrol_aim' : 'k_aim'); h.hidden = false;
  },
  cancel() {
    if (!this.pending) return;
    this.pending = null; document.body.classList.remove('aiming'); $('aimhint').hidden = true; showAim(0);
  },
  click(e, g, u) {
    const p = this.pending; this.cancel();
    if (e.button !== 0) return; // the right button only cancels, as in classic RTS
    if (p.move) { PATROL = FOLLOW = null; if (u && u.team === player.team && !u.isBld) startFollow(u); else playerMove(g.x, g.z); return; }
    if (p.patrol) { startPatrol(g.x, g.z); return; }
    if (p.amove) {
      PATROL = FOLLOW = null;
      const foe = u && u.team !== player.team && !(u.isBld && u.invuln());
      if (foe) playerAttack(u); else playerAmove(g.x, g.z);
      return;
    }
    castAuto(p.ab, g);
  },
  tick() {
    if (!this.pending) return;
    if (!player || !player.alive || over) { this.cancel(); return; }
    if (this.pending.range) showAim(this.pending.range);
  },
  // the controls hint on the menu, written with the current keys
  helpHtml() {
    const k = a => this.kbd(a);
    return t('ctrls_desk', { ab: k('ab0') + k('ab1') + k('ab2') + k('ab3'), a: k('amove'), s: k('stop'), h: k('hold'), b: k('shop'), tab: k('board'), d: k('spell'), f: k('recall'), sp: k('cam') });
  },

  // ---------- menu: the key list ----------
  menu() {
    $('play').insertAdjacentHTML('beforebegin', `<h2>${t('k_title')}</h2><div class="pick"><button id="kopen">${t('k_open')}</button></div>`);
    document.body.insertAdjacentHTML('beforeend', `<div id="keysm" hidden><div id="keysbox" role="dialog" aria-modal="true" aria-labelledby="keyst">
      <div class="mh"><h3 id="keyst">${t('k_title')}</h3><button class="x" id="keysx" aria-label="${t('a_close')}">×</button></div>
      <h4>${t('k_mode')}</h4><div class="pick" id="kmode"></div><p class="sdesc" id="kmodet"></p>
      <div id="klist"></div>
      <div class="kfoot"><button id="kreset">${t('k_reset')}</button></div></div></div>`);
    $('kopen').onclick = () => { Snd.init(); Snd.play('click'); this.open(true); };
    $('keysx').onclick = () => this.open(false);
    $('keysm').addEventListener('pointerdown', e => { if (e.target.id === 'keysm') this.open(false); });
    $('kmode').onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; this.clickCast = b.dataset.m === 'click'; this.save(); this.draw(); };
    $('klist').onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; this.listening = b.dataset.a; this.draw(); };
    $('kreset').onclick = () => { this.bind = { ...KEY_DEFAULT }; this.clickCast = false; this.listening = null; this.save(); this.draw(); };
    this.draw();
  },
  open(v) { $('keysm').hidden = !v; if (!v) this.listening = null; if (v) this.draw(); },
  draw() {
    $('ctrlsTxt').innerHTML = this.helpHtml();
    if ($('keysm').hidden) return;
    $('kmode').innerHTML = [['quick', 'k_quick'], ['click', 'k_click']].map(([m, s]) => `<button data-m="${m}" class="${(m === 'click') === this.clickCast ? 'on' : ''}">${t(s)}</button>`).join('');
    $('kmodet').textContent = t(this.clickCast ? 'k_click_tip' : 'k_quick_tip');
    const name = a => a.startsWith('ab') ? t('k_ab', { n: +a[2] + 1 }) : a.startsWith('it') ? t('k_item', { n: +a[2] + 1 }) : t('k_' + a);
    $('klist').innerHTML = Object.keys(KEY_DEFAULT).map(a => `<div class="krow"><span>${name(a)}</span><button data-a="${a}" class="${this.listening === a ? 'wait' : ''}">${this.listening === a ? t('k_press') : escHtml(this.label(a))}</button></div>`).join('');
  },
  // the next key pressed becomes the listened action's key; a key already in use swaps places
  capture(e) {
    e.preventDefault(); e.stopPropagation();
    if (e.code === 'Escape') { this.listening = null; this.draw(); return; }
    if (KEY_RESERVED.has(e.code) || !e.code) return;
    const a = this.listening, was = this.actionOf(e.code);
    if (was && was !== a) this.bind[was] = this.bind[a];
    this.bind[a] = e.code; this.listening = null; this.save(); this.draw(); Snd.play('click');
  },
};
