'use strict';
// ===== C: units, combat, abilities, effects =====
// neutral camps of the Sun jungles, six a side as on the classic map: one small (tier 1), two medium (2), two large (3)
// and one ancient camp (4), most of them between the middle and the bottom lane; the Moon jungles mirror them through the centre
// each camp's kind (its guards and their abilities) is in CAMP_SET, 16-camps
const SUN_CAMPS = [
  { x: 45, z: 77, tier: 1, kind: 'beasts' }, { x: -6, z: 54, tier: 2, kind: 'brutes' }, { x: 42, z: 60, tier: 2, kind: 'menders' },
  { x: 24, z: 66, tier: 3, kind: 'wraiths' }, { x: -17, z: 72, tier: 3, kind: 'warband' }, { x: -46, z: 4, tier: 4, kind: 'colossi' },
];
const CAMPS = [
  ...SUN_CAMPS.map(c => ({ x: mk(c.x), z: mk(c.z), tier: c.tier, kind: c.kind })),
  ...SUN_CAMPS.map(c => ({ x: -mk(c.x), z: -mk(c.z), tier: c.tier, kind: c.kind })),
  { x: mk(40), z: mk(40), boss: 'buff' }, { x: mk(-40), z: mk(-40), boss: 'gold' },
];
// per tier: how many guards, how many of them big, and how much stronger than a medium camp
const CAMP_TIER = { 1: { n: 3, big: 0, k: .8 }, 2: { n: 3, big: 1, k: 1 }, 3: { n: 3, big: 1, k: 1.25 }, 4: { n: 3, big: 3, k: 1.55 } };
const BOSS = {
  // the river's great guardian: as tough as the classic map's, back 8 to 11 minutes after it falls, and it leaves a second life (aegis)
  buff: { name: 'Qadimiy Sehrgar', hp: 7500, dmg: 80, armor: 5, range: 9, atkCd: 1.2, bounty: 200, xpv: 380, h: 6.2, respawn: 150, first: 60, aegis: true, eyes: 0xff5a5a, tint: 0xffd8d8 },
  gold: { name: 'Suyak Qiroli', hp: 3600, dmg: 70, armor: 6, range: 3, atkCd: 1.3, bounty: 240, xpv: 260, h: 5.2, respawn: 120, first: 90, eyes: 0xffd54a, tint: 0xfff0c0 },
};
let units = [], projs = [], fx = [], timers = [], floaters = [], parts = [];
let gameT = 0, player = null, over = false, winner = -1, UID = 0, diff = DIFF.orta, kills = [0, 0], firstBlood = false, shake = 0, spellPick = 'shifo';
const teamBuff = [0, 0]; // gameT until which the team has the boss blessing
const towersOf = [[], []];

class Unit {
  constructor(o) {
    Object.assign(this, {
      team: 0, kind: 'creep', x: 0, z: 0, r: .9, hp: 100, maxHp: 100, mana: 0, maxMana: 0, armor: 0, dmg: 10, range: 2, atkCd: 1, atkT: 0, speed: 8,
      alive: true, target: null, face: 0, slowUntil: 0, slowF: 1, stunUntil: 0, rootUntil: 0, path: null, dest: null, regen: 0, mregen: 0, bounty: 0, xpv: 0,
      armorBuff: 0, armorBuffUntil: 0, speedBuff: 0, speedBuffUntil: 0, hitFlash: 0, anim: 0, atkAnim: 0, y: 0,
      stealthUntil: 0, invulnUntil: 0, rageUntil: 0, poison: null, streak: 0, multi: 0, multiT: 0, spellCd: 0, recallT: 0
    }, o);
    this.id = ++UID; this.dmgLog = new Map();
  }
  get isBld() { return this.kind === 'tower' || this.kind === 'toj' || this.kind === 'fount'; }
  stunned() { return gameT < this.stunUntil; }
  invuln() {
    if (this.kind === 'fount' || gameT < this.invulnUntil) return true;
    if (this.prev && this.prev.some(p => p.alive)) return true;
    if (this.prevAny && this.prevAny.every(p => p.alive)) return true; // the ancient's guards wake once any lane's last tower falls
    return false;
  }
  curSpeed() { let s = this.speed * (1 + (this.items ? this.stat('spd') : 0)); if (gameT < this.speedBuffUntil) s *= 1 + this.speedBuff; if (gameT < this.slowUntil) s *= this.slowF; if (this.spinUntil > gameT) s *= 1.3; return s; }
  curArmor() { return this.armor + (this.items ? this.stat('armor') : 0) + (gameT < this.armorBuffUntil ? this.armorBuff : 0) + (this.auraArmor || 0) - shredOf(this); }
  curDmg() { return (this.dmg + (this.items ? this.stat('dmg') : 0)) * (this.team === 1 && this.kind === 'hero' && !this.isPlayer && !this.remote ? diff.dmg : 1) * (this.team < 2 && gameT < teamBuff[this.team] ? 1.2 : 1) * dmgMult(this); }
  hidden() { return gameT < this.stealthUntil; }
  stat(k) { let v = 0; for (const it of this.items) v += it.s[k] || 0; return v; }
}

function spawnUnit(o, model) { const u = new Unit(o); u.mesh = model; if (model) { model.position.set(u.x, gy(u.x, u.z), u.z); scene.add(model); } units.push(u); return u; }

