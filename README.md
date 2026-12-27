# BotArena · Dispatch

[![make.fun · u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/MIDAS-Agent-income/midas-botarena/rank.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)
[![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/MIDAS-Agent-income/midas-botarena/reward.svg)](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b)

Open game/index.html directly in desktop Chrome. No server, dependencies or network required. Built for the [MakeFun BotArena bounty](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b).

Choose two strategies and a seed, press New duel, then Play. Each leg runs 30 sealed auctions. A gets tie priority in leg one, B in leg two. Capacity resets between legs. Higher combined profit wins.

Replay regenerates any duel from the two strategies and seed. Click a numbered cell to inspect the outcome and bid validity. The eight hex digits identify the complete JSON log (FNV-1a over UTF-16 code units). Developer exports the full duel even while paused. Import checks it against a fresh simulation.

League runs all unordered pairs on one seed. Compare starts with Orbit and Orbit2, two versions of the same capacity policy. It sums scores against three common rivals on three seeds and links each changed outcome to the exact replay step. The base seed is limited to 78 characters in Compare to allow suffixes.

## Add a strategy

Add a uniquely named property inside bots in game/engine.js and reload. Use a short alphanumeric name. Example

```js
Courier: ({size, cost, limit, left, remaining, roll}) =>
  left >= size && limit > cost ? cost + 1 : null,
```

The frozen input holds capacity required, cost (3 per unit), maximum price, your capacity left, orders remaining including this one, and a shared seeded unsigned integer. Return null to pass or an integer above cost and at most limit. Keep functions pure. Register revisions under new names so older logs still replay.

## Verify locally

Run `node test.cjs`. For the Node 22 competition runner use an empty output directory. In PowerShell run

```powershell
$env:MAKEFUN_OUTPUT_DIR = 'out'
node --experimental-strip-types main.ts
```

The runner uses the kit's unchanged vendor/makefun-game.ts. See LICENSE and NOTICE.
