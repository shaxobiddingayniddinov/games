'use strict';
// ===== Fire Ring, rebuilt on the rules of the classic warlock arena maps =====
// The numbers come from the user's reference map (Warlock 1.01b, its script and object data read for rules only):
// one caster for everyone with 100 hit points walking at 210; a fireball flying 1000 a second for one second;
// pushes that lose 4% of their speed every 0.03 s and grow with the damage the target has taken; lava taking 0.9 HP
// every 0.1 s; a platform of 128-unit tiles losing a ring every 15·sqrt(alive) s; a shop between rounds where spells
// are learnt and raised. Warcraft units are scaled by 1/37 here. Names, art and sounds are our own.
const WU = 1 / 37;
const WL = {
  hp: 100, speed: 210 * WU, regen: .5, lava: 9, fric: 1.36, kb: 100 * WU,
  tile: 128 * WU, rings: 8, minRings: 2, shrink: 9,
  goal: 4, gold0: 12, goldRound: 4, goldWin: 3, goldKill: 2, goldBehind: 2,  shopT0: 16, shopT: 14,
  rockHp: 40,
};
// what each spell does at level L (1..5)
const WLS = {
  ball: L => ({ cd: 4.8, spd: 1000 * WU, range: 1000 * WU, w: 25 * WU, dmg: 6 + .5 * L }),
  bolt: L => ({ cd: [16.5, 15.5, 15, 14.5, 14][L - 1], range: 545 * WU, dmg: 6.2 + .8 * L }),
  tele: L => ({ cd: [16, 13.5, 11.5, 10, 9][L - 1], range: 770 * WU }),
  star: L => ({ cd: [20, 19.5, 19, 18.5, 18][L - 1], range: 1000 * WU, area: (210 + 15 * L) * WU, dmg: 8 + L }),
};
const WLSP = { ball: 0, bolt: 1, tele: 2, star: 3 }, WL_SMAX = 5;
const WLI = {
  boots: { ic: 'dash', max: 3, v: [0, 18, 29, 40] },        // + walking speed (Warcraft units)
  helm: { ic: 'shield', max: 3, v: [0, .16, .24, .32] },    // - push taken
  amul: { ic: 'heal', max: 3, v: [0, 10, 20, 30] },         // + hit points
  cape: { ic: 'cloak', max: 3, v: [0, .2, .35, .45] },      // + HP regeneration a second
};
// the five looks the arena takes in turn, one per round, like the reference map's five terrain sets
const WLT = [
  { g: 0x6a625a, g2: 0x57504a, lava: 0xff4a10, hot: 0xffc24a, crust: 0x3a0e04, fog: 0x2a120c, sky: 0x6a3a26, light: 0xffd8b0, shape: 'o' },
  { g: 0x6e5a42, g2: 0x5a4834, lava: 0xff3a0c, hot: 0xff9a30, crust: 0x2c0a02, fog: 0x24100a, sky: 0x5a2c18, light: 0xffcc9a, shape: 's' },
  { g: 0x2f6a6a, g2: 0x285a5c, lava: 0x1fa6c8, hot: 0x9af4ff, crust: 0x06303a, fog: 0x0a1c24, sky: 0x2a5a66, light: 0xd8f4ff, shape: 's' },
  { g: 0x4a7a34, g2: 0x3e6a2c, lava: 0x2a5a18, hot: 0x9aff6a, crust: 0x0c2006, fog: 0x0e1c0a, sky: 0x3a5a26, light: 0xeaffd8, shape: 'o' },
  { g: 0xa89676, g2: 0x8e7e62, lava: 0x7a5aff, hot: 0xf0e8ff, crust: 0x160c30, fog: 0x120e1c, sky: 0x40345a, light: 0xf2ecff, shape: 'o' },
];

