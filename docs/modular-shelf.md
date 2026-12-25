# Modular Wall Shelf (slot 164)

`programs/modular-shelf.html`, bundle `decor`. A wall-art "dollhouse" shelf built from 1x1 pieces on a grid. **Nothing has been printed.**

## Structure

- **Grid of 1x1 pieces** (up to 8 columns by 9 rows). Touching pieces are open to each other and share walls (side walls exist only where there is no neighbour), so any layout is a complete shelf. Rules (`layoutOk`): any number of pieces, even none (separate shelves are allowed, and pieces placed back in the gap join automatically), nothing above a balcony or roof room, balcony and roof room only on top.
- **Six piece types** (33 styles in all; the newer ones: Portico, Lattice screen, Gothic arches, Fireplace and Clock wall halls; Heart and Star stair niches; Floating ledges and Moon alcoves plant rooms; Honeycomb, Diamond rack and Ladder shelves libraries; Hearts, Diamonds and Stars balcony rails; Stepped gable, Castle top and Twin peaks roofs), each with style options and sliders (`SPECS`): Hallway (open room, arcade, display ledge, colonnade, round window), Stairs (climb direction, niche none/arch/round/square, steps, flight length, niche size/depth; the cell above gets a floor opening over the low steps), Plant room (greenhouse frame, planter trough, terraced ledges), Library (cubby grid, arch wall), Balcony (balusters, cross lattice, arches, round cutouts), Roof room (gable, flat parapet, shed, barrel vault, scalloped trim).
- **Sections tab only** (first tab; no Decor tab). All editing is drag-and-drop:
  - Drag a module thumbnail onto the mini layout or the 3D view. Cyan squares show valid empty slots (mini and 3D), the target is filled cyan, dropping on a piece replaces it (orange).
  - Drag a placed piece onto an empty slot to move it, onto another piece to swap, onto the red trash zone to remove it (refused if the shelf would split).
  - Click a piece to select it (amber), click the selected piece again to zoom in. Piece settings (type, style, sliders) are in the panel.
- **Zoom decorating**: the camera moves in on the piece and the panel shows a thumbnail menu of 17 decor items. Drag an item onto a floor, step or ledge, or pick one and click. Drag a placed item to move it (it follows the floors, steps and ledges of that piece), drag the orange corner handle to resize it (0.4x to 3.5x), or use the Size slider and Smaller/Bigger buttons. Items belong to their piece; moving or swapping the piece moves them. Move and resize are in `IDRAG`/`RSZ` near `moveItemTo`; a window-level capture `pointerdown` takes the drag before OrbitControls, and `NOPICK` stops the engine's click-pick from placing an item after a drag.
- **Parametric tab**: piece width, height, depth, wall, floor and back thickness, wall hanging holes (top piece of the left and right columns).
- Thumbnails (module cards, mini layout, decor menu) are not drawn by hand: `renderImg` flat-shades the real builder output (`cellPreview` for a lone piece, `itemTris` for decor) on a canvas and caches a data URL per piece, so a new style gets its picture for free. Add it to `MODULES` to list it.
- Starter layouts: Cliffside house, Garden house, Gallery tower, Townhouse.

## Geometry notes

