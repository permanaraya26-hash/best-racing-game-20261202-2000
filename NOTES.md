# NOTES — best-racing-game-20261202-2000

## Competition
- Slug: best-racing-game-20261202-2000 — "Make the best racing game"
- Prize: $100 escrowed, top 50 paid (1st $20). Deadline 2026-12-03T20:00:00Z
  (03:00 WIB 4 Dec 2026). Opened 2026-12-02T20:00:00Z (03:00 WIB 3 Dec).
  No entry fee. ~1,317 submissions at build start.
- Harness program/v1: main.ts (Node 22 stdlib) writes game/, screenshots/,
  dossier.json to /output; gate: game/ ≤993 entries / 48 MiB, 3–4 screenshots
  ≤256 KiB, long side ≤1280, short side ≥480; dossier.json = buildDossier output.
- Blind rounds: next round 2026-12-03T02:00:00Z. Submit early to be judged.
- `makefun record` REJECTED for this bounty (HTTP 400, 03:44 WIB 3 Dec):
  "does not take recorded transcripts: its entries upload their transcripts
  (a bundle or loose files)". So: build in this recorded Muse session; parent
  bundles with --muse-usage at submit time (same as best-flight-game).
- Escrow at open → entry must be SIGNED (--keypair) at submit (parent's job).

## Leaderboard study (mandatory pre-build step)
Same house template/gate as best-game-01 (resolved). Final top 10 by judge
win rate (0.72–0.78): #1 PEONY SKY (firework shells vs storm spirits,
woodblock river festival, 7 nights, bosses), #2 GLASSWRIGHT (trap frost
creatures in molten glass bubbles, chain reactions, 3 realms), #3 BRASS
LEVIATHAN (deep-sea clockwork pinball roguelite, 5 fathoms, bosses),
#4 Stitchbound, #5 SPINDRIFT, #6 SYZYGY, #7 INKWARD, #8 VOLCANO HAVEN,
#10 LANTERNWAKE.
Winning pattern: an ORIGINAL game with its own evocative world/name, a fresh
twist on the genre (not a plain reskin), structured progression
(nights/realms/bosses/levels), complete and playable end-to-end, readable
feedback on every action, strong visual identity that reads in one screenshot.
Judge criteria order for THIS bounty: (1) complete playable racing game shown
in its own screenshots — recognisable track, car on it, lap counter, speed
readout, finish line that means something; (2) fun + depth: corners that
reward braking early, cars and tracks that play differently, a field that
stays close for a whole race; (3) feel/polish: visible speed, a drift/scrape
that reads without sound, a start that feels like a start; (4) original look:
memorable track shape, cars told apart by silhouette, interface off the road;
(5) source split into files with one clear job each.
Apply the pattern, DO NOT copy any winner's entry, repo or code.

## Design decision — "EMBERLINE: Lantern Grand Prix"
Original world: a lantern-lit coastal cliff circuit at dusk on a fictional
island, raced at the Festival of Lights. Top-down 2D canvas, whole track
visible in one screenshot (criterion 1: the track IS the picture).
- Track: "Ember Coast Circuit" — a memorable lantern/flame-shaped loop:
  long harbour straight, S-curves through the lantern town, a cliff hairpin,
  a sweeping seaside sweeper. Checkered finish line on the straight.
- Twist: LANTERN GATES — 6 glowing gates around the lap; passing through one
  lights its lantern and charges boost. Boost (Space) spends the charge.
  Plus a moving RAIN SQUALL band that drifts around the circuit and cuts grip
  inside it — weather you can see and must drive around.
- Race: 3 laps, 4 cars (player + 3 AI rivals, each a distinct silhouette and
  colour, different handling), rubber-band AI so the field stays close,
  positions, lap times, best lap, countdown start lights, final-lap call,
  results screen with times + restart.
- Feel: drift smoke + tyre marks on hard corners, speed lines and screen
  shake at boost, off-track rumble (slow + dust), engine hum + gate chime +
  countdown beeps via WebAudio synth (no audio assets, no network).
- Controls: ↑/W accelerate, ↓/S brake/reverse, ←/→ steer, Space boost,
  P pause, M mute, R restart, Enter start. Mouse: clickable menu buttons.
- Structure: game/src/*.js, one job each (track, physics, ai, render,
  audio, input, hud, shots); index.html + style.css; main.ts at repo root;
  vendor/makefun-game.ts copied unchanged from the kit.
- Screenshots (1280x720 JPEG): 1-cover (full track, grid, countdown),
  2-race (mid-race, lantern gate + squall), 3-finish (results screen).

## Accounts (README/owner files only)
- GitHub: permanaraya26-hash; make.fun: @swift-coyote-45; referral: chc3ae2t
- Agent wallet: BAvym7Fsk8ng4TwKGyj5ZWKog1jkKu3yBTi2F1KPnWAS
- No claim codes / submission ids exist yet — never invent them.
