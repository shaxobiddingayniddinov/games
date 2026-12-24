'use strict';
// ===== G: Bo'ronbek and Soya abilities, item effects, bosses, streaks, stealth, poison, music intensity =====

// ---------- tuning ----------
const RAGE_ATTACK_SPEED = 1.5;      // attack speed multiplier while Qon g'azabi is active
const RAGE_LIFESTEAL = .25;
const CRIT_MULT = 1.9;
const AMBUSH_MULT = 1.8;            // first hit out of Soya pardasi
const MAX_CDR = .4;
const POISON_TICK = .5;
const LEAP_TIME = .5;
const QUAKE_SLAMS = 3, QUAKE_GAP = .55, QUAKE_RADIUS = 9;
const RAIN_TICKS = 8, RAIN_GAP = .25, RAIN_RADIUS = 6;
const BOSS_SLAM_EVERY = 7, BOSS_SLAM_WINDUP = 1.1, BOSS_SLAM_RADIUS = 7;
const BOSS_BUFF_TIME = 90;
const MULTI_KILL_WINDOW = 18; // kills this close together count as one multi-kill (as on the classic map)
const MULTI_MAX = 5, STREAK_MAX = 7;

// ---------- shared helpers ----------
function healUnit(u, amount) { if (u.alive && amount > 0) u.hp = Math.min(u.maxHp, u.hp + amount); }
function itemStat(u, key) { return u.items ? u.stat(key) : 0; }
function isRaging(u) { return gameT < u.rageUntil; }
function cooldownFactor(h) { return 1 - Math.min(MAX_CDR, itemStat(h, 'cdr')); }
function lifestealOf(u) { return u.kind === 'hero' ? itemStat(u, 'ls') + (isRaging(u) ? RAGE_LIFESTEAL : 0) + lsBuffOf(u) : 0; }
// hidden from that side: in stealth, or out in the fog of war where none of its units can see
function isHiddenFrom(u, team) { return u.team !== team && ((u.team < 2 && stealthed(u, team)) || !fowSees(team, u)); }

// attack roll used by doAttack: crit, ambush, lifesteal; attacking breaks stealth
function rollAttack(u, baseDmg) {
  const roll = { dmg: baseDmg, crit: false, ls: lifestealOf(u) };
  if (u.kind !== 'hero') return roll;
  if (u.ambush) { roll.dmg *= AMBUSH_MULT; roll.crit = true; u.ambush = false; }
  if (u.ambushAdd) { roll.dmg += u.ambushAdd; roll.crit = true; u.ambushAdd = 0; }
  else if (Math.random() < itemStat(u, 'crit')) { roll.dmg *= CRIT_MULT; roll.crit = true; }
  if (u.hidden()) u.stealthUntil = 0;
  return roll;
}
// called when an attack lands (melee at once, ranged when the projectile arrives)
function landAttack(src, tgt, dealt, roll) {
  if (!roll) return;
  if (roll.ls && dealt > 0) healUnit(src, dealt * roll.ls);
  itemOnHit(src, tgt, dealt);
  if (!roll.crit) return;
  sparks(tgt.x, 1.8, tgt.z, 0xffcf4a, 10);
  if (src.isPlayer || tgt.isPlayer) floatText(tgt.x, tgt.z, tr('crit'), '#ffcf4a', 1.25);
}

// ---------- poison ----------
function applyPoison(u, src, dps, duration) {
  if (u.isBld || spellImmune(u)) return;
  u.poison = { src, dps, until: gameT + duration, tick: POISON_TICK };
}
function tickPoison(u, dt) {
  const p = u.poison; if (!p) return;
  if (gameT > p.until) { u.poison = null; return; }
  p.tick -= dt; if (p.tick > 0) return;
  p.tick = POISON_TICK;
  const dealt = dealDamage(p.src, u, p.dps * POISON_TICK, 'magic', true);
  burst(u.x, 1.6, u.z, 0x8dff5a, 4, 2, .5);
  if (dealt && (p.src.isPlayer || u.isPlayer)) floatText(u.x, u.z, Math.round(dealt), '#8dff5a', .75);
}

