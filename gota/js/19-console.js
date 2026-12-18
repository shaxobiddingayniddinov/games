'use strict';
// ===== the command console (desktop, main mode): one wide panel along the bottom of the screen, laid out as in the
// classic strategy games: minimap on the left, the portrait and the selected unit's details in the middle, the
// inventory, and the command card on the right (move, stop, hold, attack / patrol, glyph, spell, recall / Q W E R).
// It is our own drawing; only the arrangement follows the classic one. Phones keep their own touch layout.

const CMD_ICON = {
  move: '<path d="M4 20 L17 7 M17 7 H9 M17 7 V15" />',
  stop: '<path d="M12 3 L19 6 V11 C19 15.5 16 19 12 21 C8 19 5 15.5 5 11 V6 Z" /><path d="M9 9 L15 15 M15 9 L9 15" />',
  hold: '<path d="M12 3 L19 6 V11 C19 15.5 16 19 12 21 C8 19 5 15.5 5 11 V6 Z" /><path d="M12 8 V16 M8 12 H16" />',
  attack: '<path d="M5 19 L16 8 M14 6 L19 5 L18 10 M7 13 L11 17 M4 20 L6 18" />',
  patrol: '<path d="M5 12 A7 7 0 0 1 17 7 M17 3 V7 H13" /><path d="M19 12 A7 7 0 0 1 7 17 M7 21 V17 H11" />',
  glyph: '<path d="M12 3 L19 6 V11 C19 15.5 16 19 12 21 C8 19 5 15.5 5 11 V6 Z" /><path d="M9 12 L11 14 L15 10" />',
};
const cmdSvg = k => `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${CMD_ICON[k]}</svg>`;
// the command pictures are the user's own paintings (assets/ui/cmd_<k>.webp); the line drawings stay as a fallback
// the user's painted ability pictures: assets/skills/<hero>_<n>.webp for every hero, spell_<k>.webp for the D spells
for (const id of HERO_IDS) HEROES[id].ab.forEach((a, i) => { a.img = `assets/skills/${id}_${i}.webp`; });
for (const k in SPELLS) SPELLS[k].img = `assets/skills/spell_${k}.webp`;
const CMD_PIC = new Set(['move', 'stop', 'hold', 'attack', 'patrol', 'glyph', 'recall']);
const cmdIc = k => CMD_PIC.has(k) ? `<img class="cpic" alt="" src="assets/ui/cmd_${k}.webp">` : k === 'shop' ? svgI('coin', 26) : cmdSvg(k);

let PATROL = null; // the player's patrol: walks (attacking on the way) between two spots until another order
let FOLLOW = null; // the friend the player's hero walks behind, until another order

