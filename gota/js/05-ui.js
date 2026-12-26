'use strict';
// ===== E: UI, input, render loop =====
const ICONS = {
  shield: '<path d="M12 3l7 3v5c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6z"/><path d="M12 8v8M9 11h6"/>',
  roar: '<circle cx="12" cy="13" r="2.5"/><path d="M6 13a6 6 0 0 1 12 0M3 13a9 9 0 0 1 18 0"/>',
  crack: '<path d="M2 20l5-6 3 3 4-7 3 3 5-9"/><path d="M2 22h20"/>',
  spin: '<path d="M12 4a8 8 0 1 1-8 8"/><path d="M4 6v6h6"/><circle cx="12" cy="12" r="2"/>',
  fan: '<path d="M4 20L19 5M4 20l7-15M4 20l15-7"/><path d="M15 5h4v4"/>',
  wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8"/>',
  trap: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  spear: '<path d="M3 21L18 6"/><path d="M14 3h7v7l-4-3z"/><path d="M6 14l4 4"/>',
  fire: '<path d="M12 3c1 4 6 5 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-3 1-6 1-9z"/>',
  ice: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/><path d="M9 4l3 2 3-2M9 20l3-2 3 2"/>',
  bolt: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
  meteor: '<circle cx="15" cy="15" r="5"/><path d="M3 3l8 8M8 2l5 5M2 8l5 5"/>',
};
// a skill with a painted picture shows it, the rest keep their line icon
const spIc = (sp, n) => sp.img ? `<img class="cpic" alt="" src="${sp.img}">` : svgI(sp.icon, n);
const abIc = (a, s = 26) => a.img ? `<span class="ic im"><img alt="" src="${a.img}"></span>` : `<span class="ic">${svgI(a.icon, s)}</span>`;
const svgI = (k, s = 26) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[k]}</svg>`;
let started = false, paused = false, pick = 'alanga', zoom = 1, mouseG = { x: 0, z: 0 }, portraits = {}, aimRing = null, markerT = 0;
const ray = new T.Raycaster(), ndc = new T.Vector2(), gplane = new T.Plane(new T.Vector3(0, 1, 0), 0), tmpV = new T.Vector3();

function groundAt(cx, cy) {
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
  return rayGround(ray.ray);
}
function unitAt(g) {
  let best = null, bd = 1e9;
  for (const u of units) { if (!u.alive || u === player || u.kind === 'fount') continue; const rr = u.r + (u.kind === 'hero' ? 1.8 : 1.2); const dd = d2(u, g); if (dd < rr * rr && dd < bd) { bd = dd; best = u; } }
  return best;
}
// the unit under the mouse, judged along the view ray through its body (a click on a standing unit's chest lands on
// the ground well behind its feet, so the ground point alone misses it); falls back to the ground point
const _rp = new T.Vector3();
function unitUnderRay(g) {
  const o = ray.ray.origin, d = ray.ray.direction; let best = null, bs = 1e9;
  for (const u of units) {
    if (!u.alive || u === player || u.kind === 'fount' || (player && isHiddenFrom(u, player.team))) continue;
    const top = u.isBld ? 5 : u.kind === 'hero' ? 2.6 : 1.8, rr = u.r + (u.isBld ? .6 : u.kind === 'hero' ? 1.1 : .8), y0 = gy(u.x, u.z);
    for (const f of [.3, .65, 1]) {
      _rp.set(u.x - o.x, y0 + top * f - o.y, u.z - o.z); const tt = _rp.dot(d); if (tt < 0) continue;
      const dd = _rp.lengthSq() - tt * tt; if (dd < rr * rr && dd / (rr * rr) < bs) { bs = dd / (rr * rr); best = u; }
    }
  }
  return best || unitAt(g);
}
function moveMarker(x, z, col) { ringFx(x, z, 1.6, col, .45); }
function announce(text, color = '#fff') { if (HEADLESS) return; const a = $('ann'); const d = document.createElement('div'); d.textContent = text; d.style.color = color; a.appendChild(d); setTimeout(() => d.remove(), 2800); while (a.children.length > 3) a.firstChild.remove(); }
function feed(text, color) { if (HEADLESS) return; const f = $('feed'); const d = document.createElement('div'); d.textContent = text; d.style.borderLeftColor = color; f.appendChild(d); setTimeout(() => d.remove(), 9000); while (f.children.length > 5) f.firstChild.remove(); }

// ---------- portraits ----------
// The menu shows pictures saved in assets/portraits/<id>.webp, made by renderPortraits() from each hero's own
// model (most of them load only for a match); the artifact build has no such files and renders them at boot.
function renderPortraits(ids, type = 'image/png') {
  const out = {};
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(220, 220); r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping;
  const s = new T.Scene(); s.add(new T.HemisphereLight(0xfff4e0, 0x403020, 1.3)); const dl = new T.DirectionalLight(0xffffff, 2.4); dl.position.set(3, 5, 6); s.add(dl);
  const cam = new T.PerspectiveCamera(30, 1, .1, 50); cam.position.set(1.2, 3, 6.4); cam.lookAt(0, 2, 0);
  for (const id of ids) { const m = heroModel(id, 0); m.userData.ring.visible = false; if (m.userData.mark) m.userData.mark.visible = false; if (m.userData.mixer) m.userData.mixer.update(.7); m.rotation.y = .5; s.add(m); r.render(s, cam); out[id] = r.domElement.toDataURL(type, .9); s.remove(m); }
  r.dispose(); r.forceContextLoss && r.forceContextLoss();
  return out;
}
function makePortraits() {
  if (!ON_ARTIFACT) { for (const id of HERO_IDS.concat('zanjir')) portraits[id] = 'assets/portraits/' + id + '.webp'; return; }
  Object.assign(portraits, renderPortraits(HERO_IDS));
}

// ---------- menu ----------
// the hero grid: a class filter, a random pick, small portrait cards; the picked hero's story and abilities below
let heroFilter = 'all';
const HERO_CLASSES = ['all', 'tank', 'fighter', 'assassin', 'marksman', 'mage', 'support'];
const clsLabel = c => c === 'all' ? t('all_roles') : CLS_NAME[c][{ uz: 0, ru: 1, en: 2 }[LANG] ?? 1];
function buildMenu() {
  $('hfilt').innerHTML = HERO_CLASSES.map(c => `<button data-c="${c}"${c === heroFilter ? ' class="on"' : ''}>${clsLabel(c)}</button>`).join('') + `<button data-c="rnd" class="rnd">${svgI('flip', 14)} ${t('random_hero')}</button>`;
  const shown = HERO_IDS.filter(id => heroFilter === 'all' || HEROES[id].cls === heroFilter);
  $('heroes').innerHTML = shown.map(id => { const d = HEROES[id]; return `<button class="hc${id === pick ? ' on' : ''}" data-h="${id}" title="${d.name} · ${d.role}"><img alt="" src="${portraits[id] || ''}"><span class="hn">${d.name}</span></button>`; }).join('');
  const hd = HEROES[pick];
  $('hdesc').innerHTML = `<b>${hd.name}</b> · <span class="hrole">${hd.role}</span><br>${hd.desc}<span class="habs">${hd.ab.map(a => `<span class="hab">${a.img ? `<img class="habi" alt="" src="${a.img}">` : svgI(a.icon, 16)}<b>${a.k}</b> ${a.name}<small>${a.d}</small></span>`).join('')}</span>`;
  $('hfilt').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; Snd.init(); Snd.play('click');
    if (b.dataset.c === 'rnd') { const pool = shown.filter(id => id !== pick); pick = pool[Math.floor(Math.random() * pool.length)] || pick; try { localStorage.setItem('toj_pick', pick); } catch (er) { } if (NET.code) Net.sendPick(); }
    else heroFilter = b.dataset.c;
    buildMenu();
  };
  $('heroes').onclick = e => { const b = e.target.closest('.hc'); if (!b) return; pick = b.dataset.h; Snd.init(); Snd.play('click'); buildMenu(); };
  document.querySelectorAll('#diff button').forEach(b => b.onclick = () => { document.querySelectorAll('#diff button').forEach(x => x.classList.toggle('on', x === b)); diff = DIFF[b.dataset.d]; Snd.init(); Snd.play('click'); });
  Ctl.menu(); Modes.menu();
}
// the lineup is picked first, then only its heroes' models are loaded; ready() runs once the match is on
function startGame(ready) {
  if (startGame.busy || started) return; startGame.busy = true;
  Snd.init();
  const lineup = Modes.lineup(matchLineup()), btn = $('play');
  if (btn) { btn.disabled = true; btn.dataset.txt = btn.textContent; btn.textContent = t('loading_heroes'); }
  Promise.all([loadHeroModels([...new Set([...lineup[0], ...lineup[1]])]), Modes.go() ? loadArena(Modes.cur()) : null]).then(() => {
    startGame.busy = false; if (btn) { btn.disabled = false; btn.textContent = btn.dataset.txt; }
    if (Modes.go()) Modes.begin(lineup); else beginMatch(lineup); if (ready) ready();
  });
}
function beginMatch(lineup) {
  Snd.startMusic(); Snd.play('horn'); fowInit();
  $('menu').hidden = true; $('hud').hidden = false; document.body.classList.add('playing'); if (IS_TOUCH) document.body.classList.add('touch');
  // online, every phone builds the same lineup in the same order (unit ids must match); seats say whose hero is whose
  for (const tm of [0, 1]) {
    const side = [];
    for (const id of lineup[tm]) {
      const mine = NET.on ? Net.mine(tm, id) : tm === 0 && id === pick, h = makeHero(id, tm, mine);
      if (mine) player = h; if (NET.on) Net.bindHero(h); side.push(h);
    }
    assignLanes(side);
  }
  const myLane = player.lane;
  buildHud(); resize(); Ctl.start(); started = true; camTarget = { x: player.x, z: player.z }; Console.build();
  announce(t('intro', { hero: HEROES[player.hid].name, lane: LANE_NAMES[myLane] }), TEAM_CSS[player.team]);
  setTimeout(() => announce(t('kill_toj'), '#fff'), 2600);
}
function buildHud() {
  const d = HEROES[player.hid];
  $('pimg').src = portraits[player.hid] || ''; $('pname').textContent = d.name;
  $('abs').innerHTML = abOf(player).map((a, i) => `<button class="ab" data-i="${i}" aria-label="${a.name}">${abIc(a)}<span class="cdv"></span><span class="cdt"></span><b>${Keys.label('ab' + i)}</b><em>${a.mana}</em><span class="pips"></span></button>`).join('');
  const castBtn = e => { const b = e.target.closest('[data-i]'); if (!b) return; e.preventDefault(); castAuto(+b.dataset.i); };
  $('abs').addEventListener('pointerdown', castBtn);
  $('abs').addEventListener('pointerover', e => { const b = e.target.closest('.ab'); if (!b) return; const a = abOf(player)[+b.dataset.i]; showTip(b, `<b>${Keys.label('ab' + b.dataset.i)} · ${a.name}</b><br>${a.d}<br><small>${t('cd_line', { cd: a.cd })} · ${t('mana_word')} ${a.mana}${b.dataset.i === '3' ? ' · ' + t('ult_at5') : ''}</small>`); showAim(a.range); });
  $('abs').addEventListener('pointerout', () => { hideTip(); showAim(0); });
  buildShop(); Ctl.hud(); invInit();
}
function showTip(el, html) { const t = $('tip'); t.innerHTML = html; t.hidden = false; const r = el.getBoundingClientRect(); t.style.left = Math.max(8, Math.min(innerWidth - 290, r.left + r.width / 2 - 140)) + 'px'; t.style.top = (r.top - t.offsetHeight - 10) + 'px'; }
function hideTip() { $('tip').hidden = true; }
// Hook Clash keeps the hook's reach a secret: judging the distance is part of the skill, so no range circle there
const hideReach = () => Modes.on && Modes.cur() === 'hook';
function showAim(r) { if (!aimRing) return; if (hideReach()) r = 0; aimRing.visible = r > 0; aimRing.scale.setScalar(r || 1); }
// at: a spot picked with the mouse in click-to-aim mode
function castAuto(i, at) {
  const h = player; if (!h || !h.alive) return;
  const a = abOf(h)[i];
  let tx, tz;
  if (at) { tx = at.x; tz = at.z; }
  else if (!IS_TOUCH && !a.aim.startsWith('self') && mouseG) { tx = mouseG.x; tz = mouseG.z; }
  else {
    const reach = a.range + 3;
    const foe = units.filter(u => u.alive && u.kind === 'hero' && u.team !== h.team && d2(u, h) < reach * reach).sort((x, y) => d2(x, h) - d2(y, h))[0]
      || (a.aim === 'blink' ? null : nearestEnemy(h, a.range, u => !u.isBld));
    if (a.need === 'ally') { const al = allyHeroesIn(h.team, h.x, h.z, reach).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0] || h; tx = al.x; tz = al.z; }
    else if (a.aim === 'blink') {
      if (joy && Math.hypot(joy.x, joy.y) > .2) { tx = h.x + joy.x * 10; tz = h.z - joy.y * 10; }
      else { tx = h.x + Math.sin(h.face) * a.range; tz = h.z + Math.cos(h.face) * a.range; }
    } else if (foe) { tx = foe.x; tz = foe.z; } else { tx = h.x + Math.sin(h.face) * a.range * .7; tz = h.z + Math.cos(h.face) * a.range * .7; }
  }
  const L = abLevel(h, i);
  if (L <= 0) { announce(i === 3 ? t('ult_locked') : t('not_learned'), '#ccc'); return; }
  if (h.cds[i] > 0) return;
  if (h.mana < a.mana) { announce(t('no_mana'), '#7fb2ff'); return; }
  if (silenced(h)) { announce(t('silenced'), '#c9a8ff'); return; }
  // Hook Clash: the hook is always aimed first (a ghost chain shows where it goes), then thrown with a click
  if (!at && !IS_TOUCH && (Keys.clickCast || (Modes.on && Modes.cur() === 'hook' && i === 0)) && !a.aim.startsWith('self')) { Keys.aim({ ab: i, range: a.range }); return; }
  castAbility(h, i, tx, tz);
}

// ---------- shop ----------
function buildShop() { Shop.build(); }
function toggleShop(v) { const s = $('shop'); s.hidden = v === undefined ? !s.hidden : !v; if (!s.hidden) { Shop.detail(); Shop.refresh(true); } else hideTip(); Snd.play('click'); }
function toggleBoard(v) { const s = $('board'); s.hidden = v === undefined ? !s.hidden : !v; }

// ---------- input ----------
function initInput() {
  const cv = renderer.domElement;
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { const g = groundAt(e.clientX, e.clientY); if (g) mouseG = g; } });
  cv.addEventListener('pointerdown', e => {
    if (!started || over) return; Snd.init();
    const g = groundAt(e.clientX, e.clientY); if (!g) return; mouseG = g;
    const u = e.pointerType === 'touch' ? unitAt(g) : unitUnderRay(g), foe = u && (u.team !== player.team || canDeny(player, u));
    // right button: on a foe, attack it; on a friend that walks, follow it (as in the classic games); else walk there
    const order = () => { if (foe) { if (u.isBld && u.invuln()) { announce(t('bld_protected'), '#ddd'); playerMove(g.x, g.z); } else playerAttack(u); } else if (u && u.team === player.team && !u.isBld) startFollow(u); else playerMove(g.x, g.z); };
    // touch: a tap selects what it hits (and attacks an enemy); empty ground clears the selection
    if (e.pointerType !== 'touch' && Keys.pending) { Keys.click(e, g, u); return; }
    if (e.pointerType !== 'touch' && (e.button === 2 || !u)) PATROL = FOLLOW = null; // a new order ends a patrol or a follow
    const st = !u && !Modes.on && (e.pointerType === 'touch' || e.button === 0) ? stallAt(g) : null;
    if (st) { openStall(st); return; } // a click on a market stall opens the shop at its goods
    if (e.pointerType === 'touch') { if (Ctl.ptrs.size > 1) return; if (u) Sel.pick(u); else Sel.clear(); if (foe) order(); return; }
    // mouse, classic RTS style: left button selects a unit (or walks on empty ground), right button walks or attacks
    if (e.button === 0) { if (u) Sel.pick(u); else playerMove(g.x, g.z); return; }
    if (e.button === 2) order();
  });
  addEventListener('wheel', e => { if (!started) return; setZoom(zoom + Math.sign(e.deltaY) * .08); }, { passive: true });
  // the rebindable keys live in Keys (11-keys.js); Esc always closes and cancels
  addEventListener('keydown', e => {
    if (!started || over || e.key !== 'Escape') return;
    if (Keys.pending) { Keys.cancel(); return; }
    toggleShop(false); toggleBoard(false); Sel.clear();
  });
  // minimap
  $('shopBtn').onclick = () => toggleShop(); $('shopX').onclick = () => toggleShop(false);
  $('boardBtn').onclick = () => toggleBoard(); $('board').onclick = () => toggleBoard(false);
  $('mute').onclick = () => { Snd.init(); const on = Snd.toggle(); $('mute').classList.toggle('off', !on); $('mute').setAttribute('aria-label', on ? t('a_mute') : t('a_unmute')); };
  $('helpBtn').onclick = () => { $('help').hidden = !$('help').hidden; };
}

// ---------- resize ----------
let lastW = 0, lastH = 0;
function resize() {
  const w = lastW = innerWidth, h = lastH = innerHeight; renderer.setSize(w, h); Toon.resize(w, h, renderer.getPixelRatio()); if (composer) { composer.setSize(w, h); } camera.aspect = w / h; camera.fov = w < h ? 62 : 45; camera.updateProjectionMatrix();
  const dpr = Math.min(devicePixelRatio || 1, 2); overlay.width = w * dpr; overlay.height = h * dpr; overlay.style.width = w + 'px'; overlay.style.height = h + 'px'; octx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const mm = $('mmc'); const ms = mm.clientWidth || 180; mm.width = ms * dpr; mm.height = ms * dpr; mmBg = null;
}

// ---------- overlay: bars & text ----------
const scr = new T.Vector3();
function toScreen(x, y, z) { scr.set(x, y + gy(x, z), z).project(camera); if (scr.z > 1) return null; return { x: (scr.x + 1) / 2 * innerWidth, y: (1 - scr.y) / 2 * innerHeight }; }
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function drawOverlay(dt) {
  const c = octx; c.clearRect(0, 0, innerWidth, innerHeight);
  const k = clamp(innerHeight / 900, .7, 1.15) / zoom;
  for (const u of units) {
    if (!u.alive || u.kind === 'fount' || isHiddenFrom(u, player.team)) continue;
    if (Math.abs(u.x - camTarget.x) > 70 || Math.abs(u.z - camTarget.z) > 60) continue;
    const top = u.kind === 'hero' ? 4.6 : u.kind === 'pet' ? (u.ptype === 'clone' ? 4.6 : 3.2) : u.kind === 'creep' ? (u.ctype === 'siege' ? 3.2 : 2.7) : u.boss ? BOSS[u.boss].h + 1.2 : u.kind === 'neutral' ? 3.7 : u.kind === 'toj' ? 15 : (u.mesh ? u.mesh.userData.top + 2.2 : 12);
    const p = toScreen(u.x, top, u.z); if (!p || p.x < -80 || p.x > innerWidth + 80 || p.y < -40 || p.y > innerHeight + 40) continue;
    const w = (u.kind === 'hero' || u.ptype === 'clone' ? 74 : u.boss ? 120 : u.kind === 'creep' || u.kind === 'pet' ? 34 : u.kind === 'neutral' ? 44 : u.kind === 'toj' ? 130 : 86) * k, hh = (u.kind === 'hero' || u.boss ? 9 : 5) * k;
    const x = p.x - w / 2, y = p.y;
    const ally = u.team === player?.team, me = u === player;
    const col = me ? '#62e36f' : u.team === 2 ? '#e8c35a' : ally ? '#43b8ff' : '#ff4d4d';
    const inv = u.isBld && u.invuln();
    c.fillStyle = 'rgba(8,6,12,.78)'; rr(c, x - 1.5, y - 1.5, w + 3, hh + 3 + (u.kind === 'hero' ? 5 * k : 0), 2.5); c.fill();
    c.fillStyle = inv ? '#8a8f99' : col; c.fillRect(x, y, w * clamp(u.hp / u.maxHp, 0, 1), hh);
    if (u.hitFlash > 0) { c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(x, y, w * clamp(u.hp / u.maxHp, 0, 1), hh); }
    if (u.kind === 'hero') {
      c.fillStyle = 'rgba(0,0,0,.35)'; for (let s = 1; s < u.maxHp / 250; s++) c.fillRect(x + w * s * 250 / u.maxHp, y, 1, hh);
      c.fillStyle = '#4f8dff'; c.fillRect(x, y + hh + 1.5 * k, w * clamp(u.mana / u.maxMana, 0, 1), 3 * k);
      c.fillStyle = 'rgba(8,6,12,.85)'; c.beginPath(); c.arc(x - 9 * k, y + hh / 2 + 1, 9 * k, 0, 6.3); c.fill(); c.strokeStyle = col; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = '#fff'; c.font = `800 ${11 * k}px Nunito, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(u.level, x - 9 * k, y + hh / 2 + 1.5);
      c.font = `700 ${12 * k}px Nunito, sans-serif`; c.fillStyle = me ? '#d8ffd8' : ally ? '#cdeeff' : '#ffd0d0'; c.textBaseline = 'bottom'; c.fillText(u.name, p.x, y - 3);
    }
    if (u.boss) { c.font = `800 ${13 * k}px Philosopher, serif`; c.fillStyle = '#ffe08a'; c.textAlign = 'center'; c.textBaseline = 'bottom'; c.fillText(u.name, p.x, y - 3); }
    if (inv) { c.fillStyle = '#d8dde6'; c.font = `700 ${10 * k}px Nunito, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'bottom'; c.fillText(t('protected'), p.x, y - 2); }
    const st = u.stunned() ? 'stun' : gameT < u.rootUntil ? 'root' : gameT < u.slowUntil ? 'slow' : u.poison ? 'poison' : '';
    if (st) { c.font = `800 ${11 * k}px Nunito, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'bottom'; c.fillStyle = st === 'stun' ? '#ffe066' : st === 'poison' ? '#8dff5a' : '#9fe8ff'; c.fillText(t('st_' + st), p.x, y - (u.kind === 'hero' ? 18 : 3) * k); }
  }
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i]; f.t += dt; if (f.t > 1.1) { floaters.splice(i, 1); continue; }
    const p = toScreen(f.x, f.y + f.t * 3, f.z); if (!p) continue;
    c.globalAlpha = 1 - Math.max(0, f.t - .6) / .5; c.font = `800 ${15 * f.size * k}px Nunito, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.7)'; c.strokeText(f.text, p.x, p.y); c.fillStyle = f.color; c.fillText(f.text, p.x, p.y); c.globalAlpha = 1;
  }
}

// ---------- minimap ----------
let mmBg = null, camH = 0;
function drawMinimap() {
  const cv = $('mmc'), c = cv.getContext('2d'), W = cv.width, s = W / MAP, P = v => (v + HALF) * s;
  if (!mmBg) { mmBg = document.createElement('canvas'); mmBg.width = mmBg.height = W; const g = mmBg.getContext('2d'); g.drawImage(groundCanvas, 0, 0, W, W); shadeRelief(g, W); g.fillStyle = 'rgba(10,20,16,.25)'; g.fillRect(0, 0, W, W); }
  c.drawImage(mmBg, 0, 0); fowMinimap(c, W);
  const myT = player ? player.team : 0;
  for (const u of units) {
    if (!u.alive || isHiddenFrom(u, myT)) continue; const x = P(u.x), y = P(u.z);
    const col = u.team === 2 ? '#e8c35a' : u.team === myT ? '#43b8ff' : '#ff4d4d';
    if (u.isBld) { c.fillStyle = '#111'; const r = (u.kind === 'toj' ? 6 : 4) * s * 2.2; c.fillRect(x - r - 1, y - r - 1, r * 2 + 2, r * 2 + 2); c.fillStyle = col; c.fillRect(x - r, y - r, r * 2, r * 2); }
    else if (u.kind === 'hero') { c.beginPath(); c.arc(x, y, 3.2 * s * 2.2, 0, 6.3); c.fillStyle = col; c.fill(); c.lineWidth = u === player ? 2.5 : 1.2; c.strokeStyle = u === player ? '#fff' : '#111'; c.stroke(); }
    else if (u.boss) { c.beginPath(); c.arc(x, y, 4.5 * s * 2.2, 0, 6.3); c.fillStyle = '#e8c35a'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#5a1a10'; c.stroke(); }
    else { c.fillStyle = col; c.fillRect(x - 1.2 * s * 2, y - 1.2 * s * 2, 2.4 * s * 2, 2.4 * s * 2); }
  }
  if (!Modes.on) for (const r of runes) if (r && fowSees(myT, r)) { const x = P(r.x), y = P(r.z), q = 2.6 * s * 2.2; c.fillStyle = '#' + RUNE[r.k].col.toString(16).padStart(6, '0'); c.beginPath(); c.moveTo(x, y - q); c.lineTo(x + q, y); c.lineTo(x, y + q); c.lineTo(x - q, y); c.closePath(); c.fill(); c.lineWidth = 1; c.strokeStyle = '#111'; c.stroke(); }
  // camera view
  if (renderer) {
    const pts = [[0, 0], [innerWidth, 0], [innerWidth, innerHeight], [0, innerHeight]].map(([a, b]) => groundAt(a, b)).filter(Boolean);
    if (pts.length === 4) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.2; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(P(p.x), P(p.z)) : c.moveTo(P(p.x), P(p.z))); c.closePath(); c.stroke(); }
  }
}

// ---------- HUD refresh ----------
let hudT = 0;
function updateHud(dt) {
  hudT -= dt; const h = player; if (!h) return;
  const d = HEROES[h.hid];
  $('hpf').style.width = (h.hp / h.maxHp * 100) + '%'; $('hpt').textContent = `${Math.ceil(h.hp)} / ${Math.round(h.maxHp)}`;
  $('mpf').style.width = (h.mana / h.maxMana * 100) + '%'; $('mpt').textContent = `${Math.floor(h.mana)} / ${Math.round(h.maxMana)}`;
  $('xpf').style.width = (h.level >= RULE.maxLevel ? 100 : h.xp / xpNeed(h.level) * 100) + '%'; $('plv').textContent = h.level;
  invTick();
  const sets = [document.querySelectorAll('#abs .ab'), document.querySelectorAll('#tabs .tab')];
  for (const set of sets) set.forEach((b, i) => {
    const a = abOf(h)[i], L = abLevel(h, i), cd = h.cds[i];
    b.classList.toggle('lock', L <= 0); b.classList.toggle('nomana', L > 0 && h.mana < a.mana); b.classList.toggle('ready', L > 0 && cd <= 0 && h.mana >= a.mana);
    const fr = cd > 0 ? cd / a.cd : 0; b.style.setProperty('--cd', (fr * 360) + 'deg'); b.querySelector('.cdt').textContent = cd > 0 ? Math.ceil(cd) : '';
    const pp = b.querySelector('.pips'); if (pp) { const mx = i === 3 ? 3 : 4; const html = Array.from({ length: mx }, (_, j) => `<i class="${j < L ? 'f' : ''}"></i>`).join(''); if (pp.dataset.v !== html) { pp.innerHTML = html; pp.dataset.v = html; } }
  });
  if (hudT <= 0) {
    hudT = .25;
    $('gold').textContent = Math.floor(h.gold); $('sgold').textContent = Math.floor(h.gold);
    $('sk0').textContent = kills[0]; $('sk1').textContent = kills[1];
    const m = Math.floor(gameT / 60), s = Math.floor(gameT % 60); $('clock').textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` + (PHYS.on('dayNight') ? (PHYS.night() > .5 ? ' \u263E' : ' \u2600') : '');
    $('kda').textContent = `${h.k} / ${h.de} / ${h.as}`;
    const near = nearShop(), nx = (BOT_BUILD[h.hid] || []).map(id => ITEM[id]).find(it => !hasItem(h, it.id));
    $('shopBtn').classList.toggle('glow', near && !!nx && buyCheck(h, nx) === true); $('shopnote').textContent = near ? t('in_base') : t('go_base');
    Shop.refresh();
    if (!$('board').hidden) drawBoard();
    const dead = !h.alive; $('dead').hidden = !dead; if (dead) $('deadt').textContent = Math.ceil(h.deadUntil - gameT);
    rulesHud(h);
  }
}
function drawBoard() {
  const rows = t => units.filter(u => u.kind === 'hero' && u.team === t).map(u => `<tr${u === player ? ' class="me"' : ''}><td><img alt="" src="${portraits[u.hid] || ''}">${u.name}</td><td>${u.level}</td><td>${u.k}/${u.de}/${u.as}</td><td>${Math.floor(u.totalGold)}</td><td>${u.items.length}</td></tr>`).join('');
  $('boardBody').innerHTML = [0, 1].map(tm => `<h3 style="color:${TEAM_CSS[tm]}">${t('board_team', { clan: t('clan', { team: TEAM_NAME[tm] }), k: kills[tm] })}</h3><table><thead><tr><th>${t('th_hero')}</th><th>${t('th_lvl')}</th><th>${t('th_kda')}</th><th>${t('th_gold')}</th><th>${t('th_items')}</th></tr></thead><tbody>${rows(tm)}</tbody></table>`).join('');
}

