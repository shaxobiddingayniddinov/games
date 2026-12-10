/* Impact kit: the 8-step "juicy attack" recipe for three.js games (r158 global build).
 * Steps: 1 charge, 2 core, 3 trail, 4 burst, 5 reaction, 6 sound, 7 aftermath, 8 damage numbers, + death to ashes.
 * Copy into a game's <script>. Tested in Chromium (see demo.html next to this file).
 *
 *   const K = createImpactKit(scene, camera, { canvas: hudCanvas2d });   // hud canvas is optional
 *   K.charge(caster.position, 0xff8a2a, k)            // every frame while charging, k = 0..1
 *   K.fire(from, to, { color, speed, size, onHit })   // spawns the projectile (core + trail + whoosh)
 *   K.react(targetMesh, dirX, dirZ)                   // white flash + flinch (call in onHit)
 *   K.number(x, y, z, 27, crit)                        // damage number
 *   K.burn(targetMesh, seconds)                       // aftermath: embers while it burns
 *   K.ashes(targetMesh, onDone)                        // death: flash, squash, sink, embers, scorch
 *   K.update(dt)  K.drawNumbers(ctx, w, h)            // per frame
 * Gun recipe (7 steps): addGunKit(K) below adds muzzle/kick, tracers, recoil + camera kick, shells, splats,
 * crack-whiz-thud-ping sounds and the kill (freeze, then throw the body).
 */
