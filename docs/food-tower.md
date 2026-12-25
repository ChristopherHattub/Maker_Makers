# Food Tower (slot 200)

`programs/food-tower.html`, bundle `games`. A 3D stacking game that ends in a print: foods hang from a swinging chef's hat, the visitor drops them on a plate, and the finished tower can be downloaded as a colored .OBJ. **Nothing here has been physically printed.**

The page is generated. Edit `tools/food-tower/` and run `node tools/food-tower/build.mjs`.

| File | What it holds |
| --- | --- |
| `foods.js` | Shape kit, the 28 foods (`FOODS`) and their collision shapes (`body`). `makeItem(kind, seed)` returns a food; the seed picks size, colors and toppings. |
| `sim.js` | The physics (`Sim`), the two difficulty levels (Normal, Wobbly) (`LEVELS`), the pick of the next food, and `autoPlay` for tests. |
| `print.js` | The printed model: foods as they came to rest, plate and name plaque. |
| `samples.js` | The tower on the start screen, written by `node tools/food-tower/play.mjs --samples`. |
| `game.js` | The stage, input, score, cards and the generator config. |
| `play.mjs` | Plays without a browser: `node tools/food-tower/play.mjs [count] [seed] [level] [aim mm] [tag]`. |

## Faces

Every food has a small face on its front (`face()` in `foods.js`): eyes, cheeks and a mouth in the food colours, half sunk into the skin and at most 0.9 mm proud. The seed picks one of four moods. The parts are marked soft, so the physics and the slope of the next food ignore them. `nextFood` turns foods at most about 30 degrees, which keeps the faces to the front; the Turn button still turns them further.

## The game

- The game fills the view: `body.mm-game-full` hides the side panel, which only opens for **Edit tower**. The start card holds the choices as square pictures (difficulty and menu, kept in `OPT`), rendered once from the real foods by `pictures()`. **Play again** returns to that card.
- The swinging hat is the only way to aim. Tap, click, Space or Drop lets go; A turns, D swaps the food (once per drop). Three foods on the table end the round; Finish ends it early.
- A held food drops by itself after `DROP_TIME` (4 seconds of game time). The bar under the food's name shows what is left. A swapped-in food gets a fresh timer.
- The sound button stays at the top right on every tab. Mute is remembered in `localStorage` as `mm-food-tower-mute`.
- Every tower is different: the order is random, each food's seed changes its size and toppings, and it is saved as `{ k: kind, s: seed, p: position, q: rotation }` exactly where the physics left it.
- `LEVELS` sets how far a slightly off drop is pulled toward the middle, how sticky foods are, and how many of the top foods stay loose. Deeper foods are fixed in place.
- The first food hangs still over the middle of the plate, lands flat and is fixed there, so every tower has a firm base.
- The best height is kept in `localStorage` as `mm-food-tower-best`. Nothing is sent anywhere.
- The result card has Print and Edit tower. Print uses the engine's popup, so the consent always shows.

## Physics

Rapier 0.14.0 (Apache 2.0) is self-hosted in `vendor/rapier/` with its WebAssembly inlined, about 2 MB. It loads only when a game starts.

Collision shapes are a cylinder or a box with a narrower foot (`bodyOf`). **Do not use convex hulls**: resting flat on each other they creep and never settle, in every Rapier version tried (0.12 to 0.21).

## Foods that stack and print

Only foods that make a good tower are served. The first version had 35, and 11 of them (apple, orange, strawberry, banana, drumstick and other round or pointed ones) rolled or tipped once something sat on them, so they were dropped or remade as flat slices. The rules for a recipe:

- Flat top and bottom, round or square outline. Toppings stand less than a millimetre proud and are marked soft: the next food covers them.
- `makeItem` scales every food to about the same width (19.5 to 22.5 mm radius) and bevels its underside.
- `edge()` puts rings up every tall wall, so the wall and its decorations bend together when an underside is sloped (without them the holes of the Swiss cheese floated beside it).
- `edge()` bevels the bottom edge instead of rounding it, because a rounded bottom edge starts as a flat overhang.

Where a food sticks out past the one below, `placeItems` draws its underside in to a 45 degree slope that starts at the top edge of the lower food (`SLOPE`). The foods hold each other up with no material between them, and stay separate and recognizable. They overlap by 0.6 mm (`SINK`), which is what fuses them into one print.

In a test of 8 random 14-food Normal towers with neat drops, 2 had a red spot; sloppy or Wobbly towers do worse.

## Editing and printing the tower

- The only tower that can be edited is the one from the last game. **Edit tower** (the Parametric tab, `modelTabLabel`) stays locked with `api.lockModel(true)` until a game has been played. `SAMPLE` only decorates the start screen and gives CI something to check.
- Controls: print size, `Shrink tower to fit height`, and the plaque text as picture choices (`dots: true`). The name field shows only while Name is picked. There are no presets, bases or syrup options.
- The plaque letters are inlaid: `makePlaque` leaves pockets in the front and fills them, so the lettering ends flush with the face.
- There is no Color or Print tab (`hideColorTab`, `printButton`). The green PRINT button opens one popup with the file name, the safety consent and Export .OBJ, which saves the colored .obj zip.
- The picnic colors are tokens (`body.mm-soft.picnic`) in `build.mjs`, like the other soft themes.

## Checks

- `node scripts/ci/check-generator.mjs food-tower`: watertight and support-free on the start-screen tower (there are no presets).
- The `SAMPLE` seed in `play.mjs` was picked because every food stayed on and the print check is clean. After changing a food or the physics, run `--samples`, build, and check again.

## Unproven (needs a real print)

- Whether the 0.6 mm overlap holds the foods together well, and whether the 45 degree undersides print cleanly.
- How well tall towers (up to 175 mm on a 78 mm base) stick to the bed; use a brim.