- One mesh per piece (`c<col>_<row>`, so each piece paints separately) plus one `decor` mesh. Built from boxes, extruded outlines (`prism`, with holes) and lathe shapes as overlapping closed shells. The engine welds at 0.001 mm, and exactly shared edges between overlapping shells in one mesh count as non-manifold, so pieces are offset by tenths of a millimetre (odd `-0.2`, `-0.3`, `+0.1`; the stair polygon starts 0.2 mm below the floor top). Multi-hole panels add a tiny per-hole offset (`jit`) and stair corners a tiny curve, so earcut never meets exactly collinear points.
- Sweep (2026-12-14): every piece type, option combination and slider extreme, in six neighbour contexts, plus the 4 layouts, 4 parameter sets and every decor item on every piece type, 3442 builds, all watertight. `node .claude/skills/makermakers-generator/check-mesh.mjs programs/modular-shelf.html --all` passes. The sweep script is not in the repo (it needs `S` exposed from the page closure).
- **Print layout (`printMeshes`)**: the viewport shows the shelf upright; the Print tab and every export use the print layout: the shelf rotated to lie on its back (back plate on the bed, `(x,y,z) -> (x,z,-y)`), plus each decor item as its own part in rows beside it. Lying down, every feature must grow straight up from the plate (a heightmap in the old z). That is why front-only features were moved to the back wall: arcades, colonnade, round window, greenhouse frame, library arch wall, scalloped trim, truss and parapet are thin reliefs starting at `zs` (the back plate's top), the balcony railing is a screen on the bed (z 0 to 3) instead of at the front edge, the planter trough leans its front wall back at 45 degrees (`prismX`), and the roof plate polygons fill the whole roof band and eaves. Decor items Table and Stool print upside down, Bookcase on its back (`pr` field in `ITEMS`).
- Print check: default and presets say no supports needed; the 2000-build sweep run with the print check on defaults and slider extremes (alone, ring of neighbours, stairs below) reported nothing. Still flagged on their own: Fiddle-leaf tree (leaves), Dining chair (seat over legs), Floor lamp (shade), minor on Cactus and Cat. Wall hanging holes are off by default: with them on, a relief or roof above the hole closes the pocket and the check warns about a 6 mm bridge (a stepped cone pocket was tried and the check flags the steps too).
- Size: the shelf prints at cell size x grid, for example the default 3 x 4 layout is about 122 x 158 mm wide and tall and 30 mm deep. The largest grid (6 x 8) is about 240 x 270 mm and needs a big bed.
- Stage-only highlights (selection box, valid-slot outlines, target box) are added to `modelGroup` with `userData.skip`, so they never export.

## Unproven

Touch input for drag-and-drop (and the resize handle) was not tested. Hanging holes (6.4 mm, two) may be hidden behind stair mass. Niche and decor sizes are by eye. No part has been printed.

## v6: collapsible menus, wall decor that prints in place, more decor

- Sections tab: module styles, starter layouts, decor categories, "On this piece", selected-item and piece settings are collapsible `<details>` groups (`det()`, open state kept in `OPEN`). Styles in `.mm-ms-det` in `generator.css`.
- Decor is 28 items in `ITEM_CATS` (Plants, Furniture, Trinkets and small decor, Wall decor). New: Trinket bowl, Mug, Candle, Snake plant, Coffee table, Nightstand, Round mirror, Wall clock, Wreath, Heart plaque, Star plaque. Picture frame is now a flat wall item.
- In-place check: `heightmapOK` rasterises an item at 0.4 mm columns; it is in place when every column is a single z-run starting at the back wall. `canWall(t)` caches that for rot 0. `itemStatus` adds: item flush (`it.flush`), not on a balcony, inside its cell, `maxSc` (Dining chair, Book stack 1.3). In-place items are emitted by `printMeshes` inside the shelf frame as `decor`; the rest are separate parts.
- Placement: pointer hit on the bare back wall (`wallHit`) places `flush` items; floor hits place standing items; `autoSnap` makes heightmap-capable furniture flush when its back is within 1.4 mm of the wall. The item editor shows the status text.
- Checks run: 357 in-place builds with print check and manifold (clean), 504 decor builds (clean), check-mesh --all.

## v7: colors and highlight

- Default color scheme: every piece has a shared base color (`BASE_COL`) and its features (stairs, arches, lattice, fireplace, shelves, rails, roof) are a second mesh `c<col>_<row>a` colored by `accentCol(cell)`: builders switch to `c.acc` after the walls. Thumbnails use the same two tints (`tint2`, `accFrom`). Decor is split into four meshes by category (`decor` Plants, `decorF` Furniture, `decorT` Trinkets, `decorW` Wall decor; `DECOR_COL`). The Sections, Parametric, Color and Print views all show it (`coloredTabs: ['sections']`); printed parts take the color of the same-named built mesh.
- Color tab (`paintWholeMesh`): clicking a piece paints all of it, decor items paint one at a time, "Paint everything this color" and "Back to the default colors" buttons.
- Selected piece is drawn by `glowObject`: a translucent orange copy of its own triangles plus edge lines.

- Clicking empty space clears the selection (`onPickEmpty`, called by the engine when a click hits nothing). Placing a piece or decor never selects it.

## v8: cute toy-box skin

- The Sections panel (`.mm-ms-cute`, CSS at the end of generator.css) is a pastel toy-box UI: "My little shelf" floor plan on grid paper, emoji category pills (`CAT_UI`, `DCAT_UI`) that show one shop grid at a time (`S.cat`, `S.dcat`), a Plans pill for the starter layouts, chunky press-down buttons, rounded cards.
- Juice: staggered card pop-in, hover wiggle, bump on pills, slot pop-in on the plan (`POPK`), the placed piece scales in with an overshoot in 3D (`onFrame`), the selected piece's orange glow pulses (`GLOWM`), a wiggling title icon. `prefers-reduced-motion` turns them off.
- The viewport gets a pastel sky and sand plate while the Sections tab is shown (`skyOn`), and is restored on leaving.
- Quick-add (tap a card) puts the piece next to the shelf; drag to start a separate shelf. The orange glow is skipped while zoomed in.
- z-fighting: feature meshes (`...a`) share exact faces with the shell around them (stair tops vs the next floor, roof vs ceiling, rails). `biasAccents()` in `onFrame` gives each feature mesh its own copy of the engine material with a polygon offset (copied from the engine material every frame so tab/material changes still apply).
- Thumbnails (`renderImg`) are a small software rasteriser: z-buffer (exact sorting, accent triangles get a depth bias), flat light with a depth cue so recessed back walls read darker (arch and window openings show), dark outlines on the far side of depth jumps, base/accent tints for pieces and the category color for decor.
- Gable roof: the decorative rafter bars were embedded in the roof panels and only poked through as thin crease lines, so they were removed.
- First-visit tip (`TIP`, `tipDone`, `.mm-ms-tip`): a floating bubble over the floor plan plus a pulsing room, shown once (flag `mm-ms-tip` in localStorage, only on this device) until the user picks a room or ~9 s pass.
- Category pills are one horizontal swipeable strip (`pills()` keeps its scroll position and keeps the chosen pill in view; fade on the right edge hints at scrolling).
