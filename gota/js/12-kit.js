'use strict';
// ===== K: the ability kit. Building blocks the roster's abilities are put together from:
// statuses (silence, sleep, shield, buffs, weakness), shapes (nova, cone, line, delayed strike, lingering zone),
// movement (dash, leap, knock back, pull, hook), chain bounces, tethers, summons and transformations.
// On an online guest damage is already switched off and summons come from the host's snapshots. =====

// ---------- statuses ----------
function silence(u, t) { if (u.isBld || spellImmune(u)) return; u.silenceUntil = Math.max(u.silenceUntil || 0, gameT + t); }
function silenced(u) { return gameT < (u.silenceUntil || 0); }
// sleep: a stun that the next damage breaks
function sleep(u, t) { if (u.isBld || spellImmune(u)) return; stun(u, t); u.sleepUntil = gameT + t; }
function vuln(u, f, t) { if (u.isBld) return; u.vulnF = Math.max(gameT < (u.vulnUntil || 0) ? u.vulnF : 1, f); u.vulnUntil = gameT + t; }
function shred(u, a, t) { if (u.isBld) return; u.shredA = Math.max(gameT < (u.shredUntil || 0) ? u.shredA : 0, a); u.shredUntil = gameT + t; }
function blind(u, t) { if (u.isBld || spellImmune(u)) return; u.blindUntil = Math.max(u.blindUntil || 0, gameT + t); }
function shield(u, amt, t) { u.shieldHp = Math.max(gameT < (u.shieldUntil || 0) ? u.shieldHp : 0, amt); u.shieldUntil = gameT + t; if (!HEADLESS) followRing(u, 1.4, 0x9fe8ff, t, () => gameT < u.shieldUntil && u.shieldHp > 0); }
// timed buffs: as (attack speed), dmg (attack ×), spd (move), armor, ls (lifesteal), regen (hp/s), evade (dodge chance)
function buff(u, o, t) {
  const until = gameT + t;
  if (o.as) { u.asBuff = o.as; u.asBuffUntil = until; }
  if (o.dmg) { u.dmgBuff = o.dmg; u.dmgBuffUntil = until; }
  if (o.spd) { u.speedBuff = o.spd; u.speedBuffUntil = until; }
  if (o.armor) { u.armorBuff = o.armor; u.armorBuffUntil = until; }
  if (o.ls) { u.lsBuff = o.ls; u.lsBuffUntil = until; }
  if (o.regen) { u.regenBuff = o.regen; u.regenBuffUntil = until; }
  if (o.evade) { u.evade = o.evade; u.evadeUntil = until; }
}
const buffOn = (u, k) => gameT < (u[k + 'Until'] || 0);
function asMult(u) { return (isRaging(u) ? RAGE_ATTACK_SPEED : 1) * (buffOn(u, 'asBuff') ? 1 + u.asBuff : 1) * (1 + (u.auraAs || 0)); }
function dmgMult(u) { return buffOn(u, 'dmgBuff') ? 1 + u.dmgBuff : 1; }
function lsBuffOf(u) { return buffOn(u, 'lsBuff') ? u.lsBuff : 0; }
function shredOf(u) { return gameT < (u.shredUntil || 0) ? u.shredA : 0; }
// asked by dealDamage before hp is taken: sleep breaks, weakness multiplies, a shield soaks
function preDamage(tgt, amt) {
  if (tgt.sleepUntil > gameT) { tgt.sleepUntil = 0; tgt.stunUntil = Math.min(tgt.stunUntil, gameT + .1); }
  if (gameT < (tgt.vulnUntil || 0)) amt *= tgt.vulnF;
  if (gameT < (tgt.shieldUntil || 0) && tgt.shieldHp > 0) { const s = Math.min(tgt.shieldHp, amt); tgt.shieldHp -= s; amt -= s; if (s > 0) sparks(tgt.x, 2, tgt.z, 0x9fe8ff, 3); }
  return amt;
}
// asked by doAttack: the target dodges, or the attacker is blinded
function attackMisses(u, t) {
  if (gameT < (t.evadeUntil || 0) && Math.random() < t.evade) return true;
  return gameT < (u.blindUntil || 0) && Math.random() < .6;
}
function tickStatus(u, dt) { if (buffOn(u, 'regenBuff')) u.hp = Math.min(u.maxHp, u.hp + u.regenBuff * dt); }

