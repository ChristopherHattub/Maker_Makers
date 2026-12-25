# Organize v2: seven rebuilt organizers

**Tray Maker** (slot 65), **Remote & Desk Caddy** (64), **Cable Organizer** (117), **Paper Towel Holder** (104), **Headphone & Controller Stand** (119), **Battery Dispenser** (111) and **Pet Bowl Housing** (112). Rebuilt in place in December 2026 on the page kit of the [tabletop generators](tabletop-v2.md): Styles first with picture cards, Parametric second with sliders only, no motion while editing. Slots and page names are unchanged; the parameter keys are new. The Wall Hook Rack (slot 61) was removed at the same time.

**Status:** nothing is printed. The function test below uses exact solids, but snap force, thread feel, layer strength and real tolerances are unproven.

## Files (edit these, then `node tools/organize-v2/build.mjs [name]`)

The pages in `programs/` are generated. Don't edit them by hand.

| File in `tools/organize-v2/` | Role |
| --- | --- |
| `kit.js` | Exact solids: outlines that can be pushed in and out (`rounded`, `contour`, `boxed`), `fill` / `face` / `band` / `block` (a body with pockets as one closed shell), `prism` (a flat distance function cut out with bevels), screw threads, `snapSlot`, `teardrop`. |
| `parts.js` | What all organizers share: 14 surfaces, 8 outlines, rims, foot rings, name plates, cut-out grids, `plateUp` (print layout), example items, 12 colour sets. |
| `page.js` | `organizePage({...})`: `tabletopPage` plus the name box, the Example items button and the table they stand on. |
| `letters.js` | Name plate letters, made by `make-letters.mjs`. |
| `<page name>.js` | One per generator: shapes above `//#page`, page settings below. |
| `fit.mjs` | The function test. |

`solids.js`, `emblems.js`, `mesher.js`, `stage.js`, `style-tab.js` and `page-kit.js` come from `tools/tabletop-v2/`, and `kit.js` from `tools/flexi-v2/`. After changing those, rebuild these pages too.

## Checks

```
npm install --no-save manifold-3d@3
node tools/organize-v2/fit.mjs battery-dispenser                 # every style and 40 random settings
node tools/organize-v2/fit.mjs tray-maker --random 80 --shard 1/4
node tools/tabletop-v2/check.mjs pet-bowl-housing                # watertight and overhangs: styles, options, slider ends
node tools/tabletop-v2/check.mjs pet-bowl-housing --on "kind=1 tilt=10"   # the same, starting from other settings
```

`fit.mjs` puts the example items (`L.things`) in the model and checks that each one sits without cutting in, can leave along its path (`out`), and that the loaded organizer does not tip at 8 degrees. Pieces that come apart (`L.parts`) must not overlap, threads must hold (`L.hold`), and each generator adds its own checks (`L.checks`). Run it after any change to a shape: it found most of the faults while these were built.

## The generators

- **Tray Maker:** 13 layouts, 8 outlines, a stacking foot, 42 mm grid feet.
- **Remote & Desk Caddy:** a row, two rows or a wheel of pockets, a front part (tray, cups, pen holes, phone rest) and cable combs.
- **Cable Organizer:** desk pal, desk edge clamp, under-desk tray, clip strip, single clips, winders. The snap mouths close at 45 degrees; `slim` in the test is the squeezed cable that has to pass.
- **Paper Towel Holder:** the base is a tub for sand with a cover. The rod is cut into pieces no longer than `piece`, with 45 degree threads that print standing. The pieces stand 0.02 mm apart on screen so their ends do not share edges.
- **Battery Dispenser:** the batteries zigzag down a lane a little wider than one cell; the first waits in a pocket in front of the stack. The clearance is capped at 5.5% of the cell width, or the stack pushes too hard on the first cell. `laneCheck` works out both.
- **Headphone & Controller Stand:** flat figures printed on their side, so the layers run along the load, with a tenon in the base. Hooks for a wall or under a desk are made the same way.
- **Pet Bowl Housing:** the visitor types in their bowl. The low holder has a pocket cut to it. The raised stand is hollow and prints upside down on its table top, so arches and slanted feet need no supports; a bowl without a rim gets a sleeve with a ledge. `Leans to the pet` cuts the feet level.

## Rules learned

- Every face goes through `fill`, which needs outlines that do not cross themselves. `untwist` pulls the little loops together that a bevel makes in tight corners. Avoid necks thinner than twice the bevel.
- Walls and faces must use exactly the same points. Never drop a thin triangle by tolerance; it leaves a slit.
- Holes through a standing wall use `teardrop`; patterns grow outward by at most 0.8 mm per mm of height.
- A piece that does not print the way it stands goes in the `turn` list of `plateUp`, and its page needs `plate: true`.
- A distance function with `exact = true` is sampled in blocks, which makes letters several times faster.

## Pictures

Style cards: `node tools/tabletop-v2/cards.mjs <name>` after any change to a shape, style or default. Hologram tiles were rendered with `&wire=0.003&edge=0.3&angle=30`. The SVG thumbnails still show the first versions; they are only the fallback.
