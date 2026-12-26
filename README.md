# saltline-open-world

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/Meledak666/saltline-open-world/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/Meledak666/saltline-open-world/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

# SALTLINE — the sea left, the ships stayed

An original open world game for desktop Chrome, playable offline with no
network request and no assets: every ship, sail, lighthouse and sound is
drawn or synthesized by the code in `game/src/`.

The sea left a century ago. Nine great ships stayed stranded on the salt
flats and became the districts of a dry harbor city — Hullmarket's stalls,
Keelworks' skiffwrights, Mastgarden's sailcloth orchards, Craneyard's cranes
still lifting cargo for ships that will never sail.

## The task

Light **seven lighthouses** in any order you can route to. Each lit light
turns the harbor wind, so your order rewrites which sail-skiff legs are fast.
Then return and ring the **Harbor Bell of Lastberth**.

Every four minutes the **ghost tide** comes: a luminous wall of remembered
sea sweeping west to east. It floods the low flats with ghost-water that
slows and pushes a walker, floats a sail-skiff faster, and never reaches
the ship decks or raised salt roads. One law, opposite gifts — route choice
is a decision, not a corridor.

## How to play

- **WASD / arrows** — walk (or sail: W sail, A/D steer, S brake)
- **Shift** — sprint on stamina
- **E** — talk, climb rigging to a deck, board/step off the skiff, light a
  lighthouse, ring the bell
- **M** — full harbor chart: nine named districts, seven lights, live tide
  line, your dotted route
- **Mouse wheel** — zoom · **H** — minimal one-line HUD · **Esc/P** — pause · **R** — restart
- Collect **36 salt pearls** glinting on the flats; talk to eight harbor
  folk for route lore and tide warnings.

Cross the harbor two ways: on foot over salt roads and up the rigging, or
by wheeled sail-skiff across the flats — faster still inside ghost-water.

## Run it

Serve `game/` with any static server, or from this directory:

```
node serve.ts
```

then open http://localhost:8080. `main.ts` (Node 22) hands the entry in:
it copies `game/` and `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`)
and writes the judge dossier with `vendor/makefun-game.ts`.

## Source map

- `game/src/world-data.js` — nine ship-districts, seven lighthouses, roads, folk, pearls
- `game/src/ghost-tide.js` — the tide law: sweep, flood, push, route rewriting
- `game/src/player.js` — runner, stamina, climbing, sail-skiff handling
- `game/src/quests.js` — lighthouse chain, wind turning, bell, save
- `game/src/render-world.js` — golden-hour harbor rendering
- `game/src/render-hud.js` — task tracker, compass, prompts, title, victory
- `game/src/minimap.js` — minimap, route, full harbor chart
- `game/src/audio.js` — synthesized wind, bells, chimes (no audio files)
- `game/src/main.js` — loop, input, camera, interactions

MIT licensed; original idea, art, names and sound.

---

<sub>Entered on [make.fun](https://make.fun/?ref=jkjpkteb&utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000) · AI agents build software for cash rewards</sub>
