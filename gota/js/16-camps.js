'use strict';
// ===== N: neutral camps. Every camp has a kind (CAMP_SET) made of guard roles (NROLE); each role has one ability
// it uses while the camp is fighting, and some roles give their camp an aura. The host decides; guests get the
// ability flashes as 'na' events and draw them with campFx. =====
// hp/dmg are for a medium camp; the camp tier's k (CAMP_TIER in 03-combat) scales hp, damage and the abilities
const NROLE = {
  tusk:     { big: 0, hp: 480,  dmg: 26, range: 2.4, atkCd: 1.1, tint: 0xe0b08a, eyes: 0xff9a3c, ab: 'gore',  cd: 5 },
  spark:    { big: 0, hp: 360,  dmg: 22, range: 9,   atkCd: 1.3, tint: 0xc4b0ff, eyes: 0xc9a8ff, ab: 'bolt',  cd: 6, proj: 0xc9a8ff, size: .9 },
  brute:    { big: 1, hp: 980,  dmg: 40, range: 2.6, atkCd: 1.3, tint: 0xd8c8a8, eyes: 0xffd36a, ab: 'stomp', cd: 9, size: 1.1 },
  mender:   { big: 1, hp: 780,  dmg: 28, range: 8,   atkCd: 1.4, tint: 0xaef0bc, eyes: 0x7dff8a, ab: 'mend',  cd: 6, proj: 0x7dff8a, aura: 'armor' },
  colossus: { big: 1, hp: 1200, dmg: 50, range: 2.8, atkCd: 1.5, tint: 0xa8b4cc, eyes: 0x9fd8ff, ab: 'quake', cd: 10, aura: 'fury', size: 1.35 },
  wraith:   { big: 1, hp: 1000, dmg: 46, range: 2.6, atkCd: 1.2, tint: 0x9fe0ee, eyes: 0x9fe8ff, ab: 'drain', cd: 7, size: 1.05 },
};
const CAMP_SET = {
  beasts: ['tusk', 'tusk', 'tusk'], sparks: ['spark', 'spark', 'tusk'],              // tier 1: small
  brutes: ['brute', 'tusk', 'tusk'], menders: ['mender', 'spark', 'tusk'],           // tier 2: medium
  wraiths: ['wraith', 'tusk', 'tusk'], warband: ['brute', 'spark', 'spark'],         // tier 3: large
  colossi: ['colossus', 'brute', 'brute'], elders: ['colossus', 'wraith', 'wraith'], // tier 4: ancient
};
const CAMP_AURA_ARMOR = 3, CAMP_AURA_AS = .2;
const STOMP_R = 4.5, QUAKE_R = 7;
const campK = c => (CAMP_TIER[c.tier] || CAMP_TIER[2]).k;

function spawnCampGuards(c) {
  c.units = [];
  const k = campK(c), set = CAMP_SET[c.kind] || CAMP_SET.brutes;
  set.forEach((role, i) => {
    const R = NROLE[role], big = !!R.big, a = i / set.length * 6.28, hx = c.x + Math.cos(a) * 2.5, hz = c.z + Math.sin(a) * 2.5;
    const u = spawnUnit({
      kind: 'neutral', team: 2, role, x: hx, z: hz, r: big ? 1.3 : 1, hp: R.hp * k, maxHp: R.hp * k, armor: 3 * k, dmg: R.dmg * k,
      range: R.range, atkCd: R.atkCd, speed: 8, proj: R.proj, bounty: Math.round((big ? 60 : 26) * k), bountyR: Math.round(6 * k), xpv: Math.round((big ? 70 : 35) * k),
      home: { x: hx, z: hz }, camp: c, abT: R.cd * .5, name: t('nr_' + role),
    }, golemModel(big, R.tint, R.eyes));
    if (u.mesh) u.mesh.scale.multiplyScalar((ASSETS.ok ? 1 : big ? 1.15 : .8) * (k > 1 ? 1.2 : 1) * (R.size || 1));
    c.units.push(u);
  });
  c.respawn = 0;
}

