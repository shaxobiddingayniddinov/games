'use strict';
// ===== the heads of the bots in the main 5v5 (the small modes have their own, in RULES[mode].bot) =====
// Every bot weighs the fight around it before it joins in: it backs off from one it would lose, steps out from under a
// tower that has picked it, sidesteps spells, keeps its distance with a bow. Above them each side has a simple plan,
// made once a second: who runs to defend a building, who helps an ally in a fight, when everyone pushes one lane.
// diff.iq (0..1) is how much of this the enemy side does; the player's own side always plays at BOT_AI.ally.
const BOT_AI = {
  ally: .8,
  sight: 22,          // how far round itself a bot counts friends and foes
  lose: .72,          // it backs off below this ratio of its side's strength to theirs
  join: .88,          // it starts a fight on a hero above this one
  helpR: 48,          // how far it runs to an ally in trouble
  defR: 150,          // ... and to a building under attack
  pushFrom: 480,      // seconds: before this everyone keeps the own lane
  pushOn: 110, pushOff: 35,
  pushWon: 50,        // ... and straight after a won fight, at any time
  recall: 4,          // seconds of standing still to go home, the same as the player's
};
const botIq = h => h.team === 1 ? diff.iq ?? .8 : BOT_AI.ally;

// ---------- weighing a fight ----------
// two sides fight as (all hit points) × (all damage), so two against one is much more than twice as strong
function heroDps(u) { return u.curDmg() * asMult(u) / u.atkCd + (10 + u.level * 6) * (u.mana > u.maxMana * .25 ? 1 : .35); }
function sidePower(list, tower) {
  let hp = 0, dps = tower ? tower.dmg / tower.atkCd : 0;
  for (const u of list) { const a = u.curArmor(); hp += u.hp / (1 - Math.min(.6, a * .06 / (1 + Math.abs(a) * .06))); dps += heroDps(u); }
  return hp * dps;
}
const guardOf = (team, p, r) => towersOf[team].find(t => t.alive && t.kind === 'tower' && !t.rax && d2(t, p) < (t.range + r) ** 2);
// above 1: the bot's side is the stronger one here
function fightRatio(h, foes, pals) {
  if (!foes.length) return 9;
  const mid = foes[0], mine = pals.filter(u => d2(u, h) < 15 * 15 || d2(u, mid) < 13 * 13);
  const theirs = sidePower(foes, guardOf(1 - h.team, h, 3)); if (theirs <= 0) return 9;
  return Math.sqrt(sidePower([h, ...mine], guardOf(h.team, mid, 2)) / theirs);
}

// how many seconds the bot would last if everyone who can reach it now went for it
function timeToDie(h, foes) {
  let dps = 0;
  for (const u of foes) if (d2(u, h) < (u.range + 7) ** 2) dps += heroDps(u) * .7;
  const tw = guardOf(1 - h.team, h, 1); if (tw && tw.target === h) dps += tw.dmg / tw.atkCd;
  for (const u of units) if (u.target === h && u.alive && u.kind !== 'hero' && u.kind !== 'tower' && u.team !== h.team) dps += u.dmg / u.atkCd;
  const a = h.curArmor(); return h.hp / (1 - Math.min(.6, a * .06 / (1 + Math.abs(a) * .06))) / Math.max(1, dps);
}