Object.assign(STR, {
  md_fire: ["Hamma bir xil olov sehrgari. Sehrlar o'ldirishdan ko'ra itaradi: qancha ko'p zarba yesang, shuncha uzoq uchasan. Maydon katakma-katak lavaga aylanadi. Raundda tirik qolgan jamoa ochko oladi; raundlar orasida do'kondan sehr va buyum olinadi. 4 raund g'alaba, 4 ga 4.",
    'У всех один и тот же огненный маг. Заклинания не столько ранят, сколько отбрасывают: чем больше ударов вы получили, тем дальше летите. Площадка по клеткам превращается в лаву. Выжившая команда берёт раунд; между раундами в лавке покупают заклинания и предметы. 4 победы, 4 на 4.',
    'Everyone plays the same fire mage. Spells push more than they hurt: the more hits you have taken, the further you fly. The platform turns to lava tile by tile. The team left standing takes the round; between rounds the shop sells spells and gear. 4 round wins, 4 vs 4.'],
  wl_ball: ['Olov shari', 'Огненный шар', 'Fireball'],
  wl_ball_d: ['Tekkan raqibni yaralaydi va itaradi. Har darajada zarari oshadi.', 'Ранит и отбрасывает врага. С каждым уровнем урон выше.', 'Hurts and pushes the foe it hits. More damage each level.'],
  wl_bolt: ['Chaqmoq', 'Молния', 'Lightning'],
  wl_bolt_d: ['Bir zumda yo‘nalishdagi birinchi raqibga uradi va itaradi.', 'Мгновенно бьёт первого врага на линии и отбрасывает его.', 'Strikes the first foe on its line at once and pushes him.'],
  wl_tele: ["Ko'chish", 'Перенос', 'Teleport'],
  wl_tele_d: ["Ko'rsatilgan joyga o'tadi. Uchib ketayotganda tezlikning beshdan birini o'chiradi.", 'Переносит в точку и гасит пятую часть отброса.', 'Moves you to the spot and takes a fifth off the push you are flying with.'],
  wl_star: ['Osmon toshi', 'Небесный камень', 'Sky Stone'],
  wl_star_d: ['Bir soniyadan keyin nuqtaga tosh tushadi, atrofdagilarni yaralab har tomonga itaradi.', 'Через секунду в точку падает камень, ранит и разбрасывает всех рядом.', 'A second later a stone lands on the spot, hurting and scattering everyone near.'],
  wl_boots: ['Yengil etik', 'Лёгкие сапоги', 'Light Boots'],
  wl_boots_d: ['Yurish tezroq.', 'Быстрее ходьба.', 'Faster walking.'],
  wl_helm: ["Temir dubulg'a", 'Железный шлем', 'Iron Helm'],
  wl_helm_d: ['Seni kamroq itarishadi.', 'Вас отбрасывает слабее.', 'You are pushed less far.'],
  wl_amul: ['Hayot tumori', 'Амулет жизни', 'Life Charm'],
  wl_amul_d: ["Ko'proq jon.", 'Больше здоровья.', 'More hit points.'],
  wl_cape: ['Shifo yopinchig‘i', 'Плащ исцеления', 'Healing Cape'],
  wl_cape_d: ['Toshda turganda jon tezroq tiklanadi.', 'Быстрее восстанавливает здоровье на камне.', 'Hit points come back faster on solid ground.'],
  wl_shop: ["Sehrgar do'koni", 'Лавка мага', "Mage's Shop"],
  wl_spells: ['Sehrlar', 'Заклинания', 'Spells'],
  wl_items: ['Buyumlar', 'Предметы', 'Gear'],
  wl_go: ['Jangga!', 'В бой!', 'Fight!'],
  wl_learn: ["O'rganish", 'Изучить', 'Learn'],
  wl_hint: ["Raundlar orasida ochiladi. Kartani bosing: sehrni o'rganing yoki kuchaytiring, buyum oling. Oltin raund va o'ldirish uchun beriladi.",
    'Открыта между раундами. Нажмите на карточку: изучите или усильте заклинание, купите предмет. Золото дают за раунды и убийства.',
    'Open between rounds. Tap a card to learn or raise a spell or buy gear. Gold comes from rounds and kills.'],
  wl_closed: ["Do'kon raundlar orasida ochiladi", 'Лавка открывается между раундами', 'The shop opens between rounds'],
  wl_info: ['Raund {r} · {a} : {b} · Oltin {g}', 'Раунд {r} · {a} : {b} · Золото {g}', 'Round {r} · {a} : {b} · Gold {g}'],
  wl_info_shop: ["Do'kon · {s} s · {a} : {b} · Oltin {g}", 'Лавка · {s} с · {a} : {b} · Золото {g}', 'Shop · {s} s · {a} : {b} · Gold {g}'],
  wl_shrink: ['Maydon kichraymoqda!', 'Площадка сжимается!', 'The platform is shrinking!'],
});

// ---------- the platform: a grid of tiles; the ones outside the current ring are lava ----------
const WLA = { n: WL.rings, R: WL.rings, shape: 'o', th: WLT[0], mesh: null, sink: null, warn: false, lava: null, embers: [], rocks: [], tex: null };
const wlIn = (i, j, R, sh) => sh === 's' ? Math.max(Math.abs(i), Math.abs(j)) <= R : Math.hypot(i, j) <= R + .35;
const wlIJ = v => Math.round(v / WL.tile);
const wlLava = (x, z) => !wlIn(wlIJ(x), wlIJ(z), WLA.R, WLA.shape);
// how far a point is from the platform's edge, in metres (negative: already on the lava)
const wlEdge = (x, z) => (WLA.R + .45) * WL.tile - (WLA.shape === 's' ? Math.max(Math.abs(x), Math.abs(z)) : Math.hypot(x, z));
const wlK = (i, j) => (i + WLA.n) * (2 * WLA.n + 1) + (j + WLA.n);

