'use strict';
// ===== anime look: cel shading (light in hard steps), a bright rim on the edges, ink outlines =====
// Every lit material of the models becomes a toon material with the same colour and texture.
// Outlines are a second copy of a mesh drawn from the back, pushed out a fixed number of pixels.
const Toon = {
  grad: null, lineMat: null, done: new WeakSet(),
  res: { value: new T.Vector2(1280, 720) }, px: { value: 1.5 },
  gradient() {
    if (this.grad) return this.grad;
    const a = LOOK.gradient(), t = new T.DataTexture(a, a.length, 1, T.RedFormat);   // smooth painted light, or hard anime steps (LOOK.cel)
    t.minFilter = t.magFilter = LOOK.cel ? T.NearestFilter : T.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true;
    return this.grad = t;
  },
  convert(m) {
    if (Array.isArray(m)) return m.map(x => this.convert(x));
    if (!m || m.isMeshToonMaterial || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial)) return m;
    const t = new T.MeshToonMaterial({
      name: m.name, color: m.color, map: m.map, gradientMap: this.gradient(), vertexColors: m.vertexColors,
      emissive: m.emissive, emissiveMap: m.emissiveMap, emissiveIntensity: m.emissiveIntensity,
      transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, side: m.side, depthWrite: m.depthWrite,
    });
    t.flatShading = !!m.flatShading;
    return this.rim(t);
  },
  // clone() drops the shader hook, so a cloned material is passed through here again
  rim(m) {
    if (!m || !m.isMeshToonMaterial || this.done.has(m)) return m; this.done.add(m);
    m.onBeforeCompile = sh => {
      sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `{
        float rf = 1.0 - saturate(dot(normal, normalize(vViewPosition)));
        ${LOOK.rimGlsl()}
        float lum = dot(outgoingLight, vec3(.299, .587, .114));
        outgoingLight = max(mix(vec3(lum), outgoingLight, satK), 0.0);
      }
      #include <opaque_fragment>`);
    };
    m.customProgramCacheKey = () => 'toonrim';
    return m;
  },
  lineMaterial() {
    if (this.lineMat) return this.lineMat;
    const m = new T.MeshBasicMaterial({ color: 0x120e1a, side: T.BackSide });
    m.onBeforeCompile = sh => {
      sh.uniforms.uRes = this.res; sh.uniforms.uPx = this.px;
      sh.vertexShader = 'uniform vec2 uRes;\nuniform float uPx;\n' + sh.vertexShader.replace('#include <fog_vertex>', `
        #ifndef USE_SKINNING
        vec3 objectNormal = vec3(normal);
        #endif
        vec4 nc = projectionMatrix * vec4(normalize(normalMatrix * objectNormal), 0.0);
        vec2 od = nc.xy * uRes; float ol = length(od);
        if (ol > 1e-5) gl_Position.xy += od / ol / uRes * 2.0 * uPx * gl_Position.w;
        #include <fog_vertex>`);
    };
    m.customProgramCacheKey = () => 'toonline';
    return this.lineMat = m;
  },
  // lvl: 1 heroes, 2 bosses / camps / buildings, 3 lane creeps, 9 never (thin-boned skeletons would drown in ink); the quality setting says how far down to go
  outline(root, lvl) {
    if (HEADLESS || !root || !LOOK.lines || lvl > (Q.lines || 0)) return root;
    const list = [];
    root.traverse(o => {
      if (!o.isMesh || o.userData.outline || !o.geometry || !o.geometry.attributes.normal) return;
      // alpha-cut leaf cards would get a solid black rectangle as their hull, so they are skipped too
      const m = o.material; if (!m || Array.isArray(m) || m.transparent || m.alphaTest > 0 || m.blending === T.AdditiveBlending || m.isSpriteMaterial || m.isMeshBasicMaterial) return;
      list.push(o);
    });
    for (const o of list) {
      const l = o.isSkinnedMesh ? new T.SkinnedMesh(o.geometry, this.lineMaterial()) : new T.Mesh(o.geometry, this.lineMaterial());
      if (o.isSkinnedMesh) l.bind(o.skeleton, o.bindMatrix);
      l.userData.outline = true; l.castShadow = l.receiveShadow = false; l.raycast = () => { };
      o.add(l);
    }
    return root;
  },
  resize(w, h, pr) { this.res.value.set(w * pr, h * pr); this.px.value = 1.5 * pr; },
};
