# Shoe kit: Shoe Faceplate Maker and Shoe Charm Maker

Slots [162](shoe-faceplate-maker.md) and [189](shoe-charm-maker.md). Both pages are built by `node tools/shoe-v2/build.mjs [name]` on the tabletop page kit ([tabletop-v2.md](tabletop-v2.md)); never edit them by hand. Not made or endorsed by any shoe brand, and no brand is named anywhere.

**Status:** nothing is printed. The hole and charm sizes match what charm makers list; hole spacing and shoe thickness are estimates.

## Files in `tools/shoe-v2/`

| File | Role |
| --- | --- |
| `blender/shoekit.py` | Sculpting kit on Blender (`pip install bpy numpy scipy scikit-image pillow fast-simplification fonttools brotli matplotlib`). Turns soft shapes into closed, support-free meshes and packs them. |
| `blender/heads.py`, `things.py` | The 21 characters (used by both pages), 32 more charms, 12 eyes, 10 hats, 8 badges and the balloon letters (Fredoka, SIL OFL). |
| `blender/bake.py`, `pack.py`, `look.py` | `python3 bake.py charm:cat 'plate:*'` bakes to `/tmp/shoe`, `python3 bake.py pack` joins **everything** in `/tmp/shoe` into `models-*.json` (bake all once first, about 5 minutes), `look.py` draws a contact sheet. |
| `shoe.js` | Unpacks the models, makes the sockets, the snap button and the fit test. |
| `shop.js`, `theme.css` | The podium, the first view, prints of two or four, the page theme. No shoe is shown, at Steward's request. |
| `shoe-faceplate-maker.js`, `shoe-charm-maker.js` | The two generators. |
| `sweep.mjs`, `fit.mjs` | Checks, see below. |

## How it holds on

A button goes through the shoe's hole from the inside: a disc stays inside the shoe, a neck fills the hole, and a split peg stands out of it. The charm, or an eye of the faceplate, is pressed onto the peg and clicks over a ridge. Nothing wide has to be squeezed through the shoe.

- Peg radius 2.9 mm, socket 3.4 mm deep, ridge 0.25 mm by default ("How firmly it clicks"), 0.15 mm of air ("Room around the peg").
- Sizes change with the settings, but sockets never do: the baked bodies have an open round rim and the page sews a pocket of real millimetres to it (`placed`, `socket`, `through`).
- **Fit test first** (last row of the Styles tab) prints a small puck and three buttons for a hole 1 mm smaller, as set, and 1 mm larger, marked with 1, 2 and 3 notches.

## Sizes and where they come from

No shoe maker publishes its hole measurements. This is what other sources say (read 2026-12-25), against what the pages make (measured on the exported models):

| Size | Source | Here |
| --- | --- | --- |
| Hole in the shoe | "10 mm or smaller" ([charm maker](https://www.metropins.com/custom-croc-jibbitz.html)) | set to 10 mm, 8 to 13 mm. The neck is 2 mm thinner (8 mm), so it also goes into a slightly smaller hole |
| Disc inside the shoe | 12 mm ([same maker](https://www.metropins.com/custom-croc-jibbitz.html), [ready-made backs](https://www.delishbeads.com/products/shoe-charm-blanks-12mm-clear-back-buttons-for-crocs-make-your-own-shoe-charms-with-10mm-glue-pad-20-pcs-set)); 10, 12 or 15 mm ([another](https://www.sddic.com/blogs/news/the-complete-guide-to-custom-soft-pvc-shoe-charms-materials-styles-and-uses)) | 15.6 mm: wider on purpose, it is put in from inside and never squeezed through the hole |
| Shoe thickness | none; a ready-made back is 6 mm tall with both its discs | 4 mm, an estimate |
| Charm size | 19 to 38 mm (the first maker), 20 to 30 mm ([printing guide](https://www.meshy.ai/tutorials/3d-printed-croc-charms)) | about 30 mm, slider 23 to 38. The slider is the size of a typical charm; at 30 the 53 charms are 26 to 39 mm long and 8 to 14 mm thick |
| From hole to hole | **none found** | 14, 16.5, 17.5, 19 or 21 mm by shoe size, estimates. Measure your shoe and use "My own" |

A few web pages give 5 to 5.5 mm for the hole. That contradicts the 12 mm backs that are sold for it, so it was not used.

## Rules

- Every piece lies with its flat back on the bed. `propped()` keeps slopes under about 40 degrees from upright; a thin part that starts above the bed takes the option `down`, which fills it straight down.
- `printCheckOptions.bedGap` covers the roof of the socket, a round bridge 6 mm wide.
- A coloured skin on a body (`over`) is cut a hair wider than the hole in the body, or the two walls flicker.
- The hidden settings `card` and `many` only serve the picture cards.

## Checks after a change

```
node tools/tabletop-v2/check.mjs shoe-charm-maker          # looks, options, slider ends: watertight and support-free
node tools/shoe-v2/sweep.mjs shoe-charm-maker --shard 1/2  # 497 charm and 231 faceplate mixes
node tools/shoe-v2/fit.mjs                                 # clicks a button into every piece
CHROME=/path/to/chrome node tools/tabletop-v2/cards.mjs shoe-charm-maker   # picture cards
```

Then render the [homepage tile](homepage-tiles.md) and the [side-panel picture](homepage.md#side-panel-previews-full-colour) again.
