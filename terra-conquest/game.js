/* Terra Conquest - territory strategy game (original implementation) */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rand = (a, b) => a + Math.random() * (b - a);
const PORTAL = window.GAME_PORTAL || 'none', ASSET = window.GAME_ASSETS || 'assets/';
const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(n >= 1e4 ? 0 : 1) + 'K' : String(Math.floor(n));

/* ================= Save ================= */
const SKEY = 'terra_conquest_v1';
const save = { name: 'Commander', diff: 1, map: 'continents', bots: 24, sound: 1, music: 1, wins: 0, games: 0, best: 0 };
try { Object.assign(save, JSON.parse(localStorage.getItem(SKEY) || '{}')); } catch (e) {}
const persist = () => { try { localStorage.setItem(SKEY, JSON.stringify(save)); } catch (e) {} };

/* ================= Audio ================= */
const SFX = ['ui', 'confirm', 'whoosh', 'dash', 'explode', 'big_kill', 'impact', 'thud', 'level_up', 'revive', 'downed', 'coin', 'gem', 'hurt', 'boss', 'shatter', 'blaster', 'land'];
let AC = null, sfxBus, musicBus, muted = false, musicSrc = null; const BUF = {}, RAW = {};
function applyVol() { if (!AC) return; sfxBus.gain.value = save.sound && !muted ? 1 : 0; musicBus.gain.value = save.music && !muted ? .25 : 0; }
function setMuted(v) { muted = v; applyVol(); }
function decode(k) { if (!AC || BUF[k]) return; AC.decodeAudioData(RAW[k].slice(0), b => { BUF[k] = b; if (k === 'music') startMusic(); }, () => {}); }
function ensureAudio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); const c = AC.createDynamicsCompressor(); c.connect(AC.destination); sfxBus = AC.createGain(); sfxBus.connect(c); musicBus = AC.createGain(); musicBus.connect(AC.destination); for (const k in RAW) decode(k); } catch (e) { AC = null; return; } }
  if (AC.state === 'suspended') AC.resume(); applyVol(); startMusic();
}
function startMusic() { if (!AC || musicSrc || !BUF.music) return; musicSrc = AC.createBufferSource(); musicSrc.buffer = BUF.music; musicSrc.loop = true; musicSrc.connect(musicBus); musicSrc.start(); }
const thr = {};
function play(n, vol = 1, rate = 1, gap = 0) { if (!AC || !save.sound || muted || !BUF[n]) return; const t = performance.now(); if (gap && (thr[n] || 0) + gap > t) return; thr[n] = t; const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = BUF[n]; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); g.connect(sfxBus); s.start(); }
function loadAudio() { return Promise.all([...SFX.map(n => fetch(ASSET + 'sfx/' + n + '.mp3').then(r => r.ok ? r.arrayBuffer() : null).then(a => { if (a) { RAW[n] = a; decode(n); } }).catch(() => {})), fetch(ASSET + 'music.mp3').then(r => r.ok ? r.arrayBuffer() : null).then(a => { if (a) { RAW.music = a; decode('music'); } }).catch(() => {})]); }

/* ================= Ads ================= */
function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
const Ads = {
  type: 'none', sdk: null,
  async init() { if (PORTAL === 'none' || location.protocol === 'file:') return; try {
    if (PORTAL === 'crazygames') { await loadScript('https://sdk.crazygames.com/crazygames-sdk-v3.js'); await window.CrazyGames.SDK.init(); this.sdk = window.CrazyGames.SDK; this.type = 'cg'; }
    else if (PORTAL === 'poki') { await loadScript('https://game-cdn.poki.com/scripts/v2/poki-sdk.js'); await window.PokiSDK.init(); this.sdk = window.PokiSDK; this.type = 'poki'; } } catch (e) { this.type = 'none'; } },
  loaded() { try { if (this.type === 'cg') this.sdk.game.loadingStop(); if (this.type === 'poki') this.sdk.gameLoadingFinished(); } catch (e) {} },
  start() {window.__prPlay&&window.__prPlay(); try { if (this.type === 'cg') this.sdk.game.gameplayStart(); if (this.type === 'poki') this.sdk.gameplayStart(); } catch (e) {} },
  stop() { try { if (this.type === 'cg') this.sdk.game.gameplayStop(); if (this.type === 'poki') this.sdk.gameplayStop(); } catch (e) {} },
  happy() { try { if (this.type === 'cg') this.sdk.game.happytime(); } catch (e) {} },
  midgame() { return new Promise(res => { const d = () => { setMuted(false); res(); }; try { if (this.type === 'cg') this.sdk.ad.requestAd('midgame', { adStarted: () => setMuted(true), adFinished: d, adError: d }); else if (this.type === 'poki') this.sdk.commercialBreak(() => setMuted(true)).then(d, d); else d(); } catch (e) { d(); } }); }
};

/* ================= Map generation ================= */
let MW = 480, MH = 300, NT = MW * MH;
const TER = { DEEP: 0, SHALLOW: 1, SAND: 2, PLAIN: 3, FOREST: 4, HILL: 5, MOUNT: 6, SNOW: 7 };
const TCOST = [9, 9, 1, 1, 1.45, 1.9, 2.8, 3.4];
const TNAME = ['Ocean', 'Sea', 'Beach', 'Plains', 'Forest', 'Hills', 'Mountains', 'Peaks'];
let terrain = new Uint8Array(NT), height = new Float32Array(NT), landCount = 0;
const isLand = i => terrain[i] >= 2;
function hash2(x, y, s) { let h = (x * 374761393 + y * 668265263 + s * 2246822519) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi, s), b = hash2(xi + 1, yi, s), c = hash2(xi, yi + 1, s), d = hash2(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function fbm(x, y, s, oct) { let t = 0, a = .5, f = 1, n = 0; for (let o = 0; o < oct; o++) { t += vnoise(x * f, y * f, s + o * 17) * a; n += a; a *= .5; f *= 2.03; } return t / n; }
function genMap(style, seed) {
  const sc = style === 'archipelago' ? 1 / 38 : 1 / 70, landFrac = style === 'archipelago' ? .33 : style === 'pangaea' ? .5 : .43;
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    let h = fbm(x * sc, y * sc, seed, 6);
    const nx = x / MW * 2 - 1, ny = y / MH * 2 - 1, edge = Math.max(Math.abs(nx), Math.abs(ny));
    if (style === 'pangaea') h = h * .7 + (1 - Math.hypot(nx * .9, ny)) * .45;
    else if (style === 'continents') h = h * .85 + (fbm(x / 160, y / 160, seed + 99, 3) - .5) * .5;
    h -= Math.max(0, edge - .82) * 1.8;
    height[y * MW + x] = h;
  }
  const sample = []; for (let i = 0; i < NT; i += 37) sample.push(height[i]); sample.sort((a, b) => a - b);
  const sea = sample[Math.floor(sample.length * (1 - landFrac))], top = sample[sample.length - 1];
  landCount = 0;
  for (let i = 0; i < NT; i++) {
    const h = height[i], x = i % MW, y = (i / MW) | 0;
    if (h < sea) { terrain[i] = h < sea - .045 ? TER.DEEP : TER.SHALLOW; continue; }
    const e = (h - sea) / (top - sea), m = fbm(x / 22, y / 22, seed + 7, 3);
    terrain[i] = e < .035 ? TER.SAND : e > .72 ? TER.SNOW : e > .55 ? TER.MOUNT : e > .4 ? TER.HILL : m > .56 ? TER.FOREST : TER.PLAIN;
    landCount++;
  }
  // remove tiny islands (< 25 tiles) so every landmass is meaningful
  const seen = new Uint8Array(NT), q = new Int32Array(NT);
  for (let i = 0; i < NT; i++) if (isLand(i) && !seen[i]) {
    let qh = 0, qt = 0; q[qt++] = i; seen[i] = 1; const comp = [];
    while (qh < qt) { const k = q[qh++]; comp.push(k); for (const n of nbr(k)) if (n >= 0 && isLand(n) && !seen[n]) { seen[n] = 1; q[qt++] = n; } }
    if (comp.length < 25) for (const k of comp) { terrain[k] = TER.SHALLOW; landCount--; }
  }
}
const NB = [0, 0, 0, 0];
function nbr(i) { const x = i % MW; NB[0] = x > 0 ? i - 1 : -1; NB[1] = x < MW - 1 ? i + 1 : -1; NB[2] = i >= MW ? i - MW : -1; NB[3] = i < NT - MW ? i + MW : -1; return NB; }

/* ================= Rendering buffers ================= */
const terrCanvas = document.createElement('canvas'); terrCanvas.width = MW; terrCanvas.height = MH; const tctx = terrCanvas.getContext('2d');
const ownCanvas = document.createElement('canvas'); ownCanvas.width = MW; ownCanvas.height = MH; const octx2 = ownCanvas.getContext('2d');
let ownImg = octx2.createImageData(MW, MH);
const TCOL = [[28, 92, 168], [52, 140, 210], [232, 214, 160], [128, 190, 92], [64, 132, 66], [150, 160, 100], [138, 128, 120], [240, 244, 250]];
function paintTerrain() {
  const img = tctx.createImageData(MW, MH), d = img.data;
  for (let i = 0; i < NT; i++) {
    const t = terrain[i], c = TCOL[t], x = i % MW, y = (i / MW) | 0;
    let sh = 1;
    if (t >= 2) { const a = height[Math.max(0, i - MW - 1)], b = height[Math.min(NT - 1, i + MW + 1)]; sh = clamp(1 + (a - b) * 14, .72, 1.22); }
    else { const n = vnoise(x / 6, y / 6, 3) * .12; sh = .92 + n + (t === 1 ? .04 : 0); }
    const g = (hash2(x, y, 5) - .5) * 8;
    d[i * 4] = clamp(c[0] * sh + g, 0, 255); d[i * 4 + 1] = clamp(c[1] * sh + g, 0, 255); d[i * 4 + 2] = clamp(c[2] * sh + g, 0, 255); d[i * 4 + 3] = 255;
    if (t === TER.SHALLOW) { for (const n of nbr(i)) if (n >= 0 && isLand(n)) { d[i * 4] = 92; d[i * 4 + 1] = 178; d[i * 4 + 2] = 228; break; } }
  }
  tctx.putImageData(img, 0, 0);
}

/* ================= Game state ================= */
const NAMES = ['Avaloria', 'Zerath', 'Kordia', 'Valmora', 'Ostrakan', 'Belgrava', 'Nordheim', 'Solmara', 'Tyrhan', 'Quessa', 'Drakmoor', 'Elvenreach', 'Mirovia', 'Ashkara', 'Pyronia', 'Glacia', 'Verdantia', 'Rubinia', 'Kaskadia', 'Umbra', 'Lumeria', 'Thalor', 'Ironvale', 'Sundara', 'Corvalis', 'Hesperia', 'Zanthar', 'Morvane', 'Calidra', 'Oranthe', 'Brisca', 'Halvard', 'Jorvik', 'Nimbra', 'Pallas', 'Rhovan', 'Selvane', 'Tarsis', 'Ysmir', 'Garnok'];
const BTYPES = {
  city: { name: 'City', icon: '🏙️', base: 260, grow: 1.55, desc: '+Max troops, +gold' },
  port: { name: 'Port', icon: '⚓', base: 420, grow: 1.6, desc: '+Gold, faster boats', coast: true },
  defense: { name: 'Defense Post', icon: '🛡️', base: 160, grow: 1.35, desc: 'x2.2 defense nearby' },
  silo: { name: 'Missile Silo', icon: '🚀', base: 1600, grow: 1.8, desc: 'Launch nukes' },
  sam: { name: 'SAM Launcher', icon: '📡', base: 950, grow: 1.5, desc: 'Shoots down nukes' }
};
const NUKES = { atom: { name: 'Atom Bomb', icon: '☢️', cost: 2200, r: 9 }, hydro: { name: 'Hydrogen Bomb', icon: '💥', cost: 6500, r: 22 }, mirv: { name: 'MIRV', icon: '🎆', cost: 24000, r: 4 } }
const WARHEAD = { name: 'Warhead', r: 6 };
const nukeR = m => (m.type === 'warhead' ? WARHEAD : NUKES[m.type]).r;;
let owner = new Int16Array(NT), fallout = new Uint8Array(NT), bAt = new Int32Array(NT), defField = new Int16Array(NT), dirty = new Uint8Array(NT), dirtyList = [];
const G = { players: [], me: null, attacks: [], boats: [], missiles: [], fx: [], buildings: [], phase: 'menu', time: 0, prep: 0, tick: 0, log: [], winner: null, speed: 1 };

