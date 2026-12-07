# The Last Light — Best Point-and-Click Game

A complete, original point-and-click adventure. You are Mara, the apprentice keeper
of a lighthouse on a stormy night. The great lamp has gone dark and a ship — the
Meridian Star — is coming for the rocks. Relight the lamp before it arrives.

## How to play

Open `game/index.html` in desktop Chrome (or run `node serve.ts` and open
http://localhost:8080). No network, no build step, no external files.

- **Mouse:** click to walk, look, take and use. Click an inventory item, then a
  hotspot, to use the item there. Hover a hotspot to see what it is.
- **Keyboard:** Esc closes dialogue and clears the selected item. R restarts.

## The puzzle (story-driven)

1. Talk to Old Tomas — the lamp needs oil and a spark.
2. Take the Brass Key hanging by the door.
3. Use the key on the Locked Drawer to get the Flint.
4. Take the Oil Can from the shelf.
5. Use the Oil Can on the Great Lamp (oil first).
6. Use the Flint on the Great Lamp — the lamp lights, the ship is saved.

Wrong combinations get story answers (a spark in a dry lamp means nothing).
Tomas remembers what you have done — his lines change as you progress.
The ship's countdown is shown at the top; the telescope brings it nearer.

## Files

- `game/index.html` — page shell (canvas, dialogue, inventory, title/end screens)
- `game/style.css` — page styling
- `game/src/main.js` — game loop and state machine
- `game/src/scene.js` — the painted lamp room (all art drawn in code)
- `game/src/dialogue.js` — Tomas's lines, keyed by what you have done
- `game/src/inventory.js` — carried items and the inventory strip
- `game/src/puzzle.js` — hotspots, item use, win/lose
- `game/src/input.js` — mouse/keyboard, hover, cursor and verb
- `game/src/audio.js` — synthesised WebAudio sounds (no audio files)
- `game/src/shots.js` — stages a real game state behind `?shot=cover|play|light|title`
- `main.ts` — the entrypoint: copies game/ and screenshots/ to /output and writes dossier.json
- `serve.ts` — local static server for play-testing

## Screenshots

Real renders of this game's own code in a browser (via `?shot=` staging, which plays
the real game state forward):
- `1-cover.png` — the lamp room, Tomas talking, Brass Key + Oil Can in the inventory
- `2-play.png` — mid-puzzle, drawer open, Flint + Oil Can in hand
- `3-light.png` — the lamp lit, its beam sweeping the storm
- `4-title.png` — the title screen

## Entry

- Competition: best-point-and-click-game-20261206-2000 ($100, 50 paid, free)
- `main.ts` is Node 22, standard library only; `vendor/makefun-game.ts` is the kit's copy, unchanged.
- License: MIT.

[![Best Point-and-Click Game](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/whozaa/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/whozaa/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

[make.fun](https://make.fun)
