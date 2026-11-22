# Hanukkah generators (slots 155-159)

Group `hanukkah` in `js/programs.js`. All five are unprinted; every claim about fit and clearance is unproven until a real print. Each page embeds its own copy of the geometry kit (as the Fidget Spinner does); the Hebrew block letters are drawn as stroke polylines in each page (`HEB`), because the site loads no fonts. **Letter shapes are hand drawn: check them with someone who reads Hebrew before relying on them.**

| Slot | Page | What it is |
| --- | --- | --- |
| 155 | `dreidel-creator.html` | Rounded polygon body (4, 5, 6, 8 sides, or rounded square) on a tapered point, four handle styles, raised Nun Gimel Hey Shin (or Pe), optional plates. Prints point down. Keep point height at least the width so the slope stays at or under 45 degrees. Letters and plates have 45 degree walls so they need no support. |
| 156 | `menorah-creator.html` | Nine lights. Curved branches (Bezier arms kept at least `angle` degrees above horizontal; the cup height grows automatically until the outer arm is steep enough), Chevron, Straight row, Circle. Cups are lathes with a 45 degree cone underside; hole width defaults to 10.4 mm for standard Hanukkah candles. Optional printed candles and 0 to 8 flames. |
| 157 | `gelt-chain.html` | Coins plus print-in-place links. Each link lies on the bed (1.4 mm) with a 0.45 mm hole clearance round a 2 mm peg that hangs from a lug on the coin (lug underside 0.4 mm above the link). Hinges turn in the plane, so the chain drapes flat or curves (`bend`). `printCheckOptions.bridgeGap` is 0.9 for the lug gap. |
| 158 | `menorah-gear-toy.html` | Face-up plaque, 128 x 160 mm. A hidden 56-tooth wheel (module 2) sits on the bed under a top plate with a 0.4 mm gap; a 14-tooth pinion with a shaft through the plate and a thumb wheel drives it (4:1, 80 degrees of crank per night). A 168 degree gold band on the wheel sits under eight flame windows on a 46 mm radius arc, 20 degrees apart, so each quarter turn lights one more flame from the right. `build()` checks every night's lit set (also `_reveal` for tests). The plate bridges 0.4 mm over the gears and about 3 mm over tooth gaps; the print check reports that (baseline). |
| 159 | `hanukkah-fidgets.html` | The Fidget Spinner engine (see [fidget-spinner.md](fidget-spinner.md)) with Hebrew letters on the arms and a dreidel or Star of David hub emblem. |

## Not built yet

The **infinity cube** (8 hinged cubes with Hanukkah icons). The working layout has 4 hinge links per cube (16 links), not the plain neighbour graph, and I could not verify the geometry. It needs a hinge layout and a kinematic check before it is added to slot 159 (as a Type switch) or its own slot.