function makePlayer(id, name, hue, human) {
  const c = hsl(hue, human ? .85 : .62, human ? .52 : .5);
  return { id, name, color: c, human, alive: true, spawned: false, troops: 2600, gold: 120, tiles: 0, sx: 0, sy: 0, allies: new Set(), boats: 0,
    contacts: new Map(), coast: [], frontier: [], unclaimedAdj: 0, lastAI: rand(0, 1.5), aggro: rand(.35, .7), betrayedBy: new Set(), lastHitMe: -99, peak: 0, kills: 0, rank: 0,
    cnt: { city: 0, port: 0, defense: 0, silo: 0, sam: 0 }, war: 0, flag: null, persona: human ? 'Commander' : PERSONAS[Math.floor(Math.random() * PERSONAS.length)] };
}
const PERSONAS = ['Aggressive', 'Builder', 'Naval', 'Turtle', 'Balanced'];
const FLAGC = ['#ffffff', '#111827', '#e63946', '#f1c40f', '#2a9d8f', '#1d3557', '#f4a261', '#3a86ff', '#8338ec', '#06d6a0'];
function makeFlag(p) {
  const c = document.createElement('canvas'); c.width = 30; c.height = 20; const x = c.getContext('2d');
  const col = css(p.color), a = FLAGC[Math.floor(Math.random() * FLAGC.length)], b = FLAGC[Math.floor(Math.random() * FLAGC.length)], k = Math.floor(Math.random() * 7);
  x.fillStyle = col; x.fillRect(0, 0, 30, 20);
  if (k === 0) { x.fillStyle = a; x.fillRect(0, 0, 30, 7); x.fillStyle = b; x.fillRect(0, 13, 30, 7); }
  else if (k === 1) { x.fillStyle = a; x.fillRect(0, 0, 10, 20); x.fillStyle = b; x.fillRect(20, 0, 10, 20); }
  else if (k === 2) { x.fillStyle = a; x.fillRect(9, 0, 5, 20); x.fillRect(0, 8, 30, 5); }
  else if (k === 3) { x.fillStyle = a; x.beginPath(); x.moveTo(0, 0); x.lineTo(30, 20); x.lineTo(30, 0); x.fill(); }
  else if (k === 4) { x.fillStyle = a; x.beginPath(); x.arc(15, 10, 5.5, 0, 6.283); x.fill(); }
  else if (k === 5) { x.fillStyle = a; x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.6 : 6.5, an = i / 10 * 6.283 - Math.PI / 2; x.lineTo(15 + Math.cos(an) * r, 10 + Math.sin(an) * r); } x.fill(); }
  else { x.fillStyle = a; x.beginPath(); x.moveTo(0, 0); x.lineTo(13, 10); x.lineTo(0, 20); x.fill(); x.fillStyle = b; x.fillRect(13, 0, 17, 4); }
  x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 1; x.strokeRect(.5, .5, 29, 19);
  p.flag = c; p.flagUrl = c.toDataURL();
}
function emote(p, txt, from) { if (!p || !p.alive) return; G.bubbles = G.bubbles.filter(b => b.pid !== p.id); G.bubbles.push({ pid: p.id, txt, from, t: 0 }); }
function hsl(h, s, l) { const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return [f(0), f(8), f(4)]; }
const maxTroops = p => 1500 + p.tiles * 12 + p.cnt.city * 7000;
const goldRate = p => 4 + p.tiles * .022 + p.cnt.city * 9 + p.cnt.port * 15;
function troopRegen(p) { const m = maxTroops(p), r = p.troops / m, g = r < .42 ? .55 + r : 1.02 - (r - .42) * 1.65; return Math.max(0, m * .032 * clamp(g, .03, 1)); }
const allied = (a, b) => a && b && (a === b || a.allies.has(b.id));
const pl = id => id >= 0 ? G.players[id] : null;

function setOwner(i, pid) {
  const old = owner[i]; if (old === pid) return;
  const x = i % MW, y = (i / MW) | 0;
  if (old >= 0) { const p = G.players[old]; p.tiles--; p.sx -= x; p.sy -= y; }
  owner[i] = pid;
  if (pid >= 0) { const p = G.players[pid]; p.tiles++; p.sx += x; p.sy += y; }
  markDirty(i); for (const n of nbr(i)) if (n >= 0) markDirty(n);
  const b = bAt[i]; if (b >= 0) { const B = G.buildings[b]; if (B && B.alive) { if (pid < 0) destroyBuilding(B); else { pl(B.owner).cnt[B.type]--; B.owner = pid; pl(pid).cnt[B.type]++; if (B.type === 'defense') rebuildDefense(); } } }
}
function markDirty(i) { if (!dirty[i]) { dirty[i] = 1; dirtyList.push(i); } }
function flushDirty() {
  const d = ownImg.data, me = G.me ? G.me.id : -1;
  for (const i of dirtyList) {
    dirty[i] = 0; const o = owner[i], k = i * 4;
    if (o < 0) { d[k + 3] = fallout[i] ? 120 : 0; if (fallout[i]) { d[k] = 40; d[k + 1] = 44; d[k + 2] = 30; } continue; }
    const c = G.players[o].color; let border = false;
    for (const n of nbr(i)) if (n < 0 || owner[n] !== o) { border = true; break; }
    const mine = o === me;
    if (border) { d[k] = c[0] * .62; d[k + 1] = c[1] * .62; d[k + 2] = c[2] * .62; d[k + 3] = 255; }
    else { d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = fallout[i] ? 70 : mine ? 115 : 95; }
  }
  dirtyList.length = 0; octx2.putImageData(ownImg, 0, 0);
}

/* ================= Buildings ================= */
function costOf(p, type) { const b = BTYPES[type]; return Math.round(b.base * Math.pow(b.grow, p.cnt[type])); }
function canBuild(p, i, type) {
  if (owner[i] !== p.id || bAt[i] >= 0) return 'Not your land';
  if (p.gold < costOf(p, type)) return 'Not enough gold';
  if (BTYPES[type].coast) { let c = false; for (const n of nbr(i)) if (n >= 0 && !isLand(n)) c = true; if (!c) { const t = nearCoast(i, p.id); if (t < 0) return 'Must be on the coast'; } }
  for (const B of G.buildings) if (B.alive && Math.abs(B.x - i % MW) < 4 && Math.abs(B.y - ((i / MW) | 0)) < 4) return 'Too close to another building';
  return '';
}
function nearCoast(i, pid) { const x0 = i % MW, y0 = (i / MW) | 0; for (let r = 1; r <= 4; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = x0 + dx, y = y0 + dy; if (x < 0 || y < 0 || x >= MW || y >= MH) continue; const k = y * MW + x; if (owner[k] !== pid || bAt[k] >= 0) continue; for (const n of nbr(k)) if (n >= 0 && !isLand(n)) return k; } return -1; }
function build(p, i, type) {
  let err = canBuild(p, i, type); if (err) return err;
  if (BTYPES[type].coast) { let c = false; for (const n of nbr(i)) if (n >= 0 && !isLand(n)) c = true; if (!c) i = nearCoast(i, p.id); }
  p.gold -= costOf(p, type);
  const B = { type, x: i % MW, y: (i / MW) | 0, i, owner: p.id, alive: true, born: G.time };
  bAt[i] = G.buildings.length; G.buildings.push(B); p.cnt[type]++;
  if (type === 'defense') rebuildDefense();
  if (p === G.me) { play('thud', .9); play('confirm', .6); }
  G.fx.push({ kind: 'ring', x: B.x + .5, y: B.y + .5, r: 0, max: 6, t: 0, dur: .6, col: '255,255,255' });
  return '';
}
function destroyBuilding(B) { if (!B.alive) return; B.alive = false; bAt[B.i] = -1; const p = pl(B.owner); if (p) p.cnt[B.type]--; if (B.type === 'defense') rebuildDefense(); }
function rebuildDefense() {
  defField.fill(-1); const R = 11;
  for (const B of G.buildings) if (B.alive && B.type === 'defense') for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { if (dx * dx + dy * dy > R * R) continue; const x = B.x + dx, y = B.y + dy; if (x >= 0 && y >= 0 && x < MW && y < MH) defField[y * MW + x] = B.owner; }
}

/* ================= Attacks ================= */
function tileCost(i, a, t) {
  let c = TCOST[terrain[i]] * (fallout[i] ? 1.6 : 1);
  if (t < 0) return 2.4 * c;
  const T = G.players[t], dens = T.troops / Math.max(1, T.tiles);
  c *= 3.6 + dens * .95; if (defField[i] === t) c *= 2.2;
  const A = G.players[a]; if (A.tiles > T.tiles * 3) c *= .85;
  return c;
}
function surrounded(i, a) { const ns = nbr(i); for (const n of ns) if (n >= 0 && isLand(n) && owner[n] !== a) return false; return true; }
function adjacentTo(i, a) { for (const n of nbr(i)) if (n >= 0 && owner[n] === a) return true; return false; }
function startAttack(a, t, troops, seeds) {
  const A = pl(a); if (!A || troops < 1) return null;
  if (t >= 0 && allied(A, pl(t))) return null;
  let at = G.attacks.find(x => x.a === a && x.t === t && !x.done);
  if (at) { at.troops += troops; A.troops -= troops; if (seeds) for (const s of seeds) at.cand.push(s); return at; }
  const cand = seeds ? seeds.slice() : [];
  if (!seeds) for (let i = 0; i < NT; i++) if (owner[i] === t && isLand(i) && adjacentTo(i, a)) cand.push(i);
  if (!cand.length) return null;
  A.troops -= troops;
  at = { a, t, troops, start: troops, cand, done: false };
  G.attacks.push(at);
  if (t >= 0 && A === G.me && !pl(t).human && Math.random() < .35) emote(pl(t), ['😡', '😤', '🤬', '😱', '😈'][Math.floor(Math.random() * 5)]);
  if (t >= 0) { const T = pl(t); T.lastHitBy = a; if (T === G.me) { log(`⚔️ <b style="color:${css(A.color)}">${A.name}</b> is attacking you!`); play('hurt', .7, .9, 800); } if (A === G.me) T.lastHitMe = G.time; }
  return at;
}
function stepAttacks(dt) {
  for (const at of G.attacks) {
    if (at.done) continue;
    const A = pl(at.a); if (!A.alive || (at.t >= 0 && !pl(at.t).alive && pl(at.t).tiles === 0)) { endAttack(at); continue; }
    if (at.t >= 0 && allied(A, pl(at.t))) { endAttack(at); continue; }
    let n = Math.max(1, Math.round((Math.sqrt(at.cand.length) * 1.3 + at.troops / 900) * dt * 10));
    n = Math.min(n, 140);
    let guard = n * 4;
    while (n > 0 && guard-- > 0) {
      if (!at.cand.length) { endAttack(at); break; }
      const k = Math.floor(Math.random() * at.cand.length), i = at.cand[k]; at.cand[k] = at.cand[at.cand.length - 1]; at.cand.pop();
      if (owner[i] !== at.t || !isLand(i) || !adjacentTo(i, at.a)) continue;
      const c = tileCost(i, at.a, at.t);
      if (at.troops < c) { endAttack(at); break; }
      at.troops -= c; n--;
      if (at.t >= 0) { const T = pl(at.t); T.troops = Math.max(0, T.troops - c * .45); }
      setOwner(i, at.a);
      const ns = nbr(i).slice();
      for (const m of ns) if (m >= 0 && owner[m] === at.t && isLand(m)) { if (surrounded(m, at.a)) setOwner(m, at.a); else at.cand.push(m); }
      if (A === G.me && Math.random() < .04) G.fx.push({ kind: 'spark', x: i % MW + .5, y: ((i / MW) | 0) + .5, t: 0, dur: .4 });
      else if (at.t >= 0 && G.players[at.t] === G.me && Math.random() < .12) G.fx.push({ kind: 'spark', x: i % MW + .5, y: ((i / MW) | 0) + .5, t: 0, dur: .7, red: true });
    }
  }
  G.attacks = G.attacks.filter(a => !a.done);
}
function endAttack(at) { if (at.done) return; at.done = true; const A = pl(at.a); if (A && A.alive) A.troops += at.troops * .92; at.troops = 0; }
function retreat(at) { const A = pl(at.a); at.done = true; A.troops += at.troops * .75; at.troops = 0; if (A === G.me) { log('↩️ Retreated (25% troops lost)'); play('whoosh', .6); } }

