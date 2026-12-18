'use strict';
// ===== B2: terrain relief: high-ground plateaus with cliffs and ramps, the river valley, rolling hills =====
// The game stays a 2D simulation on (x, z); gy(x, z) gives the ground height for drawing and for the uphill miss chance.
// Cliffs are made solid by a row of small obstacles along them, so movement and path finding need no change.
// The relief is point-symmetric (x, z) -> (-x, -z), so both sides get the same ground.
const WATER_Y = -.62, RIVER_BED = -1.15;   // a creek: knee deep in the channel
const MID_BED = -.82;                       // where the mid lane crosses, the lane only dips a little under the water
// the creek runs along the diagonal but narrows and dries out well before the top and bottom lanes,
// whose corners sit higher (at |t| about 162); t is the distance along the river from the map centre
const RIVER_FADE = 96, RIVER_END = 138;
function riverW(x, z) { return 1 - sstep(RIVER_FADE, RIVER_END, Math.abs(x + z) / Math.SQRT2); }
// where the creek runs dry a dirt trail carries on along the same line up to the corner of the top / bottom lane,
// so the river is a way through the woods from lane to lane instead of a dead end; no trees, rocks or hills on it
const TRAIL_A = 104, TRAIL_B = 162, TRAIL_W = 3.2;
function trailDist(x, z) { const at = Math.abs(x + z) / Math.SQRT2, off = Math.abs(x - z) / Math.SQRT2; return Math.hypot(off, at < TRAIL_A ? TRAIL_A - at : at > TRAIL_B ? at - TRAIL_B : 0); }
const CLIFF_W = 1.8, RAMP_W = 12;           // width of a cliff face and of a ramp, map units
// a ramp lengthens with the height it climbs, so it never gets steeper than a walkable slope; it starts inside the edge and runs out past it
const rampW = p => RAMP_W * Math.max(1, p.h / 2.4);
const SLOPE_WALL = .62;                     // steeper than this (rise per unit) is a cliff nobody climbs
const UPHILL_MISS = .25, UPHILL_DH = 1.4;   // a ranged attack on a target this much higher misses one time in four
// raw 240-grid coordinates (scaled by mk), Sun side only; the Moon gets their point mirrors.
// ramps: directions in which the edge eases into a walkable slope (radians; 0 = +x, PI/2 = +z, -PI/2 = toward the Moon side of the screen)
const PLATEAUS_RAW = [
  { x: 45, z: 77, r: 9, h: 3.2, ramps: [Math.PI, -Math.PI / 2] },           // small camp on a rise by the bottom lane
  { x: -46, z: 4, r: 12, h: 3.6, ramps: [2.16, -Math.PI / 2 + .3] },        // ancient camp between the top and the middle lane
  { x: 1, z: 25, r: 7.5, h: 3.2, ramps: [Math.PI / 2 + .5] },               // lookout hill beside the middle lane (clear of it, so it is climbed by its ramp only)
  { x: -76, z: 2, r: 7.5, h: 3.0, ramps: [0] },                             // lookout hill inside the top lane
  { x: 14, z: 52, r: 8, h: 2.8, ramps: [-Math.PI / 2, Math.PI * .85] },     // knoll between the small camps
];
const BASE_PLATEAU_R = BASE_R, BASE_H = 4.2;

function plateauList() {
  const out = [];
  for (const b of BASE_C) out.push({ x: b.x, z: b.z, r: BASE_PLATEAU_R, h: BASE_H, ramps: [], ph: 1.7 });
  for (const p of PLATEAUS_RAW) for (const m of [1, -1]) out.push({ x: mk(p.x * m), z: mk(p.z * m), r: mk(p.r), h: p.h, ramps: p.ramps.map(a => m > 0 ? a : a + Math.PI), ph: p.x * .37 + p.z * .11 });
  return out;
}
const angDiff = (a, b) => { let d = (a - b) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; return Math.abs(d); };
const sstep = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
function laneDist(x, z) { let d = 1e9; for (const l of LANES) d = Math.min(d, laneProj(l, x, z).d); return d; }