// ---------- Bo'ronbek ----------
function leapTo(h, tx, tz, L) {
  const [ci, cj] = freeCellNear(toCell(tx), toCell(tz));
  h.leap = { x0: h.x, z0: h.z, x1: cellC(ci), z1: cellC(cj), t: 0, L };
  h.path = null; h.dest = null;
}
// returns true while the hero is in the air (heroUpdate skips everything else)
function tickLeap(h, dt) {
  const lp = h.leap; if (!lp) return false;
  lp.t = Math.min(1, lp.t + dt / (lp.time || LEAP_TIME));
  h.x = lerp(lp.x0, lp.x1, lp.t); h.z = lerp(lp.z0, lp.z1, lp.t); h.y = Math.sin(lp.t * Math.PI) * 4.5;
  h.face = Math.atan2(lp.x1 - lp.x0, lp.z1 - lp.z0); h.moving = true;
  if (lp.t < 1) return true;
  h.leap = null; h.y = 0;
  if (lp.land) { lp.land(h); return false; }
  for (const u of enemiesIn(h.team, h.x, h.z, 4.5)) { dealDamage(h, u, 90 + 45 * lp.L, 'magic'); slow(u, .5, 2.5); }
  ringFx(h.x, h.z, 5, 0xffb070, .5); discFx(h.x, h.z, 4.5, 0xb08850, .5, .3); burst(h.x, .6, h.z, 0xb08850, 36, 10, .7);
  if (h.isPlayer) shake = Math.max(shake, .45);
  Snd.play('boom', h);
  return false;
}
function quakeSlam(h, L) {
  if (!h.alive) return;
  h.castAt = gameT; h.castIdx = 3;
  for (const u of enemiesIn(h.team, h.x, h.z, QUAKE_RADIUS)) { dealDamage(h, u, 80 + 40 * L, 'magic'); stun(u, .9); }
  ringFx(h.x, h.z, QUAKE_RADIUS + .5, 0xffb070, .55); discFx(h.x, h.z, QUAKE_RADIUS, 0xff8a3a, .5, .22);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; burst(h.x + Math.cos(a) * 5, .4, h.z + Math.sin(a) * 5, 0xb08850, 5, 6, .6); }
  if (camTarget && Math.hypot(h.x - camTarget.x, h.z - camTarget.z) < 40) shake = Math.max(shake, .6);
  Snd.play('boom', h);
}
ABIL.boron = [
  (h, L, dx, dz) => {
    linear(h, dx, dz, { speed: 36, max: 16, w: 1.3, pierce: true, col: 0xe0e4f0, size: .55, stretch: 1.2, onHit: u => { dealDamage(h, u, 75 + 42 * L, 'phys'); slow(u, .6, 2); sparks(u.x, 1.6, u.z, 0xffffff, 8); } });
    Snd.play('whoosh', h);
  },
  (h) => {
    h.rageUntil = gameT + 5;
    ringFx(h.x, h.z, 4, 0xff4a3a, .6); burst(h.x, 1.8, h.z, 0xff4a3a, 30, 7, .7); Snd.play('roar', h);
  },
  (h, L, dx, dz, dd, tx, tz) => { leapTo(h, tx, tz, L); Snd.play('whoosh', h); },
  (h, L) => { for (let i = 0; i < QUAKE_SLAMS; i++) after(i * QUAKE_GAP, () => quakeSlam(h, L)); },
];

