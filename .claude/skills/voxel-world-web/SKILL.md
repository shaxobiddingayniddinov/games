---
name: voxel-world-web
description: >
  Chunked, destructible voxel worlds for three.js: noise terrain with caves and tunnels,
  face-culled chunk meshes with vertex colours, dig (sphere) and place blocks at runtime, grid
  DDA raycast for picking, ground height for walking. Idea from Zylann/godot_voxel, rebuilt for
  the web. Use for mining, building, sandbox, destructible arenas. Not for smooth hills
  (terrain-web).
---

# Voxel world (three.js)

`references/voxels.js` (tested, faces checked visually) gives `createVoxelWorld(scene, o)`.

```js
const V = createVoxelWorld(scene, { cx: 4, cz: 4, cy: 2, size: 16, seed: 3 });  // 64×32×64
V.dig(gx, gy, gz, radius);           // returns blocks removed; only touched chunks re-mesh
V.place(gx, gy, gz, blockId);        // 1 grass 2 dirt 3 stone 4 sand 5 wood 6 leaves
const hit = V.raycast(origin, dir, 60);   // {x,y,z,nx,ny,nz}: place at hit + normal
hero.y = V.groundY(gx, gz);  V.toGrid(worldVec3)
```

## Rules
- The world is centred: grid x = world x + WX/2. Use `toGrid`.
- 64×32×64 = 27 chunk meshes ≈ 32k triangles. Keep worlds ≤ 96×32×96 on phones.
- Re-mesh is per chunk; dig a few blocks per frame, not hundreds.
- If `makeNoise` from terrain-web is in the page, terrain uses fbm; otherwise a sine fallback.
- Add VFX burst + sound on every dig so destruction feels juicy.