// the height before smoothing: plateaus (max), hills, river valley
function rawHeight(x, z, PL) {
  const ld = laneDist(x, z);
  let top = 0, plat = 0;
  for (const p of PL) {
    const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d > p.r * 1.16 + rampW(p) + 2) continue;
    const a = Math.atan2(dz, dx);
    // the hills' outline wobbles so they do not look turned on a lathe (point-symmetric: the phase turns with the mirror)
    const r = p.r * (1 + .1 * Math.sin(3 * a + p.ph) + .06 * Math.sin(5 * a + p.ph * 2.3));
    let ramp = 0; for (const ra of p.ramps) ramp = Math.max(ramp, sstep(.5, .2, angDiff(a, ra)));
    if (ld < 9) ramp = Math.max(ramp, sstep(9, 5.5, ld)); // a lane always climbs by a ramp
    const w = lerp(CLIFF_W, rampW(p), ramp), inner = r - w * lerp(1, .45, ramp);
    const k = 1 - sstep(inner, inner + w, d);
    if (p.h * k > top) { top = p.h * k; plat = Math.max(plat, k); }
  }
  // rolling hills (adir) away from lanes, plateaus, camps and the river; symmetric by averaging with the mirrored spot
  const n = (u, v) => .55 * Math.sin(u * .071 + 1.3) * Math.cos(v * .058 + .4) + .35 * Math.sin(u * .13 - v * .09 + 2.1) + .25 * Math.sin((u + v) * .19 + .7);
  let hill = Math.max(0, (n(x, z) + n(-x, -z)) * .5 + .12) * 2.1;
  hill *= sstep(5, 14, ld) * sstep(TRAIL_W + 1, TRAIL_W + 9, trailDist(x, z)) * (1 - plat);
  for (const c of CAMPS) { const dc = Math.hypot(x - c.x, z - c.z); if (dc < 12) hill *= sstep(5, 12, dc); }
  hill *= 1 - sstep(HALF - 20, HALF - 6, Math.max(Math.abs(x), Math.abs(z)));
  let h = top + hill;
  // river valley: a broad dip with soft banks
  const rw = riverW(x, z);
  if (rw > 0) {
    const rd = riverDist(x, z) / Math.max(rw, .35), rv = (1 - sstep(3, 9.5, rd)) * Math.min(1, rw * 1.6);
    const bed = lerp(RIVER_BED, MID_BED, sstep(11, 3, laneProj(LANES[1], x, z).d));
    h = lerp(h, bed, rv);
  }
  return h;
}

// height grid, one sample per map unit, built once
let _hg = null, _hgN = 0;
function heightGrid() {
  if (_hg) return _hg;
  const N = _hgN = Math.round(MAP) + 1, PL = plateauList(), g = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) g[j * N + i] = rawHeight(-HALF + i, -HALF + j, PL);
  return (_hg = g);
}
function gy(x, z) {
  const g = heightGrid(), N = _hgN;
  const fx = clamp(x + HALF, 0, N - 1.001), fz = clamp(z + HALF, 0, N - 1.001), i = fx | 0, j = fz | 0, tx = fx - i, tz = fz - j;
  const a = g[j * N + i], b = g[j * N + i + 1], c = g[(j + 1) * N + i], d = g[(j + 1) * N + i + 1];
  return (a * (1 - tx) + b * tx) * (1 - tz) + (c * (1 - tx) + d * tx) * tz;
}
function slopeAt(x, z) { const e = .6; return Math.hypot(gy(x + e, z) - gy(x - e, z), gy(x, z + e) - gy(x, z - e)) / (2 * e); }
// does an attack from a to b go uphill enough to risk a miss?
const uphill = (a, b) => gy(b.x, b.z) - gy(a.x, a.z) > UPHILL_DH;