// ---------- the side's plan ----------
const TEAM_PLAN = [0, 1].map(() => ({ next: 0, push: -1, until: 0, rest: 0, hold: null, holdLane: -1, ahead: 0 }));
// the lane where the enemy's soldiers have come the closest to the base, and how far they still have to go (0..1)
function threatLane(tm, skip) {
  let best = { i: -1, left: 1 };
  LANES.forEach((l, i) => {
    if (i === skip) return;
    for (const u of units) if (u.kind === 'creep' && u.alive && u.team !== tm && u.lane === i && u.s != null) { const left = (tm ? l.L - u.s : u.s) / l.L; if (left < best.left) best = { i, left }; }
  });
  return best;
}
function teamPlan(tm) {
  const P = TEAM_PLAN[tm]; if (gameT < P.next) return; P.next = gameT + 1;
  const heroes = units.filter(u => u.kind === 'hero' && u.team === tm && u.alive), foes = units.filter(u => u.kind === 'hero' && u.team !== tm && u.alive && !stealthed(u, tm) && fowSees(tm, u));
  const bots = heroes.filter(u => !u.remote && (!u.isPlayer || autopilot)), iq = tm === 1 ? diff.iq ?? .8 : BOT_AI.ally;
  for (const h of bots) if (h.duty && (gameT > h.duty.until || (h.duty.u && !h.duty.u.alive))) h.duty = null;
  const free = need => bots.filter(h => h.botState === 'lane' && h.hp > h.maxHp * need && !h.duty);
  // a building that is losing hit points to enemy heroes: as many go as there are attackers, one more for the base
  for (const b of towersOf[tm]) {
    if (!b.alive || b.invuln()) continue;
    if (b.hp < (b._hpSeen ?? b.maxHp) - 1) b._hurtT = gameT;
    b._hpSeen = b.hp;
    if (gameT - (b._hurtT ?? -99) > 4) continue;
    const base = b.kind === 'toj' || b.rax || b.tier >= 3, at = foes.filter(u => d2(u, b) < 24 * 24).length; if (!at && !base) continue;
    let need = Math.max(1, at) + (base ? 1 : 0) - heroes.filter(u => d2(u, b) < 26 * 26 || (u.duty && u.duty.b === b)).length;
    const come = free(.45).filter(h => base || d2(h, b) < BOT_AI.defR ** 2).sort((x, y) => d2(x, b) - d2(y, b));
    for (const h of come) {
      if (need-- <= 0) break;
      if (Math.random() < iq) h.duty = { b, x: b.x + (BASE[tm].x - b.x) * .06, z: b.z + (BASE[tm].z - b.z) * .06, home: base, until: gameT + 14 };
    }
  }
  // an ally in a fight: whoever is close enough to matter joins, if that makes the fight even or better
  for (const a of heroes) {
    if (!a.lastHeroHitT || gameT - a.lastHeroHitT > 1.5) continue;
    const at = foes.filter(u => d2(u, a) < 18 * 18); if (!at.length) continue;
    const there = heroes.filter(u => d2(u, a) < 18 * 18); if (there.length > at.length + 1) continue;
    const h = free(.5).filter(u => !there.includes(u) && d2(u, a) < BOT_AI.helpR ** 2).sort((x, y) => d2(x, a) - d2(y, a))[0];
    if (h && Math.random() < iq && sidePower([...there, h]) > sidePower(at) * .7) h.duty = { u: a, until: gameT + 7 };
  }
  // a hurt enemy hero caught alone away from its towers is worth a short hunt
  for (const e of foes) {
    if (e.hp > e.maxHp * .45 || guardOf(1 - tm, e, 6) || foes.some(u => u !== e && d2(u, e) < 16 * 16)) continue;
    const h = free(.55).filter(u => d2(u, e) < 34 * 34).sort((x, y) => d2(x, e) - d2(y, e))[0];
    if (h && Math.random() < iq) h.duty = { u: e, until: gameT + 6 };
  }
  // later in the match the side goes down one lane together, then spreads out again to earn
  const baseHit = towersOf[tm].some(b => b.alive && (b.kind === 'toj' || b.rax || b.tier >= 3) && gameT - (b._hurtT ?? -99) < 3 && foes.filter(u => d2(u, b) < 26 * 26).length >= 2);
  if (P.push >= 0 && (gameT > P.until || heroes.length < 3 || baseHit)) { P.push = -1; P.rest = gameT + (baseHit ? 12 : gameT > 900 ? BOT_AI.pushOff * .5 : BOT_AI.pushOff); }
  const theirsAlive = units.filter(u => u.kind === 'hero' && u.team !== tm && u.alive).length;
  const ahead = P.ahead = heroes.length - theirsAlive;
  if (P.push >= 0 && ahead >= 2) P.until = Math.max(P.until, gameT + 15);     // it goes on for as long as they are short of heroes
  if (P.push < 0 && Math.random() < iq * .5 && ((gameT > BOT_AI.pushFrom && gameT > P.rest && heroes.length >= 4 && ahead >= 0) || (gameT > 240 && heroes.length >= 3 && ahead >= 2))) {
    P.until = gameT + (ahead >= 2 ? BOT_AI.pushWon : BOT_AI.pushOn); P.push = pushLane(tm, heroes);
  }
  // one of them stays behind and holds the lane that is in the most danger
  P.hold = null;
  if (P.push >= 0 && bots.length >= 3) {
    const th = threatLane(tm, P.push); if (th.i >= 0 && th.left < .45) { P.holdLane = th.i; const at = laneAt(LANES[th.i], tm ? LANES[th.i].L * (1 - th.left) : LANES[th.i].L * th.left); P.hold = bots.filter(h => h.botState === 'lane').sort((x, y) => d2(x, at) - d2(y, at))[0] || null; }
  }
}
// with the player when there is one on the field, else where the enemy's next building is the weakest
function pushLane(tm, heroes) {
  const pl = heroes.find(u => (u.isPlayer && !autopilot) || u.remote);
  if (pl && d2(pl, FOUNT[tm]) > 40 * 40) {
    const at = LANES.map((l, i) => ({ i, d: laneProj(l, pl.x, pl.z).d })).sort((a, b) => a.d - b.d)[0];
    if (at.d < 22) return at.i;
  }
  return [0, 1, 2].map(i => {
    const left = towersOf[1 - tm].filter(t => t.alive && t.lane === i);
    return { i, v: left.length * 10 + (left.length ? Math.min(...left.map(t => t.hp / t.maxHp)) * 6 : 0) + rand(0, 4) };
  }).sort((a, b) => a.v - b.v)[0].i;
}

