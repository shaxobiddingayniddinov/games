'use strict';
// ===== I: items. Buying with recipes (missing parts are bought on the way), item instances with charges and
// cooldowns, actives (keys 1-6, a click on the slot, or the item buttons on a phone), passive procs, reflect,
// spell block, spell immunity, the phoenix revive, auras, flasks, wards and true sight; bots buy and use items.
// Online the host decides everything: guests send 'b' buy, 'x' sell and 'u' use, and get items, wards and
// reveals back in the snapshots. =====
const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));
const INV_MAX = 6;
const ITEM_ICON = id => 'assets/items/' + id + '.webp';
const isHostNet = () => NET.on && NET.role === 'host';
for (const it of ITEMS) Object.defineProperty(it, 'd', { get() { return itemDesc(this); } });
// what an item can be built into
for (const it of ITEMS) it.into = ITEMS.filter(b => b.from && b.from.includes(it.id)).map(b => b.id);

// ---------- tuning ----------
const FLASK_HP = 400, FLASK_MANA = 200, FLASK_TIME = 10;
const WARD_LIFE = 360, SENTRY_LIFE = 240, SENTRY_R = 12, WARD_MAX = 6;
const TP_TIME = 3;
const DUST_R = 12, DUST_TIME = 8;
const AURA_R = 12, FIRE_R = 7, FIRE_DPS = 35;
const REFLECT = .2, SPELL_BLOCK_CD = 15, PHOENIX_CD = 180, PHOENIX_DELAY = 5;
const BLINK_LOCK = 3;

// ---------- descriptions ----------
const STAT_ORDER = ['dmg', 'hp', 'mana', 'armor', 'regen', 'mregen', 'spd', 'as', 'amp', 'ls', 'crit', 'cdr'];
const PCT = new Set(['spd', 'as', 'amp', 'ls', 'crit', 'cdr']);
function statLines(it) {
  return STAT_ORDER.filter(k => it.s[k]).map(k => t('is_' + k, { n: PCT.has(k) ? Math.round(it.s[k] * 100) : String(it.s[k]).replace('.', LANG === 'en' ? '.' : ',') }));
}
function itemDesc(it) { return [...statLines(it), it.fx].filter(Boolean).join(', '); }
function itemTip(it) {
  const st = statLines(it).map(l => `<div class="isl">${l}</div>`).join('');
  const cd = it.act && it.act.cd > 1 ? `<small>${t('it_cd', { n: it.act.cd })}</small>` : '';
  return `<b>${escHtml(it.name)}</b>${st}${it.fx ? `<div class="ifx">${escHtml(it.fx)}</div>` : ''}${cd}`;
}

// ---------- instances, buying, selling ----------
function newInst(def, ch) { const it = Object.create(def); it.ch = ch ?? (def.cat === 'c' ? 1 : 0); it.cdUntil = 0; return it; }
const hasItem = (u, id) => !!u.items && u.items.some(it => it.id === id);
const itemOf = (u, id) => u.items ? u.items.find(it => it.id === id) : null;
// the gold an item still costs this hero, and which owned slots it uses up
function buyPlan(h, def) {
  const used = []; let cost = 0;
  const take = (d, top) => {
    if (!top) { const i = h.items.findIndex((it, k) => it.id === d.id && !used.includes(k)); if (i >= 0) { used.push(i); return; } }
    if (d.from) { cost += d.rc; for (const p of d.from) take(ITEM[p], false); } else cost += d.cost;
  };
  take(def, true);
  return { cost, used };
}
// true, or why not: 'gold' / 'full'
function buyCheck(h, def) {
  if (def.cat === 'c') {
    if (h.gold < def.cost) return 'gold';
    return h.items.some(it => it.id === def.id && it.ch < def.max) || h.items.length < INV_MAX ? true : 'full';
  }
  const p = buyPlan(h, def);
  if (h.gold < p.cost) return 'gold';
  return h.items.length - p.used.length < INV_MAX ? true : 'full';
}
function buyFor(h, id) {
  const def = ITEM[id]; if (!h || !def) return 'gold';
  const ok = buyCheck(h, def); if (ok !== true) return ok;
  if (def.cat === 'c') {
    const st = h.items.find(it => it.id === id && it.ch < def.max);
    if (st) st.ch++; else h.items.push(newInst(def));
    h.gold -= def.cost; return true;
  }
  const p = buyPlan(h, def), at = p.used.length ? Math.min(...p.used) : h.items.length;
  const rest = h.items.filter((_, k) => !p.used.includes(k)); rest.splice(Math.min(at, rest.length), 0, newInst(def));
  h.items = rest; h.gold -= p.cost; heroStats(h);
  return true;
}
const sellPrice = it => Math.round(it.cost * .5 * (it.cat === 'c' ? it.ch : 1));
function sellFor(h, idx) {
  const it = h.items[idx]; if (!it) return false;
  h.items.splice(idx, 1); h.gold += sellPrice(it); heroStats(h); return true;
}
// online: "id:charges:cooldown×10" per slot
const itemsCode = h => h.items.map(it => `${it.id}:${it.ch || 0}:${Math.max(0, Math.ceil((it.cdUntil - gameT) * 10))}`).join(',');
function itemsDecode(s) {
  if (!s) return [];
  return s.split(',').map(p => { const [id, ch, cd] = p.split(':'); const def = ITEM[id]; if (!def) return null; const it = newInst(def, +ch || 0); it.cdUntil = gameT + (+cd || 0) / 10; return it; }).filter(Boolean);
}

