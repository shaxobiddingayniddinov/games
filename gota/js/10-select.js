'use strict';
// ===== H: unit selection and the unit info panel =====
// Desktop: left click on a unit selects it, right click walks or attacks. Touch: tapping a unit selects it
// (an enemy is also attacked), tapping empty ground clears the selection. The selected unit gets a ring
// on the ground and a panel with its portrait, health, mana, attack, armor, speeds and, for heroes, items.

const SEL_REFRESH = .125;          // panel text refresh, seconds
const PORTRAIT_PX = 160;
const ARMOR_K = .06;               // same constant as the physical damage formula in dealDamage

const Sel = {
  u: null, t: 0, ring: null, pr: null, cache: {}, key: '',

  init() {
    if (HEADLESS) return;
    $('hud').insertAdjacentHTML('beforeend', `<div id="sel" hidden>
      <div class="sh"><div class="sp"><img id="selimg" alt=""><span id="sellv" hidden></span></div>
        <div class="sn"><b id="selname"></b><small id="selsub"></small></div>
        <button class="x" id="selx" aria-label="${t('a_close')}">×</button></div>
      <div class="bar"><i id="selhp"></i><span id="selhpt"></span></div>
      <div class="bar" id="selmpw"><i id="selmp"></i><span id="selmpt"></span></div>
      <div id="selst"></div><div id="selfx"></div><div id="selinv"></div>
    </div>`);
    $('selx').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); this.clear(); });
    $('por').addEventListener('pointerdown', () => this.clear());
    $('selinv').addEventListener('pointerover', e => { const b = e.target.closest('[data-s]'); const it = b && this.u && this.u.items[+b.dataset.s]; if (it) showTip(b, itemTip(it)); });
    $('selinv').addEventListener('pointerout', hideTip);
    const ring = new T.Mesh(new T.RingGeometry(.9, 1, 56), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .8, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.visible = false; ring.renderOrder = 5; scene.add(ring); this.ring = ring;
  },

  selectable(u) { return u && u.alive && u.kind !== 'fount' && u !== player && !(player && isHiddenFrom(u, player.team)); },
  pick(u) {
    if (!this.selectable(u)) { this.clear(); return; }
    if (u !== this.u) { this.u = u; this.key = ''; this.t = 0; Snd.play('click'); }
    $('sel').hidden = false;
  },
  clear() { this.u = null; this.key = ''; hideTip(); if ($('sel')) $('sel').hidden = true; if (this.ring) this.ring.visible = false; },

  // relation colour: ally blue, enemy red, neutral gold (same as the health bars)
  color(u) { return u.team === 2 ? 0xe8c35a : u.team === player.team ? 0x43b8ff : 0xff4d4d; },

  // ---------- names ----------
  title(u) {
    if (u.kind === 'creep') return t('u_' + u.ctype + '_' + u.team);
    if (u.kind === 'neutral' && !u.boss) return u.role ? t('nr_' + u.role) : u.r > 1.1 ? t(ASSETS.ok ? 'u_seer' : 'guard_stone') : u.name;
    return u.name;
  },
  subtitle(u) {
    const side = u.team < 2 ? t('clan', { team: TEAM_NAME[u.team] }) : t('u_neutral');
    if (u.kind === 'hero') return `${HEROES[u.hid].role} · ${side}`;
    if (u.kind === 'pet') return `${t('u_pet')} · ${side}`;
    if (u.boss) return `${t('u_boss')} · ${side}`;
    if (u.rax) return `${LANE_NAMES[u.lane] ?? ''} · ${side}`;
    if (u.kind === 'tower') return `${LANE_NAMES[u.lane] ?? t('base')} · ${t('u_tier', { n: u.tier })} · ${side}`;
    return side;
  },

  // ---------- portraits: heroes reuse the menu ones, everything else is rendered once on first select ----------
  portraitKey(u) {
    if (u.kind === 'hero') return 'hero_' + u.hid + '_' + u.team;
    if (u.kind === 'creep') return 'creep_' + u.ctype + '_' + u.team;
    if (u.kind === 'pet') return 'pet_' + u.ptype + '_' + u.hid + '_' + u.team;
    if (u.boss) return 'boss_' + u.boss;
    if (u.kind === 'neutral') return u.role ? 'camp_' + u.role : u.r > 1.1 ? 'camp_big' : 'camp_small';
    if (u.rax) return 'rax_' + u.team + '_' + (u.ranged ? 1 : 0);
    if (u.kind === 'tower') return 'tower_' + u.team + '_' + (u.tier >= 3 ? 1 : 0);
    return 'toj_' + u.team;
  },
  portrait(u) {
    // the painted portrait files show no team colours, so both sides use them; the rendered ones are Sun-coloured
    if (u.kind === 'hero' && (u.team === 0 || !ON_ARTIFACT) && portraits[u.hid]) return portraits[u.hid];
    const k = this.portraitKey(u);
    if (this.cache[k] === undefined) { try { this.cache[k] = this.render(u); } catch (e) { this.cache[k] = ''; } }
    return this.cache[k];
  },
  render(u) {
    let m, frame;   // frame: [look-at height, visible height] as fractions of the model height
    if (u.kind === 'hero') { m = heroModel(u.hid, u.team); frame = [.8, .5]; }
    else if (u.kind === 'creep') { m = creepModel(u.ctype, u.team); frame = [.76, .58]; }
    else if (u.kind === 'pet') { m = petModel(u.ptype, u.team, u.hid); frame = [.7, .6]; }
    else if (u.boss) { m = bossModel(u.boss); frame = [.78, .55]; }
    else if (u.kind === 'neutral') { const R = NROLE[u.role] || {}; m = golemModel(u.r > 1.1, R.tint, R.eyes); frame = [.76, .58]; }
    else if (u.rax) { m = raxModel(u.team, u.ranged); frame = [.5, 1]; }
    else if (u.kind === 'tower') { m = towerModel(u.team, u.tier >= 3); frame = [.44, .58]; }
    else { m = tojModel(u.team); frame = [.5, 1.05]; }
    if (!m) return '';
    const ud = m.userData;
    if (ud.ring) ud.ring.visible = false; if (ud.mark) ud.mark.visible = false;
    if (ud.mixer) ud.mixer.update(.7);
    if (!this.pr) {
      const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      r.setSize(PORTRAIT_PX, PORTRAIT_PX); r.outputColorSpace = T.SRGBColorSpace; r.toneMapping = T.ACESFilmicToneMapping;
      const s = new T.Scene(); s.add(new T.HemisphereLight(0xfff4e0, 0x403020, 1.3));
      const dl = new T.DirectionalLight(0xffffff, 2.4); dl.position.set(3, 5, 6); s.add(dl);
      this.pr = { r, s, cam: new T.PerspectiveCamera(30, 1, .1, 400) };
    }
    const { r, s, cam } = this.pr;
    m.rotation.y = .45; s.add(m); m.updateMatrixWorld(true);
    // measure the posed meshes only: glow sprites (team flame, boss aura) would swell the box
    const box = new T.Box3(), part = new T.Box3();
    m.traverse(o => {
      if (!o.isMesh || o.isSprite || !o.visible) return;
      if (o.isSkinnedMesh) { o.skeleton.update(); o.computeBoundingBox(); part.copy(o.boundingBox); }
      else { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); part.copy(o.geometry.boundingBox); }
      box.union(part.applyMatrix4(o.matrixWorld));
    });
    if (box.isEmpty()) box.setFromObject(m);
    const h = Math.max(.5, box.max.y - box.min.y);
    const y = box.min.y + h * frame[0], d = h * frame[1] * .5 / Math.tan(15 * Math.PI / 180);
    cam.position.set(d * .22, y + h * .06, d); cam.lookAt(0, y, 0); cam.far = d * 4; cam.updateProjectionMatrix();
    r.render(s, cam); const url = r.domElement.toDataURL(); s.remove(m);
    return url;
  },

  // ---------- panel ----------
  stats(u) {
    const rows = [], fx = [];
    if (u.dmg > 0) {
      const bonus = Math.round(u.curDmg() - u.dmg);
      rows.push([t('s_dmg'), Math.round(u.dmg) + (bonus > 0 ? ` <i>+${bonus}</i>` : bonus < 0 ? ` <em>${bonus}</em>` : ''), t(u.range > 4 ? 'u_ranged' : 'u_melee')]);
      const aps = (1 / u.atkCd) * (isRaging(u) ? RAGE_ATTACK_SPEED : 1);
      rows.push([t('s_as'), t('per_s', { n: aps.toFixed(2) }), t('s_as_tip', { n: (1 / aps).toFixed(2) })]);
      rows.push([t('s_range'), Math.round(u.range * 10) / 10, '']);
    }
    const a = u.curArmor(), red = a * ARMOR_K / (1 + Math.abs(a) * ARMOR_K);
    const ab = Math.round((a - u.armor) * 10) / 10;
    rows.push([t('s_armor'), (Math.round(u.armor * 10) / 10) + (ab > 0 ? ` <i>+${ab}</i>` : ''), t('s_armor_tip', { p: Math.round(red * 100) })]);
    if (!u.isBld) rows.push([t('s_ms'), Math.round(u.curSpeed() * 10) / 10, '']);
    if (u.kind === 'hero') {
      rows.push([t('s_regen'), `<span class="g">${u.regen.toFixed(1)}</span> / <span class="b">${u.mregen.toFixed(1)}</span>`, t('s_regen_tip')]);
      rows.push([t('s_kda_short'), `${u.k} / ${u.de} / ${u.as}`, t('s_kda')]);
    } else if ((u.kind === 'creep' || u.kind === 'neutral') && (u.bounty || u.xpv)) {
      rows.push([t('s_bounty'), `<span class="y">${Math.round(u.bounty || 0)}</span> / <span class="p">${Math.round(u.xpv || 0)}</span>`, t('s_bounty_tip')]);
    }
    if (u.isBld && u.invuln()) fx.push(['#d8dde6', t('protected')]);
    if (u.stunned()) fx.push(['#ffe066', t('st_stun')]);
    if (gameT < u.rootUntil) fx.push(['#9fe8ff', t('st_root')]);
    if (gameT < u.slowUntil) fx.push(['#9fe8ff', t('st_slow')]);
    if (u.poison) fx.push(['#8dff5a', t('st_poison')]);
    if (isRaging(u)) fx.push(['#ff7a4a', t('st_rage')]);
    if (u.hidden()) fx.push(['#c9a8ff', t('st_hidden')]);
    if (u.role) fx.push(['#e8c35a', t('na_' + u.role)]);
    if (spellImmune(u)) fx.push(['#ffd36a', t('st_immune')]);
    if (gameT < u.armorBuffUntil) fx.push(['#ffc857', t('st_armor')]);
    if (u.team < 2 && gameT < teamBuff[u.team]) fx.push(['#ffd54a', t('st_teambuff')]);
    return { rows, fx };
  },
  draw() {
    const u = this.u, k = this.portraitKey(u);
    if (k !== this.key) {
      this.key = k;
      $('selimg').src = this.portrait(u) || '';
      $('sel').style.setProperty('--rel', '#' + this.color(u).toString(16).padStart(6, '0'));
    }
    $('selname').textContent = this.title(u); $('selsub').textContent = this.subtitle(u);
    const lv = $('sellv'); lv.hidden = u.kind !== 'hero'; if (u.kind === 'hero') lv.textContent = u.level;
    $('selhp').style.width = clamp(u.hp / u.maxHp, 0, 1) * 100 + '%'; $('selhpt').textContent = `${Math.ceil(u.hp)} / ${Math.round(u.maxHp)}`;
    $('selmpw').hidden = !(u.maxMana > 0);
    if (u.maxMana > 0) { $('selmp').style.width = clamp(u.mana / u.maxMana, 0, 1) * 100 + '%'; $('selmpt').textContent = `${Math.floor(u.mana)} / ${Math.round(u.maxMana)}`; }
    const { rows, fx } = this.stats(u);
    const st = rows.map(([n, v, tip]) => `<div${tip ? ` title="${tip}"` : ''}><span>${n}</span><b>${v}</b></div>`).join('');
    if ($('selst').dataset.v !== st) { $('selst').innerHTML = st; $('selst').dataset.v = st; }
    const f = fx.map(([c, s]) => `<span style="color:${c}">${s}</span>`).join('');
    if ($('selfx').dataset.v !== f) { $('selfx').innerHTML = f; $('selfx').dataset.v = f; $('selfx').hidden = !f; }
    const inv = u.kind === 'hero' ? Array.from({ length: 6 }, (_, i) => { const it = u.items[i]; return it ? `<span class="slot full" data-s="${i}"><img alt="" src="${ITEM_ICON(it.id)}">${it.cat === 'c' && it.ch > 1 ? `<i>${it.ch}</i>` : ''}</span>` : '<span class="slot"></span>'; }).join('') : '';
    if ($('selinv').dataset.v !== inv) { $('selinv').innerHTML = inv; $('selinv').dataset.v = inv; $('selinv').hidden = !inv; }
  },

  tick(dt) {
    const u = this.u; if (!u) return;
    if (!this.selectable(u)) { this.clear(); return; }
    const ring = this.ring, R = u.r + (u.isBld ? 2.2 : 1.1);
    ring.visible = true; ring.material.color.setHex(this.color(u)); ring.position.set(u.x, gy(u.x, u.z) + .2, u.z);
    ring.scale.setScalar(R * (1 + Math.sin(gameT * 5) * .03));
    this.t -= dt; if (this.t > 0) return; this.t = SEL_REFRESH;
    this.draw(); this.place();
  },
  // desktop: sit in the bottom-right corner, or just above the hero bar when a narrow window makes them overlap
  place() {
    if (IS_TOUCH) return;
    const el = $('sel'), bar = $('bar').getBoundingClientRect(); el.style.bottom = '';
    const r = el.getBoundingClientRect();
    if (bar.top > innerHeight / 2 && r.left < bar.right && r.right > bar.left && r.bottom > bar.top) el.style.bottom = Math.round(innerHeight - bar.top + 8) + 'px';
  },
};
