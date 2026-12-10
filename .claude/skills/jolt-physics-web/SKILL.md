---
name: jolt-physics-web
description: >
  Real 3D rigid-body physics for Play Rush three.js games, using the Jolt Physics engine
  (jrouwe/JoltPhysics, the engine behind Horizon Forbidden West) compiled to WebAssembly and
  vendored in shared/jolt/. Use when a game needs stacks that topple, crates that scatter,
  ragdoll-ish knockback, explosions that push things, ramps, kinematic platforms or physics
  raycasts. Not for simple arcade movement (write your own velocity code) or 2D games
  (use phaser-arcade-physics).
---

# Jolt physics (web, WASM)

## Files
- `shared/jolt/jolt.min.js` (936 KB, 133 KB gzip) defines `window.initJolt(opts)`.
- `shared/jolt/jolt-physics.wasm.wasm` (2 MB, 750 KB gzip). It is fetched by `initJolt`.
- `references/jolt-world.js`: a tested wrapper. Copy it into the game's `<script>`.

Only load these in games that really need physics (~900 KB extra download).

## Setup
```html
<script src="../shared/three.min.js"></script>
<script src="../shared/jolt/jolt.min.js"></script>
```
```js
const Jolt = await initJolt();                 // base defaults to '../shared/jolt/'
const W = createJoltWorld(Jolt, { gravity: -12 });
W.box(15, .5, 15, 0, -.5, 0, { static: true });               // floor (half extents!)
const crate = W.box(.4, .4, .4, 0, 3, 0, { mesh: crateMesh, mass: 2 });
const ball  = W.sphere(.6, -8, 1, 0, { mesh: ballMesh, restitution: .4 });
const lift  = W.box(1, .2, 1, 6, .3, 6, { kinematic: true, mesh: liftMesh });
// every frame:
W.moveKinematic(lift, x, y, z, dt);
W.step(dt);                                     // fixed 1/60, max 3 substeps, copies pose to linked meshes
```
API: `box(hx,hy,hz,x,y,z,o)`, `sphere(r,…)`, `capsule(halfH,r,…)`, options
`{static, kinematic, mesh, mass, friction, restitution}`; `remove(body)`, `impulse(b,x,y,z)`,
`velocity(b,x,y,z)`, `blast(x,y,z,radius,power)` (pushes every linked body),
`raycast(ox,oy,oz,dx,dy,dz)` → `{fraction,x,y,z,bodyIndex}` or null (direction length = ray length).

## Rules
- Shapes take HALF extents. A 1×1×1 cube is `box(.5,.5,.5, …)`.
- WASM memory is not garbage-collected: never `new Jolt.Vec3()` per frame. Reuse temps (the
  wrapper does) or call `Jolt.destroy(obj)`.
- Budget on phones: ≤150 dynamic bodies, sleeping bodies are almost free. Tested: 200 boxes step
  in ~0.8 ms, 300 boxes + 40 nav agents in ~3–5 ms.
- Static level geometry: one static body per wall, but render the walls merged (fast-3d-web).
- Gameplay that must feel exact (player movement) stays arcade code; use Jolt for the props and
  the chaos around it.
- License: MIT (shared/jolt/LICENSE).
