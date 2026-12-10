/* Heightmap terrain for three.js r158 (global THREE): generate, sculpt, paint, scatter, query.
 * Copy into a game's <script>. No extra library needed.
 */
/* Value-noise + fBm (deterministic with seed). */
function makeNoise(seed) {
  var p = new Uint8Array(512), s = seed || 1;
  function r() { s = (s * 16807) % 2147483647; return s / 2147483647; }
  for (var i = 0; i < 256; i++) p[i] = i;
  for (i = 255; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = p[i]; p[i] = p[j]; p[j] = t; }
  for (i = 0; i < 256; i++) p[i + 256] = p[i];
  function h(x, y) { return p[(p[x & 255] + y) & 511] / 255; }
  function sm(t) { return t * t * (3 - 2 * t); }
  function n2(x, y) { var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = sm(xf), v = sm(yf);
    var a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
    return (a + (b - a) * u) + ((c + (d - c) * u) - (a + (b - a) * u)) * v; }
  function fbm(x, y, oct) { var f = 0, amp = .5, fr = 1; for (var o = 0; o < (oct || 5); o++) { f += amp * n2(x * fr, y * fr); fr *= 2; amp *= .5; } return f; }
  return { n2: n2, fbm: fbm };
}

/* size: world units, seg: grid cells per side (keep <= 128 on phones). */
function createTerrain(o) {
  o = Object.assign({ size: 60, seg: 96, height: 8, seed: 7, island: true, water: 0 }, o || {});
  var N = makeNoise(o.seed), seg = o.seg, size = o.size;
  var geo = new THREE.PlaneGeometry(size, size, seg, seg); geo.rotateX(-Math.PI / 2);
  var pos = geo.attributes.position, cnt = pos.count;
  var col = new Float32Array(cnt * 3); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  for (var i = 0; i < cnt; i++) {
    var x = pos.getX(i), z = pos.getZ(i), h = N.fbm(x / size * 4 + 10, z / size * 4 + 10, 5);
    h = Math.pow(h, 1.6) * o.height * 2;
    if (o.island) { var d = Math.sqrt(x * x + z * z) / (size / 2); h *= Math.max(0, 1 - d * d * 1.1); h -= .6; }
    pos.setY(i, h);
  }
  var mat = new THREE.MeshLambertMaterial({ vertexColors: true });
  var mesh = new THREE.Mesh(geo, mat);
  var T = {
    mesh: mesh, size: size, seg: seg,
    /* Bilinear height at world x,z (for walking characters, placing props). */
    heightAt: function (x, z) {
      var fx = (x / size + .5) * seg, fz = (z / size + .5) * seg;
      if (fx < 0 || fz < 0 || fx > seg || fz > seg) return -1;
      var ix = Math.min(seg - 1, Math.floor(fx)), iz = Math.min(seg - 1, Math.floor(fz)), tx = fx - ix, tz = fz - iz, w = seg + 1;
      var a = pos.getY(iz * w + ix), b = pos.getY(iz * w + ix + 1), c = pos.getY((iz + 1) * w + ix), d = pos.getY((iz + 1) * w + ix + 1);
      return (a * (1 - tx) + b * tx) * (1 - tz) + (c * (1 - tx) + d * tx) * tz;
    },
    /* Sculpt: raise (amount>0) or dig (amount<0) with a smooth round brush. */
    sculpt: function (x, z, radius, amount) {
      for (var i = 0; i < cnt; i++) { var dx = pos.getX(i) - x, dz = pos.getZ(i) - z, d = Math.sqrt(dx * dx + dz * dz);
        if (d < radius) { var k = Math.cos(d / radius * Math.PI) * .5 + .5; pos.setY(i, pos.getY(i) + amount * k); } }
      pos.needsUpdate = true; geo.computeVertexNormals(); T.autoPaint();
    },
    /* Paint: blend a colour into vertices under the brush (grass, path, snow...). */
    paint: function (x, z, radius, hex, strength) {
      var c = new THREE.Color(hex);
      for (var i = 0; i < cnt; i++) { var dx = pos.getX(i) - x, dz = pos.getZ(i) - z, d = Math.sqrt(dx * dx + dz * dz);
        if (d < radius) { var k = (1 - d / radius) * (strength || 1); col[i * 3] += (c.r - col[i * 3]) * k; col[i * 3 + 1] += (c.g - col[i * 3 + 1]) * k; col[i * 3 + 2] += (c.b - col[i * 3 + 2]) * k; } }
      geo.attributes.color.needsUpdate = true;
    },
    /* Colour by height and slope: sand / grass / rock / snow. */
    autoPaint: function () {
      var nrm = geo.attributes.normal, c = new THREE.Color(), sand = new THREE.Color(0xd8c58a), grass = new THREE.Color(0x4f9a3a), dark = new THREE.Color(0x2f6b2a), rock = new THREE.Color(0x77736b), snow = new THREE.Color(0xf2f4f8);
      for (var i = 0; i < cnt; i++) {
        var h = pos.getY(i), slope = 1 - nrm.getY(i), n = N.n2(pos.getX(i) * .4, pos.getZ(i) * .4);
        if (h < o.water + .35) c.copy(sand); else c.copy(grass).lerp(dark, n);
        if (slope > .28) c.lerp(rock, Math.min(1, (slope - .28) * 4));
        if (h > o.height * 1.15) c.lerp(snow, Math.min(1, (h - o.height * 1.15) * .8));
        col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      }
      geo.attributes.color.needsUpdate = true;
    },
    /* Scatter instances (trees, rocks, grass tufts) on valid ground. One draw call per type. */
    scatter: function (geometry, material, count, rule) {
      var im = new THREE.InstancedMesh(geometry, material, count), m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), placed = 0, tries = 0;
      while (placed < count && tries++ < count * 20) {
        var x = (Math.random() - .5) * size * .95, z = (Math.random() - .5) * size * .95, h = T.heightAt(x, z);
        if (rule && !rule(x, h, z)) continue;
        var sc = .7 + Math.random() * .6; q.setFromAxisAngle(up, Math.random() * Math.PI * 2);
        im.setMatrixAt(placed++, m.compose(p.set(x, h, z), q, s.set(sc, sc, sc)));
      }
      im.count = placed; im.instanceMatrix.needsUpdate = true; return im;
    }
  };
  geo.computeVertexNormals(); T.autoPaint();
  return T;
}
