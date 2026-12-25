# Racetrack Builder (slot 202)

`programs/racetrack-builder.html`, bundle `toys`. A track for toy cars built piece by piece on a table, with a driving game on exactly the track that was built. A Parametric tab sets the number of lanes and a few other things. **Nothing here has been physically printed.**

The page is generated. Edit `tools/racetrack/` and run `node tools/racetrack/build.mjs`; never edit the page or the `programs/shared/models-racetrack*.js` files by hand.

| File | What it holds |
| --- | --- |
| `src/models.js` | Unpacks the Blender models, shades them, and holds the colours and the eight styles (`THEMES`) |
| `src/track.js` | The track: ports, room checks, bridge towers, prop spots, the route, the loop closer (`connect`), ready-made (`READY`) and random tracks, the parts list (`kit`) |
| `src/builder.js` | The table: glowing ends, picking, swapping, props, undo, the menu, camera and autosave |
| `src/drag.js` | Drag and drop, from the cards and on the table |
| `src/drive.js` | Car physics, the computer drivers and bumping, without any drawing, so that Node can run it |
| `src/game.js` | The race: scenery, cars, sound, HUD, touch buttons, cards |
| `src/print.js` | The Print tab's parts list and the kit download |
| `src/config.js` | The assembled model and the generator config |
| `blender/` | The models: `track.py` (the track parts, one set per road width), `props.py` (29), `cars.py` (3), `pieces.py` (26 menu cards), `geo.py`, `look.py` (contact sheet) |

## The pieces

A piece on the menu is one or more printed parts (a wide curve is three). Sizes are in mm.

| | |
| --- | --- |
| Grid | 150 (pieces sit on half cells of 75) |
| Road | 42.4, 76, 109.6 or 143.2 wide for 1 to 4 lanes; a lane is 33.6, two lanes take any car up to about 55 mm wide, such as a 1:64 toy car |
| Plate | 3.6 thick, rails 8 high (Low 3.6, High 14) |
| Level | 60 up, six levels at most |
| Print size | Every part fits a 180 mm bed with 1 or 2 lanes. The S bend halves need up to 191 (3 lanes) or 204 (4 lanes), and wide gates up to 224; the Print tab names them |

Every plate has a puzzle tab and a socket at each end, so any end fits any other end; parts click straight down. Clips on the sides hold the props. Ramps and other things on the road lie loose on it.

## Building upwards

Every piece that climbs starts at any level: the hill (300 long), the climbing curve, the steep ramp (150 long) and the climbing hairpin, whose half turns stack into a spiral of one level each. Where two climbs meet at the top, `partsOf` swaps in the parts ending in `x`, without the ledge that carries a flat plate.

`towers(list)` works out the supports; they can not be left out. There is one tower under every raised joint, and under both ends and the inner joints of a climb that starts above the table. A tower is a stack of 60 mm storeys that click onto each other, so several roads above one another share it:

| Part | Where |
| --- | --- |
| `tower` | The top storey; grips the road plate |
| `braced` | A storey below, with a cross between the legs |
| `storey` | The same without the cross, where a road runs through |
| `post` | Two single legs, where a climbing road leaves no room for the beam |
| `foot` | Clips onto a leg of a tower of two or more storeys, where there is room on the table |

A piece is refused, with the reason, when a leg would stand on a road, and a piece can not be removed while it holds up the road above.

## Drag and drop

`drag.js`: a piece or prop can be dragged from its card (a mouse moves 6 px, a finger holds for 190 ms) or picked up on the table. It snaps to an open end, either way round, or lies free on the grid; dropped on a piece of the same shape it takes its place. Red means that it does not fit, and the chip says why. R or a right click turns it, Esc puts it back, and the bin at the bottom removes it. Props snap to their clips and lanes. Tapping a card still adds the piece to the glowing end.

## Parametric tab

Five choices for the whole track, no sliders: lanes (1 to 4), side rails, road lines, bridge legs and joint fit (Snug, Normal, Loose). The page shows and saves the track with them (`opt`). A choice that the track has no room for is refused with the reason.

- Each road width has its own set of Blender parts. Two lanes are in `models-racetrack.js`; the others are in `models-racetrack-1.js`, `-3.js` and `-4.js`, loaded when picked.
- Tight curves and the crossing work with up to 3 lanes, the loop and the hairpin spirals with up to 2 (`MOST` in `track.py`).
- The other choices move points of the baked models (`meshOfShape` in `models.js`). Gates and full-width ramps are stretched to the road's width.

