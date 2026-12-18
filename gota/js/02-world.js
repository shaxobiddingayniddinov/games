'use strict';
// ===== B: world, terrain, navigation, models =====
let composer = null, renderer, scene, camera, sun, hemi, overlay, octx, camTarget = { x: 0, z: 0 };
// the three lanes, run through the classic map's towers (18-rules SPOTS_RAW): each leaves its own corner of the
// base between its two barracks, so the starts lie far apart; the top and bottom lanes turn at the map's corners
const LANES_RAW = [
  [[-100.6, 79], [-100.6, 67.2], [-96.6, 19.7], [-96.6, -24.8], [-96, -74], [-95.5, -90], [-90, -101], [-78.4, -106.7], [8.6, -105.7], [59.2, -107.7], [68, -107.4]],
  [[-79, 87], [-70.3, 78.4], [-55.1, 52.1], [-23.8, 28.8], [23.8, -28.8], [55.1, -52.1], [70.3, -78.4], [79, -87]],
  [[-68, 107.4], [-59.2, 107.7], [-8.6, 105.7], [78.4, 106.7], [90, 101], [95.5, 90], [96, 74], [96.6, 24.8], [96.6, -19.7], [100.6, -67.2], [100.6, -79]],
];
const LANE_NAMES = ['Yuqori', "O'rta", 'Pastki'];
const LANES = LANES_RAW.map(pts => {
  const p = pts.map(([x, z]) => ({ x: mk(x), z: mk(z) })); const seg = []; let L = 0;
  for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; const len = Math.hypot(b.x - a.x, b.z - a.z); seg.push({ a, b, len, s0: L }); L += len; }
  return { p, seg, L };
});
function laneAt(l, s) {
  s = clamp(s, 0, l.L);
  for (const g of l.seg) if (s <= g.s0 + g.len) { const t = (s - g.s0) / g.len; return { x: lerp(g.a.x, g.b.x, t), z: lerp(g.a.z, g.b.z, t) }; }
  const e = l.p[l.p.length - 1]; return { x: e.x, z: e.z };
}
function laneProj(l, x, z) {
  let best = 1e9, bs = 0;
  for (const g of l.seg) {
    const vx = g.b.x - g.a.x, vz = g.b.z - g.a.z; let t = ((x - g.a.x) * vx + (z - g.a.z) * vz) / (g.len * g.len); t = clamp(t, 0, 1);
    const px = g.a.x + vx * t, pz = g.a.z + vz * t; const dd = (px - x) ** 2 + (pz - z) ** 2;
    if (dd < best) { best = dd; bs = g.s0 + t * g.len; }
  }
  return { s: bs, d: Math.sqrt(best) };
}
const riverDist = (x, z) => Math.abs(x - z) / Math.SQRT2;

// ---------- obstacles & navigation grid ----------
const obstacles = []; // {x,z,r}
const CELL = 2, GN = MAP / CELL;
let navBlocked = new Uint8Array(GN * GN);
const OB_CELL = 8, OBN = MAP / OB_CELL; const obGrid = Array.from({ length: OBN * OBN }, () => []);
function addObstacle(x, z, r) { const o = { x, z, r }; obstacles.push(o); const cx = clamp(Math.floor((x + HALF) / OB_CELL), 0, OBN - 1), cz = clamp(Math.floor((z + HALF) / OB_CELL), 0, OBN - 1); obGrid[cz * OBN + cx].push(o); return o; }
function nearObstacles(x, z, fn) {
  const cx = Math.floor((x + HALF) / OB_CELL), cz = Math.floor((z + HALF) / OB_CELL);
  for (let j = cz - 1; j <= cz + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) { if (i < 0 || j < 0 || i >= OBN || j >= OBN) continue; for (const o of obGrid[j * OBN + i]) fn(o); }
}
// a cell is shut when a hero standing in its middle would touch the obstacle (heroes collide at r .6, see OB_BODY)
const NAV_PAD = .65;
// is there room for a unit of radius r at x,z?
function spotFree(x, z, r) { let ok = true; nearObstacles(x, z, o => { if (ok && (o.x - x) ** 2 + (o.z - z) ** 2 < (o.r + r) ** 2) ok = false; }); return ok; }
function buildNav() {
  navBlocked.fill(0);
  for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) {
    const x = -HALF + (i + .5) * CELL, z = -HALF + (j + .5) * CELL;
    if (Math.abs(x) > EDGE || Math.abs(z) > EDGE) { navBlocked[j * GN + i] = 1; continue; }
    nearObstacles(x, z, o => { if ((o.x - x) ** 2 + (o.z - z) ** 2 < (o.r + NAV_PAD) ** 2) navBlocked[j * GN + i] = 1; });
  }
}
const toCell = v => clamp(Math.floor((v + HALF) / CELL), 0, GN - 1);
const cellC = i => -HALF + (i + .5) * CELL;
function freeCellNear(ci, cj) {
  if (!navBlocked[cj * GN + ci]) return [ci, cj];
  for (let r = 1; r < 12; r++) for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) {
    if (i < 0 || j < 0 || i >= GN || j >= GN) continue; if (!navBlocked[j * GN + i]) return [i, j];
  }
  return [ci, cj];
}
function lineFree(x0, z0, x1, z1) {
  const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / (CELL * .5));
  for (let k = 0; k <= n; k++) { const t = k / n; if (navBlocked[toCell(lerp(z0, z1, t)) * GN + toCell(lerp(x0, x1, t))]) return false; }
  return true;
}
const _g = new Float32Array(GN * GN), _f = new Float32Array(GN * GN), _from = new Int32Array(GN * GN), _st = new Uint8Array(GN * GN);
function findPath(x0, z0, x1, z1) {
  if (lineFree(x0, z0, x1, z1)) return [{ x: x1, z: z1 }];
  let [si, sj] = freeCellNear(toCell(x0), toCell(z0)); let [ei, ej] = freeCellNear(toCell(x1), toCell(z1));
  const S = sj * GN + si, E = ej * GN + ei; _st.fill(0);
  const heap = []; const push = n => { heap.push(n); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (_f[heap[p]] <= _f[heap[i]]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (; ;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && _f[heap[l]] < _f[heap[m]]) m = l; if (r < heap.length && _f[heap[r]] < _f[heap[m]]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  const h = (i, j) => { const dx = Math.abs(i - ei), dy = Math.abs(j - ej); return (dx + dy) + (1.4142 - 2) * Math.min(dx, dy); };
  _g[S] = 0; _f[S] = h(si, sj); _st[S] = 1; _from[S] = -1; push(S); let found = false, it = 0;
  while (heap.length && it++ < 20000) {
    const c = pop(); if (_st[c] === 2) continue; _st[c] = 2; if (c === E) { found = true; break; }
    const ci = c % GN, cj = (c / GN) | 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue; const ni = ci + di, nj = cj + dj; if (ni < 0 || nj < 0 || ni >= GN || nj >= GN) continue;
      const n = nj * GN + ni; if (navBlocked[n] || _st[n] === 2) continue;
      if (di && dj && (navBlocked[cj * GN + ni] || navBlocked[nj * GN + ci])) continue;
      const g = _g[c] + (di && dj ? 1.4142 : 1);
      if (_st[n] !== 1 || g < _g[n]) { _g[n] = g; _f[n] = g + h(ni, nj); _from[n] = c; _st[n] = 1; push(n); }
    }
  }
  if (!found) return [{ x: x1, z: z1 }];
  const cells = []; for (let c = E; c !== -1; c = _from[c]) cells.push(c); cells.reverse();
  const pts = cells.map(c => ({ x: cellC(c % GN), z: cellC((c / GN) | 0) })); pts.push({ x: x1, z: z1 });
  const out = []; let cx = x0, cz = z0, k = 0;
  while (k < pts.length) { let far = k; for (let m = pts.length - 1; m > k; m--) if (lineFree(cx, cz, pts[m].x, pts[m].z)) { far = m; break; } out.push(pts[far]); cx = pts[far].x; cz = pts[far].z; k = far + 1; }
  return out;
}

// ---------- materials & helpers ----------
const _mats = {};
function M(col, o = {}) { const k = col + JSON.stringify(o); return _mats[k] || (_mats[k] = Toon.convert(new T.MeshStandardMaterial(Object.assign({ color: col, flatShading: true, roughness: .75, metalness: .05 }, o)))); }
function E(col, intensity = 1.6) { return M(col, { emissive: col, emissiveIntensity: intensity, roughness: .4 }); }
function mesh(geo, mat, x = 0, y = 0, z = 0, cast = true) { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; return m; }
let glowTex = null;
function getGlow() {
  if (glowTex || HEADLESS) return glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.3, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); glowTex = new T.CanvasTexture(c); return glowTex;
}
function glow(col, size, op = .8) { const s = new T.Sprite(new T.SpriteMaterial({ map: getGlow(), color: col, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false })); s.scale.set(size, size, 1); return s; }

// ---------- scene ----------
function initScene() {
  scene = new T.Scene();
  scene.background = new T.Color(0x0d1a17);
  scene.fog = new T.Fog(0x0d1a17, LOOK.fog.near, LOOK.fog.far);
  camera = new T.PerspectiveCamera(55, 1, 1, 600);   // a 70-degree view across a 4:3 screen, as classic strategy cameras use
  hemi = new T.HemisphereLight(0xcfe3ff, 0x3a2f1c, .95); scene.add(hemi);
  // the sun casts the shadows from high up; the key light (LOOK) gives the low warm light from the viewer's left
  sun = new T.DirectionalLight(0xfff0d6, LOOK.sunI); sun.position.set(...LOOK.shadowDir); sun.castShadow = true;
  sun.shadow.mapSize.set(Q.shadowMap, Q.shadowMap); const sc = sun.shadow.camera; sc.left = -55; sc.right = 55; sc.top = 55; sc.bottom = -55; sc.near = 10; sc.far = 200; sun.shadow.bias = -.0008;
  scene.add(sun); scene.add(sun.target); LOOK.lights(scene);
  // cool rim light from behind so characters separate from the ground
  const rim = new T.DirectionalLight(0x9fd0ff, .55); rim.position.set(40, 30, -60); scene.add(rim);
  if (!HEADLESS) {
    renderer = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, Q.pr));
    renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = Q.shadows; renderer.shadowMap.type = T.PCFSoftShadowMap;
    $('view').appendChild(renderer.domElement);
    if ((Q.bloom || Q.grade) && T.EffectComposer) {
      try {
        composer = new T.EffectComposer(renderer); composer.addPass(new T.RenderPass(scene, camera));
        if (Q.bloom) composer.addPass(new T.UnrealBloomPass(new T.Vector2(innerWidth, innerHeight), .55, .5, .8));
        composer.addPass(new T.OutputPass());
        if (Q.grade && typeof makeGradePass === 'function') composer.addPass(makeGradePass());
      } catch (e) { composer = null; }
    }
    overlay = $('ov'); octx = overlay.getContext('2d');
  }
  buildTerrain();
}

