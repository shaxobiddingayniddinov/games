---
name: recast-navmesh-web
description: >
  Navmesh pathfinding and crowd simulation for Play Rush 3D games, using Recast/Detour
  (recastnavigation/recastnavigation, via recast-navigation-js WASM) vendored as
  shared/recast.min.js. Use when enemies or NPCs must find a path around walls, chase the player
  through a level, or move as a crowd without overlapping. Not for grid games (plain BFS/A* is
  smaller, see game-ai) or open arenas with no obstacles (steer straight).
---

# Recast navmesh + crowd (web, WASM)

## Files
- `shared/recast.min.js` (795 KB, 236 KB gzip, wasm inlined) defines `window.RecastNav`
  (`init`, `NavMeshQuery`, `Crowd`, generators, plus `meshesToGeometry` and
  `threeToSoloNavMesh(meshes,cfg)` written for our three.js global build).
- `references/nav.js`: tested wrapper `createNav(meshes,cfg)`. Copy it into the game.

## Use
```js
const nav = await createNav([floorMesh, ...wallMeshes], { cs: .2, ch: .2, walkableRadius: 2 });
nav.path(a, b)            // [{x,y,z}, …] corners, [] when unreachable
nav.snap(p)               // nearest navmesh point (±2 m sideways, ±6 m vertical) or null
nav.randomPoint()         // spawn points
nav.makeCrowd(40, .6);
const ag = nav.addAgent(nav.randomPoint(), { maxSpeed: 3 });
ag.requestMoveTarget(hero.position);   // re-issue every ~0.3 s, not every frame
// per frame:
nav.update(dt);
const p = ag.position(), v = ag.velocity();
mesh.position.set(p.x, p.y, p.z); mesh.rotation.y = Math.atan2(v.x, v.z);
nav.crowd.removeAgent(ag);  nav.destroy();   // on level end
```

## Rules
- Build the navmesh once per level (tens of ms). The meshes give world-space triangles; tops of
  obstacles taller than `walkableClimb*ch` become separate islands, so `randomPoint()` can land
  on them: filter by `y` or pass only floor meshes plus walls.
- `cs`/`ch` are voxel sizes in metres; `walkableRadius`, `walkableHeight`, `walkableClimb` are in
  voxels (radius 2 × cs .2 = agents keep 0.4 m from walls).
- Render agents with one InstancedMesh. 40 agents cost < 1 ms.
- Tested: path around a wall, 28 agents reach one goal in a jam without overlapping.
- License: MIT (shared/recast-LICENSE).
