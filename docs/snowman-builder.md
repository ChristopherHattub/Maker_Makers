# Snowman Builder (slot 13)

`programs/ornament-stacker.html` (the file keeps its old name). One to four snowballs, decorated by dragging pieces from the Build tab: hats, faces, scarves and tummy pieces, three kinds of arms and six kinds of mittens and gloves.

## How pieces follow the body

- Each surface piece remembers the body it was placed on (`anchor`). `reseat()` moves it with its snowball and scales it by how much that snowball changed. Head pieces stay on the head and body pieces stay off it when the number of balls changes.
- A mitten dropped on the end of an arm is tied to that arm (`onArm`) and follows it through moves, resizing and turning. If the arm is removed, the mitten drops onto the body.
- Hats stack on the head and scale with it.

## Ready-made looks

Each preset has an `outfit` number into `OUTFITS`. When it changes, `wearOutfit()` replaces the pieces with that look, so the snowman starts dressed. The last preset is a bare snowman.

## New pieces

Surface pieces are authored with +Y out of the snowball, -Z up the snowman. Give a variant `like: '<id>'` to share another piece's default spot, `arm: true` for something mittens can snap to (21 mm long along `[0, 0.86, -0.5]`), and `mitten: true` for something that snaps.

Small overhangs remain on noses, mittens and a few pins. Nothing here has been physically printed.
