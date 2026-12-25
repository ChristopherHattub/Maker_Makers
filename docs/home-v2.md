# Home & Decor v2: seven rebuilt generators

**Geo Vase** (57), **Tea Light Lantern** (58), **Coaster Set** (59), **Photo Frame Maker** (60), **Bookend Builder** (63), **Wall Panel Maker** (116) and **Accordion Lampshade** (139). Rebuilt in place on 2026-12-24 with the picture menu of [tabletop v2](tabletop-v2.md): Styles first, Parametric second, one row of picture cards per option, full colour, and nothing moving while a setting changes. The Floating Shelf Bracket (slot 62) was removed the same day.

**Status:** unprinted, except the lampshade's default shade and spider, whose geometry did not change. Every default, look, option and slider end is watertight.

## Files (edit these, then `node tools/home-v2/build.mjs [name]`)

The pages in `programs/` are generated. Don't edit them by hand.

| File in `tools/home-v2/` | Role |
| --- | --- |
| `plates.js` | Cut-outs and raised plates from distance functions: `cutout`, `prism`, `upright`, `slices`, `letters`. |
| `room.js` | The oak table the models stand on, and small helpers for the menus. |
| `<page name>.js` | One per generator: shapes above `//#page`, page settings below. |
| `theme.css` | Page colours (theme tokens only). |

The mesher, the stage and the Styles tab come from `tools/tabletop-v2/`, so rebuild these pages after changing that folder.

## What each one does

- **Geo Vase:** body shapes, surfaces, rims and feet. Tapping it adds flowers on screen; they are never exported.
- **Tea Light Lantern:** 18 cut-out patterns. In the Stamps tab a tap puts words or a symbol on a wall. A cut-out the stamp touches is closed completely, because half an opening leaves a flat roof that sags. Battery LED lights only: keep the fire warning in the panel and before export.
- **Coaster Set:** 12 outlines, 22 patterns, 18 emblems, words, and a set that is all alike or mixed. Holders: cup, fence, posts, castle or none.
- **Photo Frame Maker:** 6 shapes, 15 mouldings, corner decorations and words. It stands on a slot-in desk stand or hangs from a loop.
- **Bookend Builder:** 12 panel scenes and 5 figures split around the books.
- **Accordion Lampshade:** the original geometry inside the new menu. See [accordion-lampshade.md](accordion-lampshade.md).
- **Wall Panel Maker:** the original parts and Elements tab, with six more layouts and six more icons. See [wall-panel.md](wall-panel.md).

## Rules learned

- An upright plate needs `carve` (openings get pointed roofs) or `prop` (parts widen downward until they rest on something).
- Cache anything sampled on a grid. The bookend figures took 14 s to build before that, and 1 to 2 s after.
- `M.L.print[part]` is `[at, rx, ry, rz]`, not a nested list.

## Checks

```
node tools/tabletop-v2/check.mjs photo-frame --shard 1/4   # every look, option and slider end; run four at once
node .claude/skills/makermakers-generator/check-mesh.mjs programs/wall-panel.html --all   # the wall panel loads its fonts separately
```

Known: lampshade pleat depth at 40 mm shows a small overhang (17 mm²), and stamps that stand out over 1 mm may sag.

## Pictures

Redraw after changing a look or default: `node tools/tabletop-v2/cards.mjs <name>` for the style cards, then the [hologram tile](hologram-tiles.md) and the [side-panel picture](homepage.md#side-panel-previews-full-colour). Render one generator per browser page. The SVG thumbnails still show the first versions; they are only the fallback.
