'use strict';
// ===== D: simulation & AI =====
const stats = { casts: 0, lastHits: 0 };
function setGoal(u, x, z, force) {
  if (!force && u.goal && Math.abs(u.goal.x - x) < 1.6 && Math.abs(u.goal.z - z) < 1.6 && u.path && u.path.length) return;
  u.goal = { x, z };
  u.path = u.kind === 'hero' ? findPath(u.x, u.z, x, z) : [{ x, z }];
}
function stopMove(u) { u.goal = null; u.path = null; }
function stepMove(u, dt) {
  if (!u.path || !u.path.length) return false;
  if (gameT < u.rootUntil || u.stunned()) return false;
  // a swing not landed yet holds the unit while it still wants that target; anything else breaks the swing off
  if (u.swing && !u.swing.hit) { if (u.target === u.swing.t || u.aggro === u.swing.t) return false; PHYS.cancel(u); }
  else if (u.swing) u.swing = null;   // walking off cuts the recovery short
  const wp = u.path[0]; const dx = wp.x - u.x, dz = wp.z - u.z, dd = Math.hypot(dx, dz);
  // turn toward the way first: it walks only once it faces within the propulsion window
  if (dd > .05 && !PHYS.turn(u, Math.atan2(dx, dz), PHYS.propWin)) return true;
  const step = u.curSpeed() * dt;
  if (dd <= Math.max(step, .4)) { u.x = wp.x; u.z = wp.z; u.path.shift(); if (!u.path.length) { u.goal = null; u.path = null; } }
  else { u.x += dx / dd * step; u.z += dz / dd * step; }
  u.moving = true;
  return true;
}
function angLerp(a, b, t) { let d = b - a; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; return a + d * t; }
function inRange(u, t, extra = 0) { const r = u.range + u.r + t.r * .85 + .3 + extra; return d2(u, t) <= r * r; }
function validTarget(u, t) { return t && t.alive && (t.team !== u.team || canDeny(u, t)) && t.kind !== 'fount' && !(t.isBld && t.invuln()) && !stealthed(t, u.team) && fowSees(u.team, t); }
// a hero may finish off an allied lane creep that is under half health, so the enemy does not get its gold
function canDeny(u, t) { return u.kind === 'hero' && t.kind === 'creep' && t.team === u.team && t.hp < t.maxHp * RULE.denyBelow; }
// the attack winds up (PHYS), and the blow itself lands in attackLands at its damage point
function doAttack(u, t) {
  if (u.stunned()) return;
  if (PHYS.on('swing')) { PHYS.attack(u, t); return; }
  u.face = Math.atan2(t.x - u.x, t.z - u.z);
  if (u.atkT > 0) return;
  u.atkT = u.atkCd / asMult(u); u.atkAnim = .28;
  attackLands(u, t);
}
function attackLands(u, t) {
  const roll = rollAttack(u, u.kind === 'hero' ? u.curDmg() : u.dmg * dmgMult(u)), dmg = roll.dmg;
  if (attackMisses(u, t)) roll.miss = true;
  if (u.range > 4) {
    const col = u.proj ? u.proj : u.kind === 'hero' ? u.formProj || HEROES[u.hid].proj : u.team === 2 ? 0xff7a5a : u.kind === 'tower' ? TEAM_COL[u.team] : u.kind === 'fount' ? 0xffffff : TEAM_COL[u.team];
    if (uphill(u, t) && Math.random() < UPHILL_MISS) roll.miss = true; // shooting up a cliff: the target is half hidden
    homing(u, t, dmg, col, u.kind === 'tower' || u.kind === 'fount' ? 40 : 32, u.kind === 'hero' && u.hid === 'alanga' ? 'magic' : 'phys', u.kind === 'tower' ? .55 : u.siege ? .5 : .3).roll = roll;
    if (u.kind === 'hero' || u.kind === 'tower') Snd.play('shoot', u);
  } else {
    const wasAlive = t.alive;
    if (roll.miss) floatText(t.x, t.z, tr('miss'), '#cfd3da', .9); else { landAttack(u, t, dealDamage(u, t, dmg, 'phys'), roll); sparks(t.x, 1.6, t.z, 0xfff0c0, 4); }
    if (u.kind === 'hero') Snd.play('hit', u);
    if (wasAlive && !t.alive && u.isPlayer && t.kind === 'creep') stats.lastHits++;
  }
}
// how much of a unit's radius bumps into trees and rocks: the feet, not the shoulders, so heroes slip between trunks
const OB_BODY = .6;
function resolveCollisions(u) {
  if (u.isBld || u.kind === 'fount') return;
  nearObstacles(u.x, u.z, o => { const dx = u.x - o.x, dz = u.z - o.z, rr = o.r + u.r * OB_BODY, dd = dx * dx + dz * dz; if (dd < rr * rr && dd > 1e-6) { const d = Math.sqrt(dd), k = (rr - d) / d; u.x += dx * k; u.z += dz * k; } });
  u.x = clamp(u.x, -EDGE, EDGE); u.z = clamp(u.z, -EDGE, EDGE);
}
function separate(dt) {
  const mv = units.filter(u => u.alive && !u.isBld && u.kind !== 'fount');
  for (let i = 0; i < mv.length; i++) for (let j = i + 1; j < mv.length; j++) {
    const a = mv[i], b = mv[j]; const dx = b.x - a.x, dz = b.z - a.z, rr = (a.r + b.r) * .75, dd = dx * dx + dz * dz;
    if (dd < rr * rr && dd > 1e-6) { const d = Math.sqrt(dd), push = (rr - d) * .5 * Math.min(1, dt * 12); const nx = dx / d, nz = dz / d; const wa = a.kind === 'hero' ? .3 : 1, wb = b.kind === 'hero' ? .3 : 1; a.x -= nx * push * wa; a.z -= nz * push * wa; b.x += nx * push * wb; b.z += nz * push * wb; }
  }
}
function nearestEnemy(u, r, filter) {
  let best = null, bd = r * r;
  for (const t of units) { if (!t.alive || t.team === u.team || t.kind === 'fount' || (t.team === 2 && u.kind !== 'hero')) continue; if (filter && !filter(t)) continue; if ((t.isBld && t.invuln()) || stealthed(t, u.team) || !fowSees(u.team, t)) continue; const dd = d2(u, t) - t.r * t.r; if (dd < bd) { bd = dd; best = t; } }
  return best;
}

