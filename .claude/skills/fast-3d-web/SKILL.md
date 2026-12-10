---
name: fast-3d-web
description: >
  Keep three.js games at 60 fps on phones: merge static meshes into one draw call per material,
  cache materials, adaptive device-pixel-ratio, free GPU memory between levels, and read render
  stats. Use when a 3D game has many walls/props, drops frames on mid phones, or leaks memory
  across rooms. Not for 2D canvas or Phaser performance.
---

# Fast 3D (three.js r158 global build)

`references/fast3d.js` (tested) has no addon dependencies:

```js
mergeStatic(meshes)            // → array of merged meshes (one per material), keeps world transforms
cachedLambert(0x8a6a4a, { flatShading: true })   // same colour = same material object
const tick = createAdaptiveDPR(renderer, 2);      // per frame: tick(dt)
disposeTree(levelGroup)        // geometries, materials, textures
renderStats(renderer)          // "calls 14 tris 24954"
```

## Budget for Telegram on phones
- ≤ 100 draw calls, ≤ 150k triangles, DPR ≤ 2, shadows off or one small shadow map.
- InstancedMesh for anything repeated (trees, coins, enemies, particles).
- Lambert / flat shading over Standard; bake light into vertex colours.
- Check with `?debug` and `renderStats` before pushing.
