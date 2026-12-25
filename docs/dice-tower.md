# Dice Tower (slot 66)

`programs/dice-tower.html`. A tower with zigzag ramps and a landing tray, printed upright in one piece. Twelve styles share one dice path; themes add the decoration and, from Shipwreck on, their own body shape. The default is the round Medieval keep. It and the six sculpted styles are modelled on Chris's reference photos.

## Dice path

Sizes scale with the **Largest die** setting. A die's diagonal is 1.41 times its width, and the first version's 1.25-wide gap could wedge a die.

- Channel 1.9 x 2.8 dice, 2.0 dice of clear width past each ramp, 1.8 dice between ramps.
- **Upper ramps** are wedges: the top slopes down (50° by default) and the underside climbs from the wall at 46°, so they print without supports. As many as fit are built (`Ramps`).
- **Top ramp** reaches up to 0.6 dice further than the others, past the middle, using whatever height is spare. Without that a small die dropped in the centre fell straight past every ramp and bounced out of the tray. The price is a few more jams with big handfuls.
- **Exit ramp** is solid down to the floor (weight low in the base) and curls out to 24° level with the tray.
- **Tumble ribs**: two low ribs across each upper ramp trip a sliding die. They must stay low with a long uphill side, or a flat d6 can rest against one.
- **Mouth**: the top flares out into a hopper. On a round tower it opens from the rectangular channel to the full circle.
- **Two ramps or fewer**: the single upper ramp only gets longer when there is height for it, so its underside never hangs into the exit.
- **Exit**: straight jambs (1.3 dice tall, 1.4 under a gable), then a slightly pointed arch, or a 45° gable (Pagoda, Sci-fi, Showcase). Never flatter than 45°, so no supports. Shorter jambs (0.95 dice) jammed two to ten times as often. The arch surround has a round outer edge, so it still reads as a round arch.

These numbers came from a rigid-body simulation against the real mesh (not in the repo; worst case: every die exactly the largest size, all dropped together, friction 0.3). Runs out of 60 that left a die inside, 17 mm dice unless noted:

| Style | 1 d6 | 3 d6 | 1 d20 | 4 d20 |
| --- | --- | --- | --- | --- |
| Medieval keep | 0 | 3 | 0 | 14 |
| Square castle | 0 | 7 | 0 | 24 |
| Pagoda | 2 | 7 | 0 | 15 |
| Tavern | 0 | 3 | 0 | 23 |
| Sci-fi pylon | 0 | 4 | 0 | 18 |
| Showcase | 0 | 4 | 0 | 13 |
| Shipwreck | 0 | 5 | 0 | 7 |
| Mushroom | 1 | 7 | 0 | 12 |
| Sun temple | 0 | 1 | 0 | 10 |
| Dragon keep | 0 | 12 | 0 | 12 |
| Library | 0 | 4 | 0 | 11 |
| Lighthouse | 0 | 3 | 0 | 8 |
| Pocket keep (13 mm) | 0 | 1 | 0 | 25 |
| Big dice keep (24 mm) | 1 | 2 | 0 | 10 |

An earlier table here was too kind: that simulation left out the slope of the arch. So a handful of largest-size dice can still jam; choose the next size up for that. A 20 mm D20 fits the Medium tower (none of 40 stuck). When three d6 are dropped, about one run in four leaves a die resting in the doorway, within reach. Simulated only, not printed.

## Options

Every set option is a picture tile (see below); only real quantities are sliders.

- **Theme** (`style`): Classic, Medieval, Pagoda, Tavern, Sci-fi, Showcase, Shipwreck, Mushroom, Sun temple, Dragon keep, Library, Lighthouse, each with its own details group. Keys for Medieval still start with `castle`.
- **Tower shape:** Square or Round, for the first six themes. Round keeps the same rectangular channel inside a cylinder, thinnest (the Wall thickness setting) at the channel corners. The sculpted themes come in one shape each, so the option is hidden.
- **Largest die** (`dieSize`): Small 13, Medium 17 or Large 24 mm. Any value from 13 to 24 still builds.
- **Ramp Steepness** (`angle`): the title shows a small ramp at the chosen angle, and moving the slider below 45° shows a warning for six seconds. In the print check only the zigzag Showcase slits actually need supports there, because the ramps' undersides always stay at 46°.
- **Tray:** five shapes, length, width (over 100% adds a return wall beside the tower), rim height, themed floor tiles or smooth. Tiles are 0.7 mm high.
- **Stamps tab:** shapes and text (Archivo Black, a copy of one Text Generator font, printable ASCII only).

## Picture tiles

