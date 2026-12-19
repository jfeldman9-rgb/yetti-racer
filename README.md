# Legend of Claudia: Yetti Racer

A browser arcade racer. Fly a shaggy, winged Yetti through three courses and beat Bob (or Big Yetti) to Claudia's cage. First place automatically frees Claudia.

**[Play the game](https://claudia-yetti-racer.proteinpowda.chatgpt.site/)**

## Controls

| Input | Action |
| --- | --- |
| WASD / arrow keys | Steer, climb, dive |
| Space | Boost |
| Shift | Dash through gold shields |
| E | Drop a PAPI bomb |
| Esc | Pause |
| Enter | Select / skip film |

Touch controls are available. Collect SHAKES for speed and score, draft behind rivals, dodge red rushes, and use checkpoints to recover from lost hearts.

## Run locally

No package installation or build is required. With Python 3 installed, run:

```sh
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000 in a WebGL-compatible browser. The `dist/` directory contains the full playable game, artwork, original sound effects, generated voices, and three animated films. Best times remain local to the browser.

## Tests

With Node.js installed, run `node tests/mechanics.cjs`, `node tests/voices.cjs`, or `node tests/races.cjs 4`. Additional automated tests are in `tests/`.

This is the version 4 source snapshot. Generated character voices use ElevenLabs. Font license notices are included under `dist/art`. No API keys, backend, accounts, or payments are required.