// the edge band of a plateau that is a ramp (kept clear of trees and rocks so the way up stays open)
let _pl = null;
function onRamp(x, z) {
  const ld = laneDist(x, z);
  for (const p of (_pl || (_pl = plateauList()))) {
    const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d > p.r * 1.16 + rampW(p) + 4 || d < p.r * .84 - rampW(p) - 2) continue;
    const a = Math.atan2(dz, dx); let ramp = 0; for (const ra of p.ramps) ramp = Math.max(ramp, sstep(.6, .25, angDiff(a, ra)));
    if (ramp > .1 || ld < 11) return true;
  }
  return false;
}
// is this spot on a plateau's edge band (where the high ground drops away) and away from that plateau's own ramps
// and from any lane? Then it is a wall
function onRim(x, z) {
  let ld = -1;
  for (const p of (_pl || (_pl = plateauList()))) {
    const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d > p.r * 1.2 + 2 || d < p.r * .8 - CLIFF_W - 2) continue;
    const a = Math.atan2(dz, dx), r = p.r * (1 + .1 * Math.sin(3 * a + p.ph) + .06 * Math.sin(5 * a + p.ph * 2.3));
    if (d < r - CLIFF_W - .9 || d > r + .9) continue;
    let ramp = 0; for (const ra of p.ramps) ramp = Math.max(ramp, sstep(.6, .25, angDiff(a, ra)));
    if (ramp > .1) continue;
    if (ld < 0) ld = laneDist(x, z);
    if (ld >= 11) return true;
  }
  return false;
}
// points along every cliff face: solid for movement, and where the cliff rocks go. As in the classic engine the high
// ground is climbed by its ramps only: the whole edge band of a plateau is walled, not just its steepest part
function cliffPoints() {
  const out = [], step = 1.4;
  for (let z = -HALF + 2; z < HALF - 2; z += step) for (let x = -HALF + 2; x < HALF - 2; x += step) {
    if (riverDist(x, z) < 12) continue;
    const s = slopeAt(x, z);
    if (!(s > .12 && onRim(x, z)) && (s < SLOPE_WALL || onRamp(x, z))) continue; // a ramp is never walled off
    out.push({ x, z, h: gy(x, z) });
  }
  return out;
}
function addCliffObstacles() { const pts = cliffPoints(); for (const p of pts) addObstacle(p.x, p.z, .95); return pts; }

// ground mesh: the painted map draped over the relief; cliff faces tinted as bare rock
function groundGeometry(seg) {
  const geo = new T.PlaneGeometry(MAP, MAP, seg, seg); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, n = pos.count, col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const x = pos.getX(i), z = pos.getZ(i), h = gy(x, z); pos.setY(i, h);
    const s = slopeAt(x, z), rock = sstep(.22, .6, s), dead = typeof isBlight === 'function' && isBlight(x, z);
    // rock: warm grey-brown on the Sun side, cold violet-grey on the blight; high ground a touch brighter
    const rc = dead ? [.3, .27, .37] : [.48, .41, .33], lift = 1 + clamp(h, 0, 4) * .03;
    col[i * 3] = lerp(1, rc[0], rock) * lift; col[i * 3 + 1] = lerp(1, rc[1], rock) * lift; col[i * 3 + 2] = lerp(1, rc[2], rock) * lift;
  }
  geo.setAttribute('color', new T.BufferAttribute(col, 3));
  geo.computeVertexNormals();
  return geo;
}

// screen point -> ground point: start on the flat plane, then walk onto the relief (the camera looks steeply down, so it settles in a few steps)
const _tp = new T.Plane(new T.Vector3(0, 1, 0), 0), _tv = new T.Vector3();
function rayGround(r) {
  let h = 0, p = null;
  for (let k = 0; k < 6; k++) { _tp.constant = -h; p = r.intersectPlane(_tp, _tv); if (!p) return null; const nh = gy(p.x, p.z); if (Math.abs(nh - h) < .02) break; h = nh; }
  return { x: p.x, z: p.z };
}

// the minimap gets the relief as hill shading
function shadeRelief(g, W) {
  const img = g.getImageData(0, 0, W, W), d = img.data, S = MAP / W;
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
    const x = -HALF + (i + .5) * S, z = -HALF + (j + .5) * S, e = S;
    const dx = gy(x + e, z) - gy(x - e, z), dz = gy(x, z + e) - gy(x, z - e);
    const lit = clamp(1 + (-dx * .7 - dz * .7) * .9 / e + gy(x, z) * .035, .55, 1.35), k = (j * W + i) * 4;
    d[k] = Math.min(255, d[k] * lit); d[k + 1] = Math.min(255, d[k + 1] * lit); d[k + 2] = Math.min(255, d[k + 2] * lit);
  }
  g.putImageData(img, 0, 0);
}