/* ================= Boats ================= */
let prev = new Int32Array(NT), bfsQ = new Int32Array(NT);
let bfsMark = new Uint32Array(NT), bfsGen = 1;
function allocMap(size) {
  const [w, h] = size === 'large' ? [640, 400] : [480, 300];
  if (w === MW && h === MH) return;
  MW = w; MH = h; NT = w * h;
  terrain = new Uint8Array(NT); height = new Float32Array(NT); owner = new Int16Array(NT); fallout = new Uint8Array(NT); bAt = new Int32Array(NT); defField = new Int16Array(NT); dirty = new Uint8Array(NT); dirtyList = [];
  prev = new Int32Array(NT); bfsQ = new Int32Array(NT); bfsMark = new Uint32Array(NT); bfsGen = 1;
  terrCanvas.width = ownCanvas.width = MW; terrCanvas.height = ownCanvas.height = MH; ownImg = octx2.createImageData(MW, MH);
}
function boatPath(a, target) {
  // BFS over water from water tiles around the target, until we reach water next to attacker's land
  bfsGen++; let qh = 0, qt = 0; const tx = target % MW, ty = (target / MW) | 0;
  for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const x = tx + dx, y = ty + dy; if (x < 0 || y < 0 || x >= MW || y >= MH) continue; const k = y * MW + x; if (!isLand(k)) { bfsMark[k] = bfsGen; prev[k] = -1; bfsQ[qt++] = k; } }
  while (qh < qt) {
    const k = bfsQ[qh++];
    for (const n of nbr(k)) if (n >= 0 && isLand(n) && owner[n] === a) { const path = []; let c = k; while (c >= 0) { path.push(c); c = prev[c]; } return path; }
    const ns = nbr(k).slice();
    for (const n of ns) if (n >= 0 && !isLand(n) && bfsMark[n] !== bfsGen) { bfsMark[n] = bfsGen; prev[n] = k; bfsQ[qt++] = n; }
  }
  return null;
}
function landingTile(path, target) {
  const last = path[path.length - 1]; let best = -1, bd = 1e9;
  for (const n of nbr(last)) if (n >= 0 && isLand(n)) { const d = Math.abs(n % MW - target % MW) + Math.abs(((n / MW) | 0) - ((target / MW) | 0)); if (d < bd) { bd = d; best = n; } }
  if (best >= 0) return best;
  return isLand(target) ? target : -1;
}
function sendBoat(p, target, troops) {
  if (p.boats >= 3) return 'Max 3 boats at sea';
  if (troops < 50) return 'Not enough troops';
  const path = boatPath(p.id, target); if (!path) return 'No sea route';
  const land = landingTile(path, target); if (land < 0) return 'No landing spot';
  p.troops -= troops; p.boats++;
  G.boats.push({ a: p.id, troops, path, pos: 0, speed: 14 + p.cnt.port * 3, land });
  if (p === G.me) { play('whoosh', .8, .8); log(`⛵ Boat launched with ${fmt(troops)} troops`); }
  const t = owner[land]; if (t >= 0 && pl(t) === G.me) log(`⛵ <b style="color:${css(p.color)}">${p.name}</b> is sending a boat to your coast!`);
  return '';
}
function stepBoats(dt) {
  for (const b of G.boats) {
    if (b.done) continue;
    b.pos += b.speed * dt;
    if (b.pos >= b.path.length - 1) {
      b.done = true; const A = pl(b.a); A.boats--; if (!A.alive) continue;
      const L = b.land, t = owner[L];
      if (t === b.a) { A.troops += b.troops; continue; }
      if (t >= 0 && allied(A, pl(t))) { A.troops += b.troops; continue; }
      const c = tileCost(L, b.a, t); if (b.troops < c) continue;
      b.troops -= c; if (t >= 0) pl(t).troops = Math.max(0, pl(t).troops - c * .45);
      setOwner(L, b.a); A.troops += b.troops;
      const seeds = []; for (const m of nbr(L)) if (m >= 0 && isLand(m) && owner[m] === t) seeds.push(m);
      if (seeds.length) startAttack(b.a, t, b.troops, seeds); else A.troops += 0;
      if (A === G.me) play('land', .8);
    }
  }
  G.boats = G.boats.filter(b => !b.done);
}

/* ================= Ships (trade + war) ================= */
function waterNear(i) { const x0 = i % MW, y0 = (i / MW) | 0; for (let r = 1; r <= 3; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = x0 + dx, y = y0 + dy; if (x < 0 || y < 0 || x >= MW || y >= MH) continue; const k = y * MW + x; if (!isLand(k)) return k; } return -1; }
function waterPath(fromW, toW, maxLen) {
  bfsGen++; let qh = 0, qt = 0; bfsQ[qt++] = toW; bfsMark[toW] = bfsGen; prev[toW] = -1;
  while (qh < qt) { const k = bfsQ[qh++]; if (k === fromW) { const path = []; let c = k; while (c >= 0 && path.length < maxLen) { path.push(c); c = prev[c]; } return c < 0 ? path : null; }
    const ns = nbr(k).slice(); for (const n of ns) if (n >= 0 && !isLand(n) && bfsMark[n] !== bfsGen) { bfsMark[n] = bfsGen; prev[n] = k; bfsQ[qt++] = n; } }
  return null;
}
const atWar = (a, b) => G.attacks.some(x => (x.a === a && x.t === b) || (x.a === b && x.t === a));
function spawnTrade(B) {
  const ports = G.buildings.filter(D => D.alive && D.type === 'port' && D.owner !== B.owner && !atWar(D.owner, B.owner));
  if (!ports.length || G.ships.filter(s => s.kind === 'trade').length >= 45) return;
  const D = ports.sort(() => Math.random() - .5).find(D => Math.hypot(D.x - B.x, D.y - B.y) < 260 && (allied(pl(D.owner), pl(B.owner)) || Math.random() < .7)); if (!D) return;
  const a = waterNear(B.i), b = waterNear(D.i); if (a < 0 || b < 0) return;
  const path = waterPath(a, b, 900); if (!path || path.length < 8) return;
  G.ships.push({ kind: 'trade', owner: B.owner, dest: D.owner, path, pos: 0, speed: 8, hp: 1, x: a % MW + .5, y: ((a / MW) | 0) + .5, value: Math.round(45 + path.length * .6) });
}
function warshipCost(p) { return Math.round(1100 * Math.pow(1.45, p.war)); }
function buildWarship(p, near) {
  const ports = G.buildings.filter(B => B.alive && B.type === 'port' && B.owner === p.id); if (!ports.length) return 'Build a Port first';
  const c = warshipCost(p); if (p.gold < c) return 'Not enough gold';
  const nx = near % MW, ny = (near / MW) | 0; ports.sort((a, b) => Math.hypot(a.x - nx, a.y - ny) - Math.hypot(b.x - nx, b.y - ny));
  const w = waterNear(ports[0].i); if (w < 0) return 'Port has no water';
  p.gold -= c; p.war++;
  G.ships.push({ kind: 'war', owner: p.id, x: w % MW + .5, y: ((w / MW) | 0) + .5, hx: w % MW + .5, hy: ((w / MW) | 0) + .5, hp: 1500, max: 1500, cool: 0, dir: 0, patrol: null, stuck: 0 });
  if (p === G.me) { play('thud', .9); play('confirm', .6); log('⚓ Warship launched!'); }
  return '';
}
const isWater = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH && !isLand(Math.floor(y) * MW + Math.floor(x));
function boatXY(b) { const k = Math.min(b.path.length - 1, Math.floor(b.pos)), k2 = Math.min(b.path.length - 1, k + 1), f = b.pos - k, a = b.path[k], c = b.path[k2]; return [(a % MW) + ((c % MW) - (a % MW)) * f + .5, ((a / MW) | 0) + (((c / MW) | 0) - ((a / MW) | 0)) * f + .5]; }
function stepShips(dt) {
  for (const s of G.ships) {
    if (s.hp <= 0) continue;
    if (s.kind === 'trade') {
      s.pos += s.speed * dt; [s.x, s.y] = boatXY(s);
      if (s.pos >= s.path.length - 1) { s.hp = 0; s.arrived = true; const A = pl(s.owner), D = pl(s.dest);
        if (A && A.alive) A.gold += s.value; if (D && D.alive) D.gold += s.value * .6;
        if (A === G.me || D === G.me) { G.fx.push({ kind: 'text', x: s.x, y: s.y, txt: '+' + fmt(A === G.me ? s.value : s.value * .6) + ' 🪙', t: 0, dur: 1.4, col: '#ffd45a' }); play('coin', .35, 1.2, 400); } }
      continue;
    }
    // warship
    const P = pl(s.owner); if (!P || !P.alive) { s.hp = 0; continue; }
    s.cool -= dt; let tgt = null, td = 11;
    for (const b of G.boats) { const o = pl(b.a); if (b.a === s.owner || allied(P, o)) continue; const [bx, by] = boatXY(b), d = Math.hypot(bx - s.x, by - s.y); if (d < td) { td = d; tgt = { kind: 'boat', ref: b, x: bx, y: by }; } }
    for (const o of G.ships) { if (o === s || o.hp <= 0 || o.owner === s.owner || allied(P, pl(o.owner))) continue; const d = Math.hypot(o.x - s.x, o.y - s.y); if (d < td) { td = d; tgt = { kind: 'ship', ref: o, x: o.x, y: o.y }; } }
    let gx, gy;
    if (tgt) { gx = tgt.x; gy = tgt.y;
      if (td < 7 && s.cool <= 0) { s.cool = 1.1; G.fx.push({ kind: 'shell', x1: s.x, y1: s.y, x2: tgt.x, y2: tgt.y, t: 0, dur: .35 }); G.fx.push({ kind: 'ring', x: tgt.x, y: tgt.y, r: 0, max: 2, t: 0, dur: .5, col: '255,255,255' });
        if (pl(s.owner) === G.me || (tgt.kind === 'boat' ? pl(tgt.ref.a) : pl(tgt.ref.owner)) === G.me) play('blaster', .35, .6, 150);
        if (tgt.kind === 'boat') { const b = tgt.ref; b.troops -= 450; if (b.troops <= 0) { b.done = true; pl(b.a).boats--; G.fx.push({ kind: 'boom', x: tgt.x, y: tgt.y, r: 0, max: 2.5, t: 0, dur: .6 }); if (pl(b.a) === G.me) log('🌊 Your boat was sunk!'); if (P === G.me) log('💥 Enemy boat sunk!'); } }
        else { const o = tgt.ref; o.hp -= o.kind === 'trade' ? 1 : 320; if (o.hp <= 0) { G.fx.push({ kind: 'boom', x: o.x, y: o.y, r: 0, max: 3, t: 0, dur: .7 }); if (o.kind === 'trade') P.gold += o.value * .8; if (pl(o.owner) === G.me) log(o.kind === 'war' ? '🌊 Your warship was sunk!' : '🌊 Your trade ship was raided!'); if (P === G.me) log(o.kind === 'war' ? '💥 Enemy warship destroyed!' : '🏴‍☠️ Trade ship plundered! +' + fmt(o.value * .8) + ' gold'); } }
      }
      if (td < 4) { gx = s.x; gy = s.y; }
    } else {
      if (!s.patrol || Math.hypot(s.patrol[0] - s.x, s.patrol[1] - s.y) < 1.5 || s.stuck > 2) { s.stuck = 0; for (let k = 0; k < 30; k++) { const x = s.hx + rand(-24, 24), y = s.hy + rand(-24, 24); if (isWater(x, y)) { s.patrol = [x, y]; break; } } }
      if (s.patrol) [gx, gy] = s.patrol; else { gx = s.x; gy = s.y; }
    }
    const dx = gx - s.x, dy = gy - s.y, d = Math.hypot(dx, dy);
    if (d > .3) { const sp = 6 * dt; let moved = false; const base = Math.atan2(dy, dx);
      for (const off of [0, .6, -.6, 1.2, -1.2, 1.9, -1.9]) { const a = base + off, nx = s.x + Math.cos(a) * sp, ny = s.y + Math.sin(a) * sp; if (isWater(nx, ny)) { s.x = nx; s.y = ny; s.dir = a; moved = true; break; } }
      if (!moved) s.stuck += dt; }
  }
  for (const s of G.ships) if (s.hp <= 0 && s.kind === 'war') { const P = pl(s.owner); if (P) P.war = Math.max(0, P.war - 1); }
  G.ships = G.ships.filter(s => s.hp > 0);
}

