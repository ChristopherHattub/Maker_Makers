# Tabletop v2: nine rebuilt tabletop generators

Slots 67-75: **Dice Vault**, **Custom Dice Maker**, **Miniature Base**, **Hex Terrain Tile**, **Card Deck Box**, **Game Piece Pawn**, **Spinner Dial**, **Chess Piece Set** and **Character Standee**. They were rebuilt in place on 2026-12-24 to the standard of the [articulated animals](flexi-v2.md): full colour, sculpted models, many styles, and an animation for every edit. Slots, page names and the old parameter keys and ranges are unchanged. The Dice Tower (slot 66) is separate, see [dice-tower.md](dice-tower.md).

**Status:** all unprinted. Every preset, option and slider end is watertight in `check.mjs`; lid clearances, the spinner's cap fit, the standee slot and all magnet pockets are unproven.

## Files (edit these, then `node tools/tabletop-v2/build.mjs [name]`)

The pages in `programs/` are generated. Don't edit them by hand.

| File in `tools/tabletop-v2/` | Role |
| --- | --- |
| `solids.js` | Shapes: `loft`, `lathe` and `ground` (rings), `sculpt` and `raised` (distance functions on a grid, marching cubes), outlines, colours `C`, the piece cache `keep(key, make)`, and `Model`. |
| `mesher.js` | Packs the pieces and builds them in two background workers (the text between `//#shapes` and `//#end`; nothing in there may touch `document` or `window`). |
| `stage.js` | The game table: camera, idle life, reactions, sprites, `Stage.say` labels, `Stage.props` for things that are only shown and never exported. |
| `style-tab.js` | The Styles tab: picture cards, colour dots, Surprise me. |
| `page-kit.js` | `tabletopPage({...})`: parameters, looks, which reaction each setting plays, print layout. |
| `emblems.js` | 18 emblems and 2D drawing helpers. |
| `digits.js` | Numeral outlines, made by `make-digits.mjs`. |
| `figures.js` | Little heroes, hats, crowns and horses (chess set and pawn). |
| `boxes.js`, `lid-play.js` | The 12 box themes and the opening lid (dice vault and card box). |
| `terrain.js` | Grounds and scenery (miniature base, hex tile and the standee's base). |
| `<page name>.js` | One per generator: shapes above `//#page`, page settings below. |
| `theme.css` | Page colours (theme tokens only). |

## Menus and motion (24 Dec)

- **Styles is the first tab, Parametric the second** (`tabsFirst`), and Parametric has no Presets row (`hidePresets`; the looks in Styles are the presets). `cfg.presets` still exists for `check.mjs`.
- **Every option list is a row of square picture cards** in the Styles tab, about 3.5 cards in view, scrolling sideways (`.mm-dress-row`). Looks first, then one row per list, then Colours. A `choice()` parameter with no hand-made entry in `cats` gets one automatically in `page-kit.js`, and every list that has cards leaves the Parametric tab, which keeps only sliders. Redraw the sheets (`cards.mjs`) after adding an option list.
- **Nothing animates while settings change.** An edit stops what is playing (`Stage.editing`), the reaction for what changed plays after 1.3 s of quiet, and the idle moves wait 3 s after the last edit. Tapping the model still plays at once.

## Rules learned

- Every entry must be watertight alone. Entries may overlap, but must not share a wall exactly: inset by about 0.12 mm. Pieces of one colour on the same grid get slightly different heights (see `buildStandee`), or their faces coincide.
- `sculpt` fills in under overhangs (`prop`, mm out per mm up). Dice use `prop: 0`, because the filling closes engraved numbers.
- Build shape functions once, outside the function that is sampled. Creating a polygon per sample made one backdrop 10 times slower.
- The number on a die's bottom face is an inlay, flush with the bed.
- A page with `plate: true` shows its parts assembled and lays them flat in the Print tab and exports. It has no Sculpt tab.

## Checks

```
node tools/tabletop-v2/check.mjs dice-vault              # every preset, option and slider end
node tools/tabletop-v2/check.mjs custom-dice --shard 1/4 # a quarter of them, run four at once
node tools/tabletop-v2/check.mjs game-pawn style=8       # one variant
```

`--on "key=value ..."` starts every variant from other settings. The [organizers](organize-v2.md) use this kit too: `stage.js` calls `STAGE_SET` in place of its game table when a page defines it, and a bone whose `L.print` entry is `null` is left out of the print.

Known print-check errors: magnet and weight pocket roofs (short bridges), Candy swirl and Emerald d8 dice (small patches, up to 22 mm² in total), dice with Edge rounding near 90, and chess with Head size near 125 or King height near 110 (under the knight's chin). Presets among these are in `ci/printability-baseline.json`.

## Pictures

- **Style cards** are ready-made sheets in `assets/style-cards/`. Redraw after any change to a shape, look or default: `node tools/tabletop-v2/cards.mjs <name>`.
- **Side-panel renders** use the models' own colours (`scripts/panel-thumbs-config.json` only sets the angle).
- **Holograms:** these meshes are dense and glow white with the default look. Add to the render URL: `&wire=0.004&edge=0.25&angle=34` (dice, card box, chess), `&wire=0.001&edge=0.3&angle=30` (dice vault), `&wire=0&edge=0.35&angle=40&body=0.12` (miniature base, hex tile).
- The SVG thumbnails still show the first versions. They are only the fallback for the renders.

Optional hooks of `tabletopPage`: `cardColors(entry, model)` paints a card's piece dot by dot (the glowing lithophane), and `hold(fn)` hands the page a switch for rough models during a drag of its own (the Pottery Wheel).
