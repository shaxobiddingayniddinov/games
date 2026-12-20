'use strict';
// ===== shops as places: each base has a ring of market stalls beside its fountain, laid out the way the classic map
// lays out its shops (a column and a row of them on the inner side of the fountain), and each stall sells one kind
// of goods; two roadside stalls by the side lanes, open to both sides, sell the basic goods. A click on a stall opens
// the shop window at its goods. The buildings and names are our own; only the arrangement follows the classic map.

// which stall sells an item
function shopOf(it) {
  if (it.cat === 'c') return 'c';
  const s = it.s || {};
  if (it.cat === 'p') return s.dmg || s.as || s.ls || s.crit ? 'atk' : s.armor || s.hp || s.regen ? 'def' : 'arc';
  return s.dmg || s.crit ? 'bw' : 'bm';
}
const SIDE_GOODS = new Set(['c', 'atk', 'def', 'arc']);
const SHOP_KINDS = {
  c: { roof: 0xb8433a, cloth: 0xf2d9a0, gem: 0xff5a5a },
  atk: { roof: 0x9a4a24, cloth: 0xe8b46a, gem: 0xffa040 },
  def: { roof: 0x3f6a8c, cloth: 0xc9d6e2, gem: 0x7fb6ff },
  arc: { roof: 0x6a4a9c, cloth: 0xd6c2f2, gem: 0xc68cff },
  bw: { roof: 0xa8802a, cloth: 0xf4dc8a, gem: 0xffd54a },
  bm: { roof: 0x2a7f72, cloth: 0xbfe9df, gem: 0x6fffe0 },
  side: { roof: 0x6f5a3a, cloth: 0xe6d3a8, gem: 0xffe7a0 },
};
// raw 240-grid offsets from the Sun fountain toward the base (the Moon gets the point mirror), after the classic map
// the base shops stand in an arc around the fountain, just outside the ring where heroes come back to life:
// [kind, angle in degrees] with 0 along the map's top edge and 90 down its side, both turned away from the corner
const SHOP_LAYOUT = [['bm', -6], ['bw', 15], ['c', 36], ['atk', 57], ['def', 78], ['arc', 99]], SHOP_RING = 18.5;
const SIDE_SHOPS = [{ x: mk(110), z: mk(66) }, { x: mk(-110), z: mk(-66) }];
const STALL_R = 2.6;

let _stalls = null;
// every stall: { x, z, kind, team (2 = both) }
function shopStalls() {
  if (_stalls) return _stalls;
  _stalls = [];
  for (let t = 0; t < 2; t++) for (const [kind, deg] of SHOP_LAYOUT) {
    const s = t ? -1 : 1, a = deg * Math.PI / 180;
    _stalls.push({ x: FOUNT[t].x + Math.cos(a) * SHOP_RING * s, z: FOUNT[t].z - Math.sin(a) * SHOP_RING * s, kind, team: t });
  }
  for (const p of SIDE_SHOPS) _stalls.push({ x: p.x, z: p.z, kind: 'side', team: 2 });
  return _stalls;
}
// where a hero can shop now: 'base' (by its fountain and stalls), 'side' (by a roadside stall) or null
function shopAt(h) {
  if (!h || !h.alive || Modes.on) return h && h.alive && d2(h, FOUNT[h.team]) < 26 * 26 ? 'base' : null;
  if (d2(h, FOUNT[h.team]) < 26 * 26) return 'base';
  for (const s of shopStalls()) if (s.kind === 'side' && d2(h, s) < 11 * 11) return 'side';
  return null;
}
const canBuyAt = (where, it) => where === 'base' || (where === 'side' && SIDE_GOODS.has(shopOf(it)));
// the stall under a point on the ground, for clicks
function stallAt(g) {
  for (const s of shopStalls()) if ((s.team === 2 || s.team === player.team) && (g.x - s.x) ** 2 + (g.z - s.z) ** 2 < (STALL_R + 1) ** 2) return s;
  return null;
}
function openStall(s) {
  Shop.tab = s.kind === 'side' ? 'atk' : s.kind; Shop.build(); toggleShop(true);
}

