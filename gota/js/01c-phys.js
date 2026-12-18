'use strict';
// ===== unit physics and orders, shared by every mode =====
// Read off the data tables of a classic real-time-strategy engine (its unit, weapon and camera tables) and turned
// into our scale: a hero there walks about 300 units a second, ours 9.6, so one of our units is about 31 of its.
// What it gives every unit, in the main match and in the mini modes alike:
//   - turning at a set rate, walking forward only once it faces within 60 degrees of its way;
//   - an attack that winds up (damage point), lands, then recovers (backswing); a fresh order before the damage
//     point cancels it and frees the attack again, a target that steps back a little is still hit;
//   - a spell that waits until its caster faces the aim, then a short cast point before it takes effect;
//   - missiles that fly in a low arc;
//   - day and night: an 8-minute day, shorter sight at night;
//   - Shift + an order queues it after the ones already given.
// A mode switches parts off through its MODE_DEF entry (phys: { dayNight: false }).
const PHYS = {
  W: 31,                 // classic units per unit of ours
  turnSec: .03,          // turn rate r means r radians every .03 s
  propWin: 60 * Math.PI / 180,   // walks forward only when facing within this of its way
  faceHalf: .5,          // radians: must face this close to the target before an attack or spell starts
  rngBuf: 3,             // a winding-up attack still lands if the target stepped this far past its range
  arc: .15,              // missile arc: peak height as a share of the flight
  castPt: .3,            // default spell cast point, seconds (a blink .1, a spell on oneself .2)
  dayLen: 480, dawn: 6, dusk: 18, startHour: 8,
  // seconds of wind-up (pt) and recovery (bk) at attack speed 1, and turn rate, by kind of unit
  feel: {
    heroMelee: { pt: .4, bk: .6, turn: .5 }, heroRanged: { pt: .4, bk: .7, turn: .5 },
    creepMelee: { pt: .45, bk: .5, turn: .6 }, creepRanged: { pt: .35, bk: .65, turn: .6 },
    neutral: { pt: .45, bk: .55, turn: .5 }, pet: { pt: .4, bk: .5, turn: .6 }, tower: { pt: .25, bk: .35, turn: 0 },
  },
  // night sight as a share of day sight: the classic tables give about .45, ours is softer (.6) because our day sight is already short
  nightSight: { hero: .6, creep: .6, pet: .6, ward: 1, tower: 1, bld: 1, base: 1 },
  shift: false, draining: false, dt: 1 / 60,
  modeDef() { return typeof Modes !== 'undefined' && Modes.on && Modes.def && Modes.def.phys || null; },
  on(part) { const d = this.modeDef(); return !d || d[part] !== false; },
  castPtOf(a) { const d = this.modeDef(); return a.castPt ?? (d && typeof d.castPt === 'number' ? d.castPt : a.aim === 'blink' ? .1 : a.aim === 'self' || a.aim === 'tp' ? .2 : this.castPt); },
  feelOf(u) {
    if (u.feel) return u.feel;
    const F = this.feel, ranged = u.range > 4;
    let f = u.isBld || u.kind === 'tower' || u.kind === 'fount' ? F.tower : u.kind === 'hero' ? (ranged ? F.heroRanged : F.heroMelee)
      : u.kind === 'creep' ? (ranged ? F.creepRanged : F.creepMelee) : u.kind === 'neutral' ? F.neutral : F.pet;
    const d = u.kind === 'hero' && HEROES[u.hid];
    if (d && (d.atkPt || d.atkBack || d.turn)) f = Object.assign({}, f, d.atkPt ? { pt: d.atkPt } : {}, d.atkBack ? { bk: d.atkBack } : {}, d.turn ? { turn: d.turn } : {});
    return u.feel = f;
  },
  // turn u toward angle a at its turn rate; true once it faces within `within` radians
  turn(u, a, within = this.faceHalf) {
    const f = this.feelOf(u);
    let d = a - u.face; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832;
    if (!f.turn || !this.on('turn')) { u.face = a; return true; }
    const st = f.turn / this.turnSec * Math.max(this.dt, 0);
    u.face += Math.abs(d) <= st ? d : Math.sign(d) * st;
    return Math.abs(d) - Math.min(Math.abs(d), st) <= within;
  },
  faceTo(u, x, z) { return this.turn(u, Math.atan2(x - u.x, z - u.z)); },
  // ---- attacks ----
  // starts the swing when u faces t and its attack is ready; the hit itself comes from tick()
  attack(u, t) {
    if (u.swing) return;
    if (!this.faceTo(u, t.x, t.z) || u.atkT > 0) return;
    const f = this.feelOf(u), sp = asMult(u), cd = u.atkCd / sp;
    let pt = f.pt / sp, bk = f.bk / sp; const k = Math.min(1, cd * .95 / (pt + bk)); pt *= k; bk *= k;
    u.atkT = cd; u.atkAnim = .28; u.swingDur = pt + bk;
    u.swing = { t, hitAt: gameT + pt, endAt: gameT + pt + bk, hit: false };
  },
  // a new order, a step, a stun: before the damage point the swing is lost and the attack is ready again at once
  cancel(u) { const s = u.swing; if (!s) return; if (!s.hit) u.atkT = 0; u.swing = null; },
  // ---- spells ----
  cast(h, i, tx, tz, a) {
    if (h.cast) return false;
    h.cast = { i, tx, tz, a, start: 0, pt: this.castPtOf(a), foe: a.need === 'foe' || a.aim === 'foe' ? pickFoe(h, tx, tz, 5) : null };
    h.path = null; h.goal = null;
    return true;
  },
  // ---- every unit, every frame, before it acts ----
  tick(u) {
    const s = u.swing;
    if (s) {
      const t = s.t;
      if (!s.hit) {
        if (u.stunned() || !t.alive || !inRange(u, t, this.rngBuf)) { this.cancel(u); }
        else if (gameT >= s.hitAt) { s.hit = true; u.face = Math.atan2(t.x - u.x, t.z - u.z); attackLands(u, t); }
      }
      if (u.swing && gameT >= s.endAt) u.swing = null;
    }
    const c = u.cast;
    if (c) {
      if (!u.alive || u.stunned() || silenced(u) || over) { u.cast = null; return; }
      if (c.foe && c.foe.alive) { c.tx = c.foe.x; c.tz = c.foe.z; }   // a spell on a unit follows it while the caster winds up
      if (!c.start) {
        const noFace = c.a.aim === 'self' || c.a.aim === 'tp' || Math.hypot(c.tx - u.x, c.tz - u.z) < .3;
        if (!noFace && !this.faceTo(u, c.tx, c.tz)) return;
        c.start = gameT; u.castIdx = c.i; u.castAt = gameT; u.atkAnim = .3;
      }
      if (gameT >= c.start + c.pt) { u.cast = null; castNow(u, c.i, c.tx, c.tz, true); }
    }
  },
  busy(u) { return !!u.cast; },
  // ---- missiles: the height of the arc above the straight line, k = share of the flight done ----
  arcY(p, dd) { if (!p.d0) return 0; const k = clamp(1 - dd / p.d0, 0, 1); return p.d0 * this.arc * 4 * k * (1 - k); },
  // ---- day and night ----
  hour() { return (this.startHour + gameT / this.dayLen * 24) % 24; },
  // 0 at full day, 1 at full night, with an hour of dusk and of dawn between
  night() {
    if (!this.on('dayNight')) return 0;
    const h = this.hour();
    if (h >= this.dusk && h < this.dusk + 1) return h - this.dusk;
    if (h >= this.dawn - 1 && h < this.dawn) return this.dawn - h;
    return h >= this.dusk || h < this.dawn ? 1 : 0;
  },
  sight(u, r) {
    const n = this.night(); if (!n) return r;
    const kind = u.kind === 'hero' || u.kind === 'creep' || u.kind === 'pet' || u.kind === 'ward' ? u.kind : u.isBld ? 'bld' : 'tower';
    // never shorter than what the unit can hit, plus a little: a bow must see what it shoots at
    const k = this.nightSight[kind] ?? 1, rr = r * lerp(1, k, n);
    return Math.max(rr, Math.min(r, (u.range || 0) + 3));
  },
  // ---- orders queued with Shift ----
  queue(h, o) { if (!this.shift || this.draining || !h || !h.isPlayer || HEADLESS) return false; (h.orders || (h.orders = [])).push(o); return true; },
  // a fresh order (not one taken from the queue): forget the queue, drop a spell still winding up and a swing not landed yet
  drop(h, keepSwing) { if (!this.draining) h.orders = null; h.cast = null; if (!keepSwing) this.cancel(h); },
  idle(h) { return !h.path && (!h.target || h.target === h.autoT) && !h.amove && !h.cast && !(h.swing && !h.swing.hit); },
  next(h) {
    if (!h.orders || !h.orders.length || !this.idle(h)) return;
    const o = h.orders.shift(); this.draining = true;
    try {
      if (o.k === 'move') playerMove(o.x, o.z); else if (o.k === 'amove') playerAmove(o.x, o.z);
      else if (o.k === 'atk') { if (validTarget(h, o.t)) playerAttack(o.t); } else if (o.k === 'cast') castAbility(h, o.i, o.x, o.z);
    } finally { this.draining = false; }
  },
};
if (!HEADLESS) {
  addEventListener('keydown', e => { if (e.key === 'Shift') PHYS.shift = true; });
  addEventListener('keyup', e => { if (e.key === 'Shift') PHYS.shift = false; });
  addEventListener('blur', () => { PHYS.shift = false; });
}
