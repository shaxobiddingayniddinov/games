/* JoltWorld: thin wrapper over shared/jolt (Jolt Physics compiled to WebAssembly).
 * Load in a game:
 *   <script src="../shared/three.min.js"></script>
 *   <script src="../shared/jolt/jolt.min.js"></script>   // defines window.initJolt
 * Copy this file's code into the game's <script> (games are single files).
 * Tested in Chromium (iPhone 13 / 360x640 emulation): 300 boxes, ~3-5 ms per step on the test CPU.
 */
function createJoltWorld(Jolt, opts) {
  opts = opts || {};
  var STATIC = 0, MOVING = 1, NL = 2;
  var settings = new Jolt.JoltSettings();
  var pairs = new Jolt.ObjectLayerPairFilterTable(NL);
  pairs.EnableCollision(STATIC, MOVING);
  pairs.EnableCollision(MOVING, MOVING);
  var bp = new Jolt.BroadPhaseLayerInterfaceTable(NL, 2);
  bp.MapObjectToBroadPhaseLayer(STATIC, new Jolt.BroadPhaseLayer(0));
  bp.MapObjectToBroadPhaseLayer(MOVING, new Jolt.BroadPhaseLayer(1));
  settings.mObjectLayerPairFilter = pairs;
  settings.mBroadPhaseLayerInterface = bp;
  settings.mObjectVsBroadPhaseLayerFilter = new Jolt.ObjectVsBroadPhaseLayerFilterTable(bp, 2, pairs, NL);
  var jolt = new Jolt.JoltInterface(settings);
  Jolt.destroy(settings);
  var ps = jolt.GetPhysicsSystem(), bi = ps.GetBodyInterface();
  if (opts.gravity != null) ps.SetGravity(new Jolt.Vec3(0, opts.gravity, 0));

  var links = []; // {body, mesh}
  var tmpQ = new THREE.Quaternion();

  function add(shape, x, y, z, o) {
    o = o || {};
    var dyn = o.static ? false : true;
    var motion = o.kinematic ? Jolt.EMotionType_Kinematic : dyn ? Jolt.EMotionType_Dynamic : Jolt.EMotionType_Static;
    var cs = new Jolt.BodyCreationSettings(shape, new Jolt.RVec3(x, y, z), Jolt.Quat.prototype.sIdentity(), motion, dyn ? MOVING : STATIC);
    if (o.restitution != null) cs.mRestitution = o.restitution;
    if (o.friction != null) cs.mFriction = o.friction;
    if (o.mass) { cs.mOverrideMassProperties = Jolt.EOverrideMassProperties_CalculateInertia; cs.mMassPropertiesOverride.mMass = o.mass; }
    var b = bi.CreateBody(cs);
    Jolt.destroy(cs);
    bi.AddBody(b.GetID(), dyn ? Jolt.EActivation_Activate : Jolt.EActivation_DontActivate);
    if (o.mesh) links.push({ body: b, mesh: o.mesh });
    return b;
  }
  var T3 = new Jolt.Vec3(), TR = new Jolt.RVec3(), QI = Jolt.Quat.prototype.sIdentity(), RC = null;
  var W = {
    Jolt: Jolt, jolt: jolt, system: ps, bodies: bi, links: links,
    /* Reused temp objects: never call `new Jolt.Vec3` per frame, WASM memory is not garbage-collected. */
    box: function (hx, hy, hz, x, y, z, o) { return add(new Jolt.BoxShape(new Jolt.Vec3(hx, hy, hz), Math.min(.05, hx * .2, hy * .2, hz * .2), null), x, y, z, o); },
    sphere: function (r, x, y, z, o) { return add(new Jolt.SphereShape(r, null), x, y, z, o); },
    capsule: function (halfH, r, x, y, z, o) { return add(new Jolt.CapsuleShape(halfH, r, null), x, y, z, o); },
    remove: function (b) {
      for (var i = links.length - 1; i >= 0; i--) if (links[i].body === b) links.splice(i, 1);
      bi.RemoveBody(b.GetID()); bi.DestroyBody(b.GetID());
    },
    impulse: function (b, x, y, z) { T3.Set(x, y, z); bi.AddImpulse(b.GetID(), T3); },
    velocity: function (b, x, y, z) { T3.Set(x, y, z); bi.SetLinearVelocity(b.GetID(), T3); },
    moveKinematic: function (b, x, y, z, dt) { TR.Set(x, y, z); bi.MoveKinematic(b.GetID(), TR, QI, dt); },
    /* Explosion: push every moving body inside radius away from (x,y,z). */
    blast: function (x, y, z, radius, power) {
      for (var i = 0; i < links.length; i++) {
        var b = links[i].body, p = b.GetPosition(), dx = p.GetX() - x, dy = p.GetY() - y, dz = p.GetZ() - z, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (d < radius && d > 1e-4) { var k = power * (1 - d / radius) / d; bi.ActivateBody(b.GetID()); T3.Set(dx * k, dy * k + power * .3, dz * k); bi.AddImpulse(b.GetID(), T3); }
      }
    },
    /* Closest hit along a ray. Returns {y, fraction, bodyIndex} or null. */
    raycast: function (ox, oy, oz, dx, dy, dz) {
      if (!RC) RC = { ray: new Jolt.RRayCast(), set: new Jolt.RayCastSettings(), col: new Jolt.CastRayClosestHitCollisionCollector(),
        bp: new Jolt.DefaultBroadPhaseLayerFilter(jolt.GetObjectVsBroadPhaseLayerFilter(), MOVING),
        ol: new Jolt.DefaultObjectLayerFilter(jolt.GetObjectLayerPairFilter(), MOVING), bf: new Jolt.BodyFilter(), sf: new Jolt.ShapeFilter() };
      RC.ray.mOrigin.Set(ox, oy, oz); RC.ray.mDirection.Set(dx, dy, dz); RC.col.Reset();
      ps.GetNarrowPhaseQuery().CastRay(RC.ray, RC.set, RC.col, RC.bp, RC.ol, RC.bf, RC.sf);
      var col = RC.col;
      if (!col.HadHit()) return null;
      var f = col.mHit.mFraction;
      return { fraction: f, x: ox + dx * f, y: oy + dy * f, z: oz + dz * f, bodyIndex: col.mHit.mBodyID.GetIndexAndSequenceNumber() };
    },
    /* Fixed-step simulation; call once per frame with the frame dt. */
    acc: 0,
    step: function (dt) {
      W.acc = Math.min(W.acc + dt, 1 / 20);
      var n = 0; while (W.acc >= 1 / 60 && n < 3) { jolt.Step(1 / 60, 1); W.acc -= 1 / 60; n++; }
      for (var i = 0; i < links.length; i++) {
        var b = links[i].body, m = links[i].mesh, p = b.GetPosition(), r = b.GetRotation();
        m.position.set(p.GetX(), p.GetY(), p.GetZ());
        m.quaternion.copy(tmpQ.set(r.GetX(), r.GetY(), r.GetZ(), r.GetW()));
      }
    }
  };
  return W;
}