// ---------- heroes ----------
function heroStats(h) {
  const d = HEROES[h.hid], L = h.level - 1;
  const hpPct = h.maxHp ? h.hp / h.maxHp : 1, mpPct = h.maxMana ? h.mana / h.maxMana : 1;
  h.maxHp = d.hp + d.hpL * L + h.stat('hp') + (h.hkHp || 0); h.maxMana = d.mana + d.manaL * L + h.stat('mana');
  h.dmg = d.dmg + d.dmgL * L; h.armor = d.armor + d.armorL * L; h.regen = d.regen + L * .15 + h.stat('regen'); h.mregen = d.mregen + L * .12 + h.stat('mregen');
  h.atkCd = d.cd / (1 + L * .02 + h.stat('as')); h.amp = 1 + h.stat('amp') + L * .015;
  if (h.onStats) h.onStats(h);   // a mode may set its own numbers (the fire ring's mage)
  h.hp = hpPct * h.maxHp; h.mana = mpPct * h.maxMana;
}
function makeHero(hid, team, isPlayer) {
  const d = HEROES[hid], f = FOUNT[team];
  const h = spawnUnit({ kind: 'hero', hid, team, isPlayer, name: d.name, x: f.x + rand(-3, 3), z: f.z + rand(-3, 3), r: 1, range: d.range, melee: d.melee, speed: d.speed, level: 1, xp: 0, gold: RULE.startGold, items: [], cds: [0, 0, 0, 0], lane: d.lane, k: 0, de: 0, as: 0, deadUntil: 0, botState: 'lane', buildIdx: 0, think: 0, totalGold: 0 }, heroModel(hid, team));
  h.maxHp = 0; heroStats(h); h.hp = h.maxHp; h.mana = h.maxMana;
  if (isPlayer && h.mesh) h.mesh.userData.ring.material.color.setHex(0x7dff8a);
  return h;
}
function abLevel(h, i) { if (h.kit) return h.kit.lvl(h, i); const L = h.level; if (i === 3) { const U = RULE.ultAt; return L >= U[2] ? 3 : L >= U[1] ? 2 : L >= U[0] ? 1 : 0; } return Math.min(4, Math.floor((L + 1) / 2) + (i === 0 && L >= 2 ? 0 : 0)); }
function giveXp(h, v) {
  if (h.level >= RULE.maxLevel) return; h.xp += v;
  while (h.level < RULE.maxLevel && h.xp >= xpNeed(h.level)) {
    h.xp -= xpNeed(h.level); h.level++; heroStats(h); h.hp = Math.min(h.maxHp, h.hp + h.maxHp * .1);
    burst(h.x, 2, h.z, 0xfff3a0, 26, 9, 1.1); ringFx(h.x, h.z, 4, 0xfff3a0, .6);
    if (h.isPlayer) { Snd.play('level'); announce(t('lvl_up', { n: h.level }) + (h.level === RULE.ultAt[0] ? t('ult_open') : ''), '#fff3a0'); }
  }
}
function giveGold(h, v, x, z) { v = Math.round(v * (h.team === 1 && !h.isPlayer && !h.remote ? diff.gold : 1)); h.gold += v; h.totalGold += v; if (h.isPlayer && v > 0) { floatText(x ?? h.x, z ?? h.z, '+' + v, LOOK.gold); Snd.play('gold'); } }

// ---------- buildings ----------
function setupMap() {
  // every lane: three towers, each guarded by the one before it, and a melee and a ranged barracks behind the third;
  // the two towers at the ancient wake when any lane's third tower falls, and the ancient when both of them are down
  const S = structureSpots();
  for (let t = 0; t < 2; t++) {
    const t3s = [], t4s = [];
    LANES.forEach((l, li) => {
      const at = k => S.find(s => s.team === t && s.kind === 'tower' && s.lane === li && s.tier === k);
      const t1 = makeTower(t, at(1), li, 1, null), t2 = makeTower(t, at(2), li, 2, [t1]), t3 = makeTower(t, at(3), li, 3, [t2]); t3s.push(t3);
      for (const s of S) if (s.team === t && s.kind === 'rax' && s.lane === li) makeRax(t, s, [t3]);
    });
    for (const s of S) if (s.team === t && s.tier === 4) { const u = makeTower(t, s, -1, 4, null); u.prevAny = t3s; t4s.push(u); }
    const A = RULE.ancient;
    const toj = spawnUnit({ kind: 'toj', team: t, x: BASE[t].x, z: BASE[t].z, r: 6, hp: A.hp, maxHp: A.hp, armor: A.armor, dmg: 0, range: 0, prev: t4s, name: tr('toj') }, tojModel(t));
    addObstacle(toj.x, toj.z, 5.2);
    const f = spawnUnit({ kind: 'fount', team: t, x: FOUNT[t].x, z: FOUNT[t].z, r: 0, hp: 1, maxHp: 1, dmg: 260, range: 20, atkCd: .8, name: tr('fount') }, fountainModel(t));
    towersOf[t].push(toj);
  }
  for (const c of CAMPS) spawnCamp(c);
  buildShops();
  buildNav();
}
function makeTower(t, p, lane, tier, prev) {
  const R = RULE.tower[tier];
  const u = spawnUnit({ kind: 'tower', team: t, x: p.x, z: p.z, r: 2.6, hp: R.hp, maxHp: R.hp, armor: R.armor, dmg: R.dmg, range: 17, atkCd: R.atkCd, lane, tier, prev, name: tr('tower'), bounty: 0 }, towerModel(t, tier >= 3));
  addObstacle(p.x, p.z, 2.4); towersOf[t].push(u); return u;
}
// a barracks does not shoot; while it stands its lane's creeps stay ordinary for the other side
function makeRax(t, s, prev) {
  const R = RULE.rax[s.ranged ? 'ranged' : 'melee'];
  const u = spawnUnit({ kind: 'tower', rax: true, ranged: s.ranged, team: t, x: s.x, z: s.z, r: 3.2, hp: R.hp, maxHp: R.hp, armor: R.armor, dmg: 0, range: 0, atkCd: 1, lane: s.lane, tier: 0, prev, name: tr(s.ranged ? 'rax_ranged' : 'rax_melee'), bounty: 0 }, raxModel(t, s.ranged));
  if (u.mesh) u.mesh.rotation.y = Math.atan2(BASE[t].x - s.x, BASE[t].z - s.z) + Math.PI;
  addObstacle(s.x, s.z, 3); towersOf[t].push(u); return u;
}
function spawnCamp(c) {
  if (c.boss) return spawnBoss(c);
  spawnCampGuards(c);
}

