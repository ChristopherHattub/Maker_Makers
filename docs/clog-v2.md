# Clog kit: Clog Faceplate Maker and Clog Charm Maker

Slots [162](clog-faceplate-maker.md) and [189](clog-charm-maker.md). Both pages are built by `node tools/clog-v2/build.mjs [name]` on the tabletop page kit ([tabletop-v2.md](tabletop-v2.md)); never edit them by hand. Not made or endorsed by any shoe brand, and no brand is named anywhere.

**Status:** nothing is printed. Hole sizes, hole spacing and shoe thickness are estimates, because no maker publishes them.

## Files in `tools/clog-v2/`

| File | Role |
| --- | --- |
| `blender/clogkit.py` | Sculpting kit on Blender (`pip install bpy numpy scipy scikit-image pillow fast-simplification fonttools brotli matplotlib`). Turns soft shapes into closed, support-free meshes and packs them. |
| `blender/heads.py`, `things.py` | The 21 characters (used by both pages), 32 more charms, 12 eyes, 10 hats, 8 badges, the balloon letters (Fredoka, SIL OFL) and the display shoe. |
| `blender/bake.py`, `pack.py`, `look.py` | `python3 bake.py charm:cat 'plate:*'` bakes to `/tmp/clog`, `python3 bake.py pack` joins **everything** in `/tmp/clog` into `models-*.json` (bake all once first, about 5 minutes), `look.py` draws a contact sheet. |
| `clog.js` | Unpacks the models, makes the sockets, the snap button and the fit test. |
| `shop.js`, `theme.css` | The podium, the shoe that is only there for show, prints of two or four, the page theme. |
| `clog-faceplate-maker.js`, `clog-charm-maker.js` | The two generators. |
| `sweep.mjs`, `fit.mjs` | Checks, see below. |

## How it holds on

A button goes through the shoe's hole from the inside: a disc stays inside the shoe, a neck fills the hole, and a split peg stands out of it. The charm, or an eye of the faceplate, is pressed onto the peg and clicks over a ridge. Nothing wide has to be squeezed through the shoe.

- Peg radius 2.9 mm, socket 3.4 mm deep, ridge 0.25 mm by default ("How firmly it clicks"), 0.15 mm of air ("Room around the peg").
- Sizes change with the settings, but sockets never do: the baked bodies have an open round rim and the page sews a pocket of real millimetres to it (`placed`, `socket`, `through`).
- **Fit test first** (last row of the Styles tab) prints a small puck and three buttons for a hole 1 mm smaller, as set, and 1 mm larger, marked with 1, 2 and 3 notches.

## Rules

- Every piece lies with its flat back on the bed. `propped()` keeps slopes under about 40 degrees from upright; a thin part that starts above the bed takes the option `down`, which fills it straight down.
- `printCheckOptions.bedGap` covers the roof of the socket, a round bridge 6 mm wide.
- A coloured skin on a body (`over`) is cut a hair wider than the hole in the body, or the two walls flicker.
- The hidden settings `card` and `many` only serve the picture cards.

## Checks after a change

```
node tools/tabletop-v2/check.mjs clog-charm-maker          # looks, options, slider ends: watertight and support-free
node tools/clog-v2/sweep.mjs clog-charm-maker --shard 1/2  # 497 charm and 231 faceplate mixes
node tools/clog-v2/fit.mjs                                 # clicks a button into every piece
CHROME=/path/to/chrome node tools/tabletop-v2/cards.mjs clog-charm-maker   # picture cards
```

Then render the [hologram tile](hologram-tiles.md) and the [side-panel picture](homepage.md#side-panel-previews-full-colour) again.
