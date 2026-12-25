# Toys v2

Eleven toys and games rebuilt on 2026-12-25 with the picture menu of [tabletop v2](tabletop-v2.md): Styles first (one row of picture cards per option), Parametric second, full colour, and a playroom rug in the 3D view. **Gravity Walker** (122), **Mangle Rack Walker** (137), **Marble Run** (109), **Zoetrope** (121), **Kalimba Maker** (120), **Energy Saber** (110), **Cryptex Puzzle Box** (151), **Animal ring stackers** (130), **Console Faceplate** (106), **Audio Box Figure** (160) and **Character Creator** (138). The twelfth of the group, the [Food Tower](food-tower.md) (200), already had this style and got faces on its foods.

**Nothing here has been printed.** Every fit is checked in simulation or by calculation only.

## Files

The pages are generated. Edit `tools/toys-v2/` and run `node tools/toys-v2/build.mjs [name ...]`; never edit `programs/<name>.html` by hand.

| File | What it holds |
| --- | --- |
| `critters.js` | The 23 shared animals (`ZOO`: 14 critters and 9 long-necked or wild ones), hats, moods, little scenery (`decor`), grip patterns, and the base outlines (`SHAPES`, `shape2`). A change here changes several pages: rebuild all of them |
| `playroom.js` | The rug and floor, the word box, helpers for things that are only shown |
| `theme.css` | Page colours |
| `<name>.js` | One generator. Everything before `//#page` is plain geometry and also runs in a worker (no `window`, `document` or `THREE`); the page settings follow |

The kit underneath is `tools/flexi-v2/kit.js`, `tools/tabletop-v2/` and `tools/home-v2/plates.js`. Rebuild these pages after changing any of them.

## The generators

- **Gravity Walker:** Many animals, hats, neckwear and six ramps. The mechanism is the one in [gravity-walker.md](gravity-walker.md).
- **Mangle Rack Walker:** any animal rides the rack in front of a scene. Mechanism in [mangle-walker.md](mangle-walker.md).
- **Marble Run:** eight worlds, six rails, a Simulate tab. Layout rules in [marble-run.md](marble-run.md).
- **Zoetrope:** 14 films and ten drums. [zoetrope.md](zoetrope.md).
- **Kalimba Maker:** 15 bodies, tuned tines, tap to play. [kalimba-maker.md](kalimba-maker.md).
- **Energy Saber:** hilt shapes, guards, charms, tips and blade colours picked from cards (these replace the old Hilt parts tab). [energy-saber.md](energy-saber.md).
- **Cryptex Puzzle Box:** 12 styles, 23 toppers, seven feet, letter, digit or picture rings, and a Play tab that tries a word. The word reads from the top ring down. [cryptex-puzzle-box.md](cryptex-puzzle-box.md).
- **Animal ring stackers:** 21 animals, seven ring shapes, ten patterns, seven bodies. The rod is a circle with a flat at the back, so rings and head only go on facing forward. Shown assembled, printed side by side on the plate.
- **Console Faceplate:** 31 pictures in up to four stepped colour layers, seven rims, four kinds of vent holes and a name banner. Four **fixed** sizes, estimated and not measured: 160 x 92, 178 x 100, 380 x 250 and 148 x 298 mm. The sizes are not adjustable and no console is named anywhere, both on purpose.
- **Audio Box Figure:** 23 characters with moods, hats, neckwear and things to hold, on nine base outlines. A cone roof closes the magnet pocket without a bridge. Pockets and sizes in [audio-box-figure.md](audio-box-figure.md).
- **Character Creator:** big-headed heroes with 11 races, 16 classes, six poses and 24 companions. A class fills every slot (outfit, headgear, both hands, back, hair, beard) and each slot can be changed alone. Staffs, bows and shields reach the ground, so they need no supports.

## Rules learned here

- Every setting that changes a mesh belongs in the key given to `keep`, or the old mesh is shown.
- `sculpt` with `prop: 1` fills under overhangs at 45 degrees, tapering inward. The part must be rooted in the body, or its box must reach down to the bed. Thin rods that stick out sideways can't be propped: lay them on the skin.
- Snap vertices to a cutting line only within about 0.012 mm before `slices`, and keep cutting lines off x = 0; otherwise folded slivers leave open edges.

## Checks

```
node tools/tabletop-v2/check.mjs <name> [--shard 1/4]     # looks, options and slider ends: watertight and overhangs
node scripts/ci/check-generator.mjs <name>                 # defaults and looks against the baseline
node tools/gravity-walker/walk-sim.mjs --robust            # does the walker walk?
node tools/mangle-walker/mesh-sim.mjs                      # do the teeth foul?
```

All looks are closed solids. 31 looks keep small overhang spots, listed in `ci/printability-baseline.json`: the walker's round soles and heads (10 looks, 12 to 57 mm²), nine Character Creator looks (8 to 29 mm², under sleeves, capes and hat brims) and twelve more spread over the others (24 mm² or less). They should print a little rough without supports.

After changing a look or a default, redraw the style cards (`node tools/tabletop-v2/cards.mjs <name>`), the [hologram tile](hologram-tiles.md) and the [side-panel picture](homepage.md#side-panel-previews-full-colour).

## Unproven (needs a real print)

The print-in-place gaps (walker hinge, zoetrope drum, saber tubes, cryptex rings, mangle rack), the pitch of the kalimba, the ring fit of the stackers, the magnet and tag pockets, the faceplate sizes, and thin parts such as antlers, wands, whiskers and glasses. First test prints: the Cryptex and the Gravity Walker.