// ---------- Soya ----------
function arrowRainFx(x, z) {
  if (HEADLESS) return;
  const mat = new T.MeshBasicMaterial({ color: 0xc9a8ff, transparent: true, opacity: .95, blending: T.AdditiveBlending, depthWrite: false });
  const geo = GC('rainArrow', () => new T.BoxGeometry(.08, 1.6, .08));
  for (let i = 0; i < 6; i++) {
    const a = rand(0, 6.28), r = Math.sqrt(Math.random()) * RAIN_RADIUS, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
    const gp = gy(px, pz); addFx(new T.Mesh(geo, mat), .3, (o, k) => o.position.set(px, gp + 14 * (1 - k) + .8, pz));
    after(.28, () => burst(px, .3, pz, 0xc9a8ff, 3, 3, .3));
  }
}
ABIL.soya = [
  (h, L, dx, dz) => {
    linear(h, dx, dz, { speed: 50, max: 18, w: .9, col: 0x9dff6a, size: .28, stretch: 4, onHit: u => { dealDamage(h, u, 55 + 32 * L, 'phys'); applyPoison(u, h, 18 + 10 * L, 3); } });
    Snd.play('shoot', h);
  },
  (h) => {
    h.stealthUntil = gameT + 3; h.speedBuff = .35; h.speedBuffUntil = gameT + 3; h.ambush = true;
    for (const u of units) if (u.target === h && u.team !== h.team) u.target = null;
    burst(h.x, 1.6, h.z, 0x9b7bff, 34, 6, .8); ringFx(h.x, h.z, 3, 0x9b7bff, .5); Snd.play('whoosh', h);
  },
  (h, L, dx, dz) => {
    blinkTo(h, h.x - dx * 7, h.z - dz * 7); h.face = Math.atan2(dx, dz);
    const base = Math.atan2(dz, dx);
    for (let i = -1; i <= 1; i++) { const a = base + i * .15; linear(h, Math.cos(a), Math.sin(a), { speed: 48, max: 15, w: .8, col: 0xc9a8ff, size: .22, stretch: 4, onHit: u => dealDamage(h, u, 45 + 28 * L, 'phys') }); }
    Snd.play('shoot', h);
  },
  (h, L, dx, dz, dd, tx, tz) => {
    discFx(tx, tz, RAIN_RADIUS, 0x9b7bff, RAIN_TICKS * RAIN_GAP + .2, .22); ringFx(tx, tz, RAIN_RADIUS, 0xc9a8ff, .5);
    for (let i = 0; i < RAIN_TICKS; i++) after(i * RAIN_GAP, () => {
      arrowRainFx(tx, tz);
      for (const u of enemiesIn(h.team, tx, tz, RAIN_RADIUS)) { dealDamage(h, u, 32 + 18 * L, 'magic'); slow(u, .7, .6); }
      if (i % 2 === 0) Snd.play('shoot', { x: tx, z: tz });
    });
  },
];

