# Trophy Maker (MM-165, version 2)

`programs/trophy-maker.html`. Not yet registered in `js/programs.js` (slot 165 is the intended one; check it is free).

## Structures
Parametric tab, "Trophy structure" picture menu: ten classic designs (single column, tiered columns, two-handled cup, stem cup,
lidded cup, slotted panel, standoff plates, monolith, figurine, perpetual) and **Freeform stack** (default).

## Freeform stack (Build tab)
`state.stack` is a list of catalog pieces, bottom to top. `runStack(p, put)` walks it; each piece reads the support left by the one
below (`c.region` plan polygon, `c.y` height, `c.cols` column circles, `c.front` flat face for a nameplate) and leaves its own.
Catalog (`CATALOG`, registered with `reg(id, category, name, params, build)`):
- Bases: plinth, stepped, rounded, chamfer, podium, bevel, drum, hexagon pedestal
- Supports: block, round riser, taper, single column, column set (2 to 4, optional ornament between)
- Decks: deck on columns (hull of the columns plus overhang), round plate
- Tops: 14 toppers, lidded cup. Extras: nameplate (on the nearest flat front face), gold band
A top ends the stack. "Auto-fit" (default on) shrinks a piece that is wider than its support.

## Checks run on every build (Strength check, shown per piece in the Build tab)
- Fit: every contact outline must lie on the support (tolerance 0.7 mm).
- Deck bridge: farthest unsupported point between columns, warn over 34 mm, error over 55 mm.
- Column slenderness: height over width, warn over 10, error over 18.
- Load: volume above divided by the section area, warn over 400 mm, error over 900 mm.
- Tipping: centre of mass of everything above a level must project inside that level's support (warn under 3 mm).
- Whole trophy: centre of mass inside the first piece's footprint; height over base width (warn 3.6, error 6).
Thresholds are rules of thumb for PLA at these sizes, not measured. Nothing has been printed.

## Pictures
`tools/trophy-maker/tiles.mjs` draws every tile from the real models (puppeteer-core + Chrome + `vendor/three`) into
`programs/shared/trophy-tiles.js`. Rerun after changing a piece, structure or default.

## Tests
`check-mesh.mjs programs/trophy-maker.html` (default build). The page exposes `testApi` (catalog, recipes, report) so a script can set
`cfg.testState.stack` and build random stacks; 200 random stacks were all watertight.
