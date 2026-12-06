# Modular Wall Shelf (slot 164)

`programs/modular-shelf.html`, bundle `decor`. A wall-art "dollhouse" shelf built from stackable pieces. **Nothing has been printed.**

## Structure

- **Levels** (1 to 6, bottom to top). Each level is a closed box (two side walls and a floor slab; the next level's floor is its ceiling), so every combination is a complete shelf. A level is one of four piece types, each with style variants and its own sliders:
  - Hallway: open hall, arcade (front arches), display ledge, colonnade.
  - Stairs: straight flight, twin flights (V), pyramid (A); niche shape (none, arch, round, square), size and depth. The floor slab above leaves an opening over the lower steps.
  - Plant room: greenhouse frame, planter troughs, terraced ledges.
  - Library: cubby grid, arch wall.
- **Crown** on top: balcony + room, room only, balcony only or flat roof. Railing styles (balusters, cross lattice, arches, round cutouts) and roof styles (gable, flat parapet, shed, barrel vault) plus optional scalloped trim.
- **Parametric tab**: overall width, level height, depth, wall, floor and back thickness, wall hanging holes. Per-level height scale is in Sections.
- **Sections tab**: starter layouts, stack list (also click a section in the 3D view; an amber box outlines the selection), add / remove / move / duplicate level, type and variant buttons, per-piece sliders. Section state lives in the page closure, not in the slider parameters, so presets only set the overall sizes.
- **Decor tab**: 17 items (plants, furniture, small decor). Pick an item and click a floor, step or ledge to place it; click a placed item to select it (cyan box), then adjust position, rotation and scale or move it by clicking. Items are separate shells in the `decor` mesh, so they are separate paintable parts. Items do not follow a level when it is moved or restyled, and mid-air items print floating.

## Geometry notes

- Everything is built from boxes, extruded outlines (`prism`, with holes) and lathe shapes, as overlapping closed shells in a few meshes: `shell` (back plate), `crown`, `lvl0`..`lvl5`, `decor`. The engine welds at 0.001 mm, and exactly shared edges between two overlapping shells count as non-manifold, so pieces are offset by tenths of a millimetre where they meet (look for the odd `-0.2`, `-0.3`, `+0.1`). Multi-hole panels add a tiny per-hole offset (`jit`) and the stair corners a tiny curve, so earcut never meets exactly collinear points; without it the check reports open edges.
- Sweep: every piece type, style, option combination and slider extreme, every crown combination and every decor item, was checked for watertightness (about 900 builds, all pass). `node .claude/skills/makermakers-generator/check-mesh.mjs programs/modular-shelf.html --all` passes.
- **Print orientation**: the model is built upright (front toward +z) so it reads like the wall piece. Printed upright the floor slabs, stairs overhangs and the roof bridge, so the print check shows red. Print it lying on its back (back plate on the bed): every level then grows straight up from the plate with no overhangs. The Print tab has no orientation option yet.
- Stage-only selection outlines are line boxes added to `modelGroup` in `onStage`; they are not in `build()` output, so they never export.

## Unproven

Wall hanging holes (6.4 mm, two) sit near the top of the top level and can be hidden behind a stair mass on that level. Niche and decor sizes are by eye. No part has been printed.
