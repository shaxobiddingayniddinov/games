'use strict';
// ===== F: mobile-style controls, recall, battle spell, zoom, fullscreen =====
Object.assign(ICONS, {
  heal: '<path d="M12 21s-7-4.5-9-9a5 5 0 0 1 9-4 5 5 0 0 1 9 4c-2 4.5-9 9-9 9z"/><path d="M12 9v6M9 12h6"/>',
  blink: '<path d="M4 18l6-6-6-6"/><path d="M12 18l6-6-6-6"/>',
  recall: '<path d="M4 20h16"/><path d="M6 20V10l6-6 6 6v10"/><path d="M10 20v-5h4v5"/>',
  creep: '<circle cx="12" cy="8" r="3.5"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7"/>',
  tower: '<path d="M7 21V9h10v12"/><path d="M6 9V4h3v2h2V4h2v2h2V4h3v5"/><path d="M10 21v-4h4v4"/>',
  axe: '<path d="M5 21L17 9"/><path d="M14 4c3 0 6 3 6 6l-4 1-3-3z"/>',
  rage: '<path d="M12 3l2 5 5 1-4 4 1 6-4-3-4 3 1-6-4-4 5-1z"/>',
  leap: '<path d="M3 19c4-12 14-12 18 0"/><path d="M17 15l4 4-5 1"/>',
  quake: '<path d="M2 12h3l2-5 3 10 3-12 3 9 2-2h4"/>',
  poison: '<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/><circle cx="10" cy="14" r="1"/><circle cx="14" cy="16" r="1"/>',
  cloak: '<path d="M12 3c-4 0-7 4-7 9v9l3-2 2 2 2-2 2 2 2-2 3 2v-9c0-5-3-9-7-9z"/><circle cx="9.5" cy="11" r="1"/><circle cx="14.5" cy="11" r="1"/>',
  flip: '<path d="M20 12a8 8 0 0 1-14 5"/><path d="M4 12a8 8 0 0 1 14-5"/><path d="M18 3v4h-4M6 21v-4h4"/>',
  rain: '<path d="M6 3l-2 6M11 3l-2 6M16 3l-2 6M21 3l-2 6"/><path d="M4 15l-1 4M9 15l-1 4M14 15l-1 4M19 15l-1 4"/>',
  sword: '<path d="M14.5 3H21v6.5L10 20.5 3.5 14z"/><path d="M6 12l6 6M3 21l3-3"/>',
  full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  zin: '<circle cx="11" cy="11" r="7"/><path d="M8 11h6M11 8v6M16 16l5 5"/>',
  zout: '<circle cx="11" cy="11" r="7"/><path d="M8 11h6M16 16l5 5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
});

// remembered choices from the last match
try {
  const p = localStorage.getItem('toj_pick'); if (p && HERO_IDS.includes(p)) pick = p;
  const sp = localStorage.getItem('toj_spell'); if (sp && SPELLS[sp]) spellPick = sp;
} catch (e) { }

let camPeek = null;
// on a computer the camera is free, as in the classic strategy games: it stays put while the hero walks, the mouse
// at the screen's edge (or the arrow keys) slides it, Space centres it on the hero and keeps it there while held;
// phones keep the camera that follows the hero
const CAM_FREE = !IS_TOUCH && !HEADLESS;
const EdgeCam = { mx: -1, my: -1, inside: false, keys: new Set() };
function cap(el, id) { try { el.setPointerCapture(id); } catch (e) { } }
const ZMIN = .55, ZMAX = 1.7;
function camZoom() { return zoom * (IS_TOUCH ? .86 : 1); }
function setZoom(z) { zoom = clamp(z, ZMIN, ZMAX); }
// area radius drawn for 'point' abilities while aiming
const AIM_AREA = { alanga: [0, 0, 3.5, 8], boron: [0, 0, 4.5, 9], soya: [0, 0, 0, 6] };

