'use strict';
// ===== R: the classic three-lane ruleset. The numbers were read from a classic custom map's script and unit tables
// (waves, creep growth, buildings, gold, experience, respawn, runes, buyback, glyph) and put into our own units:
// one of our distance units is about 31 of its units for speed and about 45 for the map and attack ranges.
// Names, look and layout drawing are ours; only the rules and proportions follow the classic map. =====
const RULE = {
  waveEvery: 30, firstWave: 3, siegeEvery: 7,           // a wave every 30 s, a siege engine with every 7th wave
  extraMelee: [999, 1999, 2999], extraRanged: [2699],   // one more melee creep after ~16, 33 and 50 minutes, one more ranged after 45
  upEvery: 450,                                         // lane creeps grow every 7.5 minutes
  creepSpeed: 9.6,
  creep: {
    // hp, damage, armor, range, attack time, size, gold [base, random extra], experience, growth per step [hp, damage]
    melee:   { hp: 550, dmg: 21,   armor: 2, range: 2,  atkCd: 1,   r: .85, gold: [38, 10], xp: 62, up: [10, 1] },
    ranged:  { hp: 300, dmg: 23.5, armor: 0, range: 11, atkCd: 1.1, r: .8,  gold: [43, 10], xp: 41, up: [10, 2] },
    siege:   { hp: 550, dmg: 40,   armor: 0, range: 15, atkCd: 2.7, r: 1.3, gold: [66, 14], xp: 88, up: [0, 0] },
    // what a lane sends once the enemy barracks of that kind on it are down
    smelee:  { hp: 700, dmg: 40,   armor: 3, range: 2,  atkCd: 1,   r: 1,   gold: [20, 8],  xp: 25, up: [19, 2] },
    sranged: { hp: 475, dmg: 41,   armor: 1, range: 11, atkCd: 1.1, r: .9,  gold: [20, 8],  xp: 25, up: [18, 3] },
  },
  passiveGold: 1, passiveEvery: .6,                     // one gold for everyone every 0.6 s
  startGold: 600,
  xpRange: 26,                                          // heroes this close share a dying unit's experience
  // experience a hero needs in all to reach level 2, 3 ... 25
  xpTotal: [200, 500, 900, 1400, 2000, 2600, 3200, 4400, 5400, 6000, 8200, 9000, 10400, 11900, 13500, 15200, 17000, 18900, 20900, 23000, 25200, 27500, 29900, 32400],
  maxLevel: 25, ultAt: [6, 11, 16],
  denyBelow: .5,                                        // an allied lane creep under half health may be finished off
  denyXp: .5,                                           // and then the enemy gets half its experience
  campEvery: 60,                                        // empty neutral camps fill again on the full minute
  runeEvery: 120, runeT: { haste: 22, dd: 45, regen: 30, invis: 45, shield: 30 },
  buybackCd: 420, glyphT: 5, glyphCd: 300,
  aegisT: 300, bossRespawn: [480, 660],
  tower: {   // per tier, as on the classic map; buildings also take less by the kind of attack (bldMul below)
    1: { hp: 1300, armor: 20, dmg: 110, atkCd: 1, gold: 150 },
    2: { hp: 1600, armor: 25, dmg: 130, atkCd: .95, gold: 180 },
    3: { hp: 1600, armor: 25, dmg: 130, atkCd: .95, gold: 210 },
    4: { hp: 1600, armor: 30, dmg: 130, atkCd: .95, gold: 240 },
  },
  rax: { melee: { hp: 1500, armor: 15, gold: 200 }, ranged: { hp: 1200, armor: 10, gold: 150 } },
  ancient: { hp: 4250, armor: 15 },
  // how much of a blow a building takes by who strikes it: fortified walls shrug off arrows, siege engines break them
  bldMul: { hero: .5, melee: .7, ranged: .35, siege: 1.5, other: .7 },
  // walls wear out, so that an even match still comes to an end: from this minute on every blow to a building does more
  wearFrom: 18, wearUp: .12, wearMax: 5,
};
const wallWear = () => clamp(1 + (gameT / 60 - RULE.wearFrom) * RULE.wearUp, 1, RULE.wearMax);
const xpNeed = l => l >= RULE.maxLevel ? 1e9 : RULE.xpTotal[l - 1] - (RULE.xpTotal[l - 2] || 0);
// experience for killing a hero of level L, shared by the heroes near it
const heroKillXp = L => L <= 5 ? [100, 120, 160, 220, 300][L - 1] : 300 + (L - 5) * 100;
const heroKillGold = L => 200 + 9 * L;
// ending somebody's run of 3 or more kills pays 60 gold per kill past two, up to 480
const streakEndGold = s => s >= 3 ? 60 * (Math.min(s, 10) - 2) : 0;
const deathGoldLoss = L => 30 * L;
const respawnTime = L => 3.8 * L + 5;
const buybackCost = h => Math.round(100 + h.level * h.level * 1.5 + gameT / 60 * 15);

