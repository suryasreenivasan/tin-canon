# Tin Canon

**A puzzle game about cooperating with your own past.** You are a wind-up tin bird with one short tune to play. When the tune ends it starts again, and the bird you just were plays along beside you as an echo. Have one echo hold a door, send another for the key, and fill every perch at the same moment.

[![Tin Canon trailer: three birds from three runs open a door together](docs/trailer-preview.webp)](https://suryasreenivasan.github.io/#trailer-tin-canon)

[▶ Watch the trailer with sound](https://suryasreenivasan.github.io/#trailer-tin-canon)

**▶ Play it:** https://suryasreenivasan.github.io/tin-canon/

Twelve levels, no downloads, no libraries, no build step. Works with a keyboard, a mouse or a phone.

## How to play

| Action | Keyboard | Touch or mouse |
| --- | --- | --- |
| Move | arrow keys or `WASD` | arrow buttons, swipe, or tap beside the bird |
| Rest for a beat | `Space` | Rest, or tap the bird |
| Start a new verse (your run becomes an echo) | `Enter` | New verse |
| Undo a move, even back into the last verse | `Z` | Undo |
| Retry this verse | `R` | Retry verse |
| Clear all echoes | `C` | Clear echoes |
| Choose a level / mute | `L` / `M` | corner buttons |

The paper roll at the top is the whole plan: one row per bird, one column per beat. You can always see what each echo is about to do.

- A **door** is open while every plate with its shape is held down.
- **Paper** holds until the last bird on it steps off.
- Pushing a **shut door** costs a beat, but your echo will remember that it tried.

## How it works

- **The rules are separate from the drawing.** [`js/logic.js`](js/logic.js) has no clock, no randomness and no canvas. A game is only a list of runs, and the board is worked out by playing those runs together. Undo is "drop the last move".
- **Every bird acts at once**, judged on how the board looked at the start of the beat. If you can see a door is open, you can walk through it.
- **Echoes repeat what you pressed, not where you went.** If something has changed since, they end up somewhere new. The later levels are built on that.
- **Every sound is made in code** ([`js/audio.js`](js/audio.js)). Each step plucks a note from the current chord, so any solution is also a tune. You hear it in full when you solve a level.
- **Accessibility:** every colour has its own shape, echoes have a dashed outline and one or two crest feathers, and the game follows your reduced-motion setting.

## Proof that every level works

```
python dev/prove.py
```

This takes a few seconds and needs Chrome or Edge. You can also open `dev/prove.html` in any browser. For each level it checks that:

1. a recorded solution works in the real game,
2. **no** solution exists with fewer echoes than the level gives you,
3. in the three levels about knocking (9, 11 and 12), no solution exists without it.

Checks 2 and 3 are exhaustive. A run is recorded in a world that holds only the earlier echoes, so the solver ([`dev/solver.js`](dev/solver.js)) plays all of those worlds side by side, one beat at a time, and tries every move for every bird.

`dev/play.js` plays the recorded solutions through the real page, using key presses or the on-screen buttons.

## Run it

Open `index.html`, or run `python -m http.server` in this folder.

## Licence

[MIT](LICENSE). Made with Claude (Opus 5.6).