// ---------- main update ----------
let passiveT = 0;
function update(dt) {
  if (Modes.on) { Modes.update(dt); return; }
  if (over) { updateProjs(dt); updateFx(dt); return; }
  gameT += dt; PHYS.dt = dt;
  if (gameT >= nextWave) { spawnWave(); nextWave += RULE.waveEvery; }
  passiveT += dt; if (passiveT >= RULE.passiveEvery) { passiveT -= RULE.passiveEvery; for (const h of units) if (h.kind === 'hero') { h.gold += RULE.passiveGold; h.totalGold += RULE.passiveGold; } }
  runesTick();
  if ((gameT * 2 | 0) !== ((gameT - dt) * 2 | 0)) for (const tm of [0, 1]) if (autopilot || !units.some(h => h.kind === 'hero' && h.team === tm && (h.isPlayer || h.remote))) botGlyph(tm);
  for (const c of CAMPS) if (c.respawn && gameT > c.respawn) { c.units.forEach(u => { if (u.mesh) scene.remove(u.mesh); }); units = units.filter(u => !c.units.includes(u)); spawnCamp(c); }
  for (const u of units) {
    u.moving = false;
    if (u.atkT > 0) u.atkT -= dt; if (u.hitFlash > 0) u.hitFlash -= dt; if (u.atkAnim > 0) u.atkAnim -= dt;
    if (!u.alive) { if (u.kind === 'hero') { if (gameT >= u.deadUntil) respawn(u); else if (!u.isPlayer && !u.remote) botBuyback(u); } continue; }
    if (u.poison) tickPoison(u, dt);
    if (!u.alive) continue;
    PHYS.tick(u); if (!u.alive) continue;
    if (u.kind === 'hero') heroUpdate(u, dt);
    else if (u.kind === 'creep') creepUpdate(u, dt);
    else if (u.kind === 'tower' || u.kind === 'fount') towerUpdate(u, dt);
    else if (u.kind === 'neutral') neutralUpdate(u, dt);
    else if (u.kind === 'pet') petUpdate(u, dt);
  }
  separate(dt);
  for (const u of units) if (u.alive) resolveCollisions(u);
  itemsTick(dt); updateProjs(dt); updateFx(dt);
  for (let i = units.length - 1; i >= 0; i--) { const u = units[i]; if (!u.alive && u.removeT && gameT > u.removeT) { if (u.mesh) scene.remove(u.mesh); units.splice(i, 1); } }
}
// a bot buys its way back when its base is in danger, or when it is rich and has long to wait
function botBuyback(h) {
  if (!canBuyback(h) || h.deadUntil - gameT < 15) return;
  const base = towersOf[h.team].some(u => u.alive && (u.kind === 'toj' || u.tier >= 3) && u.hp < u.maxHp * .6 && units.some(e => e.alive && e.team === 1 - h.team && d2(e, u) < 22 * 22));
  if (base || h.gold > buybackCost(h) + 1500) buyback(h);
}
function respawn(h) {
  const f = FOUNT[h.team]; h.alive = true; h.poison = null; h.leap = null; h.y = 0; h.recallT = 0; h.x = f.x + rand(-3, 3); h.z = f.z + rand(-3, 3); h.hp = h.maxHp; h.mana = h.maxMana; h.target = null; h.amove = null; h.hold = false; stopMove(h); h.botState = 'lane'; h.stunUntil = 0; h.rootUntil = 0; h.slowUntil = 0; h.tp = null; h.pot = null; h.mpot = null; h.liftUntil = 0;
  if (h.mesh) h.mesh.visible = true;
  if (h.phoenixAt) { phoenixRise(h); return; }
  ringFx(h.x, h.z, 4, TEAM_COL[h.team], .8);
  if (h.isPlayer) announce(t('respawned'), '#7dff8a');
}
function heroUpdate(h, dt) {
  h.hp = Math.min(h.maxHp, h.hp + h.regen * dt); h.mana = Math.min(h.maxMana, h.mana + h.mregen * dt); tickStatus(h, dt); runeRegenTick(h, dt);
  for (let i = 0; i < 4; i++) if (h.cds[i] > 0) h.cds[i] = Math.max(0, h.cds[i] - dt);
  const f = FOUNT[h.team];
  if (d2(h, f) < 13 * 13) { h.hp = Math.min(h.maxHp, h.hp + h.maxHp * .09 * dt); h.mana = Math.min(h.maxMana, h.mana + h.maxMana * .09 * dt); }
  if (h.dash) {
    const st = Math.min(h.dash.left, h.dash.speed * dt); h.x += h.dash.dx * st; h.z += h.dash.dz * st; h.dash.left -= st; h.face = Math.atan2(h.dash.dx, h.dash.dz); h.moving = true;
    const dc = h.dash.o ? h.dash.o.col ?? 0xffffff : 0xffd36a; burst(h.x, 1, h.z, dc, 2, 2, .3);
    for (const u of enemiesIn(h.team, h.x, h.z, 2.8)) if (!h.dash.hit.has(u)) { h.dash.hit.add(u); if (h.dash.o) hit(h, u, h.dash.dmg, h.dash.o, h); else { dealDamage(h, u, h.dash.dmg, 'magic'); stun(u, 1); } sparks(u.x, 2, u.z, dc, 10); }
    if (h.dash.left <= 0) { h.dash = null; ringFx(h.x, h.z, 3, dc, .3); }
    resolveCollisions(h); return;
  }
  if (tickLeap(h, dt)) return;
  if (h.spinUntil > gameT) { h.spinTick -= dt; if (h.spinTick <= 0) { h.spinTick = .5; for (const u of enemiesIn(h.team, h.x, h.z, 6)) dealDamage(h, u, 45 + 28 * h.spinL, 'magic'); Snd.play('hit', h); } h.face += dt * 18; }
  if (h.stunned()) return;
  if (h.cast) return;   // winding up a spell: it neither walks nor thinks until the spell goes off
  if (h.isPlayer && h.orders && h.orders.length) PHYS.next(h);
  if (h.remote) remoteControl(h, dt); else if (h.isPlayer && !autopilot) playerControl(h, dt); else if (h.kit) Modes.bot(h, dt); else { h.think -= dt; if (h.think <= 0) { h.think = (h.team === 1 ? diff.think : .3) * rand(.8, 1.2); botThink(h); } }
  // act
  if (h.target && !validTarget(h, h.target)) h.target = null;
  if (h.target) {
    if (inRange(h, h.target)) { stopMove(h); doAttack(h, h.target); }
    else if (h.hold && h.target === h.autoT) h.target = null; // holding: never chase what it picked up itself
    else { setGoal(h, h.target.x, h.target.z); stepMove(h, dt); }
  } else stepMove(h, dt);
}

