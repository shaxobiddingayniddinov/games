/* Pooled particle + effect system for three.js r158 (global THREE). Copy into a game.
 * One InstancedMesh of camera-facing quads with additive blending = 1 draw call for every particle.
 * Recipes: burst (explosion), sparks, ring (shockwave), orb (spell projectile glow), trail, smoke.
 */
function createVFX(scene, camera, max) {
  max = max || 600;
  // soft round glow texture
  var cv = document.createElement('canvas'); cv.width = cv.height = 64; var g = cv.getContext('2d');
  var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.8)'); gr.addColorStop(.6, 'rgba(255,255,255,.2)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  var tex = new THREE.CanvasTexture(cv);
  var mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: false });
  var mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, max);
  mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3);
  mesh.frustumCulled = false; mesh.renderOrder = 10; scene.add(mesh);
  var P = [], free = [];
  for (var i = 0; i < max; i++) { P.push({ life: 0 }); free.push(i); }
  var m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), v = new THREE.Vector3(), c = new THREE.Color(), hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  for (i = 0; i < max; i++) mesh.setMatrixAt(i, hidden);
  var rings = [];
  function spawn(x, y, z, vx, vy, vz, life, s0, s1, hex, grav, drag) {
    if (!free.length) return null; var id = free.pop(), p = P[id];
    p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.life = p.max = life; p.s0 = s0; p.s1 = s1; p.g = grav || 0; p.d = drag || 0; p.c = hex;
    mesh.setColorAt(id, c.setHex(hex)); return p;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  var F = {
    mesh: mesh,
    spawn: spawn,
    /* Explosion / hit burst. */
    burst: function (x, y, z, hex, n, speed, life, size) {
      for (var i = 0; i < n; i++) { var a = rnd(0, 6.283), e = rnd(-.3, 1), sp = rnd(.3, 1) * speed;
        spawn(x, y, z, Math.cos(a) * sp * Math.sqrt(1 - e * e * .5), Math.abs(e) * sp, Math.sin(a) * sp * Math.sqrt(1 - e * e * .5), rnd(.6, 1) * life, size * rnd(.7, 1.3), 0, hex, -6, 1.5); }
    },
    /* Fast thin sparks with gravity. */
    sparks: function (x, y, z, hex, n, speed) {
      for (var i = 0; i < n; i++) { var a = rnd(0, 6.283), sp = rnd(.5, 1) * speed; spawn(x, y, z, Math.cos(a) * sp, rnd(1, 4), Math.sin(a) * sp, rnd(.2, .45), rnd(.15, .3), 0, hex, -14, 0); }
    },
    /* Rising smoke (normal-blend look comes from dark colour + low size growth). */
    smoke: function (x, y, z, n) { for (var i = 0; i < n; i++) spawn(x + rnd(-.3, .3), y, z + rnd(-.3, .3), rnd(-.3, .3), rnd(.8, 1.6), rnd(-.3, .3), rnd(.8, 1.4), .4, 1.6, 0x554c48, 0, .8); },
    /* Glow that follows a projectile: call every frame with its position. */
    trail: function (x, y, z, hex, size) { spawn(x, y, z, 0, 0, 0, .25, size || .5, 0, hex, 0, 0); },
    /* Expanding ground ring (shockwave, landing, AoE warning). */
    ring: function (x, z, hex, radius, life) {
      var m = new THREE.Mesh(new THREE.RingGeometry(.85, 1, 48), new THREE.MeshBasicMaterial({ color: hex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      m.rotation.x = -Math.PI / 2; m.position.set(x, .05, z); scene.add(m); rings.push({ m: m, l: life, max: life, r: radius });
    },
    /* Combo used for spells: flash + burst + sparks + ring. */
    explode: function (x, y, z, hex, scale) {
      scale = scale || 1; spawn(x, y, z, 0, 0, 0, .18, 3 * scale, 5 * scale, 0xffffff, 0, 0);
      F.burst(x, y, z, hex, Math.round(24 * scale), 5 * scale, .7, .8 * scale); F.sparks(x, y, z, 0xffe6a0, Math.round(10 * scale), 6 * scale);
      F.ring(x, z, hex, 3 * scale, .45); F.smoke(x, y, z, Math.round(4 * scale));
    },
    update: function (dt) {
      q.copy(camera.quaternion);
      for (var i = 0; i < max; i++) { var p = P[i]; if (p.life <= 0) continue; p.life -= dt;
        if (p.life <= 0) { mesh.setMatrixAt(i, hidden); free.push(i); continue; }
        var k = 1 - p.life / p.max; p.vy += p.g * dt; var dr = Math.max(0, 1 - p.d * dt); p.vx *= dr; p.vy *= dr; p.vz *= dr;
        p.x += p.vx * dt; p.y = Math.max(.02, p.y + p.vy * dt); p.z += p.vz * dt;
        var sz = p.s0 + (p.s1 - p.s0) * k, fade = Math.min(1, (1 - k) * 2); // fade by shrinking colour (additive)
        mesh.setMatrixAt(i, m4.compose(v.set(p.x, p.y, p.z), q, s.set(sz, sz, sz)));
        c.setHex(p.c).multiplyScalar(fade); mesh.setColorAt(i, c);
      }
      mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true;
      for (var j = rings.length - 1; j >= 0; j--) { var R = rings[j]; R.l -= dt; var t = 1 - R.l / R.max, e = 1 - Math.pow(1 - t, 3);
        R.m.scale.setScalar(Math.max(.01, R.r * e)); R.m.material.opacity = 1 - t;
        if (R.l <= 0) { scene.remove(R.m); R.m.geometry.dispose(); R.m.material.dispose(); rings.splice(j, 1); } }
    },
    clear: function () { for (var i = 0; i < max; i++) if (P[i].life > 0) { P[i].life = 0; mesh.setMatrixAt(i, hidden); free.push(i); } mesh.instanceMatrix.needsUpdate = true; }
  };
  return F;
}