function wlTileTex() {
  if (WLA.tex || HEADLESS) return WLA.tex;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const im = g.createImageData(128, 128);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    const n = 200 + 40 * Math.sin(x * .31 + Math.sin(y * .17) * 2) * Math.cos(y * .23 + x * .05) + rand(-22, 22);
    const e = Math.min(x, y, 127 - x, 127 - y), edge = e < 3 ? .62 : e < 6 ? .85 : 1;   // a dark seam round each tile
    const k = (y * 128 + x) * 4, v = clamp(n * edge, 0, 255); im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  g.strokeStyle = 'rgba(40,34,30,.55)'; g.lineWidth = 1.4;
  for (let i = 0; i < 5; i++) { g.beginPath(); let x = rand(10, 118), y = rand(10, 118); g.moveTo(x, y); for (let s = 0; s < 4; s++) { x += rand(-18, 18); y += rand(-18, 18); g.lineTo(x, y); } g.stroke(); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; WLA.tex = t; return t;
}
function wlLavaMat() {
  return new T.ShaderMaterial({
    fog: true,
    uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, { uT: { value: 0 }, uLava: { value: new T.Color() }, uHot: { value: new T.Color() }, uCrust: { value: new T.Color() } }]),
    vertexShader: `varying vec3 vW;
      #include <fog_pars_vertex>
      void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `uniform float uT; uniform vec3 uLava, uHot, uCrust; varying vec3 vW;
      #include <fog_pars_fragment>
      vec2 h2(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
      float cells(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 8., b = 8.;
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), o = h2(i + g); o = .5 + .4 * sin(uT * .5 + 6.283 * o);
          float d = length(g + o - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
        return b - a; }
      void main(){
        vec2 p = vW.xz * .3;
        float e = cells(p), e2 = cells(p * 2.7 + 9.);
        // dark cooled crust broken by thin glowing seams; the seams breathe slowly
        float crack = clamp(smoothstep(.07, .0, e) + smoothstep(.05, .0, e2) * .45, 0., 1.);
        float pulse = .5 + .5 * sin(uT * 1.1 + vW.x * .15 + vW.z * .11);
        float body = smoothstep(.55, .0, e) * (.55 + .45 * pulse);
        vec3 col = mix(uCrust, uLava, .18 + .5 * body);
        col = mix(col, mix(uLava, uHot, .55), crack * (.75 + .25 * pulse));
        gl_FragColor = vec4(col, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
}
function wlBuild(root) {
  if (HEADLESS) return;
  const n = WLA.n, N = (2 * n + 1) ** 2, T0 = WL.tile;
  const geo = new T.BoxGeometry(T0 * .985, 1.6, T0 * .985); geo.translate(0, -.8, 0);
  const m = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ map: wlTileTex(), roughness: .92, metalness: 0 }), N);
  m.receiveShadow = true; m.castShadow = false; root.add(m); WLA.mesh = m; WLA.sink = new Float32Array(N);
  for (let k = 0; k < N; k++) m.setColorAt(k, _wc.setHex(0xffffff));
  const lava = new T.Mesh(new T.PlaneGeometry(220, 220), wlLavaMat()); lava.rotation.x = -Math.PI / 2; lava.position.y = -.55; root.add(lava); WLA.lava = lava;
  // broken columns and boulders stand in the lava round the platform
  const far = (n + 2.6) * T0;
  for (let i = 0; i < 22; i++) {
    const a = i / 22 * 6.283 + rand(-.08, .08), r = far + rand(0, 9), x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (i % 3) mRock(root, x, z, rand(1.6, 3.4), 0x3a302a);
    else { const h = rand(3, 7), c = mesh(GC('wlcol', () => G.cyl(.9, 1.1, 1, 8)), M(0x6a625c), x, h / 2 - .5, z); c.scale.set(1, h, 1); c.rotation.z = rand(-.15, .15); root.add(c); }
  }
  for (let i = 0; i < 46; i++) { const s = glow(0xffb060, rand(.5, 1.2), .8); s.userData.v = rand(1.2, 3); s.position.set(rand(-60, 60), rand(0, 9), rand(-60, 60)); root.add(s); WLA.embers.push(s); }
  wlTheme(0);
}
// paint the tiles for the current ring and look
const _wc = new T.Color(), _wc2 = new T.Color(), _wm = new T.Matrix4();
function wlPaint(dt) {
  const m = WLA.mesh; if (!m) return; const n = WLA.n, th = WLA.th, warnK = WLA.warn ? .5 + .5 * Math.sin(performance.now() / 120) : 0;
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    const k = wlK(i, j), on = wlIn(i, j, WLA.R, WLA.shape);
    WLA.sink[k] = on ? 0 : Math.min(1, WLA.sink[k] + dt * 1.3);
    const s = WLA.sink[k];
    _wm.makeTranslation(i * WL.tile, -s * 2.4 - (s >= 1 ? 50 : 0), j * WL.tile); m.setMatrixAt(k, _wm);
    const hsh = Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453) % 1;
    _wc.setHex(th.g).lerp(_wc2.setHex(th.g2), hsh).multiplyScalar(1.9);   // the stone reads light against the lava
    const dying = on && !wlIn(i, j, WLA.R - 1, WLA.shape);
    if (dying && warnK) _wc.lerp(_wc2.setHex(th.hot), warnK * .55);
    else if (dying) _wc.lerp(_wc2.setHex(th.lava), .14);                 // the outer ring is warmed by the lava beside it
    if (s > 0) _wc.lerp(_wc2.setHex(th.hot), Math.min(1, s * 1.5));
    m.setColorAt(k, _wc);
  }
  m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true;
}
function wlTheme(i) {
  const th = WLA.th = WLT[i % WLT.length]; WLA.shape = th.shape; WLA.R = WL.rings;
  if (HEADLESS) return;
  const u = WLA.lava && WLA.lava.material.uniforms;
  if (u) { u.uLava.value.setHex(th.lava); u.uHot.value.setHex(th.hot); u.uCrust.value.setHex(th.crust); }
  for (const e of WLA.embers) e.material.color.setHex(th.hot);
  MOOD.sun = MOOD.moon = { fog: th.fog, sky: th.sky, ground: th.lava, light: th.light };
  sun.intensity = 1.45; hemi.intensity = .75; renderer.toneMappingExposure = 1.02; if (LOOK.key) LOOK.key.intensity = .9;
  scene.fog.near = 70; scene.fog.far = 170;
  if (motes) motes.visible = false;
  if (WLA.sink) { WLA.sink.fill(1); wlPaint(0); }
}

