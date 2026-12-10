---
name: game-studio-review
description: >
  A one-session "game studio" review for Play Rush games: before a new game (or a big update)
  is pushed, run it through the studio roles in order — creative director, game designer,
  systems/economy designer, level designer, art director, sound designer, UX, QA lead and
  performance analyst — each with a short pass/fail checklist, then fix every FAIL. Adapted
  from Donchitos/Claude-Code-Game-Studios (49 agents, MIT) for our autonomous single-file web
  workflow. Use in the daily new-game task, when designing a game, and when the owner says a
  game is low quality. Not a replacement for testing (webapp-testing) or juice (impact-recipe-web).
---

# Game studio review (autonomous)

The source framework is interactive (every agent asks before writing). Play Rush is not:
the daily task designs, builds, tests and pushes alone. So the roles below are **review
passes you run yourself**, in this order, writing a short report. Every FAIL is fixed before
the push. Role details (frameworks, formats) are in `references/roles/*.md` — read them for
depth, but ignore their "ask the user / May I write" protocol and their `design/`, `production/`
folder conventions.

## 0. Before building (design brief, ~5 min)
Write in `research/trends.md` under the game's entry:
- **Core fantasy** (what the player gets to BE/DO) and the **hook**: "It's like X, AND ALSO Y" —
  if "and also" isn't exciting, change the idea.
- **Top 2 MDA aesthetics** (Sensation, Fantasy, Narrative, Challenge, Fellowship, Discovery,
  Expression, Submission).
- **3 pillars** (falsifiable) + **anti-pillars**. Always: "NOT childish/pastel", "NOT a one-mechanic
  endless slider", "NO gore".
- **Loops**: 30-second action that is fun alone → 5–15 min goal/reward (level, run, upgrade) →
  session reason to return (unlocks, daily mission, best score, chapter).

## 1. Review passes (after the build, before the push)
| Role | PASS only if |
|------|--------------|
| Creative director | the first 10 s show the hook; the game matches the pillars; nothing feels baby-cute |
| Game designer | ≥2 mechanics that interact; real choices (no option that always wins); the player understands the rules without text walls (SDT: autonomy, competence) |
| Systems / economy | every currency has faucets AND sinks; progression has a formula with worked values (level 1, 5, 10, end); the `?debug` sim shows win rates inside the target (e.g. first level 80–95 %, later 30–60 %) |
| Level designer | difficulty ramps with rest beats; every level/room has one new element or twist; no dead time > 5 s |
| Art director | one palette, readable silhouettes, the player's eye goes to the action first; no pixel look; cover is clean |
| Sound designer | every action has a sound; repeated sounds vary in pitch ±10 %; concurrency is capped; music has calm/intense states; mute works |
| UX | boot → playing in ≤2 taps; fail → retry in 1 tap; thumb-reachable controls; nothing under the notch or Telegram header; text ≥ 12 px |
| QA lead | 0 page errors; no S1 (crash, soft-lock, lost progress) or S2 (main feature broken) bugs; save/load and the hub card work |
| Performance | ~60 fps on iPhone 13 and 360×640 profiles; ≤100 draw calls; no growth in particle/mesh counts over a 3-minute run |

Severity scale (from qa-lead): **S1** crash/blocker/data loss → never push; **S2** major feature
broken → never push; **S3** degraded with a workaround → fix if time allows; **S4** cosmetic → note it.

## 2. Report (keep it short, in the commit or trends note)
```
Studio review — <game>: CD PASS · GD PASS · ECON PASS (sim 88% / 41%) · LVL PASS · ART PASS ·
SFX PASS · UX PASS · QA PASS (0 errors, 0 S1/S2) · PERF PASS (58 / 61 fps)
Fixed during review: <list>
```

## Other repos from the same reel (not installed, and why)
- `Natfii/UnrealClaude`: an Unreal Engine 5.7 editor plugin. We don't use Unreal.
- `Coding-Solo/godot-mcp`: runs Godot projects and reads errors. Our version of this loop is
  Playwright + `?debug` (run, read page errors, fix, run again).
- `ace-step/ACE-Step-1.5`: a music-generation model. It needs a GPU; our games make music
  procedurally with WebAudio.
- `NVIDIA/Audio2Face-3D`: lip-sync from voice. Needs a GPU and is not needed for our games.

`references/web-engine/` holds the source repo's web notes (three.js, Phaser, PixiJS, current best
practices, verified 2026-10). Note: our games use the three.js **r158** global build in
`shared/three.min.js`, so newer-API notes there apply only to a future upgrade.

License: MIT (see LICENSE), © 2026 Donchitos.
