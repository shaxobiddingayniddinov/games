'use strict';
// ===== N: online play with friends =====
// The room creator's phone runs the real match ("host"). Other phones ("guests") send their
// commands to it through the hub server and draw the match from its snapshots (10 per second).
const NET_URL = new URLSearchParams(location.search).get('ws') || 'wss://playrush-rooms.shaxobiddingayniddinov1234.workers.dev/gota';
const NET_SNAP_MS = 100, NET_LOST_MS = 9000;
const NET_BOT_LINK = 'https://t.me/PlayRushGames_bot?start=g_gota';
const NET = { on: false, role: '', ws: null, you: 0, host: 0, seats: [], code: '', state: '', byId: new Map(), heroOf: new Map(), ev: [], snapT: 0, lastSnap: 0, joyKey: '', joyT: 0, endT: 0, team: 0, wave: 0 };
const r1 = v => Math.round(v * 10) / 10;
const fin = v => typeof v === 'number' && isFinite(v);
const escHtml = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const Net = {
  // ---------- lobby ----------
  initMenu() {
    if (HEADLESS || $('online')) return;
    $('play').insertAdjacentHTML('afterend', `<button id="online">${tr('online')}</button>
      <div id="netp" hidden>
        <h2>${tr('net_title')}</h2>
        <div class="nrow"><input id="nname" maxlength="16" placeholder="${tr('net_name')}"><div id="nteam" class="pick"></div></div>
        <div id="nout"><button id="ncreate" class="nbtn go">${tr('net_create')}</button>
          <div class="nrow"><input id="ncode" maxlength="5" placeholder="${tr('net_code')}" autocapitalize="characters"><button id="njoin" class="nbtn">${tr('net_join')}</button></div></div>
        <div id="nin" hidden><div class="ncode"><span>${tr('net_code')}</span><b id="ncodev"></b><button id="ninvite" class="nbtn">${tr('net_invite')}</button></div>
          <div id="nseats"></div><p class="sdesc">${tr('net_hint')}</p>
          <div class="nrow"><button id="nstart" class="nbtn go">${tr('net_start')}</button><button id="nleave" class="nbtn">${tr('net_leave')}</button></div></div>
        <p id="nmsg" class="sdesc"></p>
      </div>`);
    let nm = ''; try { nm = localStorage.getItem('toj_name') || ''; } catch (e) { }
    $('nname').value = nm;
    this.drawTeam();
    $('nteam').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; NET.team = +b.dataset.t; this.drawTeam(); this.sendPick(); };
    $('online').onclick = () => { Snd.init(); Snd.play('click'); const p = $('netp'); p.hidden = !p.hidden; if (!p.hidden) { this.fillName(); p.scrollIntoView({ block: 'nearest' }); } };
    $('ncreate').onclick = () => this.connect({ t: 'create' });
    $('njoin').onclick = () => { const c = $('ncode').value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (c.length === 5) this.connect({ t: 'join', code: c }); };
    $('nleave').onclick = () => this.leave();
    $('nstart').onclick = () => this.send({ t: 'start' });
    $('ninvite').onclick = () => this.invite();
    // a hero picked in the menu grid while in a room becomes the room seat (read after the grid's own handler)
    $('heroes').addEventListener('click', () => setTimeout(() => this.sendPick(), 0));
    // invite links: ?room=CODE, or the Telegram start parameter gota_CODE
    let sp = ''; try { sp = Telegram.WebApp.initDataUnsafe.start_param || ''; } catch (e) { }
    const code = (new URLSearchParams(location.search).get('room') || (/^gota_([A-Za-z0-9]{5})$/.exec(sp) || [])[1] || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length === 5) { $('netp').hidden = false; $('ncode').value = code; }
  },
  drawTeam() { $('nteam').innerHTML = [0, 1].map(tm => `<button data-t="${tm}" class="${tm === NET.team ? 'on' : ''}" style="color:${TEAM_CSS[tm]}">${TEAM_NAME[tm]}</button>`).join(''); },
  fillName() {
    const i = $('nname'); if (i.value) return;
    try { const u = Telegram.WebApp.initDataUnsafe.user; if (u && u.first_name) i.value = u.first_name.slice(0, 16); } catch (e) { }
  },
  msg(s, bad) { const m = $('nmsg'); if (m) { m.textContent = s || ''; m.style.color = bad ? '#ff9a8a' : ''; } },
  connect(first) {
    if (NET.ws) { if (NET.ws.readyState === 1) this.send(this.withMe(first)); return; }
    this.fillName();
    try { localStorage.setItem('toj_name', $('nname').value.trim().slice(0, 16)); } catch (e) { }
    this.msg(tr('net_conn'));
    let ws; try { ws = new WebSocket(NET_URL); } catch (e) { this.msg(tr('err_conn'), true); return; }
    NET.ws = ws;
    ws.onopen = () => this.send(this.withMe(first));
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (er) { return; } this.onMsg(m); };
    ws.onclose = () => {
      if (NET.ws !== ws) return; NET.ws = null;
      if (NET.on) { if (!over) this.lost(tr('net_lost')); } else if (NET.role === 'host') return; else { NET.code = ''; this.showRoom(false); this.msg(tr('err_conn'), true); }
    };
  },
  withMe(m) { return Object.assign({ name: $('nname').value.trim().slice(0, 16), team: NET.team, hid: pick }, m); },
  send(o) { if (NET.ws && NET.ws.readyState === 1) NET.ws.send(JSON.stringify(o)); },
  sendPick() { if (NET.code && NET.state === 'lobby') this.send({ t: 'pick', team: NET.team, hid: pick }); },
  leave() { const ws = NET.ws; NET.ws = null; NET.code = ''; if (ws) ws.close(); this.showRoom(false); this.msg(''); },
  showRoom(v) { $('nout').hidden = v; $('nin').hidden = !v; },
  invite() {
    const text = tr('net_share', { code: NET.code });
    try { navigator.clipboard.writeText(NET.code); } catch (e) { }
    const link = 'https://t.me/share/url?url=' + encodeURIComponent(NET_BOT_LINK) + '&text=' + encodeURIComponent(text);
    try { if (window.Telegram && Telegram.WebApp && Telegram.WebApp.platform !== 'unknown') { Telegram.WebApp.openTelegramLink(link); return; } } catch (e) { }
    this.msg(tr('net_copied') + ': ' + NET.code);
  },
  drawSeats() {
    $('ncodev').textContent = NET.code;
    $('nseats').innerHTML = [0, 1].map(tm => `<div class="nteam" style="--tc:${TEAM_CSS[tm]}"><b>${TEAM_NAME[tm]}</b>${NET.seats.filter(s => s.team === tm).map(s => `<div class="seat${s.pid === NET.you ? ' me' : ''}"><img alt="" src="${portraits[s.hid] || ''}"><span>${escHtml(s.name)}${s.host ? ` · <i>${tr('net_host_tag')}</i>` : ''}${s.pid === NET.you ? ` · <i>${tr('net_you')}</i>` : ''}</span><small>${HEROES[s.hid].name}</small></div>`).join('')}</div>`).join('');
    const host = NET.you === NET.host; $('nstart').hidden = !host;
    this.msg(host ? tr('net_hostnote') : tr('net_wait'));
  },
  onMsg(m) {
    if (NET.wait && (m.t === 's' || m.t === 'cmd' || m.t === 'left')) { NET.wait.push(m); return; }
    if (m.t === 'room') {
      Object.assign(NET, { code: m.code, you: m.you, host: m.host, seats: m.seats, state: m.state });
      const me = m.seats.find(s => s.pid === m.you);
      if (me && (me.hid !== pick || me.team !== NET.team)) { pick = me.hid; NET.team = me.team; buildMenu(); this.drawTeam(); }
      this.showRoom(true); this.drawSeats();
    } else if (m.t === 'err') this.msg(tr('err_' + m.e), true);
    else if (m.t === 'start') { Object.assign(NET, { you: m.you, host: m.host, seats: m.seats, state: 'play' }); this.begin(); }
    else if (m.t === 'closed') {
      const why = m.why === 'host' ? tr('net_hostleft') : tr('net_lost');
      if (NET.on) { if (!over) this.lost(why); } else { NET.code = ''; this.showRoom(false); this.msg(why, true); }
    } else if (m.t === 's' && NET.role === 'guest') this.applySnap(m);
    else if (m.t === 'cmd' && NET.role === 'host') this.hostCmd(m.from, m.c);
    else if (m.t === 'left' && NET.role === 'host') {
      const h = NET.heroOf.get(m.pid); if (!h) return;
      h.remote = false; h.joy = null; h.botState = 'lane'; NET.heroOf.delete(m.pid);
      announce(tr('net_left', { name: h.name }), '#ccc');
    }
  },
  // ---------- match start (both roles) ----------
  begin() {
    NET.on = true; NET.role = NET.you === NET.host ? 'host' : 'guest';
    if (NET.role === 'host') this.hookHost(); else this.hookGuest();
    NET.wait = [];
    startGame(() => {
      for (const u of units) { u.nid = u.id; u._nd = 1; NET.byId.set(u.id, u); }
      NET.lastSnap = performance.now();
      const q = NET.wait; NET.wait = null; for (const m of q) this.onMsg(m);
    });
  },
  // startGame asks which hero is this phone's own, and names the heroes after their players
  mine(team, hid) { const s = NET.seats.find(x => x.team === team && x.hid === hid); return !!s && s.pid === NET.you; },
  bindHero(h) {
    const s = NET.seats.find(x => x.team === h.team && x.hid === h.hid); if (!s) return;
    h.name = s.name; h.pid = s.pid;
    if (NET.role === 'host' && s.pid !== NET.you) { h.remote = true; NET.heroOf.set(s.pid, h); }
  },
  lost(text) {
    // the host keeps its match and hands the friends' heroes to bots; a guest cannot go on without the host
    if (NET.role === 'host') { NET.on = false; for (const h of NET.heroOf.values()) { h.remote = false; h.joy = null; h.botState = 'lane'; } NET.heroOf.clear(); announce(text, '#ffcf70'); return; }
    over = true; NET.on = false;
    $('end').hidden = false; $('hud').hidden = true; $('endt').textContent = text; $('endt').style.color = '#ffcf70'; $('ends').textContent = ''; $('endst').innerHTML = '';
  },

  // ---------- host ----------
  hookHost() {
    const _cast = castAbility; castAbility = function (h, i, tx, tz) { const ok = _cast(h, i, tx, tz); if (ok) NET.ev.push(['c', h.id, i, r1(tx), r1(tz)]); return ok; };
    const _atk = doAttack; doAttack = function (u, t) { const a = u.atkT; _atk(u, t); if (u.atkT > a) NET.ev.push(['a', u.id, t.id]); };
    const _kill = kill; kill = function (u, src) { NET.ev.push(['k', u.id, src ? src.id : 0]); _kill(u, src); };
    const _blink = blinkTo; blinkTo = function (h, tx, tz) { NET.ev.push(['bl', h.id]); _blink(h, tx, tz); };
    const _bolt = Ctl.boltFx; Ctl.boltFx = function (x, z) { NET.ev.push(['bf', r1(x), r1(z)]); _bolt.call(Ctl, x, z); };
    const _spell = Ctl.castSpell; Ctl.castSpell = function () { const cd = player && player.spellCd; _spell.call(Ctl); if (player && player.spellCd !== cd && spellPick === 'shifo') NET.ev.push(['hl', player.id]); };
    const _update = update; update = function (dt) { _update(dt); Net.hostTick(); };
  },
  hostCmd(pid, c) {
    const h = NET.heroOf.get(pid); if (!h || !h.remote || !Array.isArray(c) || over) return;
    const k = c[0];
    if (k === 'j') { h.joy = fin(c[1]) && fin(c[2]) && Math.hypot(c[1], c[2]) >= .15 ? [clamp(c[1], -1, 1), clamp(c[2], -1, 1)] : null; return; }
    if (k === 'bb') { buyback(h); return; }
    if (k === 'gl') { useGlyph(h.team); return; }
    if (!h.alive) return;
    if (k === 'm' || k === 'am' || k === 'h' || k === 'st' || (k === 'a' && !(h.target && h.target.id === c[1]))) PHYS.drop(h, k === 'h');
    if (k === 'm' && fin(c[1]) && fin(c[2])) { h.target = null; h.joy = null; h.amove = null; h.hold = false; setGoal(h, clamp(c[1], -EDGE, EDGE), clamp(c[2], -EDGE, EDGE), true); h.idle = false; }
    else if (k === 'a') { const t = units.find(u => u.id === c[1]); if (t && validTarget(h, t)) { h.target = t; h.amove = null; h.hold = false; h.path = null; h.idle = true; } }
    else if (k === 'am' && fin(c[1]) && fin(c[2])) { h.target = null; h.joy = null; h.hold = false; h.amove = { x: clamp(c[1], -EDGE, EDGE), z: clamp(c[2], -EDGE, EDGE) }; setGoal(h, h.amove.x, h.amove.z, true); h.idle = false; }
    else if (k === 'h') { stopMove(h); h.target = null; h.amove = null; h.hold = true; h.idle = true; }
    else if (k === 'st') { stopMove(h); h.target = null; h.amove = null; h.hold = false; h.idle = false; }
    else if (k === 'c' && [0, 1, 2, 3].includes(c[1]) && fin(c[2]) && fin(c[3])) { if (castAbility(h, c[1], c[2], c[3])) h.recallT = 0; }
    else if (k === 's' && SPELLS[c[1]]) this.remoteSpell(h, c[1], fin(c[2]) ? c[2] : 0, fin(c[3]) ? c[3] : 0);
    else if (k === 'r') this.remoteRecall(h);
    else if (k === 'b') { if (ITEM[c[1]] && canBuyAt(shopAt(h), ITEM[c[1]])) buyFor(h, c[1]); }
    else if (k === 'x' && Number.isInteger(c[1])) { if (shopAt(h)) sellFor(h, c[1]); }
    else if (k === 'u' && Number.isInteger(c[1])) { const ok = fin(c[2]) && fin(c[3]); useItem(h, c[1], ok ? clamp(c[2], -EDGE, EDGE) : null, ok ? clamp(c[3], -EDGE, EDGE) : null); }
  },
  remoteSpell(h, sid, dx, dz) {
    if (h.stunned() || (h.spellCd || 0) > gameT) return;
    if (sid === 'shifo') {
      const heal = (u, f) => { const v = Math.round(u.maxHp * f); u.hp = Math.min(u.maxHp, u.hp + v); burst(u.x, 1.4, u.z, 0x7dff8a, 18, 5, .8); ringFx(u.x, u.z, 2.6, 0x7dff8a, .6); };
      heal(h, .3); for (const u of units) if (u !== h && u.alive && u.kind === 'hero' && u.team === h.team && d2(u, h) < 12 * 12) heal(u, .15);
      discFx(h.x, h.z, 12, 0x7dff8a, .6, .18); NET.ev.push(['hl', h.id]);
    } else if (sid === 'chaqmoq') {
      const foes = units.filter(u => u.alive && u.team !== h.team && u.kind !== 'fount' && !u.isBld && !stealthed(u, h.team) && fowSees(h.team, u) && d2(u, h) < 8.5 * 8.5);
      const t = foes.filter(u => u.kind === 'hero').sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0] || foes.sort((a, b) => a.hp - b.hp)[0];
      if (!t) return;
      dealDamage(h, t, 150 + 25 * h.level, 'magic'); Ctl.boltFx(t.x, t.z);
    } else {
      const L = Math.hypot(dx, dz); if (L < .01) { dx = Math.sin(h.face); dz = Math.cos(h.face); } else { dx /= L; dz /= L; }
      blinkTo(h, h.x + dx * 8, h.z + dz * 8); h.face = Math.atan2(dx, dz);
    }
    h.recallT = 0; h.spellCd = gameT + SPELLS[sid].cd;
  },
  remoteRecall(h) {
    if (h.recallT) { h.recallT = 0; return; }
    if (d2(h, FOUNT[h.team]) < 16 * 16 || h.stunned()) return;
    stopMove(h); h.target = null; h.joy = null; h.recallT = gameT + 4; h.rc = { hp: h.hp, x: h.x, z: h.z, cast: h.castAt || 0 };
  },
  // every 100 ms: positions of everything alive, buildings whose health changed, all heroes' stats, and what happened
  hostTick() {
    const now = performance.now(); if (now - NET.snapT < NET_SNAP_MS) return; NET.snapT = now;
    if (over) { if (!NET.endT) NET.endT = now; if (now - NET.endT > 5000) return; }
    const U = [], H = [], D = [];
    for (const u of units) {
      const bld = u.isBld || u.kind === 'fount';
      if (bld) { const hp = Math.ceil(u.hp); if (u._nh === hp) continue; u._nh = hp; }
      else if (!u.alive) continue;
      let f = 0;
      if (u.moving) f |= 2; if (u.stunned()) f |= 4; if (u.hidden()) f |= 8; if (gameT < u.slowUntil) f |= 16; if (gameT < u.rootUntil) f |= 32;
      if (u.poison) f |= 64; if (u.aggro) f |= 128; if (gameT < u.rageUntil) f |= 256; if (u.spinUntil > gameT) f |= 512;
      if (u.rev && u.rev[0]) f |= 1024; if (u.rev && u.rev[1]) f |= 2048; if (spellImmune(u)) f |= 4096; if (u.liftUntil > gameT) f |= 8192;
      U.push(u.id, Math.round(u.x * 10), Math.round(u.z * 10), Math.round(u.face * 100), Math.ceil(Math.max(0, u.hp)), f);
      if (!u._nd) {
        u._nd = 1;
        if (u.kind === 'creep') D.push([u.id, 'c', u.ctype, u.team, Math.ceil(u.maxHp), u.lane, u.sup ? 1 : 0]);
        else if (u.boss) D.push([u.id, 'b', CAMPS.indexOf(u.camp), Math.ceil(u.maxHp)]);
        else if (u.kind === 'neutral') D.push([u.id, 'n', CAMPS.indexOf(u.camp), u.camp.units.indexOf(u)]);
        else if (u.kind === 'pet') D.push([u.id, 'p', u.ptype, u.team, Math.ceil(u.maxHp), u.hid]);
      }
    }
    for (const h of units) if (h.kind === 'hero') {
      H.push([h.id, h.level, Math.floor(h.xp), Math.floor(h.mana), Math.ceil(h.maxHp), Math.ceil(h.maxMana), Math.floor(h.gold), h.k, h.de, h.as,
        h.cds.map(c => Math.ceil(c * 10)), itemsCode(h), h.recallT ? Math.max(0, Math.round((h.recallT - gameT) * 10)) : 0,
        Math.max(0, Math.round(((h.spellCd || 0) - gameT) * 10)), h.streak || 0, Math.round((h.y || 0) * 10), h.alive ? 0 : Math.max(0, Math.round((h.deadUntil - gameT) * 10)),
        Math.floor(h.totalGold), h.alive ? 1 : 0, Math.ceil(Math.max(0, h.hp))]);
    }
    const msg = { t: 's', g: Math.round(gameT * 10), k: kills, w: wardsCode(), tb: [0, 1].map(i => Math.max(0, Math.round((teamBuff[i] - gameT) * 10))), u: U, h: H, d: D, e: NET.ev };
    NET.ev = [];
    let str = JSON.stringify(msg);
    // after a long stall (app in background) keep kills and casts but drop the plain attacks so the message stays small
    if (str.length > 48e3) { msg.e = msg.e.filter(e => e[0] !== 'a'); str = JSON.stringify(msg); }
    if (str.length < 60e3 && NET.ws && NET.ws.readyState === 1 && NET.ws.bufferedAmount < 512e3) NET.ws.send(str);
  },

  // ---------- guest ----------
  hookGuest() {
    // the host decides every outcome: here these only draw, and the player's actions go to the host
    dealDamage = () => 0; giveGold = () => { }; giveXp = () => { }; landAttack = () => { };
    const cmd = c => this.send({ t: 'cmd', c });
    playerGlyph = () => { if (player && gameT >= glyphReady[player.team]) cmd(['gl']); else if (player) announce(t('glyph_cd', { s: Math.ceil(glyphReady[player.team] - gameT) }), '#ccc'); };
    playerBuyback = () => { if (player && !player.alive) cmd(['bb']); };
    castAbility = (h, i, tx, tz) => { if (h !== player) return false; cmd(['c', i, r1(tx), r1(tz)]); return true; };
    playerMove = (x, z) => { if (!player || !player.alive) return; player.target = null; cmd(['m', r1(x), r1(z)]); moveMarker(x, z, 0x7dff8a); };
    playerAttack = t => { if (!player || !player.alive || !t || !t.nid) return; player.target = t; cmd(['a', t.nid]); moveMarker(t.x, t.z, 0xff5a5a); };
    const _stop = stopMove; stopMove = u => { if (u === player) cmd(['st']); _stop(u); };
    playerAmove = (x, z) => { if (!player || !player.alive) return; player.target = null; cmd(['am', r1(x), r1(z)]); moveMarker(x, z, 0xffa040); };
    playerHold = () => { if (!player || !player.alive) return; cmd(['h']); ringFx(player.x, player.z, 1.8, 0xffd36a, .4); };
    playerStop = () => { if (player && player.alive) stopMove(player); };
    buyItem = id => { const it = ITEM[id]; if (!player || !it) return 'gold'; const r = buyCheck(player, it); if (r !== true) return r; cmd(['b', id]); Snd.play('buy'); return true; };
    sellItem = idx => { if (!player.items[idx]) return; cmd(['x', idx]); Snd.play('gold'); };
    useItem = (h, idx, tx, tz) => { if (h !== player || !h.items[idx]) return false; cmd(tx == null ? ['u', idx] : ['u', idx, r1(tx), r1(tz)]); return true; };
    Ctl.toggleRecall = function () {
      const h = player; if (!h || !h.alive || over) return;
      if (h.recallT) { cmd(['r']); h.recallT = 0; announce(tr('recall_cancel'), '#ccc'); return; }
      if (d2(h, FOUNT[h.team]) < 16 * 16) { announce(tr('already_base'), '#ccc'); return; }
      cmd(['r']); h.recallT = gameT + 4; Snd.play('recall', h); announce(tr('recalling'), '#9fd0ff');
    };
    Ctl.tickRecall = function (dt) { const h = player; if (!h || !h.recallT || !h.alive) return; this.recallFx -= dt; if (this.recallFx <= 0) { this.recallFx = .3; ringFx(h.x, h.z, 2.6, 0x7fc8ff, .45); } };
    Ctl.castSpell = function () {
      const h = player; if (!h || !h.alive || over) return;
      const S = SPELLS[spellPick];
      if ((h.spellCd || 0) > gameT) { announce(tr('spell_wait', { name: S.name, n: Math.ceil(h.spellCd - gameT) }), '#ccc'); return; }
      let dx, dz;
      if (joy && Math.hypot(joy.x, joy.y) > .2) { dx = joy.x; dz = -joy.y; } else if (!IS_TOUCH && mouseG) { dx = mouseG.x - h.x; dz = mouseG.z - h.z; } else { dx = Math.sin(h.face); dz = Math.cos(h.face); }
      cmd(['s', spellPick, r1(dx), r1(dz)]); h.spellCd = gameT + S.cd;
    };
    update = dt => this.guestUpdate(dt);
  },
  guestUpdate(dt) {
    const now = performance.now();
    if (!over && now - NET.lastSnap > NET_LOST_MS) this.lost(tr('net_lost'));
    gameT += dt;
    // joystick: send the stick direction while it is held, and one stop when it is let go
    const j = joy && Math.hypot(joy.x, joy.y) > .15 ? [Math.round(joy.x * 20) / 20, Math.round(joy.y * 20) / 20] : null, key = j ? j.join() : '';
    if (key !== NET.joyKey ? now - NET.joyT > 50 : j && now - NET.joyT > 400) { NET.joyKey = key; NET.joyT = now; this.send({ t: 'cmd', c: j ? ['j', j[0], j[1]] : ['j', 0, 0] }); }
    const k = Math.min(1, dt * 10);
    for (const u of units) {
      if (!u.alive || u.isBld || u.tx === undefined) continue;
      const dx = u.tx - u.x, dz = u.tz - u.z;
      if (dx * dx + dz * dz > 100) { u.x = u.tx; u.z = u.tz; } else { u.x += dx * k; u.z += dz * k; }
      if (u.kind !== 'hero' && now - u._seen > 1500) { u.alive = false; u.diedAt = gameT; u.removeT = gameT + 1; }
    }
    itemsTick(dt);
    updateProjs(dt); updateFx(dt);
    for (let i = units.length - 1; i >= 0; i--) { const u = units[i]; if (!u.alive && u.removeT && gameT > u.removeT) { if (u.mesh) scene.remove(u.mesh); units.splice(i, 1); NET.byId.delete(u.nid); } }
  },
  applySnap(m) {
    const now = performance.now(); NET.lastSnap = now;
    const g = m.g / 10; if (Math.abs(gameT - g) > .4) gameT = g;
    kills = m.k; m.tb.forEach((v, i) => { teamBuff[i] = v ? gameT + v / 10 : 0; });
    for (const d of m.d) this.guestSpawn(d);
    const U = m.u;
    for (let i = 0; i < U.length; i += 6) {
      const u = NET.byId.get(U[i]); if (!u) continue;
      const x = U[i + 1] / 10, z = U[i + 2] / 10, f = U[i + 5];
      u.hp = U[i + 4];
      if (u.isBld || u.kind === 'fount') continue;
      if (u._fresh) { u._fresh = false; u.x = x; u.z = z; if (u.mesh) u.mesh.position.set(x, gy(x, z), z); }
      u.tx = x; u.tz = z; u.face = U[i + 3] / 100; u._seen = now; u.moving = !!(f & 2);
      u.stunUntil = f & 4 ? gameT + .3 : 0; u.stealthUntil = f & 8 ? gameT + .3 : 0; u.slowUntil = f & 16 ? gameT + .3 : 0; if (f & 16) u.slowF = .6;
      u.rootUntil = f & 32 ? gameT + .3 : 0; u.poison = f & 64 ? (u.poison || { t: 0, dps: 0, until: gameT + 1 }) : null;
      u.aggro = f & 128 ? (u.aggro || true) : null; u.rageUntil = f & 256 ? gameT + .3 : 0; u.spinUntil = f & 512 ? gameT + .3 : 0;
      u.rev = f & 3072 ? [!!(f & 1024), !!(f & 2048)] : null; u.immuneUntil = f & 4096 ? gameT + .3 : 0; u.liftUntil = f & 8192 ? gameT + .3 : 0;
    }
    for (const a of m.h) this.guestHero(a);
    wardsApply(m.w);
    for (const e of m.e) this.guestEvent(e);
  },
  guestHero(a) {
    const h = NET.byId.get(a[0]); if (!h) return;
    const [, level, xp, mana, maxHp, maxMana, gold, k, de, as, cds, items, recall, spell, streak, y, dead, total, alive, hp] = a;
    if (level > h.level) {
      burst(h.x, 2, h.z, 0xfff3a0, 26, 9, 1.1); ringFx(h.x, h.z, 4, 0xfff3a0, .6);
      if (h === player) { Snd.play('level'); announce(t('lvl_up', { n: level }) + (level === RULE.ultAt[0] ? t('ult_open') : ''), '#fff3a0'); }
    }
    if (h === player && gold - h.gold >= 15 && h.alive) { floatText(h.x, h.z, '+' + Math.round(gold - h.gold), '#ffd54a'); Snd.play('gold'); }
    Object.assign(h, { level, xp, mana, maxHp, maxMana, gold, k, de, as, streak, y: y / 10, totalGold: total, hp });
    h.cds = cds.map(c => c / 10);
    if (items !== h._items) { h._items = items; h.items = itemsDecode(items); }
    h.recallT = recall ? gameT + recall / 10 : 0; h.spellCd = gameT + spell / 10;
    if (alive && !h.alive) { // respawned at the fountain
      h.alive = true; h.x = h.tx ?? FOUNT[h.team].x; h.z = h.tz ?? FOUNT[h.team].z; h.poison = null; h.target = null; // where the host put it: the fountain, or where a Phoenix Feather raised it
      if (h.mesh) h.mesh.visible = true; ringFx(h.x, h.z, 4, TEAM_COL[h.team], .8);
      if (h === player) announce(t('respawned'), '#7dff8a');
    }
    if (!alive) h.deadUntil = gameT + dead / 10;
  },
  // a unit that appeared on the host: build its local twin
  guestSpawn(d) {
    const [id, kind] = d; if (NET.byId.has(id)) return;
    let u = null;
    if (kind === 'c') {
      const [, , type, team, maxHp, lane, sup] = d;
      const st = RULE.creep[sup ? (type === 'ranged' ? 'sranged' : 'smelee') : type] || RULE.creep.melee;
      u = spawnUnit({ kind: 'creep', ctype: type, sup: !!sup, team, lane, x: 0, z: 0, r: st.r, hp: maxHp, maxHp, range: st.range, atkCd: st.atkCd, speed: RULE.creepSpeed, siege: type === 'siege', name: tr('creep') }, creepModel(type, team));
      if (sup && u.mesh) u.mesh.scale.multiplyScalar(1.18);
      if (!NET.wave) { NET.wave = 1; announce(t('creeps_out'), '#fff'); Snd.play('horn'); }
    } else if (kind === 'n' || kind === 'b') {
      const c = CAMPS[d[2]]; if (!c) return;
      const first = kind === 'b' ? id : id - d[3];
      if (c._gen !== first) { // a new generation of this camp: clear the old one and build it again
        const old = c.units || [];
        for (const o of old) { if (o.mesh) scene.remove(o.mesh); NET.byId.delete(o.nid); }
        units = units.filter(o => !old.includes(o));
        c._gen = first; spawnCamp(c);
      }
      u = kind === 'b' ? c.units[0] : c.units[d[3]];
      if (u && kind === 'b') u.maxHp = d[3];
    }
    else if (kind === 'p') {
      const [, , type, team, maxHp, hid] = d, P = PET[type]; if (!P || !HEROES[hid]) return;
      u = spawnUnit({ kind: 'pet', ptype: type, hid, team, x: 0, z: 0, r: P.r, hp: maxHp, maxHp, range: type === 'clone' ? HEROES[hid].range : P.range, speed: P.speed, ctype: P.range > 4 ? 'ranged' : 'melee', lifeUntil: 1e9, name: HEROES[hid].name }, petModel(type, team, hid));
    }
    if (!u) return;
    u.nid = id; u._fresh = true; u._seen = performance.now(); NET.byId.set(id, u);
  },
  guestEvent(e) {
    const U = id => NET.byId.get(id);
    if (e[0] === 'a') { const s = U(e[1]), tg = U(e[2]); if (s && tg && s.alive) this.showAttack(s, tg); }
    else if (e[0] === 'c') { const h = U(e[1]); if (h && h.alive) this.showCast(h, e[2], e[3], e[4]); }
    else if (e[0] === 'k') { const u = U(e[1]); if (u && u.alive) kill(u, U(e[2]) || null); }
    else if (e[0] === 'bf') Ctl.boltFx(e[1], e[2]);
    else if (e[0] === 'hl') { const h = U(e[1]); if (h) { burst(h.x, 1.4, h.z, 0x7dff8a, 18, 5, .8); discFx(h.x, h.z, 12, 0x7dff8a, .6, .18); Snd.play('heal', h); } }
    else if (e[0] === 'iu') showItemUse(U(e[1]), e[2]);
    else if (e[0] === 'na') campFx(U(e[1]), e[2], U(e[3]));
    else if (e[0] === 'gl') glyphFx(e[1]);
    else if (e[0] === 'rn') runePut(e[1], e[2]);
    else if (e[0] === 'rg') { runeGone(e[1]); const h = U(e[2]); if (h && RUNE[e[3]]) runeFx(h, e[3]); }
    else if (e[0] === 'bl') { const h = U(e[1]); if (h) { burst(h.x, 1.5, h.z, TEAM_COL[h.team], 18, 6, .5); Snd.play('whoosh', h); } }
  },
  showAttack(u, tg) {
    u.face = Math.atan2(tg.x - u.x, tg.z - u.z); u.atkAnim = .28;
    if (u.range > 4) {
      const col = u.kind === 'hero' ? HEROES[u.hid].proj : u.team === 2 ? 0xff7a5a : u.kind === 'fount' ? 0xffffff : TEAM_COL[u.team];
      homing(u, tg, 0, col, u.kind === 'tower' || u.kind === 'fount' ? 40 : 32, 'phys', u.kind === 'tower' ? .55 : u.siege ? .5 : .3);
      if (u.kind === 'hero' || u.kind === 'tower') Snd.play('shoot', u);
    } else { sparks(tg.x, 1.6, tg.z, 0xfff0c0, 4); if (u.kind === 'hero') Snd.play('hit', u); }
  },
  // the same ability effects as on the host; damage and other outcomes are switched off here
  showCast(h, i, tx, tz) {
    const L = Math.max(1, abLevel(h, i)), a = abOf(h)[i];
    let dx = tx - h.x, dz = tz - h.z, dd = Math.hypot(dx, dz);
    if (dd < .01) { dx = Math.sin(h.face); dz = Math.cos(h.face); dd = 0; } else { dx /= dd; dz /= dd; }
    if (a.aim === 'point' && dd > a.range) { tx = h.x + dx * a.range; tz = h.z + dz * a.range; dd = a.range; }
    const mana = h.mana, cds = h.cds.slice();
    h.face = Math.atan2(dx, dz); h.atkAnim = .3; h.castIdx = i; h.castAt = gameT;
    try { ABIL[h.hid][i](h, L, dx, dz, dd, tx, tz); } catch (er) { }
    h.mana = mana; h.cds = cds; h.dash = null;
  },
};