// ---------- small moves ----------
function awayFrom(h, p, len) { const dx = h.x - p.x, dz = h.z - p.z, l = Math.hypot(dx, dz) || 1; setGoal(h, h.x + dx / l * len, h.z + dz / l * len, true); }
function escapeCast(h, x, z) { return abOf(h).some((a, i) => a.use === 'escape' && castAbility(h, i, x, z)); }
// a straight flying spell on its way to the bot: one step to the nearer side
function dodge(h) {
  if (h.swing && !h.swing.hit && h.hp > h.maxHp * .6) return false;
  for (const p of projs) {
    if (p.kind !== 'l' || !p.src || p.src.team === h.team || p.src.kind !== 'hero' || p.dodged === h) continue;
    const rx = h.x - p.x, rz = h.z - p.z, along = rx * p.dx + rz * p.dz, side = rx * p.dz - rz * p.dx;
    if (along < 1 || along > Math.min(18, p.max - p.travel + 2) || Math.abs(side) > h.r + p.w + .4) continue;
    p.dodged = h; if (Math.random() > botIq(h) * .6) continue;       // one try for each spell
    const s = side >= 0 ? 1 : -1, len = h.r + p.w + 1.6 - Math.abs(side);
    h.target = null; setGoal(h, h.x + p.dz * s * len, h.z - p.dx * s * len, true); h.think = .22; return true;
  }
  return false;
}
// going home: stand still for a few seconds out of everyone's reach, as the player's recall does
function botRecall(h, foes) {
  const f = FOUNT[h.team], safe = !foes.length && gameT - (h.lastHurtT ?? -99) > 4.5 && gameT - (h.sawFoeT ?? -99) > 3 && d2(h, f) > 60 * 60;
  if (!safe || (h.rec && (h.hp < h.rec.hp - 1 || d2(h, h.rec) > 1))) { h.rec = null; return false; }
  if (!h.rec) { h.rec = { until: gameT + BOT_AI.recall, hp: h.hp, x: h.x, z: h.z }; if (!player || !isHiddenFrom(h, player.team)) ringFx(h.x, h.z, 3, TEAM_COL[h.team], BOT_AI.recall); }
  h.target = null; stopMove(h);
  if (gameT >= h.rec.until) { h.rec = null; h.x = f.x + rand(-3, 3); h.z = f.z + rand(-3, 3); }
  return true;
}
// neutral guards near the lane, for when nothing walks down it
function campFor(h) {
  const most = h.level < 4 ? 1 : h.level < 7 ? 2 : h.level < 11 ? 3 : 4;
  let best = null, bd = 32 * 32;
  for (const c of CAMPS) {
    if (c.boss || c.tier > most || !c.units || !c.units.some(u => u.alive)) continue;
    const d = d2(h, c); if (d >= bd || d2(c, BASE[h.team]) > d2(c, BASE[1 - h.team]) * 1.4) continue;
    bd = d; best = c;
  }
  return best;
}

