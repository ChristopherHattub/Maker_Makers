# Crocs Faceplate (slot 162)

`programs/crocs-faceplate.html`, bundle `jewelry`. A plate that covers most of the top of a clog and is held by split snap pegs through the shoe's charm holes. **Nothing has been printed, and no dimension was measured on a shoe.**

## Dimensions and where they come from

- The presets (kids small, kids big, adult small, adult medium, adult large) are estimates for plate size and hole spacing.
- Hole diameter: the default 10 mm comes from a third-party guide (about 0.4 inch). Crocs publishes no figure we found. Spacing between holes has no source at all: users measure it.
- The panel note under "Name or word" lists the peg positions in millimetres so they can be checked against the shoe. The "Fit test (print first)" preset is a thin plain plate with pins.

## Peg snapping

`pegLayout` places pegs on a hole grid given by spacing across, spacing between rows and lined-up or staggered rows. In a staggered grid the parity of "hole steps apart" differs between rows. Requested steps and rows are moved to the nearest arrangement whose pegs fit inside the outline (clear of the border) without touching each other, and the group may slide along the shoe. If nothing fits, two pegs are shown close together and the note says so. The grid is a simplification: real vamp holes follow curved rows.

## Builds

| Peg build | Plate | Art | Pegs |
| --- | --- | --- | --- |
| Separate snap pins (default) | show face up, counterbored holes | border and lettering raised | rivet pins print standing on their heads, split, with a 45 degree catch |
| Built in (one piece) | show face on the bed | border and lettering as flush 0.6 mm pockets filled by their own colour part | split pegs rise from the underside |

Pin and peg sizes: shaft = hole diameter minus twice the tolerance, catch radius = hole radius plus "Barb catch", slot = 2 x catch + 0.6 mm so each half can squeeze. The catch ledge sits 0.3 mm beyond the "Shoe thickness at the hole".

## Dome curve

Both curve sliders default to 0. Any dome needs supports. The plate and art are subdivided (`refine`) and bent; built-in pegs tilt to stand square to the surface. The support-free ways to get a curve are printing flat in TPU, or warming a flat PLA or PETG plate and pressing it onto the shoe (neither tried).

## Mesh notes

Plates are triangulated from loops with `THREE.ShapeUtils`; outline, cut-outs and glyphs get a 0.006 to 0.02 mm jitter so aligned points never produce dropped triangles. Glyph loops are cleaned of tiny knots (`unknot`). Fonts come from `shared/fonts-text.js` (SIL OFL, see [text-generator.md](text-generator.md)); the four offered fonts were swept over printable ASCII.

## Checks

`check-mesh.mjs --all` is watertight with no print-check findings for the defaults and every preset (no baseline entry needed). A one-off sweep of slider extremes, outline x pattern, fonts and tight sizes (434 builds) found no open or non-manifold edges.

## Open items

Unprinted: peg fit, snap strength (short PLA pegs in the one-piece build may crack; PETG or TPU is suggested), hole grid, plate sizes, inlay appearance. "Crocs" is a trademark of its owner; the page says it is not made or endorsed by Crocs.
