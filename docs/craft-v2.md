# Art & Craft v2: six rebuilt generators

**Pottery Wheel** (15), **Self-Watering Planter** (118), **Spirograph Art Plate** (134), **Mandala Coaster** (135), **Lithophane Maker** (152) and **Cookie Cutter Maker** (153). Rebuilt in place on 2026-12-25 with the picture menu of [tabletop v2](tabletop-v2.md).

**Status:** unprinted. Every default, look, option and slider end is watertight, except where noted below.

## Files (edit these, then `node tools/craft-v2/build.mjs [name]`)

The pages in `programs/` are generated. Don't edit them by hand.

| File in `tools/craft-v2/` | Role |
| --- | --- |
| `drawings.js` | 38 cute pictures as distance functions (`DRAWN[name].f` is the outline, `.d` the details), `alongEdge`, `unpackPicture`. |
| `friends.js` | Faces, ears and painted pictures wrapped onto a pot wall (Pottery Wheel and Planter). |
| `craft.js` | `pictureBox` (a visitor's own picture, read in the page and never uploaded) and `noteBox`. |
| `<page name>.js` | One per generator: shapes above `//#page`, page settings below. |
| `theme.css` | Page colours, the dark room of the lithophane, the clay tools. |
| `islands.mjs` | Counts the loose pieces of a flat print: `node tools/craft-v2/islands.mjs mandala-coaster 1 "look=2"`. |

`plates.js` and `room.js` come from `tools/home-v2/`, the rest of the kit from `tools/tabletop-v2/`. Rebuild these pages after changing either.

## What each one does

- **Pottery Wheel:** press the pot and drag to shape it (Shape, Pinch, Swell, Smooth, Pull up, Undo). The hand-made profile travels as the text parameter `clay`, "lump|61 radii". The wall is limited to 41 degrees from upright, inside and out. Glazes are 0.8 mm skins over the clay with their own mesh.
- **Self-Watering Planter:** the first version's mechanism, unchanged except that a pot with a face gets an insert with a straight lip, so the lip stays clear of the ears. See [self-watering-planter.md](self-watering-planter.md).
- **Spirograph Art Plate:** ten kinds of curve, twelve plates, borders, backgrounds and four ways to show it. A curve closes after `wheel / gcd(ring, wheel)` turns; teeth without a common factor draw dense webs.
- **Mandala Coaster:** layered, flat inlay or lace. In the lace look, joint circles and a rib down each petal hold everything together (check with `islands.mjs`).
- **Lithophane Maker:** sixteen pictures painted by `sceneAt` (the last is a grey test strip) or the visitor's own photo. Going up, the relief grows by at most 42 degrees, so upright forms need no supports. Flat and hanging forms are shown upright and laid down for printing. The glow is only for show.
- **Cookie Cutter Maker:** cutter, cutter and stamp, or all in one, with 38 pictures, simple shapes, a letter or the visitor's own silhouette. The stamp is mirrored so the cookie reads the right way round.

## Rules learned

- A thin flat drawing that is wrapped around a wall must be cut finely first. Halving long edges (`refine`) stays watertight; cutting along a grid (`slices`) left needles.
- A raised picture on a wall needs slanted sides, or its lower edge is a ledge.
- A page with a drag of its own passes `hold` to `tabletopPage`: rough models while the drag lasts, the fine one after it.
- Clamp a 0 to 1 height before taking a root of a sine: rounding just above 1 gave NaN and froze the planter at exactly 200 mm.
- A heart-shaped hole in an upright handle always leaves a tip hanging in the air. It was dropped.

## Checks

```
node tools/tabletop-v2/check.mjs pottery-wheel --shard 1/4   # every look, option and slider end; run four at once
node scripts/ci/check-generator.mjs pottery-wheel            # defaults and presets
CHROME=/path/to/chromium node tools/tabletop-v2/cards.mjs pottery-wheel   # the pictures on the cards
```

Known small overhang notes (all under 10 mm squared, no preset fails): the wavy rim with glaze, the glazed Dish, the Mitten stamp, faces on a six-sided planter.

## Unproven

- **Pottery Wheel:** ears and spikes on the rim, thin glaze skins, handles.
- **Planter:** the gaps, the snap-off tacks, the wick and the overflow hole; ears about 2 mm thick.
- **Spirograph:** lines under about 1.2 mm. **Mandala:** the lace ribs, and how a cup sits on the layers.
- **Lithophane:** how bright 0.8 mm glows, and how the 42 degree ramps look. Use white filament and thin layers.
- **Cookie cutter:** how cleanly the edge cuts. Printed plastic is porous: use food-safe filament, wash by hand, don't reuse it for long.