let groundCanvas;
function paintGround(size) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); groundCanvas = c;
  const S = size / MAP, W = v => (v + HALF) * S;
  const grd = g.createLinearGradient(0, size, size, 0);
  grd.addColorStop(0, '#7f9a46'); grd.addColorStop(.42, '#688a42'); grd.addColorStop(.58, '#527c58'); grd.addColorStop(1, '#466e66');   // painted olive greens (LOOK)
  g.fillStyle = grd; g.fillRect(0, 0, size, size);
  for (let i = 0; i < 2600; i++) {
    const x = Math.random() * size, y = Math.random() * size, r = rand(3, 26) * S;
    const sunSide = (x - (size - y)) / size; // <0 sun
    g.fillStyle = sunSide < 0 ? `hsla(${rand(55, 95)},${rand(25, 45)}%,${rand(24, 50)}%,.17)` : `hsla(${rand(140, 190)},${rand(20, 40)}%,${rand(22, 44)}%,.17)`;
    g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill();
  }
  paintBlight(g, size, S, W);
  // river
  g.save(); g.translate(size / 2, size / 2); g.rotate(Math.PI / 4);
  const rw = 12 * S; const rg = g.createLinearGradient(0, -rw, 0, rw);
  rg.addColorStop(0, 'rgba(60,62,44,0)'); rg.addColorStop(.3, 'rgba(78,74,52,.85)'); rg.addColorStop(.5, '#4d5a4c'); rg.addColorStop(.7, 'rgba(78,74,52,.85)'); rg.addColorStop(1, 'rgba(60,62,44,0)'); // muddy creek bed seen through the water
  g.fillStyle = rg;
  for (let t = -RIVER_END; t < RIVER_END; t += 2) { // narrowing toward both dry ends
    const w = clamp((riverW(t / Math.SQRT2, t / Math.SQRT2) - .3) / .7, 0, 1); if (w <= 0) continue; // ends where the water does
    g.save(); g.translate(t * S, 0); g.scale(1, w); g.fillRect(0, -rw, 2 * S + 1, rw * 2); g.restore();
  }
  // the dirt trail on from each dry end to the lane corner: worn earth, a lighter rut and a few flat stones
  for (const sg of [1, -1]) {
    const t0 = sg * TRAIL_A, t1 = sg * (TRAIL_B - 4), tw = TRAIL_W * S;
    const tg = g.createLinearGradient(t0 * S, 0, t1 * S, 0); tg.addColorStop(0, 'rgba(96,84,58,0)'); tg.addColorStop(.18, 'rgba(110,92,62,.8)'); tg.addColorStop(1, 'rgba(150,124,84,.9)');
    g.fillStyle = 'rgba(60,48,30,.35)'; g.fillRect(Math.min(t0, t1) * S, -tw * 1.35, Math.abs(t1 - t0) * S, tw * 2.7);
    g.fillStyle = tg; g.fillRect(Math.min(t0, t1) * S, -tw, Math.abs(t1 - t0) * S, tw * 2);
    for (let t = TRAIL_A + 6; t < TRAIL_B - 8; t += rand(4, 7)) { g.fillStyle = `rgba(${rand(120, 160) | 0},${rand(112, 140) | 0},${rand(96, 120) | 0},.7)`; g.beginPath(); g.ellipse(sg * t * S, rand(-1.4, 1.4) * S, rand(.6, 1.1) * S, rand(.4, .8) * S, rand(0, 3), 0, 6.3); g.fill(); }
  }
  g.restore();
  // lanes
  const path = l => { g.beginPath(); l.p.forEach((p, i) => i ? g.lineTo(W(p.x), W(p.z)) : g.moveTo(W(p.x), W(p.z))); };
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (const l of LANES) { path(l); g.strokeStyle = 'rgba(70,52,30,.55)'; g.lineWidth = 12 * S; g.stroke(); }
  for (const l of LANES) { path(l); g.strokeStyle = '#b89a68'; g.lineWidth = 9 * S; g.stroke(); }
  // the worn middle of a lane is a little paler; pebbles, ruts and cracks come from the painted dirt tile (LOOK)
  for (const l of LANES) { path(l); g.strokeStyle = 'rgba(214,190,140,.28)'; g.lineWidth = 5 * S; g.stroke(); }
  for (let i = 0; i < 1800; i++) { const l = LANES[i % 3], p = laneAt(l, Math.random() * l.L); rand(0, 1); rand(0, 1); rand(0, 1); rand(0, 1); rand(0, 1); rand(0, 1); }   // keeps the seeded draws the woods use after this
  // bases
  [[BASE_C[0], '#d8c08c', '#b59456'], [BASE_C[1], '#8d8199', '#4f4560']].forEach(([b, c1, c2], t) => {
    const R = BASE_R - 4;
    g.fillStyle = 'rgba(30,24,14,.35)'; g.beginPath(); g.arc(W(b.x), W(b.z), (R + 2) * S, 0, 6.3); g.fill();
    g.fillStyle = c2; g.beginPath(); g.arc(W(b.x), W(b.z), R * S, 0, 6.3); g.fill();
    for (let r = R - 2; r > 4; r -= 4.5) { g.strokeStyle = c1; g.lineWidth = 1.6 * S; g.beginPath(); g.arc(W(b.x), W(b.z), r * S, 0, 6.3); g.stroke(); }
    for (let a = 0; a < 16; a++) { const an = a / 16 * Math.PI * 2; g.strokeStyle = c1; g.lineWidth = .8 * S; g.beginPath(); g.moveTo(W(b.x + Math.cos(an) * 5), W(b.z + Math.sin(an) * 5)); g.lineTo(W(b.x + Math.cos(an) * R), W(b.z + Math.sin(an) * R)); g.stroke(); }
    const f = FOUNT[t]; g.fillStyle = t ? '#5b3f8a' : '#c99b45'; g.beginPath(); g.arc(W(f.x), W(f.z), 9 * S, 0, 6.3); g.fill();
  });
  // flowers
  for (let i = 0; i < 1400; i++) {
    const x = rand(-HALF, HALF), z = rand(-HALF, HALF); const sunSide = x - z < 0; if (!sunSide) continue; // nothing blooms in the blight
    g.fillStyle = sunSide ? ['#f4d35e', '#ee964b', '#f95738', '#fff'][i % 4] : ['#a0c4ff', '#bdb2ff', '#caffbf', '#fff'][i % 4];
    g.globalAlpha = .7; g.beginPath(); g.arc(W(x), W(z), rand(.15, .4) * S, 0, 6.3); g.fill(); g.globalAlpha = 1;
  }
  return c;
}

