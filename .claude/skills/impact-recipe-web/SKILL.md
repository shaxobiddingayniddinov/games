---
name: impact-recipe-web
description: >
  Step-by-step recipes that turn a flat attack into a punchy one, with tested three.js code:
  the 8-step MAGIC ATTACK (charge, core, trail, burst, reaction, sound, aftermath, damage
  numbers, then burn to ashes) and the 7-step GUNFIRE (muzzle flash + gun kick, tracer bullets
  with spread, hit flash/squash/knockback, recoil + camera kick, shells and splats on the floor,
  crack-whiz-thud-ping sounds, freeze then throw the body). Learned from two "how to make it
  feel good" reels. Use for every new attack, weapon, spell or hit in a Play Rush game, and when
  the owner says an attack "feels like nothing". Not for UI button feel (emil-design-eng) or
  general shake/hit-stop theory (game-feel).
---

# Impact recipes (three.js)

Same attack, same damage. Without these steps it "feels like nothing"; with them it
"feels like magic / like thunder". Apply ALL steps to the main attack of every game.

## Magic attack: 8 steps
| # | Step | What the player sees/hears | Numbers that work |
|---|------|----------------------------|-------------------|
| 1 | Charge | sparks pulled INTO the hand, glow grows | 0.3–0.5 s, particles live 0.2 s |
| 2 | Core | hot ball that swells on the way, pulses | scale 0.55→1.5, pulse ±8 % at 38 rad/s |
| 3 | Trail | flame tongues streaming behind | 2–3 particles per frame, life 0.15–0.3 s |
| 4 | Burst | white flash + sparks spraying THROUGH the target | flash 0.1 s, 10 sparks (18 on crit) |
| 5 | Reaction | target flashes white and flinches | emissive→white, squash 20 %, push 0.15 m, 0.15 s |
| 6 | Sound | whoosh on cast, boom on impact | pitch ±10 % every time |
| 7 | Aftermath | target keeps burning, then dies down; HP bar shows a white "ghost" chunk that drains after 0.35 s | embers 1–1.5 s |
| 8 | Numbers | small and punchy, crits bigger + "CRIT!" + shake | 15 px / 26 px, pop 0.1 s, life 0.9 s |
| ☠ | Death | flash, squash, sink, ember column, scorch mark on the floor | 0.5 s (boss 1.2 s), scorch fades in 2 s |

## Gunfire: 7 steps
| # | Step | What | Numbers |
|---|------|------|---------|
| 1 | Shot | gun kicks back + barrel flash ON THE SAME FRAME as the tap | flash 0.05 s, kick 0.12 m |
| 2 | Bullets | spread, glowing stretched tracer (not a dot), sparks on impact | spread ±0.05 rad, tracer 0.9 m, 40 m/s |
| 3 | Hit | flash, squash, knock back | reuse `K.react` |
| 4 | Recoil | push the hero, kick the camera | hero 0.1–0.18 m, camera trauma 0.35 |
| 5 | Mess | shells bounce and stay; splats stay on the floor | ring buffers: 80 shells, 40 splats |
| 6 | Sound | crack (shot), whiz (bullet), thud (hit), ping (shell) | few synths, pitch nudged ±10 % |
| 7 | Kill | freeze ~80 ms, then throw the body; it stays lying | the last bullet hits hardest |

Content rule (12+, clean): **no blood**. Splats use the enemy's own goo/energy colour
(purple slime, blue sparks, oil), never red gore.

## Code
`references/impact.js` (tested in Chromium, 0 errors) — copy into the game's `<script>`:
```js
const K = createImpactKit(scene, camera);          // additive sprite pool, WebAudio synth sounds
K.charge(handPos, 0xff8a2a, k);                    // each frame while charging
K.fire(handPos, targetPos, { color: 0xff7a1f, speed: 8, onHit(S) {
  K.react(target, dirX, dirZ); K.number(x, 1.9, z, dmg, crit);
  hp <= 0 ? K.ashes(target, respawn) : K.burn(target, 1.4);
}});
const Gk = addGunKit(K);
Gk.muzzle(gun, muzzlePos, dx, dz); Gk.recoil(hero, dx, dz); Gk.shell(gun.position, dx, dz);
Gk.bullet(muzzlePos, target.position, { spread: .05, onHit(B, ux, uz) { K.react(target, ux, uz); Gk.splat(x, z, 0x7a5cff); }});
Gk.kill(target, ux, uz);
// per frame:
dt = Gk.timeScale(dt);  game(dt);  K.update(dt);
camera.position.copy(base); Gk.applyCamera(camera); renderer.render(scene, camera);
K.drawNumbers(hudCtx, innerWidth, innerHeight);
```
`references/demo.html` shows both recipes (buttons Cast / Crit / Gun, "plain" checkbox for the
before/after). Open from the repo root server: `/.claude/skills/impact-recipe-web/references/demo.html`.

## Rules
- `K.react` drives the mesh's scale and adds a position offset on top of the game's own movement.
  If the game also animates scale, wrap the model in a Group and react on the inner mesh.
- Emissive flash needs Lambert/Standard materials; for MeshBasic use a white glow sprite instead.
- Budget: one sprite pool (≤500) for everything. With many projectiles, lower trail density
  (Riftbow: 2 particles/step when ≤6 arrows, 1 when more, every 60 ms when >14).
- Real example: `riftbow/` (bow version: charge particles, pulsing arrow core, dotted trail,
  through-sparks, flinch, ghost HP bars, CRIT! numbers, ash death with scorch marks).