// ---------- player control ----------
let joy = null, autopilot = false, playerIdleAcquire = true;
const AMOVE_ACQUIRE = 10, AMOVE_ARRIVE = 1.5;
// attack-move: walk to the spot, fight whatever enemy comes near on the way, then walk on
function amoveTick(h) {
  const A = h.amove; if (!A) return false;
  if (h.target) return true;
  const e = nearestEnemy(h, Math.max(h.range + 4, AMOVE_ACQUIRE), t => t.team !== 2 || t.aggro === h);
  if (e) { h.target = e; return true; }
  if (Math.hypot(h.x - A.x, h.z - A.z) < AMOVE_ARRIVE) { h.amove = null; stopMove(h); return false; }
  if (!h.goal || Math.abs(h.goal.x - A.x) > 1 || Math.abs(h.goal.z - A.z) > 1) setGoal(h, A.x, A.z, true);
  return true;
}
// what a hero standing idle picks up by itself: on hold only what it can already hit
function idleAcquire(h) {
  const e = nearestEnemy(h, h.hold ? h.range + h.r + .8 : h.range + 2.5, t => t.team !== 2 || t.aggro === h);
  if (e) h.target = h.autoT = e;
}
// the stick points into a tree: lean left or right, whichever side is open, so the hero slides round it
// instead of pressing into the trunk (the side that was open last time is tried first, so it does not wobble)
function joySteer(h, a) {
  const r = h.r * OB_BODY, look = (x) => spotFree(h.x + Math.sin(x) * 1.3, h.z + Math.cos(x) * 1.3, r) && spotFree(h.x + Math.sin(x) * .6, h.z + Math.cos(x) * .6, r);
  if (look(a)) return a;
  const s = h._steer || 1;
  for (const d of [.35, .7, 1.05, 1.4, 1.75, 2.1]) { if (look(a + d * s)) return a + d * s; if (look(a - d * s)) { h._steer = -s; return a - d * s; } }
  return a;
}
function playerControl(h, dt) {
  if (joy && (Math.abs(joy.x) > .15 || Math.abs(joy.y) > .15)) {
    h.target = null; h.amove = null; h.hold = false; PHYS.drop(h);
    // camera looks from +z: screen up = -z
    const a = joySteer(h, Math.atan2(joy.x, -joy.y));
    h.path = [{ x: h.x + Math.sin(a) * 3, z: h.z + Math.cos(a) * 3 }]; h.goal = h.path[0]; playerIdleAcquire = true;
    return;
  }
  if (amoveTick(h)) return;
  if (!h.path) playerIdleAcquire = true;
  if (!h.target && !h.path && playerIdleAcquire && !h.recallT && !h.tp) idleAcquire(h);
}
// Shift + an order puts it in the queue (PHYS.queue); a plain order clears the queue and breaks off a swing or a spell winding up
function playerMove(x, z) { const h = player; if (!h || !h.alive) return; if (PHYS.queue(h, { k: 'move', x, z })) { moveMarker(x, z, 0x7dff8a); return; } PHYS.drop(h); h.target = null; h.amove = null; h.hold = false; setGoal(h, x, z, true); playerIdleAcquire = false; moveMarker(x, z, 0x7dff8a); }
function playerAttack(t) { const h = player; if (!h || !h.alive) return; if (PHYS.queue(h, { k: 'atk', t })) { moveMarker(t.x, t.z, 0xff5a5a); return; } PHYS.drop(h, h.target === t); h.target = t; h.amove = null; h.hold = false; h.path = null; playerIdleAcquire = true; moveMarker(t.x, t.z, 0xff5a5a); }
function playerAmove(x, z) { const h = player; if (!h || !h.alive) return; if (PHYS.queue(h, { k: 'amove', x, z })) { moveMarker(x, z, 0xffa040); return; } PHYS.drop(h); h.target = null; h.hold = false; h.amove = { x, z }; setGoal(h, x, z, true); playerIdleAcquire = false; moveMarker(x, z, 0xffa040); }
function playerStop() { const h = player; if (!h || !h.alive) return; PHYS.drop(h); stopMove(h); h.target = null; h.amove = null; h.hold = false; playerIdleAcquire = false; }
function playerHold() { const h = player; if (!h || !h.alive) return; PHYS.drop(h, true); stopMove(h); h.target = null; h.amove = null; h.hold = true; playerIdleAcquire = true; ringFx(h.x, h.z, 1.8, 0xffd36a, .4); }