const Ctl = {
  aim: null, atkMode: null, atkT: 0, recall: null, ptrs: new Map(), pinch: null,
  s: 1, shE: 0, recallFx: 0, rotPaused: false,

  // ---------- one-time setup (boot) ----------
  init() {
    if (HEADLESS) return;
    $('tc').innerHTML = `<div id="jzone"></div><div id="joy"><div id="knob"></div></div>
      <div id="tcl">
        <button id="tatk" aria-label="${tr('a_attack')}">${svgI('sword', 40)}</button>
        <div id="tabs"></div>
        <button id="tcreep" class="tmini" aria-label="${tr('a_atk_creep')}">${svgI('creep', 20)}</button>
        <button id="ttower" class="tmini" aria-label="${tr('a_atk_tower')}">${svgI('tower', 20)}</button>
        <button id="tspell" class="tsp" aria-label="${tr('a_spell')}"><span class="ic"></span><span class="cdv"></span><span class="cdt"></span></button>
        <button id="trecall" class="tsp" aria-label="${tr('a_recall')}"><span class="ic">${svgI('recall', 22)}</span><span class="cdv"></span><span class="cdt"></span></button>
      </div>
      <div id="tcancel" hidden>${svgI('x', 22)}<span>${tr('cancel')}</span></div>`;
    $('hud').insertAdjacentHTML('beforeend', `<button id="camback" hidden>${svgI('recall', 18)}<span>${tr('cam_back')}</span></button>`);
    const tb = $('topbtns');
    tb.insertAdjacentHTML('afterbegin', (IS_TOUCH ? '' : `<button class="rb" id="zoutBtn" aria-label="${tr('a_zout')}">${svgI('zout', 22)}</button><button class="rb" id="zinBtn" aria-label="${tr('a_zin')}">${svgI('zin', 22)}</button>`)
      + `<button class="rb" id="fsBtn" aria-label="${tr('a_full')}">${svgI('full', 22)}</button>`);
    if (!IS_TOUCH) { $('zinBtn').onclick = () => setZoom(zoom - .15); $('zoutBtn').onclick = () => setZoom(zoom + .15); }
    $('fsBtn').onclick = () => this.full();
    $('rot').innerHTML = `${svgI('phone', 54)}<b>${tr('rot_title')}</b><span>${tr('rot_txt')}</span>`;

    this.mkMeshes(); this.joystick(); this.attackBtns(); this.aimBtns(); this.pinchZoom(); this.minimapPeek();
    $('tspell').addEventListener('pointerdown', e => { e.preventDefault(); this.castSpell(); });
    $('trecall').addEventListener('pointerdown', e => { e.preventDefault(); this.toggleRecall(); });
    $('camback').addEventListener('click', () => this.camHome());
    if (CAM_FREE) {
      addEventListener('mousemove', e => { EdgeCam.mx = e.clientX; EdgeCam.my = e.clientY; EdgeCam.inside = true; });
      document.documentElement.addEventListener('mouseleave', () => { EdgeCam.inside = false; });
      addEventListener('blur', () => { EdgeCam.inside = false; EdgeCam.keys.clear(); });
      const arrow = { ArrowLeft: 1, ArrowRight: 1, ArrowUp: 1, ArrowDown: 1 };
      addEventListener('keydown', e => { if (arrow[e.code] && started) { EdgeCam.keys.add(e.code); e.preventDefault(); } });
      addEventListener('keyup', e => EdgeCam.keys.delete(e.code));
    }
    addEventListener('keydown', e => {
      if (!started || over) return; const k = e.key.toLowerCase();
      if (k === '=' || k === '+') setZoom(zoom - .12);
      else if (k === '-' || k === '_') setZoom(zoom + .12);
    });
    addEventListener('resize', () => this.layout()); addEventListener('orientationchange', () => setTimeout(() => this.layout(), 200));
    this.layout();
  },

  // ---------- menu additions ----------
  menu() {
    const sp = $('spells'), qu = $('qual');
    const drawS = () => {
      sp.innerHTML = Object.entries(SPELLS).map(([k, s]) => `<button data-s="${k}" class="${k === spellPick ? 'on' : ''}">${s.img ? `<img class="spi" alt="" src="${s.img}">` : svgI(s.icon, 20)}<span>${s.name}</span></button>`).join('');
      $('sdesc').textContent = SPELLS[spellPick].d + ' ' + tr('cd_line', { cd: SPELLS[spellPick].cd }) + '.';
    };
    sp.onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; spellPick = b.dataset.s; try { localStorage.setItem('toj_spell', spellPick); } catch (er) { } Snd.init(); Snd.play('click'); drawS(); };
    qu.innerHTML = Object.entries(QUALITY).map(([k, q]) => `<button data-q="${k}" class="${k === QKEY ? 'on' : ''}">${q.name}</button>`).join('');
    qu.onclick = e => {
      const b = e.target.closest('[data-q]'); if (!b || b.dataset.q === QKEY) return;
      try { localStorage.setItem('toj_q', b.dataset.q); localStorage.setItem('toj_pick', pick); } catch (er) { }
      $('qnote').textContent = tr('gfx_reload'); setTimeout(() => location.reload(), 250);
    };
    drawS();
    if (IS_TOUCH) $('ctrlsTxt').innerHTML = tr('ctrls_touch');
    const lg = $('langs');
    lg.innerHTML = Object.entries(LANGS).map(([k, v]) => `<button data-l="${k}" class="${k === LANG ? 'on' : ''}">${v}</button>`).join('');
    lg.onclick = e => {
      const b = e.target.closest('[data-l]'); if (!b || b.dataset.l === LANG) return;
      try { localStorage.setItem('toj_pick', pick); localStorage.setItem('toj_spell', spellPick); } catch (er) { }
      $('qnote').textContent = tr('lang_reload'); setLang(b.dataset.l);
    };
  },

  // ---------- match start ----------
  start() {
    try { localStorage.setItem('toj_pick', pick); localStorage.setItem('toj_spell', spellPick); } catch (e) { }
    if (!Hub.fullscreen() && IS_TOUCH) this.full(true);
    this.layout();
  },
  hud() {
    const d = HEROES[player.hid];
    $('tabs').innerHTML = abOf(player).map((a, i) => `<button class="tab" data-i="${i}" aria-label="${a.name}">${abIc(a, 28)}<span class="cdv"></span><span class="cdt"></span></button>`).join('');
    $('tspell').querySelector('.ic').innerHTML = spIc(SPELLS[spellPick], 22);
    $('abs').insertAdjacentHTML('beforeend', `<span class="absep"></span>
      <button class="abx" id="dspell" aria-label="${SPELLS[spellPick].name}"><span class="ic">${spIc(SPELLS[spellPick], 22)}</span><span class="cdv"></span><span class="cdt"></span><b>${Keys.label('spell')}</b></button>
      <button class="abx" id="drecall" aria-label="${tr('a_recall')}"><span class="ic">${svgI('recall', 22)}</span><span class="cdv"></span><span class="cdt"></span><b>${Keys.label('recall')}</b></button>`);
    $('dspell').addEventListener('pointerdown', e => { e.preventDefault(); this.castSpell(); });
    $('drecall').addEventListener('pointerdown', e => { e.preventDefault(); this.toggleRecall(); });
    const tip = (el, html) => { el.addEventListener('pointerover', () => showTip(el, html)); el.addEventListener('pointerout', hideTip); };
    tip($('dspell'), `<b>${Keys.label('spell')} · ${SPELLS[spellPick].name}</b><br>${SPELLS[spellPick].d}<br><small>${tr('cd_line', { cd: SPELLS[spellPick].cd })}</small>`);
    tip($('drecall'), `<b>${Keys.label('recall')} · ${tr('a_recall')}</b><br>${tr('recall_tip')}`);
    this.layout();
  },

  // ---------- layout of touch buttons ----------
  layout() {
    const s = this.s = clamp(Math.min(innerHeight / 420, innerWidth / 820), .7, 1.2);
    const tc = $('tc'); if (!tc) return; tc.style.setProperty('--s', s); $('hud').style.setProperty('--s', s); // the touch hero bar sits between the joystick and the buttons
    const AX = 104, AY = 92;
    const put = (el, cx, cy, size) => { if (!el) return; el.style.width = el.style.height = size * s + 'px'; el.style.right = (cx - size / 2) * s + 'px'; el.style.bottom = (cy - size / 2) * s + 'px'; };
    const arc = (el, deg, r, size) => { const a = deg * Math.PI / 180; put(el, AX - r * Math.cos(a), AY + r * Math.sin(a), size); };
    put($('tatk'), AX, AY, 96);
    [188, 148, 110, 74].forEach((deg, i) => arc(document.querySelector(`#tabs .tab[data-i="${i}"]`), deg, 114, 66));
    arc($('tcreep'), 228, 74, 44); arc($('ttower'), 300, 74, 44);
    put($('tspell'), 292, 36, 52); put($('trecall'), 352, 36, 52);
    const c = $('tcancel'); c.style.right = (AX - 50) * s + 'px'; c.style.bottom = 296 * s + 'px';
    this.orient();
  },
  orient() {
    const portrait = IS_TOUCH && innerHeight > innerWidth * 1.05;
    document.body.classList.toggle('portrait', portrait);
    if (portrait && started && !over && !paused) { paused = true; this.rotPaused = true; }
    else if (!portrait && this.rotPaused) { paused = false; this.rotPaused = false; }
    if (!portrait && started) Hub.lockLandscape();
  },
  full(force) {
    const el = document.documentElement, fs = document.fullscreenElement || document.webkitFullscreenElement;
    const lock = () => { try { const p = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (p && p.catch) p.catch(() => { }); } catch (e) { } };
    if (fs && !force) { (document.exitFullscreen || document.webkitExitFullscreen || (() => { })).call(document); return; }
    if (fs) { lock(); return; }
    const req = el.requestFullscreen || el.webkitRequestFullscreen; if (!req) return;
    try { Promise.resolve(req.call(el, { navigationUI: 'hide' })).then(lock).catch(() => { }); } catch (e) { }
  },

  // ---------- world-space indicators ----------
  mkMeshes() {
    const M = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: T.DoubleSide });
    const flat = g => g.rotateX(Math.PI / 2);
    const ar = new T.Group();
    ar.add(new T.Mesh(flat(new T.PlaneGeometry(1, 1)).translate(0, 0, .5), M(0x9fe8ff, .28)));
    const head = new T.Shape(); head.moveTo(-1, 0); head.lineTo(1, 0); head.lineTo(0, 1.5); head.closePath();
    ar.add(new T.Mesh(flat(new T.ShapeGeometry(head)), M(0x9fe8ff, .6)));
    const area = new T.Group();
    area.add(new T.Mesh(flat(new T.CircleGeometry(1, 48)), M(0x9fe8ff, .18)));
    area.add(new T.Mesh(flat(new T.RingGeometry(.93, 1, 48)), M(0x9fe8ff, .8)));
    const tr = new T.Mesh(flat(new T.RingGeometry(.82, 1, 48)), M(0xff4d4d, .85));
    for (const m of [ar, area, tr]) { m.visible = false; m.renderOrder = 5; scene.add(m); }
    this.arrow = ar; this.area = area; this.tring = tr;
  },
  tint(col) { for (const m of [...this.arrow.children, ...this.area.children]) m.material.color.setHex(col); },

  // ---------- floating joystick ----------
  joystick() {
    const jz = $('jzone'), jy = $('joy'), knob = $('knob'); let jid = null, jc = null;
    jz.addEventListener('pointerdown', e => {
      e.preventDefault(); if (jid !== null || !started) return; Snd.init(); this.camHome(); jid = e.pointerId; cap(jz, jid);
      const R = jy.offsetWidth / 2, x = clamp(e.clientX, R + 6, innerWidth * .5), y = clamp(e.clientY, R + 6, innerHeight - R - 6);
      jy.style.left = x - R + 'px'; jy.style.top = y - R + 'px'; jy.style.bottom = 'auto'; jy.classList.add('on');
      jc = { x, y, R }; jmove(e);
    });
    const jmove = e => {
      if (e.pointerId !== jid) return; let dx = e.clientX - jc.x, dy = e.clientY - jc.y; const L = Math.hypot(dx, dy), m = jc.R * .75;
      if (L > m) { dx *= m / L; dy *= m / L; } knob.style.transform = `translate(${dx}px,${dy}px)`; joy = { x: dx / m, y: -dy / m };
    };
    jz.addEventListener('pointermove', jmove);
    const jend = e => {
      if (e.pointerId !== jid) return; jid = null; joy = null; knob.style.transform = ''; jy.classList.remove('on'); jy.style.left = jy.style.top = jy.style.bottom = '';
      if (player) { stopMove(player); playerIdleAcquire = true; }
    };
    jz.addEventListener('pointerup', jend); jz.addEventListener('pointercancel', jend);
  },

  // ---------- attack buttons (hold to keep attacking) ----------
  attackBtns() {
    const bind = (id, mode) => {
      const b = $(id);
      b.addEventListener('pointerdown', e => { e.preventDefault(); if (!started) return; Snd.init(); cap(b, e.pointerId); b.classList.add('press'); this.atkMode = mode; this.atkT = .25; this.acquire(true); });
      const up = () => { b.classList.remove('press'); if (this.atkMode === mode) this.atkMode = null; };
      b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up);
    };
    bind('tatk', 'any'); bind('tcreep', 'creep'); bind('ttower', 'bld');
  },
  acquire(force) {
    const h = player; if (!h || !h.alive) return;
    const R = h.range + 7, mode = this.atkMode || 'any';
    const ok = (u, extra = 0) => u.alive && u.team !== h.team && u.kind !== 'fount' && !(u.isBld && u.invuln()) && !stealthed(u, h.team) && fowSees(h.team, u) && d2(u, h) < (R + u.r + extra) ** 2;
    const by = (a, b) => d2(a, h) - d2(b, h);
    let t = null;
    if (mode === 'creep') {
      const cs = units.filter(u => (u.kind === 'creep' || (u.kind === 'neutral' && (!u.boss || u.aggro === h))) && ok(u)), dmg = h.curDmg();
      // an allied creep low enough to finish is a deny: taken only when one blow will do it
      const dn = units.filter(u => u.alive && canDeny(h, u) && u.hp <= dmg * 1.15 && d2(u, h) < (R + u.r) ** 2);
      t = cs.filter(u => u.hp <= dmg * 1.15).sort(by)[0] || dn.sort(by)[0] || cs.sort((a, b) => a.hp - b.hp)[0];
    } else if (mode === 'bld') t = units.filter(u => u.isBld && ok(u, 6)).sort(by)[0];
    else t = units.filter(u => u.kind === 'hero' && ok(u)).sort(by)[0] || units.filter(u => !u.isBld && ok(u) && (u.team !== 2 || u.aggro === h)).sort(by)[0] || units.filter(u => u.isBld && ok(u, 4)).sort(by)[0];
    const cur = h.target && validTarget(h, h.target) ? h.target : null;
    if (!t) { if (force && !cur) announce(mode === 'bld' ? tr('no_tower_near') : mode === 'creep' ? tr('no_creep_near') : tr('no_enemy_near'), '#ccc'); return; }
    const better = !cur || (mode === 'any' && t.kind === 'hero' && cur.kind !== 'hero') || (mode === 'creep' && cur.kind !== 'creep' && cur.kind !== 'neutral') || (mode === 'bld' && !cur.isBld);
    if (t !== cur && (force || better)) playerAttack(t);
  },

  // ---------- skill buttons: tap = quick cast, drag = aim ----------
  aimBtns() {
    const tabs = $('tabs');
    tabs.addEventListener('pointerdown', e => {
      const b = e.target.closest('.tab'); if (!b || this.aim || !started) return; e.preventDefault(); Snd.init();
      cap(b, e.pointerId); b.classList.add('press');
      const i = +b.dataset.i; this.aim = { i, pid: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, drag: false, cancel: false, btn: b };
      const a = abOf(player)[i]; if (a.range) showAim(a.range);
    });
    tabs.addEventListener('pointermove', e => {
      const A = this.aim; if (!A || e.pointerId !== A.pid) return;
      A.dx = e.clientX - A.x0; A.dy = e.clientY - A.y0;
      if (!A.drag && Math.hypot(A.dx, A.dy) > 14 * this.s) { A.drag = true; $('tcancel').hidden = false; }
      const r = $('tcancel').getBoundingClientRect();
      A.cancel = A.drag && e.clientX >= r.left - 10 && e.clientX <= r.right + 10 && e.clientY >= r.top - 10 && e.clientY <= r.bottom + 10;
      $('tcancel').classList.toggle('hot', A.cancel);
    });
    const end = e => {
      const A = this.aim; if (!A || e.pointerId !== A.pid) return;
      this.aim = null; A.btn.classList.remove('press'); $('tcancel').hidden = true; $('tcancel').classList.remove('hot');
      this.arrow.visible = this.area.visible = false; showAim(0);
      if (e.type === 'pointercancel' || A.cancel) return;
      if (!A.drag) { castAuto(A.i); return; }
      const t = this.aimPoint(A); if (t) this.tryCast(A.i, t.x, t.z);
    };
    tabs.addEventListener('pointerup', end); tabs.addEventListener('pointercancel', end);
  },
  aimPoint(A) {
    const h = player, a = abOf(h)[A.i], L = Math.hypot(A.dx, A.dy);
    if (a.aim === 'self' || L < 1) return { x: h.x, z: h.z };
    const ux = A.dx / L, uz = A.dy / L; // camera looks from +z, so screen down = +z
    if (a.aim === 'dir') return { x: h.x + ux * a.range, z: h.z + uz * a.range, ux, uz, len: a.range };
    const f = clamp(L / (95 * this.s), .12, 1), len = a.range * f;
    return { x: h.x + ux * len, z: h.z + uz * len, ux, uz, len };
  },
  tryCast(i, tx, tz) {
    const h = player; if (!h || !h.alive) return;
    const a = abOf(h)[i], L = abLevel(h, i);
    if (L <= 0) { announce(i === 3 ? tr('ult_locked') : tr('not_learned'), '#ccc'); return; }
    if (h.cds[i] > 0) return;
    if (h.mana < a.mana) { announce(tr('no_mana'), '#7fb2ff'); return; }
    castAbility(h, i, tx, tz);
  },
  drawAim() {
    const A = this.aim; if (!A || !A.drag || !player) { this.arrow.visible = this.area.visible = false; return; }
    const h = player, a = abOf(h)[A.i], t = this.aimPoint(A);
    this.tint(A.cancel ? 0xff5a5a : 0x9fe8ff);
    if (a.aim === 'self' || !t.ux) { this.arrow.visible = false; this.area.visible = false; return; }
    const ang = Math.atan2(t.ux, t.uz), len = hideReach() && a.aim === 'dir' ? 5 : Math.max(1.5, t.len); // a fixed pointer, so the drag does not reveal the reach
    const body = this.arrow.children[0], head = this.arrow.children[1];
    this.arrow.visible = true; this.arrow.position.set(h.x, gy(h.x, h.z) + .24, h.z); this.arrow.rotation.y = ang;
    const w = a.aim === 'dir' ? 1.6 : .5; body.scale.set(w, 1, Math.max(.1, len - 1.6)); head.position.z = len - 1.6; head.scale.setScalar(a.aim === 'dir' ? 1.1 : .6);
    const R = a.aim === 'point' ? ((AIM_AREA[h.hid] || [])[A.i] || 4) : a.aim === 'blink' ? 1.6 : 0;
    this.area.visible = R > 0; if (R) { this.area.position.set(t.x, gy(t.x, t.z) + .25, t.z); this.area.scale.setScalar(R); }
  },

  // ---------- pinch zoom & minimap peek ----------
  pinchZoom() {
    const cv = renderer.domElement, P = this.ptrs;
    const dist = () => { const [a, b] = [...P.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
    cv.addEventListener('pointerdown', e => { if (e.pointerType !== 'touch') return; P.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (P.size === 2) this.pinch = { d: dist(), z: zoom }; });
    cv.addEventListener('pointermove', e => { if (!P.has(e.pointerId)) return; P.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (this.pinch && P.size >= 2) setZoom(this.pinch.z * this.pinch.d / dist()); });
    const up = e => { P.delete(e.pointerId); if (P.size < 2) this.pinch = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  },
  // minimap like a classic MOBA: left click / tap / drag moves the camera and leaves it there,
  // right click walks the hero; Space, the "back to hero" button or the joystick bring the camera home
  minimapPeek() {
    const mm = $('mmc'); let pid = null;
    const at = e => { const r = mm.getBoundingClientRect(); return { x: clamp((e.clientX - r.left) / r.width * MAP - HALF, -HALF, HALF), z: clamp((e.clientY - r.top) / r.height * MAP - HALF, -HALF, HALF) }; };
    mm.addEventListener('contextmenu', e => e.preventDefault());
    mm.addEventListener('pointerdown', e => {
      e.preventDefault(); if (!started || over) return;
      if (e.button === 2) { const p = at(e); PATROL = FOLLOW = null; playerMove(p.x, p.z); return; }
      pid = e.pointerId; cap(mm, pid); this.camTo(at(e));
    });
    mm.addEventListener('pointermove', e => { if (e.pointerId === pid) this.camTo(at(e)); });
    const up = e => { if (e.pointerId === pid) pid = null; };
    mm.addEventListener('pointerup', up); mm.addEventListener('pointercancel', up);
  },
  camTo(p) { camPeek = p; $('camback').hidden = false; },
  camHome() { const b = $('camback'); if (b) b.hidden = true; camPeek = CAM_FREE && player ? { x: player.x, z: player.z } : null; },
  // the free camera: slide it while the mouse rests at a screen edge or an arrow key is down
  edgePan(dt) {
    if (!CAM_FREE || Modes.td || !player) return;
    if (!camPeek) camPeek = { x: camTarget.x, z: camTarget.z };
    const m = 12, K = EdgeCam.keys; let dx = 0, dz = 0;
    if (EdgeCam.inside && document.hasFocus()) {
      if (EdgeCam.mx <= m) dx--; else if (EdgeCam.mx >= innerWidth - 1 - m) dx++;
      if (EdgeCam.my <= m) dz--; else if (EdgeCam.my >= innerHeight - 1 - m) dz++;
    }
    if (K.has('ArrowLeft')) dx--; if (K.has('ArrowRight')) dx++; if (K.has('ArrowUp')) dz--; if (K.has('ArrowDown')) dz++;
    dx = clamp(dx, -1, 1); dz = clamp(dz, -1, 1); if (!dx && !dz) return;
    const sp = 62 * Math.max(.6, camZoom()) * dt / (dx && dz ? Math.SQRT2 : 1);
    const bx = Modes.on ? (Modes.cur() === 'hook' ? HK.rw + HK.iw + 4 : 48) : HALF, bz = Modes.on ? (Modes.cur() === 'hook' ? HK.hz + 6 : 48) : HALF;
    camPeek = { x: clamp(camPeek.x + dx * sp, -bx, bx), z: clamp(camPeek.z + dz * sp, -bz, bz) };
  },

  // ---------- recall ----------
  toggleRecall() {
    if (Modes.on) return;
    const h = player; if (!h || !h.alive || over) return;
    if (h.recallT) { this.cancelRecall(true); return; }
    if (d2(h, FOUNT[h.team]) < 16 * 16) { announce(tr('already_base'), '#ccc'); return; }
    if (h.stunned()) return;
    stopMove(h); h.target = null; this.atkMode = null;
    h.recallT = gameT + 4; this.recall = { hp: h.hp, cast: h.castAt || 0, x: h.x, z: h.z };
    Snd.play('recall', h); announce(tr('recalling'), '#9fd0ff');
  },
  cancelRecall(say) { if (player) player.recallT = 0; this.recall = null; if (say) announce(tr('recall_cancel'), '#ccc'); },
  tickRecall(dt) {
    const h = player, R = this.recall; if (!h || !h.recallT || !R) return;
    if (!h.alive) { this.cancelRecall(false); return; }
    const moved = Math.hypot(h.x - R.x, h.z - R.z) > .8;
    if (h.moving || moved || (h.castAt || 0) !== R.cast || h.hp < R.hp - .5 || h.target || h.stunned()) { this.cancelRecall(true); return; }
    R.hp = h.hp;
    this.recallFx -= dt; if (this.recallFx <= 0) { this.recallFx = .3; ringFx(h.x, h.z, 2.6, 0x7fc8ff, .45); burst(h.x, .6, h.z, 0x9fd8ff, 4, 2, .6); }
    if (gameT >= h.recallT) {
      const f = FOUNT[h.team]; burst(h.x, 1.5, h.z, 0x9fd8ff, 30, 8, .7);
      h.x = f.x + rand(-2.5, 2.5); h.z = f.z + rand(-2.5, 2.5); stopMove(h); h.target = null; h.recallT = 0; this.recall = null;
      ringFx(h.x, h.z, 4, 0x9fd8ff, .7); burst(h.x, 1.5, h.z, 0xffffff, 30, 8, .7); Snd.play('portal', h);
      camTarget.x = h.x; camTarget.z = h.z;
    }
  },

  // ---------- battle spell ----------
  castSpell() {
    if (Modes.on) return;
    const h = player; if (!h || !h.alive || over || h.stunned()) return;
    const S = SPELLS[spellPick];
    if (h.spellCd > gameT) { announce(tr('spell_wait', { name: S.name, n: Math.ceil(h.spellCd - gameT) }), '#ccc'); return; }
    if (spellPick === 'shifo') {
      const heal = (u, f) => { const v = Math.round(u.maxHp * f); u.hp = Math.min(u.maxHp, u.hp + v); floatText(u.x, u.z, '+' + v, '#7dff8a', 1.1); burst(u.x, 1.4, u.z, 0x7dff8a, 18, 5, .8); ringFx(u.x, u.z, 2.6, 0x7dff8a, .6); };
      heal(h, .3); for (const u of units) if (u !== h && u.alive && u.kind === 'hero' && u.team === h.team && d2(u, h) < 12 * 12) heal(u, .15);
      discFx(h.x, h.z, 12, 0x7dff8a, .6, .18); Snd.play('heal', h);
    } else if (spellPick === 'chaqmoq') {
      const foes = units.filter(u => u.alive && u.team !== h.team && u.kind !== 'fount' && !u.isBld && !stealthed(u, h.team) && fowSees(h.team, u) && d2(u, h) < 8.5 * 8.5);
      const t = foes.filter(u => u.kind === 'hero').sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0] || foes.sort((a, b) => a.hp - b.hp)[0];
      if (!t) { announce(tr('no_enemy_8'), '#ccc'); return; }
      dealDamage(h, t, 150 + 25 * h.level, 'magic'); this.boltFx(t.x, t.z); Snd.play('zap', t);
    } else {
      let dx, dz;
      if (joy && Math.hypot(joy.x, joy.y) > .2) { dx = joy.x; dz = -joy.y; }
      else if (!IS_TOUCH && mouseG) { dx = mouseG.x - h.x; dz = mouseG.z - h.z; }
      else { dx = Math.sin(h.face); dz = Math.cos(h.face); }
      const L = Math.hypot(dx, dz) || 1; blinkTo(h, h.x + dx / L * 8, h.z + dz / L * 8); h.face = Math.atan2(dx, dz); Snd.play('whoosh', h);
    }
    if (h.recallT) this.cancelRecall(false);
    h.spellCd = gameT + S.cd;
  },
  boltFx(x, z) {
    if (HEADLESS) return;
    const g = new T.Group(); let y = 30, px = x, pz = z;
    const mat = new T.MeshBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 1, blending: T.AdditiveBlending, depthWrite: false });
    const seg = new T.CylinderGeometry(.12, .12, 1, 5).rotateX(Math.PI / 2); // unit segment along +z, so lookAt orients it
    while (y > 0) {
      const ny = Math.max(0, y - rand(3, 6)), nx = ny ? x + rand(-1.4, 1.4) : x, nz = ny ? z + rand(-1.4, 1.4) : z;
      const m = new T.Mesh(seg, mat); m.position.set((px + nx) / 2, (y + ny) / 2, (pz + nz) / 2); m.scale.z = Math.hypot(nx - px, ny - y, nz - pz); m.lookAt(nx, ny, nz); g.add(m);
      px = nx; pz = nz; y = ny;
    }
    const gl = glow(0xcfe8ff, 10, .9); gl.position.set(x, 1, z); g.add(gl);
    g.position.y = gy(x, z);
    addFx(g, .4, (o, k) => { mat.opacity = 1 - k; o.visible = k < .15 || k > .25; if (k >= .99) seg.dispose(); });
    burst(x, 1.2, z, 0xcfe8ff, 26, 9, .5); ringFx(x, z, 3, 0xcfe8ff, .35); shake = Math.max(shake, .35);
  },

  // ---------- per-frame ----------
  tick(dt) {
    const h = player; if (!h) return;
    this.tickRecall(dt);
    if (this.atkMode) { this.atkT -= dt; if (this.atkT <= 0) { this.atkT = .25; this.acquire(false); } }
    this.drawAim();
    const t = h.target;
    if (t && t.alive && t.team !== h.team && h.alive) { const k = t.r + (t.isBld ? 1.5 : .7); this.tring.visible = true; this.tring.position.set(t.x, gy(t.x, t.z) + .22, t.z); this.tring.scale.setScalar(k * (1 + Math.sin(gameT * 8) * .05)); }
    else this.tring.visible = false;
    const e = Math.round(55 * Math.max(1, camZoom())); if (e !== this.shE) { this.shE = e; const sc = sun.shadow.camera; sc.left = sc.bottom = -e; sc.right = sc.top = e; sc.updateProjectionMatrix(); }
    // spell / recall buttons
    const S = SPELLS[spellPick], cd = Math.max(0, (h.spellCd || 0) - gameT), ready = cd <= 0 && h.alive;
    for (const b of [$('tspell'), $('dspell')]) { if (!b) continue; b.classList.toggle('ready', ready); b.style.setProperty('--cd', (cd / S.cd * 360) + 'deg'); b.querySelector('.cdt').textContent = cd > 0 ? Math.ceil(cd) : ''; }
    const ch = h.recallT ? clamp(1 - (h.recallT - gameT) / 4, 0, 1) : 0;
    for (const b of [$('trecall'), $('drecall')]) { if (!b) continue; b.classList.toggle('chan', !!h.recallT); b.style.setProperty('--cd', (ch * 360) + 'deg'); b.querySelector('.cdt').textContent = h.recallT ? Math.ceil(h.recallT - gameT) : ''; }
    this.overlay(octx);
  },
  overlay(c) {
    const h = player; if (!h || !h.recallT) return;
    const p = toScreen(h.x, 5.6, h.z); if (!p) return;
    const f = clamp(1 - (h.recallT - gameT) / 4, 0, 1), w = 96, x = p.x - w / 2, y = p.y - 34;
    c.fillStyle = 'rgba(8,6,12,.8)'; rr(c, x - 2, y - 2, w + 4, 10, 4); c.fill();
    c.fillStyle = '#7fc8ff'; rr(c, x, y, w * f, 6, 3); c.fill();
    c.font = '800 12px Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'bottom'; c.fillStyle = '#cfe8ff'; c.fillText(tr('recall_label'), p.x, y - 3);
  },
};
