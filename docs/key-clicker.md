# Key Clicker (MM-010): MX switch fit

`programs/key-clicker.html` builds a pad that takes real Cherry MX style switches. Nothing here has been physically printed or test fitted: the numbers below are unproven until a real print.

## Fixed dimensions (not sliders, so no setting can break the fit)

| What | mm | Note |
| --- | --- | --- |
| Plate cutout | 14.15 square | 14.0 nominal + 0.15 print tolerance, 0.6 corner radius |
| Switch plate thickness | 1.5 | snap-in clips need 1.2 to 1.6 |
| Cavity under the plate | 15.0 square, 7.2 deep | 3.5 body + 3.3 pins + 0.4 spare; the floor closes it |
| Pocket around the housing | 15.9 square, 4.0 deep | housing is 15.6 wide |
| Minimum key pitch | 17.4 | the Gap slider cannot go below this |
| Cap rest height | 11.0 above the plate | housing 6.6 + 4.0 travel + 0.4 |
| Stem | 6.0 round, cross socket 4.2 x 1.4, 4.0 deep | MX stem is 4.0 x 1.3; socket ceiling steps down at 45 degrees |
| Glue-in hole under the cap | 6.2 round, 3.2 deep, stepped | stem tip is stepped to match |

Confirmed from MX plate specs: 14 x 14 plate cutout, 1.5 mm plate, 5 mm plate top to PCB top, 4.0 mm cross. Taken from memory of the usual datasheet and worth checking against a real switch: 15.6 mm housing, 6.6 mm housing height, 3.3 mm pins.

## Parts

body (floor, cavity layer, plate with cutouts, pocket deck), `cap0..n` (shape slab with the glue-in hole on the underside), `stem0..n` (post with the cross socket), `legend0..n` (raised characters). Print layout: caps flat on the bed, stems standing in a row behind them, no supports. Assembly: glue each stem tip into its cap, snap the switches into the plate from above, press the cap onto the switch.

## Clamps

Key size 12 to 30 and gap are free, but pitch is `max(size + gap, 17.4)`. Border grows until every pocket keeps 1.4 mm of wall and every cap sits over the body. Cap thickness has a 4.5 mm floor so the glue-in hole keeps a skin. Removed sliders: socket size and depth, body height, cap clearance, hole under key (all fixed by the switch now).