const Console = {
  on: false, key: '', t: 0,
  frame(dt) { if (!this.on) return; this.t -= dt; if (this.t > 0) return; this.t = .2; this.tick(player); },
  // every mode uses the console on a desktop: the main mode, the hero arenas (their score and, in Hook Clash, the
  // gold, points and shop take the minimap's place) and the tower defences (buildTD)
  build() {
    if (this.on || IS_TOUCH || HEADLESS) return;
    if (Modes.on && Modes.td) { this.buildTD(); return; }
    if (!player) return;
    const mode = Modes.on ? Modes.cur() : null; this.mode = mode;
    this.on = true; document.body.classList.add('wc');
    $('hud').insertAdjacentHTML('beforeend', `<div id="wcon">
      <div class="wcp wc-mm" id="wcmm"></div>
      <div class="wcp wc-por"><div id="wcpic"><img id="wcpimg" alt=""><span id="wclv"></span></div>
        <div id="wchpt" class="wcn hp"></div><div id="wcmpt" class="wcn mp"></div><div id="wcxp"><i id="wcxpf"></i></div></div>
      <div class="wcp wc-info"><div id="wcname"></div><div id="wcsub"></div><div id="wcst"></div><div id="wcfx"></div></div>
      <div class="wcp wc-inv"><div class="wct">${t('wc_inv')}</div><div id="wcinv"></div><div id="wcgold"></div></div>
      <div class="wcp wc-cmd" id="wccmd"></div>
    </div>`);
    // the existing pieces move in, so their own handlers keep working
    if (!mode) $('wcmm').appendChild($('mm'));
    else { $('wcmm').classList.add('wc-mi'); if ($('minfo')) $('wcmm').appendChild($('minfo')); if (mode === 'hook' && $('hkup')) $('wcmm').appendChild($('hkup')); }
    $('wcinv').appendChild($('inv')); if (mode === 'hook') $('wcinv').insertAdjacentHTML('beforeend', '<div id="hkinv"></div>');
    $('wcgold').appendChild($('goldrow'));
    $('wccmd').appendChild($('abs'));
    const cmds = [['move', 'move'], ['stop', 'stop'], ['hold', 'hold'], ['attack', 'amove'], ['patrol', 'patrol']];
    if (!mode) cmds.push(['glyph', 'glyph']); else if (mode === 'hook' || mode === 'fire') cmds.push(['shop', 'shop']);
    $('abs').insertAdjacentHTML('afterbegin', cmds.map(([k, a]) => `<button class="cmd c-${k}" data-cmd="${a}" aria-label="${t('c_' + k)}">${cmdIc(k)}<span class="cdv"></span><b>${Keys.label(a)}</b></button>`).join(''));
    const rc = $('drecall') && $('drecall').querySelector('.ic'); if (rc) rc.innerHTML = cmdIc('recall');
    $('abs').addEventListener('pointerdown', e => {
      const b = e.target.closest('[data-cmd]'); if (!b) return; e.preventDefault(); e.stopPropagation(); Snd.play('click'); this.order(b.dataset.cmd);
    });
    $('abs').addEventListener('pointerover', e => {
      const b = e.target.closest('[data-cmd]'); if (!b) return; const k = b.className.match(/c-(\w+)/)[1];
      showTip(b, `<b>${t('c_' + k)} · ${escHtml(Keys.label(b.dataset.cmd))}</b><br>${t('c_' + k + '_tip')}`);
    });
    $('wcpic').addEventListener('pointerdown', () => { Sel.clear(); Ctl.camHome(); });
    resize(); this.tick(player);
  },
  order(a) {
    if (a === 'glyph') { playerGlyph(); return; }
    if (a === 'shop') { if (Modes.on && Modes.cur() === 'hook') HKSHOP.toggle(); else if (Modes.on && Modes.cur() === 'fire') WLSHOP.toggle(); else toggleShop(); return; }
    if (!player || !player.alive) return;
    if (a === 'stop') { Keys.cancel(); PATROL = FOLLOW = null; playerStop(); return; }
    if (a === 'hold') { Keys.cancel(); PATROL = FOLLOW = null; playerHold(); return; }
    Keys.aim(a === 'amove' ? { amove: true, range: 0 } : a === 'move' ? { move: true, range: 0 } : { patrol: true, range: 0 });
  },
  // a few times a second: the selected unit (or your hero) in the middle panel
  tick(h) {
    if (!this.on) return;
    const u = Sel.u && Sel.u.alive ? Sel.u : h, k = u === h ? 'me' : Sel.portraitKey(u);
    if (k !== this.key) {
      this.key = k;
      $('wcpimg').src = (u === h ? portraits[h.hid] : Sel.portrait(u)) || '';
      $('wcon').style.setProperty('--rel', u === h ? '#62e36f' : '#' + Sel.color(u).toString(16).padStart(6, '0'));
    }
    $('wcname').textContent = u === h ? HEROES[h.hid].name : Sel.title(u);
    $('wcsub').textContent = u.kind === 'hero' ? t('wc_level', { n: u.level, role: HEROES[u.hid].role }) : Sel.subtitle(u);
    $('wclv').hidden = u.kind !== 'hero'; $('wclv').textContent = u.level || '';
    $('wchpt').textContent = `${Math.ceil(Math.max(0, u.hp))} / ${Math.round(u.maxHp)}`;
    $('wcmpt').textContent = u.maxMana > 0 ? `${Math.floor(u.mana)} / ${Math.round(u.maxMana)}` : '';
    const xp = u.kind === 'hero' ? (u.level >= RULE.maxLevel ? 1 : clamp(u.xp / xpNeed(u.level), 0, 1)) : 0;
    $('wcxp').hidden = u.kind !== 'hero'; $('wcxpf').style.width = xp * 100 + '%';
    const { rows, fx } = Sel.stats(u);
    const st = rows.map(([n, v, tip]) => `<div${tip ? ` title="${escHtml(String(tip))}"` : ''}><span>${n}</span><b>${v}</b></div>`).join('');
    if ($('wcst').dataset.v !== st) { $('wcst').innerHTML = st; $('wcst').dataset.v = st; }
    const f = fx.map(([c, s]) => `<span style="color:${c}">${s}</span>`).join('');
    if ($('wcfx').dataset.v !== f) { $('wcfx').innerHTML = f; $('wcfx').dataset.v = f; }
    if (this.mode === 'hook') {
      // Hook Clash keeps its goods as levels, not as item slots: show what is owned, with its level
      const own = Object.keys(HK_ITEM).filter(k => hkI(h, k) > 0), sig = own.map(k => k + hkI(h, k)).join(',');
      const inv = $('hkinv'); if (inv && inv.dataset.hk !== sig) { inv.dataset.hk = sig;
        inv.innerHTML = Array.from({ length: HK_SLOTS }, (_, i) => { const k = own[i]; return k ? `<span class="slot full hks" title="${escHtml(t('hs_' + k))}">${svgI(HK_ITEM[k].icon, 20)}<i>${hkI(h, k)}</i></span>` : '<span class="slot"></span>'; }).join(''); }
    }
    const gb = $('abs').querySelector('.c-glyph');
    if (gb) { const cd = Math.max(0, glyphReady[h.team] - gameT); gb.style.setProperty('--cd', (cd > 0 ? cd / RULE.glyphCd * 360 : 0) + 'deg'); }
    // the command buttons light up while their order waits for a click
    const p = Keys.pending;
    for (const b of $('abs').querySelectorAll('[data-cmd]')) b.classList.toggle('on', !!p && ((b.dataset.cmd === 'amove' && !!p.amove) || (b.dataset.cmd === 'move' && !!p.move) || (b.dataset.cmd === 'patrol' && !!p.patrol)));
  },
};

