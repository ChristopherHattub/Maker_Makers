# Racetrack Builder (slot 202)

`programs/racetrack-builder.html`, bundle `toys`. A track for toy cars built piece by piece on a table, with a driving game on exactly the track that was built. There are no sliders. **Nothing here has been physically printed.**

The page is generated. Edit `tools/racetrack/` and run `node tools/racetrack/build.mjs`; never edit the page or `programs/shared/models-racetrack.js` by hand.

| File | What it holds |
| --- | --- |
| `src/models.js` | Unpacks the Blender models, shades them, and holds the colours and the eight styles (`THEMES`) |
| `src/track.js` | The track: ports, room checks, bridge towers, prop spots, the route, the loop closer (`connect`), ready-made (`READY`) and random tracks, the parts list (`kit`) |
| `src/builder.js` | The table: glowing ends, picking, swapping, props, undo, the menu, camera and autosave |
| `src/drive.js` | Car physics, the computer drivers and bumping, without any drawing, so that Node can run it |
| `src/game.js` | The race: scenery, cars, sound, HUD, touch buttons, cards |
| `src/print.js` | The Print tab's parts list and the kit download |
| `src/config.js` | The assembled model and the generator config |
| `blender/` | The models: `track.py` (27 parts), `props.py` (29), `cars.py` (3), `pieces.py` (20 menu cards), `geo.py`, `look.py` (contact sheet) |

## The pieces

A piece on the menu is one or more printed parts (a wide curve is three). Sizes are in mm.

| | |
| --- | --- |
| Grid | 150 (pieces sit on half cells of 75) |
| Road | 76 wide, 68 between the rails: any car up to about 55 mm wide, such as a 1:64 toy car |
| Plate | 3.6 thick, rails 8 high |
| Bridge level | 60 up per level, two levels at most, with a printed tower under every raised joint |
| Print size | Every part fits a 180 mm bed |

Every plate has a puzzle tab and a socket at each end, so any end fits any other end; parts click straight down. Clips on the sides hold the props. Ramps and other things on the road lie loose on it.

`whyNot(id, end)` says why a piece does not fit: each piece has a row of discs along its middle line with a lowest and highest point (`roomOf`), and roads may cross only with 45 mm of headroom between them. The menu dims cards that do not fit. `connect(a, b)` searches (A*) for the shortest run of pieces between two ends; hills are tried second. It can fail when the track has walled itself in, and the page says so.

## The game

**Try it out!** opens a card with three cars, eight colours and up to three rivals. `buildCourse` turns the route into a line of samples 5 mm apart; cars move along it (`s`), across it (`d`) and above it, so the physics always match the pieces and props on the table: hills, banks, the loop, the jump over the gap, the shark pool, ramps, bumps, boost pads, oil, cones and stars.

- Desktop: arrows or WASD, Space for boost, Esc or P to pause.
- Phone: the car speeds up by itself; steer on the left, brake and boost on the right.
- An open track is a sprint to its end; a closed one is 3 to 8 laps, depending on its length.
- A car that falls off or gets stuck is set back on the road.
- On a phone the race takes the whole window, over the site's own header (`wholeScreen`).
- The camera rises when the road behind the car is higher than the car, and ducks under gates (`clearView`).
- `PACE` in `drive.js` slows the whole race down or speeds it up.

`localStorage` holds the track (`mm-racetrack`) and the best times per track (`mm-racetrack-best`). Nothing is sent anywhere.

## Print tab

Lists every part the track needs with its count. Tapping a part puts it on the plate, and the engine's Export buttons save that part. **Whole kit** saves a zip with one file per part (`print-5x-straight.stl`) and `parts-list.txt`, through the engine's consent popup (`api.confirmDownload`). The viewer's Save STL and Send to Workshop take the part on the plate; opened for editing inside the Workshop, the page shows the whole track there.

For the checks the page lists every printed part as a preset; those are not shown on the page.

## Models

Blender runs as a Python module (`pip install bpy shapely manifold3d`):

```
python3 tools/racetrack/blender/bake.py mesh        # all parts; "mesh 0/4" to "mesh 3/4" each do a quarter, for four processes at once
python3 tools/racetrack/blender/bake.py pics        # menu pictures
python3 tools/racetrack/blender/bake.py pack        # writes programs/shared/models-racetrack.js
node tools/racetrack/build.mjs
```

Results are cached in `/tmp/racetrack-cache`.

## Checks

- `python3 tools/racetrack/fit.py`: joins every kind of joint, tower and clip and looks for parts that run into each other.
- `node tools/racetrack/sweep.mjs [random tracks]`: ready-made and random tracks, the loop closer, and simulated races on all of them.
- `node scripts/ci/check-generator.mjs racetrack-builder`: every part watertight and support-free.
- `?start=<id>` opens a ready-made track; `?start=tile` is the homepage picture (`tools/tile-art/`), with a car drawn on it that is not part of any print.

On 2026-12-25: all 56 parts are support-free, no part ran into another, and 150 of 150 random tracks closed and could be driven.

## Not proven

- The click of the tabs and clips (0.2 mm gaps in the model) and how level the joints sit. Print two straights first.
- Whether a real car makes it round the loop, over the jump and up the hills; that depends on the car. The game does not simulate a real toy car.
- Stability of bridges on their towers when bumped.
