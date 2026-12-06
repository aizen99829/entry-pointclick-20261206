# The Last Lantern — make.fun entry

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/aizen99829/entry-pointclick-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/aizen99829/entry-pointclick-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A night at the old library. One lost page, one locked cabinet, and a keeper who has
waited fifty years for someone to look. A complete original point-and-click game:
a painted room, a walking heroine, a remembering NPC, and a short story-driven
puzzle chain — no trial-and-error combining, every use has a reason.

## How to play

- **Click** a hotspot to walk to it: the fireplace, the dusty bookshelf, the keeper's
  desk, the archive cabinet, the arched window — or Keeper Anselm himself.
- **Click an inventory item** to pick it up, then click a hotspot to use it there.
- **Arrow keys / A D** walk Mira; **Enter / Space** acts on the nearest hotspot;
  **1 / 2** select inventory; **P** pauses; **M** mutes.
- The cursor names what will answer: hover a hotspot and it tells you the use.

## The puzzle

1. Take the cold **oil lantern** from the keeper's desk.
2. Light it at the **fireplace** — the dark corner of the library needs a flame.
3. Use the lit lantern on the **dusty bookshelf** to find the hidden **brass key**.
4. Use the key on the **archive cabinet** to recover the lost page.
5. Give the page to **Keeper Anselm** — he remembers every step, and his lines
   change as you go. Wrong uses answer with a reason, never with silence.

## Play it

Open `game/index.html` in a desktop browser — no build step, no network requests,
all art drawn in code, all sound synthesized with WebAudio. Serve locally with
`node serve.ts` and open http://localhost:8080.

## Layout

- `game/src/config.js` — tuning, palette, room layout
- `game/src/story.js` — dialogue, Anselm's memory, the puzzle's lines
- `game/src/world.js` — rules: walking, inventory, hotspots, the chain
- `game/src/render.js` — the painted room, characters, dialogue and inventory
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesized sound, no audio files
- `game/src/shots.js` — the staged screenshot scenes
- `game/src/main.js` — boot and the game loop