// ---------- picking ----------
const isFoe = (h, u) => u.alive && u.team !== h.team && u.kind !== 'fount' && !u.isBld;
const alliesIn = (team, x, z, r) => units.filter(u => u.alive && u.team === team && (u.kind === 'hero' || u.kind === 'creep' || u.kind === 'pet') && (u.x - x) ** 2 + (u.z - z) ** 2 < r * r);
const allyHeroesIn = (team, x, z, r) => alliesIn(team, x, z, r).filter(u => u.kind === 'hero');
// one enemy near the aimed point: heroes first, then anything
function pickFoe(h, x, z, r = 4.5) {
  const all = enemiesIn(h.team, x, z, r).filter(u => !isHiddenFrom(u, h.team)); if (!all.length) return null;
  const by = (a, b) => (a.x - x) ** 2 + (a.z - z) ** 2 - (b.x - x) ** 2 - (b.z - z) ** 2;
  return all.filter(u => u.kind === 'hero').sort(by)[0] || all.sort(by)[0];
}
// the most hurt allied hero near the point, or the caster
function pickAlly(h, x, z, r = 5) { return allyHeroesIn(h.team, x, z, r).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0] || h; }

// what one hit does besides damage: { stun, root, slow: [f, t], silence, sleep, vuln: [f, t], shred: [a, t], blind, poison: [dps, t], knock, pull: [x, z, dist] }
function applyFx(h, u, o, from) {
  if (!u.alive) return;
  if (o.stun) stun(u, o.stun);
  if (o.root) root(u, o.root);
  if (o.slow) slow(u, o.slow[0], o.slow[1]);
  if (o.silence) silence(u, o.silence);
  if (o.sleep) sleep(u, o.sleep);
  if (o.vuln) vuln(u, o.vuln[0], o.vuln[1]);
  if (o.shred) shred(u, o.shred[0], o.shred[1]);
  if (o.blind) blind(u, o.blind);
  if (o.poison) applyPoison(u, h, o.poison[0], o.poison[1]);
  if (o.knock) { const c = from || h; const dx = u.x - c.x, dz = u.z - c.z, d = Math.hypot(dx, dz) || 1; knock(u, dx / d, dz / d, o.knock); }
  if (o.pull) pull(u, o.pull[0], o.pull[1], o.pull[2]);
  if (o.onHit) o.onHit(u);
}
function hit(h, u, dmg, o = {}, from) {
  if (!u.alive) return 0;
  const dealt = dmg > 0 ? dealDamage(h, u, dmg, o.type || 'magic') : 0;
  if (o.drain && dealt > 0) healUnit(h, dealt * o.drain);
  applyFx(h, u, o, from);
  return dealt;
}

