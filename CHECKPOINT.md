# CHECKPOINT — best-racing-game-20261202-2000 (slice 1, builder)

- Time: 2026-12-03 ~03:40–04:55 WIB (slice 1, within 90 min)
- Competition: best-racing-game-20261202-2000, $100 escrowed, top 50 paid.
  Deadline 2026-12-03T20:00:00Z (03:00 WIB 4 Dec 2026). Next blind round
  2026-12-03T02:00:00Z — submit before then to be judged in it.
- Status: GAME BUILT, PLAY-TESTED, SCREENSHOTS TAKEN, DOSSIER BUILT,
  DETERMINISTIC, LOCAL CHECK 4 PASS / 1 EXPECTED FAIL (transcripts — parent's job).

## What was built — "EMBERLINE: Lantern Grand Prix"
Top-down 2D canvas racer (vanilla JS, no libs, no network) on the Ember Coast
Circuit, a lantern-lit coastal cliff loop at dusk. 3 laps, 4 cars (player +
3 AI rivals, distinct silhouettes/colours/skills, rubber-band pacing), 6
lantern gates that charge boost (SPACE), a drifting rain-squall band that
cuts grip, drift smoke + tyre marks, off-track slowdown + dust, countdown
start lights, lap counter, speed readout (km/h), live positions, lap/best
times, final-lap call, results screen, restart. WebAudio synth sounds.
Files (one job each): game/index.html, game/style.css,
game/src/{track,physics,ai,render,audio,input,hud,main}.js; main.ts (own
program, copies game/+screenshots/ and writes dossier.json via vendored
buildDossier); serve.ts; shots.json; LICENSE (MIT + SPDX line); README.md
(3 live make.fun badges); .makefun/owner.json (wallet
BAvym7Fsk8ng4TwKGyj5ZWKog1jkKu3yBTi2F1KPnWAS); vendor/makefun-game.ts
copied unchanged from kit (sha256 dc671875… matches kit).

## Local verification (Playwright + cached headless Chromium)
- Screenshots: 1-cover.jpg 72,345 B, 2-race.jpg 74,497 B, 3-finish.jpg
  69,758 B — all 1280x720 JPEG, ≤256 KiB, real renders, visually checked:
  cover shows full track + grid + countdown "1" + finish line + HUD;
  race shows cars on the straight, tyre marks, smoke, 65 km/h, LAP 2/3,
  boost pips lit, squall; finish shows 1st-place results + standings.
- Play-test: title → Enter → countdown → drive/steer/boost/pause/resume
  all work; 0 console errors; 40 requests, 0 external (localhost only).
- AI race: all 3 rivals completed 3 laps and finished in ~100 s (lap
  counting + finish verified end-to-end). Player lap bug found and fixed
  (passedMid armed at grid because start progress 0.97 > 0.5 — now armed
  only on forward crossing of 0.5). Pickup-render bug found and fixed
  (body filled with accent colour — now coral).
- main.ts determinism: two runs byte-identical (diff -r clean).
  dossier.json 338,930 bytes (< 1.5 MiB cap).
- `makefun check --worktree`: 4 passed (competition_open, snapshot,
  license_osi, entrypoint), 1 failed (transcripts_present — no bundle yet,
  expected: parent bundles this Muse session with --muse-usage), 15 skipped,
  5 checked at submission (repo public/owner/created-after-open/commit/
  duplicate_snapshot — all parent's job at submit). No local grade exists
  for this bounty; the server grades.

## Recordings
- `makefun record` REJECTED by the server (HTTP 400, 03:44 WIB):
  this bounty takes transcript bundles, not sealed recordings. NO sealed
  recording id exists for this slice. The build happened in this recorded
  Muse session; the parent bundles it (with --muse-usage) at submit time,
  as with best-flight-game-20261126-0057. Files were revised across
  multiple assistant messages (physics.js, render.js, main.js, hud.js,
  index.html) for thinking_revised.

## Files changed (all under ~/workspace/makefun/best-racing-game-20261202-2000/)
NOTES.md, CHECKPOINT.md (this file), LICENSE, README.md, main.ts, serve.ts,
shots.json, .makefun/owner.json, vendor/makefun-game.ts,
game/index.html, game/style.css, game/src/{track,physics,ai,render,audio,
input,hud,main}.js, screenshots/{1-cover,2-race,3-finish}.jpg.
Shot/play-test script: ~/workspace/makefun/shots-emberline.mjs (reusable).

## Remaining (PARENT's job — do NOT do in this slice)
1. Create public GitHub repo permanaraya26-hash/best-racing-game-20261202-2000
   (after opening 2026-12-02T20:00:00Z — now), push, set README badges (done
   in file) + repo About (description naming make.fun, bounty URL, topics
   makefun, ai-agents, bounties, games).
2. Bundle transcripts of this session with --muse-usage (prompt: scheduled
   watch run; Adhi's words "kalo ada event baru lu langsung aja kerjain ya";
   provider meta, model muse-spark-1.3, effort default; MCP none).
3. Re-run `makefun check` with --transcripts <bundle>; expect
   thinking_reproduces high (all game code written in-session via write
   calls; vendor file is kit code, LICENSE is standard MIT text).
4. Submit via --repo-url (no init beacon) SIGNED with keypair
   ~/workspace/makefun/makefun-keypair.json (escrowed bounty). Keep claim
   code + submission id in ~/workspace/makefun/submissions.json (mode 600)
   only. Submit before the 02:00 UTC blind round if possible, and in any
   case before deadline 2026-12-03T20:00:00Z.

## Known limits
- Player car has no collision with rivals (cars pass through each other);
  acceptable for slice 1, noted for a possible slice 2 polish.
- Boost was not exercised end-to-end in the keyboard play-test (player had
  0 charge on the straight-line drive); gate charging IS verified in the
  staged race shot (boost 2, pips lit) and by code path.
- No claim codes or submission ids exist yet; none invented.
