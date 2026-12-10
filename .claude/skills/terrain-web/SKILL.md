---
name: terrain-web
description: >
  Procedural 3D terrain for three.js games: fbm-noise heightmap islands, sculpt (raise/lower),
  vertex-colour painting, auto biome paint (sand/grass/rock/snow by height and slope), height
  lookup for walking, and instanced scatter for trees, rocks and grass. Idea from
  TokisanGames/Terrain3D (Godot), rebuilt for the web. Use for open-world, racing, golf, survival
  or strategy maps. Not for blocky/destructible worlds (voxel-world-web).
---

# Terrain (three.js)

`references/terrain.js` (tested) gives `makeNoise(seed) → {n2, fbm}` and `createTerrain(o)`.

```js
const T = createTerrain({ size: 60, seg: 96, height: 7, seed: 7, island: true });
scene.add(T.mesh);
T.sculpt(x, z, radius, amount);         // + raises, - digs; normals are recomputed
T.paint(x, z, radius, 0x9a7a50, 1);     // paths, burned ground
T.autoPaint();                          // repaint the biomes after sculpting
scene.add(T.scatter(treeGeo, mat, 300, (x, h, z) => h > .6 && h < 9));
hero.position.y = T.heightAt(hero.position.x, hero.position.z);   // bilinear, -1 outside
```

## Rules
- `seg` 64–128 on phones (96² ≈ 18k triangles). Flat-shaded Lambert keeps it cheap and not
  pixel-looking.
- Scatter returns ONE InstancedMesh: 300 trees = 1 draw call. Use low-poly cones/icosahedrons
  with `flatShading`.
- Pair with procedural-textures-web `skyTex` and fog for depth; with jolt-physics-web use a
  heightfield or a few static boxes, not a triangle mesh per tile.
