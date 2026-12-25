# Item Clicker (slot 163)

`programs/item-clicker.html`, bundle `fidgets`. Twelve pocket clickers around one MX-style keyboard switch: avocado, burger, donut, cupcake, ice cream, soft serve, egg toast, maki roll, strawberry, pizza slice, mushroom, cat paw. Fidget pieces are dragged onto the body. **Nothing has been printed**; every fit below was checked in CAD simulation or by script only.

The page is generated. Edit `tools/item-clicker/`, never the page.

| File | What it is |
| --- | --- |
| `cad/*.part`, `cad/*.asm` | CAD sources of everything that has to fit: switch seat, stem socket, fidget sockets, snap peg, all pieces, plus stand-ins for the switch and the movement tests |
| `parts.js` | those parts as meshes, packed by `bake.mjs <folder of STL files>` (only after a CAD change) |
| `shapes.js` | the twelve bodies and buttons as distance functions, placement rules, `build()` |
| `loadout.js`, `stage.js`, `page.js`, `theme.css` | starter sets, the arcade stage and sounds, the menu with drag and drop, colours |
| `build.mjs` | writes the page (also uses `tools/flexi-v2/kit.js` and `tools/tabletop-v2/mesher.js`) |
| `cards.mjs` | draws the menu pictures into `assets/style-cards/item-clicker.webp`; run it after changing a shape, skin or piece |
| `check.mjs` | the click, wall and placement checks in numbers |

## The mechanism

Heights are above the top of the plate. The first version could not click on a real switch: its button was flat underneath and stayed 4.4 mm above the housing, but an MX stem stands only about 3.6 mm out of it. The button now has a round post that follows the stem into the switch.

| Measure | Value |
| --- | --- |
| Plate hole, thickness | 14.15 mm square, 1.5 mm |
| Room under the plate | 15.1 mm square with a flat 0.5 mm ledge for the clips, 7.1 mm deep, closed floor |
| Housing top, stem top at rest | 6.6 mm, 10.2 mm |
| Button foot at rest, pressed | 6.5 mm, 2.5 mm (4 mm of travel) |
| Stem socket | 4.2 x 1.35 mm cross, 4 mm deep, in a 5.5 mm post (Snug 4.1 x 1.25, Loose 4.3 x 1.45) |
| Gap round the button | 0.6 mm |

The sizes come from published MX figures (14 x 14 mm cutout, 1.5 mm plate, 4 mm travel); the switch opening is an estimate drawn on the tight side. The button's hollow closes at 45 degrees, so button and body both print face up with no supports. The Size slider stretches the outline only, so it never touches the mechanism.

## Fidget pieces

Dial, gear, spinner, flower, joystick, roller, slider and nut and bolt share one split snap peg and print face down with the peg up. The slider's pad prints inside its frame. The roller needs a 10 mm piece of 1.75 mm filament as its axle. Dimple, ridges, bubble dots and key loop are part of the body.

Simulated in PLA the peg takes about 12 N to push in and 16 N to pull out on a usual printer (tight printer 22 / 31 N, loose about 1 N), hence the Fidget peg fit slider. PETG lasts longer. A socket on a side wall is `sleeve_side.part`, whose bore is peaked so it closes without supports.

Placement (`seat()` and `fits()` in `shapes.js`): a piece stands upright on the face or level on a side, on a small collar. It is refused when any part of it comes within 1.2 mm of the button's well above the plate, when its socket would meet the well, the switch room or the outside, when it would hit the table, or when it meets another piece. While dragging, a refused piece jumps to a free place close by on the screen, except over the button. After a size change, pieces that no longer fit are left out and marked in the loadout. Each clicker keeps its own set; sets travel with the model to the Workshop (`embedState`).

## Checks

- `node tools/item-clicker/check.mjs`: the button against the well and the housing over the whole travel at every slider end, wall over the switch room (at least 0.8 mm), and thousands of tried placements.
- `check-mesh.mjs --all`: all twelve starter sets are watertight with no print-check errors.
- Known small overhangs: Size 130% and Neck length 40 on the avocado.
- In CAD: `no_collisions()` for the press, the slider and the nut on its thread, and the peg turning in its socket.

## Open items

Print one and try it with a real switch: seat, stem socket, snap pegs, slider (0.4 mm gaps) and nut (0.35 mm) are unproven. The page has no Sculpt tab, because the printed layout differs from the model on screen.