// host side: what a friend's hero does between their commands (joystick, auto-attack, recall)
function remoteControl(h, dt) {
  if (h.recallT) {
    const R = h.rc;
    if (!R || Math.hypot(h.x - R.x, h.z - R.z) > .8 || h.hp < R.hp - .5 || (h.castAt || 0) !== R.cast || h.target || h.joy) h.recallT = 0;
    else if (gameT >= h.recallT) { const f = FOUNT[h.team]; burst(h.x, 1.5, h.z, 0x9fd8ff, 30, 8, .7); h.x = f.x + rand(-2.5, 2.5); h.z = f.z + rand(-2.5, 2.5); stopMove(h); h.recallT = 0; ringFx(h.x, h.z, 4, 0x9fd8ff, .7); }
    else { R.hp = h.hp; return; }
  }
  const j = h.joy;
  if (j) { h.target = null; h.amove = null; h.hold = false; const a = joySteer(h, Math.atan2(j[0], -j[1])); h.path = [{ x: h.x + Math.sin(a) * 3, z: h.z + Math.cos(a) * 3 }]; h.goal = h.path[0]; h.idle = true; return; }
  if (amoveTick(h)) return;
  if (!h.path) h.idle = true;
  if (!h.target && !h.path && h.idle && !h.tp) idleAcquire(h);
}
