# Cryptex Puzzle Box (slot 151)

> Rebuilt on 2026-12-25 from `tools/toys-v2/cryptex-puzzle-box.js` ([toys-v2.md](toys-v2.md)). The mechanism described here is still the one in use; preset names, mesh names and looks below may be those of the first version.

`programs/cryptex-puzzle-box.html`. A cylindrical lock box: a stack of lettered rings around a hollow core, closed by a cap. Spell the secret word and the cap slides out. Print in place, no supports, one kit.

## Parts

- **Cap**: disc, plug, a pair of lugs and a pointer ridge. The lugs ride in a groove in the core's outer wall.
- **Core**: inner wall, slotted outer wall, a 45 degree ramp block and the crown (cone roof, collar fillet).
- **Rings** (3 to 7): each is a wall with chamfered edges and a lower lip with a notch. Letters are raised tapered ribbons on the outside.

## How the lock works

The rings turn freely on the core with a 0.4 mm gap (`fit`). The lugs sit in the open ring interior and only the lower-lip notch of a ring can block them. When every ring shows its correct letter the notches line up with the groove and the cap slides out. Any ring off by one blocks it. The `Code` tab takes the secret word and rotates the rings; `Scrambled` shows the rings at a seeded random start, `Solved` shows the word.

Checked by simulation (`scripts/` style test, not committed): scrambled blocks the cap at 5 to 15 mm of pull, solved passes at every position.

## Letters

Strokes come from the Name Keychain glyph set (A to Z, 0 to 9), swept as tapered ribbons with sloped edges, so no overhang flags and no duplicate welded vertices. Letter height is clamped to the ring height. `Pull` is a preview-only slider that slides the cap and bar out; the export uses pull 0.

## Print check

Defaults and all six presets are clean, plus 36 slider extreme variants (checked by hand). `printCheckOptions.bridgeGap` is 0.8.

## Untested

Nothing is printed. The 0.4 mm gaps, the lug and groove fit, the lower lip notch and the letter legibility at small ring heights are unproven.
