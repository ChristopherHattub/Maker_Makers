# Fidgets v2: ten rebuilt fidget and clicker generators

**Key Clicker** (slot 10), **Image Clicker** (12), **Gear Train Spinner** (44), **Fidget Slider** (45), **Spinner Ring** (46), **Twisty Spiral Tower** (47), **Rattle Ball Cage** (48), **Chain-Link Fidget Chain** (49), **Flip-Flop Flipper** (50) and **Fidget Spinner** (114). Rebuilt in place in December 2026 on the page kit of the [tabletop generators](tabletop-v2.md): Styles first with picture cards, sliders second. Slots and page names are unchanged; the parameter keys are new. The Item Clicker (163) has its own kit ([item-clicker.md](item-clicker.md)).

**Status:** none of the new versions is printed. Clearances and switch fits are only checked with exact solids on the computer.

## Files (edit these, then `node tools/fidgets-v2/build.mjs [name]`)

The pages in `programs/` are generated. Don't edit them by hand.

| File in `tools/fidgets-v2/` | Role |
| --- | --- |
| `toys.js` | The kit: flat distance functions (`heart2`, `rod2`, `blend2`, ...), `SHAPES` (the outlines every page offers), `plate` (a flat drawing with bevels), `Sew` (closed solids stitched from loops), `hoop`, colour sets. |
| `figures.js` | Faces (`addFace`) and the little animals for pin tops and riders (`addFigure`). |
| `key-tops.js`, `key-clicker.css` | Only for the Key Clicker: symbols, top styles and the design of a single keycap; the look of its editor window. |
| `clicker.js` | Everything about a real MX-style switch: seat, button with post, room test, the switch drawn on screen. |
| `playroom.js`, `theme.css` | The background, animations and sounds of these pages. |
| `<page name>.js` | One per generator: shapes above `//#page` (this part also runs in background workers, so no page access there), page settings below. |
| `check.mjs` | The test, see below. |

`page-kit.js`, `stage.js` and the card code come from `tools/tabletop-v2/`, and `plates.js` from `tools/home-v2/`. Rebuild these pages after changing those. The option pictures are `assets/style-cards/<page>.webp`, drawn by `window.MM_STYLE_CARDS(THREE)` in a browser; redraw them after changing a shape.

## Checks

```
npm install --no-save three@0.128.0 manifold-3d@3
node tools/fidgets-v2/check.mjs key-clicker                    # looks, every option, slider ends, 20 random mixes
node tools/fidgets-v2/check.mjs key-clicker --shard 1/4        # one quarter, to run four at a time
node tools/fidgets-v2/check.mjs key-clicker --only body        # only the variants with "body" in the name
node tools/fidgets-v2/check.mjs key-clicker cap=3 count=6      # one design
```

Each variant has to be watertight, have no folded faces, and pass the print check. Pages list `MM_POSES`: the positions a moving part must reach without touching anything, and `held` positions that must be blocked, or the toy falls apart. A few square millimetres of overhang on extreme random mixes (big buttons, the largest sizes) are tolerated.

## The generators

- **Key Clicker:** 1 to 12 switches, every keycap its own design (see below). The spacing grows until there is a wall between all buttons, also on a slant (arrow keys, rings). The buttons print beside the body.
- **Image Clicker:** one switch. A picture is cut out, reduced to at most four colours at 96 pixels and packed as text in the `mine` parameter, all in the browser; it is never sent or stored. Slim pictures grow until the switch fits under them.
- **Gear Train:** involute gears on cone-headed pins, printed in place. The count drops when the set would be wider than a printer.
- **Fidget Slider:** two standing spring blades on the slider ride over ridges on the track walls. The old version jammed on its own ridges.
- **Spinner Ring:** the V rib with narrow lands is unchanged ([spinner-ring.md](spinner-ring.md)); decorations are a second shell with 45 degree flanks.
- **Spiral Tower:** tiers print in a straight stack and are only twisted on screen, because twisted tiers overhang.
- **Rattle Ball:** no bar leans more than 43 degrees from upright. The ball stands on a pedestal with a thin neck. The polyhedron cages of the old version are gone because they needed supports.
- **Chain:** a closed tunnel runs around an eight-sided bar. The tunnel of the old version was open below, so its links could fall out.
- **Flipper:** six pieces, each printed standing on its barrel and joined with 1.75 mm filament. The old print-in-place version needed supports.
- **Fidget Spinner:** a print-in-place hub with 45 degree flanks, or a 608 bearing with two pads.

## Editing single keycaps (Key Clicker)

A tap on a keycap opens a window over the 3D view with what is on it (up to five letters, 11 faces, 46 symbols, 17 figures, or nothing), its shape (14 outlines, six tops, size, height) and its colours. A tap on the body opens the body's settings. Below 860 px and in the Workshop the same window takes the place of the panel's contents. The Styles tab keeps what is about the whole clicker: a word over all keycaps, their number, looks, arrangement and colour set. The window is `Editor` in `key-clicker.js`.

- The designs are JSON text in the parameter `caps`: `{"0": {"s": 3, "t": 2, "z": 24, "h": 12, "on": "sign:Heart", "q": 1, "c": 8, "m": 23}}` (outline, top, size, height, content, quarter turns, colour, colour of the content). Anything left out follows the settings for all keycaps (`cap`, `top`, `size`, `height`, `deco`, `word`, `set`), so designs saved before December 2026 still open the same. Symbol and figure names are stored in it: do not rename them.
- In lines, every keycap takes the room it needs; arrow keys and rings use an even grid of the largest one.
- The top styles move the outline inwards with `shrinker`, less at ears and points. A new top must keep at least 0.8 mm over the hollow, which reaches 10.5 mm at the post.
- The pictures of outlines, tops, figures and bodies are on the style sheet too; redraw it with `cards.mjs` after a change.
- `MM_VARIANTS` adds every symbol, face, figure and top, and 60 random mixes, to `check.mjs`.

## The switch (`clicker.js`)

Fixed on purpose, so that no slider can break the fit: 14.15 mm square plate hole, 1.5 mm plate, room of 14.95 mm below it, floor 1.6 mm, plate top at 10.2 mm and body top at 18.8 mm. The stem travels 4 mm. The hollow under a button is 16.4 mm square and closes at 45 degrees round a post with a cross socket (Snug, Normal, Loose). 0.6 mm of play round every button. Test fit one before printing a set.
