'use strict';
// ===== fog of war. Each side sees only around its own heroes, soldiers, summons, wards, towers and base;
// everything else is dark and the enemies in it are hidden and cannot be targeted. The map is split into
// CELL-sized squares; a square is lit while one of the side's units stands near it. Buildings stay on view. =====
const FOW = { on: true, ready: false, vis: [new Uint8Array(GN * GN), new Uint8Array(GN * GN)], shown: new Float32Array(GN * GN), bytes: new Uint8Array(GN * GN), tex: null, last: -1, mmT: 0, mm: null, mmImg: null };
// how far each kind of unit sees (world units)
const FOW_R = { hero: 16, creep: 12, pet: 9, ward: 14, tower: 18, bld: 16, base: 36 };
const FOW_U = { uFowTex: { value: null }, uFowView: { value: new T.Matrix4() }, uFowOn: { value: 0 } };

function fowStamp(a, x, z, r) {
  const ci = toCell(x), cj = toCell(z), rc = r / CELL, n = Math.ceil(rc), r2 = rc * rc;
  for (let j = Math.max(0, cj - n), j1 = Math.min(GN - 1, cj + n); j <= j1; j++) {
    const dj = (j - cj) * (j - cj), row = j * GN;
    for (let i = Math.max(0, ci - n), i1 = Math.min(GN - 1, ci + n); i <= i1; i++) if ((i - ci) * (i - ci) + dj <= r2) a[row + i] = 255;
  }
}
// at night a hero and a creep see less far (PHYS.sight); towers, wards and buildings do not
function fowRadius(u) { const r = fowRadius0(u); return r ? PHYS.sight(u, r) : 0; }
function fowRadius0(u) {
  if (u.kind === 'hero') return FOW_R.hero;
  if (u.kind === 'creep') return FOW_R.creep;
  if (u.kind === 'pet') return FOW_R.pet;
  if (u.kind === 'ward') return FOW_R.ward;
  if (u.kind === 'tower') return FOW_R.tower;
  if (u.isBld) return FOW_R.bld;
  return 0;
}
// recomputed five times a second from the units on the field (host, guests and single player alike)
function fowTick() {
  const now = performance.now(); if (FOW.ready && now - FOW.last < 200) return; FOW.last = now;
  for (const tm of [0, 1]) {
    const a = FOW.vis[tm]; a.fill(0);
    fowStamp(a, FOUNT[tm].x, FOUNT[tm].z, FOW_R.base);
    for (const u of units) { if (!u.alive || u.team !== tm) continue; const r = fowRadius(u); if (r) fowStamp(a, u.x, u.z, r); }
    fowWards(a, tm);
  }
  FOW.ready = true;
}
// can this side see that unit? buildings, the fountain and one's own units always
function fowSees(team, u) {
  if (!FOW.on || !FOW.ready || team > 1 || u.team === team || u.isBld || u.kind === 'fount') return true;
  return FOW.vis[team][toCell(u.z) * GN + toCell(u.x)] > 0;
}

// ---------- drawing: every lit material darkens what lies outside the player's sight ----------
function fowShader(sh) {
  if (!sh.uniforms) return; Object.assign(sh.uniforms, FOW_U);
  if (!sh.vertexShader.includes('#include <fog_vertex>') || !sh.fragmentShader.includes('#include <fog_fragment>')) return;
  sh.vertexShader = 'uniform mat4 uFowView;\nvarying vec2 vFowP;\n' + sh.vertexShader.replace('#include <fog_vertex>', 'vFowP = (uFowView * mvPosition).xz;\n#include <fog_vertex>');
  sh.fragmentShader = 'uniform sampler2D uFowTex;\nuniform float uFowOn;\nvarying vec2 vFowP;\n' + sh.fragmentShader.replace('#include <fog_fragment>', `if (uFowOn > .5) {
      float fv = texture2D(uFowTex, (vFowP + ${HALF.toFixed(2)}) / ${MAP.toFixed(2)}).r;
      // unseen ground under a dark blue-black veil (LOOK.fowTint at LOOK.fowA)
      gl_FragColor.rgb = mix(mix(gl_FragColor.rgb, vec3(${LOOK.fowTint.map(v => v.toFixed(4)).join(', ')}), ${LOOK.fowA.toFixed(3)}), gl_FragColor.rgb, fv);
    }
    #include <fog_fragment>`);
}
// wraps a material's own shader hook so the fog darkening is added after it
function fowMat(m) {
  if (!m || m.userData.fow || m.isSpriteMaterial || m.isPointsMaterial || m.isLineBasicMaterial || m.blending === T.AdditiveBlending) return;
  m.userData.fow = true;
  const prev = m.onBeforeCompile, key = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
  m.onBeforeCompile = function (sh, r) { if (prev) prev.call(this, sh, r); fowShader(sh); };
  m.customProgramCacheKey = () => 'fow|' + key;
  m.needsUpdate = true;
}
function fowCover(root) { if (!FOW.tex || !root) return; root.traverse(o => { if (o.isMesh && !o.userData.outline) (Array.isArray(o.material) ? o.material : [o.material]).forEach(fowMat); }); }
// once after the map is built: the texture, the camera matrix, and every material already in the scene
function fowInit() {
  if (HEADLESS || FOW.tex) return;
  const t = FOW.tex = new T.DataTexture(FOW.bytes, GN, GN, T.RedFormat);
  t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.generateMipmaps = false; t.needsUpdate = true;
  FOW_U.uFowTex.value = t; FOW_U.uFowView.value = camera.matrixWorld;
  fowCover(scene);
}
// every frame in a match: the shown picture eases toward what the player's side sees now
function fowFrame(dt) {
  fowTick();
  if (!FOW.tex || !player) return;
  FOW_U.uFowOn.value = FOW.on ? 1 : 0;
  const a = FOW.vis[player.team], s = FOW.shown, b = FOW.bytes, k = Math.min(1, dt * 6);
  for (let i = 0; i < s.length; i++) { const v = s[i] + (a[i] - s[i]) * k; s[i] = v; b[i] = v; }
  FOW.tex.needsUpdate = true;
}
// the minimap gets the same shade: a small canvas of the dark squares drawn over the map picture
function fowMinimap(c, W) {
  if (!FOW.on || !FOW.ready || !player) return;
  if (!FOW.mm) { FOW.mm = document.createElement('canvas'); FOW.mm.width = FOW.mm.height = GN; FOW.mmImg = FOW.mm.getContext('2d').createImageData(GN, GN); }
  if (--FOW.mmT <= 0) {
    FOW.mmT = 6; const d = FOW.mmImg.data, a = FOW.vis[player.team];
    for (let i = 0; i < a.length; i++) { d[i * 4] = 6; d[i * 4 + 1] = 8; d[i * 4 + 2] = 18; d[i * 4 + 3] = a[i] ? 0 : 160; }
    FOW.mm.getContext('2d').putImageData(FOW.mmImg, 0, 0);
  }
  c.imageSmoothingEnabled = true; c.drawImage(FOW.mm, 0, 0, W, W);
}