`tiles: true` on a `choices` parameter ([generator-styling.md](generator-styling.md#choice-controls-engine-owned)). `pics(key, names, styled)` finds the pictures in `programs/shared/dice-tower-tiles.js` by name: `<key>-<value>`, plus `-<theme>` for the ones that follow the theme (tower shape, tray floor). They are drawn from the real models:

```bash
npm install --no-save puppeteer-core
node tools/dice-tower/tiles.mjs                 # all 106, about 25 s
node tools/dice-tower/tiles.mjs style trayShape  # only these parameters
```

Run it after changing a style or a default. A new set option needs a line in `SHOTS`. The page also works without the file, with empty tiles. The die sizes are drawn as SVG in the page (`dieIcon`).

## Sculpted styles

`TOPS` gives each its body: `round` or `even` (square cross-section), a wide bowl for a mouth, a `porch` (the exit stands in front of the wall, and `portal` builds the arch and tunnel), and a least height that leaves room for the ramps.

- **Shipwreck**: a round stone tower on a square plinth under a broken crow's nest, with a fallen yard and sail, rope, cargo nets, barnacles.
- **Mushroom**: a rooted, bark-covered stem under a wide cap with ruffled folds round the crater, up to nine side mushrooms, a winding stone stair, lichen. Gills and stems are the tower colour, caps the roof colour. Each cap is two overlapping solids: the ribs (`gillAt`, forking on the way out, slots at most about 2 mm wide so they bridge) and the cap lying on them. **Gill slope** (`shroomGills`, 47° by default) sets how flat the caps are; below 45° they look more like the photo but need supports, and the slider warns. Side mushrooms shrink, or are left out, where the stair and the big cap leave no room. Their branches start inside the wall and are clamped to it, so nothing reaches into the dice channel.
- **Sun temple**: a stepped pyramid; the dice run out through a tunnel under the front stairs. The biggest footprint.
- **Dragon keep**: a dragon wound round the tower (one lofted body with scales), wings that stand on their finger tips, horns and spikes. The heaviest mesh, about 130,000 triangles.
- **Library**: shelves of books between stone ledges, with books or battlements on top.
- **Lighthouse**: a tapering tower on a rock with a winding stair, and a lantern room whose open front arch is the way in for the dice, or an open gallery.

The helpers they share: `skin` (a lofted wall round the tower), `tube`, `rope`, `horn`, `rock`, `cloth`, `relief` / `limbs` / `scales`, `board`, `profileOn`, `squareFaces`, `footing`.

## Showcase

An art deco cabinet with openings in the front (and the back, so light shines through), so the falling dice can be watched.

- The channel is turned a quarter (2.8 dice wide, 1.9 deep), so the ramps zigzag across the front (`prismZ`) and the exit is as wide as the tower. Its jambs are 1.65 dice tall, or a die rolling on its edge jams under the gable.
- **Opening:** Tall slits (default, shows the most) or one zigzag slit that follows the middle of the chute. `slitPaths` lays them out, `strip` turns a path into an outline with 45° points at both ends. Slits only run downhill, so there is no ledge for a corner to rest on.
- **Slit width** must stay under the smallest die; it is also capped at 0.6 of the largest die.
- Front and back are flat walls with holes (`shapeOn`) between two solid side pieces. Round only bows the sides (`c.bow`): a full cylinder would put a thick wall in front of the dice.
- Stamps go on the side walls only.

## How the code is laid out

- **Surfaces.** `wallSurfaces`, `wallPanels`, `pathSurfaces` (tray rims, turrets, chimney) and `roofSurfaces` return `{ u0, u1, len, map(u, y, w) }`: u along the wall, y up, w outward. Theme code draws on a surface, so the same code covers flat and curved walls.
- **Drawing tools:** `block` (a bevelled, optionally weathered block from four corners), `courses` (running bond that is cut to follow the exit), `ledge` (45° underside), `shapeOn` (any outline), `band` (a profile swept round the tower), `doorSurround`, `cellFloor` / `plankFloor` (tray tiles).
- **Themes:** `decorClassic`, `decorCastle`, `decorPagoda`, `decorTavern`, `decorSci`, `decorShow`, then `decorShip`, `decorShroom`, `decorTemple`, `decorDragon`, `decorLibrary`, `decorLight`. `TOPS` says how each ends at the top.
- `block` and `shapeOn` add tiny offsets per piece (`blockNo`) so touching pieces never share an exact edge, which the mesh check would report.
- Anything standing out more than about 1 mm needs a 45° underside (`ledge`, `mould`), or the print check flags it.

## Stamps

A stamp stores its angle around the tower and its height, not a surface point, so it stays on the wall when sliders or the shape change. It is sunk 0.5 mm into the wall and rises clear of the theme's relief (`themeRelief`). On a round tower `onCurve` bends it; `splitLong` first splits its triangles so large stamps follow the curve and stay watertight. On a square tower it stays on one face and shrinks to fit if needed. A stamp that would cover the exit is lifted above it, and stamps stay below the flared top.

Stamps can be hidden behind a turret or fin that stands in front of them; they are not moved for that.

## Checks

- Without stamps every preset reads "no supports needed" or lists a few square millimetres (none shows the red chip; the most is about 6 mm² in small spots). `check-mesh.mjs` places sample stamps through `testSetup`; their flat undersides are most of what the CI baseline lists as overhangs.
- Random sweeps of all twelve styles (264 builds, then 80 more of the four styles changed last) had no holes, no loose pieces and no piece with its surface inside out. A surface whose `map` turns the wrong way (the first wings did) builds inside out: it looks fine on screen, but slicers and the print check cut it out of whatever it overlaps. On a `map(u, y, w)` surface, +u must run to the viewer's right when looking from outside in the pre-turn frame, as `wallSurfaces` does.
- Large dice leave a few more small overhangs on the Mushroom, Lighthouse and Dragon keep (up to about 35 mm² in spots of 10 or less), so their chip can turn red at Large.
- The new version has not been printed.