// ---------- statuses the items add ----------
const spellImmune = u => gameT < (u.immuneUntil || 0);
// stealth that this side cannot see through (a Truth Eye or Scout Dust shows it)
function stealthed(u, team) { return u.hidden() && !(u.rev && u.rev[team]); }
let ATTACK_CTX = false; // true while an ordinary attack deals its damage: spell blocks ignore it
// asked by dealDamage for enemy magic: immunity, or a Spell Shield that is ready
function spellGuard(src, tgt, silent) {
  if (spellImmune(tgt)) return true;
  if (silent || ATTACK_CTX || !src || (src.kind !== 'hero' && src.kind !== 'pet') || tgt.kind !== 'hero') return false;
  const it = itemOf(tgt, 'sqalqon'); if (!it || gameT < it.cdUntil) return false;
  it.cdUntil = gameT + SPELL_BLOCK_CD; tgt.immuneUntil = gameT + .15; // the rest of the same spell lands in this window
  ringFx(tgt.x, tgt.z, 2.2, 0x9fe8ff, .5); sparks(tgt.x, 2, tgt.z, 0x9fe8ff, 12);
  if (tgt.isPlayer || src.isPlayer) floatText(tgt.x, tgt.z, t('it_blocked'), '#9fe8ff', 1.1);
  return true;
}
// a flask stops when an enemy hurts the hero
function itemDamaged(src, tgt) { if (tgt.pot && src && src.team !== tgt.team) tgt.pot = null; }
// on a landed attack: thorns, chain lightning, bash, frost
function itemOnHit(src, tgt, dealt) {
  if (dealt > 0 && src.alive && !src.isBld && src.range <= 4 && hasItem(tgt, 'tikan')) dealDamage(tgt, src, dealt * REFLECT, 'pure', true);
  if (src.kind !== 'hero' || !tgt.alive || tgt.isBld || !src.items.length) return;
  if (hasItem(src, 'nayza')) slow(tgt, .75, 2);
  if (hasItem(src, 'gurzi') && Math.random() < .15) { stun(tgt, 1); sparks(tgt.x, 2.2, tgt.z, 0xd8c8a8, 10); }
  if (hasItem(src, 'bolga') && Math.random() < .25) { const was = ATTACK_CTX; ATTACK_CTX = true; chain(src, tgt, 4, 7, 120, { col: 0x9fd8ff, decay: 1 }); ATTACK_CTX = was; }
}
// Phoenix Feather: called by kill() for a hero
function phoenixOnDeath(u) {
  const it = itemOf(u, 'feniks'); if (!it || gameT < it.cdUntil) return;
  it.cdUntil = gameT + PHOENIX_CD; u.deadUntil = gameT + PHOENIX_DELAY; u.phoenixAt = { x: u.x, z: u.z };
  ringFx(u.x, u.z, 3, 0xff9a3c, PHOENIX_DELAY, .2);
}
// called by respawn(): rise where the hero fell
function phoenixRise(h) {
  const p = h.phoenixAt; if (!p) return; h.phoenixAt = null;
  const aeg = h.aegisRise; h.aegisRise = false;
  h.x = p.x; h.z = p.z; h.hp = h.maxHp * (aeg ? 1 : .5); h.mana = h.maxMana * (aeg ? 1 : .5);
  burst(h.x, 1.5, h.z, 0xff9a3c, 50, 10, 1.1); ringFx(h.x, h.z, 5, 0xffc857, .8); Snd.play('portal', h);
  if (h.isPlayer) announce(t(aeg ? 'aegis_rise' : 'it_phoenix'), '#ffc857');
}