// ---------- one bot's turn to think ----------
function towerS(t, l) { return t._s ?? (t._s = laneProj(l, t.x, t.z).s); }
function botThink(h) {
  teamPlan(h.team);
  const tm = h.team, dir = tm ? -1 : 1, hpP = h.hp / h.maxHp, f = FOUNT[tm], iq = botIq(h), P = TEAM_PLAN[tm], R2 = BOT_AI.sight ** 2;
  const foes = units.filter(u => u.kind === 'hero' && u.alive && u.team !== tm && !stealthed(u, tm) && fowSees(tm, u) && d2(u, h) < R2).sort((a, b) => d2(a, h) - d2(b, h));
  const pals = units.filter(u => u.kind === 'hero' && u.alive && u.team === tm && u !== h && d2(u, h) < R2);
  const R = fightRatio(h, foes, pals), close = foes[0], cd = close ? Math.sqrt(d2(close, h)) : 99;
  const nextItem = ITEM[(BOT_BUILD[h.hid] || [])[h.buildIdx]];
  botItems(h, foes, pals); if (close) h.sawFoeT = gameT;
  // a hero who keeps dying grows careful
  const wary = clamp((h.de - h.k - h.as * .3 - 2) * .025, 0, .15);
  if (h.botState === 'lane') {
    // it goes while it can still get away: by the seconds it has left, not only by the share of its hit points
    const left = timeToDie(h, foes), wins = close && R > 1.3 && close.hp / close.maxHp < hpP;
    if (hpP < .3 + wary || (hpP < .55 + wary && close && R < 1.05) || (hpP < .75 && left < 3 + wary * 8 && !wins) || (h.mana < h.maxMana * .12 && hpP < .6)) h.botState = 'retreat';
    else if (nextItem && h.items.length < INV_MAX && h.gold >= buyPlan(h, nextItem).cost + 350 && !foes.length && hpP < .85 && P.push < 0) h.botState = 'retreat';
    if (h.botState === 'retreat') h.duty = null;
  }
  if (h.botState === 'retreat' || h.botState === 'heal') {
    h.target = null;
    if (cd < 10) {
      escapeCast(h, f.x, f.z);
      if (h.hid === 'temirqal' && cd < 7) castAbility(h, 1, h.x, h.z);
      if (R > .45) botCast(h, foes, R);                    // a last spell at the one who runs after it
    }
    if (d2(h, f) < 10 * 10) { h.rec = null; h.botState = 'heal'; botShop(h); stopMove(h); if (hpP > .93 && h.mana > h.maxMana * .75) h.botState = 'lane'; }
    else if (!botRecall(h, foes)) setGoal(h, f.x, f.z);
    return;
  }
  if (dodge(h)) { h.rec = null; return; }
  // the tower has picked this hero: out of its reach, unless the enemy in front falls first
  const tw = guardOf(1 - tm, h, 2.5), brave = P.push >= 0 && P.hold !== h && h.level >= 8 && hpP > .5 && ((pals.length >= 2 && R > 1.3) || (pals.length >= 1 && P.ahead >= 2 && !foes.length));
  if (tw && tw.target === h && !(brave && tw.hp < tw.maxHp * .3) && !(close && cd < h.range + 3 && close.hp < heroDps(h) * 1.2 && hpP > .5)) { h.target = null; awayFrom(h, tw, 9); if (close) botCast(h, foes, R); return; }
  const D = h.duty && gameT < h.duty.until ? h.duty : null;
  // a fight that would be lost: back along the lane, still casting
  if (close && cd < Math.max(close.range, 6) + 7 && R < BOT_AI.lose + wary && Math.random() < iq + .15 && !(D && D.home)) {
    botCast(h, foes, R); h.target = null;
    if (R < .5 && cd < 7 && hpP < .6) escapeCast(h, f.x, f.z);
    const back = d2(h, f), pal = pals.filter(u => d2(u, f) < back).sort((a, b) => d2(a, h) - d2(b, h))[0];
    const own = towersOf[tm].filter(t => t.alive && t.kind === 'tower' && !t.rax && d2(t, f) < back + 100).sort((a, b) => d2(a, h) - d2(b, h))[0];
    const to = pal && d2(pal, h) > 36 ? pal : own && d2(own, h) > 25 ? own : f;
    setGoal(h, to.x, to.z); return;
  }
  // called away: to a building, to an ally, after a hurt enemy
  if (D) {
    const to = D.u || D;
    if (D.home && d2(h, to) > 90 * 90 && d2(h, f) > 90 * 90 && botRecall(h, foes)) return;
    if (d2(h, to) > (D.u ? 11 * 11 : 14 * 14) && cd > h.range + 8) { h.target = null; setGoal(h, to.x, to.z); return; }
  }
  h.rec = null;
  // a rune close by that no enemy hero is nearer to
  const rn = !foes.length && !D && botRune(h); if (rn) { h.target = null; setGoal(h, rn.x, rn.z); return; }
  // ---- the lane's front ----
  const lane = P.hold === h ? P.holdLane : P.push >= 0 && (h.level >= 5 || P.push === h.lane) ? P.push : h.lane, l = LANES[lane];
  let fs = null, wave = false;
  for (const u of units) if (u.kind === 'creep' && u.alive && u.team === tm && u.lane === lane && u.s != null) { if (fs === null || dir * u.s > dir * fs) fs = u.s; if (d2(u, h) < 45 * 45) wave = true; }
  const own = towersOf[tm].filter(t => t.alive && t.lane === lane && !t.rax); let safe = tm ? l.L - 6 : 6; for (const t of own) { const s = towerS(t, l); if (dir * s > dir * safe) safe = s; }
  if (fs === null || dir * fs < dir * safe) fs = safe + dir * 3;
  let goTo = null, want = fs - dir * ((h.melee ? 2 : 7) + (R < 1 ? 5 : 0));
  const et = towersOf[1 - tm].filter(t => t.alive && t.lane === lane && !t.rax).sort((a, b) => dir * (towerS(a, l) - towerS(b, l)))[0];
  const tanks = (et ? units.filter(u => u.kind === 'creep' && u.alive && u.team === tm && d2(u, et) < 15 * 15).length : 0) + (brave ? 2 : 0);
  // before a standing tower: wait for the soldiers, and on a common push for the others too
  if (et) { const es = towerS(et, l), alone = P.push >= 0 && P.hold !== h && pals.length < 2; if ((!tanks || alone) && dir * want > dir * (es - dir * 21)) want = es - dir * 21; }
  // a group that has already broken through keeps its ground instead of walking back to meet the next wave
  if (P.push >= 0 && P.hold !== h && pals.length >= 2 && hpP > .5 && R > 1.2) {
    const me = laneProj(l, h.x, h.z); if (me.d < 14 && dir * me.s > dir * want) want = brave || !et || dir * me.s < dir * (towerS(et, l) - dir * 21) ? me.s : want;
    if (brave) { const next = units.filter(u => u.alive && u.isBld && u.kind !== 'fount' && u.team !== tm && !u.invuln() && d2(u, h) < 60 * 60 && (u.lane === lane || u.lane === -1 || u.kind === 'toj')).sort((a, b) => d2(a, h) - d2(b, h))[0]; if (next && me.d < 20) goTo = next; }
  }
  // ---- what to hit ----
  const atkRange = h.range + h.r + 2, unsafe = t => et && d2(t, et) < 19 * 19 && !tanks;
  let tgt = null;
  if (close) {
    // the softest enemy hero in reach, sooner one that a friend is already on
    const score = u => u.hp * (1 + u.curArmor() * .06) - (pals.some(p => p.target === u) ? u.maxHp * .25 : 0) + Math.sqrt(d2(u, h)) * 12;
    const u = foes.filter(u => d2(u, h) < (atkRange + 7) ** 2 && (!unsafe(u) || (u.hp < heroDps(h) * 1.5 && hpP > .5))).sort((a, b) => score(a) - score(b))[0];
    if (u && (R >= BOT_AI.join + wary || u.hp < heroDps(h) * 2)) tgt = u;
  }
  if (!tgt) {
    let bv = 1e9;
    for (const u of units) {
      if (!u.alive || u.team === tm || u.kind !== 'creep' || d2(u, h) > (atkRange + 7) ** 2 || unsafe(u)) continue;
      const lh = u.hp <= h.curDmg() * 1.25 ? -1000 : 0, v = lh + u.hp * .2 + Math.sqrt(d2(u, h));
      if (v < bv) { bv = v; tgt = u; }
    }
  }
  if (!tgt || (tgt.kind === 'creep' && tanks >= 2 && (R > 1.2 || !foes.length) && tgt.hp > h.curDmg() * 1.25)) {
    const bld = units.filter(u => u.alive && u.isBld && u.kind !== 'fount' && u.team !== tm && !u.invuln() && d2(u, h) < 26 * 26).sort((a, b) => d2(a, h) - d2(b, h))[0];
    if (bld && R > .8 && (brave || units.some(u => u.kind === 'creep' && u.alive && u.team === tm && d2(u, bld) < 14 * 14) || bld.target !== h && (bld.kind !== 'tower' || bld.rax) || hpP > .8 && bld.hp < bld.maxHp * .2)) tgt = bld;
  }
  if (!tgt && !foes.length) tgt = bossTargetFor(h, pals, hpP);
  botCast(h, foes, R);
  // a bow keeps its distance from a sword between two shots
  if (tgt && tgt.kind === 'hero' && !h.melee && close.melee && cd < 5.5 && h.atkT > .3 && !(h.swing && !h.swing.hit) && Math.random() < iq) { h.target = null; awayFrom(h, close, 4.5); return; }
  if (tgt) { h.target = tgt; return; }
  h.target = null;
  if (!foes.length && !D && P.push < 0 && hpP > .6 && h.level >= 2 && !wave) {
    const c = campFor(h);
    if (c) { const g = c.units.filter(u => u.alive).sort((a, b) => a.hp - b.hp)[0]; if (d2(h, g) < 12 * 12 && fowSees(tm, g)) h.target = g; else setGoal(h, c.x, c.z); return; }
  }
  const atEnd = tm ? want <= 2 : want >= l.L - 2, p = goTo || (atEnd ? BASE[1 - tm] : laneAt(l, want)), off = (h.id % 3 - 1) * 2;
  setGoal(h, p.x + off, p.z + off);
}