// ---------- end ----------
function endGame() {
  if (HEADLESS) return;
  const win = winner === player.team; Snd.play(win ? 'win' : 'lose');
  $('end').hidden = false; $('hud').hidden = true;
  $('endt').textContent = win ? t('win') : t('lose'); $('endt').style.color = win ? TEAM_CSS[0] : '#ff8a8a';
  $('ends').textContent = win ? t('win_txt') : t('lose_txt');
  const m = Math.floor(gameT / 60), s = Math.floor(gameT % 60);
  const coins = Hub.reward(win, player.k);
  $('endst').innerHTML = [...(coins ? [[t('coins_won'), '+' + coins]] : []), [t('s_time'), `${m}:${String(s).padStart(2, '0')}`], [t('s_kda'), `${player.k} / ${player.de} / ${player.as}`], [t('s_lvl'), player.level], [t('s_gold'), Math.floor(player.totalGold)], [t('s_lh'), stats.lastHits], [t('s_casts'), stats.casts]].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('');
}

// ---------- render loop ----------
let lastT = 0, menuAng = 0;
function animateRig(u, m, ud, dt) {
  if (!u.alive) {
    if (ud.curName !== 'Death') { const a = playAnim(ud, ud.clips.Death_C_Skeletons && u.team === 1 && u.kind === 'creep' ? 'Death_C_Skeletons' : 'Death_A', { once: true, fade: .1 }); ud.curName = 'Death'; }
    const t = gameT - (u.diedAt || gameT);
    if (u.kind === 'hero') { if (t > 2.4) m.visible = false; }
    else if (t > 1.5) m.position.y -= dt * 1.4;
    if (ud.ring) ud.ring.visible = false; if (ud.mark) ud.mark.visible = false;
    ud.mixer.update(dt); return;
  }
  if (ud.ring) ud.ring.visible = true; if (ud.mark) ud.mark.visible = true;
  m.position.x = u.x; m.position.z = u.z; m.position.y = (u.y || 0) + gy(u.x, u.z); m.rotation.y = angLerp(m.rotation.y, u.face, Math.min(1, dt * 14));
  const R = u.kind === 'hero' || u.ptype === 'clone' ? HERO_RIG[u.hid] : null;
  if (R && u.castAt != null && u.castAt !== ud.lastCast) {
    ud.lastCast = u.castAt; const nm = R.cast[u.castIdx] || 'Spellcast_Shoot'; const c = ud.clips[nm];
    if (c) { const ts = Math.max(1.2, c.duration / .75); playAnim(ud, nm, { once: true, restart: true, ts, fade: LOOK.blend }); ud.busy = gameT + c.duration / ts * .92; }
  } else if (u.atkAnim > (ud.lastAtk || 0) + .01 && !(u.castAt && gameT - u.castAt < .1)) {
    const list = R ? R.atk : u.ctype === 'ranged' ? ['1H_Ranged_Shoot'] : u.kind === 'neutral' && u.r > 1.1 ? ['Spellcast_Shoot'] : ['1H_Melee_Attack_Chop', '1H_Melee_Attack_Slice_Diagonal'];
    const nm = list[(Math.random() * list.length) | 0]; const c = ud.clips[nm];
    if (c) { const ts = Math.max(1, c.duration / Math.max(.35, u.swingDur || (u.atkCd || 1) * .85)); playAnim(ud, nm, { once: true, restart: true, ts, fade: LOOK.blend }); ud.busy = gameT + c.duration / ts * .9; }
  }
  ud.lastAtk = u.atkAnim;
  if (u.spinUntil > gameT) playAnim(ud, '2H_Melee_Attack_Spinning', { ts: 1.4 });
  else if (u.moving && !(ud.busy > gameT + .05 && ud.lastCast && gameT - u.castAt < .5)) { ud.busy = 0; playAnim(ud, 'Running_A', { ts: clamp(u.curSpeed() / (u.kind === 'hero' ? 9 : 7.5), .7, 1.7), fade: LOOK.blend }); }
  else if (!u.moving && !(ud.busy > gameT)) playAnim(ud, u.loopAnim && ud.clips[u.loopAnim] ? u.loopAnim : u.kind === 'creep' && ud.clips.Idle_Combat ? 'Idle_Combat' : 'Idle', { fade: .2 });
  if (ud.ring) { ud.ring.material.opacity = u.isPlayer ? .9 : u.kind === 'hero' ? .6 : .4; ud.ring.material.color.setHex(LOOK.ringCol(u)); }   // green yours, red the foe's, yellow neutral
  // far away units animate at a lower rate to save time on phones
  const far = Math.abs(u.x - camTarget.x) > 60 || Math.abs(u.z - camTarget.z) > 50;
  ud.acc = (ud.acc || 0) + dt; if (!far || ud.acc > .12) { ud.mixer.update(ud.acc); ud.acc = 0; }
}
function animateUnits(dt) {
  for (const u of units) {
    const m = u.mesh; if (!m) continue; const ud = m.userData;
    if (ud.rig) { animateRig(u, m, ud, dt); continue; }
    if (u.kind === 'hero' || u.kind === 'creep' || u.kind === 'neutral' || u.kind === 'pet') {
      if (!u.alive) { if (u.kind !== 'hero') { m.position.y -= dt * 1.6; m.rotation.z = Math.min(1.4, m.rotation.z + dt * 3); } continue; }
      m.position.x = u.x; m.position.z = u.z; m.rotation.y = angLerp(m.rotation.y, u.face, Math.min(1, dt * 16));
      u.anim += dt * (u.moving ? 11 : 2.2);
      if (ud.body) { ud.body.position.y = u.moving ? Math.abs(Math.sin(u.anim)) * .2 : Math.sin(u.anim) * .04; ud.body.rotation.x = u.moving ? .08 : 0; }
      if (ud.legs) ud.legs.forEach((l, i) => l.rotation.x = u.moving ? Math.sin(u.anim + i * Math.PI) * .7 : 0);
      if (ud.armR) { const a = u.atkAnim > 0 ? Math.sin((u.atkAnim / .28) * Math.PI) * 1.7 : 0; ud.armR.rotation.x = -a + (u.moving ? Math.sin(u.anim) * .3 : 0); if (u.hid === 'yelqanot') { ud.armL.rotation.x = -1.3 - a * .2; ud.armR.rotation.x = -1.3 + a * .6; } }
      if (ud.ring) { ud.ring.material.opacity = u.isPlayer ? .9 : .55; ud.ring.material.color.setHex(LOOK.ringCol(u)); }
      const sc = u.hitFlash > 0 ? 1.06 : 1; if (ud.body) ud.body.scale.setScalar(sc);
    } else if (u.kind === 'tower') {
      if (ud.crystal) { ud.crystal.rotation.y += dt * 1.2; ud.crystal.position.y = ud.top + Math.sin(gameT * 2 + u.id) * .25; ud.glow.material.opacity = u.invuln() ? .35 : .75; if (!u.alive) ud.crystal.visible = false; }
      if (ud.tree && u.alive) {
        // the living tree breathes, sways its crown and turns to face what it is shooting (or the enemy base when idle)
        const ph = gameT * 1.1 + u.id;
        for (const n of ud.sway) { n.rotation.z = Math.sin(ph) * .022; n.rotation.x = Math.sin(ph * .7 + 1) * .015; }
        // idle: half toward the enemy base, half toward the camera (which looks north), so the face stays readable
        let want;
        if (u.target && u.target.alive) want = Math.atan2(u.target.x - u.x, u.target.z - u.z);
        else { const b = BASE[1 - u.team], dx = b.x - u.x, dz = b.z - u.z, l = Math.hypot(dx, dz) || 1; want = Math.atan2(dx / l * .6, dz / l * .6 + 1); }
        ud.tree.rotation.y = angLerp(ud.tree.rotation.y, want, Math.min(1, dt * (u.target ? 3 : .8)));
        const pulse = u.invuln() ? .3 : .5 + .2 * Math.sin(gameT * 3 + u.id) + (u.target ? .2 : 0);
        ud.glow.material.opacity = pulse; ud.eyes.material.opacity = pulse;
      }
      if (!u.alive) { m.position.y -= dt * 3; m.rotation.z += dt * .15; }
    } else if (u.kind === 'toj') {
      ud.crown.rotation.y += dt * .5; ud.crown.position.y = (ud.crownY || 10) + Math.sin(performance.now() / 700) * .4;
      if (!u.alive) { ud.crown.position.y -= 0; m.position.y -= dt * 2; m.rotation.x += dt * .05; }
    }
  }
}
let warmed = false;
function frame(now) {
  requestAnimationFrame(frame);
  if (window.PR_battery) PR_battery.busy = started && (!paused || NET.on);
  const dt = Math.min(.05, Math.max(0, (now - lastT) / 1000) || .016); lastT = now; tickMood(dt, !started);
  // an online match never stops for one phone; a window that changed size without telling (Telegram desktop) is caught here too
  if (innerWidth !== lastW || innerHeight !== lastH) resize();
  if (started && (!paused || NET.on)) update(dt); else if (!started) updateFx(0);
  if (riverTex) riverTex.offset.y -= dt * .12;
  { const fz = started ? Math.max(1, camZoom()) : 1; scene.fog.far = started ? LOOK.fog.far * fz : 330; scene.fog.near = started ? LOOK.fog.near * fz : 160; }
  for (const b of banners) b.rotation.y = b.userData.base + Math.sin(now / 600 + b.userData.ph) * .25;
  animateUnits(dt); updateParticles(dt);
  if (aimRing && player) aimRing.position.set(player.x, gy(player.x, player.z) + .2, player.z);
  if (started) {
    Ctl.edgePan(dt);
    const tgt = camPeek || player, cs = Math.min(1, dt * (camPeek ? 10 : 6));
    camTarget.x = lerp(camTarget.x, tgt.x, cs); camTarget.z = lerp(camTarget.z, tgt.z, cs);
    const zz = Modes.td ? TDG.zoom() : camZoom(); camH = lerp(camH, gy(camTarget.x, camTarget.z), Math.min(1, dt * 3));
    shake = Math.max(0, shake - dt * 2.2); const sx = (Math.random() - .5) * shake, sz = (Math.random() - .5) * shake;
    camera.position.set(camTarget.x + sx, camH + 44 * zz, camTarget.z + 30 * zz + sz); camera.lookAt(camTarget.x + sx * .5, camH, camTarget.z - 2 + sz * .5);
    { const d = LOOK.shadowDir; sun.position.set(camTarget.x + d[0], d[1], camTarget.z + d[2]); } sun.target.position.set(camTarget.x, 0, camTarget.z);
  } else {
    menuAng += dt * .05; const R = 120 * MAP_K; camera.position.set(Math.cos(menuAng) * R, 70, Math.sin(menuAng) * R); camera.lookAt(0, 0, 0);
    sun.position.set(-30, 90, 40); sun.target.position.set(0, 0, 0);
  }
  const drawIt = () => { if (composer) composer.render(); else renderer.render(scene, camera); };
  // the first picture of a battle: everything hidden is drawn once too, so that the first blow or spell does not stop the game
  if (started && !warmed && window.PR_prep) { warmed = true; PR_prep({ scene, draw: drawIt, RD: renderer, name: 'Gota', color: '#ffb347', lang: { en: 0, uz: 1, ru: 2 }[LANG] }); return; }
  drawIt();
  if (started) { if (Modes.td) Modes.frame(dt); else { fowFrame(dt); drawOverlay(dt); drawMinimap(); updateHud(dt); if (!Modes.on) runesDraw(); Ctl.tick(dt); Sel.tick(dt); Keys.tick(); patrolTick(dt); followTick(dt); Console.frame(dt); gameplayTick(dt); if (Modes.on) Modes.frame(dt); } }
}
function boot() {
  localizeData();
  initScene(); initParticles(); setupMap();
  if (HEADLESS) return;
  aimRing = new T.Mesh(new T.RingGeometry(.97, 1, 64), new T.MeshBasicMaterial({ color: 0x9fe8ff, transparent: true, opacity: .6, depthWrite: false })); aimRing.rotation.x = -Math.PI / 2; aimRing.visible = false; scene.add(aimRing);
  try { makePortraits(); } catch (e) { }
  // the online lobby needs the localized team names, so it is built after localizeData
  Ctl.init(); Sel.init(); Keys.init(); buildMenu(); Net.initMenu(); initInput(); resize(); addEventListener('resize', resize);
  $('play').onclick = () => { startGame(); };
  $('again').onclick = () => { try { location.reload(); } catch (e) { } };
  $('loading').hidden = true;
  requestAnimationFrame(frame);
}
function bootLoad() {
  localizeDom($('loading'));
  const l = $('loading'); const bar = $('lbar');
  let started = false; const go = () => { if (started) return; started = true; try { boot(); } catch (e) { l.hidden = false; l.querySelector('p') ? l.querySelector('p').textContent = t('load_err') + e.message : (l.textContent = t('load_err') + e.message); console.error(e); } };
  loadAssets(p => { if (bar) bar.style.width = Math.round(p * 100) + '%'; }).then(go);
  setTimeout(() => { if (!started) { ASSETS.gaveUp = true; ASSETS.ok = false; go(); } }, 45000);
}
if (!HEADLESS) addEventListener('DOMContentLoaded', () => { try { bootLoad(); } catch (e) { const l = $('loading'); if (l) { l.hidden = false; l.textContent = t('load_err') + e.message; } console.error(e); } });
