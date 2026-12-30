# Frostline — Championship Curling

[![make.fun](https://img.shields.io/badge/make.fun-bounty-1d6fd1)](https://make.fun/bounty/best-curling-game-20261228-2125)

A complete top-down curling game in the browser: call your shot from four
cards (Draw, Guard, Freeze, Takeout), read the curl arc, deliver from the
hack, and sweep your stone home against a rival skip who guards, freezes
and takes out your counting stones. Four ends, hammer rules, scoring
counted from the button out.

## Play

Open `game/index.html` in a desktop browser — static files, no network.

- Mouse: aim. Hold and release: charge and throw.
- Hold mouse or `S` while your stone slides: sweep (less friction, straighter line).
- `1`–`4`: call Draw / Guard / Freeze / Takeout. `Q`/`E`: curl direction.
- Arrow keys: fine aim and power. `P`: pause. `R`: restart match.

## Structure

- `game/src/physics.js` — stone motion, curl, sweeping friction, collisions
- `game/src/match.js` — ends, hammer, shot cards, scoring
- `game/src/ai.js` — rival skip shot selection
- `game/src/render.js` — broadcast-style sheet, house, HUD
- `game/src/input.js` — mouse and keyboard controls
- `game/src/shots.js` — deterministic screenshot scenes
- `game/src/main.js` — game loop and turn flow
- `main.ts` + `vendor/makefun-game.ts` — make.fun dossier handover
- `screenshots/` — real renders of the game

MIT licensed. Original code and art, written for the make.fun bounty
"Make the best curling game".