// ---------- spells ----------
// where a walking target will be when a spell thrown now gets there
function aimAhead(h, u, iq) {
  const p = u.path && u.path[0]; if (!p || !u.moving) return [u.x, u.z];
  const dx = p.x - u.x, dz = p.z - u.z, l = Math.hypot(dx, dz) || 1, run = Math.min(l, u.curSpeed() * (Math.sqrt(d2(u, h)) / 38 + .25) * iq);
  return [u.x + dx / l * run, u.z + dz / l * run];
}
function botCast(h, foes, R = 1) {
  const castP = h.team === 1 ? diff.cast : .7; if (Math.random() > castP) return;
  const ab = abOf(h), iq = botIq(h);
  for (const i of [3, 0, 2, 1]) {
    const a = ab[i]; if (abLevel(h, i) <= 0 || h.cds[i] > 0 || h.mana < a.mana || a.use === 'escape') continue;
    // a healing or protecting spell goes to the most hurt allied hero in reach, the bot itself included
    if (a.use === 'heal') { const r = (a.range || 30) * .9, al = allyHeroesIn(h.team, h.x, h.z, r).filter(u => u.hp < u.maxHp * .6).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0]; if (al && castAbility(h, i, al.x, al.z)) return; continue; }
    const reach = a.range ? (a.aim === 'self' ? a.range * .85 : a.range * .9) : h.range + 4;
    const tg = foes.filter(u => d2(u, h) < reach * reach).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0];
    if (tg) {
      if (i === 3 && !(tg.hp < tg.maxHp * .7 || foes.length >= 2)) continue;
      if (a.use === 'engage' && (R < BOT_AI.join || h.hp < h.maxHp * .4) && tg.hp > heroDps(h) * 1.5) continue;    // no jumping into a fight that is lost
      const [tx, tz] = aimAhead(h, tg, iq);
      if (castAbility(h, i, tx, tz)) return;
    }
    if (a.use === 'dmg' && i !== 3 && h.mana > h.maxMana * .55) {
      const cr = units.filter(u => u.alive && u.kind === 'creep' && u.team !== h.team && d2(u, h) < reach * reach);
      for (const c of cr) { if (cr.filter(o => d2(o, c) < 25).length >= 3) { if (castAbility(h, i, c.x, c.z)) return; break; } }
    }
  }
}
function botShop(h) { itemBotShop(h); }
