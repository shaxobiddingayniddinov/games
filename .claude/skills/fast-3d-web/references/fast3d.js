/* Speed helpers for three.js r158 global build (no addons available). Copy what you need into a game.
 */
/* 1) Merge many static meshes (walls, props) into ONE mesh per material: N draw calls -> 1.
 *    Geometries must share attribute names (position, normal, optional color/uv). Keeps world transforms. */
function mergeStatic(meshes) {
  var byMat = new Map();
  meshes.forEach(function (m) { m.updateMatrixWorld(true); var k = m.material; if (!byMat.has(k)) byMat.set(k, []); byMat.get(k).push(m); });
  var out = [];
  byMat.forEach(function (list, material) {
    var total = 0, idxTotal = 0, hasUv = list.every(function (m) { return m.geometry.attributes.uv; });
    list.forEach(function (m) { var g = m.geometry; total += g.attributes.position.count; idxTotal += g.index ? g.index.count : g.attributes.position.count; });
    var P = new Float32Array(total * 3), Nn = new Float32Array(total * 3), U = hasUv ? new Float32Array(total * 2) : null, I = new Uint32Array(idxTotal);
    var v = new THREE.Vector3(), nm = new THREE.Matrix3(), o = 0, io = 0;
    list.forEach(function (m) {
      var g = m.geometry, p = g.attributes.position, n = g.attributes.normal; nm.getNormalMatrix(m.matrixWorld);
      for (var i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); P[(o + i) * 3] = v.x; P[(o + i) * 3 + 1] = v.y; P[(o + i) * 3 + 2] = v.z;
        if (n) { v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); Nn[(o + i) * 3] = v.x; Nn[(o + i) * 3 + 1] = v.y; Nn[(o + i) * 3 + 2] = v.z; }
        if (U) { U[(o + i) * 2] = g.attributes.uv.getX(i); U[(o + i) * 2 + 1] = g.attributes.uv.getY(i); }
      }
      if (g.index) for (var j = 0; j < g.index.count; j++) I[io++] = g.index.getX(j) + o; else for (var k = 0; k < p.count; k++) I[io++] = k + o;
      o += p.count; if (m.parent) m.parent.remove(m);
    });
    var geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(Nn, 3));
    if (U) geo.setAttribute('uv', new THREE.BufferAttribute(U, 2)); geo.setIndex(new THREE.BufferAttribute(I, 1)); geo.computeBoundingSphere();
    out.push(new THREE.Mesh(geo, material));
  });
  return out; // add these to the scene
}
/* 2) Material cache: same colour/options -> same material object (fewer shader switches). */
var _matCache = {};
function cachedLambert(hex, o) { o = o || {}; var k = hex + '|' + JSON.stringify(o); return _matCache[k] || (_matCache[k] = new THREE.MeshLambertMaterial(Object.assign({ color: hex }, o))); }
/* 3) Adaptive resolution: drop pixel ratio when the frame time is high, raise it when there is headroom. */
function createAdaptiveDPR(renderer, maxDpr) {
  var dpr = Math.min(window.devicePixelRatio || 1, maxDpr || 2), acc = 0, n = 0;
  renderer.setPixelRatio(dpr);
  return function (dt) { acc += dt; n++; if (n < 60) return; var avg = acc / n; acc = 0; n = 0;
    if (avg > 1 / 45 && dpr > 1) { dpr = Math.max(1, dpr - .25); renderer.setPixelRatio(dpr); }
    else if (avg < 1 / 58 && dpr < Math.min(window.devicePixelRatio || 1, maxDpr || 2)) { dpr = Math.min(maxDpr || 2, dpr + .25); renderer.setPixelRatio(dpr); } };
}
/* 4) Free GPU memory when a level/room is thrown away. */
function disposeTree(obj) {
  obj.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); }); });
  if (obj.parent) obj.parent.remove(obj);
}
/* 5) Draw-call / triangle meter for ?debug builds. */
function renderStats(renderer) { var i = renderer.info.render; return 'calls ' + i.calls + ' tris ' + i.triangles; }
