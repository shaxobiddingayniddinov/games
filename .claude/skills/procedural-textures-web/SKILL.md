---
name: procedural-textures-web
description: >
  Canvas-generated textures for three.js games so single-file games look rich without image
  files: tileable noise (ground, stone, grass), tiles/bricks, wood planks, glowing sci-fi lines
  and gradient skies. Use when surfaces look flat or plastic, or a game needs a floor, wall,
  crate or sky texture. Not for UI art or covers.
---

# Procedural textures

`references/textures.js` (tested) returns `THREE.CanvasTexture`s:

```js
noiseTex(256, '#3b6b35', '#5d8f45', scale, seed)   // tileable, RepeatWrapping set
tileTex(256, cols, rows, '#6b7280', '#2b2f36', offsetRows, seed)
woodTex(256, '#a8743a', seed)
glowLinesTex(256, seed)                             // use with emissiveMap
scene.background = skyTex('#2a5da8', '#8ec5f0', '#dfeefa');
texFrom(w, h, (ctx, w, h) => { … })                // your own drawing
```

## Rules
- Size 128–256 on phones; set `tex.repeat` instead of making big canvases.
- Make once and share between materials.
- Keep colours slightly desaturated with dark accents: mature, not pastel.