// the Moon clan's half (x > z) is dead land: ashen violet soil, cracks, bone flecks and faint glowing pools.
// Its edge runs ragged along the river, so the river bed hides the seam.
const BLIGHT_EDGE = 6; // how far the blight reaches past the river's centre line, map units
const isBlight = (x, z) => x - z > BLIGHT_EDGE * Math.SQRT2 * (0.6 + 0.4 * Math.sin(x * .13) * Math.cos(z * .11));
function paintBlight(g, size, S, W) {
  g.save();
  g.beginPath(); // the Moon triangle, its river side wavy
  const steps = 60; // along the river from the top-left corner to the bottom-right, then the top-right corner
  for (let i = 0; i <= steps; i++) { const t = i / steps, v = -HALF + t * MAP, off = (BLIGHT_EDGE + 3 * Math.sin(t * 37) + 2 * Math.sin(t * 91)) * Math.SQRT2; g.lineTo(W(v + off / 2), W(v - off / 2)); }
  g.lineTo(size, 0); g.closePath(); g.clip();
  const bg = g.createLinearGradient(size, 0, size * .5, size * .5);
  bg.addColorStop(0, '#2a2433'); bg.addColorStop(.6, '#3a3343'); bg.addColorStop(1, '#4a4350');
  g.fillStyle = bg; g.fillRect(0, 0, size, size);
  for (let i = 0; i < 3200; i++) { // ash and soot blotches
    const x = Math.random() * size, y = Math.random() * size; if (x < y) continue;
    g.fillStyle = `hsla(${rand(255, 290)},${rand(8, 22)}%,${rand(14, 34)}%,.16)`; g.beginPath(); g.arc(x, y, rand(3, 22) * S, 0, 6.3); g.fill();
  }
  g.lineCap = 'round';
  for (let i = 0; i < 520; i++) { // cracks: short crooked dark lines
    let x = Math.random() * size, y = Math.random() * size; if (x < y) continue;
    g.strokeStyle = `rgba(12,8,18,${rand(.35, .7)})`; g.lineWidth = rand(.25, .7) * S; g.beginPath(); g.moveTo(x, y);
    let a = rand(0, 6.28); for (let k = 0; k < 6; k++) { a += rand(-.9, .9); x += Math.cos(a) * rand(1.5, 4) * S; y += Math.sin(a) * rand(1.5, 4) * S; g.lineTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < 90; i++) { // faint violet pools where the blight seeps up
    const x = Math.random() * size, y = Math.random() * size; if (x < y + 12 * S) continue;
    const r = rand(4, 11) * S, rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, 'rgba(160,90,230,.38)'); rg.addColorStop(.5, 'rgba(110,60,170,.18)'); rg.addColorStop(1, 'rgba(60,30,90,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, 6.3); g.fill();
  }
  for (let i = 0; i < 1600; i++) { // bone flecks
    const x = Math.random() * size, y = Math.random() * size; if (x < y) continue;
    g.fillStyle = `rgba(${rand(200, 235)},${rand(195, 225)},${rand(175, 200)},.55)`; g.beginPath(); g.arc(x, y, rand(.12, .3) * S, 0, 6.3); g.fill();
  }
  g.restore();
}
let riverTex, treeMeshes = [], grassMat = null;
// woods: a few crossed waves make dense groves and open glades; walkways keep every camp reachable
// from the nearest lanes and from the camps next to it
const TREE_STEP = 3.8, FOOTPATHS = 90, FOOTPATH_W = 2.3;
// the same for every quality and every player: online, the host's trees are the ones everybody bumps into
const TREE_COUNT = 1800, WOODS_SEED = 7001;
// a fixed-seed Math.random while the map is built, so every match and every player gets the same map
let _rnd0 = null;
function seedRandom(seed) {
  _rnd0 = _rnd0 || Math.random; let s = seed >>> 0;
  Math.random = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function unseedRandom() { if (_rnd0) { Math.random = _rnd0; _rnd0 = null; } }
// trees block with their trunk, not their crown: a hero (r 1) fits between most neighbours, as in a real wood
const treeBlockR = (s, clump) => clump ? .95 * s : .5 * s + .25;
function forestPoints() {
  const ph = Array.from({ length: 6 }, () => rand(0, 6.28));
  const dens = (x, z) => Math.sin(x * .061 + ph[0]) * Math.sin(z * .057 + ph[1]) + .55 * Math.sin((x + z) * .097 + ph[2]) + .45 * Math.sin((x - z) * .121 + ph[3]) + .3 * Math.sin(x * .19 + ph[4]) * Math.cos(z * .17 + ph[5]);
  const ways = [];
  const camps = CAMPS.filter(c => !c.boss);
  for (const c of [...camps, ...CAMPS.filter(c => c.boss)]) {
    const near = LANES.map(l => { const p = laneProj(l, c.x, c.z); return { d: p.d, p: laneAt(l, p.s) }; }).sort((a, b) => a.d - b.d);
    for (const n of near.slice(0, c.boss ? 3 : 2)) ways.push([c, n.p]);
    for (const o of camps) if (o !== c && Math.sign(o.x - o.z) === Math.sign(c.x - c.z) && Math.hypot(o.x - c.x, o.z - c.z) < 50) ways.push([c, o]);
  }
  // footpaths: short crooked trails that cut through the groves, so a hero can slip through the woods
  // and not only go round them (each trail is a chain of segments that turns a little at every step)
  const paths = [];
  for (let i = 0; i < FOOTPATHS; i++) {
    let x = rand(-HALF + 15, HALF - 15), z = rand(-HALF + 15, HALF - 15), a = rand(0, 6.28);
    if (BASE.some(b => Math.hypot(x - b.x, z - b.z) < 40)) continue;
    for (let k = 0; k < 5; k++) {
      const L = rand(7, 12), nx = clamp(x + Math.cos(a) * L, -HALF + 6, HALF - 6), nz = clamp(z + Math.sin(a) * L, -HALF + 6, HALF - 6);
      paths.push([{ x, z }, { x: nx, z: nz }]); x = nx; z = nz; a += rand(-.7, .7);
    }
  }
  const segD = (x, z, a, b) => { const vx = b.x - a.x, vz = b.z - a.z, L2 = vx * vx + vz * vz || 1; const t = clamp(((x - a.x) * vx + (z - a.z) * vz) / L2, 0, 1); return Math.hypot(x - a.x - vx * t, z - a.z - vz * t); };
  const ok = (x, z) => {
    if (Math.abs(x) > HALF - 3 || Math.abs(z) > HALF - 3) return false;
    for (const l of LANES) if (laneProj(l, x, z).d < 10) return false;
    if (riverDist(x, z) < 9 && gy(x, z) < -.2) return false;
    if (trailDist(x, z) < TRAIL_W + 3.5) return false; // the trail from the dry creek up to the lane stays open
    if (slopeAt(x, z) > .4 || onRamp(x, z)) return false; // cliffs carry rocks, ramps stay open
    for (const b of BASE_C) if (Math.hypot(x - b.x, z - b.z) < BASE_R + 4) return false;
    for (const s of SIDE_SHOPS) if (Math.hypot(x - s.x, z - s.z) < 13) return false; // a clearing round each roadside stall
    for (const c of CAMPS) if (Math.hypot(x - c.x, z - c.z) < (c.boss ? 13 : 9)) return false;
    for (const w of ways) if (segD(x, z, w[0], w[1]) < 3.4) return false;
    for (const w of paths) if (segD(x, z, w[0], w[1]) < FOOTPATH_W) return false;
    return true;
  };
  const pts = [], step = TREE_STEP;
  for (let x = -HALF + 3; x < HALF - 3; x += step) for (let z = -HALF + 3; z < HALF - 3; z += step) {
    const px = x + rand(-1, 1), pz = z + rand(-1, 1);
    if (ok(px, pz)) pts.push({ x: px, z: pz, s: rand(.8, 1.35), d: dens(px, pz) + (Math.max(Math.abs(px), Math.abs(pz)) < mk(86) ? .6 : 0) }); // the jungle inside the lanes is filled first
  }
  // over the quality's budget the sparsest spots go first, so groves stay thick and glades open up
  const n = TREE_COUNT;
  return pts.length > n ? pts.sort((a, b) => b.d - a.d).slice(0, n) : pts;
}
const decor = [];
function buildTerrain() {
  // the whole map is drawn from fixed seeds: the same ground, woods, rocks and camp props in every match
  seedRandom(WOODS_SEED + 1);
  // ground
  const gc = paintGround(Q.ground);
  const tex = new T.CanvasTexture(gc); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  // the relief: cliffs become solid first, so trees, rocks and the nav grid all see them
  const cliffs = addCliffObstacles();
  const ground = new T.Mesh(groundGeometry(Math.round(MAP / (Q.ground < 2048 ? 1.4 : 1))), LOOK.ground(new T.MeshStandardMaterial({ map: tex, roughness: .95, vertexColors: true })));
  ground.receiveShadow = true; scene.add(ground);
  const outer = new T.Mesh(new T.PlaneGeometry(900, 900), new T.MeshStandardMaterial({ color: 0x1f3a2a, roughness: 1 }));
  outer.rotation.x = -Math.PI / 2; outer.position.y = RIVER_BED - .5; scene.add(outer); // below the river valley, which sinks under 0
  // river shimmer
  if (!HEADLESS) {
    const rc = document.createElement('canvas'); rc.width = 64; rc.height = 256; const rg = rc.getContext('2d');
    for (let i = 0; i < 70; i++) { rg.fillStyle = `rgba(220,250,255,${rand(.05, .25)})`; rg.fillRect(rand(0, 64), rand(0, 256), rand(1, 3), rand(8, 30)); }
    riverTex = new T.CanvasTexture(rc); riverTex.wrapS = riverTex.wrapT = T.RepeatWrapping; riverTex.repeat.set(1, 10);
  }
  const river = new T.Mesh(new T.PlaneGeometry(10, RIVER_END * 2), new T.MeshBasicMaterial({ map: riverTex, transparent: true, opacity: .1, depthWrite: false, blending: T.AdditiveBlending }));
  river.rotation.x = -Math.PI / 2; river.rotation.z = Math.PI / 4; river.position.y = WATER_Y + .03; scene.add(river);
  // the water fills the valley; the banks rise through it, so its edge follows the relief
  scene.add(makeWater()); initMotes();
  buildCliffRocks(cliffs);

  // trees (and the rocks after them) come from a fixed seed
  seedRandom(WOODS_SEED);
  const pts = forestPoints();
  for (let a = -HALF + 2; a <= HALF - 2; a += 3.4) for (const [x, z] of [[a, -HALF + 2], [a, HALF - 2], [-HALF + 2, a], [HALF - 2, a]]) { if (pts.every(p => (p.x - x) ** 2 + (p.z - z) ** 2 > 9)) pts.push({ x, z, s: rand(1, 1.5) }); }
  const m4 = new T.Matrix4(), q = new T.Quaternion(), sv = new T.Vector3(), pv = new T.Vector3(), col = new T.Color();
  if (ASSETS.ok) { buildNature(pts); } else {
  const n = pts.length;
  const trunk = new T.InstancedMesh(new T.CylinderGeometry(.22, .35, 1.6, 6), M(0x5b3b24), n);
  const fol1 = new T.InstancedMesh(new T.ConeGeometry(1.7, 3.2, 7), M(0xffffff), n);
  const fol2 = new T.InstancedMesh(new T.ConeGeometry(1.2, 2.4, 7), M(0xffffff), n);
  const sunC = [0x4f7a2a, 0x5f8a32, 0x3f6a2a, 0x6a8a36], moonC = [0x3a3346, 0x4a3f5a, 0x2f2a3a, 0x52466a];
  pts.forEach((p, i) => {
    const sh = p.s; q.setFromAxisAngle(new T.Vector3(0, 1, 0), Math.random() * 6);
    const py = gy(p.x, p.z);
    m4.compose(pv.set(p.x, py + .8 * sh, p.z), q, sv.set(sh, sh, sh)); trunk.setMatrixAt(i, m4);
    m4.compose(pv.set(p.x, py + 2.9 * sh, p.z), q, sv.set(sh, sh, sh)); fol1.setMatrixAt(i, m4);
    m4.compose(pv.set(p.x, py + 4.4 * sh, p.z), q, sv.set(sh, sh, sh)); fol2.setMatrixAt(i, m4);
    const arr = isBlight(p.x, p.z) ? moonC : sunC; col.setHex(arr[(Math.random() * 4) | 0]).offsetHSL(0, 0, rand(-.05, .05));
    fol1.setColorAt(i, col); col.offsetHSL(0, 0, .06); fol2.setColorAt(i, col);
    addObstacle(p.x, p.z, treeBlockR(sh));
  });
  [trunk, fol1, fol2].forEach(m => { m.castShadow = true; m.receiveShadow = true; scene.add(m); });
  treeMeshes = [trunk, fol1, fol2];
  }
  // rocks
  if (!ASSETS.ok) {
  const rocks = new T.InstancedMesh(new T.DodecahedronGeometry(1, 0), M(0x8a8478), 70); let ri = 0;
  for (let i = 0; i < 400 && ri < 70; i++) {
    const x = rand(-HALF + 10, HALF - 10), z = rand(-HALF + 10, HALF - 10); let ok = true; for (const l of LANES) if (laneProj(l, x, z).d < 7.5) ok = false;
    if (!ok || riverDist(x, z) < 3 || trailDist(x, z) < TRAIL_W + 3 || BASE.some(b => Math.hypot(x - b.x, z - b.z) < 32) || CAMPS.some(c => Math.hypot(x - c.x, z - c.z) < 7)) continue;
    if (slopeAt(x, z) > .35) continue; const s = rand(.6, 1.6); m4.compose(pv.set(x, gy(x, z) + s * .4, z), q.setFromEuler(new T.Euler(rand(0, 3), rand(0, 3), 0)), sv.set(s, s * .7, s)); rocks.setMatrixAt(ri++, m4); addObstacle(x, z, s * .9);
  }
  rocks.count = ri; rocks.castShadow = true; rocks.receiveShadow = true; scene.add(rocks);
  }
  // lanterns along lanes (decor, own style: tall poles with glowing lamps)
  for (const l of LANES) for (let s = 14; s < l.L - 10; s += 26) {
    const p = laneAt(l, s), p2 = laneAt(l, s + 1); const nx = -(p2.z - p.z), nz = p2.x - p.x; const side = (s / 26 | 0) % 2 ? 1 : -1;
    const x = p.x + nx * 6.2 * side, z = p.z + nz * 6.2 * side; const t = (x - z) < 0 ? 0 : 1;
    const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(.12, .16, 3.2, 5), M(0x3b2a1a), 0, 1.6, 0));
    g.add(mesh(new T.OctahedronGeometry(.35), E(TEAM_COL[t], 1.4), 0, 3.4, 0, false)); const gl = glow(TEAM_COL[t], 3, .5); gl.position.y = 3.4; g.add(gl);
    g.position.set(x, gy(x, z), z); scene.add(g); decor.push(g);
  }
  // grass tufts
  const gn = Q.grass; grassMat = new T.MeshStandardMaterial({ color: 0xffffff, flatShading: true, roughness: .8 }); if (typeof windify === 'function') windify(grassMat, .35);
  const grass = new T.InstancedMesh(new T.ConeGeometry(.22, 1, 3).translate(0, .5, 0), grassMat, gn); let gi = 0;
  for (let i = 0; i < gn * 4 && gi < gn; i++) {
    const x = rand(-HALF + 6, HALF - 6), z = rand(-HALF + 6, HALF - 6); let ok = riverDist(x, z) > 8.5 || gy(x, z) > -.1; if (!ok) continue;
    for (const l of LANES) if (laneProj(l, x, z).d < 6) { ok = false; break; } if (!ok || trailDist(x, z) < TRAIL_W || BASE.some(b => Math.hypot(x - b.x, z - b.z) < 30)) continue;
    const dead = isBlight(x, z); if (dead && Math.random() < .6) continue; if (slopeAt(x, z) > .45) continue;
    const s = rand(.5, 1.2) * (dead ? .8 : 1); m4.compose(pv.set(x, gy(x, z) - .05, z), q.setFromEuler(new T.Euler(rand(-.25, .25), rand(0, 6), rand(-.25, .25))), sv.set(s, s, s)); grass.setMatrixAt(gi, m4);
    if (dead) col.setHSL(rand(.72, .8), rand(.08, .18), rand(.22, .34)); else col.setHSL(rand(.22, .3), .5, rand(.24, .38));
    grass.setColorAt(gi, col); gi++;
  }
  grass.count = gi; grass.receiveShadow = true; scene.add(grass);
  // banners around bases
  for (let t = 0; t < 2; t++) for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + .2, b = BASE_C[t]; const x = b.x + Math.cos(a) * (BASE_R - 5), z = b.z + Math.sin(a) * (BASE_R - 5);
    let near = false; for (const l of LANES) if (laneProj(l, x, z).d < 6) near = true; if (near) continue;
    const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(.13, .16, 7, 6), M(0x3b2a1a), 0, 3.5, 0));
    g.add(mesh(new T.ConeGeometry(.3, .7, 6), E(TEAM_COL[t], 1), 0, 7.3, 0, false));
    const fl = new T.Group(); fl.position.set(0, 6.4, 0); const cloth = mesh(new T.PlaneGeometry(1.8, 3.2, 1, 3), M(t ? 0x4a2f78 : 0xd98a2a, { side: T.DoubleSide }), .95, -1.4, 0); fl.add(cloth);
    fl.add(mesh(new T.CircleGeometry(.45, 6), E(t ? 0xcfe8ff : 0xffe7a0, .8), .95, -1.1, .02, false));
    fl.userData = { base: rand(0, 6), ph: rand(0, 6) }; g.add(fl); banners.push(fl);
    g.position.set(x, gy(x, z), z); scene.add(g); addObstacle(x, z, .5);
  }
  unseedRandom();
  buildNav();
}
const banners = [];
// every tower and barracks spot (18-rules), so props and decorations keep clear of them
function getTowerSpots() { return structureSpots().map(s => ({ x: s.x, z: s.z, r: s.r })); }
function buildNature(pts) {
  const towerSpots = getTowerSpots();
  // deeper, less candy greens (LOOK)
  const col = new T.Color(); const sunT = [0xa8bc88, 0x98b07e, 0xb4b88a, 0x8ea676], moonT = [0x8c84a4, 0x7a7092, 0x9a8fb4, 0x6f6888];
  const tint = (x, z) => col.setHex((isBlight(x, z) ? moonT : sunT)[(Math.random() * 4) | 0]).clone();
  // withered trees on the blight; the bark texture is brown, a cold tint turns it ashen
  const deadT = [0xd0d4ff, 0xc0c4f4, 0xdcd4ff, 0xb4b8ec], hasDead = !!ASSETS.props.DeadTreeA;
  const by = {};
  for (const p of pts) {
    if (hasDead && isBlight(p.x, p.z)) {
      const key = ['DeadTreeA', 'DeadTreeB', 'DeadTreeC'][(Math.random() * 3) | 0];
      (by[key] = by[key] || []).push({ x: p.x, z: p.z, s: .68 * p.s, ry: rand(0, 6.28), col: col.setHex(deadT[(Math.random() * 4) | 0]).clone() });
      addObstacle(p.x, p.z, treeBlockR(p.s)); continue;
    }
    const r = Math.random(); const key = r < .38 ? 'treeA' : r < .76 ? 'treeB' : r < .88 ? 'treesA_s' : 'treesB_s';
    const single = key.length === 5; const s = (single ? 3.9 : 2.7) * p.s;
    (by[key] = by[key] || []).push({ x: p.x, z: p.z, s, ry: rand(0, 6.28), col: tint(p.x, p.z) });
    addObstacle(p.x, p.z, treeBlockR(p.s, !single));
  }
  for (const k in by) treeMeshes.push(...instanceProp(k, by[k], { cast: !IS_TOUCH }));
  // rocks
  const rk = { rockA: [], rockC: [], rockE: [] }; let rn = 0;
  for (let i = 0; i < 500 && rn < 60; i++) {
    const x = rand(-HALF + 10, HALF - 10), z = rand(-HALF + 10, HALF - 10); let ok = true; for (const l of LANES) if (laneProj(l, x, z).d < 7.5) ok = false;
    if (!ok || riverDist(x, z) < 3 || trailDist(x, z) < TRAIL_W + 3 || BASE.some(b => Math.hypot(x - b.x, z - b.z) < 32) || CAMPS.some(c => Math.hypot(x - c.x, z - c.z) < 7)) continue;
    if (slopeAt(x, z) > .35 || onRamp(x, z)) continue;
    if (hasDead && isBlight(x, z)) { const s = rand(.9, 1.5); (rk.BlightRock = rk.BlightRock || []).push({ x, z, s, ry: rand(0, 6.28) }); addObstacle(x, z, s * 1.1); rn++; continue; }
    const key = ['rockA', 'rockC', 'rockE'][rn % 3], s = rand(6, 11); rk[key].push({ x, z, s, ry: rand(0, 6.28) }); addObstacle(x, z, s * .2); rn++;
  }
  for (const k in rk) instanceProp(k, rk[k]);
  // bone piles strewn over the blight (decor only, walkable)
  if (hasDead) {
    const bones = [];
    for (let i = 0; i < 400 && bones.length < 110; i++) {
      const x = rand(-HALF + 8, HALF - 8), z = rand(-HALF + 8, HALF - 8); if (!isBlight(x, z) || (riverDist(x, z) < 8 && gy(x, z) < -.1)) continue;
      if (LANES.some(l => laneProj(l, x, z).d < 5.5)) continue;
      bones.push({ x, z, s: rand(.9, 1.5), ry: rand(0, 6.28) });
    }
    instanceProp('BonePile', bones, { cast: false });
  }
  // mountains around the valley
  const mt = { mountA: [], mountB: [], mountC: [], hillsA: [], hillsB: [] };
  for (let a = -HALF - 30; a <= HALF + 30; a += 17) for (const [x, z] of [[a, -HALF - 16], [a, HALF + 16], [-HALF - 16, a], [HALF + 16, a]]) {
    const k = ['mountA', 'mountB', 'mountC'][(Math.random() * 3) | 0]; mt[k].push({ x: x + rand(-4, 4), z: z + rand(-4, 4), s: rand(13, 18), ry: rand(0, 6.28), col: tint(x, z) });
  }
  for (let a = -HALF + 8; a <= HALF - 8; a += 26) for (const [x, z] of [[a, -HALF - 5], [a, HALF + 5], [-HALF - 5, a], [HALF + 5, a]]) mt[Math.random() < .5 ? 'hillsA' : 'hillsB'].push({ x: x + rand(-3, 3), z: z + rand(-3, 3), s: rand(7, 9), ry: rand(0, 6.28), col: tint(x, z) });
  for (const k in mt) instanceProp(k, mt[k], { cast: false });
  // water plants on the river
  const lil = [], pl = [];
  for (let i = 0; i < 90; i++) { const t = rand(-RIVER_END + 20, RIVER_END - 20), off = rand(-4, 4); const x = t / Math.SQRT2 + off / Math.SQRT2, z = t / Math.SQRT2 - off / Math.SQRT2; if (Math.abs(x) > HALF - 4 || Math.abs(z) > HALF - 4) continue; if (LANES.some(l => laneProj(l, x, z).d < 7) || gy(x, z) > WATER_Y - .15) continue; (i % 3 ? lil : pl).push({ x, z, s: rand(4, 7), ry: rand(0, 6.28), y: WATER_Y + .02 }); }
  instanceProp('lily', lil, { cast: false }); instanceProp('plant', pl, { cast: false });
  // base buildings and camp props
  for (let t = 0; t < 2; t++) {
    const b = BASE_C[t], side = t ? 'moon' : 'sun'; const placed = [];
    // the barracks are real buildings now (18-rules), so only the market, tents and gear dress the base
    const spots = [['tent', 6, 2], ['tent', 6, 2], ['rack', 7, 1.2], ['barrel', 6, .8], ['crate', 6, .9], ['target', 7, 1], ['barrel', 6, .8]];
    for (const [key, sc, r] of spots) {
      for (let tries = 0; tries < 80; tries++) {
        const a = rand(0, 6.283), d = rand(12, BASE_R - 8); const x = b.x + Math.cos(a) * d, z = b.z + Math.sin(a) * d;
        if (Math.abs(x) > HALF - 4 || Math.abs(z) > HALF - 4) continue;
        if (LANES.some(l => laneProj(l, x, z).d < 7 + r)) continue;
        if (Math.hypot(x - FOUNT[t].x, z - FOUNT[t].z) < 10 + r || Math.hypot(x - BASE[t].x, z - BASE[t].z) < 10 + r) continue;
        if (placed.some(p => Math.hypot(p.x - x, p.z - z) < p.r + r + 1.5)) continue;
        if (shopStalls().some(p => Math.hypot(p.x - x, p.z - z) < STALL_R + r + 2)) continue; // the market stalls (20-shops)
        if (towerSpots.some(p => Math.hypot(p.x - x, p.z - z) < 3 + p.r + r)) continue;
        if (slopeAt(x, z) > .3) continue;
        const o = propClone(key, sc); o.position.set(x, gy(x, z), z); o.rotation.y = Math.atan2(b.x - x, b.z - z) + (key.startsWith('market') ? 0 : rand(-.4, .4)); scene.add(o);
        placed.push({ x, z, r }); addObstacle(x, z, r); break;
      }
    }
  }
  for (const c of CAMPS) { for (let i = 0; i < 3; i++) { const a = i * 2.1 + rand(0, .5); const o = propClone(i === 1 ? 'Skeleton_Shield_Large_A' : 'Skeleton_Arrow', 2.2); { const px = c.x + Math.cos(a) * 5, pz = c.z + Math.sin(a) * 5; o.position.set(px, gy(px, pz) + (i === 1 ? .2 : .9), pz); } o.rotation.set(i === 1 ? -1.4 : .3, rand(0, 6), 0); scene.add(o); } }
}

