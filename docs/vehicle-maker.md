# Vehicle Generator (slot 105)

`programs/vehicle-maker.html`, in the Toys & Games group. It replaced the Sedan Maker (v1) on 2026-12-24 and keeps its slot and code `MM-105`. One generator builds six rolling toy vehicles (sedan, sport sedan, hatchback, SUV, pickup, van) with fully round tires on print-in-place axles, many part variants, and a game-style **Garage** menu.

Nothing here has been physically printed. The wheel tolerance, the shim gap and the axle heads are unproven until a real print.

## Models (Blender)

All car, kit, wheel and add-on shapes are modelled in Blender by scripts in `tools/vehicle-maker/blender/` and stored in `programs/shared/models-vehicle.js` (3.2 MB, about 2 MB gzipped; generated, never edit it). The page loads that file before its config script, like the shared fonts.

| File | What it does |
| --- | --- |
| `kit.py` | Primitives, booleans, the `Skin` class (a body as an implicit surface, so seams, lamps and trim follow it) and render helpers |
| `specs.py` | The shape numbers of the six vehicles |
| `cars.py` | `Car` and `detail(c)`: body, cabin, windows, lamps, and every bumper, grille, flare, step, hood, spoiler, roof and bed option, fitted to that car |
| `wheels.py`, `parts.py` | Nine rims and five tires; the 62 add-on parts (`CATALOG`) |
| `look.py` | Preview render of one vehicle |
| `bake.py` | Checks, thins and packs the meshes; `bake.py <car>`, `bake.py common`, then `bake.py pack` |
| `thumbs.py` | Renders the menu pictures, stored in the same file |

They need Python with `bpy` (Blender as a module, 5.3) and run without a display. Bakes are cached in `/tmp/vehicle-cache`. Only the left half of a symmetric mesh is stored, on a 1/200 mm grid. Modelling axes are x front, y across, z up; the page turns them.

The page stretches the stored meshes with one monotone curve per axis (length, wheelbase, wheel size, body and cabin height, width), so they stay closed at every slider setting. The old hood, trunk, nose, tail, rake and roof-shape sliders are gone: those shapes now belong to each model. What depends on the tolerance is still built in the page: the wheel hub with its blind hole, the axle pins and the shim.

## Layout

Y up, millimetres, +X is the front, Z is across. The chassis bottom is y = 0; the tire bottoms reach `gh` (ride height) below it. The engine drops the lowest point (the shim) to the bed.

Meshes: `body` (with the axle pins), `cabin`, `windows`, `headlights`, `taillights`, `trim` (bumpers, grille, flares, steps), `detail` (mirrors, handles, hood), `exhaust`, `spoiler`, `gear` (roof), `bed`, `tire`, `rim`, `shim` and `stamp` (add-on parts). They overlap on purpose; slicers merge them.

## Rolling and print in place

Each wheel is a separate body with a blind hole (neck, wider chamber, closed outer face) around a diamond-section pin that grows from the chassis wall, with `Tolerance` (default 0.3 mm) of air all round; the pin head is wider than the neck so the wheel cannot come off. This is the v1 mechanism, unchanged (details in the git history of `docs/sedan-maker.md`).

What changed for v2:

- **Tires are fully round.** v1 cut a flat and two 56 degree facets into the bottom of each tire so it could print on the bed; that made the tires thump.
- **Ride height.** v1 printed with chassis and tires both on the bed, so a finished car dragged its chassis. Now the tire bottoms hang `Ride height` (default 1.6 mm, more on SUV and pickup) below the chassis. The chassis cannot float in the air, so the generator prints a **shim**: a thin plate under the chassis (0.2 mm below it) plus a curved **cradle** under each tire (0.2 mm below the tire, following its round bottom). These are the only supports; they are separate solids with an air gap, so they snap off. The grey `Print shim` part can be switched off (`Print shim` option) if you prefer slicer supports.
- At rest on a table the pin lands on the bottom of the neck, so the chassis sits about `Ride height - Tolerance` above the table and only the tires touch it.
- The shim thickness under the tires is chosen so the wheel hole bottom sits just above a cell centre of the print check's voxel grid (cells are `length / 170`, at least 0.4 mm), as v1 did with the axle height.

Printing on its side was considered (round tires with no support and any ride height), but it forces boxy bodies (no tumblehome, plan view with 45 degree corners) and needs the axle heads hidden inside the body, so it was not chosen.

## Garage tab and parameters

The first tab (`tabsFirst`) is the Garage: vehicle cards, four custom builds (`BUILDS`: Street racer, Rally hatch, Overlander, Baja truck), and pages of picture cards for Wheels, Body kit, Lights and Extras. Cards call `api.setParams`, so they stay in step with the Parametric tab. Picking a vehicle also reframes the camera. The Garage and Add-ons tabs show the part colours (`coloredTabs`). The size bars show the real length, width, height and wheel size. Styles are `.mm-garage*` and `.mm-thumb` in `programs/shared/generator.css`. A type is a preset over `BASE` and resets the kit to that type's stock parts.

Choice parameters must not have digits in their names (the engine shows a slider otherwise), so rims are `Five spoke`, not `5-spoke`.

## Always functional

`vehicleModel` clamps every option: the body widens if the wheels need room, wheel width, axle thickness, tolerance and wheel size are limited, the body is raised to clear the wheels, and the ride height is kept between `tolerance + 0.8` and a third of the wheel radius.

`node tools/vehicle-maker/sweep.mjs [count] [seed]` rebuilds the defaults, every preset and random slider and option sets, and checks that every mesh is watertight, the shim is the lowest part, and that wheels do not cut into the body, cabin, trim or shim. It also builds every add-on part at three sizes and heights. Rerun it after any change to the models or `vehicleModel`.

## Checks

`node scripts/ci/check-generator.mjs vehicle-maker`: every mesh is watertight and manifold for the defaults, the six vehicles and the four builds. The print check reads "needs supports" on all of them (in `ci/printability-baseline.json`): 84 to 283 mm² of overhang on the six vehicles and 216 to 384 mm² on the custom builds, mostly wings, mirrors, arch rims, lamp recesses and tire lugs. That is more than the plainer shapes of the first v2 had (20 to 140 mm²).

## Not done / unproven

- Nothing has been physically printed: the 0.2 mm shim gap, tire cradles, the 0.3 mm wheel tolerance, panel seams, and thin parts (wings, mirrors, antenna, rim spokes).
- The drawn thumbnail `assets/thumbnails/vehicle-maker.svg` still shows the Sedan Maker; the homepage tile and side-panel render show the new vehicles.

## Add-ons tab (parts catalog)

62 parts in 7 groups (Lights, Mirrors, Wings, Roof & hood, Exhaust, Badges, Fun), modelled in `parts.py`. To add one, add an entry to `CATALOG`, then run `bake.py common`, `thumbs.py common` and both `pack` steps. Parts in the page's `HANDED` list are mirrored on the left side of the car. Saved stamps keep their `type` ids, so existing ids must not be renamed. Choosing a card sets the part size slider to the part's natural size. The tab also shows the selected part, a group rail, and a placed-parts list with per-part remove, Undo and Clear. Parts are not individually print-checked.