function createImpactKit(scene, camera, opts) {
  opts = opts || {};
  var MAX = opts.max || 500;
  // --- shared glow texture + additive sprite pool ---
  var cv = document.createElement('canvas'); cv.width = cv.height = 64; var c = cv.getContext('2d');
  var g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.3, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(0, 0, 64, 64); var glow = new THREE.CanvasTexture(cv);
  var P = [], pi = 0;
  for (var i = 0; i < MAX; i++) { var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); s.visible = false; scene.add(s); P.push({ s: s, l: 0 }); }
  function part(x, y, z, col, vx, vy, vz, life, s0, s1, grav) {
    var p = P[pi]; pi = (pi + 1) % MAX; p.s.visible = true; p.s.position.set(x, y, z); p.s.material.color.setHex(col);
    p.vx = vx; p.vy = vy; p.vz = vz; p.l = p.m = life; p.s0 = s0; p.s1 = s1; p.g = grav || 0; p.s.scale.set(s0, s0, 1); return p;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  // --- 6 sound: tiny WebAudio synth, no files ---
  var AC = null, noise = null;
  function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); var n = AC.sampleRate, b = AC.createBuffer(1, n, n), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; noise = b; } catch (e) { return null; } } if (AC.state === 'suspended') AC.resume(); return AC; }
  function nz(dur, vol, f0, f1, type) { var a = ac(); if (!a) return; var t = a.currentTime, s = a.createBufferSource(), f = a.createBiquadFilter(), gn = a.createGain(); s.buffer = noise; f.type = type || 'bandpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + .01); gn.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(gn); gn.connect(a.destination); s.start(t, Math.random() * .5); s.stop(t + dur + .05); }
  function tone(f0, f1, dur, vol, type) { var a = ac(); if (!a) return; var t = a.currentTime, o = a.createOscillator(), gn = a.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + .008); gn.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(gn); gn.connect(a.destination); o.start(t); o.stop(t + dur + .05); }
  var SFX = {
    whoosh: function () { var p = rnd(.9, 1.1); nz(.28, .18, 600 * p, 3200 * p); tone(220 * p, 520 * p, .2, .05, 'triangle'); },
    boom: function (crit) { var p = rnd(.9, 1.1); nz(.35, .3, 1400 * p, 120, 'lowpass'); tone(150 * p, 45, .3, .35); if (crit) tone(1800, 900, .08, .06, 'triangle'); },
    sizzle: function () { nz(.6, .07, 3500, 900); }
  };
  var K = { part: part, sfx: SFX, shots: [], fx: [], nums: [], hooks: [], scene: scene, glow: glow, nz: nz, tone: tone, rnd: rnd };
  // --- 1 charge: particles pulled INTO the hand + a growing glow ---
  K.charge = function (pos, col, k) {
    if (Math.random() < .55) { var a = rnd(0, 6.28), r = rnd(.5, .9), ox = Math.cos(a) * r, oz = Math.sin(a) * r, oy = rnd(-.3, .5); part(pos.x + ox, pos.y + oy, pos.z + oz, col, -ox / .22, -oy / .22, -oz / .22, .22, .28, .06); }
    if (Math.random() < k) part(pos.x, pos.y, pos.z, col, 0, 0, 0, .06, .3 + k * .7, .3 + k * .7);
  };
  // --- 2 core + 3 trail: a hot ball that swells and pulses, flame tongues behind it ---
  K.fire = function (from, to, o) {
    o = o || {}; var dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z, L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1, sp = o.speed || 9;
    var core = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    var halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: o.color || 0xff7a1f, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    core.position.copy(from); halo.position.copy(from); scene.add(core); scene.add(halo);
    K.shots.push({ core: core, halo: halo, x: from.x, y: from.y, z: from.z, vx: dx / L * sp, vy: dy / L * sp, vz: dz / L * sp, t: 0, T: L / sp, size: o.size || .45, col: o.color || 0xff7a1f, onHit: o.onHit });
    SFX.whoosh();
  };
  // --- 4 burst: flash + shockwave + sparks spraying THROUGH the target ---
  K.burst = function (x, y, z, dirX, dirZ, col, crit) {
    var m = crit ? 1.6 : 1; part(x, y, z, 0xffffff, 0, 0, 0, .1, 1.6 * m, .6); part(x, y, z, col, 0, 0, 0, .25, .8 * m, 2.4 * m);
    for (var i = 0; i < (crit ? 18 : 10); i++) { var v = rnd(3, 8), s = rnd(-.8, .8); part(x, y, z, i % 3 ? 0xffd890 : col, (dirX + dirZ * s) * v, rnd(-.5, 3), (dirZ - dirX * s) * v, rnd(.2, .4), rnd(.12, .22), 0, -14); }
    SFX.boom(crit);
  };
  // --- 5 reaction: white flash + flinch (squash, lean back, bounce) ---
  K.react = function (mesh, dirX, dirZ) {
    var u = mesh.userData; if (!u.imp) { u.imp = { base: mesh.scale.clone(), ox: 0, oz: 0, fl: 0, flash: 0, mats: [] }; mesh.traverse(function (n) { if (n.material && n.material.emissive) u.imp.mats.push({ m: n.material, e: n.material.emissive.clone() }); }); K.fx.push({ react: mesh }); }
    u.imp.fl = 1; u.imp.flash = 1; u.imp.dx = dirX; u.imp.dz = dirZ;
  };
  // --- 7 aftermath: it keeps burning for a while, then dies down ---
  K.burn = function (mesh, sec) { K.fx.push({ burn: mesh, l: sec || 1.5, m: sec || 1.5 }); };
  // --- death: burn it to ashes ---
  K.ashes = function (mesh, done) { var b = mesh.scale.clone(); K.react(mesh, 0, 0); K.fx.push({ ash: mesh, t: 0, d: .6, base: b, y0: mesh.position.y, done: done }); SFX.sizzle(); };
  // --- 8 damage numbers: small and punchy, bigger + shaking for crits ---
  K.number = function (x, y, z, n, crit) { K.nums.push({ x: x + rnd(-.2, .2), y: y, z: z, t: 0, txt: '' + Math.round(n), crit: !!crit, dx: rnd(-.4, .4) }); };
  var V = new THREE.Vector3(), tmp = new THREE.Color();
  K.update = function (dt) {
    for (var i = 0; i < MAX; i++) { var p = P[i]; if (p.l <= 0) continue; p.l -= dt; if (p.l <= 0) { p.s.visible = false; continue; } p.vy += p.g * dt; p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.s.position.z += p.vz * dt; var k = p.l / p.m, s = p.s1 + (p.s0 - p.s1) * k; p.s.scale.set(s, s, 1); p.s.material.opacity = Math.min(1, k * 2); }
    for (var j = K.shots.length - 1; j >= 0; j--) {
      var S = K.shots[j]; S.t += dt; S.x += S.vx * dt; S.y += S.vy * dt; S.z += S.vz * dt;
      var sw = Math.min(1, S.t / .12) * (1 + Math.min(1, S.t / S.T) * .5), pulse = 1 + Math.sin(S.t * 38) * .08;   // swells on the way
      S.core.position.set(S.x, S.y, S.z); S.halo.position.set(S.x, S.y, S.z); S.core.scale.setScalar(S.size * .55 * sw * pulse); S.halo.scale.setScalar(S.size * 1.6 * sw * pulse);
      for (var q = 0; q < 3; q++) part(S.x - S.vx * dt * q / 3 + rnd(-.06, .06), S.y + rnd(-.06, .06), S.z - S.vz * dt * q / 3 + rnd(-.06, .06), q ? S.col : 0xffd890, rnd(-.4, .4), rnd(.2, 1), rnd(-.4, .4), rnd(.15, .3), S.size * rnd(.5, .9) * sw, .02);
      if (S.t >= S.T) { scene.remove(S.core); scene.remove(S.halo); S.core.material.dispose(); S.halo.material.dispose(); K.shots.splice(j, 1); var L = Math.hypot(S.vx, S.vz) || 1; K.burst(S.x, S.y, S.z, S.vx / L, S.vz / L, S.col); S.onHit && S.onHit(S); }
    }
    for (var f = K.fx.length - 1; f >= 0; f--) {
      var F = K.fx[f];
      if (F.react) { var u = F.react.userData.imp, mm = F.react; if (!mm.parent) { K.fx.splice(f, 1); continue; } u.fl = Math.max(0, u.fl - dt * 6); u.flash = Math.max(0, u.flash - dt * 9);
        var fl = u.fl, kk = Math.sin(fl * Math.PI) * .18; if (!u.dying) mm.scale.set(u.base.x * (1 + fl * fl * .2), u.base.y * (1 - fl * fl * .16), u.base.z * (1 + fl * fl * .2));
        var nx = (u.dx || 0) * kk, nz2 = (u.dz || 0) * kk; mm.position.x += nx - u.ox; mm.position.z += nz2 - u.oz; u.ox = nx; u.oz = nz2;   // offset on top of the game's own movement
        u.mats.forEach(function (o) { o.m.emissive.copy(o.e).lerp(tmp.setRGB(1, 1, 1), u.flash); }); }
      else if (F.burn) { F.l -= dt; var b = F.burn; if (Math.random() < dt * 30 * (F.l / F.m)) part(b.position.x + rnd(-.3, .3), b.position.y + rnd(0, .8), b.position.z + rnd(-.3, .3), Math.random() < .5 ? 0xff5a1a : 0xffb040, 0, rnd(1, 2), 0, rnd(.3, .6), rnd(.15, .3), 0); if (F.l <= 0) K.fx.splice(f, 1); }
      else if (F.ash) { F.t += dt; var m2 = F.ash, k2 = F.t / F.d, us = m2.userData.imp; us.dying = true; us.fl = 0; us.flash = k2 < .2 ? 1 : 0;
        m2.scale.set(F.base.x * (1 + k2 * .3), F.base.y * Math.max(.02, 1 - k2), F.base.z * (1 + k2 * .3)); m2.position.y = F.y0 - k2 * .3;
        if (Math.random() < dt * 60) part(m2.position.x + rnd(-.4, .4), F.y0 + rnd(0, 1) * (1 - k2), m2.position.z + rnd(-.4, .4), Math.random() < .6 ? 0xff6a1a : 0xffd08a, rnd(-.3, .3), rnd(1.5, 3), rnd(-.3, .3), rnd(.5, .9), rnd(.15, .3), 0, .8);
        if (k2 >= 1) { m2.visible = false; var sc = new THREE.Mesh(new THREE.CircleGeometry(.7, 24), new THREE.MeshBasicMaterial({ color: 0x120804, transparent: true, opacity: .6, depthWrite: false })); sc.rotation.x = -Math.PI / 2; sc.position.set(m2.position.x, .02, m2.position.z); scene.add(sc); K.fx[f] = { scorch: sc, l: 2 }; F.done && F.done(); } }
      else if (F.scorch) { F.l -= dt; F.scorch.material.opacity = .6 * Math.min(1, F.l); if (F.l <= 0) { scene.remove(F.scorch); F.scorch.geometry.dispose(); F.scorch.material.dispose(); K.fx.splice(f, 1); } }
    }
    for (var n = K.nums.length - 1; n >= 0; n--) { K.nums[n].t += dt; if (K.nums[n].t > .9) K.nums.splice(n, 1); }
    for (var h = 0; h < K.hooks.length; h++) K.hooks[h](dt);
  };
  K.drawNumbers = function (ctx, w, h) {
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    K.nums.forEach(function (d) { V.set(d.x + d.dx * d.t, d.y + d.t * 1.1, d.z).project(camera); if (V.z > 1) return;
      var x = (V.x + 1) / 2 * w, y = (1 - V.y) / 2 * h, pop = d.t < .1 ? .5 + d.t / .1 * (d.crit ? 1.1 : .7) : Math.max(1, (d.crit ? 1.6 : 1.2) - (d.t - .1) * 2.5), sz = (d.crit ? 26 : 15) * pop;
      if (d.crit && d.t < .2) x += rnd(-2, 2); ctx.globalAlpha = d.t > .6 ? 1 - (d.t - .6) / .3 : 1;
      ctx.font = 'italic 900 ' + sz + 'px system-ui,sans-serif'; ctx.lineWidth = Math.max(3, sz * .16); ctx.strokeStyle = 'rgba(10,6,20,.9)'; ctx.strokeText(d.txt, x, y); ctx.fillStyle = d.crit ? '#ffd23a' : '#fff'; ctx.fillText(d.txt, x, y);
      if (d.crit) { ctx.font = 'italic 900 ' + Math.max(9, sz * .42) + 'px system-ui,sans-serif'; ctx.lineWidth = 3; ctx.strokeText('CRIT!', x, y - sz * .8); ctx.fillStyle = '#ff7a3a'; ctx.fillText('CRIT!', x, y - sz * .8); } });
    ctx.restore();
  };
  return K;
}

