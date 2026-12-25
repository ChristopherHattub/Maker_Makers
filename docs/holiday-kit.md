# Holiday kit

Twenty-five holiday and birthday generators are built from one shape kit in `tools/holiday/`. Edit the sources there, never the built pages in `programs/`, then run:

```
node tools/holiday/build.mjs            # all of them
node tools/holiday/build.mjs spider     # one or more by name
node scripts/ci/check-generator.mjs spider
```

## Which generators

- **Sculpted** (`SOLID` in `build.mjs`): Spider 3, Skull Sculptor 7, Turkey Builder, Cornucopia, Acorn & Pinecone Set, Scarecrow Stacker, Pumpkin Pie Slice, Egg Decorator, Bunny Builder, Chick Hatcher, Flower Pot Planter, Egg Hunt Basket, Confetti Cannon, Pot of Gold, Leprechaun Hat.
- **Flat** (`FLAT`): Leaf Press Ornament, Conversation Hearts, Valentine Card, Gratitude Place Cards, Candle Number Topper, Lucky Horseshoe, Clover Chain, Banner Letters, Firework Burst, Star-Spangled Star.

The other holiday generators (Ghost, Pumpkin, Witch Hat, Snowflake, Holiday Tree, Gift Box, Snowman, Gingerbread House, cakes, Hanukkah and so on) are hand-written pages and are not touched by the build.

## Files

| File | What it holds |
| --- | --- |
| `build.mjs` | Joins the parts into one page. Reads `tools/flexi-v2/kit.js` and `mesher.js` as they are, so a change there changes these pages at the next build |
| `common.js` | Clovers, `baked` (a slow outline turned into a lookup grid), curves, colour mixing |
| `solids.js` | Faces, hats, bows, food and `crowd` (many small shapes at the price of a few) |
| `flat.js` | 2D outlines, `outline()` (marching squares), `Flat.plate / prism / push / turned`, and lettering: `text2`, and `write2`, which wraps and sizes words to fit an outline |
| `page.js` | `holidayPage`, `flatPage`, the parameter helpers `opt`, `num`, `sizeParam`, and `looks` (presets name only what differs from the defaults) |
| `<name>.js` | One generator: shapes between `//#shapes` and `//#page`, the config after it |

## Styles tab and harvest theme (Thanksgiving, slots 17-23)

The seven Thanksgiving generators (Turkey Builder, Cornucopia, Leaf Press, Pumpkin Pie Slice, Acorn & Pinecone Set, Scarecrow Stacker, Gratitude Place Cards) have the v2 look: a first **Styles** tab of picture cards (every preset, then one row per choice, long rows scroll sideways) and the warm **harvest** page theme (`theme.css`). Parametric is the second tab.

- A page opts in with `styles: { cats: [{ key, label, view, only }] }` in its config; each `key` is a parameter with `options`. Presets become the Looks row. `styles.js` wires it to `tools/tabletop-v2/style-tab.js` (shared with the tabletop kit); no animation, no colour dots (the colour schemes are options).
- The pictures are a sheet per page, `assets/style-cards/<name>.webp`. Redraw after changing a shape, preset or option: `node tools/holiday/cards.mjs [name]` (needs playwright). A sheet of the wrong size is ignored and the cards are drawn live.
- The other holiday generators have no `styles:` entry yet and keep the old page.

## Rules

- A sculpted shape is a function `f(x, y, z)` giving a distance in mm, negative inside. Outside its own region it must return at least 4; a small constant there makes the mesher fill the whole box and the page crawls.
- Build shapes once, outside the per-sample function.
- Sculpted pages need a `size` parameter, or `p.size = 100` in the build.
- `Grid.prop` adds 42 degree props under parts that would start in mid-air. Flat plates lie on the bed and need none.
- Every colour of a flat plate is its own part, stacked by height, so the OBJ export maps to filaments and a single-nozzle printer can swap at a layer.
- Typed words live in the parameters (`cfg.texts`), so presets and the Workshop keep them. Characters missing from the font are skipped.
- In `shared/fonts-text.js` the `m` command is absolute and all others are relative.

## Print notes

Nothing here has been printed. Every default and preset is watertight. The flat ones have no overhangs. Some sculpted presets leave small patches the print check still flags (turkey tail feathers, pinecone scales, scarecrow, hollow eggs, confetti bursts); each patch is a few mm² and they are listed in `ci/printability-baseline.json`. The card stands (0.3 mm slot gap) and the pie box lid gap are unproven.