// rocks heaped along the cliff faces (decor; the cliff itself is already solid)
function buildCliffRocks(cliffs) {
  if (!ASSETS.ok || HEADLESS) return;
  const keep = [], rk = { rockA: [], rockC: [], rockE: [], BlightRock: [] }, hasDead = !!ASSETS.props.BlightRock;
  for (const p of cliffs) { if (keep.some(k => (k.x - p.x) ** 2 + (k.z - p.z) ** 2 < 9)) continue; keep.push(p); }
  for (const p of keep) {
    const x = p.x + rand(-.4, .4), z = p.z + rand(-.4, .4);
    if (hasDead && isBlight(x, z)) rk.BlightRock.push({ x, z, y: gy(x, z) - 1, s: rand(1.2, 1.7), sy: rand(.8, 1.3), ry: rand(0, 6.28) });
    else rk[['rockA', 'rockC', 'rockE'][(Math.random() * 3) | 0]].push({ x, z, y: gy(x, z) - 1.2, s: rand(5.5, 8), sy: rand(1, 1.6), ry: rand(0, 6.28) });
  }
  for (const k in rk) instanceProp(k, rk[k], { cast: !IS_TOUCH });
}

// ---------- unit models ----------
const G = {
  box: (w, h, d) => new T.BoxGeometry(w, h, d), cyl: (a, b, h, s = 8) => new T.CylinderGeometry(a, b, h, s),
  sph: (r, s = 10) => new T.SphereGeometry(r, s, Math.max(6, s * .7 | 0)), cone: (r, h, s = 8) => new T.ConeGeometry(r, h, s),
};
const _geoCache = {};
const GC = (k, f) => _geoCache[k] || (_geoCache[k] = f());
function heroModelP(id, team) {
  const root = new T.Group(), body = new T.Group(); root.add(body);
  const tc = TEAM_COL[team]; const skin = M(0xd9a27a);
  const armL = new T.Group(), armR = new T.Group(); const legs = [];
  const leg = (x, c) => { const lg = new T.Group(); lg.position.set(x, 1.0, 0); lg.add(mesh(G.box(.32, 1, .36), M(c), 0, -.5, 0)); body.add(lg); legs.push(lg); };
  if (id === 'temirqal') {
    const armor = team ? 0x9db6cf : 0xd7a645, dark = team ? 0x3a4a63 : 0x6b4a1f;
    leg(-.3, dark); leg(.3, dark);
    body.add(mesh(G.cyl(.82, .62, 1.35, 8), M(armor, { metalness: .5, roughness: .4 }), 0, 1.65, 0));
    body.add(mesh(G.cyl(.66, .66, .22, 8), M(dark), 0, 1.05, 0));
    body.add(mesh(G.sph(.42), skin, 0, 2.62, 0));
    body.add(mesh(G.cyl(.47, .5, .42, 8), M(armor, { metalness: .5, roughness: .35 }), 0, 2.8, 0));
    body.add(mesh(G.box(.12, .55, .9), E(tc, .9), 0, 3.2, 0));
    body.add(mesh(G.sph(.42, 8), M(armor, { metalness: .5 }), -.9, 2.2, 0)); body.add(mesh(G.sph(.42, 8), M(armor, { metalness: .5 }), .9, 2.2, 0));
    armR.position.set(.95, 2.1, 0); armR.add(mesh(G.box(.26, .9, .26), skin, 0, -.45, 0));
    const blade = mesh(G.box(.16, 2.3, .5), M(0xe8eef5, { metalness: .8, roughness: .25 }), 0, -.9, 1.1); blade.rotation.x = Math.PI / 2; armR.add(blade);
    armR.add(mesh(G.box(.7, .14, .2), M(dark), 0, -.9, .25));
    armL.position.set(-.95, 2.1, 0); armL.add(mesh(G.box(.26, .9, .26), skin, 0, -.45, 0));
    const sh = mesh(G.cyl(.85, .85, .16, 10), M(armor, { metalness: .5, roughness: .4 }), -.22, -.65, .35); sh.rotation.z = Math.PI / 2; armL.add(sh);
    const em = mesh(G.cyl(.36, .36, .18, 6), E(tc, 1.1), -.3, -.65, .35); em.rotation.z = Math.PI / 2; armL.add(em);
  } else if (id === 'yelqanot') {
    const cloth = team ? 0x2f6f8f : 0x5c7a2a, dark = team ? 0x1c3346 : 0x3d3a1e;
    leg(-.22, dark); leg(.22, dark);
    body.add(mesh(G.cyl(.5, .45, 1.3, 7), M(cloth), 0, 1.6, 0));
    body.add(mesh(G.sph(.36), skin, 0, 2.5, 0));
    body.add(mesh(G.cone(.48, .9, 7), M(cloth), 0, 2.78, -.05));
    const cape = mesh(G.box(1.1, 1.8, .06), M(tc, { side: T.DoubleSide }), 0, 1.6, -.5); cape.rotation.x = .18; body.add(cape);
    const quiv = mesh(G.cyl(.16, .16, 1, 6), M(0x6a4423), .3, 2, -.45); quiv.rotation.z = .3; body.add(quiv);
    body.add(mesh(G.cone(.2, .4, 5), E(tc, 1), .45, 2.6, -.45, false));
    armR.position.set(.55, 2.05, 0); armR.add(mesh(G.box(.2, .85, .2), skin, 0, -.42, 0));
    armL.position.set(-.55, 2.05, 0); armL.add(mesh(G.box(.2, .85, .2), skin, 0, -.42, 0));
    const bow = mesh(new T.TorusGeometry(1.05, .07, 5, 14, Math.PI), M(0x8a5a2b), 0, -.8, .35); bow.rotation.y = Math.PI / 2; bow.rotation.z = Math.PI / 2; armL.add(bow);
    armL.add(mesh(G.box(.02, 2.1, .02), M(0xf3f0e0), 0, -.8, .35, false));
  } else {
    const robe = team ? 0x5b3fa8 : 0xb8402a, dark = team ? 0x2a2050 : 0x5a1c12;
    body.add(mesh(G.cone(.95, 2.2, 9), M(robe), 0, 1.1, 0));
    body.add(mesh(G.cyl(.5, .6, .9, 8), M(robe), 0, 2.0, 0));
    body.add(mesh(G.cyl(.62, .62, .14, 8), E(tc, .7), 0, 1.6, 0));
    body.add(mesh(G.sph(.36), skin, 0, 2.7, 0));
    const hat = mesh(G.cone(.55, 1.5, 8), M(dark), 0, 3.5, 0); hat.rotation.z = -.15; body.add(hat);
    body.add(mesh(G.cyl(.85, .85, .07, 12), M(dark), 0, 2.85, 0));
    armR.position.set(.6, 2.25, 0); armR.add(mesh(G.box(.22, .85, .22), M(robe), 0, -.42, 0));
    armR.add(mesh(G.cyl(.07, .07, 3.2, 5), M(0x5a3a22), .05, -.5, .2));
    const orb = mesh(G.sph(.32, 10), E(team ? 0x9fd8ff : 0xff8a3c, 2.2), .05, 1.2, .2, false); armR.add(orb);
    const og = glow(team ? 0x9fd8ff : 0xff8a3c, 2.4, .8); og.position.copy(orb.position); armR.add(og);
    armL.position.set(-.6, 2.25, 0); armL.add(mesh(G.box(.22, .85, .22), M(robe), 0, -.42, 0));
  }
  body.add(armL, armR);
  const ring = new T.Mesh(GC('ring', () => new T.RingGeometry(1.25, 1.55, 28)), new T.MeshBasicMaterial({ color: tc, transparent: true, opacity: .8, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = .08; root.add(ring);
  root.userData = { body, armL, armR, legs, ring };
  return root;
}
const CREEP_GEO = {};
function creepModelP(type, team) {
  const root = new T.Group(), body = new T.Group(); root.add(body); const tc = TEAM_COL[team];
  const main = team ? 0x5a86b8 : 0xc98b3f, dark = team ? 0x24364f : 0x5c3a17;
  if (type === 'melee') {
    body.add(mesh(GC('cm1', () => G.sph(.6, 8)), M(main), 0, 1.0, 0));
    body.add(mesh(GC('cm2', () => G.cone(.5, .7, 6)), M(dark), 0, 1.7, 0));
    body.add(mesh(GC('cm3', () => G.box(.5, .12, .12)), E(tc, 1.2), 0, 1.15, .5, false));
    const sp = mesh(GC('cm4', () => G.cyl(.05, .05, 2, 4)), M(0x8a6a44), .6, 1.2, .2); sp.rotation.x = .5; body.add(sp);
    body.add(mesh(GC('cm5', () => G.cone(.12, .35, 4)), M(0xdddddd, { metalness: .7 }), .6, 2.1, .65));
  } else if (type === 'ranged') {
    body.add(mesh(GC('cr1', () => G.cone(.6, 1.6, 7)), M(main), 0, .8, 0));
    body.add(mesh(GC('cr2', () => G.sph(.35, 8)), M(dark), 0, 1.75, 0));
    const o = mesh(GC('cr3', () => G.sph(.22, 8)), E(tc, 2), .45, 2.1, .2, false); body.add(o);
  } else {
    body.add(mesh(GC('cs1', () => G.box(1.6, .7, 2.2)), M(0x6b4a2a), 0, .8, 0));
    for (const [x, z] of [[-.85, .7], [.85, .7], [-.85, -.7], [.85, -.7]]) { const w = mesh(GC('cs2', () => G.cyl(.4, .4, .2, 8)), M(0x3a2a1a), x, .45, z); w.rotation.z = Math.PI / 2; body.add(w); }
    const arm = mesh(GC('cs3', () => G.box(.2, .2, 2.4)), M(0x8a6a44), 0, 1.5, -.2); arm.rotation.x = -.6; body.add(arm);
    body.add(mesh(GC('cs4', () => G.sph(.4, 8)), E(tc, 1.5), 0, 2.2, .8, false));
  }
  root.userData = { body };
  return root;
}
function golemModelP() {
  const root = new T.Group(), body = new T.Group(); root.add(body);
  body.add(mesh(GC('g1', () => new T.DodecahedronGeometry(1.1, 0)), M(0x7d7590), 0, 1.4, 0));
  body.add(mesh(GC('g2', () => new T.DodecahedronGeometry(.55, 0)), M(0x6b6480), 0, 2.55, .2));
  body.add(mesh(GC('g3', () => G.box(.12, .12, .1)), E(0xb6ff6a, 2.5), -.2, 2.6, .7, false));
  body.add(mesh(GC('g3', () => G.box(.12, .12, .1)), E(0xb6ff6a, 2.5), .2, 2.6, .7, false));
  body.add(mesh(GC('g4', () => G.box(.45, 1.2, .45)), M(0x5f5872), -1.2, 1.2, 0)); body.add(mesh(GC('g4', () => G.box(.45, 1.2, .45)), M(0x5f5872), 1.2, 1.2, 0));
  body.add(mesh(GC('g5', () => G.cone(.3, .6, 5)), E(0x9b7bff, 1.2), 0, 2.1, -.7, false));
  root.userData = { body }; return root;
}
function towerModelP(team, big) {
  const g = new T.Group(); const tc = TEAM_COL[team]; const stone = team ? 0x8ea0b4 : 0xc2a878, trim = team ? 0x3d5675 : 0x7a5420;
  const k = big ? 1.25 : 1;
  g.add(mesh(G.cyl(2.9 * k, 3.3 * k, 1.2, 8), M(stone), 0, .6, 0));
  g.add(mesh(G.cyl(1.7 * k, 2.2 * k, 6 * k, 8), M(stone), 0, 4 * k, 0));
  g.add(mesh(G.cyl(2.3 * k, 2.3 * k, .5, 8), M(trim), 0, 1.4, 0));
  g.add(mesh(G.cyl(2.4 * k, 1.8 * k, .8, 8), M(trim), 0, 7.3 * k, 0));
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; g.add(mesh(G.box(.5, .7, .5), M(stone), Math.cos(a) * 2.1 * k, 8 * k, Math.sin(a) * 2.1 * k)); }
  const cr = mesh(new T.OctahedronGeometry(1.1 * k, 0), E(tc, 2), 0, 10 * k, 0, false); g.add(cr);
  const gl = glow(tc, 7 * k, .7); gl.position.y = 10 * k; g.add(gl);
  g.userData = { crystal: cr, glow: gl, top: 10 * k };
  return g;
}
function tojModelP(team) {
  const g = new T.Group(); const tc = TEAM_COL[team]; const stone = team ? 0x93a7c0 : 0xcdb27e, trim = team ? 0x34506f : 0x7a5420;
  g.add(mesh(G.cyl(7, 7.6, 1.2, 12), M(stone), 0, .6, 0));
  g.add(mesh(G.cyl(5.5, 6, 1, 12), M(trim), 0, 1.6, 0));
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; g.add(mesh(G.cyl(.45, .55, 7, 6), M(stone), Math.cos(a) * 5, 5, Math.sin(a) * 5)); g.add(mesh(G.cone(.6, 1.2, 6), E(tc, 1.2), Math.cos(a) * 5, 9, Math.sin(a) * 5)); }
  g.add(mesh(G.cyl(1.6, 2.4, 4, 8), M(stone), 0, 4, 0));
  const crown = new T.Group(); crown.position.y = 10;
  crown.add(mesh(new T.TorusGeometry(2.8, .4, 6, 16), M(team ? 0xcfe4ff : 0xffd36a, { metalness: .9, roughness: .2 }), 0, 0, 0)); crown.children[0].rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; const sp = mesh(G.cone(.45, 1.8, 5), M(team ? 0xcfe4ff : 0xffd36a, { metalness: .9, roughness: .2 }), Math.cos(a) * 2.8, 1, Math.sin(a) * 2.8); crown.add(sp); crown.add(mesh(G.sph(.22, 6), E(tc, 2), Math.cos(a) * 2.8, 2, Math.sin(a) * 2.8, false)); }
  const gem = mesh(new T.OctahedronGeometry(1.7, 0), E(tc, 2.4), 0, .6, 0, false); crown.add(gem);
  g.add(crown); const gl = glow(tc, 16, .65); gl.position.y = 10.5; g.add(gl);
  g.userData = { crown, glow: gl, top: 13 };
  return g;
}
function fountainModelP(team) {
  const g = new T.Group(); const tc = TEAM_COL[team];
  g.add(mesh(new T.TorusGeometry(7, .7, 6, 24), M(team ? 0x8ea0b4 : 0xc2a878), 0, .4, 0)); g.children[0].rotation.x = Math.PI / 2;
  const w = mesh(G.cyl(6.6, 6.6, .3, 24), M(tc, { emissive: tc, emissiveIntensity: .5, transparent: true, opacity: .75 }), 0, .3, 0, false); g.add(w);
  const col = mesh(G.cyl(.4, .4, 5, 6), E(tc, 1.2), 0, 2.5, 0, false); g.add(col);
  const gl = glow(tc, 10, .6); gl.position.y = 4; g.add(gl);
  return g;
}