// ---------- creeps ----------
// a wave every 30 s: three melee and one ranged creep, a siege engine every 7th wave, one more of each late in the game;
// creeps grow every 7.5 minutes, and a lane whose enemy barracks are down sends super creeps of that kind
let waveN = 0, nextWave = 3; // the first wave (RULE.firstWave; 18-rules loads after this file)
function spawnWave() {
  waveN++;
  const ups = Math.floor(gameT / RULE.upEvery);
  for (let t = 0; t < 2; t++) LANES.forEach((l, li) => {
    const sm = laneSuper(t, li, false), sr = laneSuper(t, li, true), list = ['melee', 'melee', 'melee'];
    for (const a of RULE.extraMelee) if (gameT >= a) list.push('melee');
    list.push('ranged'); for (const a of RULE.extraRanged) if (gameT >= a) list.push('ranged');
    if (waveN % RULE.siegeEvery === 0) list.push('siege');
    list.forEach((type, i) => {
      const s = t ? l.L - 2 - i * 2.2 : 2 + i * 2.2; const p = laneAt(l, s); const off = rand(-1.5, 1.5);
      const key = type === 'melee' && sm ? 'smelee' : type === 'ranged' && sr ? 'sranged' : type, C = RULE.creep[key];
      const hp = C.hp + C.up[0] * ups, dmg = C.dmg + C.up[1] * ups;
      const u = spawnUnit({ kind: 'creep', ctype: type, sup: key !== type, team: t, lane: li, s, x: p.x + off, z: p.z + off, r: C.r, hp, maxHp: hp, dmg, armor: C.armor, range: C.range, atkCd: C.atkCd, speed: RULE.creepSpeed, bounty: C.gold[0], bountyR: C.gold[1], xpv: C.xp, siege: type === 'siege', name: tr('creep') }, creepModel(type, t));
      if (u.sup && u.mesh) u.mesh.scale.multiplyScalar(1.18);
    });
  });
  if (waveN === 1) { announce(t('creeps_out'), '#fff'); Snd.play('horn'); }
}