// ---------- shapes ----------
function nova(h, x, z, r, dmg, o = {}) {
  const col = o.col ?? 0xffffff;
  if (!o.noFx) { ringFx(x, z, r + .4, col, .5); discFx(x, z, r, col, .45, .22); burst(x, 1, z, col, 14 + r * 3, r * 1.4, .6); }
  const list = enemiesIn(h.team, x, z, r);
  for (const u of list) hit(h, u, dmg, o, { x, z });
  return list;
}
function cone(h, dx, dz, len, ang, dmg, o = {}) {
  const col = o.col ?? 0xffffff, a0 = Math.atan2(dz, dx), out = [];
  for (const u of enemiesIn(h.team, h.x, h.z, len)) if (angDiff(Math.atan2(u.z - h.z, u.x - h.x), a0) < ang / 2 + .15) { hit(h, u, dmg, o); out.push(u); }
  if (!o.noFx) for (let i = 0; i < 16; i++) { const a = a0 + rand(-ang / 2, ang / 2), r = rand(1.5, len); burst(h.x + Math.cos(a) * r, 1.2, h.z + Math.sin(a) * r, col, 3, 4, .45); }
  return out;
}
function lineHit(h, x0, z0, dx, dz, len, w, dmg, o = {}) {
  const out = [];
  for (const u of units) if (isFoe(h, u) && segDist(u, x0, z0, dx, dz, len) < w + u.r * .5) { hit(h, u, dmg, o); out.push(u); }
  if (!o.noFx) for (let i = 1; i < len; i += 1.4) burst(x0 + dx * i, .8, z0 + dz * i, o.col ?? 0xffffff, 3, 3, .45);
  return out;
}
// a flying shot: o = { dmg, speed, max, w, col, size, stretch, pierce, boom (radius), boomDmg, fx (what a hit does), onHit, onEnd }
function shot(h, dx, dz, o) {
  const fxo = o.fx || {};
  const boom = p => { if (p.boomed) return; p.boomed = true; nova(h, p.x, p.z, o.boom, o.boomDmg ?? o.dmg, Object.assign({ col: o.col }, fxo)); Snd.play(o.boomSnd || 'boom', p); };
  return linear(h, dx, dz, {
    speed: o.speed || 40, max: o.max || 18, w: o.w || 1, pierce: !!o.pierce, col: o.col, size: o.size || .4, stretch: o.stretch || 2,
    onHit: (u, p) => { if (o.boom) return boom(p); hit(h, u, o.dmg, fxo); sparks(u.x, 1.8, u.z, o.col ?? 0xffffff, 8); if (o.onHit) o.onHit(u, p); },
    onEnd: p => { if (o.boom && o.boomAtEnd !== false) boom(p); if (o.onEnd) o.onEnd(p); },
  });
}
// a strike after a delay, marked on the ground first
function strike(h, x, z, r, delay, dmg, o = {}) {
  const col = o.col ?? 0xffaa55;
  discFx(x, z, r, col, delay + .1, .18); ringFx(x, z, r, col, delay + .1);
  after(delay, () => { nova(h, x, z, r, dmg, o); if (o.snd !== false) Snd.play(o.snd || 'boom', { x, z }); if (o.then) o.then(); });
}
// a lingering zone that ticks every o.tick s: o = { dps, heal (allies), pullIn, fx, follow (unit), each(c, i), col, op }
function zone(h, x, z, r, dur, o = {}) {
  const col = o.col ?? 0x9fe8ff, tick = o.tick || .5, n = Math.max(1, Math.round(dur / tick));
  if (o.follow) followRing(o.follow, r, col, dur); else { discFx(x, z, r, col, dur, o.op ?? .2); ringFx(x, z, r, col, .5); }
  for (let i = 0; i < n; i++) after((i + 1) * tick, () => {
    if (o.follow && !o.follow.alive) return;
    const c = o.follow || { x, z };
    if (o.dps) for (const u of enemiesIn(h.team, c.x, c.z, r)) hit(h, u, o.dps * tick, o.fx || {});
    if (o.heal) for (const u of alliesIn(h.team, c.x, c.z, r)) healUnit(u, o.heal * tick);
    if (o.pullIn) for (const u of enemiesIn(h.team, c.x, c.z, r)) pull(u, c.x, c.z, o.pullIn * tick);
    if (o.each) o.each(c, i);
    burst(c.x + rand(-r, r) * .6, .6, c.z + rand(-r, r) * .6, col, 4, 3, .5);
  });
}
// a ring that follows a unit (auras, shields)
function followRing(u, r, col, dur, keep) {
  if (HEADLESS) return;
  const m = new T.Mesh(GC('auraRing', () => new T.RingGeometry(.9, 1, 48)), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .55, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.scale.setScalar(r);
  addFx(m, dur, (o, k) => { o.position.set(u.x, gy(u.x, u.z) + .15, u.z); o.material.opacity = u.alive && (!keep || keep()) ? .5 * (1 - k * .5) : 0; });
}
// a bolt that hops from target to target, a little weaker each time
function chain(h, first, n, jump, dmg, o = {}) {
  const col = o.col ?? 0x9fd8ff, seen = new Set(); let cur = first, from = h, d = dmg;
  for (let i = 0; i < n && cur; i++) {
    seen.add(cur); beamFx(from, cur, col, .3); hit(h, cur, d, o); sparks(cur.x, 2, cur.z, col, 8);
    d *= o.decay ?? .85; from = cur;
    const f = from; cur = enemiesIn(h.team, f.x, f.z, jump).filter(u => !seen.has(u)).sort((a, b) => d2(a, f) - d2(b, f))[0];
  }
  Snd.play(o.snd || 'zap', h);
}
function healChain(h, first, n, jump, amt, col = 0x9dff9d) {
  const seen = new Set(); let cur = first, from = h;
  for (let i = 0; i < n && cur; i++) {
    seen.add(cur); beamFx(from, cur, col, .35); healUnit(cur, amt); burst(cur.x, 2, cur.z, col, 10, 3, .6); from = cur;
    const f = from; cur = alliesIn(h.team, f.x, f.z, jump).filter(u => !seen.has(u) && u.hp < u.maxHp).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
  }
  Snd.play('heal', h);
}
function beamFx(a, b, col, life) {
  if (HEADLESS) return;
  const m = new T.Mesh(GC('beam', () => { const g = new T.CylinderGeometry(.09, .09, 1, 5, 1, true); g.rotateX(Math.PI / 2); return g; }), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, blending: T.AdditiveBlending, depthWrite: false }));
  addFx(m, life, (o, k) => {
    const ay = gy(a.x, a.z) + 2, by = gy(b.x, b.z) + 2;
    o.position.set((a.x + b.x) / 2, (ay + by) / 2, (a.z + b.z) / 2); o.lookAt(b.x, by, b.z);
    o.scale.set(1 + Math.random(), 1 + Math.random(), Math.max(.01, Math.hypot(b.x - a.x, by - ay, b.z - a.z)));
    o.material.opacity = .9 * (1 - k);
  });
}
// a tether: drains or heals over time while the two stay close
function tether(h, u, dur, o) {
  const tick = .25, n = Math.round(dur / tick), col = o.col ?? 0x9dff9d;
  for (let i = 0; i < n; i++) after(i * tick, () => {
    if (!h.alive || !u.alive || d2(h, u) > (o.reach || 15) ** 2 || h.stunned()) return;
    beamFx(h, u, col, tick + .05);
    if (o.dps) hit(h, u, o.dps * tick, Object.assign({ drain: o.drain || 0 }, o.fx || {}));
    if (o.heal) healUnit(u, o.heal * tick);
  });
}

