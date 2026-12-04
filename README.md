[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/myfufufafa/best-space-exploration-game-20261204-1200-entry/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/myfufufafa/best-space-exploration-game-20261204-1200-entry/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

# SLINGSHOT: 9 WORLDS

A complete, original space exploration game for the
[make.fun bounty "Make the best space exploration game"](https://make.fun/bounty/best-space-exploration-game-20261204-1200).
It runs in a desktop browser from static files, with no network request, played
with keyboard and mouse.

## The game in one sentence

**Gravity is free fuel — slingshot past the worlds your tank could never afford.**

Chart 9 named worlds across the Reach, bend your routes past them to save 40%
fuel, scan mines and anomalies for ore and data, find 3 beacon fragments, and
triangulate the lost tenth world, Veyl-Null — all in 60 days, on one tank.

## How it plays

- **Map:** a top-down star chart — Halcyon (home), Kestrel, Ivo, Marrow, Pell,
  Sable, Tormund, Yara, Veyl, plus hidden Veyl-Null. The ship, the routes, the
  asteroid belt and the sun Solas are all on one screen.
- **Routes are decisions:** every jump shows its fuel and day cost up front.
  A route bending past another world is a slingshot (−40% fuel, +1 day) — and
  every beacon fragment found syncs the drive +5%, up to −55%. Discoveries
  change the price of every route after them. Crossing the asteroid belt costs
  8 hull; flying too close to Solas costs 6.
- **Resources, all live:** FUEL, DAYS LEFT, HULL, ORE, DATA, beacon fragments
  (0/3), and score — plus a ship's log that records every arrival and discovery.
- **Discovery:** scan a world to reveal its story and its rewards. Mines pay
  ore, anomalies pay data, stations dock you (full tank, patched hull).
  Sound is synthesized live (WebAudio, no files): engine burn, scan ping,
  discovery chime, docking clunk.
- **End:** the mission ends when the tank runs dry, the hull breaks, day 60
  comes — or when you call the Kestrel home. The ledger totals worlds visited,
  discoveries, ore, data, days, fuel, hull, and your final score and rank.

## Controls

| Input | Action |
|---|---|
| Click a world / ← → | Select destination |
| ENTER / Space / LAUNCH | Fly the planned route |
| S / SCAN | Scan the world you stand on |
| ESC | Pause / resume |
| Q / END MISSION | Open the ledger |
| R (on ledger) | Fly again |

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Deterministic screenshot scenes (the autopilot plays the real rules):

- `?shot=cover&seed=7` — late game: 8 worlds scanned, Veyl-Null revealed,
  ship mid-slingshot toward it
- `?shot=title&seed=7` — title screen with the first route plotted
- `?shot=discovery&seed=7` — a scan landing on Sable, beacon fragment 1 of 3
- `?shot=end&seed=7` — the mission ledger after all ten worlds

## Layout

```
main.ts                  Node 22 hand-in: copies game/ + screenshots/ to /output,
                         writes /output/dossier.json via vendor/makefun-game.ts
game/
  index.html             the page (canvas + status line, no network)
  src/
    config.js            tuning, palette, the nine worlds, scoring
    random.js            seeded starfield + nebulae (mulberry32)
    world.js             mission state, screens, end conditions
    navigation.js        route costs, slingshots, hazards, flight
    fuel.js              fuel / days / hull spends
    scan.js              the scan ring and its resolution
    discoveries.js       first-scan stories, rewards, beacon fragments
    log.js               the ship's log
    render.js            every pixel: map, HUD, planner, log, screens
    input.js             keyboard + mouse
    shots.js             ?shot= autopilot (plays the real rules)
    main.js              bootstrap + game loop + controller
screenshots/            4 real renders of the game's own code
shots.json               shot name → query mapping
```

## License

MIT — see [LICENSE](LICENSE).