/* ===== Gun recipe: "make gunfire punchy in 7 steps" =====
 *   const Gk = addGunKit(K);
 *   Gk.muzzle(gunMesh, muzzlePos, dirX, dirZ)          // 1 shot: gun kicks back + barrel flash, same frame
 *   Gk.bullet(from, to, { spread: .06, onHit })        // 2 bullets: spread, glowing tail, sparks
 *   K.react(target, dirX, dirZ)                        // 3 hit: flash, squash, knock back (from the magic kit)
 *   Gk.recoil(heroMesh, dirX, dirZ)                    // 4 recoil: push the hero, kick the camera
 *   Gk.shell(pos, dirX, dirZ); Gk.splat(x, z, color)   // 5 shells + splats that stay on the floor (use goo/energy colours, never gore)
 *   Gk.sfx.crack() .whiz() .thud() .ping()             // 6 sound: few synths, pitch nudged every time
 *   Gk.kill(target, dirX, dirZ)                        // 7 kill: freeze ~80 ms, then throw the body
 *   dt = Gk.timeScale(dt)   // per frame, BEFORE your game update (applies the freeze)
 *   Gk.applyCamera(camera)  // per frame, AFTER you place the camera (adds the kick)
 */
function addGunKit(K) {
  var scene = K.scene, rnd = K.rnd;
  var pv = function () { return rnd(.9, 1.12); };
  var Gk = { stop: 0, cam: { x: 0, y: 0, z: 0, t: 0 }, bullets: [], bodies: [], kicks: [] };
  Gk.sfx = {
    crack: function () { var p = pv(); K.nz(.09, .32, 5200 * p, 1600 * p); K.tone(160 * p, 60, .12, .3); K.tone(900 * p, 300 * p, .04, .06, 'square'); },
    whiz: function () { var p = pv(); K.nz(.14, .05, 2500 * p, 6000 * p); },
    thud: function () { var p = pv(); K.tone(120 * p, 50, .12, .3); K.nz(.07, .12, 900 * p, 300); },
    ping: function () { var p = pv(); K.tone(2600 * p, 2400 * p, .25, .05, 'triangle'); K.tone(3900 * p, 3700 * p, .18, .03); }
  };
  // 1 the shot
  Gk.muzzle = function (gun, pos, dx, dz) {
    K.part(pos.x + dx * .15, pos.y, pos.z + dz * .15, 0xffffff, 0, 0, 0, .05, .7, .3); K.part(pos.x + dx * .3, pos.y, pos.z + dz * .3, 0xffb030, dx * 3, 0, dz * 3, .07, .6, .1);
    for (var i = 0; i < 4; i++) K.part(pos.x, pos.y, pos.z, 0xffd070, (dx + rnd(-.4, .4)) * rnd(3, 6), rnd(-.5, 1), (dz + rnd(-.4, .4)) * rnd(3, 6), .1, .12, 0);
    if (gun) Gk.kicks.push({ m: gun, t: 0, dx: dx, dz: dz, ox: 0, oz: 0, r: 0 });
    Gk.sfx.crack();
  };
  // 2 bullets: a stretched glowing tracer, not a dot
  var bGeo = new THREE.BoxGeometry(.05, .05, 1), bMat = new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  Gk.bullet = function (from, to, o) {
    o = o || {}; var a = Math.atan2(to.z - from.z, to.x - from.x) + rnd(-1, 1) * (o.spread || .05), L = Math.hypot(to.x - from.x, to.z - from.z), sp = o.speed || 40;
    var m = new THREE.Mesh(bGeo, bMat); m.scale.z = o.len || .9; m.position.copy(from); m.rotation.y = Math.atan2(Math.cos(a), Math.sin(a)); scene.add(m);
    Gk.bullets.push({ m: m, x: from.x, y: from.y, z: from.z, vx: Math.cos(a) * sp, vz: Math.sin(a) * sp, t: 0, T: L / sp, onHit: o.onHit, whiz: false });
  };
  // 4 recoil
  Gk.recoil = function (hero, dx, dz, amt) { amt = amt || 1; Gk.kicks.push({ m: hero, t: 0, dx: dx, dz: dz, ox: 0, oz: 0, r: 0, big: .18 * amt }); Gk.cam.t = Math.min(1, Gk.cam.t + .35 * amt); Gk.cam.dx = -dx; Gk.cam.dz = -dz; };
  // 5 shells + splats (persistent, ring buffers)
  var SH = 80, shIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(.035, .035, .12, 6), new THREE.MeshLambertMaterial({ color: 0xd8a640, emissive: 0x3a2400 }), SH), shells = [], shi = 0, M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V1 = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
  shIM.count = 0; shIM.frustumCulled = false; scene.add(shIM);
  Gk.shell = function (pos, dx, dz) { var s = { x: pos.x, y: pos.y, z: pos.z, vx: -dz * rnd(1.5, 2.5) - dx * .5, vy: rnd(2, 3.2), vz: dx * rnd(1.5, 2.5) - dz * .5, rx: 0, rz: 0, w: rnd(10, 20), b: 0, rest: false };
    shells[shi] = s; shi = (shi + 1) % SH; shIM.count = Math.min(SH, Math.max(shIM.count, shells.length)); };
  var SP = 40, splats = [], spi = 0, spGeo = new THREE.CircleGeometry(1, 14);
  Gk.splat = function (x, z, col, size) { size = size || .5; var g = new THREE.Group();
    for (var i = 0; i < 5; i++) { var m = new THREE.Mesh(spGeo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .85, depthWrite: false })); m.rotation.x = -Math.PI / 2; var r = i ? size * rnd(.15, .35) : size * .6, a = rnd(0, 6.28), d = i ? size * rnd(.5, 1.2) : 0; m.position.set(Math.cos(a) * d, .015 + i * .001, Math.sin(a) * d); m.scale.setScalar(r); g.add(m); }
    g.position.set(x, 0, z); scene.add(g); if (splats[spi]) { scene.remove(splats[spi]); splats[spi].children.forEach(function (c) { c.material.dispose(); }); } splats[spi] = g; spi = (spi + 1) % SP; };
  // 7 the kill: freeze, then throw the body (it stays on the floor)
  Gk.kill = function (body, dx, dz) { Gk.stop = .08; K.react(body, dx, dz); var u = body.userData.imp; u.dying = true; Gk.bodies.push({ m: body, vx: dx * 4.5, vy: 3.6, vz: dz * 4.5, y0: body.position.y, spin: 0, t: 0, ax: dz, az: -dx }); Gk.cam.t = Math.min(1, Gk.cam.t + .6); Gk.sfx.thud(); };
  Gk.timeScale = function (dt) { if (Gk.stop > 0) { Gk.stop -= dt; return dt * .04; } return dt; };
  Gk.applyCamera = function (cam) { var t = Gk.cam.t, k = t * t * .25; cam.position.x += (Gk.cam.dx || 0) * k * .6 + rnd(-k, k) * .4; cam.position.y += rnd(-k, k) * .3; cam.position.z += (Gk.cam.dz || 0) * k * .6 + rnd(-k, k) * .4; };
  K.hooks.push(function (dt) {
    Gk.cam.t = Math.max(0, Gk.cam.t - dt * 3);
    for (var i = Gk.kicks.length - 1; i >= 0; i--) { var k = Gk.kicks[i]; k.t += dt; var d = k.t < .04 ? k.t / .04 : Math.max(0, 1 - (k.t - .04) / .14), amt = (k.big || .12) * d, nx = -k.dx * amt, nz = -k.dz * amt;
      k.m.position.x += nx - k.ox; k.m.position.z += nz - k.oz; k.ox = nx; k.oz = nz; if (k.t > .2) Gk.kicks.splice(i, 1); }
    for (var b = Gk.bullets.length - 1; b >= 0; b--) { var B = Gk.bullets[b]; B.t += dt; B.x += B.vx * dt; B.z += B.vz * dt; B.m.position.set(B.x, B.y, B.z);
      if (!B.whiz && B.t > B.T * .5) { B.whiz = true; Gk.sfx.whiz(); }
      if (Math.random() < .5) K.part(B.x, B.y, B.z, 0xffa040, 0, 0, 0, .08, .14, 0);
      if (B.t >= B.T) { scene.remove(B.m); Gk.bullets.splice(b, 1); var L = Math.hypot(B.vx, B.vz) || 1, ux = B.vx / L, uz = B.vz / L;
        K.part(B.x, B.y, B.z, 0xffffff, 0, 0, 0, .06, .6, .2); for (var q = 0; q < 6; q++) K.part(B.x, B.y, B.z, 0xffd070, (ux + rnd(-.8, .8)) * rnd(2, 6), rnd(0, 3), (uz + rnd(-.8, .8)) * rnd(2, 6), rnd(.15, .3), .1, 0, -14);
        B.onHit && B.onHit(B, ux, uz); } }
    for (var s = 0; s < shells.length; s++) { var S = shells[s]; if (!S) continue;
      if (!S.rest) { S.vy -= 14 * dt; S.x += S.vx * dt; S.y += S.vy * dt; S.z += S.vz * dt; S.rx += S.w * dt; S.rz += S.w * .7 * dt;
        if (S.y < .04) { S.y = .04; S.b++; S.vy = -S.vy * .35; S.vx *= .5; S.vz *= .5; S.w *= .5; if (S.b === 1) Gk.sfx.ping(); if (S.b > 2) { S.rest = true; S.rx = Math.PI / 2; } } }
      shIM.setMatrixAt(s, M4.compose(V1.set(S.x, S.y, S.z), Q.setFromEuler(E.set(S.rx, 0, S.rz)), ONE)); }
    shIM.instanceMatrix.needsUpdate = true;
    for (var j = Gk.bodies.length - 1; j >= 0; j--) { var D = Gk.bodies[j]; D.t += dt; if (D.done) continue;
      D.vy -= 18 * dt; D.m.position.x += D.vx * dt; D.m.position.z += D.vz * dt; D.m.position.y = Math.max(D.y0 * .55, D.m.position.y + D.vy * dt);
      D.spin = Math.min(Math.PI / 2, D.spin + dt * 9); D.m.rotation.set(D.ax * D.spin, 0, D.az * D.spin);
      if (D.m.position.y <= D.y0 * .55 && D.vy < 0) { D.vx *= .8; D.vz *= .8; D.vy = 0; if (Math.abs(D.vx) + Math.abs(D.vz) < .4) D.done = true; } }
  });
  return Gk;
}

