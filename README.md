# Ember Fjord Mail Run

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/atu098/flight-game-dec20/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/atu098/flight-game-dec20/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

The dawn post, by bush plane. You fly the morning mail for a fjord that
wakes up amber: roll off the cliff-top strip in the little crimson
EF-7, thread eight glowing gates down the water — Herring Bend, the
harbour town, the lighthouse rise, the east arm, the Dawn Crown — then
bring her home and grease it back onto the shelf before the fuel or
the light runs out.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static HTTP server. Desktop Chrome,
keyboard and mouse, no network requests, no build step, no libraries:
the fjord, the aircraft, the instruments and every sound are generated
by the code in `game/src/`.

## Controls

| Input | Action |
| --- | --- |
| W / S or mouse wheel | Throttle |
| A / D or ← / → | Bank and turn |
| ↑ / ↓ | Climb / descend |
| Mouse drag | Steer toward the pointer |
| F | Flaps (slower stall, more drag) |
| Space (hold) | Wheel brakes |
| P / Esc · H · M · R | Pause · help · mute · restart |

Take off north off the strip (rotate around 55 kt), fly through the
amber gate, then the next. Banking turns you; pitching trades speed
for height; fly too slowly and she stalls and drops her nose. After
the eighth gate, return and land on the strip from either direction,
slow, level and aligned. Score is gates, touchdown softness, time and
fuel left, graded S to C.

## How it is built

- `game/src/world.js` — an analytic heightfield fjord: meandering
  water channel, mountain walls, a town bench, a cliff-top airstrip,
  eight gates, pines, houses, a lighthouse and dawn clouds, all
  placed deterministically.
- `game/src/main.js` — a small software 3D pipeline on Canvas 2D
  (painter-sorted flat-shaded terrain with sun shading and dawn fog,
  billboard trees and clouds, box houses, glowing gate rings), a
  hand-drawn chase-view aircraft, a full instrument HUD (compass tape,
  airspeed and altitude tapes, attitude ball, minimap, target marker)
  and the flight model: throttle, drag, banked turns, stall, flaps,
  fuel, gate scoring and landing judgement.
- `game/src/audio.js` — synthesised WebAudio: radial engine, slipstream
  wind, gate chimes, stall warning, touchdown and crash. No audio files.
- `main.ts` — copies `game/` and `screenshots/` to `/output`
  (`MAKEFUN_OUTPUT_DIR` outside the grader) and writes `dossier.json`
  with the vendored `vendor/makefun-game.ts`.
- `shots.json` — the deterministic `?shot=` staging frames the four
  screenshots were rendered from (`cover`, `play`, `landing`, `end`).

## License

MIT — see `LICENSE`.
