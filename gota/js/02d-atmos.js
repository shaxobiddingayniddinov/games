'use strict';
// ===== mood: light and fog tinted by the side the camera looks at, a film grade (contrast, cold shadows, vignette),
// fireflies on the Sun side and rising soul wisps over the blight, and the river's water shader =====
const MOOD = {
  sun: { fog: 0x0e1c17, sky: 0xa9c2e6, ground: 0x2e2618, light: 0xffdcb0 },
  moon: { fog: 0x130e1c, sky: 0x8d88b4, ground: 0x231c2c, light: 0xe0d6ff },
};
const _mc = { a: new T.Color() };
let moodK = 0; // 0 = Sun side, 1 = blight

// ---------- film grade: a duck-typed pass for EffectComposer (the bundle has no ShaderPass) ----------
function makeGradePass() {
  const mat = new T.ShaderMaterial({
    uniforms: { tDiffuse: { value: null }, uMoon: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `
      uniform sampler2D tDiffuse; uniform float uMoon; varying vec2 vUv;
      void main(){
        vec3 c = texture2D(tDiffuse, vUv).rgb;
        float l = dot(c, vec3(.299, .587, .114));
        c = (c - .5) * 1.08 + .5;                                         // contrast
        c = mix(vec3(l), c, 1.06);                                        // saturation
        vec3 cold = mix(vec3(.02, .05, .12), vec3(.06, .02, .09), uMoon);
        c += cold * (1. - smoothstep(0., .45, l)) * .45;                  // shadows lean blue, violet over the blight
        c *= mix(vec3(1.), vec3(1.05, 1., .93), smoothstep(.55, 1., l));  // highlights lean warm
        vec2 d = vUv - .5; float v = smoothstep(.85, .3, length(d * vec2(1.25, 1.)));
        c *= mix(.78, 1., v);                                             // a light vignette
        gl_FragColor = vec4(clamp(c, 0., 1.), 1.);
      }`,
    depthTest: false, depthWrite: false,
  });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), mat), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  quad.frustumCulled = false;
  return {
    enabled: true, needsSwap: true, clear: false, renderToScreen: false, uniforms: mat.uniforms,
    setSize() { }, dispose() { mat.dispose(); quad.geometry.dispose(); },
    render(r, writeBuffer, readBuffer) { mat.uniforms.tDiffuse.value = readBuffer.texture; r.setRenderTarget(this.renderToScreen ? null : writeBuffer); r.render(quad, cam); },
  };
}