// the tower defences: their numbers on the left, the chosen tower in the middle and the tower buttons as the card
Console.buildTD = function () {
  if (!$('tdbar')) return;
  this.on = true; this.mode = 'td'; document.body.classList.add('wc', 'wctd');
  $('hud').insertAdjacentHTML('beforeend', `<div id="wcon" class="td">
      <div class="wcp wc-mm wc-mi" id="wcmm"></div>
      <div class="wcp wc-info" id="wctdi"><div class="tdhint">${t('wc_td_hint')}</div></div>
      <div class="wcp wc-cmd" id="wccmd"></div></div>`);
  $('wcmm').appendChild($('tdtop')); $('wctdi').appendChild($('tdsel')); $('wccmd').appendChild($('tdbar'));
  resize();
};

// patrol: walk to the far spot attacking whatever comes, then back, again and again
function patrolTick(dt) {
  const h = player; if (!PATROL || !h) return;
  if (!h.alive || over) { PATROL = null; return; }
  const to = PATROL.pts[PATROL.i];
  PATROL.t -= dt;
  // turn round at the end, or where the way there ends short of it (and idle) after a fight
  const idle = !h.target && !(h.path && h.path.length);
  if ((h.x - to.x) ** 2 + (h.z - to.z) ** 2 < 2.2 || (idle && PATROL.t <= 0)) { PATROL.i = 1 - PATROL.i; PATROL.t = 1.5; const n = PATROL.pts[PATROL.i]; playerAmove(n.x, n.z); return; }
  if (!idle) PATROL.t = 1.5;
}
function startPatrol(x, z) {
  const h = player; if (!h || !h.alive) return;
  FOLLOW = null; PATROL = { pts: [{ x: h.x, z: h.z }, { x, z }], i: 1, t: 1.5 }; playerAmove(x, z);
}

// follow: keep a few steps behind a friend while it lives; the hero fights back as usual when it stops
function startFollow(u) {
  const h = player; if (!h || !h.alive) return;
  PATROL = null; FOLLOW = { u, t: 0 }; playerMove(u.x, u.z); moveMarker(u.x, u.z, 0x43b8ff);
}
function followTick(dt) {
  const h = player; if (!FOLLOW || !h) return;
  const u = FOLLOW.u;
  if (!h.alive || over || !u.alive || (player && isHiddenFrom(u, h.team))) { FOLLOW = null; return; }
  FOLLOW.t -= dt; if (FOLLOW.t > 0) return; FOLLOW.t = isGuest() ? 1 : .35;
  const dx = h.x - u.x, dz = h.z - u.z, d = Math.hypot(dx, dz), keep = u.r + h.r + 1.6;
  if (d <= keep + .6) return;
  const x = u.x + dx / d * keep, z = u.z + dz / d * keep;
  if (isGuest()) { playerMove(x, z); return; }
  // a fight picked up on the way is dropped once the friend gets away: following comes first, as in the classic games
  if (h.target && d > keep + 4) { PHYS.drop(h); h.target = null; }
  if (!h.target) setGoal(h, x, z, true);
}
