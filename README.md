# Ember Banner

[![make.fun · best-turn-based-tactics-game-20261213-1600](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/vlovichot/best-turn-based-tactics-game-20261213-1600-entry/rank.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261213-1600/vlovichot/best-turn-based-tactics-game-20261213-1600-entry/reward.svg)](https://make.fun/bounty/best-turn-based-tactics-game-20261213-1600?utm_source=github&utm_medium=readme&utm_campaign=best-turn-based-tactics-game-20261213-1600)

A complete turn-based tactics game in three chapters: hold the river ford,
survive the Ashwood ambush, and break Warlord Kael beneath his banner.
Five heroes (knight, cavalry, archer, mage, cleric) fight on a 12×9 grid
with terrain — forests and hills grant cover, forts heal, rivers and walls
block — under an initiative turn order shown in the side panel. Movement
ranges highlight in blue, targets ring in red with damage forecasts,
defenders counterattack, and the enemy AI advances on your weakest unit
while preferring cover. Static files only, no network.

## Play

Serve `game/` with any static server and open `index.html`. Click a blue
tile to move, click a ringed enemy to attack, **W** to wait, **U** to undo
a move.

## Layout

- `game/src/units.js` — classes, terrain, chapter maps
- `game/src/world.js` — rules: initiative, movement, combat, AI
- `game/src/render.js` — canvas painting and panels
- `game/src/main.js` — input and frame loop
- `main.ts` — hand-in program; `vendor/makefun-game.ts` — kit library
- `screenshots/` — real renders of the game

MIT © 2026 wlowichot