/* ================= Nukes ================= */
function launchNuke(p, target, type) {
  const N = NUKES[type]; if (p.gold < N.cost) return 'Not enough gold';
  const silos = G.buildings.filter(B => B.alive && B.type === 'silo' && B.owner === p.id); if (!silos.length) return 'Build a Missile Silo first';
  const t = owner[target]; if (t >= 0 && allied(p, pl(t)) && t !== p.id) return 'Cannot nuke an ally';
  const tx = target % MW + .5, ty = ((target / MW) | 0) + .5; let s = silos[0], bd = 1e9; for (const S of silos) { const d = Math.hypot(S.x - tx, S.y - ty); if (d < bd) { bd = d; s = S; } }
  p.gold -= N.cost;
  G.missiles.push({ owner: p.id, type, sx: s.x + .5, sy: s.y + .5, tx, ty, t: 0, dur: 2.2 + bd / 120, target });
  if (t >= 0) { pl(t).lastHitBy = p.id; if (pl(t) === G.me) { log(`☢️ <b style="color:${css(p.color)}">${p.name}</b> launched a ${N.name} at you!`); play('boss', 1, 1.1); } }
  if (p === G.me) { play('dash', 1, .7); log(`🚀 ${N.name} launched!`); }
  return '';
}
function stepMissiles(dt) {
  for (const m of G.missiles) {
    m.t += dt / m.dur;
    if (m.type === 'mirv' && m.t > .72 && !m.split) {
      m.split = true; m.dead = true; const victim = owner[m.target], k = m.t, cx = m.sx + (m.tx - m.sx) * k, cy = m.sy + (m.ty - m.sy) * k - Math.sin(k * Math.PI) * Math.hypot(m.tx - m.sx, m.ty - m.sy) * .25;
      G.fx.push({ kind: 'boom', x: cx, y: cy, r: 0, max: 4, t: 0, dur: .5 });
      for (let n = 0; n < 12; n++) { let tg = m.target; for (let tries = 0; tries < 30; tries++) { const x = Math.round(m.tx + rand(-32, 32)), y = Math.round(m.ty + rand(-32, 32)); if (x >= 0 && y >= 0 && x < MW && y < MH && owner[y * MW + x] === victim) { tg = y * MW + x; break; } }
        G.missiles.push({ owner: m.owner, type: 'warhead', sx: cx, sy: cy, tx: tg % MW + .5, ty: ((tg / MW) | 0) + .5, t: 0, dur: .9 + Math.random() * .5, target: tg, only: victim, flat: true }); }
      if (pl(m.owner) === G.me || pl(victim) === G.me) play('dash', 1, .5);
      continue;
    }
    if (!m.checked && m.t > .65 && m.type !== 'mirv') {
      m.checked = true; const victim = owner[m.target];
      for (const B of G.buildings) if (B.alive && B.type === 'sam' && B.owner !== m.owner && !allied(pl(B.owner), pl(m.owner)) && Math.hypot(B.x - m.tx, B.y - m.ty) < 32 && (victim < 0 || B.owner === victim || allied(pl(B.owner), pl(victim)))) {
        if (Math.random() < (m.type === 'atom' ? .8 : m.type === 'warhead' ? .3 : .55)) { m.dead = true; const x = m.sx + (m.tx - m.sx) * m.t, y = m.sy + (m.ty - m.sy) * m.t; G.fx.push({ kind: 'boom', x, y, r: 0, max: 5, t: 0, dur: .6 }); G.fx.push({ kind: 'beam', x1: B.x + .5, y1: B.y + .5, x2: x, y2: y, t: 0, dur: .35 });
          if (pl(m.owner) === G.me || pl(B.owner) === G.me) { log('📡 Nuke intercepted by SAM!'); play('blaster', .8); } break; }
      }
    }
    if (m.t >= 1 && !m.dead) { m.dead = true; detonate(m); }
  }
  G.missiles = G.missiles.filter(m => !m.dead);
}
function detonate(m) {
  const R = nukeR(m), cx = Math.floor(m.tx), cy = Math.floor(m.ty), lost = new Map();
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    const d = Math.hypot(dx, dy); if (d > R) continue; const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= MW || y >= MH) continue;
    const i = y * MW + x; if (!isLand(i)) continue; if (m.only !== undefined && owner[i] !== m.only) continue;
    if (d < R * .7 || Math.random() < 1 - (d - R * .7) / (R * .3)) {
      const o = owner[i]; if (o >= 0) lost.set(o, (lost.get(o) || 0) + 1);
      fallout[i] = 60; setOwner(i, -1); markDirty(i);
      if (bAt[i] >= 0) destroyBuilding(G.buildings[bAt[i]]);
    }
  }
  for (const [o, n] of lost) { const P = pl(o); P.troops = Math.max(0, P.troops - n * (P.troops / Math.max(1, P.tiles + n)) * 1.6); if (o !== m.owner) { P.lastHitBy = m.owner; if (!P.human && n > 30) emote(P, ['😱', '😭', '🤬'][Math.floor(Math.random() * 3)]); } }
  for (const sh of G.ships) if (Math.hypot(sh.x - m.tx, sh.y - m.ty) < R) sh.hp = 0;
  G.fx.push({ kind: 'flash', x: m.tx, y: m.ty, r: R, t: 0, dur: 1.4 }); G.fx.push({ kind: 'boom', x: m.tx, y: m.ty, r: 0, max: R * 1.4, t: 0, dur: 1.2 });
  const near = G.me && G.me.tiles ? Math.hypot(G.me.sx / G.me.tiles - m.tx, G.me.sy / G.me.tiles - m.ty) : 999;
  play('explode', 1, .6); play('big_kill', .9, .7); play('impact', 1, .5); cam.shake = Math.max(cam.shake, m.type === 'hydro' ? 1 : .6) * (near < 80 ? 1 : .5);
}

/* ================= Players / spawning ================= */
function spawnAt(p, i) {
  const x0 = i % MW, y0 = (i / MW) | 0, R = 4;
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { if (dx * dx + dy * dy > R * R) continue; const x = x0 + dx, y = y0 + dy; if (x < 0 || y < 0 || x >= MW || y >= MH) continue; const k = y * MW + x; if (isLand(k) && owner[k] < 0) setOwner(k, p.id); }
  p.spawned = p.tiles > 0;
}
function randomLand(minDist) {
  for (let tries = 0; tries < 400; tries++) {
    const i = Math.floor(Math.random() * NT); if (!isLand(i) || terrain[i] >= TER.MOUNT || owner[i] >= 0) continue;
    const x = i % MW, y = (i / MW) | 0; let ok = true;
    for (const p of G.players) if (p.spawned && Math.hypot(p.sx / p.tiles - x, p.sy / p.tiles - y) < minDist) { ok = false; break; }
    if (ok) return i;
  }
  for (let i = 0; i < NT; i++) if (isLand(i) && owner[i] < 0) return i; return -1;
}
function log(html) { G.log.unshift({ html, t: 9 }); if (G.log.length > 6) G.log.pop(); renderLog(); }
const css = c => `rgb(${c[0]},${c[1]},${c[2]})`;
function eliminate(p, by) {
  p.alive = false; p.rank = G.players.filter(q => q.alive).length + 1;
  for (const at of G.attacks) if (at.a === p.id) at.done = true;
  for (const q of G.players) q.allies.delete(p.id);
  const k = by >= 0 ? pl(by) : null; if (k) { k.kills++; if (!k.human && Math.random() < .6) emote(k, ['😎', '💪', '😂', '👑'][Math.floor(Math.random() * 4)]); }
  log(`💀 <b style="color:${css(p.color)}">${p.name}</b> was eliminated${k ? ' by <b style="color:' + css(k.color) + '">' + k.name + '</b>' : ''}`);
  if (p === G.me) endGame(false); else play('downed', .35, 1.2, 300);
}

