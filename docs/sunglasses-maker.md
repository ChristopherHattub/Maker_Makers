# Sunglasses Maker (slot 154)

`programs/sunglasses-maker.html`. Costume or toy sunglasses in seven lens styles with folding arms on print-in-place hinges. Prints with no supports. Printed plastic is not eye protection (the page says so).

## Styles and sliders

Wayfarer, Aviator, Round, Cat-eye, Hexagon, Square and Heart. Lens width and height stretch whichever outline is chosen; the gap between the lenses, rim width, brow bar thickness and frame depth shape the front. Arms: length (shortened automatically so both arms can fold), height, thickness, ear bend at the tip (0 = straight) and hinge clearance (0.3 to 0.5 mm, default 0.4).

## How it is built

The display is the glasses as worn (frame top at y = 0, front toward +z, arms toward -z). `printMeshes` turns it a half turn about the front-to-back axis, so the print stands on the brow bar with the arms open and pointing back. That is why nothing needs supports:

1. **Lens outline.** Each style is an inside-test in a unit box. The page casts 144 rays from the shape's centre, finds the edge of each by bisection, then scales the result to the chosen width and height. The same loop is the lens (a solid insert, same depth as the frame) and the inside of its rim.
2. **Rim.** The loop is offset outward by the rim width (normals averaged, corner offset kept from thinning). A rim edge that would face the bed at less than 45 degrees (the top arc of a round lens, the notch of a heart) is lifted straight up into the brow bar, so the rim gains a squared-off top instead of an overhang.
3. **Brow bar.** A box across the whole top, 0.6 mm deeper than the rims on both faces so overlapping faces never share a plane. It is the flat face on the bed.
4. **Hinge** (one per temple, built from a few revolved and extruded solids). The frame end piece reaches behind the frame and carries a plate with a pin hanging from it. The pin has a cone-shaped head on the bed. The arm's knuckle (a ring with a cone seat for the head) sits between the bed and the plate with 0.4 mm of air on every side (the seat is offset 0.57 mm horizontally so the gap measured square to the cone is still 0.4). The arm is a side profile swept sideways: flat on the bed, bottom edge rising toward the tip for the ear bend, so layers only shrink as they go up.
5. **Fold stagger.** The right pin sits one arm thickness plus 0.5 mm further back than the left, so the arms fold across each other. Fold the **left arm first**, then the right. Arms stop at about 90 degrees inward (they meet the end piece) and swing freely outward.

## Print check

`check-generator.mjs sunglasses-maker`: defaults and all 8 presets are watertight, no supports. A sweep of 161 variants (every style with every slider at min and max) is watertight and clean. A separate swing test (point-to-triangle distances, arms turned 0 to 90 degrees in the real fold order) shows at least 0.39 mm everywhere at the default clearance, and 0.5 mm between the folded arms. The print check's `bridgeGap` is 0.8 so the 0.4 mm gaps over the knuckle read as supported.

## Untested

Nothing is printed. Unproven: whether 0.4 mm gaps free up on your printer (raise the clearance slider to 0.5 if the arms are stuck; flex each arm once to break it loose), the strength of the thin arm profile and the 3.2 mm pin, and whether the arms are long enough to sit well (they are limited so both can fold; the default is 105 mm). The lenses are solid, same depth as the frame, so they are decorative: print them in a translucent filament or paint them in the Color tool.
