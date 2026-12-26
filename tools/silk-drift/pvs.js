// Silk Drift: which pieces of a map can be seen from the road? Writes silk-drift/tex/pv_<map>.bin
//   python3 -m http.server 8790   (in the root of the repository)
//   node tools/silk-drift/pvs.js snow [part of parts, e.g. 0/4]     -> <out>/snow_0.json ...
//   node tools/silk-drift/pvs.js join snow 4                        -> silk-drift/tex/pv_snow.bin
// From every 4 m of the road, at 4 places across and 3 heights, it looks to all four sides: the solid pieces that are always there are
// drawn first (depth only), then every piece asks the graphics chip whether a single point of it can be seen (occlusion query).
// One row of the file is good for 8 m of road and joins the places from 12 m before it to 12 m after it.
// Run it again after every change of a map (then bump PVV in the page). A piece that is not in the list is always drawn.
const fs = require('fs'), path = require('path'), OUT = process.env.PVS_OUT || '/tmp/pvs';fs.mkdirSync(OUT, { recursive: true });
const [, , A, B] = process.argv, ST = 8;
if (A === 'join') {
  const P = +process.argv[4], L = [...Array(P).keys()].map(i => JSON.parse(fs.readFileSync(path.join(OUT, B + '_' + i + '.json')))), a = L[0], n = a.keys.length, w = Math.ceil(n / 8);
  const one = L.find(q => q.sph) || JSON.parse(fs.readFileSync(path.join(OUT, B + '_keys.json'))), SP = one.sph; // the ball round every piece: x, y, z, radius (minus = many copies)
  const near = (p, q) => p.every((v, i) => Math.abs(v - q[i]) < .3 && v * (i > 2 ? q[i] : 1) >= (i > 2 ? 0 : -1e9));
  for (const q of L) if (q.keys.length !== SP.length || q.sph && !q.sph.every((k, i) => near(k, SP[i]))) throw 'the parts do not have the same pieces';
  const E = []; for (const q of L) for (const k in q.eyes) E[+k] = Buffer.from(q.eyes[k], 'base64');
  const nE = a.nE; for (let i = 0; i < nE; i++) if (!E[i]) throw 'eye ' + i + ' is missing';
  // two pieces in the same place: one list for both
  const uk = [], ui = SP.map(k => { let i = uk.findIndex(q => near(k, q)); if (i < 0) i = uk.push(k) - 1; return i }), W = Math.ceil(uk.length / 8), nS = Math.ceil(a.len / ST), R = Buffer.alloc(nS * W); let sum = 0;
  for (let s = 0; s < nS; s++) { for (let e = s * 2 - 3; e <= s * 2 + 5; e++) { const q = E[((e % nE) + nE) % nE]; for (let i = 0; i < n; i++) if (q[i >> 3] >> (i & 7) & 1) R[s * W + (ui[i] >> 3)] |= 1 << (ui[i] & 7) } for (let i = 0; i < uk.length; i++) sum += R[s * W + (i >> 3)] >> (i & 7) & 1 }
  const H = Buffer.concat([Buffer.from(new Uint32Array([0x32565053, uk.length, nS, W]).buffer), Buffer.from(new Float32Array(uk.flat()).buffer)]), f = path.join(__dirname, '../../silk-drift/tex/pv_' + B + '.bin');
  fs.writeFileSync(f, Buffer.concat([H, R])); console.log(B, 'pieces', uk.length, 'places', nS, 'seen on average', (sum / nS).toFixed(0), '=', (100 * sum / nS / uk.length).toFixed(0) + '%', (fs.statSync(f).size / 1024).toFixed(0) + ' KB');
  process.exit();
}
const { chromium } = require('playwright'), [I, N] = B === 'keys' ? [0, 0] : (B || '0/1').split('/').map(Number);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--mute-audio'] });
  const c = await b.newContext({ viewport: { width: 320, height: 180 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, locale: 'en-US' }), p = await c.newPage(); if (process.env.PVS_LOG) p.on('console', m => /^eye/.test(m.text()) && console.log(A, B, m.text())); p.on('pageerror', e => console.log('ERR', String(e).slice(0, 300)));
  await p.route(/adsgram|workers\.dev|telegram\.org/, r => r.fulfill({ body: '', contentType: 'text/javascript' })); await p.route(/tex\/pv_/, r => r.fulfill({ status: 404, body: '' }));
  await p.goto((process.env.PVS_URL || 'http://localhost:8790') + '/silk-drift/?debug&q=1', { waitUntil: 'load' }); await p.waitForFunction(() => window.DBG && DBG.RD, null, { timeout: 40000 }); await p.waitForTimeout(800);
  const t0 = Date.now(), r = await p.evaluate(async ([id, I, N, LIM]) => {
    window.DBG_MAN = 1; const T3 = DBG.THREE, RD = DBG.RD, gl = RD.getContext(), PV = DBG.PV, sl = t => new Promise(r => setTimeout(r, t)); await DBG.loadMap(id, 0); const T = DBG.WORLD, L0 = PV.list();
    // what moves or switches on and off by itself does not belong into the list
    const sig = m => [m.visible, m.matrixWorld.elements.join(), m.instanceMatrix ? m.instanceMatrix.version : 0].join(), S0 = L0.map(sig), dyn = new Set(); if (T.anim) for (let i = 0; i < 400; i++) { T.anim(.1); if (i % 5 === 0) { DBG.WG.updateMatrixWorld(true); L0.forEach((m, k) => { if (sig(m) !== S0[k]) dyn.add(m) }) } }
    const cell = new Set(); for (const c of DBG.CELLS) for (const m of [...c.n, ...(c.f || [])]) cell.add(m); const loose = new Set((T.ls || []).map(l => l.I)); const L = L0.filter(m => !dyn.has(m));
    const sph = L.map(m => { const I = m.isInstancedMesh, g = m.geometry; if (I ? !m.boundingSphere : !g.boundingSphere) (I ? m : g).computeBoundingSphere(); const b = (I ? m : g).boundingSphere, c = b.center.clone().applyMatrix4(m.matrixWorld); return [c.x, c.y, c.z, I ? -b.radius : b.radius] }); if (!N) return { keys: sph.map(() => 0), sph, info: 'only the list, ' + sph.length };
    // does this material have holes, or does it move its points?
    const cnt = (s, w) => s.split(w).length - 1, memo = new Map(), solid = m => { if (memo.has(m)) return memo.get(m); let k = !m.transparent && !(m.alphaTest > 0) && !m.isShaderMaterial; if (k) { const q = T3.ShaderLib[m.isMeshLambertMaterial ? 'lambert' : m.isMeshBasicMaterial ? 'basic' : m.isMeshPhysicalMaterial ? 'physical' : 'standard'], s = { uniforms: {}, vertexShader: q.vertexShader, fragmentShader: q.fragmentShader, defines: {} }; try { m.onBeforeCompile(s, RD); k = cnt(s.fragmentShader, 'discard') === cnt(q.fragmentShader, 'discard') && !/transformed(\.[xyz]+)?\s*[-+*]?=/.test(s.vertexShader.replace(/vec3 transformed\s*=/, '')) } catch (e) { k = false } } memo.set(m, k); return k };
    const SO = new T3.Scene(), mt = o => new T3.MeshBasicMaterial(Object.assign({ colorWrite: false }, o)), MO = [T3.FrontSide, T3.BackSide, T3.DoubleSide].map(side => mt({ side })), MT = mt({ side: T3.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -8 }); MT.isTest = 1;
    const copy = (m, M, ro) => { let q; if (m.isInstancedMesh) { q = new T3.InstancedMesh(m.geometry, M, m.count); q.instanceMatrix = m.instanceMatrix; q.boundingSphere = m.boundingSphere } else q = new T3.Mesh(m.geometry, M); q.matrixAutoUpdate = false; q.matrix.copy(m.matrixWorld); q.renderOrder = ro; SO.add(q); return q };
    let nO = 0, tO = 0; for (const m of L) { const M = m.material; if (Array.isArray(M) || cell.has(m) || loose.has(m) || !m.visible || !solid(M)) continue; copy(m, MO[M.side], 0); nO++; tO += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1) }
    const TQ = L.map((m, i) => { const q = copy(m, MT, 1); q.qi = i; return q }); SO.updateMatrixWorld(true); SO.matrixWorldAutoUpdate = false;
    const nE = Math.ceil(T.len / 4), out = {}, W = Math.ceil(L.length / 8), rt = new T3.WebGLRenderTarget(448, 640), CA = new T3.PerspectiveCamera(110, .7, .2, 3000); CA.rotation.order = 'YXZ'; let QL = [], pool = []; const o0 = RD.renderBufferDirect; const autoC = RD.autoClear;
    RD.renderBufferDirect = function (cam, sc, g, m, ob, gr) { if (m !== MT) return o0.apply(this, arguments); const q = pool.pop() || gl.createQuery(); gl.beginQuery(gl.ANY_SAMPLES_PASSED, q); o0.apply(this, arguments); gl.endQuery(gl.ANY_SAMPLES_PASSED); QL.push([q, ob.qi]) };
    RD.shadowMap.enabled = false; const t1 = performance.now(); let done = 0, eyes = 0; const v0 = Math.floor(nE * I / N), v1 = Math.floor(nE * (I + 1) / N);
    for (let e = v0; e < v1; e++) {
      const j = T.w(Math.round(e * 4 / T.ds)), W1 = PV.lim(T, j) + .3, bits = new Uint8Array(W); for (const q of TQ) q.visible = true;
      for (const h of [2.0, .5, 4.0]) for (const l of [-1, -.33, .33, 1]) { const a = T.pos(j, l * W1); CA.position.set(a[0], T.Y[j] + h, a[2]); eyes++; for (let s = 0; s < 4; s++) { CA.rotation.set(0, T.H[j] + .3 + s * Math.PI / 2, 0); CA.updateMatrixWorld(true); RD.setRenderTarget(rt); RD.render(SO, CA) }
        // answers come only after a pause; what was seen once need not be asked again from this place
        if (l === .33 || l === 1) { RD.setRenderTarget(null); gl.flush(); await sl(0); for (const x of QL) { let n = 0; while (!gl.getQueryParameter(x[0], gl.QUERY_RESULT_AVAILABLE) && n++ < 3000) await sl(1); if (gl.getQueryParameter(x[0], gl.QUERY_RESULT)) { bits[x[1] >> 3] |= 1 << (x[1] & 7); TQ[x[1]].visible = false } pool.push(x[0]) } QL = [] } }
      out[e] = btoa(String.fromCharCode(...bits)); done++; if (done % 20 === 0) console.log('eye', done, 'of', v1 - v0, (performance.now() - t1) / 1e3 | 0, 's'); if (performance.now() - t1 > LIM) return { err: 'too slow: ' + done + ' of ' + (v1 - v0) } }
    return { keys: L.map(() => 0), sph, eyes: out, nE, len: T.len, info: `pieces ${L.length} (${dyn.size} move), walls ${nO} ${tO / 1e3 | 0}k, eyes ${eyes}, ${((performance.now() - t1) / done).toFixed(0)} ms each place` }
  }, [A, I, N, +(process.env.LIM || 100000)]);
  if (r.err) console.log(A, B, r.err); else { fs.writeFileSync(path.join(OUT, A + '_' + (N ? I : 'keys') + '.json'), JSON.stringify(r)); console.log(A, B || '', r.info, ((Date.now() - t0) / 1000).toFixed(0) + ' s') }
  await b.close();
})();