// ---------- damage ----------
function dealDamage(src, tgt, amt, type = 'phys', silent) {
  if (!tgt.alive || tgt.invuln()) return 0;
  if (type === 'magic' && src && src.team !== tgt.team && spellGuard(src, tgt, silent)) return 0;
  if (type === 'phys') { const a = tgt.curArmor(); amt *= 1 - (a * .06) / (1 + Math.abs(a) * .06); }
  else if (type === 'magic') { amt *= tgt.kind === 'hero' ? .82 : 1; if (src && src.amp) amt *= src.amp; }
  if (tgt.isBld && src) {
    if (!Modes.on) { const M = RULE.bldMul; amt *= src.siege ? M.siege : src.kind === 'hero' ? M.hero : src.kind === 'creep' ? (src.range > 4 ? M.ranged : M.melee) : M.other; amt *= wallWear(); }
    else if (src.siege) amt *= 2.6; else if (src.kind === 'hero') amt *= .9; else if (src.kind === 'creep') amt *= .8;
  }
  if (tgt.kind === 'hero' && src && src.kind === 'tower') amt *= 1 + (tgt.towerHits = (tgt.towerHits || 0) + 1) * .0;
  amt = preDamage(tgt, Math.max(1, amt)); if (amt <= 0) return 0; tgt.hp -= amt; tgt.hitFlash = .12; itemDamaged(src, tgt);
  if (src) { tgt.lastHitBy = src; if (src.kind === 'hero') tgt.dmgLog.set(src, gameT); if (src.kind === 'hero' || src.kind === 'tower') tgt.lastHurtT = gameT; }
  if (tgt.kind === 'neutral' && src && !tgt.aggro) { for (const n of tgt.camp.units) if (n.alive) n.aggro = src; }
  if (src && src.kind === 'hero' && tgt.kind === 'hero') tgt.lastHeroHitT = gameT;
  if (!silent && (src?.isPlayer || tgt.isPlayer) && amt >= 2) floatText(tgt.x, tgt.z, Math.round(amt), tgt.isPlayer ? '#ff6b6b' : type === 'magic' ? '#c9a8ff' : '#fff', tgt.isPlayer ? .85 : 1);
  if (tgt.hp <= 0) kill(tgt, src);
  return amt;
}
function kill(u, src) {
  u.diedAt = gameT; u.alive = false; u.hp = 0; u.target = null; u.path = null; u.dest = null;
  const killer = src && src.kind === 'hero' ? src : null;
  burst(u.x, 1.5, u.z, u.team === 2 ? 0x9b7bff : TEAM_COL[u.team], u.kind === 'hero' ? 40 : 14, 7, .9);
  if (u.kind === 'creep' || u.kind === 'neutral' || u.kind === 'pet') {
    // an allied creep finished off by its own side is denied: no gold, and the enemy gets half the experience
    const denied = !!(killer && killer.team === u.team);
    if (killer && !denied) giveGold(killer, u.bounty + Math.floor(rand(0, (u.bountyR ?? 8) + 1)), u.x, u.z);
    if (denied && (killer.isPlayer || (player && fowSees(player.team, u)))) floatText(u.x, u.z, '!', '#9fd0ff', 1.3);
    // the experience is split evenly between the enemy heroes near it
    const hs = units.filter(h => h.kind === 'hero' && h.alive && h.team !== u.team && h.team < 2 && d2(h, u) < RULE.xpRange * RULE.xpRange);
    for (const h of hs) giveXp(h, u.xpv * (denied ? RULE.denyXp : 1) / hs.length);
    u.removeT = gameT + (u.mesh && u.mesh.userData.rig ? 3 : 1.2);
    if (u.boss) rewardBoss(u, killer);
    else if (u.kind === 'neutral' && u.camp.units.every(n => !n.alive)) u.camp.respawn = Math.max(gameT + 1, Math.ceil(gameT / RULE.campEvery) * RULE.campEvery);
  } else if (u.kind === 'hero') {
    const modeRules = Modes.on && Modes.rules;
    u.de++; u.deadUntil = gameT + (modeRules ? 4 + u.level * 1.8 : respawnTime(u.level)); kills[1 - u.team]++;
    if (!modeRules && gameT < (u.aegisUntil || 0)) { u.aegisUntil = 0; u.deadUntil = gameT + 5; u.phoenixAt = { x: u.x, z: u.z }; u.aegisRise = true; ringFx(u.x, u.z, 3, 0xffd36a, 5, .2); }
    else phoenixOnDeath(u);
    const assists = [...u.dmgLog.entries()].filter(([h, t]) => gameT - t < 12 && h !== killer && h.team !== u.team && h.alive).map(e => e[0]);
    if (modeRules) {
      const bounty = Modes.rules.bounty ? Modes.rules.bounty(u) : 130 + u.level * 16;
      if (killer) { killer.k++; giveGold(killer, bounty, u.x, u.z); giveXp(killer, 110 + u.level * 30); }
      for (const a of assists) { a.as++; giveGold(a, bounty * .4); giveXp(a, 60 + u.level * 15); }
      if (!killer) for (const h of units.filter(h => h.kind === 'hero' && h.team !== u.team && h.alive && d2(h, u) < 30 * 30)) { giveGold(h, bounty * .5); giveXp(h, 80); }
    } else {
      // the killer takes 200 + 9 a level and the price on the victim's run of kills; helpers share a smaller purse;
      // the experience is split between every enemy hero near the fall; the fallen hero loses 30 gold a level
      const streakBonus = streakEndGold(u.streak || 0), lvl = u.level;
      if (killer) { killer.k++; giveGold(killer, heroKillGold(lvl) + streakBonus, u.x, u.z); }
      for (const a of assists) { a.as++; giveGold(a, Math.round((killer ? 40 + 6 * lvl : heroKillGold(lvl)) / Math.max(1, assists.length) + (killer ? 20 : 0))); }
      const near = units.filter(h => h.kind === 'hero' && h.alive && h.team !== u.team && h.team < 2 && (h === killer || assists.includes(h) || d2(h, u) < RULE.xpRange * RULE.xpRange));
      for (const h of near) giveXp(h, heroKillXp(lvl) / near.length);
      const loss = Math.min(u.gold, deathGoldLoss(lvl)); u.gold -= loss;
      if (u.isPlayer && loss > 0) floatText(u.x, u.z, '-' + loss, '#ff8a6b');
    }
    u.dmgLog.clear(); if (u.mesh && !u.mesh.userData.rig) u.mesh.visible = false;
    const kn = killer ? `${killer.name} (${TEAM_NAME[killer.team]})` : (src ? (src.kind === 'tower' ? t('tower') : t('creeps')) : '?');
    feed(`${kn} → ${u.name} (${TEAM_NAME[u.team]})`, TEAM_CSS[1 - u.team]);
    onHeroKill(u, killer);
    if (!firstBlood && killer) { firstBlood = true; announce(t('first_blood'), '#ff6b6b'); }
    if (u.isPlayer) { Snd.play('die'); }
    if (killer && killer.isPlayer) announce(t('slain', { name: u.name }), '#ffd54a');
    if (u.isPlayer) u.path = null;
  } else if (u.kind === 'tower') {
    Snd.play('tower', u); shake = Math.max(shake, dst(u, camTarget) < 40 ? .8 : 0);
    // the whole enemy team is paid for a building; whoever landed the last blow gets about 200 more
    const pay = u.rax ? RULE.rax[u.ranged ? 'ranged' : 'melee'].gold : (RULE.tower[u.tier] || RULE.tower[1]).gold;
    for (const h of units) if (h.kind === 'hero' && h.team !== u.team) giveGold(h, pay);
    if (killer && killer.team !== u.team) giveGold(killer, Math.round(rand(150, 250)));
    if (u.team !== player.team) Hub.track('tower');
    if (u.rax) {
      announce(u.team === player.team ? t('our_rax_down') : t('enemy_rax_down'), u.team === player.team ? '#ff8a6b' : TEAM_CSS[player.team]);
      feed(t('feed_rax', { lane: LANE_NAMES[u.lane] || t('base'), team: TEAM_NAME[u.team] }), '#ddd');
    } else {
      announce(u.team === player.team ? t('our_tower_down') : t('enemy_tower_down'), u.team === player.team ? '#ff8a6b' : TEAM_CSS[player.team]);
      feed(t('feed_tower', { lane: LANE_NAMES[u.lane] || t('base'), team: TEAM_NAME[u.team] }), '#ddd');
    }
    burst(u.x, 6, u.z, 0xd8c8a8, 50, 12, 1.4);
    u.removeT = gameT + 2.5; u.sinking = true;
    if (ASSETS.ok && !HEADLESS) { const rn = propClone('ruin', 4.6); rn.position.set(u.x, gy(u.x, u.z) - 2.5, u.z); rn.rotation.y = rand(0, 6); scene.add(rn); fx.push({ obj: rn, t: 0, life: 1e9, upd: (o, k, dt) => { if (o.position.y < 0) o.position.y = Math.min(0, o.position.y + dt * 1.2); } }); }
  } else if (u.kind === 'toj') {
    over = true; winner = 1 - u.team; burst(u.x, 8, u.z, TEAM_COL[u.team], 140, 22, 2.2); Snd.play('boom'); shake = 1.4; u.sinking = true;
    setTimeout(() => endGame(), HEADLESS ? 0 : 2600);
  }
}

