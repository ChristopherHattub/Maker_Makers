# Dice Tower (slot 66)

`programs/dice-tower.html`. A tower with zigzag ramps and a landing tray, printed upright in one piece. One body and one dice path serve every style; themes only add decoration. The default is the round Medieval keep, modelled on Chris's reference photo.

## Dice path

Sizes scale with the **Largest die** setting. A die's diagonal is 1.41 times its width, and the first version's 1.25-wide gap could wedge a die.

- Channel 1.9 x 2.8 dice, 2.0 dice of clear width past each ramp, 1.8 dice between ramps.
- **Upper ramps** are wedges: the top slopes down (50° by default) and the underside climbs from the wall at 46°, so they print without supports. As many as fit are built (`Ramps`).
- **Top ramp** reaches up to 0.6 dice further than the others, past the middle, using whatever height is spare. Without that a small die dropped in the centre fell straight past every ramp and bounced out of the tray. The price is a few more jams with big handfuls.
- **Exit ramp** is solid down to the floor (weight low in the base) and curls out to 24° level with the tray.
- **Tumble ribs**: two low ribs across each upper ramp trip a sliding die. They must stay low with a long uphill side, or a flat d6 can rest against one.
- **Mouth**: the top flares out into a hopper. On a round tower it opens from the rectangular channel to the full circle.
- **Exit**: straight jambs, then a slightly pointed arch (Medieval, Classic, Tavern) or a 45° gable (Pagoda, Sci-fi, Showcase). Never flatter than 45°, so no supports. The arch surround has a round outer edge, so it still reads as a round arch.

These numbers came from a rigid-body simulation (not in the repo; worst case, every die exactly the largest size, friction 0.3). Runs out of 60 that left a die in the tower:

| Dropped together | Old round keep | Medieval keep | Square castle | Showcase |
| --- | --- | --- | --- | --- |
| 1 d6 | 21 | 0 | 0 | 0 |
| 3 d6 | 42 | 1 | 2 | 4 |
| 5 d6 | 60 | 38 | 45 | 37 |
| 1 d20 | 5 | 0 | 0 | 0 |
| 4 d20 | 23 | 15 | 10 | 15 |

So big handfuls of largest-size dice can still jam: set **Largest die** a size up for that. Dice 0.7 times that size practically never jam (one run in 900). Simulated only, not printed.

## Options

- **Tower shape:** Square or Round. Round keeps the same rectangular channel inside a cylinder, thinnest (the Wall thickness setting) at the channel corners.
- **Theme** (`style`): Classic, Medieval, Pagoda, Tavern, Sci-fi, Showcase, each with its own details group. Slider keys for Medieval still start with `castle`.
- **Tray:** five shapes, length, width (over 100% adds a return wall beside the tower), rim height, themed floor tiles or smooth. Tiles are 0.7 mm high.
- **Stamps tab:** shapes and text (Archivo Black, a copy of one Text Generator font, printable ASCII only).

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
- **Themes:** `decorClassic`, `decorCastle`, `decorPagoda`, `decorTavern`, `decorSci`, `decorShow`. `TOPS` says how each ends at the top.
- `block` and `shapeOn` add tiny offsets per piece (`blockNo`) so touching pieces never share an exact edge, which the mesh check would report.
- Anything standing out more than about 1 mm needs a 45° underside (`ledge`, `mould`), or the print check flags it.

## Stamps

A stamp stores its angle around the tower and its height, not a surface point, so it stays on the wall when sliders or the shape change. It is sunk 0.5 mm into the wall and rises clear of the theme's relief (`themeRelief`). On a round tower `onCurve` bends it; `splitLong` first splits its triangles so large stamps follow the curve and stay watertight. On a square tower it stays on one face and shrinks to fit if needed. A stamp that would cover the exit is lifted above it, and stamps stay below the flared top.

Stamps can be hidden behind a turret or fin that stands in front of them; they are not moved for that.

## Checks

Every preset, without stamps, reads "no supports needed" (Classic cabinet and Pocket keep: a warning of a few mm²). `check-mesh.mjs` places sample stamps through `testSetup`, and their flat undersides are what the CI baseline lists as overhangs. A random sweep of several hundred slider combinations stayed watertight. The new version has not been printed.