// ---------- where the buildings stand ----------
// Read off the classic map's placed buildings (the lower-left side's) and put on our 240 grid at 0.0158 a unit
// (x, -y); the other side is the same layout turned through the centre, so a lane's index swaps top <-> bottom.
// Per lane: tower tiers 1-3, then the melee and the ranged barracks behind the third tower.
const SPOTS_RAW = [
  { lane: 0, t: [[-96.6, -24.8], [-96.6, 19.7], [-100.6, 67.2]], rax: [[-96.1, 70.8], [-105.2, 70.8]] },  // top: the long lane
  { lane: 1, t: [[-23.8, 28.8], [-55.1, 52.1], [-70.3, 78.4]], rax: [[-69.8, 83.9], [-76.8, 78.9]] },    // middle
  { lane: 2, t: [[78.4, 106.7], [-8.6, 105.7], [-59.2, 107.7]], rax: [[-63.7, 111.2], [-63.7, 103.1]] }, // bottom: the safe lane
];
const T4_RAW = [[-80.6, 96.3], [-88.3, 87.3]]; // the two towers at the ancient
let _spots = null;
function structureSpots() {
  if (_spots) return _spots;
  const out = [], P = (t, [x, z]) => ({ x: mk(t ? -x : x), z: mk(t ? -z : z) });
  for (let t = 0; t < 2; t++) {
    for (const S of SPOTS_RAW) {
      const lane = t ? 2 - S.lane : S.lane;
      S.t.forEach((p, i) => out.push({ team: t, kind: 'tower', tier: i + 1, lane, ...P(t, p), r: 2.4 }));
      S.rax.forEach((p, i) => out.push({ team: t, kind: 'rax', ranged: i === 1, lane, ...P(t, p), r: 3.4 }));
    }
    for (const p of T4_RAW) out.push({ team: t, kind: 'tower', tier: 4, lane: -1, ...P(t, p), r: 2.4 });
  }
  return (_spots = out);
}

// ---------- barracks ----------
function raxModel(team, ranged) {
  const g = new T.Group(), tc = TEAM_COL[team], key = (ranged ? 'archery_' : 'barracks_') + (team ? 'moon' : 'sun');
  g.add(mesh(GC('rxbase', () => G.cyl(3.6, 4, .4, 10)), M(team ? 0x6f7f92 : 0x9c8a66), 0, .2, 0));
  if (ASSETS.ok && ASSETS.props[key]) { const b = propClone(key, 5); b.position.y = .35; b.rotation.y = team ? Math.PI : 0; g.add(b); }
  else {
    const stone = team ? 0x8ea0b4 : 0xc2a878, roof = team ? 0x3d5675 : 0x8a4a22;
    g.add(mesh(G.box(5, 3.2, 4), M(stone), 0, 2, 0));
    const r = mesh(G.cone(3.6, 2.4, 4), M(roof), 0, 4.8, 0); r.rotation.y = Math.PI / 4; g.add(r);
  }
  const cr = mesh(GC('rxcr', () => new T.OctahedronGeometry(.55, 0)), E(tc, 2), 0, 7.4, 0, false); g.add(cr);
  const gl = glow(tc, 4.5, .6); gl.position.y = 7.4; g.add(gl);
  g.userData = { crystal: cr, glow: gl, top: 7.4 };
  return Toon.outline(g, 2);
}
// a lane sends super creeps of a kind once the enemy barracks of that kind on it are down
function laneSuper(team, lane, ranged) {
  return towersOf[1 - team].some(u => u.rax && u.lane === lane && u.ranged === ranged && !u.alive);
}

