/* Navmesh + crowd helpers over shared/recast.min.js (recast-navigation-js 0.44, WebAssembly).
 * Load in a game:
 *   <script src="../shared/three.min.js"></script>
 *   <script src="../shared/recast.min.js"></script>     // defines window.RecastNav
 * Copy this code into the game's <script>.
 * Tested in Chromium: path around a wall, 40 crowd agents crossing without overlap.
 */
async function createNav(meshes, cfg) {
  await RecastNav.init();                       // loads the wasm once (safe to call again)
  var c = Object.assign({ cs: .2, ch: .2, walkableRadius: 2, walkableHeight: 5, walkableClimb: 2, walkableSlopeAngle: 45 }, cfg || {});
  var res = RecastNav.threeToSoloNavMesh(meshes, c);
  if (!res.success) throw new Error('navmesh build failed');
  var navMesh = res.navMesh, query = new RecastNav.NavMeshQuery(navMesh);
  var N = {
    navMesh: navMesh, query: query, crowd: null,
    /* Array of {x,y,z} corners from a to b (empty when unreachable). */
    path: function (a, b) { var r = query.computePath(a, b); return r.success ? r.path : []; },
    /* Nearest point on the navmesh (for clicks, spawn points). Searches +-2 m sideways, +-6 m up/down. */
    snap: function (p, ext) { var r = query.findClosestPoint(p, { halfExtents: ext || { x: 2, y: 6, z: 2 } }); return r.success ? r.point : null; },
    randomPoint: function () { var r = query.findRandomPoint(); return r.success ? r.randomPoint : null; },
    makeCrowd: function (maxAgents, maxRadius) { N.crowd = new RecastNav.Crowd(navMesh, { maxAgents: maxAgents || 40, maxAgentRadius: maxRadius || .6 }); return N.crowd; },
    addAgent: function (p, o) {
      return N.crowd.addAgent(p, Object.assign({ radius: .35, height: 1.6, maxAcceleration: 10, maxSpeed: 3, separationWeight: 2, collisionQueryRange: 2.5, pathOptimizationRange: 10 }, o || {}));
    },
    update: function (dt) { if (N.crowd) N.crowd.update(Math.min(dt, 1 / 20)); },
    destroy: function () { if (N.crowd) N.crowd.destroy(); query.destroy(); navMesh.destroy(); }
  };
  return N;
}
/* Usage per frame:
 *   nav.update(dt);
 *   agent.requestMoveTarget(heroPos)   // re-issue every ~0.3 s, not every frame
 *   var p = agent.position(), v = agent.velocity();
 *   mesh.position.set(p.x, p.y, p.z); mesh.rotation.y = Math.atan2(v.x, v.z);
 * Remove: nav.crowd.removeAgent(agent)
 */
