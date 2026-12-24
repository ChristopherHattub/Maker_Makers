# Food Tower (slot 200)

`programs/food-tower.html`, bundle `toys`. A 3D stacking game that ends in a print: foods hang from a swinging chef's hat, the visitor drops them on a plate, and the finished tower can be downloaded as .STL or colored .OBJ. **Nothing here has been physically printed.**

The page is generated. Edit `tools/food-tower/` and run `node tools/food-tower/build.mjs`.

| File | What it holds |
| --- | --- |
| `foods.js` | Shape kit, the 35 foods (`FOODS`) and their collision shapes (`body`). `makeItem(kind, seed)` returns a food; the seed picks size, colors and toppings. |
| `sim.js` | The physics (`Sim`), the three difficulty levels (`LEVELS`), the pick of the next food, and `autoPlay` for tests. |
| `print.js` | The printed model: foods as they came to rest, base, name plaque, syrup drips. |
| `samples.js` | The preset towers, written by `node tools/food-tower/play.mjs --samples`. |
| `game.js` | The stage, input, score, cards and the generator config. |
| `play.mjs` | Plays without a browser: `node tools/food-tower/play.mjs [count] [seed] [level] [aim mm] [tag]`. |

## The game

- Tap, click, Space or Drop lets go; A turns, S tips over, D swaps the food (once per drop). `Aiming` picks the swinging hat or following the pointer. Three foods on the table end the round; Finish ends it early.
- Every tower is different: the order is random, each food's seed changes its size and toppings, and it is saved as `{ k: kind, s: seed, p: position, q: rotation }` exactly where the physics left it.
- `LEVELS` sets how far a slightly off drop is pulled toward the middle, how sticky foods are, and how many of the top foods stay loose. Deeper foods are fixed in place.
- The first two foods come from `STEADY`, so a round does not end on the first drop.
- The best height is kept in `localStorage` as `mm-food-tower-best`. Nothing is sent anywhere.
- The result card uses the normal Export buttons, so the consent modal always shows.

## Physics

Rapier 0.14.0 (Apache 2.0) is self-hosted in `vendor/rapier/` with its WebAssembly inlined, about 2 MB. It loads only when a game starts (or in the standalone download, where the engine inlines `vendorScripts`).

Collision shapes are cylinders, boxes, capsules and balls. **Do not use convex hulls**: resting flat on each other they creep and never settle, in every Rapier version tried (0.12 to 0.21).

## Syrup drips

A free stack is full of overhangs. `makeDrips` grids the tower at 1 mm and works down layer by layer: the outline of everything above continues, shrunk by a fixed amount per layer, which gives a smooth cone under each ledge. Where a cone or a low corner would end in the air, a strand runs on and leans toward the tower. The result is gridded again, and if more than 3 mm² still hangs, steeper cones are tried and the cleanest version is kept.

Random towers usually read "No supports needed" or a small warning. In a test of 28 random 12-food towers (14 Easy, 14 Normal), 23 had no red chip; the other five had spots of 3 to 17 mm². `Syrup drips: Off` brings supports back.

## Checks

- `node scripts/ci/check-generator.mjs food-tower`: watertight and support-free on the defaults and all presets.
- Preset seeds in `play.mjs` were picked because every food stayed on and the print check is clean. After changing a food, the physics or the drips, run `--samples`, build, and check again.

## Unproven (needs a real print)

- Whether slim drips and strands (about 3 mm thick) print cleanly, and thin foods such as the cheese slice.
- How well tall towers (up to 175 mm on a 78 mm base) stick to the bed; use a brim.