// ---------- wards ----------
const WARDS = []; let wardId = 0;
function wardMesh(w) {
  if (HEADLESS || !player || w.team !== player.team) return null;
  const g = new T.Group(), col = w.sentry ? 0xc9a8ff : 0xffd36a;
  const pole = new T.Mesh(new T.CylinderGeometry(.09, .14, 1.9, 6), new T.MeshLambertMaterial({ color: 0x5a4028 })); pole.position.y = .95; g.add(pole);
  const eye = new T.Mesh(new T.SphereGeometry(.34, 12, 8), new T.MeshBasicMaterial({ color: col })); eye.position.y = 2.05; g.add(eye);
  const ring = new T.Mesh(new T.RingGeometry(.7, .95, 20), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .55, side: T.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.y = .12; g.add(ring);
  g.position.set(w.x, gy(w.x, w.z), w.z); scene.add(g); return g;
}
function addWard(team, x, z, sentry, id) {
  const w = { id: id ?? ++wardId, team, x, z, sentry, until: gameT + (sentry ? SENTRY_LIFE : WARD_LIFE) };
  w.mesh = wardMesh(w); WARDS.push(w);
  const mine = WARDS.filter(o => o.team === team); if (mine.length > WARD_MAX * 2) dropWard(mine[0]);
  return w;
}
function dropWard(w) { const i = WARDS.indexOf(w); if (i >= 0) WARDS.splice(i, 1); if (w.mesh) scene.remove(w.mesh); }
// fog: called from fowTick for each side
function fowWards(a, tm) { for (const w of WARDS) if (w.team === tm) fowStamp(a, w.x, w.z, w.sentry ? SENTRY_R : FOW_R.ward); }
const wardsCode = () => WARDS.flatMap(w => [w.id, w.team, Math.round(w.x * 10), Math.round(w.z * 10), w.sentry ? 1 : 0]);
function wardsApply(W) {
  if (!W) return; const seen = new Set();
  for (let i = 0; i < W.length; i += 5) {
    const id = W[i]; seen.add(id);
    if (!WARDS.some(w => w.id === id)) addWard(W[i + 1], W[i + 2] / 10, W[i + 3] / 10, !!W[i + 4], id).until = 1e9;
  }
  for (const w of [...WARDS]) if (!seen.has(w.id)) dropWard(w);
}

// ---------- actives ----------
function foeFor(h, tx, tz, range) {
  let u = tx != null ? pickFoe(h, tx, tz, 5) : null;
  if (u && d2(u, h) > (range + 3) ** 2) u = null;
  if (!u) u = units.filter(o => o.alive && o.kind === 'hero' && o.team !== h.team && !isHiddenFrom(o, h.team) && d2(o, h) < (range + 1) ** 2).sort((a, b) => d2(a, h) - d2(b, h))[0] || null;
  return u;
}
// where a Travel Scroll goes: the own tower (or fountain) nearest the spot looked at, else the front tower of the lane
function tpSpot(h, tx, tz) {
  const own = towersOf[h.team].filter(t => t.alive), f = FOUNT[h.team];
  if (tx != null) return [...own, f].sort((a, b) => (a.x - tx) ** 2 + (a.z - tz) ** 2 - (b.x - tx) ** 2 - (b.z - tz) ** 2)[0];
  const ef = FOUNT[1 - h.team], lane = own.filter(t => t.lane === h.lane);
  return (lane.length ? lane : own).sort((a, b) => d2(a, ef) - d2(b, ef))[0] || f;
}
const ACT = {
  kuza(h) { h.pot = { hp: FLASK_HP / FLASK_TIME, until: gameT + FLASK_TIME }; ringFx(h.x, h.z, 2, 0x7dff8a, .6); Snd.play('heal', h); },
  mkuza(h) { h.mpot = { mana: FLASK_MANA / FLASK_TIME, until: gameT + FLASK_TIME }; ringFx(h.x, h.z, 2, 0x7fb2ff, .6); Snd.play('heal', h); },
  ward(h, it, tx, tz) { placeWard(h, tx, tz, false); },
  sentry(h, it, tx, tz) { placeWard(h, tx, tz, true); },
  tp(h, it, tx, tz) {
    const s = tpSpot(h, tx, tz); stopMove(h); h.target = null;
    const dx = s.x - FOUNT[h.team].x, dz = s.z - FOUNT[h.team].z, dl = Math.hypot(dx, dz) || 1, off = s === FOUNT[h.team] ? 0 : 4;
    h.tp = { until: gameT + TP_TIME, x: s.x - dx / dl * off, z: s.z - dz / dl * off, fx: 0 };
    if (h.isPlayer) announce(t('it_tp'), '#7fe8ff');
    Snd.play('recall', h);
  },
  dust(h) {
    for (const u of units) if (u.alive && u.team !== h.team && (u.kind === 'hero' || u.kind === 'pet') && d2(u, h) < DUST_R * DUST_R) { u.dustUntil = gameT + DUST_TIME; u.dustTeam = h.team; }
    discFx(h.x, h.z, DUST_R, 0xf2e6c8, .7, .22); burst(h.x, 1.2, h.z, 0xf2e6c8, 40, 9, .9); Snd.play('whoosh', h);
  },
  qontig(h) { buff(h, { ls: .4 }, 5); ringFx(h.x, h.z, 2.4, 0xff4a4a, .6); burst(h.x, 1.6, h.z, 0xff4a4a, 20, 5, .6); Snd.play('magic', h); },
  toj(h) {
    for (const u of enemiesIn(h.team, h.x, h.z, 6)) stun(u, 1.2);
    ringFx(h.x, h.z, 6.5, 0xffc857, .55); ringFx(h.x, h.z, 4, 0xffffff, .4); burst(h.x, 2, h.z, 0xffc857, 30, 9, .6);
    shake = Math.max(shake, h.isPlayer ? .3 : 0); Snd.play('boom', h);
  },
  tayoq(h, it, tx, tz) {
    const u = foeFor(h, tx, tz, it.act.range); if (!u) return false;
    stun(u, 2); u.invulnUntil = gameT + 2; u.liftUntil = gameT + 2;
    followRing(u, 1.6, 0x9fe8ff, 2); burst(u.x, 1, u.z, 0x9fe8ff, 30, 6, 1); Snd.play('whoosh', h);
  },
  sakrash(h, it, tx, tz) {
    let dx = tx - h.x, dz = tz - h.z, dd = Math.hypot(dx, dz);
    if (tx == null || dd < 1) { dx = Math.sin(h.face); dz = Math.cos(h.face); dd = it.act.range; } else { dx /= dd; dz /= dd; }
    const len = Math.min(it.act.range, dd); h.face = Math.atan2(dx, dz);
    blinkTo(h, h.x + dx * len, h.z + dz * len); ringFx(h.x, h.z, 2.5, 0xc9a8ff, .4); Snd.play('whoosh', h);
  },
  plash(h) { h.stealthUntil = gameT + 10; h.ambushAdd = 150; h.target = null; burst(h.x, 1.4, h.z, 0x9b7bff, 30, 5, .8); Snd.play('whoosh', h); },
  jimlik(h, it, tx, tz) { const u = foeFor(h, tx, tz, it.act.range); if (!u) return false; silence(u, 4); beamFx(h, u, 0xc9a8ff, .35); followRing(u, 1.3, 0xc9a8ff, 4); Snd.play('magic', h); },
  tor(h, it, tx, tz) { const u = foeFor(h, tx, tz, it.act.range); if (!u) return false; root(u, 2); beamFx(h, u, 0x9dff9d, .35); ringFx(u.x, u.z, 2.2, 0x9dff9d, 2); Snd.play('magic', h); },
  tog(h) {
    h.immuneUntil = gameT + 6; h.slowUntil = 0; h.rootUntil = 0; h.silenceUntil = 0; h.poison = null; h.blindUntil = 0; h.vulnUntil = 0;
    followRing(h, 1.5, 0xffd36a, 6); burst(h.x, 1.8, h.z, 0xffd36a, 30, 6, .7); Snd.play('magic', h);
  },
  qongiroq(h) {
    for (const u of allyHeroesIn(h.team, h.x, h.z, 10)) { healUnit(u, 250); burst(u.x, 1.4, u.z, 0x7dff8a, 14, 4, .7); }
    discFx(h.x, h.z, 10, 0x7dff8a, .6, .2); Snd.play('heal', h);
  },
  kozgu(h) { for (let i = 0; i < 2; i++) { const [x, z] = around(h, i, 2, 2.5); summon(h, 'clone', x, z, 15, 1, { hpK: .35, dmgK: .33 }); } Snd.play('portal', h); },
};
function placeWard(h, tx, tz, sentry) {
  let x = tx ?? h.x + Math.sin(h.face) * 3, z = tz ?? h.z + Math.cos(h.face) * 3;
  const dd = Math.hypot(x - h.x, z - h.z), R = ITEM.ward.act.range;
  if (dd > R) { x = h.x + (x - h.x) / dd * R; z = h.z + (z - h.z) / dd * R; }
  addWard(h.team, clamp(x, -EDGE, EDGE), clamp(z, -EDGE, EDGE), sentry);
  ringFx(x, z, 2, sentry ? 0xc9a8ff : 0xffd36a, .6); Snd.play('click', h);
}
// true when used (the host, or a single player); tx, tz may be null: then the item picks its own target
function useItem(h, idx, tx, tz) {
  const it = h && h.items[idx]; if (!it || !it.act || !h.alive || h.stunned() || over) return false;
  if (gameT < it.cdUntil) return false;
  if (it.id === 'sakrash' && gameT - (h.lastHeroHitT ?? -99) < BLINK_LOCK) { if (h.isPlayer) announce(t('it_blink_off'), '#c9a8ff'); return false; }
  if (it.act.aim === 'foe' && !foeFor(h, tx, tz, it.act.range)) { if (h.isPlayer) announce(t('no_target'), '#ddd'); return false; }
  if (ACT[it.id](h, it, tx, tz) === false) return false;
  it.cdUntil = gameT + it.act.cd;
  if (it.cat === 'c' && --it.ch <= 0) h.items.splice(h.items.indexOf(it), 1);
  if (isHostNet()) NET.ev.push(['iu', h.id, it.id]);
  return true;
}
// a guest only draws the flash; what it did arrives in the snapshots
function showItemUse(h, id) {
  const def = ITEM[id]; if (!h || !def) return;
  ringFx(h.x, h.z, 2.4, def.col || 0xffffff, .5); burst(h.x, 1.5, h.z, def.col || 0xffffff, 16, 5, .6);
  Snd.play(id === 'kuza' || id === 'mkuza' || id === 'qongiroq' ? 'heal' : 'magic', h);
}

// ---------- every frame (host and single player; a guest keeps only the drawing) ----------
let itemsT = 0, fireT = 0;
function itemsTick(dt) {
  const guest = isGuest();
  for (const w of [...WARDS]) if (gameT > w.until) dropWard(w);
  for (const u of units) {
    if (!u.alive) continue;
    if (u.liftUntil) {
      if (gameT < u.liftUntil) { u.y = 1.6 + Math.sin(gameT * 9) * .25; u.face += dt * 9; if (Math.random() < .3) burst(u.x, .5, u.z, 0x9fe8ff, 2, 3, .5); }
      else { u.liftUntil = 0; u.y = 0; }
    }
    if (u.kind !== 'hero') continue;
    if (u.ambushAdd && !u.hidden()) u.ambushAdd = 0;
    if (guest) continue;
    if (u.pot) { if (gameT > u.pot.until) u.pot = null; else u.hp = Math.min(u.maxHp, u.hp + u.pot.hp * dt); }
    if (u.mpot) { if (gameT > u.mpot.until) u.mpot = null; else u.mana = Math.min(u.maxMana, u.mana + u.mpot.mana * dt); }
    if (u.auraRegen) u.hp = Math.min(u.maxHp, u.hp + u.auraRegen * dt);
    if (u.auraMregen) u.mana = Math.min(u.maxMana, u.mana + u.auraMregen * dt);
    if (u.tp) tickTp(u, dt);
  }
  itemsT -= dt; if (itemsT > 0) return; itemsT = .25;
  if (!guest) { auras(); revealTick(); }
  fireT -= .25; if (fireT <= 0) { fireT = .5; if (!guest) fireAuras(); }
}
function tickTp(h, dt) {
  const p = h.tp;
  if (h.stunned() || h.moving || h.target) { h.tp = null; if (h.isPlayer) announce(t('it_tp_cancel'), '#ccc'); return; }
  p.fx -= dt; if (p.fx <= 0) { p.fx = .3; ringFx(h.x, h.z, 2.4, 0x7fe8ff, .45); ringFx(p.x, p.z, 2.4, 0x7fe8ff, .45); burst(p.x, .6, p.z, 0x7fe8ff, 4, 2, .6); }
  if (gameT < p.until) return;
  h.tp = null; blinkTo(h, p.x, p.z); stopMove(h); Snd.play('portal', h);
  if (h.isPlayer) { camTarget.x = h.x; camTarget.z = h.z; Ctl.camHome(); }
}
function auras() {
  for (const u of units) { u.auraAs = 0; u.auraArmor = 0; u.auraRegen = 0; u.auraMregen = 0; }
  campAuras();
  const plus = new Map(), minus = new Map();
  for (const h of units) {
    if (h.kind !== 'hero' || !h.alive || !h.items.length) continue;
    if (hasItem(h, 'bayroq')) {
      for (const u of alliesIn(h.team, h.x, h.z, AURA_R)) { u.auraAs = .15; plus.set(u, 3); }
      for (const u of enemiesIn(h.team, h.x, h.z, AURA_R)) minus.set(u, 3);
    }
    if (hasItem(h, 'nay')) for (const u of alliesIn(h.team, h.x, h.z, AURA_R)) { u.auraRegen = 3; u.auraMregen = 1.5; }
  }
  for (const [u, v] of plus) u.auraArmor += v;
  for (const [u, v] of minus) u.auraArmor -= v;
}
function fireAuras() {
  for (const h of units) {
    if (h.kind !== 'hero' || !h.alive || !hasItem(h, 'olov')) continue;
    for (const u of enemiesIn(h.team, h.x, h.z, FIRE_R)) dealDamage(h, u, FIRE_DPS * .5, 'magic', true);
    if (!HEADLESS && player && !isHiddenFrom(h, player.team)) burst(h.x, .4, h.z, 0xff7a3c, 6, 3, .5);
  }
}
// which side sees each stealthed unit: Scout Dust on it, or a Truth Eye of that side nearby
function revealTick() {
  for (const u of units) {
    if (!u.alive || !u.hidden()) { u.rev = null; continue; }
    const r = [false, false];
    for (const tm of [0, 1]) {
      if (tm === u.team) continue;
      r[tm] = (gameT < (u.dustUntil || 0) && u.dustTeam === tm) || WARDS.some(w => w.team === tm && w.sentry && (w.x - u.x) ** 2 + (w.z - u.z) ** 2 < SENTRY_R * SENTRY_R);
    }
    u.rev = r[0] || r[1] ? r : null;
  }
}

// ---------- bots ----------
function nextPart(h, def) {
  for (const pid of def.from || []) {
    if (hasItem(h, pid)) continue;
    const pd = ITEM[pid]; if (buyCheck(h, pd) === true) return pd;
    const deeper = pd.from && nextPart(h, pd); if (deeper) return deeper;
  }
  return null;
}
function itemBotShop(h) {
  const build = BOT_BUILD[h.hid] || [];
  for (let n = 0; n < 6; n++) {
    const id = build[h.buildIdx]; if (!id) break;
    if (hasItem(h, id)) { h.buildIdx++; continue; }
    if (buyFor(h, id) === true) { h.buildIdx++; continue; }
    const part = nextPart(h, ITEM[id]);
    if (!part || h.items.length >= INV_MAX - 1 || buyFor(h, part.id) !== true) break;
  }
  if (!hasItem(h, 'kuza') && h.items.length < INV_MAX - 1 && h.gold >= 100) buyFor(h, 'kuza');
}
// called from botThink: flasks out of a fight, and the actives in one
function botItems(h, foes, pals) {
  if (!h.items.length || h.stunned()) return;
  const chance = h.team === 1 ? diff.cast : .7, hpP = h.hp / h.maxHp, near = r => foes.filter(u => d2(u, h) < r * r);
  const use = id => { const i = h.items.findIndex(it => it.id === id); return i >= 0 && gameT >= h.items[i].cdUntil && Math.random() < chance ? i : -1; };
  let i;
  if (hpP < .55 && !h.pot && !near(12).length && (i = use('kuza')) >= 0) useItem(h, i);
  if (h.mana < h.maxMana * .3 && !h.mpot && (i = use('mkuza')) >= 0) useItem(h, i);
  if (!foes.length) {
    if (pals.some(u => u.hp < u.maxHp * .5) && (i = use('qongiroq')) >= 0) useItem(h, i);
    return;
  }
  const close = near(5.5), mid = near(10), weak = mid.slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
  const fleeing = h.botState === 'retreat' || h.botState === 'heal';
  if (mid.length >= 2 && hpP < .7 && (i = use('tog')) >= 0) useItem(h, i);
  if ((hpP < .5 || pals.some(u => u.hp < u.maxHp * .45)) && (i = use('qongiroq')) >= 0) useItem(h, i);
  if (fleeing) {
    if (near(8).length && (i = use('sakrash')) >= 0) { const f = FOUNT[h.team]; useItem(h, i, f.x, f.z); }
    else if (near(9).length && (i = use('plash')) >= 0) useItem(h, i);
    else if (close[0] && (i = use('tayoq')) >= 0) useItem(h, i, close[0].x, close[0].z);
    else if (close[0] && (i = use('tor')) >= 0) useItem(h, i, close[0].x, close[0].z);
    return;
  }
  if (close.length && (close.length >= 2 || close[0].hp < close[0].maxHp * .6) && (i = use('toj')) >= 0) useItem(h, i);
  if (weak && (i = use('jimlik')) >= 0) useItem(h, i, weak.x, weak.z);
  if (weak && weak.hp < weak.maxHp * .5 && (i = use('tor')) >= 0) useItem(h, i, weak.x, weak.z);
  if (weak && mid.length >= 2 && (i = use('tayoq')) >= 0) { const other = mid.find(u => u !== weak); if (other) useItem(h, i, other.x, other.z); }
  if (h.target && h.target.kind === 'hero') {
    if (hpP < .75 && (i = use('qontig')) >= 0) useItem(h, i);
    if ((i = use('kozgu')) >= 0) useItem(h, i);
  }
}

// ---------- the player's side: using, buying ----------
function aimFor(it) {
  const h = player, a = it.act;
  if (a.aim === 'tp') {
    if (camPeek) return [camPeek.x, camPeek.z];
    if (!IS_TOUCH && mouseG && Math.hypot(mouseG.x - h.x, mouseG.z - h.z) > 25) return [mouseG.x, mouseG.z];
    return [null, null];
  }
  if (a.aim === 'self') return [null, null];
  if (!IS_TOUCH && mouseG) return [mouseG.x, mouseG.z];
  if (a.aim === 'blink' && joy && Math.hypot(joy.x, joy.y) > .2) return [h.x + joy.x * a.range, h.z - joy.y * a.range];
  return [null, null];
}
function useSlot(i) {
  const h = player; if (!h || !h.alive) return;
  const it = h.items[i]; if (!it || !it.act) return;
  if (gameT < it.cdUntil) return;
  if (it.id === 'kuza' && h.hp >= h.maxHp - 1) { announce(t('it_full_hp'), '#ccc'); return; }
  const [tx, tz] = aimFor(it);
  useItem(h, i, tx, tz);
}

// ---------- HUD: inventory slots and the phone's item buttons ----------
const slotKey = i => IS_TOUCH ? '' : Keys.label('it' + i);
function invHtml(h) {
  return Array.from({ length: INV_MAX }, (_, i) => {
    const it = h.items[i]; if (!it) return '<span class="slot"></span>';
    return `<button class="slot full${it.act ? ' act' : ''}" data-s="${i}"><img alt="" src="${ITEM_ICON(it.id)}"><span class="cdv"></span><span class="cdt"></span>${it.act ? `<b>${slotKey(i)}</b>` : ''}${it.cat === 'c' && it.ch > 1 ? `<i>${it.ch}</i>` : ''}</button>`;
  }).join('');
}
function touchItemsHtml(h) {
  return h.items.map((it, i) => it.act ? `<button class="tit" data-s="${i}" aria-label="${escHtml(it.name)}"><img alt="" src="${ITEM_ICON(it.id)}"><span class="cdv"></span><span class="cdt"></span>${it.cat === 'c' && it.ch > 1 ? `<i>${it.ch}</i>` : ''}</button>` : '').join('');
}
const TIT_SPOTS = [[292, 100], [352, 100], [412, 100], [412, 36], [472, 100], [532, 100]];
function layoutTouchItems() {
  const ti = $('titems'); if (!ti) return; const s = Ctl.s || 1;
  ti.querySelectorAll('.tit').forEach((b, k) => { const [cx, cy] = TIT_SPOTS[k] || TIT_SPOTS[0], size = 50; b.style.width = b.style.height = size * s + 'px'; b.style.right = (cx - size / 2) * s + 'px'; b.style.bottom = (cy - size / 2) * s + 'px'; });
}
function invTick() {
  const h = player; if (!h) return;
  const sig = h.items.map(it => it.id + it.ch).join(',') + '|' + (Ctl.s || 1);
  const inv = $('inv');
  if (inv.dataset.v !== sig) {
    inv.dataset.v = sig; inv.innerHTML = invHtml(h);
    const ti = $('titems'); if (ti) { ti.innerHTML = touchItemsHtml(h); layoutTouchItems(); }
  }
  for (const b of document.querySelectorAll('#inv .slot.full, #titems .tit')) {
    const it = h.items[+b.dataset.s]; if (!it) continue;
    const left = it.cdUntil - gameT, cd = it.act ? it.act.cd : 0;
    b.style.setProperty('--cd', (left > 0 && cd > 1 ? Math.min(1, left / cd) * 360 : 0) + 'deg');
    const txt = left > 0 && cd > 1 ? String(Math.ceil(left)) : ''; const ct = b.querySelector('.cdt'); if (ct.textContent !== txt) ct.textContent = txt;
    b.classList.toggle('tpch', it.id === 'tp' && !!h.tp);
  }
}
function invInit() {
  const inv = $('inv');
  inv.addEventListener('pointerdown', e => { const b = e.target.closest('.slot.full'); if (!b) return; e.preventDefault(); useSlot(+b.dataset.s); });
  inv.addEventListener('pointerover', e => { const b = e.target.closest('.slot.full'); const it = b && player && player.items[+b.dataset.s]; if (it) showTip(b, itemTip(it) + (it.act && !IS_TOUCH ? `<small>${t('it_use_pc', { k: Keys.label('it' + b.dataset.s) })}</small>` : '')); });
  inv.addEventListener('pointerout', hideTip);
  const tcl = $('tcl');
  if (tcl && !$('titems')) {
    tcl.insertAdjacentHTML('beforeend', '<div id="titems"></div>');
    $('titems').addEventListener('pointerdown', e => { const b = e.target.closest('.tit'); if (!b) return; e.preventDefault(); b.classList.add('press'); setTimeout(() => b.classList.remove('press'), 120); useSlot(+b.dataset.s); });
  }
}

// ---------- the shop ----------
const Shop = {
  tab: 'rec', sel: null,
  // one tab for each base stall (20-shops), in the order they stand
  tabs() { return [['rec', 'sh_rec'], ['c', 'shp_c'], ['atk', 'shp_atk'], ['def', 'shp_def'], ['arc', 'shp_arc'], ['bw', 'shp_bw'], ['bm', 'shp_bm']]; },
  list() {
    if (this.tab === 'rec') return [...new Set([...(BOT_BUILD[player.hid] || []), 'kuza', 'mkuza', 'ward', 'tp'])].map(id => ITEM[id]);
    return ITEMS.filter(i => shopOf(i) === this.tab);
  },
  build() {
    $('shtabs').innerHTML = this.tabs().map(([k, s]) => `<button data-t="${k}" class="${k === this.tab ? 'on' : ''}">${t(s)}</button>`).join('');
    $('shtabs').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; this.tab = b.dataset.t; Snd.play('click'); this.build(); };
    $('items').innerHTML = this.list().map(it => `<button class="it" data-id="${it.id}" aria-label="${escHtml(it.name)}"><img alt="" src="${ITEM_ICON(it.id)}"><span class="ic2"></span></button>`).join('');
    $('items').onclick = e => { const b = e.target.closest('.it'); if (b) this.select(b.dataset.id); };
    $('items').ondblclick = e => { const b = e.target.closest('.it'); if (b) this.buy(b.dataset.id); };
    $('items').onpointerover = e => { const b = e.target.closest('.it'); if (b && !IS_TOUCH) showTip(b, itemTip(ITEM[b.dataset.id])); };
    $('items').onpointerout = hideTip;
    $('myinv').onclick = e => { const b = e.target.closest('.sell'); if (b && nearShop()) sellItem(+b.dataset.s); };
    this.detail(); this.refresh(true);
  },
  select(id) { this.sel = id; Snd.play('click'); this.detail(); this.refresh(true); },
  buy(id) {
    if (!nearShop()) { announce(t('shop_base_only'), '#ffcf70'); return; }
    if (!canBuyAt(shopAt(player), ITEM[id])) { announce(t('shop_side_only'), '#ffcf70'); return; }
    const r = buyItem(id);
    if (r === true) { announce(t('sh_bought', { name: ITEM[id].name }), '#ffd54a'); setTimeout(() => { this.detail(); this.refresh(true); }, isGuest() ? 250 : 0); }
    else announce(r === 'full' ? t('inv_full') : t('no_gold'), '#ffcf70');
  },
  cost(it) { return it.cat === 'c' ? it.cost : buyPlan(player, it).cost; },
  detail() {
    const box = $('shdet'), it = this.sel && ITEM[this.sel];
    if (!it) { box.innerHTML = `<p class="shpick">${t(IS_TOUCH ? 'sh_pick_t' : 'sh_pick')}</p>`; box.onclick = null; return; }
    const h = player, cost = this.cost(it);
    const chip = id => `<button class="shc${hasItem(h, id) ? ' have' : ''}" data-id="${id}" aria-label="${escHtml(ITEM[id].name)}"><img alt="" src="${ITEM_ICON(id)}"><span>${hasItem(h, id) ? '✓' : ITEM[id].cost}</span></button>`;
    const from = it.from ? `<div class="shrow"><span class="shl">${t('sh_from')}</span>${it.from.map(chip).join('<em>+</em>')}<em>+</em><span class="shrc">${it.rc}</span></div>` : '';
    const into = it.into.length ? `<div class="shrow"><span class="shl">${t('sh_into')}</span>${it.into.map(chip).join('')}</div>` : '';
    box.innerHTML = `<div class="shtop"><img alt="" src="${ITEM_ICON(it.id)}"><div>${itemTip(it)}</div></div>${from}${into}
      <button class="shbuy" id="shbuy">${t('sh_buy', { n: cost })}</button>${it.from && cost < it.cost ? `<small class="shnote">${t('sh_parts_cost')}</small>` : ''}`;
    box.onclick = e => { const c = e.target.closest('.shc'); if (c) { this.select(c.dataset.id); return; } if (e.target.closest('#shbuy')) this.buy(it.id); };
  },
  refresh(force) {
    const h = player; if (!h || (!force && $('shop').hidden)) return;
    document.querySelectorAll('#items .it').forEach(b => {
      const it = ITEM[b.dataset.id], cost = this.cost(it);
      b.classList.toggle('poor', h.gold < cost); b.classList.toggle('on', b.dataset.id === this.sel); b.classList.toggle('have', hasItem(h, it.id));
      const c = b.querySelector('.ic2'); if (c.textContent !== String(cost)) c.textContent = cost;
    });
    const sb = $('shbuy');
    if (sb && this.sel) { const cost = this.cost(ITEM[this.sel]); sb.classList.toggle('poor', h.gold < cost || !nearShop()); const tx = t('sh_buy', { n: cost }); if (sb.textContent !== tx) sb.textContent = tx; }
    const inv = h.items.length ? `<span class="shl">${t('sh_inv')}</span>` + h.items.map((it, i) => `<button class="sell" data-s="${i}"><img alt="" src="${ITEM_ICON(it.id)}"><span>${escHtml(it.name)}${it.cat === 'c' && it.ch > 1 ? ' ×' + it.ch : ''}<small>${t('sell', { n: sellPrice(it) })}</small></span></button>`).join('') : `<span class="empty">${t('no_items')}</span>`;
    if ($('myinv').dataset.v !== inv) { $('myinv').dataset.v = inv; $('myinv').innerHTML = inv; }
  },
};
