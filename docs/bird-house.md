# Bird House (slot 123)

`programs/bird-house.html`, in the Garden group. A small building game: drag rooms onto a garden plot, stack them, pop roofs on, stamp and drag parts, then print the house. It replaced the Bird Feeder; the Seed feeder block and starter keep that idea.

**Nothing here has been printed.** The click-together tabs, the seed flow and the outdoor life of the plastic are unproven.

## Files

The page is built. Edit the sources in `tools/bird-house/`, then run `node tools/bird-house/build.mjs`.

| File | What it holds |
| --- | --- |
| `parts.py` | The 58 decorations, modelled in Blender: `pip install bpy`, then `python3 tools/bird-house/parts.py` writes `programs/shared/parts-bird-house.js` (geometry only, about 830 KB). |
| `shapes.js` | Profiles, lofts, cut-outs, clipping. |
| `house.js` | Walls, wall styles, bird doors, the 14 roofs and their coverings. |
| `assemble.js` | Turns the saved state into printable pieces, and bends or drapes parts onto round towers and roofs. |
| `balcony.js` | The four balconies: decks, their railings and the slope that carries them. |
| `catalog.js` | Colours, blocks, parts, and the 12 starters. |
| `game.js` | Cards, stamping, dragging, the selection bar, undo, autosave, paint, Surprise me. |
| `stage.js` | Meadow, sounds, the visiting bird, card pictures. |
| `page.js`, `theme.css` | Sliders, presets, print plates, look. |
| `check.mjs`, `check-parts.mjs`, `parts-view.html` | Checks for the house builder and for single parts, and a viewer for the parts. |

## Playing

- The plot is 4 x 3 cells and five floors high. Rooms, porches and gazebos snap to cells; touching rooms on one floor print as one piece.
- **One big room** (Parametric tab, the default): every room opens into every room, tower and porch it touches. Rooms with the same walls and colours merge; any others get a wide pointed arch through both walls (`P.linked`, `wayHole`), with a short throat where a round wall meets another (`throat`). Floors open into the closed room below, block by block. **Separate rooms** closes all of that.
- Balconies (in Rooms) have no inside. They snap to the outside edge of a room: on the ground as a deck, upstairs growing out of the wall below, which must be a closed room with a free wall. Long balconies join along a wall, run round the corner of a house and all the way round a tower.
- Stamp: pick a card, then click the house as often as you like. Drag: pull a card onto the house. On a phone the cards are a strip you swipe sideways, and dragging a card up lifts it; on a tablet, drag it sideways. Wall styles and colours can be dragged too.
- Anything placed can be dragged again. Tapping it opens a bar with colours, size, turn, copy and delete.
- A room without a roof gets one by itself; a new floor under a roof lifts the roof.
- Undo and redo, a paint bucket, wall styles, and sounds that can be switched off.
- The house is kept in this browser only (`localStorage` key `mm-bird-house`, in `try/catch`). Nothing is sent anywhere.

## Printing

The garden plate, each storey, each roof and each seed tube is its own piece, standing flat on the bed. Tabs 2.05 mm wide sit in tapered grooves under the piece above, with the Fit slider as clearance (0.3 mm by default). The Print tab packs the pieces on 180, 256 or 350 mm beds and exports all pieces or one plate.

A balcony prints with the storey that carries it, on a 45 degree slope.

Openings that would need a bridge are pointed at the top. The heart door is a round hole in a heart-shaped frame, because the notch of a heart-shaped hole would start in mid-air.

## Check results

`node tools/bird-house/check.mjs [starters] [ways] [decks] [kinds] [roofs] [skins] [cuts] [bits] [sizes] [random=N]` checks each piece alone. `ways` puts every kind of room beside every other and sends a line through the walls to prove they are open; `decks` tries every balcony at three sizes on every floor. Both are clean. Every starter is watertight and has no print errors; the Castle's owl has a 4 mm² warning. Known leftovers:

- Parts enlarged to 150 % can get small overhangs, up to about 35 mm² (ladder, perch, crown on a gable). The chip in the page shows it.
- Surprise me houses can get overhangs of up to about 10 mm².
- Dome with scallop tiles and onion with straw have a few shared tile edges, which slicers merge.

## Real birds

The default blocks are small. For a real nest box use the Nest box starter with bigger blocks, keep the drain holes on, and leave the perch off. Hole sizes and floor areas by species: [NestWatch](https://nestwatch.org/learn/all-about-birdhouses/features-of-a-good-birdhouse/). Those guides recommend untreated wood; a plastic box can get hot in the sun.
