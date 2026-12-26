# Holiday kit (v2)

All fifty holiday and birthday generators are built from one kit in `tools/holiday/`. Edit the sources there, never the built pages in `programs/`, then run:

```
node tools/holiday/build.mjs                    # all of them
node tools/holiday/build.mjs spider             # one or more by name
node tools/holiday/check.mjs spider --looks     # every look: closed surfaces, floating parts, overhangs, and on which piece
node tools/holiday/check.mjs spider             # the same for every option and both ends of every slider
node tools/holiday/cards.mjs spider             # redraw its picture cards (needs playwright)
```

`check.mjs` and `scripts/ci/check-generator.mjs` need `npm install --no-save three@0.128.0` once.

State on 25 Dec 2026: every surface is closed, nothing floats, and 37 of the 50 pass the overhang check on their first look. The other 13 (ghost, witch hat, snowman, nutcracker, gingerbread house, dreidel, infinity cube, gear toy, confetti cannon, egg basket, turkey, cornucopia, scarecrow) show small spots that the baseline records. `check.mjs` changes one option at a time, so also try mixed options after a shape change: a lid or a stacking tier can go wrong only together with a plate, leaf or hat.

## Which generators

`pages.mjs` lists every page with its theme and the shared parts it uses.

| Theme | Generators |
| --- | --- |
| `halloween` | Ghost Builder, Pumpkin Plotter, Witch Hat, Skull Sculptor, Spider |
| `christmas` | Holiday Tree, Gift Box, Snowman Builder (`ornament-stacker`), Tree Topper, Nutcracker, Gingerbread House, Snowflake Studio |
| `hanukkah` | Dreidel, Menorah, Gelt Coins & Chain, Menorah Gear Toy, Fidgets, Infinity Cube ([hanukkah.md](hanukkah.md)) |
| `newyear` | Confetti Cannon, Party Hat Maker, Party Whistle, Countdown Clock |
| `valentines` | Conversation Hearts, Valentine Card |
| `easter` | Egg Decorator, Bunny Builder, Chick Hatcher, Flower Pot, Butterfly Wings, Egg Hunt Basket |
| `birthday` | Cake Stacker, Candle Number, Pinata, Banner Letters, Party Popper, Cupcake Maker, Birthday Crown |
| `stpatricks` | Pot of Gold, Leprechaun Hat, Lucky Horseshoe, Clover Chain |
| `july4` | Firework Burst, Star-Spangled Star |
| `harvest` | Turkey Builder, Cornucopia, Leaf Press, Pumpkin Pie Slice, Acorn & Pinecone Set, Scarecrow Stacker, Gratitude Place Cards |

## What a page has

- A first **Styles** tab: Looks (the presets), then one row of picture cards per choice. The pictures are one sheet per page, `assets/style-cards/<name>.webp`; a sheet of the wrong size is ignored and the cards are drawn live, so redraw it after changing a look, an option or a shape.
- A page theme and a small animated scene for the holiday (`themes.mjs`, `scenes.js`), a tap reaction and a "Surprise me" button. The page and stage come from `tools/tabletop-v2/`.
- Most pages have a **Stickers** tab: pick a shape and tap the model. Stickers are raised by about 0.9 mm and are their own colour.
- **Paints** recolour the main pieces, and the Color tool, Sculpt tab and exports work as on every other page.

## Files

| File | What it holds |
| --- | --- |
| `<name>.js` | One generator: shapes up to `//#page`, the config after it. `PAINTS` says which pieces a paint colours; `//#sculpts a b c` names the Blender sculpts it needs |
| `build.mjs`, `pages.mjs` | Put the parts together into one page |
| `solids.js` | `Fig`: named, coloured pieces from distance functions; `eyes`, `smile`, `lay` (put a shape on a face), `crowd` (many small shapes at the price of a few) |
| `flat.js` | `Flat`: outlines cut into plates (`plate`, `prism`, `turned`), sculpts lying on them (`solid`, `puff`, `face`), stickers (`stuck`) and lettering (`text2`, `write2`) |
| `adapt.js` | Hands the pieces to the page, applies size and paints, reads the sculpts (`blend`, `model`) |
| `page.js` | `holidayPage`, `flatPage`, `opt`, `num`, `sizeParam`, `looks` |
| `hats.js`, `stickers.js`, `treats.js`, `party.js`, `hanukkah.js`, `july4.js`, `harvest.js` | Parts shared by several pages |
| `blender/` | The models: `*_sculpts.py` (one function per sculpt), `kit.py`, `bake.py`, `look.py`, and the baked results in `lib/` |

## Blender sculpts

Each sculpt is a Python function that builds a mesh with Blender (`pip install bpy numpy scipy scikit-image`). `python3 tools/holiday/blender/bake.py <names>` turns it into a small distance grid in `blender/lib/<name>.json`, and only the grids a page names are built into it. `python3 tools/holiday/blender/look.py out.png <names>` renders a contact sheet. Because a sculpt is a distance function, it can be stretched, cut, melted into other shapes and coloured in zones, and the result is always a closed surface.

## Rules

- A shape is a function `f(x, y, z)` giving a distance in mm, negative inside. Far outside it must return a large value; a small constant there makes the mesher fill the whole box and the page crawls.
- Build shapes once, outside the per-sample function, and use `baked` for slow outlines.
- The parameter key `size` belongs to the size slider and scales the whole model. Never use it for anything else.
- Props at 42 degrees are added under parts that would start in mid-air (`reach`, `drop`). A piece with a gap or a cavity that must stay open needs `free: true`.
- A hollow roof must be steeper than 45 degrees. A wide hat brim high above everything needs `under` in `hatOn`.
- Every colour of a flat plate is its own part, stacked by height, so the OBJ export maps to filaments and a single-nozzle printer can swap at a layer.
- Clearances of working parts (nutcracker jaw, topper spinner, gelt links, gear toy, fidget rings, infinity cube hinges, party popper) are described in the source next to the shape. Those pieces are meshed finer and get no props.

## Print notes

Nothing here has been printed. Every look is a closed surface and most print without supports; what the print check still flags is small patches (see `ci/printability-baseline.json`). Print fits (lids, plugs, print-in-place gaps, card slots) are unproven.

## Text boxes

`texts` entries take `showIf(p)` (the box hides while its words do not show) and `on: { key: value }` (settings that typing switches on, for example Firework Burst's middle). A phrase chip fills the box used last and is marked while its phrase is on the model. **Surprise me** leaves the paints alone on pages with words, and on pages with `steady: true` (the pumpkin's glow), so words and faces stay readable.