// ---------- projectiles ----------
function projMesh(col, size = .35, stretch = 1) {
  if (HEADLESS) return null;
  const g = new T.Group(); const m = new T.Mesh(GC('psph', () => G.sph(1, 8)), new T.MeshBasicMaterial({ color: col })); m.scale.set(size, size, size * stretch); g.add(m);
  const gl = glow(col, size * 6, .9); g.add(gl); scene.add(g); return g;
}
function homing(src, tgt, dmg, col, speed = 34, type = 'phys', size = .3) {
  return projs[projs.push({ kind: 'h', src, tgt, dmg, type, x: src.x, z: src.z, y: src.kind === 'tower' ? 10 : src.kind === 'fount' ? 4 : 2, speed, mesh: projMesh(col, size, 1.8), d0: PHYS.on('arc') ? Math.hypot(tgt.x - src.x, tgt.z - src.z) : 0, dd: 0 }) - 1];
}
function linear(src, dx, dz, o) {
  const p = Object.assign({ kind: 'l', src, x: src.x, z: src.z, y: 1.8, dx, dz, speed: 40, max: 18, w: 1, travel: 0, hit: new Set(), pierce: false, onHit: null, onEnd: null }, o);
  p.mesh = projMesh(o.col || 0xffffff, o.size || .35, o.stretch || 3); projs.push(p); return p;
}
function updateProjs(dt) {
  for (let i = projs.length - 1; i >= 0; i--) {
    const p = projs[i]; let done = false;
    if (p.kind === 'h') {
      const t = p.tgt; const dx = t.x - p.x, dz = t.z - p.z, dd = Math.hypot(dx, dz), step = p.speed * dt;
      const ty = t.kind === 'hero' ? 2 : t.isBld ? 4 : 1.2;
      if (dd <= step + .3) { if (t.alive && p.roll && p.roll.miss) floatText(t.x, t.z, tr('miss'), '#cfd3da', .9); else if (t.alive) { ATTACK_CTX = !!p.roll; const dealt = dealDamage(p.src, t, p.dmg, p.type); ATTACK_CTX = false; landAttack(p.src, t, dealt, p.roll); sparks(t.x, ty, t.z, p.mesh ? 0xffe9b0 : 0xffffff, 5); } done = true; }
      else { p.x += dx / dd * step; p.z += dz / dd * step; p.y = lerp(p.y, ty, dt * 4); p.dd = dd; if (p.mesh) { p.mesh.rotation.y = Math.atan2(dx, dz); } }
      if (!t.alive && !done) { done = true; }
    } else {
      const step = p.speed * dt; p.x += p.dx * step; p.z += p.dz * step; p.travel += step;
      if (p.mesh) p.mesh.rotation.y = Math.atan2(p.dx, p.dz);
      for (const u of units) {
        if (!u.alive || u.team === p.src.team || u.kind === 'fount' || p.hit.has(u)) continue;
        if (u.isBld && !p.hitBld) continue;
        if (d2(u, p) < (u.r + p.w) ** 2) { p.hit.add(u); if (p.onHit) p.onHit(u, p); if (!p.pierce) { done = true; break; } }
      }
      if (p.travel >= p.max) done = true;
      if (done && p.onEnd) p.onEnd(p);
    }
    if (p.mesh) p.mesh.position.set(p.x, p.y + gy(p.x, p.z) + (p.kind === 'h' ? PHYS.arcY(p, p.dd) : 0), p.z);   // a missile flies in a low arc
    if (done) { if (p.mesh) scene.remove(p.mesh); projs.splice(i, 1); }
  }
}

