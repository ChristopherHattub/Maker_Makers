# Play Food v2 (slots 141-150)

Ten food generators in the **Play Food** group, rebuilt on 2026-12-25 with the picture menu of [tabletop v2](tabletop-v2.md): Styles first, Parametric second, one row of picture cards per option, full colour. They are toys and decor, not kitchen tools: nothing here is meant to touch real food. **Nothing is printed yet.**

## Files (edit these, then `node tools/food-v2/build.mjs [name]`)

The pages in `programs/` are generated. Don't edit them by hand.

| File in `tools/food-v2/` | Role |
| --- | --- |
| `pantry.js` | Shapes every food shares: colours, `Cook` (adds a piece, a face, a hat, arms and feet, sprinkles or a plate), bites, wavy icing, `strew` (spots on a surface) |
| `kitchen.js` | The picnic table, `foodPage` (adds the Faces, Wearing, Arms and feet and Served on cards) and `looksOf` |
| `<page name>.js` | One per generator: shapes above `//#page` (these also run in background workers, so no `document`), page settings below |
| `theme.css` | Page colours (theme tokens only) |
| `check.mjs` | The check below |

The mesher, stage and Styles tab come from `tools/tabletop-v2/`, the flat cut-outs from `tools/home-v2/plates.js` and the shape functions from `tools/flexi-v2/kit.js`. Rebuild these pages after changing one of them.

## What each one does

| Slot | Page | Contents |
| --- | --- | --- |
| 141 | `berry-patch` | Strawberry, raspberry, blackberry, blueberries, cherries, grapes; leaves, dips, bites |
| 142 | `donut-shop` | Seven donuts; glaze, drizzle, sprinkles, animal ears, bites |
| 143 | `pizza-party` | Whole pizza, party slices or one slice |
| 144 | `sushi-bar` | Nigiri, maki, inside-out rolls, rice balls, sets |
| 145 | `burger-stacker` | Ten recipes in one piece, or as a stacking toy whose layers slide over a peg; fries and a drink |
| 146 | `ice-cream-parlor` | Scoops, swirls and lollies; plug-together pieces or one piece |
| 147 | `taco-builder` | Tacos, burritos, quesadilla; holder or paper boat |
| 148 | `cookie-jar` | Macaron, choc chip, sandwich, iced and jam cookies in ten shapes, stacks, ornament loop |
| 149 | `fruit-slices` | Twelve fruits, five cuts. One drawing per fruit (`fruitArt`) makes the slices, the cut-open front and some of the whole fruits |
| 150 | `bakery-bread` | Ten breads, seven spreads, five toast shapes |

## Rules learned

- Colour parameters are -1 for "the style's own colour" (`tint`).
- Every piece must be watertight alone. Pieces may overlap, but two walls in the same place confuse the print check, so depths are odd numbers such as 6.37 rather than round ones.
- `prop` fills in below an overhang, down to the bottom of the piece's box. Where a layer sticks out over the one below (burger in one piece), the box reaches down far enough for a slope. If a shape's distance is scaled by 0.6, scale `prop` too.
- Decals and icing lean in at the edges, so nothing on a steep side hangs over.
- `M.L.print[bone]` is the place on the print bed. The ice cream cone prints upside down there.
- Use `herd` for many small shapes; a plain union of sixty seeds is many times slower.

## Checks

```
node tools/food-v2/check.mjs donut-shop                # every look, option and slider end; uses all processors
node tools/food-v2/check.mjs donut-shop --random 24 --only mix   # random mixes
node scripts/ci/check-generator.mjs donut-shop         # looks only, against ci/printability-baseline.json
node tools/tabletop-v2/cards.mjs donut-shop            # redraws the picture cards; run it after any change to a shape
```

## Not proven until printed

- Burger toy: 0.35 mm between peg and layers. Up to nine pieces at the default size fit a 256 mm bed (three rows of three); bigger recipes need two plates.
- Burger overhangs: the Bacon tower and Garden burger keep 10 to 25 mm² of steep edge under the cheese and lettuce. It is in the baseline.
- Ice cream: 0.2 mm around the pegs, 0.45 mm between cone and stand.
- Slot for a glass: 3.5 mm wide.
- Thin sprinkles, whiskers, seeds, cherry stems and grated cheese.