// ---------- the river ----------
// depth comes from the relief under each vertex: shallows by the banks turn pale and foam, the channel stays dark;
// the half on the blight's side is murkier and violet
let waterMat = null;
function makeWater() {
  const geo = new T.PlaneGeometry(24, (RIVER_END + 6) * 2, 16, 240);
  const m = new T.Mesh(geo); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.PI / 4; m.position.y = WATER_Y; m.updateMatrixWorld(true);
  const pos = geo.attributes.position, n = pos.count, depth = new Float32Array(n), dead = new Float32Array(n), v = new T.Vector3();
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); depth[i] = WATER_Y - gy(v.x, v.z); dead[i] = clamp((v.x - v.z) / 9 + .5, 0, 1); }
  geo.setAttribute('aDepth', new T.BufferAttribute(depth, 1)); geo.setAttribute('aDead', new T.BufferAttribute(dead, 1));
  waterMat = new T.ShaderMaterial({
    uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, {
      uTime: { value: 0 }, uSun: { value: new T.Vector3(-30, 70, 40).normalize() },
      uShallow: { value: new T.Color(0x5fb8a4) }, uDeep: { value: new T.Color(0x13505a) }, uSky: { value: new T.Color(0x9fc6d8) },
      uShallowD: { value: new T.Color(0x6e6496) }, uDeepD: { value: new T.Color(0x24183c) }, uSkyD: { value: new T.Color(0x9c8cc4) },
    }]),
    vertexShader: `
      attribute float aDepth; attribute float aDead; varying float vDepth; varying float vDead; varying vec3 vWorld;
      #include <fog_pars_vertex>
      void main(){
        vDepth = aDepth; vDead = aDead;
        vec4 wp = modelMatrix * vec4(position, 1.); vWorld = wp.xyz;
        vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      uniform float uTime; uniform vec3 uSun, uShallow, uDeep, uSky, uShallowD, uDeepD, uSkyD;
      varying float vDepth; varying float vDead; varying vec3 vWorld;
      #include <fog_pars_fragment>
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
        return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x), u.y); }
      float wave(vec2 p){ vec2 fl = vec2(-.7071, -.7071) * uTime;   // the current runs from the Moon's corner toward the Sun's
        return noise(p * .45 + fl * .5) * .55 + noise(p * 1.3 + fl * 1.1 + 3.1) * .3 + noise(p * 3.1 + fl * 2.) * .15; }
      void main(){
        vec2 p = vWorld.xz; float e = .15;
        vec3 n = normalize(vec3(wave(p - vec2(e, 0.)) - wave(p + vec2(e, 0.)), .3, wave(p - vec2(0., e)) - wave(p + vec2(0., e))));
        vec3 V = normalize(cameraPosition - vWorld);
        float fres = pow(1. - max(dot(n, V), 0.), 3.);
        float d = clamp(vDepth / .5, 0., 1.);
        vec3 sh = mix(uShallow, uShallowD, vDead), dp = mix(uDeep, uDeepD, vDead), sky = mix(uSky, uSkyD, vDead);
        vec3 col = mix(sh, dp, d);
        col = mix(col, sky, clamp(fres * .6, 0., .4));
        vec3 H = normalize(uSun + V); col += vec3(1., .93, .8) * pow(max(dot(n, H), 0.), 90.) * 1.;   // sun glints
        float foam = smoothstep(.16, .0, vDepth) * (.45 + .55 * noise(p * 2.4 + uTime * .9));
        col = mix(col, vec3(.9, .97, 1.), foam * .5);
        gl_FragColor = vec4(col, clamp(mix(.12, .5, d) + foam * .18 + fres * .1, 0., .8));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
    transparent: true, depthWrite: false, fog: true,
  });
  m.material = waterMat; m.renderOrder = -1;
  return m;
}

// ---------- fireflies and soul wisps: glowing motes around the camera, never on the lanes ----------
let motes = null; const moteData = [];
const _fly = new T.Color(0xd8ff7a), _soul = new T.Color(0xb48cff);
function initMotes() {
  if (HEADLESS) return;
  const n = Math.round(Q.pmax / 8), geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3), 3));
  motes = new T.Points(geo, new T.PointsMaterial({ size: 1.1, map: getGlow(), vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false }));
  motes.frustumCulled = false; scene.add(motes);
  for (let i = 0; i < n; i++) moteData.push({ x: 1e9, z: 0, y: 0, t0: 0, dead: false, ph: rand(0, 6.28), sp: rand(.6, 1.4) });
}
function tickMotes(dt) {
  if (!motes) return;
  const pos = motes.geometry.attributes.position.array, col = motes.geometry.attributes.color.array, t = performance.now() / 1000, R = 46;
  for (let i = 0; i < moteData.length; i++) {
    const m = moteData[i];
    if (Math.abs(m.x - camTarget.x) > R || Math.abs(m.z - camTarget.z) > R) {
      m.x = camTarget.x + rand(-R, R); m.z = camTarget.z + rand(-R * .9, R * .6); m.t0 = t;
      m.dead = isBlight(m.x, m.z); m.y = rand(.6, m.dead ? 5 : 2.6);
      if (Math.abs(m.x) > HALF - 4 || Math.abs(m.z) > HALF - 4 || laneDist(m.x, m.z) < 6 || riverDist(m.x, m.z) < 6) m.x = 1e9; // retry next frame
    }
    const k = t * m.sp + m.ph, x = m.x + Math.sin(k * .7) * 1.2, z = m.z + Math.cos(k * .53) * 1.2;
    let y, b;
    if (m.dead) { m.y += dt * .55 * m.sp; if (m.y > 6) m.y = .4; y = gy(m.x, m.z) + m.y; b = Math.sin(Math.min(m.y / 6, 1) * Math.PI) * .85; } // souls rise and fade
    else { y = gy(m.x, m.z) + m.y + Math.sin(k * 1.3) * .4; b = Math.max(0, Math.sin(k * 2.1)) ** 3; }                                     // fireflies blink
    const c = m.dead ? _soul : _fly, f = b * Math.min(1, (t - m.t0) * .8) * (m.x > 1e8 ? 0 : 1);
    pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; col[i * 3] = c.r * f; col[i * 3 + 1] = c.g * f; col[i * 3 + 2] = c.b * f;
  }
  motes.geometry.attributes.position.needsUpdate = true; motes.geometry.attributes.color.needsUpdate = true;
}

// ---------- every frame: blend the mood toward the side the camera looks at ----------
function tickMood(dt, menu) {
  if (HEADLESS || !scene) return;
  const want = menu ? .5 : clamp((camTarget.x - camTarget.z) / 70 + .5, 0, 1);
  moodK = lerp(moodK, want, Math.min(1, dt * 1.5));
  scene.fog.color.setHex(MOOD.sun.fog).lerp(_mc.a.setHex(MOOD.moon.fog), moodK); scene.background.copy(scene.fog.color);
  hemi.color.setHex(MOOD.sun.sky).lerp(_mc.a.setHex(MOOD.moon.sky), moodK);
  hemi.groundColor.setHex(MOOD.sun.ground).lerp(_mc.a.setHex(MOOD.moon.ground), moodK);
  sun.color.setHex(MOOD.sun.light).lerp(_mc.a.setHex(MOOD.moon.light), moodK);
  // night (PHYS): the light turns cool and dim; set afresh every frame, so it never builds up
  const nk = menu ? 0 : PHYS.night();
  if (nk) { const d = 1 - .55 * nk; sun.color.lerp(_mc.a.setHex(0x8fa8ff), .5 * nk).multiplyScalar(d); hemi.color.lerp(_mc.a.setHex(0x6f86c8), .5 * nk).multiplyScalar(1 - .42 * nk); hemi.groundColor.multiplyScalar(1 - .45 * nk); scene.fog.color.multiplyScalar(1 - .35 * nk); scene.background.copy(scene.fog.color); }
  LOOK.syncKey(sun);
  if (composer) for (const p of composer.passes) if (p.uniforms && p.uniforms.uMoon) p.uniforms.uMoon.value = moodK;
  if (waterMat) waterMat.uniforms.uTime.value = performance.now() / 1000 * .6;
  tickMotes(dt);
}