// ---------- glyph: every tower of the team shrugs off harm for a few seconds ----------
const glyphReady = [0, 0];
function useGlyph(team) {
  if (gameT < glyphReady[team] || over) return false;
  glyphReady[team] = gameT + RULE.glyphCd;
  glyphFx(team);
  if (isHostNet()) NET.ev.push(['gl', team]);
  return true;
}
function glyphFx(team) {
  glyphReady[team] = Math.max(glyphReady[team], gameT + RULE.glyphCd - 1);
  for (const u of towersOf[team]) if (u.alive && u.kind === 'tower') {
    u.invulnUntil = gameT + RULE.glyphT;
    ringFx(u.x, u.z, 4.5, 0x9fe8ff, RULE.glyphT, .25); burst(u.x, 6, u.z, 0x9fe8ff, 16, 6, .7);
  }
  if (player && player.team === team) { announce(t('glyph_on'), '#9fe8ff'); Snd.play('magic'); }
}
// bots press it when a tower of theirs is low and under fire
function botGlyph(team) {
  if (gameT < glyphReady[team]) return;
  const hit = towersOf[team].some(u => u.alive && u.kind === 'tower' && !u.rax && u.hp < u.maxHp * .3 && !u.invuln() && units.some(e => e.alive && e.team !== team && e.team < 2 && d2(e, u) < 20 * 20));
  if (hit) useGlyph(team);
}

// ---------- buyback ----------
function canBuyback(h) { return !!h && !h.alive && !over && gameT >= (h.buybackReady || 0) && h.gold >= buybackCost(h) && h.deadUntil - gameT > 3; }
function buyback(h) {
  if (!canBuyback(h)) return false;
  const c = buybackCost(h); h.gold -= c; h.buybackReady = gameT + RULE.buybackCd; h.deadUntil = gameT;
  feed(t('bb_feed', { name: h.name }), TEAM_CSS[h.team]);
  return true;
}