// ---------- movement ----------
// slide a unit without walking (knock back / pull); stops at cliffs and trees
function slide(u, dx, dz, dist, time = .25) {
  if (u.isBld || !u.alive || dist <= 0) return;
  const n = Math.max(2, Math.round(time / .05)), step = dist / n;
  for (let i = 0; i < n; i++) after(i * .05, () => { if (!u.alive) return; const nx = u.x + dx * step, nz = u.z + dz * step; if (lineFree(u.x, u.z, nx, nz)) { u.x = nx; u.z = nz; u.path = null; } });
}
function knock(u, dx, dz, dist) { slide(u, dx, dz, dist, .25); stun(u, .3); }
function pull(u, x, z, dist) { const dx = x - u.x, dz = z - u.z, d = Math.hypot(dx, dz); if (d < 1.5) return; slide(u, dx / d, dz / d, Math.min(dist, d - 1.2), .2); }
// a dash that hits what it passes: o = { dmg, col, + any applyFx effect }
function dash(h, dx, dz, len, o = {}) { h.dash = { dx, dz, left: len, speed: o.speed || 42, hit: new Set(), dmg: o.dmg || 0, o }; }
// a leap to a point; land(h) runs when the hero comes down
function leap(h, tx, tz, land, time) { leapTo(h, tx, tz, 1); h.leap.land = land; h.leap.time = time || LEAP_TIME; }
// a hook: the first unit it catches is dragged back to the caster
function hook(h, dx, dz, o) {
  shot(h, dx, dz, {
    dmg: o.dmg, speed: o.speed || 46, max: o.max || 20, w: 1.1, col: o.col ?? 0xc8b088, size: .35, stretch: 3,
    onHit: u => { beamFx(h, u, o.col ?? 0xc8b088, .35); pull(u, h.x + dx * 1.6, h.z + dz * 1.6, 40); if (o.stun) stun(u, o.stun); Snd.play('hit', u); },
  });
}
// swap places with a unit
function swapWith(h, u) { const x = h.x, z = h.z; burst(x, 1.5, z, 0xc9a8ff, 14, 5, .5); burst(u.x, 1.5, u.z, 0xc9a8ff, 14, 5, .5); h.x = u.x; h.z = u.z; u.x = x; u.z = z; h.path = u.path = null; }