## Room checks

`whyNot(id, end)` says why a piece does not fit: each piece has a row of discs along its middle line with a lowest and highest point (`roomOf`), and roads may cross only with 45 mm of headroom between them. The menu dims cards that do not fit. `connect(a, b)` searches (A*) for the shortest run of pieces between two ends; hills are tried second. It can fail when the track has walled itself in, and the page says so.

## The game

**Try it out!** opens a card with three cars, eight colours and up to three rivals. `buildCourse` turns the route into a line of samples 5 mm apart; cars move along it (`s`), across it (`d`) and above it, so the physics always match the pieces and props on the table: hills, banks, the loop, the jump over the gap, the shark pool, ramps, bumps, boost pads, oil, cones and stars.

- Desktop: arrows or WASD, Space for boost, Esc or P to pause.
- Phone: the car speeds up by itself; steer on the left, brake and boost on the right.
- An open track is a sprint to its end; a closed one is 3 to 8 laps, depending on its length.
- With one lane the cars pass through each other. Best times are kept per track and road width.
- A car that falls off or gets stuck is set back on the road.
- On a phone the race takes the whole window, over the site's own header (`wholeScreen`).
- The camera rises when the road behind the car is higher than the car, and ducks under gates (`clearView`).
- `PACE` in `drive.js` slows the whole race down or speeds it up.

`localStorage` holds the track (`mm-racetrack`) and the best times per track (`mm-racetrack-best`). Nothing is sent anywhere.

## Print tab

Lists every part the track needs with its count. The kit's `parts-list.txt` also says how each tower is stacked. Tapping a part puts it on the plate, and the engine's Export buttons save that part. **Whole kit** saves a zip with one file per part (`print-5x-straight.stl`) and `parts-list.txt`, through the engine's consent popup (`api.confirmDownload`). The viewer's Save STL and Send to Workshop take the part on the plate; opened for editing inside the Workshop, the page shows the whole track there.

For the checks the page lists every printed part as a preset; those are not shown on the page.

## Models

Blender runs as a Python module (`pip install bpy shapely manifold3d`):

```
python3 tools/racetrack/blender/bake.py mesh        # all parts; "mesh 0/4" to "mesh 3/4" each do a quarter, for four processes at once
python3 tools/racetrack/blender/bake.py pics        # menu pictures
python3 tools/racetrack/blender/bake.py pack        # writes programs/shared/models-racetrack.js
node tools/racetrack/build.mjs
```

`RACETRACK_LANES=1` (or 3, 4) in front of `mesh` and `pack` bakes the parts of another road width; do all four after a change to `track.py`. Pictures are made for two lanes only. Results are cached in `/tmp/racetrack-cache`.

## Checks

- `python3 tools/racetrack/fit.py [lanes] [random tracks] [rails legs fit]`: puts whole tracks together (`layout.mjs`) and looks for parts that run into each other, each gate over each piece included.
- `node tools/racetrack/check.mjs [lanes]`: every part of every road width, with the extremes of the options: watertight, support-free, size of the bed.
- `node tools/racetrack/sweep.mjs [random tracks] [lanes]`: ready-made and random tracks, the loop closer, and simulated races on all of them.
- `node scripts/ci/check-generator.mjs racetrack-builder`: every two-lane part watertight and support-free.
- `?start=<id>` opens a ready-made track; `?start=tile` is the homepage picture (`tools/tile-art/`), with a car drawn on it that is not part of any print.

On 2026-12-25 (second version): no parts ran into each other in about 4,500 touching pairs, 240 of 240 random tracks closed and could be driven at all four widths. Small overhangs are left on the loop drum (38 mm²), the giant duck (20 mm²), the low hairpins (4 to 8 mm²) and a few parts of other widths; the first three are in the baseline. The first version's note that every part was support-free was wrong: its check looked at one part only. The ramps, towers and about ten props were reshaped for it.

## Not proven

- The click of the tabs and clips (0.2 mm gaps in the model) and how level the joints sit. Print two straights first.
- Whether a real car makes it round the loop, over the jump and up the hills; that depends on the car. The game does not simulate a real toy car.
- How firmly tall towers stand when bumped. The storeys, feet and posts are only checked for fit, not for strength.
- The Low, High, Slim, Strong, Snug and Loose choices.