// ---------- runes: every two minutes a power rune at one river spot and a gold rune at the other ----------
const RUNE = {
  haste: { col: 0xff5a3a }, dd: { col: 0x4a8aff }, regen: { col: 0x5aff7a }, invis: { col: 0xb9a8ff }, shield: { col: 0xffd36a },
  bounty: { col: 0xffc24a },
};
// on the river a third of the way from the middle to each corner, as on the classic map
const RUNE_SPOTS = [{ x: mk(-30), z: mk(-27) }, { x: mk(30), z: mk(27) }];
const runes = [null, null];
let runeAt = 0;
function runeMesh(k) {
  if (HEADLESS) return null;
  const c = RUNE[k].col, g = new T.Group();
  g.add(new T.Mesh(GC('rune', () => new T.IcosahedronGeometry(.6, 0)), new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.6, roughness: .25, metalness: .2 })));
  g.add(glow(c, 3.6, .8));
  const ring = new T.Mesh(GC('runering', () => new T.RingGeometry(.9, 1.15, 28)), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; g.add(ring);
  scene.add(g); return g;
}
function runePut(i, k) {
  runeGone(i);
  const s = RUNE_SPOTS[i];
  runes[i] = { k, x: s.x, z: s.z, mesh: runeMesh(k) };
  if (isHostNet()) NET.ev.push(['rn', i, k]);
}
function runeGone(i) {
  const r = runes[i]; if (!r) return; runes[i] = null;
  if (r.mesh) scene.remove(r.mesh);
}
function runesTick() {
  if (gameT >= runeAt) {
    const first = runeAt === 0; runeAt = (Math.floor(gameT / RULE.runeEvery) + 1) * RULE.runeEvery;
    if (!first) {
      const keys = ['haste', 'dd', 'regen', 'invis', 'shield'], k = keys[Math.floor(Math.random() * keys.length)], p = Math.random() < .5 ? 0 : 1;
      runePut(p, k); runePut(1 - p, 'bounty');
    }
  }
  for (let i = 0; i < 2; i++) {
    const r = runes[i]; if (!r) continue;
    const h = units.find(u => u.kind === 'hero' && u.alive && (u.x - r.x) ** 2 + (u.z - r.z) ** 2 < 2.6 * 2.6);
    if (h) { runeGone(i); runeGive(h, r.k); if (isHostNet()) NET.ev.push(['rg', i, h.id, r.k]); }
  }
}
function runeGive(h, k) {
  const dur = RULE.runeT[k], until = gameT + (dur || 0);
  if (k === 'haste') { h.speedBuff = .65; h.speedBuffUntil = until; }
  else if (k === 'dd') { h.dmgBuff = 1; h.dmgBuffUntil = until; }
  else if (k === 'regen') h.runeRegenUntil = until;
  else if (k === 'invis') h.stealthUntil = until;
  else if (k === 'shield') { h.shieldHp = 300; h.shieldUntil = until; }
  else if (k === 'bounty') {
    const m = gameT / 60, g = Math.round(50 + 2 * m), x = Math.round(50 + 5 * m);
    giveGold(h, g, h.x, h.z); giveXp(h, x);
  }
  if (dur) { h.rune = k; h.runeUntil = until; }
  runeFx(h, k);
}
function runeFx(h, k) {
  const col = RUNE[k].col, css = '#' + col.toString(16).padStart(6, '0');
  ringFx(h.x, h.z, 3.2, col, .7); burst(h.x, 1.6, h.z, col, 22, 5, .8); Snd.play('magic', h);
  const txt = t('ru_' + k);
  if (h === player) announce(txt + ' · ' + t('rd2_' + k), css); else if (player && fowSees(player.team, h)) floatText(h.x, h.z, txt, css, .9);
}
// the healing rune: fast regeneration until full or until hurt by a hero or a tower
function runeRegenTick(h, dt) {
  if (!(gameT < (h.runeRegenUntil || 0))) return;
  if (h.lastHurtT > gameT - .2) { h.runeRegenUntil = 0; return; }
  h.hp = Math.min(h.maxHp, h.hp + h.maxHp * .06 * dt); h.mana = Math.min(h.maxMana, h.mana + h.maxMana * .06 * dt);
  if (h.hp >= h.maxHp && h.mana >= h.maxMana) h.runeRegenUntil = 0;
}
function runesDraw() {
  if (HEADLESS) return;
  const tt = performance.now() / 1000;
  for (const r of runes) {
    if (!r || !r.mesh) continue; const g = r.mesh;
    g.visible = !player || fowSees(player.team, r);
    g.position.set(r.x, gy(r.x, r.z) + .9 + Math.sin(tt * 2.2 + r.x) * .15, r.z);
    g.children[0].rotation.y = tt * 1.6; g.children[0].rotation.x = tt * .7;
  }
}
// bots grab a rune that is close and that no enemy hero is nearer to
function botRune(h) {
  if (h.botState === 'retreat' || h.botState === 'heal') return null;
  for (const r of runes) if (r && d2(h, r) < 30 * 30 && !units.some(e => e.alive && e.kind === 'hero' && e.team !== h.team && d2(e, r) < d2(h, r))) return r;
  return null;
}
function rulesReset() {
  runes.forEach((r, i) => runeGone(i)); runeAt = 0; glyphReady[0] = glyphReady[1] = 0;
}

// ---------- the player's glyph and buyback (online, the guest's versions of these send a command to the host) ----------
function playerGlyph() {
  if (!player || Modes.on) return;
  if (gameT < glyphReady[player.team]) { announce(t('glyph_cd', { s: Math.ceil(glyphReady[player.team] - gameT) }), '#ccc'); return; }
  useGlyph(player.team);
}
function playerBuyback() { if (player && buyback(player)) announce(t('bb_done'), '#ffd36a'); }
// HUD: the glyph's cooldown on its button by the minimap, and the buyback button while dead
function rulesHud(h) {
  const gb = $('glyphBtn');
  if (gb) { const cd = Math.max(0, glyphReady[h.team] - gameT); gb.classList.toggle('cd', cd > 0); $('glyphT').textContent = cd > 0 ? Math.ceil(cd) : ''; }
  const bb = $('bbBtn'); if (!bb) return;
  const show = !Modes.on && !h.alive && h.deadUntil - gameT > 3 && !over;
  bb.hidden = !show; if (!show) return;
  const c = buybackCost(h), wait = Math.max(0, (h.buybackReady || 0) - gameT);
  bb.disabled = h.gold < c || wait > 0;
  bb.textContent = wait > 0 ? t('bb_wait', { s: Math.ceil(wait) }) : t('bb_btn', { g: c });
}
{
  const gb = document.getElementById('glyphBtn'), bb = document.getElementById('bbBtn');
  if (gb) gb.addEventListener('click', e => { e.stopPropagation(); playerGlyph(); });
  if (bb) bb.addEventListener('click', e => { e.stopPropagation(); playerBuyback(); });
}