/* ===== Sword recipe: "make sword swipes in 5 steps" =====
 *   const sw = createSwipe(scene, { color: 0x9fd8ff, life: .22 });
 *   // while the blade swings, every frame:  sw.sample(tipWorldPos, hiltWorldPos)   (1 trace the tip)
 *   sw.update(dt)                                                                     // per frame
 *   // or let it swing for you around a character:
 *   K.slash = slashArc(sw, center, radius, fromAngle, toAngle, duration, swordPivot) ...
 * Steps: 1 trace the tip each frame, 2 the arc runs from the tip almost down to the hilt,
 * 3 the samples become a ribbon mesh with UVs (texture goes on it), 4 alpha 0 at the tail
 * blending in toward the blade, 5 a tiled slash-streak texture with a mask panned along it.
 */
function createSwipe(scene, o) {
  o = o || {}; var MAXS = o.samples || 28, life = o.life || .22;
  // 5: slash streak texture (thin bright lines along the arc), tiled
  var cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; var c = cv.getContext('2d');
  c.fillStyle = '#222'; c.fillRect(0, 0, 256, 64);
  for (var i = 0; i < 26; i++) { var y = Math.random() * 64, w = Math.random() * 1.8 + .4, a = Math.random() * .7 + .3; c.fillStyle = 'rgba(255,255,255,' + a + ')'; c.fillRect(Math.random() * 120, y, 80 + Math.random() * 176, w); }
  var streak = new THREE.CanvasTexture(cv); streak.wrapS = streak.wrapT = THREE.RepeatWrapping;
  var geo = new THREE.BufferGeometry(), pos = new Float32Array(MAXS * 2 * 3), uv = new Float32Array(MAXS * 2 * 2), idx = [];
  for (var s = 0; s < MAXS - 1; s++) { var a0 = s * 2, b0 = a0 + 1, a1 = a0 + 2, b1 = a0 + 3; idx.push(a0, b0, a1, b0, b1, a1); }
  geo.setIndex(idx); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setDrawRange(0, 0);
  var mat = new THREE.ShaderMaterial({
    uniforms: { tex: { value: streak }, col: { value: new THREE.Color(o.color || 0x9fd8ff) }, pan: { value: 0 }, fade: { value: 1 } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform sampler2D tex;uniform vec3 col;uniform float pan,fade;varying vec2 vUv;void main(){' +
      'float tail=smoothstep(0.,.65,vUv.x);' +                               // 4 alpha 0 at the start, blend in
      'float edge=smoothstep(0.,.3,vUv.y)*(.65+.35*smoothstep(.55,1.,vUv.y));' + // brighter at the tip, soft near the hilt
      'float s=texture2D(tex,vec2(vUv.x*2.-pan,vUv.y)).r;' +                // 5 tiled slash texture...
      'float mask=smoothstep(pan-.9,pan,vUv.x+.25);' +                       // ...with a mask panned along it
      'float a=tail*edge*(.55+.9*s)*mask*fade;vec3 c=mix(col,vec3(1.),smoothstep(.7,1.,vUv.y)*tail);gl_FragColor=vec4(c*a*1.5,min(1.,a));}',
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
  });
  var mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; scene.add(mesh);
  var S = [], age = 0, live = false;
  var W = {
    mesh: mesh,
    // 1 trace the tip (and 2: the hilt end of the arc). Call every frame while swinging.
    sample: function (tip, hilt) { if (!live) { S.length = 0; live = true; }
      var n = S.length;   // sample by distance, not by frame: the arc looks the same at 30, 60 or 120 fps
      if (n > 1 && S[n - 2].t.distanceTo(tip) < (o.step || .12)) { S[n - 1].t.copy(tip); S[n - 1].h.copy(hilt); } else { S.push({ t: tip.clone(), h: hilt.clone() }); if (S.length > MAXS) S.shift(); }
      age = 0; },
    end: function () { live = false; },
    reset: function () { mat.uniforms.pan.value = 0; },
    update: function (dt) {
      age += dt; mat.uniforms.pan.value += dt * 4; mat.uniforms.fade.value = Math.max(0, 1 - Math.max(0, age - .03) / life);
      if (age > .05) live = false;
      var n = S.length; geo.setDrawRange(0, n > 1 ? (n - 1) * 6 : 0); if (n < 2) return;
      for (var i = 0; i < n; i++) { var k = i / (n - 1), p = S[i];   // 3 make it a mesh: inner edge near the hilt, outer edge at the tip
        pos.set([p.h.x, p.h.y, p.h.z, p.t.x, p.t.y, p.t.z], i * 6); uv.set([k, 0, k, 1], i * 4); }
      geo.attributes.position.needsUpdate = true; geo.attributes.uv.needsUpdate = true; geo.computeBoundingSphere();
    }
  };
  return W;
}
/* Swing a sword around a character and feed the swipe. pivot (optional) = Object3D the blade hangs on.
 * Returns {update(dt)}; done() fires at the end, hit(angle) at the midpoint. */
function slashArc(sw, center, radius, a0, a1, dur, pivot, cb) {
  cb = cb || {}; var t = 0, hilt = radius * .22, y = center.y, hitDone = false, T = new THREE.Vector3(), Hh = new THREE.Vector3();
  sw.reset();
  return { update: function (dt) {
    if (t > dur) return false; t += dt; var k = Math.min(1, t / dur), e = 1 - Math.pow(1 - k, 3), a = a0 + (a1 - a0) * e;   // ease-out swing
    T.set(center.x + Math.cos(a) * radius, y, center.z + Math.sin(a) * radius); Hh.set(center.x + Math.cos(a) * hilt, y, center.z + Math.sin(a) * hilt);
    sw.sample(T, Hh); if (pivot) pivot.rotation.y = -a;
    if (!hitDone && k > .45) { hitDone = true; cb.hit && cb.hit(a); }
    if (k >= 1) { sw.end(); cb.done && cb.done(); } return true; } };
}
