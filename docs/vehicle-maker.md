# Vehicle Generator (slot 105)

`programs/vehicle-maker.html`, in the Toys & Games group. It replaced the Sedan Maker (v1) on 2026-12-24 and keeps its slot and code `MM-105`. One generator builds six rolling toy vehicles (sedan, sport sedan, hatchback, SUV, pickup, van) with fully round tires on print-in-place axles, many part variants, and a game-style **Garage** menu.

Nothing here has been physically printed. The wheel tolerance, the shim gap and the axle heads are unproven until a real print.

## Layout

Y up, millimetres, +X is the front, Z is across. The chassis bottom is y = 0; the tire bottoms reach `gh` (ride height) below it. The engine drops the lowest point (the shim) to the bed.

| Mesh | What it is |
| --- | --- |
| `body` | One closed lofted surface (`vehicleModel`, `bodySection`, `lowerBody`): rounded sections along X, wheel wells part of the section. Also holds the four hidden axle pins and the fender flares (flares are separate shells that overlap the body). |
| `cabin`, `windows` | The greenhouse loft and thin proud window skins (unchanged from v1). |
| `headlights`, `taillights` | Domes moulded to the nose and tail (`lightShells`), four shapes: round, slim, square, wide. |
| `trim` | Bumpers, grille, side steps, exhaust tips: `endBand` follows the plan of the nose or tail with a 45 degree underside. |
| `detail` | Mirrors, door handles, hood scoop / vents / bulge (the v1 stamp shapes, placed from the model). |
| `spoiler`, `gear`, `bed` | Lip, ducktail, wing, tall wing; roof rack, light bar, shark fin, antenna; the pickup bed rails and tailgate. |
| `tire`, `rim` | Fully round tires (tread: slick, street ribs, off-road lugs, chunky lugs) and raised rim relief on the closed outer face (plain, five, six, split spoke, turbine, steelie, beadlock). |
| `shim` | The print shim (see below). Snap it off after printing. |
| `stamp` | Free parts from the Add-ons tab (see below). |

## Rolling and print in place

Each wheel is a separate body with a blind hole (neck, wider chamber, closed outer face) around a diamond-section pin that grows from the chassis wall, with `Tolerance` (default 0.3 mm) of air all round; the pin head is wider than the neck so the wheel cannot come off. This is the v1 mechanism, unchanged (details in the git history of `docs/sedan-maker.md`).

What changed for v2:

- **Tires are fully round.** v1 cut a flat and two 56 degree facets into the bottom of each tire so it could print on the bed; that made the tires thump.
- **Ride height.** v1 printed with chassis and tires both on the bed, so a finished car dragged its chassis. Now the tire bottoms hang `Ride height` (default 1.6 mm, more on SUV and pickup) below the chassis. The chassis cannot float in the air, so the generator prints a **shim**: a thin plate under the chassis (0.2 mm below it) plus a curved **cradle** under each tire (0.2 mm below the tire, following its round bottom). These are the only supports; they are separate solids with an air gap, so they snap off. The grey `Print shim` part can be switched off (`Print shim` option) if you prefer slicer supports.
- At rest on a table the pin lands on the bottom of the neck, so the chassis sits about `Ride height - Tolerance` above the table and only the tires touch it.
- The shim thickness under the tires is chosen so the wheel hole bottom sits just above a cell centre of the print check's voxel grid (cells are `length / 170`, at least 0.4 mm), as v1 did with the axle height.

Printing on its side was considered (round tires with no support and any ride height), but it forces boxy bodies (no tumblehome, plan view with 45 degree corners) and needs the axle heads hidden inside the body, so it was not chosen.

## Garage tab and parameters

The first tab (`tabsFirst`) is the Garage: a vehicle card row (silhouettes drawn from each type's model), and category pages (Wheels, Body kit, Lights, Extras) of picture cards. Cards call `api.setParams`, so they stay in step with the Parametric tab, which keeps every slider and a dropdown for every option. The size bars show the real length, width, height and wheel size. Styles for it are `.mm-garage*` in `programs/shared/generator.css`. Vehicle types are the `TYPES` list; a type is a preset that overrides `DEFAULTS` (it also resets the kit to that type's stock parts). The card icons are inline SVG built in the page (`ICONS`, `rimIcon`, `tireIcon`, `typeIcon`).

Choice parameters must not have digits in their names (the engine shows a slider otherwise), so rims are `Five spoke`, not `5-spoke`.

## Always functional

`vehicleModel` clamps every option as the Sedan Maker did (see git history): the body widens if the wheels need room, wheel width, axle thickness, tolerance and wheel size are limited, hood, trunk and deck are raised to keep a roof over each well (and over the flares), and the ride height is kept between `tolerance + 0.8` and a third of the wheel radius.

`node tools/vehicle-maker/sweep.mjs [count] [seed]` rebuilds the defaults, every preset and random slider and option sets, and checks that every mesh is watertight, the shim is the lowest part, no tire or rim vertex is inside the body, cabin or shim, and no body, cabin or shim vertex is inside a tire. Rerun it after any change to `vehicleModel`, `wheelLayout`, `tireShell`, `bodySection`, `shimShells` or the flares.

## Checks

`node scripts/ci/check-generator.mjs vehicle-maker`: every mesh is watertight and manifold for the defaults and the six presets. The print check reads "needs supports" on all of them (recorded in `ci/printability-baseline.json`): about 20 to 140 mm² in total, in the round arch rims (a short bridge over each wheel, as in v1), the tire lug flanks at the tire bottom, wing and bed corner details. Nothing has been physically printed.

## Not done / unproven

- Everything above about printing: the 0.2 mm shim gap, tire cradles, the 0.3 mm wheel tolerance and the thin parts (wing blade, mirrors, antenna, rim spokes at 0.8 mm relief).
- The hologram tile and side-panel render are the old Sedan Maker's until re-rendered ([hologram-tiles.md](hologram-tiles.md)).
- The body is still the v1 superellipse loft, so the nose and tail are rounder than the reference photos; a squarer plan and real door cut lines would be the next step toward them.

## Add-ons tab (parts catalog)

62 parts in 7 groups (Lights, Mirrors, Wings, Roof & hood, Exhaust, Badges, Fun), registered with `part(id, name, group, defaultSize, fn)` next to `stampLocal`. To add one, add a `part(...)` call: `fn(S, hs)` returns closed shells in the stamp frame (a across, b up, c out of the surface, sunk `SINK` mm), keep side walls steeper than about 45 degrees from flat and use the `pr`, `prFrom`, `dome`, `rrect`, `polar` and `row` helpers. The menu needs nothing else: card thumbnails are drawn from the part's real geometry by `partIcon` (cached, painter's-sorted, lit from the upper left, on a faint patch of surface). Choosing a card sets the part size slider to the part's natural size. The tab also shows the selected part (picture, name, where it goes), a group rail, and a placed-parts list with per-part remove, Undo and Clear. Saved stamps keep their `type` ids, so the original eight ids (mirror, spoiler, scoop, antenna, rack, light, handle, exhaust) must not be renamed. `node tools/vehicle-maker/sweep.mjs` also builds every part at three sizes and three heights and checks each shell is closed and manifold. Parts are decorative and not individually print-checked; unprinted.
