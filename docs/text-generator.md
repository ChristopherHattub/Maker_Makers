# Text Generator (slot 101)

`programs/text-generator.html`, bundle `personal`. Type up to 5 lines of text and print it as one of six build styles. Everything is flat on the bed (no supports). The Styles tab opens first (`tabsFirst`): your text, then picture cards for every choice ([style-cards.md](style-cards.md)). Sliders show only for the chosen build style (`showIf` reads the style), and the shape and hanging-hole fields hide for loose letters. The viewer uses `creaseShading: 35` so flat tops and straight walls keep crisp edges while curved outlines stay smooth.

## Build styles

| Style | What it makes | Parts (Color tool) |
| --- | --- | --- |
| Raised letters on a plate | Plate in one of 7 shapes, optional border and hanging ring, letters standing up | Plate, Border, Lettering |
| Engraved into a plate | Plate with letter-shaped pockets (depth slider). Letters are spaced so glyph outlines never overlap | Plate, Plate top, Lettering |
| Loose letters | Each letter alone, height = plate thickness + "Letters stand up" | Lettering |
| Shadowbox | Back plate, tall frame and up to 6 stepped letter layers, each inset by "Step in per layer" | Plate, Frame, Letter layer 1-6 |
| Stencil | One flat plate with the letters cut right through. Letter centres (o, e, A, B, 8...) are held by a bridge: the letter ring is opened with a strip of plate so the opening becomes one C-shaped cut. Options: thickness, cut-out clearance (widens/narrows openings), min gap between letters, bridge width, bridge direction (auto picks the shortest). With bridges off, centres print as separate "Free letter centres" pieces. If a centre is too small for a bridge it falls back to a separate piece and the note says so | Plate, Free letter centres (only if needed) |
| Tracing | A plate with every letter recessed as a wide groove (default 4.2 mm wide, 0.8 mm deep) for kids to practise letter formation. A thin guide line runs down the middle of each stroke, a stroke-order number sits at each stroke start and an arrow shows the direction. Uses its own single-stroke letter set (the Font choice is ignored). Options: groove width and depth, guide-line width, extra depth of the guide line and marks, and On/Off for the guide line, numbers and arrow tips. Covers a-z, A-Z, 0-9 and . , - ! ? | Plate, Groove floor, Guide lines / numbers / arrows, Plate top |

The Text tab holds the text box, build style, font, capitals, alignment, plate shape and hanging hole, plus "Quick looks" chips. Sliders live in the Parametric tab; sliders for styles that are not selected are ignored.

## Tracing plate

Stroke data (`TRACE_LOWER` / `TRACE_UPPER` in the page) is one polyline list per letter in glyph units (ascender 1, x-height 0.6, capitals and digits stored at cap height 1 and scaled by `CAPK`). The strokes are listed in writing order and each runs in writing direction, so order and direction come straight from the data (number = stroke index + 1, arrow at the stroke end; closed loops such as o, a, 0 get an arrow a third of the way round and the guide line stops short of the start so it never runs into the number).

Each glyph is turned into a distance field (distance to the nearest stroke minus the groove half-width), then contoured with marching squares (0.15 mm cells, shifted off round numbers so flat edges never sit on a grid line). That gives exact unions at junctions without a polygon-clipping library. Three layers come out: the wide groove, the deeper cut (guide line + number digits + arrows, kept 0.2 mm inside the groove wall) and the plate top with the grooves as holes. Numbers and arrows reuse the stroke digits (the number 1 keeps a small flag and the number 4 is closed, via `NUMDIG`, so they never read as guide lines; the printed characters 1 and 4 are plain: a straight 1 and an open 4) at about 0.62 x the groove width; below 2 mm they are switched off with a note. Groove width is capped at 20% of the letter height. Letter spacing is measured wall to wall (the slider plus 1 mm, minimum 1 mm) and the line pitch is raised so descenders never touch the next line.

Default colours (`MODE_COLORS` in the page, repaintable in the Color tool; the Text tab shows them too via `coloredTabs`): lettering and plate are always different colours in every style. Tracing uses a pink plate, white `Groove floor` and dark `Guide lines, numbers, arrows`. To make the guide colour its own part, a 0.4 mm layer sits under the cuts (`guide` mesh) and the plate body stops 0.4 mm below it. Engraved text gets the same treatment (a thin `Lettering` layer under the letter pockets). Choosing Tracing in the Build style list switches to its working size (32 mm letters, 4.2 mm groove) when the letters are under 28 mm, so the default never trips the "numbers off" note.

Printing: base plate in one colour, `Groove floor` (the layer a pen or finger rides on) in another, like the reference plate. The first test sweep (1,920 combinations of texts, shapes, sizes, option on/off) had no open or non-manifold edges. Unprinted: groove depth, guide-line width and how well the 2 mm digits come out on a 0.4 mm nozzle are unproven. Not covered: accented letters, other punctuation, joined/cursive forms.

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

Known limits: no kerning, no right-to-left or complex scripts, no tracing strokes beyond letters, digits and . , - ! ?

The LED channel letters style was removed (2026-11-01); it will return in a later generator of its own.
