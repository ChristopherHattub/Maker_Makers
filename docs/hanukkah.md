# Hanukkah generators (slots 155-159 and 161)

Built from `tools/holiday/<name>.js` with the [holiday kit](holiday-kit.md); never edit the pages by hand. Hebrew letters and the shared pictures (menorah, dreidel, dove, oil jug, Star of David) are in `tools/holiday/hanukkah.js`. The letters are traced from Liberation Sans Bold (SIL Open Font License 1.1). All six are unprinted, so every fit and clearance is unproven.

| Slot | Page | What it is |
| --- | --- | --- |
| 155 | `dreidel-creator.html` | Five bodies and four tips. Letters (Nun Gimel Hey Shin, or Pe for Israel), pictures or a face on the sides, with sloping edges. The handle is a separate piece: a square peg pushes into the body (*Room around the peg*). The tip ends in a small ball so it spins well. |
| 156 | `menorah-creator.html` | Nine holders in six designs, the shamash always higher. Holes are 10.4 mm for standard candles by default. Printed toy candles push into the holes and must never be lit. |
| 157 | `gelt-chain.html` | Coins joined by links that print in place. A link lies on the bed under two lugs and turns on a pin; pins and holes are cones with the wide side down, so a link turns but cannot slip off (gap 0.45 mm). |
| 158 | `menorah-gear-toy.html` | A 14-tooth gear on the knob drives a hidden 56-tooth wheel (module 2). A colored band on the wheel comes up behind one more window every 20 degrees. Gears, clearances and band are worked out together. |
| 159 | `hanukkah-fidgets.html` | Spinners in eight shapes. The middle cap prints inside a ring with a V groove so it cannot fall out, or there is a seat for a 608 bearing. Arms can take coins as weights. |
| 161 | `infinity-cube.html` | Eight cubes in a loop, joined by eight print-in-place knuckle hinges (see below), with pictures in flat color, carved in, or spread over the whole cube. |

## Infinity cube (slot 161)

No published hinge layout was found, so the layout was derived by `tools/infinity-cube` (see its README). Cubes are a ring over a Hamiltonian cycle of the 2x2x2 block; each hinge sits on a seam of an outer face. Joint range is minus 90 to plus 180 degrees. Of 131,316 layouts, 24 fold through 33 positions; the one used (cycle 0, index 40332) has every hinge on an outer seam and none sharing an axis.

Knuckle hinge: three knuckles per hinge (owner, partner, owner) on a 1 mm pin owned by the first cube, 0.5 mm apart axially, with 0.45 mm radial clearance. Each cube is meshed on a 0.4 mm grid as smooth surfaces. Six hinges stand vertical when printed; two lie along Z and print their round bores as small arcs (the print check reports them; baseline).

For version 1, `tools/infinity-cube/verify-shapes.mjs run moves.json` folds the real printed shapes through the checked moves: 31 of 33 positions are reachable without collisions, including the second compact 2x2x2. Two positions (`20222022`, `22202220`, joint values in quarter turns) are blocked by hinge bulges. Version 2 keeps the same layout and sizes, and clips the outer thirds of every hinge to the cube faces so only the middle knuckle (about 2.9 mm) stands proud; the pivot line lies outside the faces, so a fully flush hinge would lose the pin retention. Collision tests use voxel samples, so they are not a substitute for a print.

Unproven: the 0.45 mm clearance, the bulge of the knuckles, whether the cubes fold smoothly by hand.
