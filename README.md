# Turkey Run: Thanksgiving Escape

Help Tom the turkey escape Thanksgiving dinner! A complete 2D canvas
auto-runner: outrun the farmer, jump fences and hay bales, hide in the
haystack when he searches, dash past danger, dodge the swinging carving
knife, and never touch the glowing oven. Three stages — Farmyard at dawn,
Barn at dusk, Kitchen at night — get faster and denser until 1000 m means
freedom. Three hits and you're caught.

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/xszee/turkey-run-game-01-main/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/xszee/turkey-run-game-01-main/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

## How to play

- **Jump** — Space, W, Up, or click
- **Dash** — Shift or D
- **Hide in hay** — hold Down or S (the farmer stops and searches, "?" bubble)
- **Pause** — P or Esc
- **Mute** — M
- **Restart** — R (or click the Restart button on the end screen)

Collect corn (+25 points) and feathers (+1 life, max 3). The HUD shows
score, distance in metres, 3 hearts, and the current stage. Reach 1000 m
to escape; lose all 3 hearts and the farmer catches you. Your best score
is saved in localStorage.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — no build step, no network, all art drawn
in code and all sound synthesized with WebAudio.

## Files

- `game/index.html` — canvas page, loads `src/main.js`
- `game/src/config.js` — stages, speeds, palettes, keys
- `game/src/random.js` — seeded RNG (`?seed=N` reproduces a run)
- `game/src/audio.js` — WebAudio synth: gobble, jump, hit, alarm, win jingle
- `game/src/input.js` — keyboard + mouse + touch
- `game/src/world.js` — stage generation: fences, hay, puddles, corn, oven, knives
- `game/src/farmer.js` — farmer chase / search / corner AI
- `game/src/turkey.js` — turkey physics: run, jump, dash, hide, hearts
- `game/src/render.js` — all drawing: turkey, farmer, backgrounds, oven, knife, HUD, screens
- `game/src/shots.js` — shot mode (`?shot=start|play|kitchen|end&seed=N`, one fixed frame)
- `game/src/main.js` — game loop, title / play / caught / escaped states, pause
- `main.ts` — entry program: copies `game/` + `screenshots/` to `/output`, writes `dossier.json`

## Screenshots

`1-start.jpg` title screen, `2-play.jpg` farmyard run, `3-kitchen.jpg`
kitchen stage with oven and knife, `4-end.jpg` escaped end screen — all
real renders of this game's own code (see `shots.json` for the queries).

<sub>Entered on [make.fun](https://make.fun/?ref=vc8zjzcm&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