// ---------- rocks: they block fireballs and walkers, and crumble after 40 damage ----------
function wlRocks() {
  for (const r of WLA.rocks) if (r.mesh) Modes.root.remove(r.mesh);
  WLA.rocks = [];
  const n = 2 + Math.floor(Math.random() * 3);
  for (let tries = 0; WLA.rocks.length < n && tries < 60; tries++) {
    const a = rand(0, 6.283), d = rand(.15, .62) * WL.rings * WL.tile, x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (Math.abs(x) > WL.rings * WL.tile * .45 && Math.abs(z) < 8) continue;                // keep the starting spots clear
    if (WLA.rocks.some(r => Math.hypot(r.x - x, r.z - z) < 7)) continue;
    const r = { x, z, r: 1.15, hp: WL.rockHp, mesh: null };
    if (!HEADLESS) {
      const g = new T.Group(), mt = M(0x7a5236);
      for (let k = 0; k < 2; k++) { const b = mesh(GC('wlrock', () => new T.DodecahedronGeometry(1, 0)), mt, k * .5 - .25, .7 + k * .55, k * .3); b.scale.set(1.15 - k * .3, .9, 1 - k * .25); b.rotation.set(rand(0, 3), rand(0, 3), rand(0, 3)); b.castShadow = true; g.add(b); }
      g.position.set(x, 0, z); Modes.root.add(g); r.mesh = g;
    }
    WLA.rocks.push(r);
  }
}
function wlRockHit(r, dmg, by) {
  r.hp -= dmg; sparks(r.x, 1.2, r.z, 0xd8a070, 10);
  if ((by && by.isPlayer) || r.hp <= 0) floatText(r.x, r.z, Math.max(0, Math.ceil(r.hp)) + '/' + WL.rockHp, '#ffb070', .8);
  if (r.hp <= 0) { burst(r.x, 1, r.z, 0x8a6040, 26, 7, .7); if (r.mesh) Modes.root.remove(r.mesh); WLA.rocks.splice(WLA.rocks.indexOf(r), 1); Snd.play('boom'); }
}

// ---------- the push ----------
function wlHit(src, u, dmg, dx, dz) {
  if (!u.alive || u.kind !== 'hero') return;
  dealDamage(src, u, dmg, 'pure');
  const helm = WLI.helm.v[u.wl ? u.wl.it.helm : 0], v = dmg * WL.kb * (1 + (u.heat || 0) / 100) * (1 - helm), l = Math.hypot(dx, dz) || 1;
  u.kb = u.kb || { vx: 0, vz: 0 }; u.kb.vx += dx / l * v; u.kb.vz += dz / l * v; u.kbF = WL.fric; u.kbWalk = true;
  u.heat = Math.min(250, (u.heat || 0) + dmg); u.lastPush = { h: src, t: gameT };
}

// ---------- the four spells ----------
KIT_FIRE.lvl = (h, i) => h.wl ? h.wl.lv[i] : 1;
KIT_FIRE.fn = [
  (h, L, dx, dz) => {
    const s = WLS.ball(L);
    const p = linear(h, dx, dz, {
      speed: s.spd, max: s.range, w: s.w, col: 0xff7a2a, size: .42, stretch: 1.6,
      onHit: (u, q) => { if (u.kind !== 'hero') return; wlHit(h, u, s.dmg, q.dx, q.dz); burst(u.x, 1.4, u.z, 0xff8a3a, 22, 8, .55); Snd.play('boom', u); },
      onEnd: q => { if (!q.hit.size) burst(q.x, 1.2, q.z, 0xff7a2a, 8, 3, .4); },
    });
    p.wl = s.dmg; p.y = 1.4; Snd.play('shoot', h);
  },
  (h, L, dx, dz) => {
    const s = WLS.bolt(L); let best = null, bt = s.range;
    for (const u of mFoes(h)) {
      const rx = u.x - h.x, rz = u.z - h.z, along = rx * dx + rz * dz;
      if (along < 0 || along > bt) continue;
      if (Math.abs(rx * dz - rz * dx) < u.r + .35) { best = u; bt = along; }
    }
    for (const r of WLA.rocks) { const rx = r.x - h.x, rz = r.z - h.z, along = rx * dx + rz * dz; if (along > 0 && along < bt && Math.abs(rx * dz - rz * dx) < r.r) { best = r; bt = along; } }
    const end = { x: h.x + dx * bt, z: h.z + dz * bt };
    beamFx(h, end, 0xbfe6ff, .22); beamFx(h, end, 0x6ab8ff, .32); sparks(end.x, 2, end.z, 0xcfeaff, 14);
    if (best && best.kind === 'hero') wlHit(h, best, s.dmg, dx, dz); else if (best) wlRockHit(best, s.dmg, h);
    Snd.play('magic', h);
  },
  (h, L, dx, dz, dd) => {
    const s = WLS.tele(L), len = Math.min(s.range, Math.max(1, dd));
    burst(h.x, 1.5, h.z, 0xffb15a, 16, 6, .45); ringFx(h.x, h.z, 2, 0xffd08a, .35);
    h.x += dx * len; h.z += dz * len; h.path = null; h.goal = null;
    if (h.kb) { h.kb.vx *= .8; h.kb.vz *= .8; }
    burst(h.x, 1.5, h.z, 0xffffff, 16, 6, .45); ringFx(h.x, h.z, 2.5, 0xffd08a, .4); Snd.play('whoosh', h);
  },
  (h, L, dx, dz, dd, tx, tz) => {
    const s = WLS.star(L);
    ringFx(tx, tz, s.area, 0xff5a2a, 1.05); discFx(tx, tz, s.area, 0xff5a2a, 1, .22);
    const m = projMesh(0xffa050, .9, 1.4); if (m) addFx(m, 1, (o, k) => o.position.set(tx + (1 - k) * 7, .8 + 28 * (1 - k), tz - (1 - k) * 7));
    after(1, () => {
      for (const u of units) if (u.kind === 'hero' && u.alive && u.team !== h.team) { const ux = u.x - tx, uz = u.z - tz, d = Math.hypot(ux, uz); if (d < s.area + u.r) wlHit(h, u, s.dmg, d < .1 ? rand(-1, 1) : ux, d < .1 ? rand(-1, 1) : uz); }
      for (const r of [...WLA.rocks]) if (Math.hypot(r.x - tx, r.z - tz) < s.area + r.r) wlRockHit(r, s.dmg, h);
      burst(tx, 2, tz, 0xff8a3c, 46, 13, .9); ringFx(tx, tz, s.area + 1, 0xffe08a, .5); shake = Math.max(shake, .35); Snd.play('boom');
    });
  },
];
const _wlBuildKits = buildKits;
buildKits = function () {
  _wlBuildKits();
  KIT_FIRE.ab = kitAb([['Q', 'wl_ball', t('wl_ball_d'), 'fire', 'dir', WLS.ball(1).range, 4.8, 0, 'dmg'], ['W', 'wl_bolt', t('wl_bolt_d'), 'bolt', 'dir', WLS.bolt(1).range, 16.5, 0, 'dmg'],
    ['E', 'wl_tele', t('wl_tele_d'), 'blink', 'blink', WLS.tele(1).range, 16, 0, 'escape'], ['R', 'wl_star', t('wl_star_d'), 'meteor', 'point', WLS.star(1).range, 20, 0, 'ult']]);
  ['assets/skills/alanga_0.webp', 'assets/skills/spell_chaqmoq.webp', 'assets/skills/alanga_2.webp', 'assets/skills/alanga_3.webp'].forEach((s, i) => KIT_FIRE.ab[i].img = s);
};
// the cooldown and reach each hero's own spell buttons show follow its spell levels
function wlSync(h) {
  if (!h.kit || !h.kit.ab) return;
  ['ball', 'bolt', 'tele', 'star'].forEach((k, i) => { const s = WLS[k](Math.max(1, h.wl.lv[i])), a = h.kit.ab[i]; a.cd = s.cd; a.range = s.range; });
}
function wlStats(h) {
  const it = h.wl.it;
  h.maxHp = WL.hp + WLI.amul.v[it.amul]; h.regen = WL.regen + WLI.cape.v[it.cape]; h.speed = (210 + WLI.boots.v[it.boots]) * WU;
  h.maxMana = 100; h.mregen = 0; h.dmg = 2; h.armor = 0;
}

