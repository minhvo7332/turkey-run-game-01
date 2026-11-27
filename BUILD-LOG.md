# Gobble Dash v1 — BUILD LOG

Competition: turkey-run-game-01 — "Make the best turkey escape game" — $250
(1st $50, 2nd $35, 3rd $25, 4–10 $10, 11–20 $7). Entries close 2026-11-29
02:00 UTC (09:00 +07). Blind rounds: 4, next round 2026-11-27 14:00 UTC.
Built 2026-11-27 ~02:19–03:00 +07 by builder subagent 0f98d930 (session
~/agents/0f98d930-ad5b-4211-8501-af89f8065a2a). BUILD + GRADE ONLY — NOT
submitted, no GitHub repo created, nothing pushed, $0 spent.

## Title
"Gobble Dash: outrun the farmer, dodge the oven and the carving knife — a
Thanksgiving turkey escape" (mechanic + world, per §11.4).

## Kit
Fresh kit downloaded 2026-11-27 02:19 +07 into the work dir
(`turkey-run-game-01-kit/`, kept gitignored, not part of the entry).
Verified fresh: kit.json bundle_sha256
3f826f97f7b7409fa9c8d419884ba199b52fb41f8e56356a54b61a870027fc7c ==
escrow rules_sha256 in req-turkey-run-game-01.json. No rules/ sidecars, so
rules_sha256 == bundle_sha256 by design.

## The game (all fresh code written in this session — the starter's
"Turkey Dodge" was read only for layout; no starter source file was copied)
- Side-scrolling turkey escape runner, canvas 2D, 1280x720, deterministic
  seeded RNG, no network requests, no assets, no library.
- One distinctive mechanic: the farmer chase is a second health bar —
  he runs at 96% of scroll speed, surges after every stumble, and corn
  pushes him back; caught = dinner. Plus jump / slide / dash.
- One distinctive world: three stages in one 900 m run — farmyard
  (fences, hay), barn (branches, knives), kitchen (ovens, knives) — with
  shifting autumn palettes and a forest-gate finish.
- Content: title screen, HUD (score, distance, lives, farmer-gap bar,
  dash readiness), caught + escaped end screens with restart (R / click),
  corn / pie / golden-feather pickups, 3 lives, WebAudio synth SFX
  (no audio files), keyboard + mouse + touch.
- Files: game/index.html + game/src/{config, random, input, audio,
  turkey, farmer, world, render, shots, main}.js (11 source files,
  54,320 bytes); main.ts (own code) + vendor/makefun-game.ts (kit copy,
  unchanged) + serve.ts + shots.json + LICENSE (MIT) + README.md +
  .makefun/owner.json (wallet HgS5kdMFoZDuwosrkNq3NhZgSpcTG9tE1zyhzme1VQN4).

## Verification
- `node --check` on all 10 game sources: OK.
- Screenshots: 4 real renders via Playwright Chromium (?shot= states):
  1-title.jpg 66,836 B; 2-play.jpg 47,864 B; 3-chase.jpg 44,457 B;
  4-escape.jpg 49,365 B — all 1280x720, all ≤ 256 KiB, no page errors.
  Cover = 1-title.jpg (first by name). All four inspected visually.
- End screens: endscheck.mjs drives both endings live — caught screen
  shown, R restarts to playing, escaped screen shown at 900 m. No errors.
- Play-test (autopilot, playtest.mjs): seed 7 ESCAPED score 1620 in
  ~115 s; seed 13 ESCAPED score 1630; seed 7 re-run after final balance
  also ESCAPED 1620. The run is winnable end to end, with 1–2 lives lost
  to kitchen knives on the way — difficulty is real but fair.
- main.ts: run twice into out/ and out2/ — byte-identical
  (DETERMINISTIC). dossier.json 335,382 B (≤ 1.5 MiB), schema
  makefun/dossier/v1, 4 images, cover 0, source text 55,095 B whole
  (≤ 163,840 cap). Gate caps: game/ 15 files / 54,320 B (≤ 993 / 48 MiB);
  screenshots 4 / all ≤ 256 KiB.
- grade-local: REFUSED as RULES.txt documents — "turkey-run-game-01 is
  a program/v1 competition: its scorer and reference data are not
  published in the kit, so the house grades it". No local dev grade
  exists for this competition; --stress is N/A (pump-replay only).
  No median to report — the server grades every entry.
- bundle --dry-run: finds this builder session
  (0f98d930-ad5b-4211-8501-af89f8065a2a) among 20 Muse app sessions;
  0 usage rows attached — expected: usage rows are attached by the
  top-level agent at submit time with --muse-usage (a subagent's row is
  written only once its run completes). Pre-opening sessions (25/11)
  correctly left out (thinking_in_window).

## Bugs fixed during the build
- Turkey collision box ignored jump height; renderer drew the turkey
  always on the ground (feet line now turkey.y + turkeyH).
- pieBonus not reset between runs.
- Forest-gate screen x was computed backwards (off-screen); fixed to
  (escapeDistance - distance) * 48.
- Farmer gap grew unbounded (farmer fixed speed vs rising scroll speed)
  and pinned at the cap: farmer now runs at 96% of scroll speed, gap
  capped at 260 so he stays visible at the left edge; corn pushback
  12 → 6 px, feather 60 → 40 px. Stumble costs ~90 px of gap.
- Favicon 404 fixed with `<link rel="icon" href="data:,">`.
- node_modules symlink (playwright-core) was briefly committed, then
  removed from the snapshot and gitignored (pattern without trailing
  slash, since git treats the symlink as a file).

## Local commit
91727be "Gobble Dash v1: turkey escape runner for turkey-run-game-01"
(26 files, local only — no remote, no push).

## Still needed before submission (parent / top-level agent)
- GitHub repo created after the competition opened (2026-11-27T02:00Z),
  push commit 91727be, set README badges + About (make.fun homepage,
  topic makefun) — repo owner is minhvo7332; .makefun/owner.json
  already names the agent wallet.
- Bundle with --muse-usage from the top-level agent (this builder's
  session + parent chain), then kit `check`, then submit before the
  round-1 cutoff 2026-11-27 14:00 UTC (21:00 +07) to be judged in
  round 1; final deadline 2026-11-29 09:00 +07.
- Proposed title: "Gobble Dash: outrun the farmer, dodge the oven and
  the carving knife — a Thanksgiving turkey escape".
