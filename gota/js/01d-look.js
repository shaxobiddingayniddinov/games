'use strict';
// ===== the painted-strategy look, shared by every mode =====
// Read off a classic strategy engine's interface and unit tables (light, fog, selection circles, floating text,
// animation blend) and the genre's habits: smooth painted shading with no ink lines, a low warm sun from the
// viewer's left, tiled hand-painted ground (grass, worn dirt, rock on the cliffs), a soft dark blot under every
// unit, circles coloured by who the unit is to you. All art here is drawn by code; nothing is copied.
const LOOK = {
  cel: false,              // true: the old anime look (light in hard steps, bright rim)
  lines: false,            // ink outlines round the models
  // the table's light direction (0.3, 0.3, -0.25) is where the light travels: it comes from the left, from the
  // viewer's side, about 30 degrees up. In our axes (screen up = -z) that is the point (-0.3, 0.25, 0.3).
  keyDir: [-0.3, 0.25, 0.3], keyI: 1.35,
  shadowDir: [-18, 80, 22], sunI: 1.25,   // the shadows fall from high up, so they stay short, as under a painted unit
  fog: { near: 97, far: 161 },            // distance haze: 3000 to 5000 of its units
  fowTint: [16 / 255, 16 / 255, 32 / 255], fowA: 170 / 255,   // unexplored and unseen ground: a dark blue-black veil
  ring: { self: 0x48ff48, ally: 0x2fcf3a, enemy: 0xff3226, neutral: 0xffde3a },   // selection circles: friend, foe, neutral
  gold: '#ffdc00',         // the colour of floating gold
  blend: .15,              // seconds an animation takes to blend into the next
  blobA: .42,              // how dark the blot under a unit is
  key: null, tex: null,

  // ---- shading ----
  // the toon material's gradient: smooth wrap-around light instead of three hard steps
  gradient() {
    if (this.cel) return new Uint8Array([92, 168, 255]);
    const n = 32, a = new Uint8Array(n);
    for (let i = 0; i < n; i++) { const x = i / (n - 1), s = Math.min(1, Math.max(0, (x - .22) / .78)); a[i] = Math.round(255 * (.34 + .66 * s * s * (3 - 2 * s))); }
    return a;
  },
  rimGlsl() {
    return this.cel
      ? 'outgoingLight += diffuseColor.rgb * smoothstep(.6, .68, rf) * .45 + vec3(.05, .07, .1) * smoothstep(.45, .95, rf); float satK = 1.22;'
      : 'outgoingLight += diffuseColor.rgb * smoothstep(.55, .95, rf) * .12 + vec3(.03, .04, .06) * smoothstep(.5, 1., rf); float satK = 1.1;';
  },

  // ---- light ----
  lights(scene) {
    const k = this.keyDir, kl = this.key = new T.DirectionalLight(0xffe6c0, this.keyI);
    kl.position.set(k[0] * 100, k[1] * 100, k[2] * 100); kl.target.position.set(0, 0, 0);
    scene.add(kl); scene.add(kl.target);
    return kl;
  },
  // keeps the key light in step with the sun's colour (day, night, the blight) every frame
  syncKey(sun) { if (this.key) this.key.color.copy(sun.color).lerp(_lookWarm, .25); },

  // ---- ground: hand-painted detail tiles laid over the map's colour ----
  // each tile is grey round the middle, so it shades the map's colour without changing it: grass blades,
  // worn earth with pebbles and cracks, and broken rock for the cliff faces
  tiles() {
    if (this.tex || HEADLESS) return this.tex;
    const mk = (fn) => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); fn(g, 512); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.colorSpace = T.NoColorSpace; return t; };
    // draws f at x,y and at its wrapped copies, so the tile has no seams
    const wrap = (g, S, x, y, r, f) => { for (const ox of [0, -S, S]) for (const oy of [0, -S, S]) if (x + ox > -r && x + ox < S + r && y + oy > -r && y + oy < S + r) f(x + ox, y + oy); };
    const R = (a, b) => a + Math.random() * (b - a);
    const blots = (g, S, n, r0, r1, col) => { for (let i = 0; i < n; i++) { const x = R(0, S), y = R(0, S), r = R(r0, r1); wrap(g, S, x, y, r, (px, py) => { const gr = g.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, col()); gr.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = gr; g.beginPath(); g.arc(px, py, r, 0, 6.3); g.fill(); }); } };
    // dabs of a brush: soft clumps first, then many short strokes, then tufts with a dark root; big enough to read
    // from the game camera (one screen pixel covers two or three texels)
    const dab = (g, S, x, y, rx, ry, a, col) => wrap(g, S, x, y, rx + 2, (px, py) => { g.fillStyle = col; g.beginPath(); g.ellipse(px, py, rx, ry, a, 0, 6.3); g.fill(); });
    const grass = mk((g, S) => {
      g.fillStyle = '#808080'; g.fillRect(0, 0, S, S);
      blots(g, S, 50, 30, 95, () => Math.random() < .5 ? `rgba(${R(55, 80) | 0},${R(70, 95) | 0},${R(45, 62) | 0},.55)` : `rgba(${R(160, 190) | 0},${R(170, 200) | 0},${R(105, 130) | 0},.45)`);
      for (let i = 0; i < 2600; i++) { const v = R(.62, 1.4); dab(g, S, R(0, S), R(0, S), R(6, 15), R(2.5, 6), R(-.6, .6) + 1.57, `rgba(${100 * v | 0},${122 * v | 0},${80 * v | 0},.5)`); }
      for (let i = 0; i < 900; i++) {   // tufts: three blades from one dark root
        const x = R(0, S), y = R(0, S), l = R(12, 26), v = R(.8, 1.35);
        wrap(g, S, x, y, l + 4, (px, py) => {
          g.fillStyle = 'rgba(40,50,32,.45)'; g.beginPath(); g.ellipse(px, py, 5, 2.5, 0, 0, 6.3); g.fill();
          for (const da of [-.45, 0, .42]) { const a = -1.57 + da + R(-.15, .15), ll = l * R(.7, 1); g.strokeStyle = `rgba(${150 * v | 0},${172 * v | 0},${108 * v | 0},.75)`; g.lineWidth = R(2.5, 4); g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + Math.cos(a) * ll * .5, py + Math.sin(a) * ll * .6, px + Math.cos(a) * ll + da * 4, py + Math.sin(a) * ll); g.stroke(); }
        });
      }
      for (let i = 0; i < 160; i++) dab(g, S, R(0, S), R(0, S), R(2, 4), R(2, 4), 0, `rgba(${R(200, 240) | 0},${R(200, 230) | 0},${R(130, 170) | 0},.6)`);
    });
    const dirt = mk((g, S) => {
      g.fillStyle = '#808080'; g.fillRect(0, 0, S, S);
      blots(g, S, 70, 24, 90, () => Math.random() < .5 ? 'rgba(170,160,140,.55)' : 'rgba(88,80,70,.55)');
      for (let i = 0; i < 70; i++) {   // cracks: crooked dark lines
        let x = R(0, S), y = R(0, S), a = R(0, 6.3); g.strokeStyle = 'rgba(55,47,40,.6)'; g.lineWidth = R(1.8, 3.2);
        for (let k = 0; k < 6; k++) { const nx = x + Math.cos(a) * R(9, 22), ny = y + Math.sin(a) * R(9, 22); wrap(g, S, x, y, 20, (px, py) => { g.beginPath(); g.moveTo(px, py); g.lineTo(px + nx - x, py + ny - y); g.stroke(); }); x = nx; y = ny; a += R(-.8, .8); }
      }
      for (let i = 0; i < 300; i++) {  // pebbles: lit from the upper left, a shade below
        const x = R(0, S), y = R(0, S), rx = R(4, 11), ry = rx * R(.6, .9), v = R(120, 185) | 0;
        wrap(g, S, x, y, 14, (px, py) => {
          g.fillStyle = 'rgba(50,44,38,.5)'; g.beginPath(); g.ellipse(px + 2, py + 3, rx, ry, 0, 0, 6.3); g.fill();
          g.fillStyle = `rgba(${v},${v - 6},${v - 14},.85)`; g.beginPath(); g.ellipse(px, py, rx, ry, 0, 0, 6.3); g.fill();
          g.fillStyle = 'rgba(235,228,210,.35)'; g.beginPath(); g.ellipse(px - rx * .3, py - ry * .35, rx * .45, ry * .35, 0, 0, 6.3); g.fill();
        });
      }
    });
    const rock = mk((g, S) => {
      g.fillStyle = '#7c7c7c'; g.fillRect(0, 0, S, S);
      for (let i = 0; i < 160; i++) {  // flat broken faces, each lit a little differently, with a dark seam round it
        const x = R(0, S), y = R(0, S), r = R(14, 46), n = 5 + (Math.random() * 3 | 0), v = R(95, 170) | 0, a0 = R(0, 6.3);
        wrap(g, S, x, y, r, (px, py) => {
          g.beginPath(); for (let k = 0; k < n; k++) { const a = a0 + k / n * 6.283, rr = r * R(.7, 1); k ? g.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr) : g.moveTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); } g.closePath();
          g.fillStyle = `rgba(${v},${v - 4},${v - 10},.6)`; g.fill(); g.strokeStyle = 'rgba(45,40,36,.6)'; g.lineWidth = 2; g.stroke();
        });
      }
      blots(g, S, 30, 20, 60, () => 'rgba(150,140,120,.3)');
    });
    return this.tex = { grass, dirt, rock };
  },
  // the ground material: grass where the map is green, worn earth where it is brown (lanes, trails, bases,
  // the blight's ashen soil), rock wherever the ground is steep; a coarser second sample hides the tiling
  ground(mat) {
    const tx = this.tiles(); if (!tx || mat.userData.look) return mat; mat.userData.look = true;
    mat.onBeforeCompile = sh => {
      sh.uniforms.lkGrass = { value: tx.grass }; sh.uniforms.lkDirt = { value: tx.dirt }; sh.uniforms.lkRock = { value: tx.rock };
      sh.vertexShader = 'varying vec3 vLkW;\nvarying vec3 vLkN;\n' + sh.vertexShader.replace('#include <fog_vertex>', 'vLkW = (modelMatrix * vec4(transformed, 1.)).xyz; vLkN = normalize(mat3(modelMatrix) * objectNormal);\n#include <fog_vertex>');
      sh.fragmentShader = 'uniform sampler2D lkGrass, lkDirt, lkRock;\nvarying vec3 vLkW;\nvarying vec3 vLkN;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        {
          vec3 macro = diffuseColor.rgb;
          float dirtK = smoothstep(-.015, .05, macro.r - macro.g);
          float rockK = 1. - smoothstep(.66, .86, vLkN.y);   // smoothstep needs its edges in order
          vec2 p = vLkW.xz;
          vec3 dg = texture2D(lkGrass, p / 15.).rgb * .62 + texture2D(lkGrass, p / 41. + .37).rgb * .38;
          vec3 dd = texture2D(lkDirt, p / 17.).rgb * .65 + texture2D(lkDirt, p / 44. + .61).rgb * .35;
          vec3 dr = texture2D(lkRock, vec2(p.x + p.y, vLkW.y * 1.8) / 14.).rgb;
          vec3 det = mix(mix(dg, dd, dirtK), dr, rockK);
          vec3 base = mix(macro, vec3(.36, .32, .27) * (.75 + macro.g * .6), rockK * .85);
          diffuseColor.rgb = base * det * 2.;
        }`);
    };
    mat.customProgramCacheKey = () => 'lookground';
    mat.needsUpdate = true;
    return mat;
  },

  // ---- the soft blot under a unit ----
  blobTex: null,
  blob(root, r) {
    if (HEADLESS || !root) return null;
    if (!this.blobTex) {
      const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
      const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.55, 'rgba(0,0,0,.65)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64); this.blobTex = new T.CanvasTexture(c);
    }
    const m = new T.Mesh(GC('blob', () => new T.PlaneGeometry(2, 2)), new T.MeshBasicMaterial({ map: this.blobTex, transparent: true, opacity: this.blobA, depthWrite: false, color: 0x000000 }));
    m.rotation.x = -Math.PI / 2; m.position.y = .05; m.scale.set(r, r, r); m.renderOrder = -1; m.raycast = () => { }; m.userData.blob = true;
    root.add(m); return m;
  },
  // ---- the selection circle's colour: what the unit is to the player ----
  ringCol(u) {
    if (!player || u.team === 2 || u.team == null) return this.ring.neutral;
    if (u === player) return this.ring.self;
    return u.team === player.team ? this.ring.ally : this.ring.enemy;
  },
};
const _lookWarm = new T.Color(0xffe2b8);
