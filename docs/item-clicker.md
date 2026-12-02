# Item Clicker (slot 163)

`programs/item-clicker.html`, bundle `fidgets`. A keyboard-switch clicker shaped like an item. Eleven items: ice cream cone, soft serve, hamburger, avocado, donut, cupcake, pizza, sushi, strawberry, mushroom, fried egg. **Nothing has been printed, and the switch dimensions are estimates from MX-style datasheets and are not measured.**

## Parts

Each item is two printed parts, both lying flat on the bed (Print layout):

- **Base**: the lower part of the item (cone cup, burger stack, avocado skin and flesh, ...), built from colour layers. It holds one MX-style switch from the top: a pocket for the switch housing, a plate hole, and room under the plate.
- **Cap**: the upper part of the item (scoop, top bun, pit, ...). Its flat underside has a cross socket that presses onto the switch stem. Decorations (cherry, seeds, sprinkles, spots) are separate colour parts.

The Assembled preview layout shows the cap above the base (Cap up) or at the bottom of its travel (Cap pressed). It is a preview only; the print check flags the floating cap there.

## Design sliders

The Item picker, Item size and Cap height are always shown. Below them one "<item> design" section appears for the selected item (`showIf` on each slider), for example Ice cream design (scoop width, skirt ruffle, cherry), Burger design (bun height, sesame seeds, cheese, lettuce), Donut design (frosting thickness, drips, sprinkle count) or Soft serve design (coil count, coil height, shrink, wobble, curl tip, cone width). Presets only set the item; each item keeps its own slider values. Soft serve is a stack of shrinking wobbly coils on a waffle cone with a curled tip.

## Switch module dimensions (fixed, not sliders)

These match the Key Clicker (key-clicker.md, once that change is on main) so both generators fit the same switch. The numbers are duplicated in each page, not shared code: a shared script would change the page tag set the standalone bundler and `check-mesh.mjs` depend on. If you change one, change the other.

| Setting | Default | Notes |
| --- | --- | --- |
| Switch hole in the plate | 14.15 mm | 14.0 nominal + 0.15 print tolerance |
| Plate thickness | 1.5 mm | standard plate; the switch clips hook under it |
| Room under the plate | 7.2 mm | 15.0 mm square at the bottom, narrowing to the hole in 45 degree steps under the plate (no flat ledge); open at the bottom so the pins pass |
| Housing pocket | 15.9 mm wide, 6.6 mm deep | housing is 15.6 mm square and 6.6 mm high, so it sits flush with the base top (the Key Clicker pocket is 4.0 mm deep) |
| Socket cross | 4.2 x 1.4 mm | MX stem is 4.0 x 1.3; roof closes in 45 degree steps (no bridge) |
| Socket depth | 4.0 mm | usable depth, plus 0.6 mm of tapered roof |
| Gap under cap | 4.4 mm | 6.6 + 4.4 = 11.0 mm cap rest height above the plate, same as the Key Clicker |

These are constants in the page (`SW`), no longer sliders, so no setting can break the fit. All unproven until a printed cap and base are tried with a real switch.

## Geometry

Built by lofts (`loft()` in the page): an outline of 96 points swept through slices with a per-slice scale and inset, with optional stepped holes (ledges and roofs are triangulated with `THREE.ShapeUtils`). Domes are quarter-circle slice sets. Base layers use 45 degree bottom chamfers instead of round edges so nothing overhangs. Item size scales the footprints (85 to 130 percent); below 85 percent the housing pocket would break through the walls.

## Checks

`check-mesh.mjs --all` is watertight with no print-check findings for the defaults and every preset;.

## Open items

Unprinted. The switch fit (plate hole, clip room, housing pocket depth, stem socket and the 4 mm gap) is unproven. The standard key clicker generator is being brought to the same module dimensions in a separate change; reuse its constants if they differ. Hologram tile and side-panel render still to be rendered.
