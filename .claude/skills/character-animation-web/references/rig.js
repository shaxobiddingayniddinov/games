/* Procedural character rig + animation state machine for three.js r158 (global THREE).
 * For characters built from primitives (no model files): pivots at joints, poses blended per frame.
 * Copy into a game's <script>.
 */
function createRig(o) {
  o = Object.assign({ body: 0x2d6cdf, skin: 0xf0c8a0, dark: 0x1b2233, scale: 1 }, o || {});
  function lam(c) { return new THREE.MeshLambertMaterial({ color: c, flatShading: true }); }
  function part(geo, m, x, y, z) { var g = new THREE.Mesh(geo, m); g.position.set(x, y, z); return g; }
  function pivot(parent, x, y, z) { var p = new THREE.Group(); p.position.set(x, y, z); parent.add(p); return p; }
  var root = new THREE.Group(), hips = pivot(root, 0, .95, 0), Mb = lam(o.body), Ms = lam(o.skin), Md = lam(o.dark);
  var torso = pivot(hips, 0, 0, 0); torso.add(part(new THREE.BoxGeometry(.5, .6, .3), Mb, 0, .32, 0));
  var head = pivot(torso, 0, .68, 0); head.add(part(new THREE.BoxGeometry(.36, .36, .36), Ms, 0, .16, 0));
  function limb(parent, x, y, len, w, m, m2) {
    var upper = pivot(parent, x, y, 0); upper.add(part(new THREE.BoxGeometry(w, len, w), m, 0, -len / 2, 0));
    var lower = pivot(upper, 0, -len, 0); lower.add(part(new THREE.BoxGeometry(w * .9, len, w * .9), m2 || m, 0, -len / 2, 0));
    return { upper: upper, lower: lower };
  }
  var armL = limb(torso, -.33, .58, .3, .14, Mb, Ms), armR = limb(torso, .33, .58, .3, .14, Mb, Ms);
  var legL = limb(hips, -.13, 0, .44, .18, Md), legR = limb(hips, .13, 0, .44, .18, Md);
  root.scale.setScalar(o.scale);
  var J = { hips: hips, torso: torso, head: head, armL: armL, armR: armR, legL: legL, legR: legR };
  /* Poses: functions of phase t (radians) returning joint angles. Add your own (attack, cast, dance...). */
  var POSES = {
    idle: function (t) { return { bob: Math.sin(t) * .015, torsoX: Math.sin(t) * .03, aLx: .05, aRx: .05, aLz: .12, aRz: -.12, lLx: 0, lRx: 0, kL: 0, kR: 0, eL: -.15, eR: -.15 }; },
    run: function (t) { var s = Math.sin(t), c = Math.cos(t);
      return { bob: Math.abs(c) * .08, torsoX: .22, aLx: -s * 1.0, aRx: s * 1.0, aLz: .1, aRz: -.1, lLx: s * .9, lRx: -s * .9, kL: Math.max(0, -c) * 1.2 + .1, kR: Math.max(0, c) * 1.2 + .1, eL: -.9, eR: -.9 }; },
    attack: function (t) { var k = Math.min(1, t / Math.PI); var sw = k < .35 ? k / .35 : 1 - (k - .35) / .65;
      return { bob: 0, torsoX: .1 + sw * .2, aLx: .2, aRx: -2.6 + sw * 3.4, aLz: .2, aRz: -.2, lLx: -.3, lRx: .4, kL: .3, kR: .2, eL: -.4, eR: -.2 }; },
    hit: function (t) { return { bob: 0, torsoX: -.35, aLx: .6, aRx: .6, aLz: .5, aRz: -.5, lLx: .2, lRx: -.1, kL: .3, kR: .3, eL: -.3, eR: -.3 }; }
  };
  var state = 'idle', prev = 'idle', blend = 1, phase = 0, speed = 1, cur = POSES.idle(0);
  function lerpPose(a, b, k) { var r = {}; for (var key in a) r[key] = a[key] + (b[key] - a[key]) * k; return r; }
  return {
    root: root, joints: J, poses: POSES,
    /* Change state with a short crossfade (0.12 s default). */
    play: function (name, rate) { if (name !== state) { prev = state; state = name; blend = 0; if (name === 'attack' || name === 'hit') phase = 0; } speed = rate || 1; },
    get state() { return state; },
    update: function (dt, moveSpeed) {
      phase += dt * speed * (state === 'run' ? 2.2 * Math.max(1, moveSpeed || 4) : state === 'attack' ? 9 : 2);
      if (state === 'attack' && phase > Math.PI) this.play('idle');
      if (state === 'hit' && phase > 2) this.play('idle');
      blend = Math.min(1, blend + dt / .12);
      var target = POSES[state](phase), from = POSES[prev](phase);
      cur = lerpPose(from, target, blend * blend * (3 - 2 * blend));
      hips.position.y = .95 + cur.bob; torso.rotation.x = cur.torsoX;
      armL.upper.rotation.x = cur.aLx; armR.upper.rotation.x = cur.aRx; armL.upper.rotation.z = cur.aLz; armR.upper.rotation.z = cur.aRz;
      armL.lower.rotation.x = cur.eL; armR.lower.rotation.x = cur.eR;
      legL.upper.rotation.x = cur.lLx; legR.upper.rotation.x = cur.lRx; legL.lower.rotation.x = cur.kL; legR.lower.rotation.x = cur.kR;
    },
    /* Turn the head toward a world point (clamped), keeps the body facing its move direction. */
    lookAt: function (wx, wz) { var p = new THREE.Vector3(); root.getWorldPosition(p); var a = Math.atan2(wx - p.x, wz - p.z) - root.rotation.y;
      while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; head.rotation.y = Math.max(-1, Math.min(1, a)); }
  };
}