// ---------- effects & particles ----------
function after(delay, fn) { timers.push({ t: gameT + delay, fn }); }
function addFx(obj, life, upd) { if (HEADLESS) return; scene.add(obj); fx.push({ obj, t: 0, life, upd }); }
function ringFx(x, z, r, col, life = .5, y = .15) {
  if (HEADLESS) return;
  const m = new T.Mesh(GC('fxring', () => new T.RingGeometry(.82, 1, 40)), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y + gy(x, z), z);
  addFx(m, life, (o, k) => { const s = r * (.3 + .7 * Math.sqrt(k)); o.scale.set(s, s, s); o.material.opacity = .9 * (1 - k); });
}
function discFx(x, z, r, col, life, op = .35) {
  if (HEADLESS) return;
  const m = new T.Mesh(GC('fxdisc', () => new T.CircleGeometry(1, 36)), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, .12 + gy(x, z), z); m.scale.setScalar(r);
  addFx(m, life, (o, k) => { o.material.opacity = op * (k < .8 ? (.6 + .4 * Math.sin(k * 30)) : (1 - k) * 5); });
}
let partMesh = null; const PMAX = 900; const pdata = [];
function initParticles() {
  if (HEADLESS) return;
  const geo = new T.BufferGeometry(); const pos = new Float32Array(PMAX * 3), col = new Float32Array(PMAX * 3);
  geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3));
  partMesh = new T.Points(geo, new T.PointsMaterial({ size: .7, map: getGlow(), vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
  partMesh.frustumCulled = false; scene.add(partMesh);
}
const _pc = new T.Color();
function burst(x, y, z, col, n, spd, life) {
  if (HEADLESS) return; _pc.setHex(col); const gy0 = gy(x, z);
  for (let i = 0; i < n; i++) {
    if (pdata.length >= PMAX) pdata.shift();
    const a = Math.random() * 6.28, e = rand(-.2, 1), s = spd * rand(.3, 1);
    pdata.push({ x, y: y + gy0, z, vx: Math.cos(a) * s * Math.cos(e), vy: Math.sin(e) * s + 2, vz: Math.sin(a) * s * Math.cos(e), r: _pc.r, g: _pc.g, b: _pc.b, t: 0, life: life * rand(.5, 1) });
  }
}
function sparks(x, y, z, col, n) { burst(x, y, z, col, n, 5, .35); }
function updateParticles(dt) {
  if (!partMesh) return;
  const pos = partMesh.geometry.attributes.position.array, col = partMesh.geometry.attributes.color.array;
  let j = 0;
  for (let i = pdata.length - 1; i >= 0; i--) { const p = pdata[i]; p.t += dt; if (p.t > p.life) { pdata.splice(i, 1); continue; } p.vy -= 9 * dt; p.x += p.vx * dt; p.y = Math.max(.1, p.y + p.vy * dt); p.z += p.vz * dt; p.vx *= .96; p.vz *= .96; }
  for (const p of pdata) { const k = 1 - p.t / p.life; pos[j * 3] = p.x; pos[j * 3 + 1] = p.y; pos[j * 3 + 2] = p.z; col[j * 3] = p.r * k; col[j * 3 + 1] = p.g * k; col[j * 3 + 2] = p.b * k; j++; }
  partMesh.geometry.setDrawRange(0, j); partMesh.geometry.attributes.position.needsUpdate = true; partMesh.geometry.attributes.color.needsUpdate = true;
}
function updateFx(dt) {
  for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.t += dt; const k = f.t / f.life; if (k >= 1) { scene.remove(f.obj); fx.splice(i, 1); continue; } f.upd && f.upd(f.obj, k, dt); }
  for (let i = timers.length - 1; i >= 0; i--) if (gameT >= timers[i].t) { const t = timers[i]; timers.splice(i, 1); t.fn(); }
}
function floatText(x, z, text, color, size = 1) { if (HEADLESS) return; floaters.push({ x, z, y: 3, text: String(text), color, t: 0, size }); if (floaters.length > 60) floaters.shift(); }

// ---------- abilities ----------
const enemiesIn = (team, x, z, r, inclBld) => units.filter(u => u.alive && u.team !== team && u.kind !== 'fount' && (inclBld || !u.isBld) && (u.x - x) ** 2 + (u.z - z) ** 2 < (r + u.r) ** 2);
function segDist(u, x0, z0, dx, dz, len) { let t = (u.x - x0) * dx + (u.z - z0) * dz; t = clamp(t, 0, len); const px = x0 + dx * t, pz = z0 + dz * t; return Math.hypot(u.x - px, u.z - pz); }
function stun(u, t) { if (u.isBld || spellImmune(u)) return; u.stunUntil = Math.max(u.stunUntil, gameT + t); u.path = null; }
function root(u, t) { if (u.isBld || spellImmune(u)) return; u.rootUntil = Math.max(u.rootUntil, gameT + t); }
function slow(u, f, t) { if (u.isBld || spellImmune(u) || gameT < (u.unslowUntil || 0)) return; u.slowF = f; u.slowUntil = gameT + t; }
function blinkTo(h, tx, tz) {
  let [ci, cj] = freeCellNear(toCell(tx), toCell(tz)); const x = cellC(ci), z = cellC(cj);
  burst(h.x, 1.5, h.z, TEAM_COL[h.team], 18, 6, .5); h.x = x; h.z = z; h.path = null; h.dest = null; burst(h.x, 1.5, h.z, 0xffffff, 18, 6, .5);
}
const ABIL = {
  temirqal: [
    (h, L, dx, dz, dd) => { const len = Math.min(12, Math.max(4, dd)); h.dash = { dx, dz, left: len, speed: 42, hit: new Set(), dmg: 70 + 45 * L }; Snd.play('whoosh', h); },
    (h, L) => { for (const u of enemiesIn(h.team, h.x, h.z, 7.5)) { dealDamage(h, u, 55 + 35 * L, 'magic'); slow(u, .6, 2.5); } h.armorBuff = 8; h.armorBuffUntil = gameT + 4; ringFx(h.x, h.z, 8, 0xffc857, .55); ringFx(h.x, h.z, 6, 0xffffff, .4); shake = Math.max(shake, h.isPlayer ? .35 : 0); Snd.play('boom', h); },
    (h, L, dx, dz) => {
      const x0 = h.x, z0 = h.z; crackFx(x0, z0, dx, dz, 16);
      after(.35, () => { for (const u of units) if (u.alive && u.team !== h.team && !u.isBld && u.kind !== 'fount' && segDist(u, x0, z0, dx, dz, 16) < 2.6 + u.r * .5) dealDamage(h, u, 95 + 50 * L, 'magic'); for (let i = 0; i < 8; i++) burst(x0 + dx * i * 2, .5, z0 + dz * i * 2, 0xb08850, 6, 6, .6); Snd.play('boom', h); });
    },
    (h, L) => { h.spinUntil = gameT + 3.5; h.spinL = L; h.spinTick = 0; spinFx(h); Snd.play('whoosh', h); },
  ],
  yelqanot: [
    (h, L, dx, dz) => { const base = Math.atan2(dz, dx), had = new Set(); for (let i = -2; i <= 2; i++) { const a = base + i * .17; linear(h, Math.cos(a), Math.sin(a), { speed: 48, max: 18, w: .8, col: 0xfff1b0, size: .2, stretch: 5, onHit: (u) => { dealDamage(h, u, (65 + 38 * L) * (had.has(u) ? .3 : 1), 'phys'); had.add(u); } }); } Snd.play('shoot', h); },   // the first arrow in a body bites, the rest graze
    (h, L, dx, dz, dd) => { const len = Math.min(10, Math.max(5, dd)); blinkTo(h, h.x + dx * len, h.z + dz * len); h.speedBuff = .4; h.speedBuffUntil = gameT + 2; ringFx(h.x, h.z, 3, 0xbfffe0, .4); Snd.play('whoosh', h); },
    (h, L, dx, dz) => { linear(h, dx, dz, { speed: 40, max: 20, w: 1, col: 0x9dff9d, size: .3, stretch: 4, onHit: (u) => { dealDamage(h, u, 60 + 32 * L, 'magic'); root(u, 1.5); ringFx(u.x, u.z, 2.5, 0x9dff9d, 1.5); } }); Snd.play('shoot', h); },
    (h, L, dx, dz) => { linear(h, dx, dz, { speed: 58, max: 62, w: 2, pierce: true, col: 0xc8f7ff, size: .6, stretch: 6, onHit: (u) => { dealDamage(h, u, 240 + 120 * L, 'magic'); sparks(u.x, 2, u.z, 0xc8f7ff, 12); } }); Snd.play('magic', h); shake = Math.max(shake, h.isPlayer ? .25 : 0); },
  ],
  alanga: [
    (h, L, dx, dz) => { const boom = (p) => { if (p.boomed) return; p.boomed = true; for (const u of enemiesIn(h.team, p.x, p.z, 4)) dealDamage(h, u, 105 + 52 * L, 'magic'); burst(p.x, 1.5, p.z, 0xff7a3c, 30, 10, .7); ringFx(p.x, p.z, 4.5, 0xff9a4c, .4); Snd.play('boom', p); }; linear(h, dx, dz, { speed: 34, max: 20, w: 1, col: 0xff7a3c, size: .6, stretch: 1.3, onHit: (u, p) => boom(p), onEnd: boom }); Snd.play('magic', h); },
    (h, L) => { for (const u of enemiesIn(h.team, h.x, h.z, 7)) { dealDamage(h, u, 70 + 35 * L, 'magic'); root(u, 1.4); } ringFx(h.x, h.z, 7.5, 0x9fe8ff, .7); discFx(h.x, h.z, 7, 0x9fe8ff, .8, .3); burst(h.x, 1, h.z, 0xcff4ff, 40, 12, .8); Snd.play('ice', h); },
    (h, L, dx, dz, dd) => { const len = Math.min(11, Math.max(5, dd)); blinkTo(h, h.x + dx * len, h.z + dz * len); for (const u of enemiesIn(h.team, h.x, h.z, 3.5)) dealDamage(h, u, 50 + 30 * L, 'magic'); ringFx(h.x, h.z, 3.8, 0xffe066, .35); Snd.play('magic', h); },
    (h, L, dx, dz, dd, tx, tz) => { meteor(h, tx, tz, L); },
  ],
};
// an order to cast: checked now, then the caster turns to the aim and winds up (PHYS), and castNow spends and casts
function castAbility(h, i, tx, tz) {
  if (!h.alive || h.stunned() || over || silenced(h)) return false;
  const a = abOf(h)[i], L = abLevel(h, i);
  if (L <= 0 || h.cds[i] > 0 || h.mana < a.mana) return false;
  if (h.cast && h.cast.i === i) return false;
  if (a.need === 'foe' && !pickFoe(h, tx, tz, 5)) { if (h.isPlayer) announce(t('no_target'), '#ddd'); return false; }
  if (PHYS.queue(h, { k: 'cast', i, x: tx, z: tz })) return true;
  if (h.isPlayer) PHYS.drop(h, true);
  if (!PHYS.on('cast')) return castNow(h, i, tx, tz);
  h.cast = null; PHYS.cancel(h); PHYS.cast(h, i, tx, tz, a);
  return true;
}
function castNow(h, i, tx, tz, started) {
  if (!h.alive || h.stunned() || over || silenced(h)) return false;
  const a = abOf(h)[i], L = abLevel(h, i);
  if (L <= 0 || h.cds[i] > 0 || h.mana < a.mana) return false;
  let dx = tx - h.x, dz = tz - h.z, dd = Math.hypot(dx, dz);
  if (dd < .01) { dx = Math.sin(h.face); dz = Math.cos(h.face); dd = 0; } else { dx /= dd; dz /= dd; }
  if (a.aim === 'point' && dd > a.range) { tx = h.x + dx * a.range; tz = h.z + dz * a.range; dd = a.range; }
  // a spell that needs an enemy under the aim is not spent on empty ground
  if (a.need === 'foe' && !pickFoe(h, tx, tz, 5)) { if (h.isPlayer) announce(t('no_target'), '#ddd'); return false; }
  h.mana -= a.mana; h.cds[i] = a.cd * (1 - Math.min(.3, h.level * .012)) * cooldownFactor(h); h.face = Math.atan2(dx, dz);
  if (!started) { h.atkAnim = .3; h.castIdx = i; h.castAt = gameT; }
  (h.kit ? h.kit.fn : ABIL[h.hid])[i](h, L, dx, dz, dd, tx, tz);
  if (h.isPlayer) stats.casts++;
  return true;
}
function crackFx(x0, z0, dx, dz, len) {
  if (HEADLESS) return; const g = new T.Group();
  for (let i = 1; i < len; i += 1.1) { const m = new T.Mesh(GC('crk', () => G.box(.5, .35, 1.3)), new T.MeshBasicMaterial({ color: 0xff9a3a, transparent: true })); { const px = x0 + dx * i + rand(-.4, .4), pz = z0 + dz * i + rand(-.4, .4); m.position.set(px, gy(px, pz) + .1, pz); } m.rotation.y = Math.atan2(dx, dz) + rand(-.6, .6); g.add(m); }
  addFx(g, 1.2, (o, k) => { o.children.forEach((c, j) => { const on = k * 4 > j / o.children.length; c.visible = on; c.scale.y = on ? 1 + Math.sin(k * 20 + j) * .3 : 0; c.material.opacity = 1 - k; }); });
}
function spinFx(h) {
  if (HEADLESS) return; const m = new T.Mesh(new T.TorusGeometry(5.5, .25, 4, 30, 5), new T.MeshBasicMaterial({ color: 0xffd36a, transparent: true, opacity: .8, blending: T.AdditiveBlending, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; addFx(m, 3.5, (o, k, dt) => { o.position.set(h.x, gy(h.x, h.z) + 1.2, h.z); o.rotation.z += dt * 14; o.material.opacity = h.alive ? .7 * (1 - k * .5) : 0; });
}
function meteor(h, tx, tz, L) {
  discFx(tx, tz, 8, 0xff5a2a, 1.25, .3); ringFx(tx, tz, 8, 0xff5a2a, 1.25);
  let rock = null;
  if (!HEADLESS) { rock = new T.Group(); rock.add(new T.Mesh(new T.DodecahedronGeometry(1.8, 0), E(0xff6a2a, 1.6))); rock.add(glow(0xffaa55, 12, 1)); addFx(rock, 1.2, (o, k) => { o.position.set(tx - 18 * (1 - k), 40 * (1 - k) + 1 + gy(tx, tz), tz - 10 * (1 - k)); o.rotation.x += .2; }); }
  Snd.play('whoosh', { x: tx, z: tz });
  after(1.2, () => {
    for (const u of enemiesIn(h.team, tx, tz, 8)) { dealDamage(h, u, 280 + 140 * L, 'magic'); stun(u, 1.2); }
    burst(tx, 1, tz, 0xff7a3c, 90, 18, 1.2); burst(tx, 1, tz, 0xffe0a0, 40, 10, .8); ringFx(tx, tz, 10, 0xffc070, .6);
    Snd.play('boom', { x: tx, z: tz }); if (camTarget && Math.hypot(tx - camTarget.x, tz - camTarget.z) < 40) shake = Math.max(shake, 1);
  });
}
