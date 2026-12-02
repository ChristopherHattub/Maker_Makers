# Hanukkah generators (slots 155-159 and 161)

Group `hanukkah` in `js/programs.js`. All six are unprinted; every claim about fit and clearance is unproven until a real print. Each page embeds its own copy of the geometry kit (as the Fidget Spinner does); the Hebrew block letters are drawn as stroke polylines in each page (`HEB`), because the site loads no fonts. **Letter shapes are hand drawn: check them with someone who reads Hebrew before relying on them.**

| Slot | Page | What it is |
| --- | --- | --- |
| 155 | `dreidel-creator.html` | Rounded polygon body (4, 5, 6, 8 sides, or rounded square) on a tapered point, four handle styles, raised Nun Gimel Hey Shin (or Pe), optional plates. Prints point down. Keep point height at least the width so the slope stays at or under 45 degrees. Letters and plates have 45 degree walls so they need no support. |
| 156 | `menorah-creator.html` | Nine lights. Curved branches (Bezier arms kept at least `angle` degrees above horizontal; the cup height grows automatically until the outer arm is steep enough), Chevron, Straight row, Circle. Cups are lathes with a 45 degree cone underside; hole width defaults to 10.4 mm for standard Hanukkah candles. Optional printed candles and 0 to 8 flames. |
| 157 | `gelt-chain.html` | Coins plus print-in-place links. Each link lies on the bed (1.4 mm) with a 0.45 mm hole clearance round a 2 mm peg that hangs from a lug on the coin (lug underside 0.4 mm above the link). Hinges turn in the plane, so the chain drapes flat or curves (`bend`). `printCheckOptions.bridgeGap` is 0.9 for the lug gap. |
| 158 | `menorah-gear-toy.html` | Face-up plaque, 128 x 160 mm. A hidden 56-tooth wheel (module 2) sits on the bed under a top plate with a 0.4 mm gap; a 14-tooth pinion with a shaft through the plate and a thumb wheel drives it (4:1, 80 degrees of crank per night). A 168 degree gold band on the wheel sits under eight flame windows on a 46 mm radius arc, 20 degrees apart, so each quarter turn lights one more flame from the right. `build()` checks every night's lit set (also `_reveal` for tests). The plate bridges 0.4 mm over the gears and about 3 mm over tooth gaps; the print check reports that (baseline). |
| 159 | `hanukkah-fidgets.html` | The Fidget Spinner engine (see [fidget-spinner.md](fidget-spinner.md)) with Hebrew letters on the arms and a dreidel or Star of David hub emblem. |
| 161 | `infinity-cube.html` | Eight 20 mm cubes in a ring, 0.5 mm apart, joined by print-in-place knuckle hinges on the outer seams (see below). Blue and white cubes, Star of David or dreidel diamond engraved on every face except the underside. |

## Infinity cube (slot 161)

No published hinge layout was found, so the layout was derived by `tools/infinity-cube` (see its README). Cubes are a ring over a Hamiltonian cycle of the 2x2x2 block; each hinge sits on a seam of an outer face. Joint range is minus 90 to plus 180 degrees. Of 131,316 layouts, 24 fold through 33 positions; the one used (cycle 0, index 40332) has every hinge on an outer seam and none sharing an axis.

Knuckle hinge: three knuckles per hinge (owner, partner, owner) on a 1 mm pin owned by the first cube, 0.5 mm apart axially, with 0.45 mm radial clearance. Each body is sampled on its own grid with the cube faces on grid planes and meshed as voxel faces (about 540,000 triangles, so the STL is large). Six hinges stand vertical when printed; two lie along Z and print their round bores as small arcs (the print check reports them; baseline).

`tools/infinity-cube/verify-shapes.mjs run moves.json` folds the real printed shapes through the checked moves: 31 of 33 positions are reachable without collisions, including the second compact 2x2x2. Two positions (`20222022`, `22202220`, joint values in quarter turns) are blocked by hinge bulges. The default "Flush ends" style clips the outer thirds of every hinge to the cube faces so only the middle knuckle (about 2.9 mm) stands proud; the pivot line lies outside the faces, so a fully flush hinge would lose the pin retention. Collision tests use voxel samples, so they are not a substitute for a print.

Unproven: the 0.45 mm clearance after voxel staircasing (worst case about 0.1 mm), the bulge of the knuckles, whether the cubes fold smoothly by hand.
