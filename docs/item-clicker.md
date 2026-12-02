# Item Clicker (slot 163)

`programs/item-clicker.html`, bundle `fidgets`. A keyboard-switch clicker shaped like an item. Ten items: ice cream cone, hamburger, avocado, donut, cupcake, pizza, sushi, strawberry, mushroom, fried egg. **Nothing has been printed, and the switch dimensions are estimates from MX-style datasheets and are not measured.**

## Parts

Each item is two printed parts, both lying flat on the bed (Print layout):

- **Base**: the lower part of the item (cone cup, burger stack, avocado skin and flesh, ...), built from colour layers. It holds one MX-style switch from the top: a pocket for the switch housing, a plate hole, and room under the plate.
- **Cap**: the upper part of the item (scoop, top bun, pit, ...). Its flat underside has a cross socket that presses onto the switch stem. Decorations (cherry, seeds, sprinkles, spots) are separate colour parts.

The Assembled preview layout shows the cap above the base (Cap up) or at the bottom of its travel (Cap pressed). It is a preview only; the print check flags the floating cap there.

## Switch module dimensions (sliders, "Switch module" and "Cap socket")

| Setting | Default | Notes |
| --- | --- | --- |
| Switch hole in the plate | 14.0 mm | standard MX plate cut-out |
| Plate thickness | 1.5 mm | standard plate; the switch clips hook under it |
| Room under the plate | 5.5 mm | lower housing is about 5 mm; the hole widens under the plate in steps (no flat ledge) for the clips |
| Housing pocket | 16.2 mm wide, 6.6 mm deep | housing top is about 15.6 mm square |
| Stem cross | 4.0 x 1.3 mm plus 0.15 mm looseness | roof of the socket closes in 45 degree steps (no bridge) |
| Socket depth | 3.6 mm | usable depth, plus 0.6 mm of tapered roof |
| Gap under cap | 4.0 mm | key travel; the preview shows it |

All of these are guesses until a printed cap and base are tried with a real switch. Printed holes run small, so expect to raise "Socket looseness" and the hole size by 0.05 to 0.1 mm.

## Geometry

Built by lofts (`loft()` in the page): an outline of 96 points swept through slices with a per-slice scale and inset, with optional stepped holes (ledges and roofs are triangulated with `THREE.ShapeUtils`). Domes are quarter-circle slice sets. Base layers use 45 degree bottom chamfers instead of round edges so nothing overhangs. Item size scales the footprints (85 to 130 percent); below 85 percent the housing pocket would break through the walls.

## Checks

`check-mesh.mjs --all` is watertight with no print-check findings for the defaults and every preset; the Mushroom cap reads one small overhang warning (the 0.25 mm wide socket roof).

## Open items

Unprinted. The switch fit (plate hole, clip room, housing pocket depth, stem socket and the 4 mm gap) is unproven. The standard key clicker generator is being brought to the same module dimensions in a separate change; reuse its constants if they differ. Hologram tile and side-panel render still to be rendered.