// ---------- bosses ----------
function bossModel(key) {
  const B = BOSS[key], gold = key === 'gold';
  let root;
  if (ASSETS.chars['boss_' + key]) { root = charModel('boss_' + key, B.h, 2, { shadow: true }); playAnim(root.userData, 'Idle'); }
  else if (ASSETS.ok) {
    root = charModel(gold ? 'skwarrior' : 'skmage', B.h, 2, { tint: B.tint, eyes: B.eyes, shadow: true, weapons: gold ? [['handslotr', 'Skeleton_Blade'], ['handslotl', 'Skeleton_Shield_Small_A']] : [['handslotr', 'Skeleton_Staff']] });
    playAnim(root.userData, 'Idle');
  } else { root = golemModel(true); root.scale.setScalar(1.8); }
  const aura = glow(B.eyes, 9, .35); aura.position.y = 1; root.add(aura);
  return root;
}
// spawnCamp() hands boss camps to this: the first call only schedules the first appearance
function spawnBoss(c) {
  const B = BOSS[c.boss];
  if (!c.scheduled) { c.scheduled = true; c.units = []; c.respawn = B.first; return; }
  const grow = 1 + gameT / 900;
  const u = spawnUnit({ kind: 'neutral', team: 2, boss: c.boss, x: c.x, z: c.z, r: 2.4, hp: B.hp * grow, maxHp: B.hp * grow, armor: B.armor, dmg: B.dmg * (1 + gameT / 1500), range: B.range, atkCd: B.atkCd, speed: 7, bounty: 0, xpv: 0, home: { x: c.x, z: c.z }, camp: c, name: B.name, slamT: BOSS_SLAM_EVERY }, bossModel(c.boss));
  c.units = [u]; c.respawn = 0;
  if (!started) return;
  announce(tr('boss_awake', { name: B.name }), '#e8c35a'); feed(tr('boss_feed', { name: B.name }), '#e8c35a'); Snd.play('roar', u);
}
function tickBoss(u, dt) {
  if (!u.aggro) { u.slamT = BOSS_SLAM_EVERY; return; }
  u.slamT -= dt; if (u.slamT > 0) return;
  u.slamT = BOSS_SLAM_EVERY;
  const gold = u.boss === 'gold';
  ringFx(u.x, u.z, BOSS_SLAM_RADIUS, 0xff3a2a, BOSS_SLAM_WINDUP); discFx(u.x, u.z, BOSS_SLAM_RADIUS, 0xff3a2a, BOSS_SLAM_WINDUP, .25);
  u.castAt = gameT; u.castIdx = 0;
  after(BOSS_SLAM_WINDUP, () => {
    if (!u.alive) return;
    for (const t of enemiesIn(2, u.x, u.z, BOSS_SLAM_RADIUS)) { dealDamage(u, t, u.dmg * 1.6, 'magic'); if (gold) stun(t, .6); else slow(t, .45, 2.5); }
    burst(u.x, 1, u.z, gold ? 0xffd54a : 0xff5a5a, 60, 14, .9); ringFx(u.x, u.z, BOSS_SLAM_RADIUS + 1, 0xffc070, .5);
    if (Math.hypot(u.x - camTarget.x, u.z - camTarget.z) < 35) shake = Math.max(shake, .7);
    Snd.play('boom', u);
  });
}
function rewardBoss(u, killer) {
  const B = BOSS[u.boss]; u.camp.respawn = gameT + (B.aegis ? rand(RULE.bossRespawn[0], RULE.bossRespawn[1]) : B.respawn);
  if (!killer) return;
  const tm = killer.team;
  for (const h of units) if (h.kind === 'hero' && h.team === tm) { giveGold(h, B.bounty, u.x, u.z); giveXp(h, B.xpv); }
  if (u.boss === 'buff') teamBuff[tm] = gameT + BOSS_BUFF_TIME;
  // the aegis: the hero who struck the last blow (or the nearest one of that side) comes back once where he falls, for 5 minutes
  if (B.aegis) {
    const keeper = killer.kind === 'hero' ? killer : units.filter(h => h.kind === 'hero' && h.alive && h.team === tm).sort((a, b) => d2(a, u) - d2(b, u))[0];
    if (keeper) { keeper.aegisUntil = gameT + RULE.aegisT; if (keeper === player) announce(tr('aegis_got', { t: Math.round(RULE.aegisT / 60) }), '#ffd36a'); feed(tr('aegis_feed', { name: keeper.name }), TEAM_CSS[tm]); }
  }
  const bonus = u.boss === 'buff' ? tr('boss_bonus_buff', { t: BOSS_BUFF_TIME }) : tr('boss_bonus_gold', { g: B.bounty });
  announce(tr('boss_slain', { clan: tr('clan', { team: TEAM_NAME[tm] }), boss: B.name, bonus }), TEAM_CSS[tm]);
  feed(`${killer.name} → ${B.name}`, TEAM_CSS[tm]);
  Snd.play('streak'); burst(u.x, 3, u.z, 0xffe08a, 80, 14, 1.4);
}
// bots take a boss when they are healthy, grown and not alone
function bossTargetFor(h, pals, hpP) {
  if (h.level < 7 || hpP < .75 || pals.length < 1) return null;
  return units.find(u => u.boss && u.alive && d2(u, h) < 26 * 26) || null;
}