// ---------- summons: pets fight beside their owner and fade when their time runs out ----------
const PET = {
  wolf: { hp: 280, hpL: 45, dmg: 24, dmgL: 5, range: 2, speed: 11, r: .8, model: '', h: 1.7 },
  skeleton: { hp: 240, hpL: 40, dmg: 22, dmgL: 5, range: 2, speed: 8.6, r: .8, model: 'moon_melee', h: 2.4 },
  archer: { hp: 180, hpL: 28, dmg: 22, dmgL: 5, range: 11, speed: 8.6, r: .8, model: 'moon_ranged', h: 2.3 },
  treant: { hp: 650, hpL: 100, dmg: 40, dmgL: 8, range: 2.6, speed: 8, r: 1.2, model: '', h: 3 },
  totem: { hp: 320, hpL: 45, dmg: 26, dmgL: 7, range: 12, speed: 0, r: .8, model: '', h: 2.6 },
  turret: { hp: 360, hpL: 55, dmg: 32, dmgL: 8, range: 13, speed: 0, r: .9, model: '', h: 2.2 },
  clone: { hp: 0, dmg: 0, range: 0, speed: 0, r: 1, model: '', h: 3.7 },
};
function summon(h, type, x, z, life, L, extra = {}) {
  if (NET.on && NET.role === 'guest') return null;
  const P = PET[type], [ci, cj] = freeCellNear(toCell(x), toCell(z)), px = cellC(ci), pz = cellC(cj);
  let hp = P.hp + (P.hpL || 0) * L, dmg = P.dmg + (P.dmgL || 0) * L, range = P.range, speed = P.speed, atkCd = 1.1;
  if (type === 'clone') { hp = h.maxHp * (extra.hpK || .35); dmg = h.curDmg() * (extra.dmgK || .3); range = h.range; speed = h.speed; atkCd = h.atkCd; }
  const u = spawnUnit(Object.assign({ kind: 'pet', ptype: type, hid: h.hid, owner: h, team: h.team, x: px, z: pz, r: P.r, hp, maxHp: hp, dmg, range, atkCd, speed, armor: 2 + L, bounty: 25, xpv: 25, lifeUntil: gameT + life, name: h.name, think: 0, ctype: type === 'archer' || type === 'totem' || type === 'turret' ? 'ranged' : 'melee' }, extra), petModel(type, h.team, h.hid));
  burst(px, 1.4, pz, TEAM_COL[h.team], 14, 5, .6); ringFx(px, pz, 2, TEAM_COL[h.team], .5);
  return u;
}
function petModel(type, team, hid) {
  if (HEADLESS) return null;
  const P = PET[type];
  if (type === 'clone') {
    const m = heroModel(hid, team);
    m.traverse(o => { if (o.isMesh && o.material && o.material.color && !o.userData.outline) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .6; } });
    if (m.userData.mark) m.userData.mark.visible = false; return m;
  }
  if (type === 'wolf') return wolfModel(team);
  if (type === 'treant') return treantModel(team);
  if (ASSETS.ok && P.model && ASSETS.chars[P.model]) {
    const root = charModel(P.model, P.h, team, { team, shadow: !IS_TOUCH, line: 2 }); const ud = root.userData; ud.ring = teamRing(root, team, .8, 1); playAnim(ud, 'Idle'); return root;
  }
  // totems and turrets: a carved post or an iron drum with a glowing crown
  const root = new T.Group(), tc = TEAM_COL[team], tur = type === 'turret';
  root.add(mesh(GC('petPost' + type, () => tur ? G.cyl(.55, .8, 1.6, 6) : G.cyl(.32, .48, 2.2, 6)), M(tur ? 0x5a5f6a : 0x7a5434), 0, tur ? .8 : 1.1, 0));
  root.add(mesh(GC('petTop' + type, () => tur ? G.box(.5, .5, 1.6) : G.sph(.42, 8)), tur ? M(0x3a3f4a) : E(tc, 1.2), 0, tur ? 1.9 : 2.45, tur ? .3 : 0));
  if (!tur) for (let i = 0; i < 3; i++) { const f = mesh(GC('petFace', () => G.box(.5, .14, .1)), M(0x3a2414), 0, .7 + i * .5, .38); root.add(f); }
  const gl = glow(tc, 2, .7); gl.position.y = 2.6; root.add(gl);
  const body = new T.Group(); root.userData = { body, ring: teamRing(root, team, .8, 1) }; return root;
}
// a grey wolf with a team-coloured collar; it faces +z like every unit model, legs swing from the hips
function wolfModel(team) {
  const root = new T.Group(), body = new T.Group(), tc = TEAM_COL[team], fur = M(0x8a8f99), dark = M(0x4a4e58);
  root.add(body); body.position.y = 0;
  const torso = mesh(GC('wTorso', () => G.sph(.55, 10)), fur, 0, 1.05, 0); torso.scale.set(.85, .8, 1.5); body.add(torso);
  const chest = mesh(GC('wChest', () => G.sph(.5, 10)), fur, 0, 1.15, .55); chest.scale.set(.95, 1, .9); body.add(chest);
  const head = new T.Group(); head.position.set(0, 1.45, 1.05); body.add(head);
  head.add(mesh(GC('wHead', () => G.sph(.36, 10)), fur, 0, 0, 0));
  const snout = mesh(GC('wSnout', () => G.box(.26, .22, .45)), fur, 0, -.08, .35); head.add(snout);
  head.add(mesh(GC('wNose', () => G.box(.12, .09, .08)), dark, 0, -.02, .58));
  for (const sx of [-1, 1]) { const ear = mesh(GC('wEar', () => G.cone(.11, .3, 4)), dark, sx * .17, .32, -.05); ear.rotation.z = -sx * .2; head.add(ear); head.add(mesh(GC('wEye', () => G.sph(.05, 6)), E(0xffd36a, 1.4), sx * .14, .08, .28)); }
  const collar = mesh(GC('wCollar', () => G.cyl(.36, .4, .14, 10)), E(tc, .9), 0, 1.3, .78); collar.rotation.x = 1.1; body.add(collar);
  const tail = mesh(GC('wTail', () => G.cone(.14, .8, 6)), fur, 0, 1.15, -.95); tail.rotation.x = -2.1; body.add(tail);
  const legs = [];
  for (const [x, z] of [[-.24, .55], [.24, -.55], [.24, .55], [-.24, -.55]]) { const g = new T.Group(); g.position.set(x, .95, z); g.add(mesh(GC('wLeg', () => G.cyl(.09, .07, .9, 5)), fur, 0, -.45, 0)); g.add(mesh(GC('wPaw', () => G.box(.15, .08, .2)), dark, 0, -.9, .04)); root.add(g); legs.push(g); }
  root.scale.setScalar(1.15);
  root.userData = { body, legs, ring: teamRing(root, team, .8, 1) }; return root;
}
// a walking tree: a bark trunk on two root-legs, branch arms and a leafy crown with glowing eyes
function treantModel(team) {
  const root = new T.Group(), body = new T.Group(), tc = TEAM_COL[team], bark = M(0x6b4a2e), leaf = M(team ? 0x5a7a64 : 0x5fa040);
  root.add(body);
  body.add(mesh(GC('tTrunk', () => G.cyl(.55, .75, 2.2, 7)), bark, 0, 2.1, 0));
  for (const [x, y, z, r] of [[0, 3.6, 0, 1.1], [-.7, 3.3, .2, .8], [.7, 3.4, -.1, .85], [0, 4.2, -.2, .75]]) body.add(mesh(GC('tLeaf' + r, () => G.sph(r, 8)), leaf, x, y, z));
  for (const sx of [-1, 1]) {
    const arm = mesh(GC('tArm', () => G.cyl(.14, .22, 1.5, 5)), bark, sx * .85, 2.4, .2); arm.rotation.z = sx * 1.0; arm.rotation.x = .4; body.add(arm);
    body.add(mesh(GC('tEye', () => G.sph(.09, 6)), E(team ? 0x9fd8ff : 0xffe066, 1.8), sx * .2, 2.65, .55));
  }
  const legs = [];
  for (const sx of [-1, 1]) { const g = new T.Group(); g.position.set(sx * .35, 1.1, 0); g.add(mesh(GC('tLeg', () => G.cyl(.26, .36, 1.1, 6)), bark, 0, -.55, 0)); root.add(g); legs.push(g); }
  const gl = glow(tc, 1.6, .55); gl.position.y = 4.9; root.add(gl);
  root.userData = { body, legs, ring: teamRing(root, team, 1.1, 1.35) }; return root;
}
function petUpdate(u, dt) {
  if (gameT > u.lifeUntil || (u.ptype === 'clone' && u.owner && !u.owner.alive)) { kill(u, null); return; }
  if (u.stunned()) return;
  const o = u.owner, anchor = u.speed && o && o.alive ? o : u, leash = u.speed ? 15 : u.range + 1;
  u.think -= dt;
  if (u.think <= 0) {
    u.think = .25 + Math.random() * .1;
    const want = o && o.alive && validTarget(u, o.target) && d2(o.target, anchor) < leash * leash ? o.target : null;
    if (want) u.target = want;
    else if (!validTarget(u, u.target) || d2(u.target, anchor) > leash * leash) u.target = nearestEnemy(u, u.speed ? 10 : u.range + 1, t => t.team !== 2);
  }
  if (u.target) { if (inRange(u, u.target)) { stopMove(u); doAttack(u, u.target); } else if (u.speed) { u.path = [{ x: u.target.x, z: u.target.z }]; stepMove(u, dt); } return; }
  if (u.speed && o && o.alive && d2(u, o) > 5 * 5) { const a = (u.id % 6) / 6 * 6.28; u.path = [{ x: o.x + Math.cos(a) * 2.5, z: o.z + Math.sin(a) * 2.5 }]; stepMove(u, dt); }
}

// ---------- transformation: bigger and stronger for a while ----------
function transform(h, dur, o) {
  h.formUntil = gameT + dur;
  buff(h, { as: o.as, dmg: o.dmg, armor: o.armor, spd: o.spd, ls: o.ls, regen: o.regen }, dur);
  if (o.range) { h.range = o.range; h.formProj = o.proj; after(dur, () => { if (gameT >= h.formUntil - .05) { h.range = HEROES[h.hid].range; h.formProj = null; } }); }
  ringFx(h.x, h.z, 4, o.col ?? 0xffffff, .7); burst(h.x, 2, h.z, o.col ?? 0xffffff, 40, 8, .9);
  if (h.mesh && !HEADLESS) { const m = h.mesh, k = o.scale || 1.25; addFx(new T.Group(), dur + .1, (g, t) => { const on = h.alive && gameT < h.formUntil; m.scale.setScalar(on ? 1 + (k - 1) * Math.min(1, t * dur * 4) : 1); }); }
}
