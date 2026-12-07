# makefun-mothlight-post

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/zyxjody/makefun-mothlight-post/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/zyxjody/makefun-mothlight-post/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Mothlight Post** — a point-and-click harbour tale. It is 11:47 pm in
Saltwick Harbour, the lighthouse is dark, keeper Bram has dropped his
boathouse key through the dock boards, and the mail boat steers in at
midnight or not at all. Play Wren the postie: talk to Bram (he remembers
what you have done), fish the brass key out of the dark water with a magnet
on twine, raid the boathouse under Miso the cat's supervision, fill the oil
can, climb ninety-one steps, and light the Mothlight before the tide turns.

Three painted scenes (the dock, the boathouse, the lamp room) drawn entirely
with canvas shapes — no image files, no libraries, no network requests.
Brass nameplates mark every hotspot; click one and Wren walks over and uses
it. Click an object in the satchel, then click where it belongs; click two
objects together to combine them. Keyboard works throughout: Tab cycles
hotspots, Enter uses one, arrow keys walk, 1–6 pick objects, Esc puts one
back, H for help, M for sound, R to restart. Sound effects are synthesised
live with WebAudio.

The story rules live in `game/src/story.js` as pure logic, so the whole
puzzle chain is tested headlessly: `node tests/walkthrough.test.mjs`.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` through any static file server. To build the
make.fun dossier exactly as the grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=4kchvzgy&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