// ---------- creeps / towers / neutrals ----------
function creepUpdate(u, dt) {
  if (u.stunned()) return;
  u.think = (u.think || 0) - dt;
  if (u.think <= 0) {
    u.think = .3 + Math.random() * .15;
    if (!validTarget(u, u.target) || d2(u, u.target) > 16 * 16) u.target = nearestEnemy(u, 11, t => t.team !== 2);
    const l = LANES[u.lane]; u.s = laneProj(l, u.x, u.z).s;
  }
  if (u.target) { if (inRange(u, u.target)) { stopMove(u); doAttack(u, u.target); } else { u.path = [{ x: u.target.x, z: u.target.z }]; stepMove(u, dt); } return; }
  const l = LANES[u.lane], dir = u.team ? -1 : 1;
  if ((u.team === 0 && u.s >= l.L - 1) || (u.team === 1 && u.s <= 1)) { const b = BASE[1 - u.team]; u.path = [{ x: b.x, z: b.z }]; }
  else { const p = laneAt(l, u.s + dir * 6); u.path = [{ x: p.x, z: p.z }]; }
  stepMove(u, dt);
  u.s += dir * u.curSpeed() * dt * .9;
}
function towerUpdate(u, dt) {
  if (u.rax) return; // barracks do not shoot
  if (u.kind === 'fount') { const e = nearestEnemy(u, u.range, t => t.team !== 2); if (e) doAttack(u, e); return; }
  let t = u.target;
  // aggro: enemy hero hitting allied hero inside range
  for (const h of units) if (h.kind === 'hero' && h.alive && h.team === u.team && h.lastHeroHitT && gameT - h.lastHeroHitT < 1 && h.lastHitBy && h.lastHitBy.kind === 'hero' && h.lastHitBy.alive && inRange(u, h.lastHitBy)) { t = h.lastHitBy; break; }
  if (!validTarget(u, t) || !inRange(u, t) || t.team === 2) {
    t = nearestEnemy(u, u.range + 2, x => x.kind !== 'hero' && x.team !== 2 && inRange(u, x)) || nearestEnemy(u, u.range + 2, x => x.team !== 2 && inRange(u, x));
  }
  u.target = t; if (t) doAttack(u, t);
}
function neutralUpdate(u, dt) {
  const home = u.home;
  if (u.boss) tickBoss(u, dt);
  else if (u.role && u.aggro) campAbility(u, dt);
  if (u.aggro && (!u.aggro.alive || d2(u, home) > 20 * 20)) { u.aggro = null; for (const n of u.camp.units) if (n.alive) n.aggro = null; }
  if (u.aggro) { u.target = u.aggro; if (inRange(u, u.target)) { stopMove(u); doAttack(u, u.target); } else { u.path = [{ x: u.target.x, z: u.target.z }]; stepMove(u, dt); } }
  else { u.target = null; if (d2(u, home) > 1) { u.path = [{ x: home.x, z: home.z }]; stepMove(u, dt); u.hp = Math.min(u.maxHp, u.hp + u.maxHp * .2 * dt); } }
}

