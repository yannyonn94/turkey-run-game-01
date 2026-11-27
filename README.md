# Turkey Run — Escape Thanksgiving

[![Turkey Run Game](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/yannyonn94/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/yannyonn94/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

**Tonight's Thanksgiving menu lists YOU as the main course.** Sprint through 3 courses — the Farmyard, the Barn, the Kitchen — dodge 12 flying carving knives and the roaring oven, outrun Farmer Bram, and cross every dish off the menu before the 48-minute dinner bell rings.

## The game

- **3 courses, 7 dishes, 1 turkey:** each course survived crosses its dish off the printed menu card in the HUD. Finish all three and the reservation is cancelled — you live to gobble another day.
- **Farmer Bram chases you the whole way:** every stumble closes the gap; a clean run pulls away. Get caught and you're served with cranberry sauce.
- **Dodge, jump, hide, dash:** fences, hay bales, crates and ovens to jump; carving knives that fly at head height to slide under; gravy puddles that slow you; golden feathers that refill your dash.
- **Collect to survive:** corn (+50), golden feathers (dash refill), pumpkin pie slices (extra life, rare).
- **Full game:** title screen as a printed Thanksgiving menu, a run in play with HUD (score, distance, 3 drumstick lives, course, dinner-bell countdown, farmer gap), caught/escaped end screens with restart, pause, mute, and 12 synthesized sound cues — no audio files, everything generated with WebAudio.

## Controls

| Key / Click | Action |
| --- | --- |
| Space / ↑ / W / click top half | Jump |
| ↓ / S / click bottom half | Slide |
| Shift / X | Dash (costs a feather) |
| P | Pause |
| M | Mute |
| R | Restart |

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Static files only — `game/index.html` opens in desktop Chrome and plays with no network request.

## Layout

- `game/index.html` — the page, canvas + status line
- `game/src/config.js` — tuning, stages, the 7-dish menu
- `game/src/world.js` — spawning, physics, collisions, the farmer's chase
- `game/src/render.js` — all canvas drawing: turkey, farmer, farm, kitchen, HUD, menus
- `game/src/audio.js` — synthesized sounds (gobbles, whooshes, fanfare)
- `game/src/input.js` — keyboard, mouse and touch
- `game/src/shots.js` — screenshot staging through `?shot=`
- `game/src/main.js` — the loop and the screens
- `main.ts` — the hand-in program (copies `game/` + `screenshots/`, writes `dossier.json`)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