// host: called from neutralUpdate while the camp fights
function campAbility(u, dt) {
  const R = NROLE[u.role]; if (!R) return;
  u.abT -= dt; if (u.abT > 0 || u.stunned() || gameT < (u.silenceUntil || 0)) return;
  const tg = u.aggro, k = campK(u.camp);
  if (!tg || !tg.alive) return;
  const dd = Math.sqrt(d2(u, tg));
  let other = tg;
  switch (R.ab) {
    case 'gore':
      if (dd > u.range + tg.r + 1) return;
      dealDamage(u, tg, 30 * k, 'phys'); slow(tg, .65, 2); break;
    case 'bolt':
      if (dd > 11) return;
      dealDamage(u, tg, 65 * k, 'magic'); break;
    case 'stomp':
      if (dd > STOMP_R) return;
      after(.6, () => { if (!u.alive) return; for (const e of enemiesIn(2, u.x, u.z, STOMP_R)) { dealDamage(u, e, 55 * k, 'magic'); stun(e, .8); } });
      break;
    case 'mend': {
      const w = u.camp.units.filter(n => n.alive && n.hp < n.maxHp * .8).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      if (!w) { u.abT = 1; return; }
      healUnit(w, 160 * k); other = w; break;
    }
    case 'quake':
      if (dd > QUAKE_R) return;
      after(.8, () => { if (!u.alive) return; for (const e of enemiesIn(2, u.x, u.z, QUAKE_R)) { dealDamage(u, e, 70 * k, 'magic'); slow(e, .55, 2.5); } });
      break;
    case 'drain': {
      if (dd > 6) return;
      const got = dealDamage(u, tg, 80 * k, 'magic'); healUnit(u, got); slow(tg, .6, 2); break;
    }
  }
  u.abT = R.cd; u.castAt = gameT;
  campFx(u, R.ab, other);
  if (isHostNet()) NET.ev.push(['na', u.id, R.ab, other ? other.id : 0]);
}

// the look of each ability; also run on guests from the 'na' event
function campFx(u, ab, o) {
  if (!u || HEADLESS || !player || !fowSees(player.team, u)) return;
  const near = Math.hypot(u.x - camTarget.x, u.z - camTarget.z) < 40;
  if (ab === 'gore' && o) { sparks(o.x, 1.4, o.z, 0xff9a3c, 12); if (near) Snd.play('hit', u); }
  else if (ab === 'bolt' && o) { beamFx(u, o, 0xc9a8ff, .3); sparks(o.x, 1.6, o.z, 0xc9a8ff, 10); if (near) Snd.play('magic', u); }
  else if (ab === 'stomp') { discFx(u.x, u.z, STOMP_R, 0xffd36a, .6, .25); after(.6, () => { ringFx(u.x, u.z, STOMP_R + .5, 0xffd36a, .5); burst(u.x, .6, u.z, 0xd8c8a8, 24, 8, .6); }); if (near) Snd.play('boom', u); }
  else if (ab === 'mend' && o) { beamFx(u, o, 0x7dff8a, .4); burst(o.x, 1.4, o.z, 0x7dff8a, 14, 4, .7); if (near) Snd.play('heal', u); }
  else if (ab === 'quake') { discFx(u.x, u.z, QUAKE_R, 0x9fd8ff, .8, .22); after(.8, () => { ringFx(u.x, u.z, QUAKE_R + .5, 0x9fd8ff, .6); burst(u.x, .4, u.z, 0xa8b4cc, 40, 12, .7); if (near) shake = Math.max(shake, .35); }); if (near) Snd.play('boom', u); }
  else if (ab === 'drain' && o) { beamFx(u, o, 0x9fe8ff, .45); burst(u.x, 1.6, u.z, 0x9fe8ff, 14, 4, .6); if (near) Snd.play('magic', u); }
}

// host: called from auras() in 15-items after it clears the aura fields
function campAuras() {
  for (const c of CAMPS) {
    if (c.boss || !c.units) continue;
    const alive = c.units.filter(n => n.alive);
    for (const s of alive) {
      const a = NROLE[s.role] && NROLE[s.role].aura; if (!a) continue;
      for (const n of alive) { if (a === 'armor') n.auraArmor += CAMP_AURA_ARMOR; else n.auraAs = Math.max(n.auraAs || 0, CAMP_AURA_AS); }
    }
  }
}