// ---------- hero bot AI ----------
function towerS(t, l) { return t._s ?? (t._s = laneProj(l, t.x, t.z).s); }
function botThink(h) {
  const tm = h.team, l = LANES[h.lane], dir = tm ? -1 : 1, hpP = h.hp / h.maxHp, f = FOUNT[tm];
  const foes = units.filter(u => u.kind === 'hero' && u.alive && u.team !== tm && !stealthed(u, tm) && fowSees(tm, u) && d2(u, h) < 20 * 20);
  const pals = units.filter(u => u.kind === 'hero' && u.alive && u.team === tm && u !== h && d2(u, h) < 20 * 20);
  const nextItem = ITEM[(BOT_BUILD[h.hid] || [])[h.buildIdx]];
  botItems(h, foes, pals);
  if (h.botState === 'lane') {
    const foeHp = foes.reduce((a, u) => a + u.hp, 0);
    if (hpP < .27 || (hpP < .45 && foes.length > pals.length && foeHp > h.hp * 1.3) || (h.mana < h.maxMana * .12 && hpP < .6)) h.botState = 'retreat';
    else if (nextItem && h.items.length < INV_MAX && h.gold >= buyPlan(h, nextItem).cost + 350 && !foes.length && hpP < .85) h.botState = 'retreat';
  }
  if (h.botState === 'retreat' || h.botState === 'heal') {
    h.target = null;
    if (foes.some(u => d2(u, h) < 10 * 10)) {
      const ab = abOf(h); ab.forEach((a, i) => { if (a.use === 'escape') castAbility(h, i, f.x, f.z); });
      if (h.hid === 'temirqal') { const close = foes.find(u => d2(u, h) < 7 * 7); if (close) castAbility(h, 1, h.x, h.z); }
    }
    if (d2(h, f) < 10 * 10) { h.botState = 'heal'; botShop(h); stopMove(h); if (hpP > .93 && h.mana > h.maxMana * .75) h.botState = 'lane'; }
    else setGoal(h, f.x, f.z);
    return;
  }
  // a rune close by that no enemy hero is nearer to
  const rn = !foes.length && botRune(h); if (rn) { h.target = null; setGoal(h, rn.x, rn.z); return; }
  // lane front
  let fs = null;
  for (const u of units) if (u.kind === 'creep' && u.alive && u.team === tm && u.lane === h.lane && u.s != null) if (fs === null || dir * u.s > dir * fs) fs = u.s;
  const own = towersOf[tm].filter(t => t.alive && t.lane === h.lane && !t.rax); let safe = tm ? l.L - 6 : 6; for (const t of own) { const s = towerS(t, l); if (dir * s > dir * safe) safe = s; }
  if (fs === null || dir * fs < dir * safe) fs = safe + dir * 3;
  let want = fs - dir * (h.melee ? 2 : 7);
  const et = towersOf[1 - tm].filter(t => t.alive && t.lane === h.lane && !t.rax).sort((a, b) => dir * (towerS(a, l) - towerS(b, l)))[0];
  let underTowerRisk = null;
  if (et) {
    const es = towerS(et, l); const tanking = units.some(u => u.kind === 'creep' && u.alive && u.team === tm && d2(u, et) < 15 * 15);
    if (!tanking && dir * want > dir * (es - dir * 21)) want = es - dir * 21;
    underTowerRisk = et;
  }
  // after lane is pushed (no enemy towers in lane) push to base
  const atkRange = h.range + h.r + 2;
  const unsafe = t => underTowerRisk && d2(t, underTowerRisk) < 19 * 19 && !(units.some(u => u.kind === 'creep' && u.alive && u.team === tm && d2(u, underTowerRisk) < 15 * 15));
  let tgt = null;
  const weakFoe = foes.filter(u => !unsafe(u) || u.hp < u.maxHp * .2).sort((a, b) => a.hp - b.hp)[0];
  if (weakFoe && d2(weakFoe, h) < (atkRange + 6) ** 2 && (hpP > .45 || weakFoe.hp < h.hp)) tgt = weakFoe;
  if (!tgt) {
    let best = null, bv = 1e9;
    for (const u of units) {
      if (!u.alive || u.team === tm || u.kind !== 'creep' || d2(u, h) > (atkRange + 7) ** 2 || unsafe(u)) continue;
      const lh = u.hp <= h.curDmg() * 1.25 ? -1000 : 0; const v = lh + u.hp * .2 + Math.sqrt(d2(u, h));
      if (v < bv) { bv = v; best = u; }
    }
    tgt = best;
  }
  if (!tgt) {
    const bld = units.filter(u => u.alive && u.isBld && u.kind !== 'fount' && u.team !== tm && !u.invuln() && d2(u, h) < 26 * 26).sort((a, b) => d2(a, h) - d2(b, h))[0];
    if (bld && (units.some(u => u.kind === 'creep' && u.alive && u.team === tm && d2(u, bld) < 14 * 14) || bld.target !== h && (bld.kind !== 'tower' || bld.rax) || hpP > .8 && bld.hp < bld.maxHp * .2)) tgt = bld;
  }
  if (!tgt && !foes.length) tgt = bossTargetFor(h, pals, hpP);
  botCast(h, foes);
  if (tgt) { h.target = tgt; }
  else {
    h.target = null;
    const lane = LANES[h.lane]; const atEnd = tm ? want <= 2 : want >= lane.L - 2;
    const p = atEnd ? BASE[1 - tm] : laneAt(lane, want);
    const off = (h.id % 3 - 1) * 2;
    setGoal(h, p.x + off, p.z + off);
  }
}
function botCast(h, foes) {
  const castP = h.team === 1 ? diff.cast : .7; if (Math.random() > castP) return;
  const ab = abOf(h);
  for (const i of [3, 0, 2, 1]) {
    const a = ab[i]; if (abLevel(h, i) <= 0 || h.cds[i] > 0 || h.mana < a.mana || a.use === 'escape') continue;
    // a healing or protecting spell goes to the most hurt allied hero in reach, the bot itself included
    if (a.use === 'heal') { const r = (a.range || 30) * .9, al = allyHeroesIn(h.team, h.x, h.z, r).filter(u => u.hp < u.maxHp * .6).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0]; if (al && castAbility(h, i, al.x, al.z)) return; continue; }
    const reach = a.range ? (a.aim === 'self' ? a.range * .85 : a.range * .9) : h.range + 4;
    const tg = foes.filter(u => d2(u, h) < reach * reach).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0];
    if (tg) {
      if (i === 3 && !(tg.hp < tg.maxHp * .7 || foes.length >= 2)) continue;
      if (a.use === 'engage' && h.hid === 'temirqal' && h.hp < h.maxHp * .45) continue;
      const lead = tg.path && tg.path.length ? .35 : 0; const px = tg.path ? tg.path[0] : tg;
      const tx = tg.x + (px.x - tg.x) * lead * .3, tz = tg.z + (px.z - tg.z) * lead * .3;
      if (castAbility(h, i, tx, tz)) return;
    }
    if (a.use === 'dmg' && i !== 3 && h.mana > h.maxMana * .55) {
      const cr = units.filter(u => u.alive && u.kind === 'creep' && u.team !== h.team && d2(u, h) < reach * reach);
      for (const c of cr) { if (cr.filter(o => d2(o, c) < 25).length >= 3) { if (castAbility(h, i, c.x, c.z)) return; break; } }
    }
  }
}
function botShop(h) { itemBotShop(h); }
// the player at the shop: true, or why not ('gold' / 'full'); online guests send it to the host instead (09-net)
function buyItem(id) { const r = buyFor(player, id); if (r === true) Snd.play('buy'); return r; }
function sellItem(idx) { if (sellFor(player, idx)) Snd.play('gold'); }
const nearShop = () => !!shopAt(player); // by the fountain and its stalls, or by a roadside stall (20-shops)