/* ================= Bot AI ================= */
function scanContacts() {
  for (const p of G.players) { p.contacts.clear(); p.coast.length = 0; p.unclaimedAdj = 0; p.frontier = []; }
  for (let i = 0; i < NT; i += 1) {
    const o = owner[i]; if (o < 0) continue; const p = G.players[o];
    for (const n of nbr(i)) {
      if (n < 0) continue; const q = owner[n];
      if (!isLand(n)) { if (p.coast.length < 400 && Math.random() < .3) p.coast.push(i); continue; }
      if (q === o) continue;
      if (q < 0) p.unclaimedAdj++; else p.contacts.set(q, (p.contacts.get(q) || 0) + 1);
      if (p.frontier.length < 200 && Math.random() < .2) p.frontier.push(i);
    }
  }
}
function botThink(p) {
  const diff = save.diff, mx = maxTroops(p), ratio = p.troops / mx, myDens = p.troops / Math.max(1, p.tiles), per = p.persona;
  if (!p.personaInit) { p.personaInit = true; if (per === 'Aggressive') p.aggro = Math.min(.95, p.aggro + .25); if (per === 'Turtle') p.aggro *= .6; }
  if (p.cnt.port && p.gold > warshipCost(p) + (per === 'Naval' ? 300 : 1500) && p.war < (per === 'Naval' ? 4 : 1) + p.tiles / 5000 && Math.random() < .5) { const B = G.buildings.find(b => b.alive && b.type === 'port' && b.owner === p.id); if (B) buildWarship(p, B.i); }
  if (per === 'Turtle' && p.cnt.defense < 3 + p.tiles / 1500 && p.gold > costOf(p, 'defense') && p.frontier.length && Math.random() < .3) build(p, p.frontier[Math.floor(Math.random() * p.frontier.length)], 'defense');
  // economy
  const own = () => { for (let k = 0; k < 30; k++) { const i = (p.frontier.length && Math.random() < .5) ? p.frontier[Math.floor(Math.random() * p.frontier.length)] : Math.floor(Math.random() * NT); if (owner[i] === p.id) return i; } return -1; };
  const interior = () => { const cx = Math.round(p.sx / p.tiles), cy = Math.round(p.sy / p.tiles); for (let k = 0; k < 40; k++) { const x = cx + Math.round(rand(-1, 1) * Math.sqrt(p.tiles) * .4), y = cy + Math.round(rand(-1, 1) * Math.sqrt(p.tiles) * .4); if (x >= 0 && y >= 0 && x < MW && y < MH && owner[y * MW + x] === p.id) return y * MW + x; } return own(); };
  if (p.tiles > 60) {
    if (ratio > (per === 'Builder' ? .65 : .8) && p.cnt.city < (per === 'Builder' ? 2 : 1) + p.tiles / 900 && p.gold >= costOf(p, 'city')) { const i = interior(); if (i >= 0) build(p, i, 'city'); }
    else if (p.coast.length && p.cnt.port < Math.min(3, 1 + p.tiles / 3000) && p.gold >= costOf(p, 'port')) build(p, p.coast[Math.floor(Math.random() * p.coast.length)], 'port');
    else if (p.lastHitBy !== undefined && p.cnt.defense < 1 + p.tiles / 3500 && p.gold >= costOf(p, 'defense') * 1.5 && Math.random() < .3) { const f = p.frontier; if (f.length) build(p, f[Math.floor(Math.random() * f.length)], 'defense'); }
    if (diff >= 1 && p.tiles > landCount * .04 && p.cnt.silo < 1 && p.gold >= costOf(p, 'silo') + 500) { const i = interior(); if (i >= 0) build(p, i, 'silo'); }
    if (p.cnt.silo && p.cnt.sam < 1 + Math.floor(p.tiles / 4000) && p.gold >= costOf(p, 'sam')) { const i = interior(); if (i >= 0) build(p, i, 'sam'); }
  }
  // nukes on the strongest hostile neighbour (or on the human if they lead)
  if (p.cnt.silo && diff >= 1 && Math.random() < .35) {
    let tgt = null, best = 0; for (const [q, c] of p.contacts) { const Q = pl(q); if (allied(p, Q)) continue; const s = Q.tiles * (Q === G.me ? 1.3 : 1) + c; if (s > best) { best = s; tgt = Q; } }
    const lead = G.players.reduce((a, b) => b.alive && b.tiles > a.tiles ? b : a, p);
    if (lead !== p && lead.tiles > landCount * .25 && !allied(p, lead)) tgt = lead;
    if (tgt && tgt.tiles > 300) { const type = p.gold > NUKES.mirv.cost + 1000 && tgt.tiles > 6000 ? 'mirv' : p.gold > NUKES.hydro.cost + 800 && tgt.tiles > 1500 ? 'hydro' : 'atom'; if (p.gold > NUKES[type].cost + 300) { const i = sampleTile(tgt); if (i >= 0) launchNuke(p, i, type); } }
  }
  // military
  const thresh = .32 + (1 - p.aggro) * .35 - diff * .05;
  if (ratio < thresh || G.attacks.filter(a => a.a === p.id).length >= 2) return;
  if (p.unclaimedAdj > 0) { const at = startAttack(p.id, -1, p.troops * rand(.25, .45)); if (at) return; }
  let tgt = null, score = -1e9;
  for (const [q, c] of p.contacts) {
    const Q = pl(q); if (!Q.alive || allied(p, Q)) continue;
    const qd = Q.troops / Math.max(1, Q.tiles); let s = c * .02 + (myDens - qd) * 3 + (Q.lastHitBy === p.id ? 2 : 0) + (p.lastHitBy === q ? 6 : 0);
    if (Q === G.me) s += (diff - 1) * 3 + (G.me.tiles > landCount * .2 ? 6 : 0);
    if (s > score) { score = s; tgt = Q; }
  }
  if (tgt && (score > -4 || ratio > .85)) { startAttack(p.id, tgt.id, p.troops * rand(.3, .55) * (0.8 + diff * .15)); return; }
  // naval expansion when landlocked by sea
  if (p.coast.length && p.boats < (per === 'Naval' ? 3 : 2) && Math.random() < (per === 'Naval' ? .6 : .35)) {
    for (let k = 0; k < 25; k++) {
      const i = Math.floor(Math.random() * NT); if (!isLand(i)) continue; const o = owner[i]; if (o === p.id || (o >= 0 && allied(p, pl(o)))) continue;
      let coast = false; for (const n of nbr(i)) if (n >= 0 && !isLand(n)) coast = true; if (!coast) continue;
      if (o >= 0 && pl(o).troops / Math.max(1, pl(o).tiles) > myDens * 1.2) continue;
      const cx = p.sx / p.tiles, cy = p.sy / p.tiles; if (Math.hypot(i % MW - cx, ((i / MW) | 0) - cy) > 140) continue;
      if (!sendBoat(p, i, p.troops * .35)) return;
    }
  }
}
function sampleTile(P) { for (let k = 0; k < 60; k++) { const x = Math.round(P.sx / P.tiles + rand(-1, 1) * Math.sqrt(P.tiles) * .35), y = Math.round(P.sy / P.tiles + rand(-1, 1) * Math.sqrt(P.tiles) * .35); if (x >= 0 && y >= 0 && x < MW && y < MH && owner[y * MW + x] === P.id) return y * MW + x; } return -1; }
function allianceAI() {
  const me = G.me; if (!me || !me.alive) return;
  for (const p of G.players) {
    if (p === me || !p.alive || allied(p, me) || p.betrayedBy.has(me.id) || G.pending) continue;
    if (!p.contacts.has(me.id)) continue;
    if (me.tiles > p.tiles * 1.3 && G.time - (me.lastReqFrom.get(p.id) ?? -999) > 90 && Math.random() < .08) { me.lastReqFrom.set(p.id, G.time); askAlliance(p); return; }
  }
}
function askAlliance(p) { G.pending = { from: p.id, t: 12 }; $('allyTxt').innerHTML = `<b style="color:${css(p.color)}">${p.name}</b> wants an alliance`; $('allyReq').classList.remove('hidden'); play('level_up', .6, 1.2); }
function requestAlliance(p) {
  const me = G.me; if (allied(me, p)) return;
  if (p.betrayedBy.has(me.id)) { log(`🤝 ${p.name} refuses: you betrayed them before`); play('hurt', .5, 1.3); return; }
  const recent = G.time - p.lastHitMe < 30 || p.lastHitBy === me.id && G.time - (p.lastHitAt || 0) < 30;
  const ok = !recent && (me.tiles > p.tiles * .8 || Math.random() < .45);
  if (ok) { me.allies.add(p.id); p.allies.add(me.id); for (const at of G.attacks) if ((at.a === p.id && at.t === me.id) || (at.a === me.id && at.t === p.id)) endAttack(at); log(`🤝 Alliance formed with <b style="color:${css(p.color)}">${p.name}</b>`); play('level_up', .9); emote(p, '🤝'); markAllDirty(); }
  else { emote(p, ['🙅', '😒', '🤨'][Math.floor(Math.random() * 3)]); log(`🤝 <b style="color:${css(p.color)}">${p.name}</b> rejected your alliance`); play('hurt', .5, 1.3); }
}
function betray(p) { const me = G.me; me.allies.delete(p.id); p.allies.delete(me.id); p.betrayedBy.add(me.id); p.lastHitBy = me.id; emote(p, '💔'); log(`🗡️ You betrayed <b style="color:${css(p.color)}">${p.name}</b>!`); play('impact', .8); markAllDirty(); }
function markAllDirty() { for (let i = 0; i < NT; i++) if (owner[i] >= 0) markDirty(i); }

/* ================= Game flow ================= */
function newGame() {
  allocMap(save.size); G.players = []; G.attacks = []; G.boats = []; G.missiles = []; G.fx = []; G.buildings = []; G.log = []; G.ships = []; G.bubbles = []; G.hist = []; G.time = 0; G.tick = 0; G.winner = null; G.pending = null;
  G.clouds = Array.from({ length: 8 }, () => ({ x: rand(0, MW), y: rand(0, MH), r: rand(25, 60), v: rand(1, 3) }));
  owner.fill(-1); fallout.fill(0); bAt.fill(-1); defField.fill(-1); ownImg = octx2.createImageData(MW, MH); dirty.fill(0); dirtyList = [];
  genMap(save.map, Math.floor(Math.random() * 1e6)); paintTerrain(); octx2.clearRect(0, 0, MW, MH);
  const n = save.bots, names = NAMES.slice().sort(() => Math.random() - .5);
  G.me = makePlayer(0, (save.name || 'Commander').slice(0, 16), 130, true); G.me.lastReqFrom = new Map(); G.players.push(G.me);
  for (let k = 0; k < n; k++) { const h = (k * 360 / n + 200 + rand(-8, 8)) % 360; G.players.push(makePlayer(k + 1, names[k % names.length], h, false)); }
  for (const p of G.players) makeFlag(p);
  if (save.bots > 30) G.me.troops *= 1.1;
  G.phase = 'prep'; G.prep = 9; renderLog(); fitCamera(); $('watch').classList.add('hidden');
  $('phase').classList.remove('hidden'); $('hud').classList.remove('hidden'); $('menu').classList.add('hidden'); $('end').classList.add('hidden');
  Ads.start();
}
function beginBattle() {
  if (!G.me.spawned) { const i = randomLand(25); if (i >= 0) spawnAt(G.me, i); }
  for (const p of G.players) if (!p.spawned) { const i = randomLand(Math.max(14, 70 - G.players.length)); if (i >= 0) spawnAt(p, i); }
  G.phase = 'play'; $('phase').classList.add('hidden'); play('level_up', 1, .8); log('⚔️ The war has begun! Click land to expand.');
  focusMe();
}
function endGame(win) {
  if (G.phase === 'end') return; G.phase = 'end'; Ads.stop(); hideMenu();
  const me = G.me, share = Math.round(me.peak / landCount * 100);
  save.games++; if (win) { save.wins++; Ads.happy(); } save.best = Math.max(save.best, share); persist();
  $('endTitle').textContent = win ? 'VICTORY!' : 'DEFEATED'; $('endTitle').className = win ? 'win' : 'lose';
  $('endSub').textContent = win ? `You conquered ${Math.round(me.tiles / landCount * 100)}% of the world!` : `Rank #${me.rank || G.players.filter(q => q.alive).length + 1} of ${G.players.length}`;
  $('eTiles').textContent = share + '%'; $('eKills').textContent = me.kills; $('eTime').textContent = Math.floor(G.time / 60) + ':' + String(Math.floor(G.time % 60)).padStart(2, '0'); $('eBest').textContent = save.best + '%';
  $('watch').classList.toggle('hidden', win); drawGraph();
  setTimeout(() => $('end').classList.remove('hidden'), win ? 1200 : 1600); play(win ? 'revive' : 'downed', 1);
}

