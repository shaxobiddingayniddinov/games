---
name: character-animation-web
description: >
  Code-built, animated 3D characters for three.js without model files: a pivot rig of
  primitives (hips, torso, head, arms, knees) with idle, run, attack and hit poses, smooth
  crossfades, speed-scaled run cycle and lookAt turning. Use for heroes, enemies and NPCs in
  single-file games where glTF loading is too heavy. Not for imported skinned models
  (threejs-gltf-loading) or 2D sprites.
---

# Character rig (three.js)

`references/rig.js` (tested) gives `createRig(o)`:

```js
const r = createRig({ body: 0x2d6cdf, skin: 0xf0c8a0, dark: 0x1b2233, scale: 1.4 });
scene.add(r.root);
r.play('run');          // 'idle' | 'run' | 'attack' | 'hit'  (attack/hit return to the last loop)
r.update(dt, speed);    // speed drives the run cycle rate
r.lookAt(targetX, targetZ);
```

## Rules
- Poses are functions of time returning joint angles; add a new move by adding a pose
  (`dash`, `cast`, `victory`) and blending it the same way (0.12 s smoothstep).
- Style for 12+/16+: darker palettes, armour plates, helmets, weapons as child meshes of the
  arm pivot. Avoid round pastel baby shapes.
- Juice: squash on landing, a white flash material on hit, anticipation before attack.
