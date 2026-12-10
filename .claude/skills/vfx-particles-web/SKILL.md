---
name: vfx-particles-web
description: >
  GPU-cheap particle effects for three.js games: bursts, sparks, smoke, trails, shockwave rings
  and full explosions from ONE additive InstancedMesh (one draw call for every particle). Idea
  from effekseer/Effekseer (spells, explosions), rebuilt for the web because Effekseer's editor
  assets need its own runtime. Use for hits, deaths, pickups, spells, level-up flashes.
  Not for 2D canvas games (draw your own) or screen shake/hit-stop (game-feel).
---

# VFX particles (three.js)

`references/vfx.js` (tested) gives `createVFX(scene, camera, max = 500)`:

```js
const fx = createVFX(scene, camera, 600);
fx.explode(x, y, z, 0xff7a1f, 1.2);           // flash + burst + sparks + ring + smoke
fx.burst(x, y, z, hex, n, speed, life, size);
fx.sparks(x, y, z, hex, n, speed);
fx.smoke(x, y, z, n);  fx.trail(x, y, z, hex, size);  fx.ring(x, z, hex, radius, life);
// per frame:
fx.update(dt);     // fx.clear() between levels
```

## Rules
- Additive blending: bright colours glow, dark colours vanish. Smoke is therefore subtle; for
  thick smoke add a second normal-blended instance.
- Pool size is fixed; when full, new particles are skipped (no allocation in the frame).
- Combine every big hit with: hit-stop 40–80 ms, small shake, sound, number pop (game-feel).