// ---------- the shop ----------
const WL_BUILDS = [
  ['bolt', 'ball', 'star', 'boots', 'ball', 'helm', 'tele', 'bolt', 'ball', 'star', 'amul', 'boots', 'ball', 'bolt', 'helm', 'cape', 'tele', 'star'],
  ['star', 'ball', 'helm', 'bolt', 'ball', 'boots', 'star', 'tele', 'ball', 'helm', 'bolt', 'amul', 'ball', 'star', 'cape', 'boots', 'tele', 'bolt'],
  ['ball', 'bolt', 'boots', 'ball', 'tele', 'star', 'ball', 'boots', 'bolt', 'helm', 'ball', 'tele', 'star', 'cape', 'amul', 'bolt', 'helm', 'star'],
];
const WLSHOP = {
  open: false, sel: null,
  lvl(h, k) { return k in WLSP ? h.wl.lv[WLSP[k]] : h.wl.it[k]; },
  max(k) { return k in WLSP ? WL_SMAX : WLI[k].max; },
  cost(h, k) { const L = this.lvl(h, k); return k in WLSP ? (L ? 3 + L : 6) : 4 + 2 * L; },
  why(h, k) { if (RULES.fire.phase !== 'shop') return 'closed'; if (this.lvl(h, k) >= this.max(k)) return 'max'; if (h.gold < this.cost(h, k)) return 'gold'; return ''; },
  buy(h, k) {
    const w = this.why(h, k);
    if (w) { if (h.isPlayer) { Snd.play('click'); if (w === 'closed') announce(t('wl_closed'), '#ffb08a'); } return false; }
    h.gold -= this.cost(h, k);
    if (k in WLSP) h.wl.lv[WLSP[k]]++; else { h.wl.it[k]++; heroStats(h); h.hp = h.maxHp; }
    wlSync(h);
    if (h.isPlayer) { Snd.play('buy'); ringFx(h.x, h.z, 2.4, 0xffd36a, .5); this.refresh(); }
    return true;
  },
  // a bot follows one of the builds in order; it buys what the build has reached so far
  bot(h) {
    const b = h._wlb || (h._wlb = WL_BUILDS[Math.floor(Math.random() * WL_BUILDS.length)]);
    const want = {};
    for (const k of b) {
      want[k] = (want[k] || 0) + 1;
      const need = want[k] + (k === 'ball' || k === 'tele' ? 1 : 0);
      if (this.lvl(h, k) >= Math.min(need, this.max(k))) continue;
      if (!this.buy(h, k)) break;
    }
  },
  build() {
    for (const id of ['hkup', 'hkshop']) { const o = $(id); if (o) o.remove(); }
    const s = document.createElement('div'); s.id = 'hkshop'; s.hidden = true;
    const card = (k, ty) => `<button class="hsc" data-k="${k}" data-t="${ty}"><span class="ic">${ty === 'sp' ? `<img alt="" src="${KIT_FIRE.ab[WLSP[k]].img}" style="width:30px;height:30px;border-radius:6px">` : svgI(WLI[k].ic, 22)}</span><span class="hn">${t('wl_' + k)}</span><span class="hl"></span><em></em></button>`;
    s.innerHTML = `<div class="hsh"><b>${t('wl_shop')}</b><span class="hsm">${svgI('coin', 15)}<b id="hsgold"></b></span><span id="wlst" style="font:800 13px Nunito,sans-serif;color:#9fe8ff;margin-left:6px"></span>`
      + `<button id="wlgo" class="hsc" style="margin-left:auto;padding:4px 12px;min-height:0;flex:none">${t('wl_go')}</button><button class="hsx" aria-label="${t('cancel')}">${svgI('x', 18)}</button></div>`
      + `<div class="hss">${t('wl_spells')}</div><div class="hsg">${Object.keys(WLSP).map(k => card(k, 'sp')).join('')}</div>`
      + `<div class="hss">${t('wl_items')}</div><div class="hsg">${Object.keys(WLI).map(k => card(k, 'it')).join('')}</div>`
      + `<div class="hsd" id="hsdesc">${t('wl_hint')}</div>`;
    $('hud').appendChild(s);
    s.onpointerdown = e => {
      e.stopPropagation();
      if (e.target.closest('.hsx')) { e.preventDefault(); this.toggle(false); return; }
      if (e.target.closest('#wlgo')) { e.preventDefault(); Snd.init(); RULES.fire.ready(); this.toggle(false); return; }
      const b = e.target.closest('.hsc'); if (!b) return; e.preventDefault(); Snd.init();
      this.sel = b.dataset.k; this.buy(player, b.dataset.k); this.desc(b.dataset.k);
    };
    s.onpointerover = e => { const b = e.target.closest('.hsc[data-k]'); if (b) this.desc(b.dataset.k); };
    s.onwheel = e => e.stopPropagation();
  },
  toggle(v) {
    const s = $('hkshop'); if (!s) return;
    this.open = v === undefined ? !this.open : !!v;
    if (this.open && RULES.fire.phase !== 'shop') { this.open = false; announce(t('wl_closed'), '#ffb08a'); }
    s.hidden = !this.open; if (!this.open) hideTip(); this.refresh();
  },
  desc(k) {
    const el = $('hsdesc'); if (!el || !player || !player.wl) return; const h = player, L = this.lvl(h, k), mx = this.max(k), a = Math.max(1, L), b = Math.min(mx, L + 1);
    let v = '';
    if (k === 'ball') v = WLS.ball(a).dmg.toFixed(1) + (L < mx ? ' → ' + WLS.ball(b).dmg.toFixed(1) : '');
    else if (k === 'bolt') v = WLS.bolt(a).dmg.toFixed(1) + ' · ' + WLS.bolt(a).cd + 's' + (L < mx ? ' → ' + WLS.bolt(b).dmg.toFixed(1) + ' · ' + WLS.bolt(b).cd + 's' : '');
    else if (k === 'tele') v = WLS.tele(a).cd + 's' + (L < mx ? ' → ' + WLS.tele(b).cd + 's' : '');
    else if (k === 'star') v = WLS.star(a).dmg + ' · ' + WLS.star(a).cd + 's' + (L < mx ? ' → ' + WLS.star(b).dmg + ' · ' + WLS.star(b).cd + 's' : '');
    else { const I = WLI[k]; v = (k === 'helm' ? '-' + Math.round(I.v[L] * 100) + '%' : '+' + I.v[L]) + (L < mx ? ' → ' + (k === 'helm' ? '-' + Math.round(I.v[L + 1] * 100) + '%' : '+' + I.v[L + 1]) : ''); }
    el.innerHTML = `<b>${t('wl_' + k)}</b> ${L}/${mx} · ${v} · ${t('wl_' + k + '_d')}`;
  },
  refresh() {
    const s = $('hkshop'); if (!s || !player || !player.wl) return; const h = player, R = RULES.fire;
    $('hsgold').textContent = Math.floor(h.gold);
    $('wlst').textContent = R.phase === 'shop' ? Math.max(0, Math.ceil(R.until - gameT)) + ' s' : '';
    if (s.hidden) return;
    s.querySelectorAll('.hsc[data-k]').forEach(b => {
      const k = b.dataset.k, L = this.lvl(h, k), mx = this.max(k), w = this.why(h, k);
      b.querySelector('.hl').textContent = '●'.repeat(L) + '○'.repeat(mx - L);
      b.querySelector('em').textContent = w === 'max' ? t('td_max') : (k in WLSP && !L ? t('wl_learn') + ' · ' : '') + this.cost(h, k);
      b.classList.toggle('poor', w === 'gold'); b.classList.toggle('max', w === 'max'); b.classList.toggle('own', L > 0);
    });
    if (this.sel) this.desc(this.sel);
  },
};