// ---------- 3D model versions (fall back to the simple shapes above) ----------
function teamRing(root, team, r1 = 1.25, r2 = 1.55) {
  const ring = new T.Mesh(GC('ring' + r1, () => new T.RingGeometry(r1, r2, 32)), new T.MeshBasicMaterial({ color: TEAM_COL[team] ?? 0x9bff7a, transparent: true, opacity: .8, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = .08; root.add(ring); LOOK.blob(root, r2 * 1.2); return ring;
}
function heroModel(id, team) {
  if (!ASSETS.ok) return heroModelP(id, team);
  const R = HERO_RIG[id], own = ASSETS.chars['hero_' + id];
  const root = own ? charModel('hero_' + id, 3.7, team, { team, line: 1 }) : charModel(R.key, 3.7, team, { tint: R.tint[team], line: 1 });
  const ud = root.userData; ud.ring = teamRing(root, team);
  // a small team flame over the head so sides read at a glance
  const gl = glow(TEAM_COL[team], 1.6, .55); gl.position.y = 4.4; root.add(gl); ud.mark = gl;
  if (id === 'alanga') { const b = ud.model.getObjectByName('handslotr') || ud.model.getObjectByName('handslot.r'); const orb = glow(team ? 0x9fd8ff : 0xff8a3c, 1.4, .9); orb.position.set(0, .9, 0); if (b) b.add(orb); }
  playAnim(ud, 'Idle');
  return root;
}
const CREEP_RIG = {
  melee: [{ key: 'barbarian', tint: 0xffe2b8 }, { key: 'skwarrior', eyes: 0x5fd4ff, tint: 0xcfe2ff, weapons: [['handslotr', 'Skeleton_Blade'], ['handslotl', 'Skeleton_Shield_Small_A']] }],
  ranged: [{ key: 'rogue', tint: 0xffe8c4 }, { key: 'skrogue', eyes: 0x5fd4ff, tint: 0xcfe2ff, weapons: [['handslotr', 'Skeleton_Crossbow']] }],
};
function creepModel(type, team) {
  if (!ASSETS.ok) return creepModelP(type, team);
  if (type === 'siege') {
    const root = new T.Group(), body = new T.Group(); root.add(body);
    body.add(mesh(GC('cs1', () => G.box(2, .5, 2.6)), M(team ? 0x3d4f66 : 0x6b4a2a), 0, .75, 0));
    for (const [x, z] of [[-1.05, .85], [1.05, .85], [-1.05, -.85], [1.05, -.85]]) { const w = mesh(GC('cs2', () => G.cyl(.5, .5, .25, 10)), M(0x3a2a1a), x, .5, z); w.rotation.z = Math.PI / 2; body.add(w); }
    const cat = propClone(team ? 'catapult_moon' : 'catapult_sun', 1.6); cat.position.y = .95; body.add(cat);
    const gl = glow(TEAM_COL[team], 2.2, .6); gl.position.y = 4.2; body.add(gl);
    root.userData = { body }; teamRing(root, team, 1.5, 1.75); return root;
  }
  const own = (team ? 'moon_' : 'sun_') + type;
  if (ASSETS.chars[own]) {
    const root = charModel(own, type === 'melee' ? 2.6 : 2.45, team, { shadow: !IS_TOUCH, line: team ? 9 : 3 });
    const ud = root.userData; ud.ring = teamRing(root, team, .8, 1); ud.ring.material.opacity = .45;
    playAnim(ud, 'Idle'); if (ud.cur) ud.cur.time = Math.random() * 2;
    return root;
  }
  const C = CREEP_RIG[type][team];
  const root = charModel(C.key, type === 'melee' ? 2.6 : 2.45, team, { tint: C.tint, eyes: C.eyes, weapons: C.weapons, shadow: !IS_TOUCH, line: 3 });
  const ud = root.userData; ud.ring = teamRing(root, team, .8, 1); ud.ring.material.opacity = .45;
  playAnim(ud, ud.clips.Idle_Combat ? 'Idle_Combat' : 'Idle'); if (ud.cur) ud.cur.time = Math.random() * 2;
  return root;
}
// tint and eyes: the colours of a camp role (NROLE, 16-camps)
function golemModel(big, tint, eyes) {
  if (!ASSETS.ok) return golemModelP();
  const own = big ? 'camp_big' : 'camp_small';
  if (ASSETS.chars[own]) { const r = charModel(own, big ? 3.1 : 2.4, 2, { shadow: !IS_TOUCH, line: 9, tint, eyes }); playAnim(r.userData, 'Idle'); if (r.userData.cur) r.userData.cur.time = Math.random() * 2; return r; }
  const root = charModel(big ? 'skmage' : 'skminion', big ? 3.1 : 2.4, 2, { tint: 0xd8ffd0, eyes: 0x9bff5a, weapons: big ? [['handslotr', 'Skeleton_Staff']] : [['handslotr', 'Skeleton_Axe']], shadow: !IS_TOUCH });
  const ud = root.userData; playAnim(ud, 'Idle'); if (ud.cur) ud.cur.time = Math.random() * 2;
  return root;
}
// "Ildiz Qo'riqchi": the living-tree tower built in Blender (tools/blender/tree_tower.py).
// Its eyes and crystal heart glow in the team colour; the 'Crown' and 'Cards' nodes sway, and the whole tree turns to its target.
const _treeGlow = [];
function treeTowerModel(team, big) {
  const g = new T.Group(); const tc = TEAM_COL[team]; const s = big ? .88 : .76;
  const t = propClone('treetower', s);
  const hot = _treeGlow[team] || (_treeGlow[team] = new T.MeshBasicMaterial({ color: new T.Color(tc).lerp(new T.Color(0xffffff), .35) }));
  t.traverse(o => { if (o.isMesh && o.material && /TeamGlow/.test(o.material.name)) o.material = hot; });
  g.add(t);
  const eyes = glow(tc, 3.2, .55); eyes.position.set(0, 6.05, 1.35); t.add(eyes);
  const heart = glow(tc, 3.6, .6); heart.position.set(0, 3, 1.6); t.add(heart);
  g.userData = { tree: t, sway: [t.getObjectByName('Crown'), t.getObjectByName('Cards')].filter(Boolean), glow: heart, eyes, top: 12.2 * s };
  return Toon.outline(g, 2);
}
// "Suyak Minora": the Moon clan's bone spire (tools/blender/undead_tower.py). Its rune slits and skull eyes glow
// in the team colour; the claws on top cradle a spinning crystal made here.
function undeadTowerModel(team, big) {
  const g = new T.Group(); const tc = TEAM_COL[team]; const s = big ? 1.08 : .95;
  const t = propClone('undeadtower', s); g.add(t);
  const hot = _treeGlow[team + 2] || (_treeGlow[team + 2] = new T.MeshBasicMaterial({ color: new T.Color(tc).lerp(new T.Color(0xffffff), .35) }));
  t.traverse(o => { if (o.isMesh && o.material && /TeamGlow/.test(o.material.name)) o.material = hot; });
  const top = 8.7 * s;
  const cr = mesh(GC('utcr', () => new T.OctahedronGeometry(.75, 0)), E(tc, 2.6), 0, top, 0, false); cr.scale.y = 1.7; g.add(cr);
  const gl = glow(tc, 6, .75); gl.position.y = top; g.add(gl);
  g.userData = { crystal: cr, glow: gl, top };
  return Toon.outline(g, 2);
}
function towerModel(team, big) {
  if (!ASSETS.ok) return towerModelP(team, big);
  if (team === 1 && ASSETS.props.undeadtower) return undeadTowerModel(team, big);
  if (ASSETS.props.treetower) return treeTowerModel(team, big);
  const g = new T.Group(); const tc = TEAM_COL[team];
  const t = propClone((big ? 'btower_' : 'tower_') + (team ? 'moon' : 'sun'), big ? 5 : 5); t.rotation.y = team ? Math.PI : 0; g.add(t);
  const top = big ? 12.4 : 10.9;
  const cr = mesh(GC('tcr', () => new T.OctahedronGeometry(.9, 0)), E(tc, 2.2), 0, top + 1.6, 0, false); g.add(cr);
  const gl = glow(tc, 7, .7); gl.position.y = top + 1.6; g.add(gl);
  g.add(mesh(GC('tbase', () => G.cyl(3.2, 3.6, .35, 10)), M(team ? 0x6f7f92 : 0x9c8a66), 0, .17, 0));
  g.userData = { crystal: cr, glow: gl, top: top + 1.6 };
  return Toon.outline(g, 2);
}
function tojModel(team) {
  if (!ASSETS.ok) return tojModelP(team);
  const g = new T.Group(); const tc = TEAM_COL[team];
  g.add(mesh(G.cyl(7.6, 8.2, 1, 14), M(team ? 0x7d8fa6 : 0xb9a176), 0, .5, 0));
  const c = propClone(team ? 'castle_moon' : 'castle_sun', 4.4); c.position.y = .9; c.rotation.y = team ? Math.PI * .75 : -Math.PI * .25; g.add(c);
  const crown = new T.Group(); crown.position.y = 21;
  const gold = M(team ? 0xcfe4ff : 0xffd36a, { metalness: .9, roughness: .2 });
  const tor = mesh(new T.TorusGeometry(2.4, .35, 6, 18), gold, 0, 0, 0); tor.rotation.x = Math.PI / 2; crown.add(tor);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; crown.add(mesh(G.cone(.4, 1.6, 5), gold, Math.cos(a) * 2.4, .9, Math.sin(a) * 2.4)); crown.add(mesh(G.sph(.2, 6), E(tc, 2), Math.cos(a) * 2.4, 1.8, Math.sin(a) * 2.4, false)); }
  crown.add(mesh(new T.OctahedronGeometry(1.4, 0), E(tc, 2.4), 0, .5, 0, false));
  g.add(crown); const gl = glow(tc, 16, .6); gl.position.y = 21.5; g.add(gl);
  g.userData = { crown, glow: gl, top: 23, crownY: 21 };
  return Toon.outline(g, 2);
}
function fountainModel(team) {
  const g = fountainModelP(team);
  if (ASSETS.ok) { const w = propClone(team ? 'well_moon' : 'well_sun', 3.2); w.position.set(0, .3, 0); g.add(w); }
  return g;
}
