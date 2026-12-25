# Lithophane Maker (slot 152)

`programs/lithophane-maker.html`. A picture becomes a relief that glows when lit from behind: thin where the picture is bright, thick where it is dark. The picture is read in the page (`FileReader`-style canvas read, longest side 640 px) and never leaves the browser. Without a picture, five built-in pictures drawn by code are used (Moon and stars, Mountain sunrise, Glowing heart, Ripples, Grey step test), so presets and the CI check need no file.

## Forms and print orientations

- **Flat panel**: `How the panel prints` is Standing on a base, Leaning back (8 to 30 degrees), Flat on the bed, or Hanging ornament (flat, with a 5.2 mm eyelet and at least 7 mm of frame on top).
- **Curved panel**: an arc of 60 to 300 degrees on a flat base; the width slider is the arc length.
- **Round lamp**: a full circle, one to four pictures around it, on a base ring that leaves the bottom open for a tealight or LED.
- **Faceted lamp**: 3 to 8 flat faces (4 is a cube lantern), each showing the picture, with mitred corners and a corner post (at least 1.2 mm frame).

The smooth side is the plan curve itself and the relief stands out from it (outward on lamps), so the picture reads from the viewer's side and the smooth side faces the light. When it is lit from behind the picture shows through either side.

## Geometry

Every form is a grid of columns along the plan curve (line, arc, circle or polygon, one column per detail step) and rows up the height. Each grid point has a thickness `T`. The smooth grid sits on the curve; the relief grid is offset outward by `T` times the corner mitre factor (`1 / cos(pi / sides)` at lamp corners). Walls close the top and bottom, and the sides of open forms.

`T` comes from the grey picture: `thin + (thick - thin) * dark^gamma`, after an optional auto contrast stretch (1% and 99% percentiles), brightness, negative, and a box blur ("Soften"). A signed-distance outline (rectangle, rounded, oval, heart, arch) blends the picture into a frame of full thickness; `Frame width` 0 lets the picture fill the panel. Zoom, move, turn and mirror use a cover fit into the window, so the picture is never stretched.

Triangle counts: about 40k to 120k at the default 0.6 mm detail. The resolution is capped near 40 000 grid cells, so very big panels get a coarser pitch.

## Printing

- **Support-free** (the default for every upright form): going up, the relief may grow by at most about 42 degrees from vertical. Hard picture edges (for example the frame edge) become 42 degree ramps instead of overhangs. `Full detail` turns this off and may need supports.
- Leaning back shears the model (`z -= y * tan(lean)`) so every layer stays flat; the back (smooth) plane overhangs by the lean angle (at most 30 degrees).
- Flat on the bed and Hanging lie smooth side down, so the relief needs no limit at all.
- Use white filament and 0.1 or 0.12 mm layers; thin 0.8 mm walls are two perimeters. Light it from behind.
- The print check runs with `cell: 0.6`, because the default cell grows with the model and loses 0.8 mm walls on big lamps.

## Checked

`check-generator.mjs lithophane-maker`: defaults and all 8 presets watertight, no supports needed. A sweep of 441 variants (7 form and layout combinations, every slider at min and max, every built-in picture and every window shape) is watertight and clean at 0.9 mm detail.

## Untested

Nothing is printed. Untested on a printer: how the 42 degree ramps look in a real print, the thinnest wall at your layer height, and how bright 0.8 mm of your filament is. Pictures with very noisy detail may need more Soften. The 640 px read limit and 0.3 to 1.0 mm detail are the resolution limits.