// ---------- the arena and its rules ----------
ARENA.fire = root => wlBuild(root);
MODE_DEF.fire = { hero: true, n: 4, lvl: 1, only: 'alanga', phys: { dayNight: false } };
RULES.fire = {
  phase: 'shop', round: 0, score: [0, 0], until: 0, shrinkAt: 0, inited: false, warned: false,
  spawn(h, k) { const n = Modes.def.n, a = (h.team ? 0 : Math.PI) + (k - (n - 1) / 2) * .45, r = WL.rings * WL.tile * .55; return { x: Math.cos(a) * r, z: Math.sin(a) * r }; },
  died(u) { if (u.kind === 'hero') { u.deadUntil = 1e9; burst(u.x, 1, u.z, WLA.th.hot, 30, 6, .8); } },
  bounty() { return WL.goldKill; },
  shutdown: s => Math.min(3, s - 2),
  bound(u) {
    const d = Math.hypot(u.x, u.z); if (d > 60) { u.x *= 60 / d; u.z *= 60 / d; }
    for (const r of WLA.rocks) {
      const dx = u.x - r.x, dz = u.z - r.z, dd = Math.hypot(dx, dz), min = r.r + u.r * .8;
      if (dd < min && dd > .001) { u.x = r.x + dx / dd * min; u.z = r.z + dz / dd * min; if (u.kb) { const vn = (u.kb.vx * dx + u.kb.vz * dz) / dd; if (vn < 0) { u.kb.vx -= 1.6 * vn * dx / dd; u.kb.vz -= 1.6 * vn * dz / dd; } } }
    }
  },
  floor(x, z) { return wlLava(x, z) ? -.45 : 0; },
  // called once when the match begins: every hero gets the spell book, the first shop opens
  start() {
    this.inited = true; this.round = 0; this.score = [0, 0];
    for (const h of mHeroes()) {
      h.wl = { lv: [1, 0, 1, 0], it: { boots: 0, helm: 0, amul: 0, cape: 0 } }; h.gold = WL.gold0; h.heat = 0;
      h.onStats = wlStats; heroStats(h); h.hp = h.maxHp; wlSync(h);
    }
    WLSHOP.build();
    this.shop(WL.shopT0);
  },
  shop(dur) {
    this.phase = 'shop'; this.until = gameT + dur; WLA.warn = false;
    wlTheme(this.round); wlRocks();
    for (const p of projs) if (p.mesh) scene.remove(p.mesh); projs.length = 0;
    for (const tm of [0, 1]) mHeroes(tm).forEach((h, k) => { Modes.revive(h, k); h.heat = 0; h.kb = null; h.hp = h.maxHp; h.cds = h.cds.map(() => 0); h.lastPush = null; });
    for (const h of mHeroes()) if (!h.isPlayer) WLSHOP.bot(h);
    if (player) { camTarget.x = player.x; camTarget.z = player.z; WLSHOP.toggle(true); }
    announce(t('wl_shop') + ' · ' + t('mi_round', { r: this.round + 1 }), '#ffd36a');
  },
  ready() { if (this.phase === 'shop') this.until = Math.min(this.until, gameT + .5); },
  fight() {
    this.phase = 'fight'; this.round++; this.until = 0; WLSHOP.toggle(false);
    this.shrinkAt = gameT + this.interval();
    announce(t('mi_round', { r: this.round }) + ' · ' + t('mi_fight'), '#ffd08a'); Snd.play('horn');
  },
  interval() { return WL.shrink * Math.sqrt(Math.max(1, mHeroes().filter(h => h.alive).length)); },
  tick(dt) {
    for (const h of mHeroes()) { h.mana = Math.min(100, h.heat || 0); if (h.wl) h.speed = (210 + WLI.boots.v[h.wl.it.boots]) * WU; }
    WLSHOP.refresh();
    if (this.phase === 'shop') {
      for (const h of mHeroes()) for (let i = 0; i < h.cds.length; i++) h.cds[i] = Math.max(h.cds[i], .25);
      if (gameT >= this.until) this.fight();
      return;
    }
    if (this.phase === 'end') {
      if (gameT < this.until) return;
      if (this.score[0] >= WL.goal || this.score[1] >= WL.goal) { this.phase = 'over'; Modes.finish(this.score[0] >= WL.goal ? 0 : 1); }
      else this.shop(WL.shopT);
      return;
    }
    if (this.phase !== 'fight') return;
    // the ring of tiles at the edge turns to lava; three seconds of warning first
    if (WLA.R > WL.minRings) {
      WLA.warn = gameT > this.shrinkAt - 3;
      if (gameT >= this.shrinkAt) { WLA.R--; WLA.warn = false; this.shrinkAt = gameT + this.interval(); if (player && player.alive) announce(t('wl_shrink'), '#ffb08a'); Snd.play('boom'); shake = Math.max(shake, .15); }
    } else WLA.warn = false;
    // lava burns, and its burn is the last pusher's kill
    for (const u of mHeroes()) {
      if (!u.alive || !wlLava(u.x, u.z)) continue;
      const src = u.lastPush && gameT - u.lastPush.t < 8 && u.lastPush.h.alive ? u.lastPush.h : null;
      // the burn is dealt in whole points (damage under 1 would be rounded up every frame)
      u._lava = (u._lava || 0) + WL.lava * dt; if (u._lava >= 1) { const n = Math.floor(u._lava); u._lava -= n; dealDamage(src, u, n, 'pure', true); }
      u.heat = Math.min(250, (u.heat || 0) + WL.lava * dt / 2);
      if (Math.random() < dt * 12) burst(u.x, .4, u.z, WLA.th.hot, 3, 3, .5);
      if (u.isPlayer && !this.warned) { this.warned = true; announce(t('mi_lava'), '#ff8a5a'); setTimeout(() => this.warned = false, 3000); }
    }
    // fireballs of the two sides that meet burn each other out; a rock stops a fireball
    const fb = projs.filter(p => p.wl);
    for (let i = 0; i < fb.length; i++) {
      const p = fb[i]; if (p.travel >= p.max) continue;
      for (const r of WLA.rocks) if ((p.x - r.x) ** 2 + (p.z - r.z) ** 2 < (r.r + p.w) ** 2) { wlRockHit(r, p.wl, p.src); p.travel = p.max; break; }
      for (let j = i + 1; j < fb.length; j++) {
        const q = fb[j]; if (q.src.team === p.src.team || q.travel >= q.max) continue;
        if ((p.x - q.x) ** 2 + (p.z - q.z) ** 2 < (p.w + q.w + .3) ** 2) { p.travel = p.max; q.travel = q.max; burst((p.x + q.x) / 2, 1.4, (p.z + q.z) / 2, 0xffd08a, 20, 6, .5); Snd.play('hit'); }
      }
    }
    const a0 = mHeroes(0).some(h => h.alive), a1 = mHeroes(1).some(h => h.alive);
    if (a0 && a1) return;
    for (const h of mHeroes()) h.gold += WL.goldRound;
    if (a0 || a1) { const w = a0 ? 0 : 1; this.score[w]++; for (const h of mHeroes(w)) h.gold += WL.goldWin; announce(t('mi_round_win', { team: TEAM_NAME[w] }), TEAM_CSS[w]); }
    else announce(t('mi_draw'), '#ddd');
    // the side that is behind gets a little more for each round it is short of, so one lost round does not decide the match
    const back = this.score[0] < this.score[1] ? 0 : 1, short = Math.abs(this.score[0] - this.score[1]); if (short) for (const h of mHeroes(back)) h.gold += WL.goldBehind * short;
    this.phase = 'end'; this.until = gameT + 3; WLA.warn = false;
  },
  frame(dt) {
    if (WLA.lava) WLA.lava.material.uniforms.uT.value += dt;
    wlPaint(dt);
    for (const e of WLA.embers) { e.position.y += e.userData.v * dt; if (e.position.y > 10) { e.position.y = 0; e.position.x = rand(-60, 60); e.position.z = rand(-60, 60); } e.material.opacity = .8 * (1 - e.position.y / 10); }
  },
  info() {
    const g = player ? Math.floor(player.gold) : 0, a = this.score[0], b = this.score[1];
    return this.phase === 'shop' ? t('wl_info_shop', { s: Math.max(0, Math.ceil(this.until - gameT)), a, b, g }) : t('wl_info', { r: this.round, a, b, g });
  },
  bot(h) {
    if (!h.wl) return;
    if (this.phase !== 'fight') { if (Math.random() < .3) { const p = this.spawn(h, mHeroes(h.team).indexOf(h)); setGoal(h, p.x + rand(-2, 2), p.z + rand(-2, 2), true); } return; }
    const acc = h.team ? diff.cast : .7, ok = i => h.cds[i] <= 0 && abLevel(h, i) > 0 && Math.random() < acc + .2;
    const edge = wlEdge(h.x, h.z), onLava = wlLava(h.x, h.z);
    // get back on the stone first: teleport out of the lava, walk in from the edge
    if (onLava || edge < WL.tile * .8) {
      if (onLava && ok(2)) { const l = Math.hypot(h.x, h.z) || 1, d = Math.min(WLS.tele(h.wl.lv[2]).range, l * .7); castAbility(h, 2, h.x - h.x / l * d, h.z - h.z / l * d); return; }
      setGoal(h, h.x * .35, h.z * .35, true); h.target = null; h.think = .15; return;
    }
    // sidestep a fireball that is coming straight at us
    for (const p of projs) {
      if (!p.wl || p.src.team === h.team) continue;
      const rx = h.x - p.x, rz = h.z - p.z, along = rx * p.dx + rz * p.dz, side = rx * p.dz - rz * p.dx;
      if (along > 0 && along < 11 && Math.abs(side) < h.r + p.w + .5 && Math.random() < acc) {
        let sx = p.dz * (side >= 0 ? 1 : -1), sz = -p.dx * (side >= 0 ? 1 : -1);
        if (wlEdge(h.x + sx * 3, h.z + sz * 3) < WL.tile) { sx = -sx; sz = -sz; }
        setGoal(h, h.x + sx * 3, h.z + sz * 3, true); h.think = .2; return;
      }
    }
    const foes = mFoes(h); if (!foes.length) return;
    // the best target is near, and near its own edge, and already hot
    const f = foes.map(u => ({ u, s: mDist(u, h) + wlEdge(u.x, u.z) * 1.2 - (u.heat || 0) * .05 })).sort((a, b) => a.s - b.s)[0].u, d = mDist(f, h);
    const B = WLS.ball(Math.max(1, h.wl.lv[0]));
    if (d < B.range && ok(0)) { const p = mLead(h, f, B.spd); castAbility(h, 0, p.x, p.z); return; }
    if (h.wl.lv[1] && d < WLS.bolt(h.wl.lv[1]).range - .5 && ok(1)) { castAbility(h, 1, f.x, f.z); return; }
    if (h.wl.lv[3] && d < WLS.star(h.wl.lv[3]).range && wlEdge(f.x, f.z) < 7 && ok(3)) { castAbility(h, 3, f.x + (f.vx || 0) * .8, f.z + (f.vz || 0) * .8); return; }
    // keep a fighting distance, and keep the foe between us and the lava where we can
    const want = 12 + rand(-3, 3), ux = (h.x - f.x) / (d || 1), uz = (h.z - f.z) / (d || 1);
    let px = f.x + ux * want - f.x * .25 + rand(-2, 2), pz = f.z + uz * want - f.z * .25 + rand(-2, 2);
    const lim = WLA.R * WL.tile * .6, pd = Math.hypot(px, pz); if (pd > lim) { px *= lim / pd; pz *= lim / pd; }
    setGoal(h, px, pz, true); h.target = null;
  },
};
