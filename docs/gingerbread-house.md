# Gingerbread House (slot 113)

A gingerbread house, `programs/gingerbread-house.html`, in the Christmas group. It prints as **one piece with nothing to assemble**, hollow and open underneath so it stands over a 38 mm LED tea light. There is no moving part (a hinged door was left out: nothing here has been printed, and a print-in-place hinge would be a guess).

Nothing has been physically printed. The print check passes for the defaults and every preset, but the 45 degree corbels, the pointed window tops and the 40 degree ceiling are unproven on a real printer.

## Style options

The *Style* and *House* groups sit open under *Build your house*.

- **Colours** (`theme`): six themes (`THEMES`) that set each part's starting colour; preview and OBJ only.
- **Roof decoration** (`roofStyle`): plain, candy stripes, snow cap or icing dots. Stripes and the cap are profiles that follow the roof and its tile steps (`icingStrip`).
- **In the yard** (`yard`, needs the snow base): little trees, a snowman, a candy fence, or all three. Each is a solid of revolution that flares at 45 degrees or less.
- **Window shape** also offers a chapel arch (curves meeting at 45 degrees) and a gem.
- **Inside** (`inside`): hollow (the default, open underneath for a tea light) or solid, which adds a `core` block just inside the walls.

## Decorate tab

The page uses the same kid-friendly soft theme as the Holiday Tree. Decorate is the first tab and the Parametric tab is hidden (`hideModelTab`); its presets and sliders sit under *Build your house* at the bottom (`api.takeParams()`).

- 38 decorations in five groups (Candy, Icing, Buttons, Snow, Holiday), each in eight colors, with *How big* (6 to 18 mm) and *Turn it* sliders. Surprise me, Eraser, Undo, Clear and Sound on/off. A fresh house starts with eight decorations.
- Tap a long wall, a gable end, either roof slope or the snow base. A decoration is stored as a surface plus fractions of that surface (`surfaceAt` / `frameOf`), so it follows the house when sliders change. Snow decorations are left out while the snow base is off.
- Each decoration is a mesh `deco_<id>` in the chosen color, plus `deco_<id>_b` for a raised detail in a second color, so the OBJ export carries both.
- On walls the shapes lean upward 45 degrees as they stand out (roof: less), so their undersides need no support. A decoration hung across a window opening is a short bridge and can still turn the print chip red.
- The snowy night (trees, snowman, falling snow, window glow), pop-in animation and synthesized chimes are preview only.
- `testSetup` places all 38 so `check-mesh.mjs` and CI cover them.

## Layout

Y up, millimetres, long side along X, the front door on +Z. The model sits on the bed (lowest point y = 0).

| Mesh | What it is |
| --- | --- |
| `walls` | Four plates: front and back (extruded along Z, with the window holes and, for an open doorway, a notch) and two gable ends (extruded along X, pentagon outline). The gable plates stop inside the long walls so no two shells share an edge. |
| `roof` | **One profile extruded along X**: a thick inverted V. The underside is the ceiling (rises at the roof pitch, so 40 degrees from vertical or better), the top is the roof, and the eaves are 45 degree corbels (below). Tile rows are steps cut into the profile. |
| `door`, `knob` | A raised pointed panel with a smaller raised inset panel on the front wall (only for *Raised door*), and a 40 degree frustum knob. |
| `trim` | Icing and trim, one mesh: window frames and 37 degree sills (also on the gable ends), the door frame and a step, four corner posts, and a raised icing bead along both gable edges of the roof (it follows the tile steps). One switch, *Frames, sills, corner posts and icing trim*. |
| `drips` | Icicles: narrow cones (about 17 degrees off vertical) half sunk into the wall face under the eave corbel, skipped where a window or door is. |
| `chimney` | A box on the front slope, with a 45 degree flared cap when trim is on. Its bottom edge is cut parallel to the roof and sunk into the middle of the roof thickness, so it never pokes into the room. |
| `candy`, `candy2` | Gumdrops: low domes sitting on the tiles, alternating between two meshes so they can be two colours. |
| `base` | Optional snow plate (plain or scalloped), open in the middle so the light still fits. |

## Why it needs no supports

- **Hollow, open underneath.** The walls stand on the bed, so there is no floor to bridge. The ceiling is an inverted V whose slopes are at least 40 degrees from vertical.
- **Eaves on corbels.** A roof that slopes down past the wall would start in mid-air at its lowest point. Instead the overhang is carried by a 45 degree chamfer that starts on the wall face and rises outward (*Wall height under the eaves* is where it starts), and the roof top meets it at a 1.6 mm blunt tip. A thicker roof or a longer overhang makes the wedge bigger, never longer than *Eave overhang* asks (a very thick roof grows the overhang a little so the wall still reaches it).
- **Every opening has a pointed top.** Windows are pointed (45 degree sides), diamond, or teardrop (a circle with a 45 degree point). The open doorway is pointed too. The centre bar splits a pointed window in two, each half still has a sloped top.
- **Tiles** are vertical steps on the top face, which are not overhangs. Gumdrops are domes below 70 degrees on a sloping roof, which keeps them under 40 degrees of lean.
- Every added detail follows the same rule: frames are flat extrusions, sills have a 37 degree underside, icicles are cones, the chimney cap flares at 45 degrees.
- Windows and the door stay 4 mm under the start of the corbel (they shrink to fit a low wall).

## Three.js and the hole quirk

Window holes use `THREE.ExtrudeGeometry`. Its triangulator drops collinear points, which opens T-junctions when two holes share a bottom line. Each hole is lifted by 0.004 mm per hole (`place()`), which is far below anything printable. Keep that if you add holes.

## Known limits

- The print check runs on a voxel grid of (longest side / 170). On the very largest houses at the minimum pitch it can flag a spurious overhang on the ceiling at some alignments; the defaults, every preset and all single-slider extremes pass.
- Sculpt edits move and delete the separate plates, roof and domes; they do not re-cut windows.
- The tea light fit needs an inside of at least about 42 mm; keep *Depth* high enough for the wall thickness you choose.
