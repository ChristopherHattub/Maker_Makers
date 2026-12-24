# Gift Box (slot 16)

`programs/gift-box-2.html` (the file keeps its old name so links and thumbnail ids stay the same). A hollow box with a slip-over lid, ribbon and bow in a Christmas workshop scene. The older solid Holiday Gift Box (slot 9) was removed.

## Decorate tab

- Stickers: star, heart, snowflake, tree, bauble, present.
- Text stamp: type up to 24 characters, pick one of the ten fonts in `shared/fonts-text.js`, set the letter height (5 to 20 mm, or Small / Medium / Large / Huge), then tap the side of the box or lid, or the lid top. The shared turn slider rotates it.
- On a side, each letter is placed along the box outline, so words wrap round curves and corners. Text shrinks to fit the part's height and perimeter. Letters stand at least 1.2 mm proud (more when a ribbon is on, so they stay visible across it) and lean upward so their undersides print cleanly.

The bow is made of `ribbonLoop` teardrops (raised rim, sunken middle) and swallow-tail strips. Each loop starts a hair away from the knot centre so no two share a corner; shared corners fail the watertight check.

- Stickers and text stay on the box when it is resized or changes shape: each remembers the box it was placed on (`reseat()`).

The standalone `.html` download carries the font file too. Nothing here has been physically printed.