/* ================= Camera / input ================= */
const cv = $('c'), ctx = cv.getContext('2d');
let W = 1, H = 1, DPR = 1;
const cam = { x: MW / 2, y: MH / 2, z: 2, shake: 0 };
function resize() { DPR = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; }
function fitCamera() { cam.z = Math.min(W / MW, H / MH) * .98; cam.x = MW / 2; cam.y = MH / 2; }
function focusMe() { const p = G.me; if (p && p.tiles) { cam.tx = p.sx / p.tiles; cam.ty = p.sy / p.tiles; cam.tz = Math.max(cam.z, Math.min(W, H) / 70); } }
const toTile = (sx, sy) => { const x = Math.floor((sx - W / 2) / cam.z + cam.x), y = Math.floor((sy - H / 2) / cam.z + cam.y); return x < 0 || y < 0 || x >= MW || y >= MH ? -1 : y * MW + x; };
const toScr = (x, y) => [(x - cam.x) * cam.z + W / 2, (y - cam.y) * cam.z + H / 2];
function clampCam() { const minZ = Math.min(W / MW, H / MH) * .8; cam.z = clamp(cam.z, minZ, 40); cam.x = clamp(cam.x, 0, MW); cam.y = clamp(cam.y, 0, MH); }
const ptrs = new Map(); let dragMoved = 0, pressT = 0, pressTimer = null, pinch = null, hoverTile = -1;
cv.addEventListener('pointerdown', e => {
  ensureAudio(); cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); hideMenu();
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: cam.z }; clearTimeout(pressTimer); return; }
  dragMoved = 0; pressT = performance.now();
  if (e.pointerType !== 'mouse') pressTimer = setTimeout(() => { if (dragMoved < 10) { openMenu(e.clientX, e.clientY); dragMoved = 999; } }, 450);
});
cv.addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') hoverTile = toTile(e.clientX, e.clientY);
  const p = ptrs.get(e.pointerId); if (!p) return;
  if (ptrs.size === 2 && pinch) { p.x = e.clientX; p.y = e.clientY; const [a, b] = [...ptrs.values()]; cam.z = pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d; clampCam(); return; }
  const dx = e.clientX - p.x, dy = e.clientY - p.y; dragMoved += Math.abs(dx) + Math.abs(dy);
  if (dragMoved > 8) { cam.x -= dx / cam.z; cam.y -= dy / cam.z; cam.tx = undefined; clampCam(); clearTimeout(pressTimer); }
  p.x = e.clientX; p.y = e.clientY;
});
const pup = e => {
  const had = ptrs.has(e.pointerId); ptrs.delete(e.pointerId); clearTimeout(pressTimer); if (ptrs.size < 2) pinch = null;
  if (!had || dragMoved > 8 || ptrs.size) return;
  if (e.button === 2) { openMenu(e.clientX, e.clientY); return; }
  primaryAction(toTile(e.clientX, e.clientY));
};
cv.addEventListener('pointerup', pup); cv.addEventListener('pointercancel', e => { ptrs.delete(e.pointerId); pinch = null; });
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); const f = Math.exp(-e.deltaY * .0015), before = [(e.clientX - W / 2) / cam.z + cam.x, (e.clientY - H / 2) / cam.z + cam.y]; cam.z *= f; clampCam(); cam.x = before[0] - (e.clientX - W / 2) / cam.z; cam.y = before[1] - (e.clientY - H / 2) / cam.z; cam.tx = undefined; clampCam(); }, { passive: false });
const keys = {};
addEventListener('keydown', e => {
  keys[e.code] = 1; if (G.phase !== 'play') return;
  if (e.code === 'Digit1') setRatio(save.ratio - 5); if (e.code === 'Digit2') setRatio(save.ratio + 5);
  if (e.code === 'Space') { focusMe(); e.preventDefault(); }
  if (e.code === 'KeyB' && hoverTile >= 0) { const r = mouseLast; openMenu(r.x, r.y); }
  const hk = { KeyC: 'city', KeyP: 'port', KeyF: 'defense', KeyM: 'silo', KeyL: 'sam' }, nk = { KeyN: 'atom', KeyH: 'hydro', KeyX: 'mirv' };
  if (hoverTile >= 0 && hk[e.code]) { const err = build(G.me, hoverTile, hk[e.code]); if (err) toast(err); }
  if (hoverTile >= 0 && nk[e.code]) { const err = launchNuke(G.me, hoverTile, nk[e.code]); if (err) toast(err); }
  if (hoverTile >= 0 && e.code === 'KeyK') { const err = buildWarship(G.me, hoverTile); if (err) toast(err); }
});
addEventListener('keyup', e => keys[e.code] = 0);
let mouseLast = { x: 0, y: 0 }; addEventListener('mousemove', e => mouseLast = { x: e.clientX, y: e.clientY });
function setRatio(v) { save.ratio = clamp(Math.round(v), 1, 100); $('ratio').value = save.ratio; $('ratioV').textContent = save.ratio + '%'; persist(); }
save.ratio = save.ratio || 30;

function primaryAction(i) {
  if (i < 0) return;
  if (G.phase === 'prep') { if (!isLand(i) || owner[i] >= 0 && owner[i] !== G.me.id) { toast('Pick an empty land tile'); return; } for (let k = 0; k < NT; k++) if (owner[k] === G.me.id) setOwner(k, -1); spawnAt(G.me, i); play('confirm', 1); return; }
  if (G.phase !== 'play' || !G.me.alive) return;
  attackTile(i);
}
function attackTile(i) {
  const me = G.me; if (!isLand(i)) { toast('That is water'); return; }
  const t = owner[i]; if (t === me.id) return;
  if (t >= 0 && allied(me, pl(t))) { toast(`${pl(t).name} is your ally`); return; }
  const troops = me.troops * save.ratio / 100; if (troops < 20) { toast('Not enough troops'); return; }
  // land-reachable? (target owner borders us)
  let land = false;
  if (t < 0) land = reachMe(i, me.id);
  else land = me.contacts.has(t) || bordersLive(me.id, t);
  if (land) { const at = startAttack(me.id, t, troops); if (at) { play('blaster', .5, .6); play('whoosh', .5, 1.2); pingAt(i); } else toast('No border to attack'); }
  else { const err = sendBoat(me, i, troops); if (err) toast(err); else pingAt(i); }
}
function bordersLive(a, t) { for (let k = 0; k < NT; k++) if (owner[k] === t && adjacentTo(k, a)) return true; return false; }
function reachMe(goal, a) { // does the unclaimed region containing 'goal' touch our land?
  bfsGen++; let qh = 0, qt = 0; bfsQ[qt++] = goal; bfsMark[goal] = bfsGen;
  while (qh < qt && qt < 90000) { const k = bfsQ[qh++]; if (adjacentTo(k, a)) return true; for (const n of nbr(k)) if (n >= 0 && isLand(n) && owner[n] === -1 && bfsMark[n] !== bfsGen) { bfsMark[n] = bfsGen; bfsQ[qt++] = n; } }
  return false;
}
function pingAt(i) { G.fx.push({ kind: 'ring', x: i % MW + .5, y: ((i / MW) | 0) + .5, r: 0, max: 5, t: 0, dur: .5, col: '255,255,255' }); }
let menuTile = -1;
function openMenu(sx, sy) {
  if (G.phase !== 'play' || !G.me.alive) return;
  const i = toTile(sx, sy); if (i < 0 || !isLand(i)) return; menuTile = i;
  const me = G.me, t = owner[i], P = pl(t), m = $('ctx'), items = [];
  if (t === me.id) {
    if (me.cnt.port) items.push(`<button data-a="ws" class="${me.gold < warshipCost(me) ? 'poor' : ''}"><span>⛴️</span>Warship<em>🪙${fmt(warshipCost(me))}</em></button>`);
    for (const k in BTYPES) { const err = canBuild(me, i, k), c = costOf(me, k); items.push(`<button data-a="b:${k}" ${err && err !== 'Not enough gold' ? 'disabled title="' + err + '"' : ''} class="${me.gold < c ? 'poor' : ''}"><span>${BTYPES[k].icon}</span>${BTYPES[k].name}<em>🪙${fmt(c)}</em></button>`); }
  } else {
    if (!P || !allied(me, P)) items.push(`<button data-a="atk"><span>⚔️</span>Attack<em>${save.ratio}%</em></button>`, `<button data-a="boat"><span>⛵</span>Send boat<em>${save.ratio}%</em></button>`);
    if (P && !allied(me, P)) items.push(`<button data-a="ally"><span>🤝</span>Request alliance</button>`);
    if (P && allied(me, P)) items.push(`<button data-a="betray"><span>🗡️</span>Betray alliance</button>`, `<button data-a="gift"><span>🎁</span>Send 25% troops</button>`);
    if (P) items.push(`<div class="emo">${['👋', '😂', '😡', '🤝', '💀', '🔥'].map(e => `<button data-a="e:${e}">${e}</button>`).join('')}</div>`);
    if (!P || !allied(me, P)) for (const k in NUKES) items.push(`<button data-a="n:${k}" class="${me.gold < NUKES[k].cost || !me.cnt.silo ? 'poor' : ''}"><span>${NUKES[k].icon}</span>${NUKES[k].name}<em>🪙${fmt(NUKES[k].cost)}</em></button>`);
  }
  const head = P ? `<div class="mh" style="border-color:${css(P.color)}">${P.name}${allied(me, P) && P !== me ? ' 🤝' : ''}<small>${P.flagUrl ? `<img src="${P.flagUrl}" alt="" class="fl">` : ''}${P.human ? '' : P.persona + ' · '}${fmt(P.troops)} troops · ${(P.tiles / landCount * 100).toFixed(1)}% · ${TNAME[terrain[i]]}</small></div>` : `<div class="mh">Unclaimed land<small>${TNAME[terrain[i]]}</small></div>`;
  m.innerHTML = head + items.join(''); m.classList.remove('hidden');
  const r = m.getBoundingClientRect(); m.style.left = clamp(sx - r.width / 2, 8, W - r.width - 8) + 'px'; m.style.top = clamp(sy + 12, 8, H - r.height - 8) + 'px';
  play('ui', .6);
}
function hideMenu() { $('ctx').classList.add('hidden'); }
$('ctx').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const a = b.dataset.a, me = G.me, i = menuTile, P = pl(owner[i]); hideMenu();
  if (a === 'atk') attackTile(i);
  else if (a === 'boat') { const err = sendBoat(me, i, me.troops * save.ratio / 100); if (err) toast(err); }
  else if (a === 'ally') requestAlliance(P);
  else if (a === 'betray') betray(P);
  else if (a === 'ws') { const err = buildWarship(me, i); if (err) toast(err); }
  else if (a.startsWith('e:')) { emote(P, a.slice(2), true); play('ui', .6, 1.4); if (!P.human && Math.random() < .6) setTimeout(() => emote(P, ['😂', '😡', '🙄', '👍', '😈', '🤝'][Math.floor(Math.random() * 6)]), 1500); }
  else if (a === 'gift') { const g = me.troops * .25; me.troops -= g; P.troops += g; log(`🎁 Sent ${fmt(g)} troops to ${P.name}`); play('coin', .7); }
  else if (a.startsWith('b:')) { const err = build(me, i, a.slice(2)); if (err) toast(err); }
  else if (a.startsWith('n:')) { const err = launchNuke(me, i, a.slice(2)); if (err) toast(err); }
});
$('allyYes').onclick = () => { const p = pl(G.pending.from); G.me.allies.add(p.id); p.allies.add(G.me.id); for (const at of G.attacks) if ((at.a === p.id && at.t === 0) || (at.a === 0 && at.t === p.id)) endAttack(at); log(`🤝 Alliance formed with <b style="color:${css(p.color)}">${p.name}</b>`); play('level_up', .9); G.pending = null; $('allyReq').classList.add('hidden'); markAllDirty(); };
$('allyNo').onclick = () => { G.pending = null; $('allyReq').classList.add('hidden'); play('ui', .6); };
$('ratio').oninput = e => setRatio(+e.target.value);
$('retreat').onclick = () => { const ats = G.attacks.filter(a => a.a === G.me.id && !a.done); if (!ats.length) { toast('No active attacks'); return; } ats.forEach(retreat); };
$('focus').onclick = () => focusMe();
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.remove('hidden', 'pop'); void el.offsetWidth; el.classList.add('pop'); clearTimeout(toast.h); toast.h = setTimeout(() => el.classList.add('hidden'), 1600); play('hurt', .3, 1.5, 300); }

