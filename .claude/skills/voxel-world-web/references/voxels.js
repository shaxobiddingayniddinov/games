/* Chunked voxel world for three.js r158 (global THREE): generate with caves, mesh with face culling,
 * dig / build at runtime, raycast to pick a block. Copy into a game's <script>.
 * Block ids: 0 air, 1 grass, 2 dirt, 3 stone, 4 sand, 5 wood, 6 leaves (edit PAL to add more).
 */
function createVoxelWorld(scene, o) {
  o = Object.assign({ cx: 4, cz: 4, cy: 2, size: 16, seed: 3 }, o || {});
  var S = o.size, WX = o.cx * S, WY = o.cy * S, WZ = o.cz * S;
  var data = new Uint8Array(WX * WY * WZ);
  var PAL = [null, [0x5fb04a, 0x8a5a36], [0x8a5a36], [0x80838a], [0xe0cf8e], [0x7a5030], [0x3f8f3a]]; // [top, sides] colours
  var mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  var chunks = {};
  function idx(x, y, z) { return (y * WZ + z) * WX + x; }
  function get(x, y, z) { if (x < 0 || y < 0 || z < 0 || x >= WX || y >= WY || z >= WZ) return 0; return data[idx(x, y, z)]; }
  function set(x, y, z, b) { if (x < 0 || y < 0 || z < 0 || x >= WX || y >= WY || z >= WZ) return; data[idx(x, y, z)] = b; }
  // --- generation: fbm height + 3D noise caves ---
  var N = (typeof makeNoise === 'function') ? makeNoise(o.seed) : null; // from terrain-web; fallback below
  function n2(x, z) { return N ? N.fbm(x * .03, z * .03, 4) : (Math.sin(x * .15) + Math.cos(z * .13) + 2) / 4; }
  function cave(x, y, z) { return Math.sin(x * .19 + Math.cos(z * .11) * 2) + Math.sin(z * .17 + Math.cos(y * .23) * 2) + Math.sin(y * .29 + x * .07); }
  for (var x = 0; x < WX; x++) for (var z = 0; z < WZ; z++) {
    var h = Math.floor(4 + n2(x, z) * (WY - 8));
    for (var y = 0; y <= h; y++) {
      var b = y === h ? (h < 7 ? 4 : 1) : y > h - 3 ? 2 : 3;
      if (y > 1 && y < h - 1 && cave(x, y, z) > 1.6) b = 0; // tunnels
      set(x, y, z, b);
    }
  }
  // --- meshing: one BufferGeometry per chunk, only faces touching air ---
  var FACES = [ // normal, 4 corners, shade
    { n: [1, 0, 0], c: [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], s: .8 }, { n: [-1, 0, 0], c: [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]], s: .8 },
    { n: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], s: 1 }, { n: [0, -1, 0], c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], s: .5 },
    { n: [0, 0, 1], c: [[1, 0, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]], s: .9 }, { n: [0, 0, -1], c: [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]], s: .9 }];
  var col = new THREE.Color();
  function buildChunk(ci, cj, ck) {
    var key = ci + ',' + cj + ',' + ck, old = chunks[key];
    if (old) { scene.remove(old); old.geometry.dispose(); delete chunks[key]; }
    var pos = [], nor = [], clr = [], ind = [], vc = 0;
    for (var y = cj * S; y < cj * S + S; y++) for (var z = ck * S; z < ck * S + S; z++) for (var x = ci * S; x < ci * S + S; x++) {
      var b = get(x, y, z); if (!b) continue;
      for (var f = 0; f < 6; f++) { var F = FACES[f]; if (get(x + F.n[0], y + F.n[1], z + F.n[2])) continue;
        var hex = (F.n[1] === 1 || PAL[b].length < 2) ? PAL[b][0] : PAL[b][1]; col.setHex(hex).multiplyScalar(F.s * (.92 + ((x * 7 + y * 13 + z * 5) % 5) * .02));
        for (var k = 0; k < 4; k++) { pos.push(x + F.c[k][0], y + F.c[k][1], z + F.c[k][2]); nor.push(F.n[0], F.n[1], F.n[2]); clr.push(col.r, col.g, col.b); }
        ind.push(vc, vc + 1, vc + 2, vc, vc + 2, vc + 3); vc += 4; }
    }
    if (!vc) return;
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(clr, 3)); g.setIndex(ind);
    var m = new THREE.Mesh(g, mat); m.position.set(-WX / 2, 0, -WZ / 2); scene.add(m); chunks[key] = m;
  }
  function rebuildAt(x, y, z) { // the chunk plus neighbours when the edit is on a border
    var cs = {}; [[0, 0, 0], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(function (d) {
      var ci = Math.floor((x + d[0]) / S), cj = Math.floor((y + d[1]) / S), ck = Math.floor((z + d[2]) / S);
      if (ci >= 0 && cj >= 0 && ck >= 0 && ci < o.cx && cj < o.cy && ck < o.cz) cs[ci + ',' + cj + ',' + ck] = [ci, cj, ck]; });
    for (var k in cs) buildChunk(cs[k][0], cs[k][1], cs[k][2]);
  }
  for (var i = 0; i < o.cx; i++) for (var j = 0; j < o.cy; j++) for (var k2 = 0; k2 < o.cz; k2++) buildChunk(i, j, k2);
  var W = {
    WX: WX, WY: WY, WZ: WZ, get: get, chunks: chunks,
    /* world coords (centred) -> grid */
    toGrid: function (p) { return { x: Math.floor(p.x + WX / 2), y: Math.floor(p.y), z: Math.floor(p.z + WZ / 2) }; },
    /* Dig a sphere (radius in blocks). Returns removed block count. */
    dig: function (gx, gy, gz, r) { var n = 0, R = Math.ceil(r), touched = {};
      for (var x = gx - R; x <= gx + R; x++) for (var y = gy - R; y <= gy + R; y++) for (var z = gz - R; z <= gz + R; z++)
        if ((x - gx) * (x - gx) + (y - gy) * (y - gy) + (z - gz) * (z - gz) <= r * r && get(x, y, z) && y > 0) { set(x, y, z, 0); n++; touched[Math.floor(x / S) + ',' + Math.floor(y / S) + ',' + Math.floor(z / S)] = [x, y, z]; }
      for (var k in touched) rebuildAt(touched[k][0], touched[k][1], touched[k][2]); return n; },
    place: function (gx, gy, gz, b) { if (get(gx, gy, gz)) return false; set(gx, gy, gz, b); rebuildAt(gx, gy, gz); return true; },
    /* Grid DDA raycast from a world-space origin/direction. Returns {x,y,z,nx,ny,nz} (hit block + face normal) or null. */
    raycast: function (orig, dir, maxD) {
      var x = Math.floor(orig.x + WX / 2), y = Math.floor(orig.y), z = Math.floor(orig.z + WZ / 2), px = orig.x + WX / 2, py = orig.y, pz = orig.z + WZ / 2;
      var sx = Math.sign(dir.x), sy = Math.sign(dir.y), sz = Math.sign(dir.z), tdx = dir.x ? Math.abs(1 / dir.x) : Infinity, tdy = dir.y ? Math.abs(1 / dir.y) : Infinity, tdz = dir.z ? Math.abs(1 / dir.z) : Infinity;
      var tx = sx ? (sx > 0 ? x + 1 - px : px - x) * tdx : Infinity, ty = sy ? (sy > 0 ? y + 1 - py : py - y) * tdy : Infinity, tz = sz ? (sz > 0 ? z + 1 - pz : pz - z) * tdz : Infinity, nx = 0, ny = 0, nz = 0, t = 0;
      while (t < (maxD || 60)) { if (get(x, y, z)) return { x: x, y: y, z: z, nx: nx, ny: ny, nz: nz };
        if (tx < ty && tx < tz) { x += sx; t = tx; tx += tdx; nx = -sx; ny = nz = 0; } else if (ty < tz) { y += sy; t = ty; ty += tdy; ny = -sy; nx = nz = 0; } else { z += sz; t = tz; tz += tdz; nz = -sz; nx = ny = 0; } }
      return null; },
    /* Height of the highest solid block at grid column (for walking on top). */
    groundY: function (gx, gz) { for (var y = WY - 1; y >= 0; y--) if (get(gx, y, gz)) return y + 1; return 0; }
  };
  return W;
}