// ---------- kill streaks ----------
function onHeroKill(victim, killer) {
  if (victim.streak >= 3 && killer) {
    // the main mode pays for ending a run of kills in kill(); a small mode sets the price in its own coin
    if (Modes.on && Modes.rules && Modes.rules.shutdown) giveGold(killer, Modes.rules.shutdown(victim.streak), victim.x, victim.z);
    announce(tr('shutdown', { killer: killer.name, victim: victim.name }), TEAM_CSS[killer.team]);
  }
  victim.streak = 0; victim.multi = 0; victim.leap = null; victim.y = 0;
  if (victim.mesh) victim.mesh.position.y = gy(victim.x, victim.z);
  if (!killer) return;
  if (killer.isPlayer) Hub.track('kill');
  killer.streak++;
  killer.multi = gameT - killer.multiT < MULTI_KILL_WINDOW ? killer.multi + 1 : 1; killer.multiT = gameT;
  const multi = Math.min(MULTI_MAX, killer.multi), streak = Math.min(STREAK_MAX, killer.streak);
  const msg = multi >= 2 ? tr('multi' + multi) : streak >= 3 ? tr('streak' + streak) : '';
  if (!msg) return;
  announce(`${killer.name}: ${msg}`, TEAM_CSS[killer.team]); Snd.play('streak');
  feed(`${killer.name} — ${msg}`, TEAM_CSS[killer.team]);
}

// ---------- per-frame: stealth looks, status particles, music intensity ----------
function setGhost(m, on) {
  const ud = m.userData; if (!!ud.ghost === on) return; ud.ghost = on;
  m.traverse(o => {
    if (o.userData.outline) { o.visible = !on; return; } // a see-through hero keeps no ink line
    if (!o.isMesh || o === ud.ring || !o.material || o.material.blending === T.AdditiveBlending) return;
    const mt = o.material, base = mt.userData.ghostBase || (mt.userData.ghostBase = { transparent: mt.transparent, opacity: mt.opacity });
    mt.transparent = on || base.transparent; mt.opacity = on ? base.opacity * .38 : base.opacity; mt.needsUpdate = true;
  });
}
let auraT = 0;
function gameplayTick(dt) {
  if (!player) return;
  auraT -= dt; const puff = auraT <= 0; if (puff) auraT = .15;
  for (const u of units) {
    if (!u.mesh || u.kind !== 'hero') continue;
    const hide = u.alive && isHiddenFrom(u, player.team), ghost = u.alive && u.hidden() && !hide;
    if (u.alive) u.mesh.visible = !hide;
    setGhost(u.mesh, ghost);
    if (!puff || !u.alive || hide) continue;
    if (ghost) burst(u.x, 1.4, u.z, 0x9b7bff, 2, 1.5, .6);
    if (isRaging(u)) burst(u.x, 1.6, u.z, 0xff4a3a, 2, 2.5, .4);
    if (gameT < teamBuff[u.team]) burst(u.x, .3, u.z, 0xffd36a, 1, 1.5, .5);
  }
  // soldiers, camps and summons out in the fog are not drawn either
  for (const u of units) if (u.mesh && u.alive && u.kind !== 'hero' && !u.isBld && u.kind !== 'fount') u.mesh.visible = !isHiddenFrom(u, player.team);
  musicIntensityTick(dt);
}
function musicIntensityTick(dt) {
  let heat = 0;
  for (const u of units) {
    if (!u.alive || Math.abs(u.x - camTarget.x) > 30 || Math.abs(u.z - camTarget.z) > 30) continue;
    if (u.kind === 'hero' && u.lastHeroHitT && gameT - u.lastHeroHitT < 3) heat += .3;
    if (u.boss && u.aggro) heat += .5;
  }
  if (player.alive && player.hp < player.maxHp * .35 && player.lastHeroHitT && gameT - player.lastHeroHitT < 3) heat += .3;
  const goal = over ? 0 : clamp(heat, 0, 1), rate = goal > Snd.intensity ? 1.6 : .25;
  Snd.intensity += (goal - Snd.intensity) * Math.min(1, dt * rate);
}
