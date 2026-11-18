# Text Generator (slot 101)

`programs/text-generator.html`, bundle `personal`. Type up to 5 lines of text and print it as one of four build styles. Everything is flat on the bed (no supports). The Text tab opens first (`tabsFirst`). Sliders show only for the chosen build style (`showIf` reads the style), and the shape and hanging-hole fields hide for loose letters. The viewer uses `creaseShading: 35` so flat tops and straight walls keep crisp edges while curved outlines stay smooth.

## Build styles

| Style | What it makes | Parts (Color tool) |
| --- | --- | --- |
| Raised letters on a plate | Plate in one of 7 shapes, optional border and hanging ring, letters standing up | Plate, Border, Lettering |
| Engraved into a plate | Plate with letter-shaped pockets (depth slider). Letters are spaced so glyph outlines never overlap | Plate, Plate top |
| Loose letters | Each letter alone, height = plate thickness + "Letters stand up" | Lettering |
| Shadowbox | Back plate, tall frame and up to 6 stepped letter layers, each inset by "Step in per layer" | Plate, Frame, Letter layer 1-6 |
| Stencil | One flat plate with the letters cut right through. Letter centres (o, e, A, B, 8...) are held by a bridge: the letter ring is opened with a strip of plate so the opening becomes one C-shaped cut. Options: thickness, cut-out clearance (widens/narrows openings), min gap between letters, bridge width, bridge direction (auto picks the shortest). With bridges off, centres print as separate "Free letter centres" pieces. If a centre is too small for a bridge it falls back to a separate piece and the note says so | Plate, Free letter centres (only if needed) |

The Text tab holds the text box, build style, font, capitals, alignment, plate shape and hanging hole, plus "Quick looks" chips. Sliders live in the Parametric tab; sliders for styles that are not selected are ignored.

## Fonts

Ten open-licence (SIL OFL 1.1) fonts from the google/fonts repository: Archivo Black, Bebas Neue, Sniglet ExtraBold, Titan One, Alfa Slab One, Pacifico, Lobster, Bungee, Caveat Brush and Bangers. OFL permits embedding, converting and redistributing the outlines; the licence texts are in `tools/text-fonts/licenses/`. Only outlines are used (no font files are shipped or fetched), so the page works offline and sends nothing anywhere.

`node tools/text-fonts/build.mjs` downloads the TTFs into `tools/text-fonts/cache/` (git-ignored), parses them with a small built-in TrueType reader (no dependencies), and writes `programs/shared/fonts-text.js` (a `var FONTDATA = ...` script the Text Generator and Stamp Maker load; keeping it out of the pages cuts each from about 500 KB to 50-60 KB and lets the browser cache it) in the page. Each glyph is stored as quadratic outlines in 1/250-em integers (`m` absolute, then `l`/`q` relative). The character set is ASCII plus common Latin accents and symbols (`CHARS` in the build script). To add a font, add it to `FONTS` in the build script, add its licence file, and re-run.

## How the geometry works

- Quadratics are flattened (about one segment per 1.1 mm), loops cleaned, then sorted into outer loops (CCW) and holes (CW) by area sign. A counter that only touches the outline at a corner is pulled in 0.02 mm so the shapes stay separate.
- Triangulation is built in (hole bridging plus ear clipping), so `check-mesh.mjs` can run without three.js. Results are cached per glyph, size and boldness.
- Offsets (boldness, shadowbox layers, borders) move each vertex along its miter normal. `probe()` measures how far a stroke can move before folding, and `offsetShape` / `ringFor` fall back to smaller offsets until the result is a clean, non-crossing outline. A very thin font with large walls therefore gets thinner walls rather than a broken mesh.
- Modes that need non-overlapping glyphs (engraved, shadowbox) push touching letters apart by 0.5 mm; raised and loose keep script fonts joined.

## Checks

`node .claude/skills/makermakers-generator/check-mesh.mjs programs/text-generator.html` checks the defaults. The page exposes `testState` (its private text/style state) so a script can sweep every style, font, plate shape and hole position. The last sweep (1,950 combinations, 3 texts) had no open or non-manifold edges. The only findings were zero-area slivers (Marker and Bungee in the shadowbox), which slicers ignore. A manifold check does not prove a triangulation is right, so plates with many letter pockets were also sampled for coverage against the true outlines (210 engraved plates, all correct).

Practical rules the generator enforces:

- **Thin strokes warning:** the Text tab shows the typical thinnest stroke (10th percentile of wall-to-wall distance). Under 0.9 mm it turns amber (a 0.4 mm nozzle cannot print it). Lobster below about 16 mm and any script font below about 10 mm trigger it.
- **Engraving** is limited to the plate thickness minus 0.8 mm, so there is always a floor.
- **Shadowbox layers** step inward by an amount clamped to the stroke width, so thin fonts lose their upper layers' step rather than breaking.
- **Heart** plates are sized to hold the text, so two lines make a large heart; one short line suits it best.

**Nothing here has been physically printed.** Raised and engraved text have no overhangs, shadowboxes are vertical walls on a flat face.

Known limits: no kerning, no right-to-left or complex scripts, no stencil bridges (letters with counters such as O, A, B are raised or pocketed, never cut through).

The LED channel letters style was removed (2026-11-01); it will return in a later generator of its own.