/* ================= Rendering ================= */
function draw() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = '#1a4f8f'; ctx.fillRect(0, 0, W, H);
  const sh = cam.shake > 0 ? (Math.random() - .5) * cam.shake * 14 : 0, sh2 = cam.shake > 0 ? (Math.random() - .5) * cam.shake * 14 : 0;
  ctx.save(); ctx.translate(W / 2 + sh, H / 2 + sh2); ctx.scale(cam.z, cam.z); ctx.translate(-cam.x, -cam.y);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(terrCanvas, 0, 0); ctx.drawImage(ownCanvas, 0, 0);
  for (const c of G.clouds) {
    const g1 = ctx.createRadialGradient(c.x + 6, c.y + 8, 0, c.x + 6, c.y + 8, c.r); g1.addColorStop(0, 'rgba(0,10,30,.13)'); g1.addColorStop(1, 'rgba(0,10,30,0)'); ctx.fillStyle = g1; ctx.beginPath(); ctx.ellipse(c.x + 6, c.y + 8, c.r, c.r * .6, 0, 0, 6.283); ctx.fill();
    const g2 = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r); g2.addColorStop(0, 'rgba(255,255,255,.22)'); g2.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g2; ctx.beginPath(); ctx.ellipse(c.x, c.y, c.r, c.r * .6, 0, 0, 6.283); ctx.fill();
  }
  ctx.restore();
  const z = cam.z, t = performance.now() / 1000;
  // ally outline hint: buildings
  for (const B of G.buildings) {
    if (!B.alive) continue; const [x, y] = toScr(B.x + .5, B.y + .5); if (x < -30 || y < -30 || x > W + 30 || y > H + 30) continue;
    const mine = B.owner === (G.me && G.me.id); if (!mine && z < 2.4 && B.type !== 'silo') continue; if (mine && z < 1) continue; const s = clamp(z * 2.6, 10, 26);
    const P = pl(B.owner); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.arc(x, y, s * .62, 0, 6.283); ctx.fill();
    ctx.strokeStyle = css(P.color); ctx.lineWidth = Math.max(1.5, s * .1); ctx.stroke();
    ctx.font = `${s * .8}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(BTYPES[B.type].icon, x, y + 1);
    if (B.type === 'defense' && z > 2.5) { ctx.strokeStyle = `rgba(${P.color.join(',')},.25)`; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(x, y, 11 * z, 0, 6.283); ctx.stroke(); ctx.setLineDash([]); }
  }
  // ships
  for (const s of G.ships) {
    const [x, y] = toScr(s.x, s.y); if (x < -30 || y < -30 || x > W + 30 || y > H + 30) continue; const P = pl(s.owner); if (!P) continue;
    if (s.kind === 'trade') { if (z < 1.3) { ctx.fillStyle = css(P.color); ctx.fillRect(x - 1.5, y - 1.5, 3, 3); continue; } const sz = clamp(z * 1.8, 8, 18); ctx.font = `${sz}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🚢', x, y); continue; }
    const L = clamp(z * 2.4, 9, 26); ctx.save(); ctx.translate(x, y); ctx.rotate(s.dir);
    ctx.fillStyle = '#2a3142'; ctx.beginPath(); ctx.moveTo(L * .7, 0); ctx.lineTo(L * .3, -L * .28); ctx.lineTo(-L * .6, -L * .25); ctx.lineTo(-L * .6, L * .25); ctx.lineTo(L * .3, L * .28); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = css(P.color); ctx.lineWidth = Math.max(1.5, L * .1); ctx.stroke(); ctx.fillStyle = css(P.color); ctx.fillRect(-L * .25, -L * .12, L * .35, L * .24); ctx.fillStyle = '#c9d1e0'; ctx.fillRect(L * .1, -L * .04, L * .45, L * .08);
    ctx.restore();
    if (z > 1.5 && s.hp < s.max) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(x - 12, y - L * .7 - 4, 24, 4); ctx.fillStyle = '#4ee07a'; ctx.fillRect(x - 12, y - L * .7 - 4, 24 * s.hp / s.max, 4); }
  }
  // boats
  for (const b of G.boats) {
    const k = Math.min(b.path.length - 1, Math.floor(b.pos)), k2 = Math.min(b.path.length - 1, k + 1), f = b.pos - k, a = b.path[k], c = b.path[k2];
    const bx = (a % MW) + ((c % MW) - (a % MW)) * f + .5, by = ((a / MW) | 0) + (((c / MW) | 0) - ((a / MW) | 0)) * f + .5, [x, y] = toScr(bx, by), s = clamp(z * 2.6, 9, 26);
    // wake
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = Math.max(1, s * .12); ctx.beginPath();
    for (let j = Math.max(0, k - 6); j <= k; j++) { const p = b.path[j], [px, py] = toScr(p % MW + .5, ((p / MW) | 0) + .5); j === Math.max(0, k - 6) ? ctx.moveTo(px, py) : ctx.lineTo(px, py); } ctx.lineTo(x, y); ctx.stroke();
    ctx.font = `${s}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('⛵', x, y);
    if (z > 1.6) { ctx.font = `900 ${clamp(s * .5, 9, 13)}px system-ui`; ctx.fillStyle = css(pl(b.a).color); ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.strokeText(fmt(b.troops), x, y - s * .8); ctx.fillText(fmt(b.troops), x, y - s * .8); }
  }
  // missiles
  for (const m of G.missiles) {
    const k = m.t, x0 = m.sx + (m.tx - m.sx) * k, y0 = m.sy + (m.ty - m.sy) * k, arc = Math.sin(k * Math.PI) * Math.hypot(m.tx - m.sx, m.ty - m.sy) * .25;
    const [x, y] = toScr(x0, y0 - (m.flat ? arc * .2 : arc)), [tx2, ty2] = toScr(m.tx, m.ty), R = nukeR(m) * z;
    ctx.strokeStyle = `rgba(255,60,60,${.5 + Math.sin(t * 10) * .3})`; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.arc(tx2, ty2, R, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,60,60,.12)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,150,.6)'; ctx.lineWidth = 2; ctx.beginPath();
    for (let j = 0; j <= 12; j++) { const kk = Math.max(0, k - j * .015), xx = m.sx + (m.tx - m.sx) * kk, yy = m.sy + (m.ty - m.sy) * kk - Math.sin(kk * Math.PI) * Math.hypot(m.tx - m.sx, m.ty - m.sy) * .25, [sx2, sy2] = toScr(xx, yy); j ? ctx.lineTo(sx2, sy2) : ctx.moveTo(sx2, sy2); } ctx.stroke();
    ctx.font = `${clamp(z * (m.type === 'warhead' ? 2.5 : 4), 10, 30)}px serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(m.type === 'warhead' ? '🔥' : '🚀', x, y);
  }
  // fx
  for (const f of G.fx) {
    const k = f.t / f.dur;
    if (f.kind === 'ring') { const [x, y] = toScr(f.x, f.y); ctx.strokeStyle = `rgba(${f.col},${1 - k})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, f.max * k * z + 2, 0, 6.283); ctx.stroke(); }
    else if (f.kind === 'spark') { const [x, y] = toScr(f.x, f.y), s = f.red ? Math.max(3, z * 1.2) : 3; ctx.fillStyle = f.red ? `rgba(255,50,50,${1 - k})` : `rgba(255,255,220,${1 - k})`; ctx.fillRect(x - s / 2, y - s / 2, s, s); }
    else if (f.kind === 'shell') { const [a, b] = toScr(f.x1, f.y1), [c, d] = toScr(f.x2, f.y2), x = a + (c - a) * k, y = b + (d - b) * k - Math.sin(k * Math.PI) * 14; ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.arc(x, y, 2.5, 0, 6.283); ctx.fill(); }
    else if (f.kind === 'text') { const [x, y] = toScr(f.x, f.y); ctx.font = '900 13px Inter, system-ui'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = `rgba(0,0,0,${1 - k})`; ctx.fillStyle = f.col; ctx.globalAlpha = 1 - k; ctx.strokeText(f.txt, x, y - k * 24); ctx.fillText(f.txt, x, y - k * 24); ctx.globalAlpha = 1; }
    else if (f.kind === 'boom') { const [x, y] = toScr(f.x, f.y), r = f.max * Math.sqrt(k) * z;
      const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(1, r)); g.addColorStop(0, `rgba(255,255,220,${(1 - k) * .95})`); g.addColorStop(.35, `rgba(255,170,40,${(1 - k) * .85})`); g.addColorStop(1, 'rgba(120,30,10,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); ctx.strokeStyle = `rgba(255,255,255,${(1 - k) * .8})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r * 1.15, 0, 6.283); ctx.stroke(); }
    else if (f.kind === 'flash') { ctx.fillStyle = `rgba(255,250,230,${Math.max(0, .55 - k * 1.2)})`; ctx.fillRect(0, 0, W, H); }
    else if (f.kind === 'beam') { const [a, b] = toScr(f.x1, f.y1), [c, d] = toScr(f.x2, f.y2); ctx.strokeStyle = `rgba(120,220,255,${1 - k})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); }
  }
  // names
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const p of G.players) {
    if (!p.alive || !p.tiles) continue; const [x, y] = toScr(p.sx / p.tiles + .5, p.sy / p.tiles + .5);
    const fs = clamp(Math.sqrt(p.tiles) * z * .2, 0, 46); if (fs < 7 || x < -100 || x > W + 100 || y < -50 || y > H + 50) continue;
    ctx.font = `900 ${fs}px Inter, system-ui, sans-serif`; ctx.lineWidth = Math.max(2, fs * .16); ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineJoin = 'round';
    const nm = (p === G.me ? '★ ' : '') + p.name + (allied(G.me, p) && p !== G.me ? ' 🤝' : '');
    ctx.strokeText(nm, x, y); ctx.fillStyle = '#fff'; ctx.fillText(nm, x, y);
    if (p.flag && fs > 10) { const fw = fs * 1.2, fh = fs * .8, tw = ctx.measureText(nm).width; ctx.drawImage(p.flag, x - tw / 2 - fw - fs * .3, y - fh / 2, fw, fh); }
    const bub = G.bubbles.find(b => b.pid === p.id);
    if (bub) { const by = y - fs * 1.3 - 18 - Math.sin(Math.min(1, bub.t * 4) * Math.PI) * 6, bw = bub.from ? 64 : 40; ctx.globalAlpha = clamp(3.2 - bub.t, 0, 1); ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - bw / 2, by - 16, bw, 32, 12) : ctx.rect(x - bw / 2, by - 16, bw, 32); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - 6, by + 15); ctx.lineTo(x, by + 23); ctx.lineTo(x + 6, by + 15); ctx.fill(); ctx.font = '20px serif'; ctx.fillStyle = '#000'; ctx.fillText((bub.from ? '👤' : '') + bub.txt, x, by + 1); ctx.globalAlpha = 1; ctx.font = `900 ${fs}px Inter, system-ui, sans-serif`; }
    ctx.font = `800 ${fs * .72}px Inter, system-ui, sans-serif`; ctx.strokeText(fmt(p.troops), x, y + fs * .95); ctx.fillStyle = p === G.me ? '#b6ffb0' : '#ffe9a8'; ctx.fillText(fmt(p.troops), x, y + fs * .95);
  }
  // hover highlight + attack arrows for my attacks
  if (G.phase === 'play' && hoverTile >= 0 && isLand(hoverTile)) { const [x, y] = toScr(hoverTile % MW, (hoverTile / MW) | 0); ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, z, z); }
  if (G.phase === 'prep') { ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(0, 0, W, H); }
  updateHUD();
}

/* ================= HUD ================= */
let hudT = 0;
function updateHUD() {
  const me = G.me; if (!me) return;
  const mx = maxTroops(me);
  $('troops').textContent = fmt(me.troops) + ' / ' + fmt(mx); $('troopBar').style.width = clamp(me.troops / mx * 100, 0, 100) + '%';
  $('troopRate').textContent = '+' + fmt(troopRegen(me)) + '/s'; $('gold').textContent = fmt(me.gold); $('goldRate').textContent = '+' + fmt(goldRate(me)) + '/s';
  const att = G.attacks.filter(a => a.a === me.id), inc = G.attacks.filter(a => a.t === me.id);
  $('atkInfo').textContent = (att.length ? `⚔️ ${att.length} attack${att.length > 1 ? 's' : ''} · ${fmt(att.reduce((s, a) => s + a.troops, 0))}` : '') + (inc.length ? `  🔥 ${inc.length} incoming` : '');
  if (performance.now() - hudT < 400) return; hudT = performance.now();
  const ranked = G.players.filter(p => p.alive && p.tiles).sort((a, b) => b.tiles - a.tiles);
  const myRank = ranked.indexOf(me) + 1;
  drawMini();
  $('lb').innerHTML = ranked.slice(0, 8).map((p, k) => `<div class="${p === me ? 'me' : ''}">${p.flagUrl ? `<img class="fl" src="${p.flagUrl}" alt="">` : `<i style="background:${css(p.color)}"></i>`}<span>${k + 1}. ${p.name}${allied(me, p) && p !== me ? ' 🤝' : ''}</span><b>${(p.tiles / landCount * 100).toFixed(1)}%</b></div>`).join('') +
    (myRank > 8 ? `<div class="me"><i style="background:${css(me.color)}"></i><span>${myRank}. ${me.name}</span><b>${(me.tiles / landCount * 100).toFixed(1)}%</b></div>` : '');
  $('alive').textContent = ranked.length; $('clock').textContent = Math.floor(G.time / 60) + ':' + String(Math.floor(G.time % 60)).padStart(2, '0');
  $('share').textContent = (me.tiles / landCount * 100).toFixed(1) + '% / ' + WIN_SHARE + '%';
}
function renderLog() { $('log').innerHTML = G.log.map(l => `<div>${l.html}</div>`).join(''); }
const WIN_SHARE = 75;

/* ================= Main loop ================= */
let last = performance.now(), acc = 0, scanT = 0, secT = 0;
function step(dt) {
  G.time += dt;
  for (const p of G.players) {
    if (!p.alive) continue;
    p.troops = Math.min(maxTroops(p), p.troops + troopRegen(p) * dt); p.gold += goldRate(p) * dt; p.peak = Math.max(p.peak, p.tiles);
    if (!p.human) { p.lastAI -= dt; if (p.lastAI <= 0) { p.lastAI = rand(.8, 1.8) / (.7 + save.diff * .3); botThink(p); } }
    if (p.spawned && p.tiles === 0 && G.phase === 'play') eliminate(p, p.lastHitBy ?? -1);
  }
  stepAttacks(dt); stepBoats(dt); stepMissiles(dt); stepShips(dt);
  for (const c of G.clouds) { c.x += c.v * dt; if (c.x - c.r > MW) { c.x = -c.r; c.y = rand(0, MH); } }
  for (const b of G.bubbles) b.t += dt; G.bubbles = G.bubbles.filter(b => b.t < 3.2);
  scanT -= dt; if (scanT <= 0) { scanT = 1; scanContacts(); allianceAI(); }
  secT -= dt; if (secT <= 0) { secT = 1;
    for (const B of G.buildings) if (B.alive && B.type === 'port') { B.tradeT = (B.tradeT ?? rand(4, 14)) - 1; if (B.tradeT <= 0) { B.tradeT = rand(14, 22); spawnTrade(B); } }
    if (Math.floor(G.time) % 5 === 0) G.hist.push({ t: G.time, s: G.players.map(p => p.tiles / landCount) }); for (let i = 0; i < NT; i++) if (fallout[i]) { fallout[i]--; if (!fallout[i] || fallout[i] % 15 === 0) markDirty(i); } }
  const me = G.me;
  if (G.phase === 'spec') { const lead = G.players.find(p => p.alive && p.tiles >= landCount * WIN_SHARE / 100); if (lead) { G.phase = 'end'; log(`👑 <b style="color:${css(lead.color)}">${lead.name}</b> conquered the world!`); $('endTitle').textContent = lead.name.toUpperCase() + ' WINS'; $('endTitle').className = 'lose'; $('watch').classList.add('hidden'); drawGraph(); $('end').classList.remove('hidden'); } }
  if (me.alive && me.tiles >= landCount * WIN_SHARE / 100) endGame(true);
  const others = G.players.filter(p => p.alive && p !== me && !allied(me, p));
  if (me.alive && !others.length && G.time > 5) endGame(true);
  if (G.pending) { G.pending.t -= dt; if (G.pending.t <= 0) { G.pending = null; $('allyReq').classList.add('hidden'); } }
  for (const l of G.log) l.t -= dt; if (G.log.some(l => l.t <= 0)) { G.log = G.log.filter(l => l.t > 0); renderLog(); }
}
function loop(now) {
  const raw = Math.min(.1, (now - last) / 1000); last = now;
  if (G.phase === 'prep') { G.prep -= raw; $('phaseT').textContent = Math.ceil(G.prep); if (G.prep <= 0) beginBattle(); }
  if (G.phase === 'play' || G.phase === 'spec' || G.phase === 'end') { acc += raw * G.speed; while (acc >= .1) { acc -= .1; if (G.phase === 'play' || G.phase === 'spec') step(.1); } }
  for (const f of G.fx) f.t += raw; G.fx = G.fx.filter(f => f.t < f.dur);
  cam.shake = Math.max(0, cam.shake - raw * 1.2);
  const ks = 600 / cam.z * raw; if (keys.KeyW || keys.ArrowUp) cam.y -= ks; if (keys.KeyS || keys.ArrowDown) cam.y += ks; if (keys.KeyA || keys.ArrowLeft) cam.x -= ks; if (keys.KeyD || keys.ArrowRight) cam.x += ks;
  if (cam.tx !== undefined) { cam.x += (cam.tx - cam.x) * Math.min(1, raw * 4); cam.y += (cam.ty - cam.y) * Math.min(1, raw * 4); cam.z += (cam.tz - cam.z) * Math.min(1, raw * 4); if (Math.abs(cam.tx - cam.x) < .2) cam.tx = undefined; }
  clampCam();
  if (dirtyList.length) flushDirty();
  if (G.phase !== 'menu') draw(); else drawMenuBg(raw);
  requestAnimationFrame(loop);
}
let menuPan = 0;
function drawMenuBg(dt) {
  menuPan += dt * 4; ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = '#1a4f8f'; ctx.fillRect(0, 0, W, H);
  const z = Math.max(W / MW, H / MH) * 1.25; ctx.imageSmoothingEnabled = false;
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-MW / 2 - Math.sin(menuPan * .02) * 40, -MH / 2); ctx.drawImage(terrCanvas, 0, 0); ctx.drawImage(ownCanvas, 0, 0); ctx.restore();
  ctx.fillStyle = 'rgba(8,16,40,.45)'; ctx.fillRect(0, 0, W, H);
}

/* ================= Menu ================= */
function refreshMenu() {
  $('pname').value = save.name; for (const b of document.querySelectorAll('[data-diff]')) b.classList.toggle('on', +b.dataset.diff === save.diff);
  for (const b of document.querySelectorAll('[data-map]')) b.classList.toggle('on', b.dataset.map === save.map);
  for (const b of document.querySelectorAll('[data-bots]')) b.classList.toggle('on', +b.dataset.bots === save.bots);
  for (const b of document.querySelectorAll('[data-size]')) b.classList.toggle('on', b.dataset.size === (save.size || 'normal'));
  $('stats').textContent = `Games ${save.games} · Wins ${save.wins} · Best ${save.best}%`;
  $('snd').textContent = save.sound ? '🔊' : '🔇'; $('mus').style.opacity = save.music ? 1 : .45;
}
document.querySelectorAll('[data-diff]').forEach(b => b.onclick = () => { save.diff = +b.dataset.diff; persist(); refreshMenu(); play('ui'); });
document.querySelectorAll('[data-map]').forEach(b => b.onclick = () => { save.map = b.dataset.map; persist(); refreshMenu(); play('ui'); previewMap(); });
document.querySelectorAll('[data-size]').forEach(b => b.onclick = () => { save.size = b.dataset.size; persist(); refreshMenu(); play('ui'); previewMap(); });
$('watch').onclick = () => { $('end').classList.add('hidden'); G.phase = 'spec'; play('ui'); log('👁️ Spectating... the war goes on'); };
const mini = $('mini'), mctx = mini.getContext('2d');
function drawMini() {
  if (!G.me || mini.offsetParent === null) return; const w = mini.width, h = mini.height; mctx.imageSmoothingEnabled = true;
  mctx.drawImage(terrCanvas, 0, 0, w, h); mctx.drawImage(ownCanvas, 0, 0, w, h);
  const sx = w / MW, sy = h / MH, vw = W / cam.z, vh = H / cam.z; mctx.strokeStyle = '#fff'; mctx.lineWidth = 1.5; mctx.strokeRect((cam.x - vw / 2) * sx, (cam.y - vh / 2) * sy, vw * sx, vh * sy);
  for (const m of G.missiles) { mctx.fillStyle = '#ff4040'; mctx.fillRect(m.tx * sx - 2, m.ty * sy - 2, 4, 4); }
}
mini.addEventListener('pointerdown', e => { const r = mini.getBoundingClientRect(); cam.tx = (e.clientX - r.left) / r.width * MW; cam.ty = (e.clientY - r.top) / r.height * MH; cam.tz = cam.z; play('ui', .4); e.stopPropagation(); });
function drawGraph() {
  const c = $('graph'), x = c.getContext('2d'), w = c.width, h = c.height; x.clearRect(0, 0, w, h); const hist = G.hist; if (hist.length < 2) return;
  const top = G.players.slice().sort((a, b) => b.peak - a.peak).slice(0, 5); if (!top.includes(G.me)) top.push(G.me);
  let maxS = .05; for (const s of hist) for (const p of top) maxS = Math.max(maxS, s.s[p.id] || 0);
  x.strokeStyle = 'rgba(255,255,255,.1)'; x.lineWidth = 1; for (let k = 1; k < 4; k++) { x.beginPath(); x.moveTo(0, h * k / 4); x.lineTo(w, h * k / 4); x.stroke(); }
  for (const p of top) { x.strokeStyle = css(p.color); x.lineWidth = p === G.me ? 3.5 : 1.8; x.beginPath(); hist.forEach((s, k) => { const px = k / (hist.length - 1) * w, py = h - (s.s[p.id] || 0) / maxS * (h - 6) - 3; k ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); }
  x.fillStyle = 'rgba(255,255,255,.6)'; x.font = '700 10px Inter, system-ui'; x.fillText(Math.round(maxS * 100) + '%', 4, 12);
}
document.querySelectorAll('[data-bots]').forEach(b => b.onclick = () => { save.bots = +b.dataset.bots; persist(); refreshMenu(); play('ui'); });
$('pname').oninput = e => { save.name = e.target.value.replace(/[<>]/g, ''); persist(); };
$('play').onclick = () => { ensureAudio(); play('confirm'); newGame(); setRatio(save.ratio); };
$('again').onclick = async () => { play('ui'); await Ads.midgame(); newGame(); };
$('toMenu').onclick = async () => { play('ui'); await Ads.midgame(); toMenu(); };
$('quit').onclick = () => { if (G.phase === 'play' || G.phase === 'prep') { if (G.me.alive && G.phase === 'play') { G.me.alive = false; endGame(false); } else toMenu(); } };
$('snd').onclick = () => { ensureAudio(); save.sound = save.sound ? 0 : 1; persist(); applyVol(); refreshMenu(); };
$('mus').onclick = () => { ensureAudio(); save.music = save.music ? 0 : 1; persist(); applyVol(); refreshMenu(); };
$('help').onclick = () => $('howto').classList.toggle('hidden');
$('howClose').onclick = () => $('howto').classList.add('hidden');
$('spd').onclick = () => { G.speed = G.speed === 1 ? 2 : G.speed === 2 ? 3 : 1; $('spd').textContent = '⏩ x' + G.speed; play('ui', .7); };
function toMenu() { G.phase = 'menu'; Ads.stop(); $('hud').classList.add('hidden'); $('end').classList.add('hidden'); $('phase').classList.add('hidden'); $('menu').classList.remove('hidden'); previewMap(); refreshMenu(); }
function previewMap() { allocMap(save.size); owner.fill(-1); ownImg = octx2.createImageData(MW, MH); octx2.clearRect(0, 0, MW, MH); genMap(save.map, Math.floor(Math.random() * 1e6)); paintTerrain(); }

addEventListener('resize', () => { resize(); clampCam(); });
document.addEventListener('visibilitychange', () => { if (AC) document.hidden ? AC.suspend() : AC.resume(); });
resize(); previewMap(); refreshMenu(); setRatio(save.ratio);
Ads.init().then(() => Ads.loaded());
loadAudio();
requestAnimationFrame(loop);
window.__tc = { G, cam, fitCamera, save, newGame, beginBattle, attackTile, build, launchNuke, sendBoat, buildWarship, get owner() { return owner; }, get MW() { return MW; }, get MH() { return MH; }, get NT() { return NT; }, isLand, landCount: () => landCount, step };
})();