// ---------- the buildings ----------
function stallLabel(text, col) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d');
  x.font = '700 30px Philosopher, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.lineWidth = 6; x.strokeStyle = 'rgba(10,6,2,.9)'; x.strokeText(text, 128, 34); x.fillStyle = col; x.fillText(text, 128, 34);
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace;
  const sp = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false })); sp.scale.set(6, 1.5, 1); sp.renderOrder = 4;
  return sp;
}
function stallModel(kind, team) {
  const k = SHOP_KINDS[kind], g = new T.Group();
  const stone = team === 1 ? 0x77869a : team === 0 ? 0xa8946a : 0x8c8068, wood = 0x6b4a2a, dark = 0x3a2816;
  g.add(mesh(GC('stb', () => G.cyl(2.5, 2.8, .36, 8)), M(stone), 0, .18, 0));
  // four posts, a counter at the front and a back wall
  for (const [px, pz] of [[-1.55, -1.15], [1.55, -1.15], [-1.55, 1.15], [1.55, 1.15]]) g.add(mesh(GC('stp', () => G.box(.22, 2.5, .22)), M(wood), px, 1.6, pz));
  g.add(mesh(GC('stc', () => G.box(3.2, .95, .7)), M(wood), 0, .85, 1.05));
  g.add(mesh(GC('stct', () => G.box(3.4, .12, .85)), M(dark), 0, 1.37, 1.05));
  g.add(mesh(GC('stw', () => G.box(3.2, 1.9, .16)), M(k.cloth), 0, 1.3, -1.2));
  // a pitched cloth roof in the stall's colour, with a fringe
  const roof = mesh(GC('str', () => G.cone(2.75, 1.3, 4)), M(k.roof), 0, 3.45, 0); roof.rotation.y = Math.PI / 4; roof.scale.set(1.15, 1, .95); g.add(roof);
  g.add(mesh(GC('stf', () => G.box(3.6, .22, .08)), M(k.cloth), 0, 2.78, 1.42));
  // the goods
  const gem = E(k.gem, 1.4), metal = M(0xc9ccd2, { metalness: .7, roughness: .3 });
  if (kind === 'c' || kind === 'side') for (let i = 0; i < 3; i++) {
    g.add(mesh(GC('stbt', () => G.cyl(.14, .17, .42, 7)), E(i === 1 ? 0x4f8dff : 0xff4f4f, 1.1), -.7 + i * .7, 1.65, 1.05));
    if (kind === 'side') g.add(mesh(GC('stcr', () => G.box(.6, .5, .6)), M(0x8a6a3e), -1 + i, .55, -.55));
  }
  if (kind === 'atk') for (const s of [-1, 1]) { const b = mesh(GC('stsw', () => G.box(.1, 1.5, .18)), metal, s * .5, 1.45, -1.05); b.rotation.z = s * .5; g.add(b); }
  if (kind === 'def') { const sh = mesh(GC('stsh', () => G.cyl(.62, .62, .12, 12)), M(0x4f6f8f, { metalness: .5, roughness: .4 }), 0, 1.45, -1.05); sh.rotation.x = Math.PI / 2; g.add(sh); g.add(mesh(GC('stsb', () => G.cyl(.18, .18, .16, 8)), metal, 0, 1.45, -.98)); }
  if (kind === 'arc') { g.add(mesh(GC('storb', () => G.sph(.32, 12)), gem, 0, 1.78, 1.05)); g.add(mesh(GC('stbk', () => G.box(.5, .14, .36)), M(0x6a2f2f), .9, 1.5, 1.05)); }
  if (kind === 'bw') { g.add(mesh(GC('stan', () => G.box(.9, .5, .45)), M(0x4a4a50, { metalness: .6 }), 0, 1.68, 1.05)); const hm = mesh(GC('sthm', () => G.box(.12, .9, .12)), M(wood), .8, 1.6, -1.0); hm.rotation.z = .4; g.add(hm); }
  if (kind === 'bm') { const cr = mesh(GC('stcry', () => new T.OctahedronGeometry(.4, 0)), gem, 0, 1.95, 1.05); cr.scale.y = 1.5; g.add(cr); }
  const gl = glow(k.gem, 2.6, .45); gl.position.set(0, 1.9, 1.05); g.add(gl);
  return Toon.outline(g, 2);
}
// the buildings made from the user's painted concept sheets (assets/shop_<kind>.glb, image-to-3D then trimmed);
// the simple stall above stands in until a model has loaded, or for good if it is missing
const SHOP_GLB = {}, SHOP_SIZE = { side: 6.8 };
// which way each model's door faces, measured once from the models (radians added to the stall's turn)
const SHOP_YAW = { c: 0, atk: 0, def: 0, arc: 0, bw: 0, bm: 0, side: 0 };
function shopGlb(kind) {
  if (HEADLESS || !T.GLTFLoader) return Promise.resolve(null);
  return SHOP_GLB[kind] || (SHOP_GLB[kind] = new Promise(res => new T.GLTFLoader().load(glbUrl('shop_' + kind), g => res(g.scene), undefined, () => res(null))));
}
function fitShop(src, kind) {
  const g = src.clone(true), box = new T.Box3().setFromObject(g), sz = box.getSize(new T.Vector3());
  const k = (SHOP_SIZE[kind] || 5.6) / Math.max(sz.x, sz.z);
  g.scale.setScalar(k); g.position.set(-(box.min.x + box.max.x) / 2 * k, -box.min.y * k, -(box.min.z + box.max.z) / 2 * k);
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; if (m.material) { m.material.roughness = 1; m.material.metalness = 0; } } });
  const w = new T.Group(); w.add(g); w.userData.h = sz.y * k; return w;
}
// built with the map: the stalls stand solid like any building, and carry their names
function buildShops() {
  for (const s of shopStalls()) {
    addObstacle(s.x, s.z, STALL_R);
    if (HEADLESS) continue;
    const o = stallModel(s.kind, s.team), aim = s.team === 2 ? { x: 0, z: 0 } : FOUNT[s.team];   // doors face the fountain
    o.position.set(s.x, gy(s.x, s.z), s.z); o.rotation.y = Math.atan2(aim.x - s.x, aim.z - s.z); scene.add(o);
    const lb = stallLabel(t('shp_' + s.kind), s.team === 2 ? '#ffe7a0' : '#f3d58a'); lb.position.set(s.x, gy(s.x, s.z) + 5.3, s.z); scene.add(lb);
    shopGlb(s.kind).then(src => {
      if (!src || !o.parent) return;
      const m = fitShop(src, s.kind); m.position.copy(o.position); m.rotation.y = o.rotation.y + SHOP_YAW[s.kind];
      o.parent.add(m); o.parent.remove(o); lb.position.y = m.position.y + m.userData.h + 1;
    });
  }
}
