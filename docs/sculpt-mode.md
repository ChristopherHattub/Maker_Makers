# Sculpt mode

The **Sculpt** tab edits a finished model by hand: move, turn, stretch, copy and delete its pieces, grow new ones, and work the surface with brushes. It lives in `programs/shared/sculpt.js` (global `MMSculpt`); the engine only calls it. Every generator has the tab unless it sets `sculpt: false` or uses `printMeshes`.

There are two kinds of model:

- **Clay models**: the solid dress-up animals (`tools/animals-v2/`). On the Sculpt tab the whole figure is one skin made from its pieces, so a moved piece melts back into the rest.
- **All other models**: each separate closed shell is a piece (`sculptGeneric`), or a group of shells joined by `cfg.sculptLink`. Pieces move, turn and stretch, but they don't melt into each other and no shapes can be added.

## Parts

- Tap a piece, or pick it from the list, then drag it. **Move**, **Turn** and **Stretch** change the handles; the sliders below set the same values.
- **Both sides** repeats an edit on the piece's twin (left leg, right leg). A shape put on the middle line stays single.
- **Add a shape** (clay only): Ball, Limb, Horn, Spike, Plate, Fin, Claw, Wing, Eye, Dragon head. Pick one and tap the model where it should grow. The wing is a bat's wing with an arm, four fingers and a thin skin in a second, darker colour. The eye has lids, an iris, a pupil and a sparkle. The dragon head has an open jaw with teeth and a tongue, brow spikes and slit eyes; tap the front of a head or the end of a neck to put it there. These two always stand upright.
- **Delete** removes the piece and what is attached to it; it stays in the list, struck through, and can be restored. The body of a clay animal has no Delete: everything hangs on it. **Copy** and **Reset** work on the selected piece.
- **Smooth join**: how softly the piece melts into its neighbours. **Keep joined**: a neck of clay grows when a piece is pulled away. It bends: it leaves the way the piece used to grow and arrives the way it points now. **Fill overhangs**: grows material under moved and added pieces so that they need fewer supports, off by default.

## Brushes

Build up, Grab, Pull out, Crease, Texture (scales, wrinkles, bumps), Smooth, Inflate, Flatten, Pinch and Paint. **Detail** sets how finely the skin is split under the brush. **Turn round** reverses a brush. Paint makes its own colour part, so it exports as its own material. **Whole colour** (Texture, Smooth, Inflate and Paint) covers everything in the colour you tap with one tap.

Keys: Shift smooths, Alt turns the brush round, `[` and `]` change its size, Ctrl+Z and Ctrl+Y undo and redo, Ctrl+D copies, Delete removes the piece.

## How it works

- An edit is `{ m, r, s }` (move, turn, stretch) per piece, turned into a 3 x 4 matrix down the chain of pieces. Strokes are stored in the frame of the piece they were made on, so they follow it when it moves, and they are played again on every build.
- For a clay model the page builds with `p.clay` (`{ off, props, xf, del, soft, add, links }`). `tools/animals-v2/clay.js` samples every piece on one shared grid, melts them together, makes one mesh and cuts the colours into it. A neighbour of a cut triangle gets the same new points, so the skin has no cracks. The small parts of an eye or a dragon head (`CLAY_KINDS`, sixth element) are fine meshes of their own that sit in the skin, like the eyes of the animals.
- While a piece is dragged only a rough model is built; the fine one follows on release.
- A sculpted model that hovers over the plate is set down on it on every tab but Sculpt.
- `cfg.sculpt = { kit: 'clay', start(s) }` marks a clay page (`figure-page.js` does this).

After changing `clay.js`, `figure.js` or `tools/flexi-v2/` rebuild both `tools/animals-v2/` and `tools/flexi-v2/`.

## In the Workshop

Send to Workshop takes the sculpting along, and the Workshop's mini editor has the Sculpt tab too. It has no 3D view of its own, so there you tap a piece on the model in the Workshop (or in the list) and change it with sliders, including three for moving it. Adding shapes works by tapping the model. Brushes are left out; strokes made on the generator's own page are kept. The edits travel in the shape's `state` as `{ own, sculpt, place }`: the generator's own `embedState`, `SC.save()`, and where the model stood on the plate.

## Limits

- Edits are not saved on reload, except in the Workshop.
- After an edit every tab shows "Sculpted Models may have print errors": strong brushes can fold the surface into itself, and added wings and horns usually need supports.
- Nothing sculpted has been printed.
