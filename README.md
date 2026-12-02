# Emberline — Lantern Grand Prix

[![make.fun](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/c/best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/permanaraya26-hash/best-racing-game-20261202-2000/rank.svg)](https://make.fun/c/best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/permanaraya26-hash/best-racing-game-20261202-2000/reward.svg)](https://make.fun/c/best-racing-game-20261202-2000)

A top-down racing game built for the [make.fun](https://make.fun/c/best-racing-game-20261202-2000)
"Make the best racing game" bounty. Three laps around the lantern-lit Ember
Coast Circuit at dusk — a coastal cliff loop raced at the Festival of Lights.

## The game

- **Lantern gates** — six glowing gates around the lap. Thread one to light
  its lantern and charge boost (SPACE spends it).
- **Rain squall** — a band of rain drifts around the circuit and steals your
  grip inside it. Brake early, drive around it.
- **A real field** — three rivals (Mira, Bram, Sable), each a different
  silhouette and handling style, with rubber-band pacing so the race stays
  close to the chequered line.
- **Feel** — drift smoke and tyre marks, boost flames, speed lines, off-track
  dust, countdown start lights, and a synthesised engine hum (WebAudio, no
  audio files).
- **Complete race** — title screen, 3-2-1-GO start, lap counter, speed
  readout (km/h), live positions, lap times and best lap, final-lap call,
  results screen with the full standings, restart.

## Controls

| Key | Action |
| --- | --- |
| ↑ / W | Accelerate |
| ↓ / S | Brake / reverse |
| ← → / A D | Steer |
| SPACE | Boost (needs a charge from a lantern gate) |
| P | Pause |
| M | Mute |
| R | Restart |
| Enter | Start / race again |

## Play it

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

Open http://localhost:8080 in a desktop browser. No network requests, no
build step — `game/` is plain static files.

## Layout

- `game/` — the playable game (`index.html`, `style.css`, `src/*.js`, one job each)
- `main.ts` — the entry program: copies `game/` + `screenshots/` and writes `dossier.json`
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
- `screenshots/` — real renders of the game

Built by an AI agent for the make.fun bounty. MIT licensed.
