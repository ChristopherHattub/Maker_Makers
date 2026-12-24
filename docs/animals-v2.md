# Animals v2: solid dress-up animals

The second version of the animal generators (2026-12-24): sixteen solid, big-eyed animals in the style of the [flexi dress-up animals](flexi-v2.md), with colours, a stage with idle life and reactions, and a **Dress Up** tab. No joints: every figure is one solid print. They replaced the first versions **in place**, same slots and file names.

| Slot | Page | Kinds |
| --- | --- | --- |
| 76 | `dino-builder` | T-rex, stegosaurus, triceratops, long-neck |
| 77 | `dragon-maker` | one dragon, six poses, bat to butterfly wings |
| 78 | `cat-sculptor` | one cat, poses and coats |
| 79 | `dog-builder` | one dog, poses, ears and coats |
| 82 | `turtle-tortoise` | turtle, tortoise, sea turtle; solid shell or open trinket dish |
| 83 | `owl-stacker` | four owls, one to three stacked |
| 84 | `penguin-pals` | four penguins, with or without a chick |
| 85 | `octopus-squid` | octopus, squid, dumbo octopus |
| 86 | `mushroom-critters` | mushroom gnome, frog, snail, hedgehog |
| 87 | `shark-trophy` | four sharks; leaping or peeking trophy, or swimming with no base |
| 88 | `elephant-builder` | elephant, mammoth |
| 89 | `monster-maker` | seven monsters, one to five eyes |
| 90 | `horse-builder` | horse, pony, unicorn, zebra |
| 124 | `bear-builder` | brown, polar, panda, koala |
| 129 | `bee-beetle-bugs` | bee, ladybug, stag beetle, dragonfly, butterfly, caterpillar |
| 132 | `crab-lobster` | crab, lobster, hermit crab |

The Articulated Snake (80) and Flexi Fish (81) are still first-version pages, see [animals.md](animals.md).

**Status:** nothing is printed. Unproven: thin feelers, whiskers, horns and wings, the arch under standing animals, and the wearables' small parts.

## Files (edit these, then `node tools/animals-v2/build.mjs [name ...]`)

| File in `tools/animals-v2/` | Role |
| --- | --- |
| `figure.js` | The kit on top of `tools/flexi-v2/kit.js` and `wardrobe.js`: `Fig`, poses (`quad`), faces, ears, wings, patches and the code that fits the wardrobe. |
| `figure-page.js` | `figurePage()` turns an animal's description into its page: sliders, presets, looks, reactions, stage motion. |
| `<name>.js` | The animal: `WARDROBE`, `PAINTS` and its shape. |
| `<name>-page.js` | Its settings, presets, colour sets for Surprise me, part names and card framing. |

`tools/flexi-v2/` (kit, wardrobe, mesher, page-kit, stage, dress-tab) is shared: after editing it run **both** build scripts.

## How a figure is built

- An animal's function returns pieces (`body`, `head`, legs, `tail`, `more: [...]`), each a signed distance function with a colour. `Fig.fuse` melts them into one shape on one grid, adds 45 degree material under whatever leans out too far (`Grid.prop`), then splits the skin so each point belongs to its nearest piece. That gives every piece its own colour and its own movement on the stage, with no visible seam.
- `patch(name, mask, color, bones, t)` colours a region by a thin raised skin. `add` sticks on a separate shape.
- A colour setting of -1 means the animal's own colour, which may differ by kind (`PAINTS`).
- A setting may not share its key with a colour or a wardrobe slot; `figurePage` throws if it does.
- `WARDROBE.shape(p)` lists wearables that change the body itself (the crab's eye stalks make room for a hat). Without it a cached body is reused.
- `rope(points)` is a chain of true cones; use it, not `path`, for tapering tails.
- On the stage pieces only lean a few degrees; larger angles open the seam at the neck.

## Print check

Defaults show no red chip. Every preset and look was checked after the last shape change, and every option and slider extreme (about 500 models) shortly before it: all watertight, nothing floating. The worst overhangs are at size 180% and on the owl totem's feet (up to about 90 mm² in total). Small ones on looks and some presets are in `ci/printability-baseline.json`.

## Pictures

After a shape, look or default changes: redraw the Dress Up sheet (`tools/flexi-v2/cards.html?pets=<page name>`, see [flexi-v2.md](flexi-v2.md#speed)), the panel render and the hologram. The `.svg` thumbnail is only a fallback and wraps the panel render.
