# Cosmic Gem Gauntlet 2.0 (slot 140)

`programs/cosmic-gem-gauntlet-2.html`. A wearable armoured gauntlet with hinged fingers, thumb and knuckles, a forearm cuff and gem settings. It is a separate generator from the first gauntlet and shares no code with it.

Everything is picked with option buttons (`optionButtons: true` in the config, see [generator-styling.md](generator-styling.md#choice-controls-engine-owned)); there are no sliders. The design is original: two house styles, not a copy of any film or game prop.

**Status: unprinted.** Every option passes the print check, but nothing here has been on a printer. The hinge clearance, the finger fit and the cuff fit are the things to prove first (see [What is unproven](#what-is-unproven)).

## What you print

| Part | How it prints | Notes |
| --- | --- | --- |
| Hand | One piece, standing on its wrist, fingers up | The knuckle plate, four fingers (two hinged segments each on a fixed base) and the thumb come off the plate already hinged: 11 print-in-place hinges. |
| Cuff | One piece, upside down (elbow end up) | Slides up over the recessed collar at the wrist until it meets the wrist band. Optional (`Forearm cuff: None`). |
| Gems | Loose, flat on the plate | Press into their settings, so they can be a different filament. `Gems print: Fused` builds them into the armour instead. |

So a full gauntlet is two parts plus loose gems, or one part with no cuff and fused gems. No part needs supports.

The Print tab shows that layout (`printMeshes`); the other tabs show the gauntlet assembled and posed. `Print plate` picks Everything, Hand, Cuff or Gems, so each can be exported on its own. The Color tool paints the same part names in both views.

### Print height

The hand is tall. Check it against the printer's Z height (the size readout on the Print tab shows the exact figure).

| Size | Scale | Sovereign, rounded tips | Voidclaw, talons |
| --- | --- | --- | --- |
| Small | 0.90 | 200 mm | 220 mm |
| Medium | 1.00 | 222 mm | 244 mm |
| Large | 1.08 | 239 mm | 264 mm |
| X-Large | 1.16 | 257 mm | 283 mm |

Sovereign claws add about 12 mm to the rounded figure; Voidclaw stubs take about 19 mm off the talon figure. The footprint of the hand is at most 178 x 71 mm, and the long cuff at most 144 x 99 mm and 173 mm tall. A 180 mm printer cannot print the hand at any size; a 250 mm printer takes Small to Large Sovereign and Small or Medium Voidclaw.

There is no child size: the hinge hardware does not scale, and below 0.9 the fingers are too narrow to carry it.

## Options

| Group | Option | Values |
| --- | --- | --- |
| Gauntlet | Style | Sovereign (gilded, plated, engraved) or Voidclaw (dark, clawed, runed) |
| | Hand | Right, Left (a mirror image) |
| | Hand size | Small, Medium, Large, X-Large |
| | Forearm cuff | None, Short (45 mm), Medium (80 mm), Long (115 mm), times the size scale |
| Sovereign armour | Finger tips | Rounded, Pointed, Clawed |
| | Knuckles | Domed, Ridged (three reeds up each finger), Studded, Plain |
| | Finger plates | Layered, Banded, Smooth |
| | Engraving | Filigree, Sunburst, Laurel, Plain |
| | Cuff | Blazon (centre panel with chevrons), Fluted, Panelled |
| Voidclaw armour | Claws | Talon, Claw, Stub |
| | Knuckles | Spikes, Blades, Studs, Plain |
| | Finger plates | Ridged, Segmented, Smooth |
| | Runes | Bands, Circle, Scattered, None (an alphabet of 14 glyphs made for this generator) |
| | Forearm | Blades, Straps (with buckles), Plates |
| Gems | Layout | Solitaire, Trio, Orbit, Column, Crescent, None |
| | Cut | Brilliant, Hex, Oval, Navette, Shard, Cabochon |
| | Setting | Plain, Beaded, Rayed |
| | Colours | Spectrum, Amethyst, Emerald, Ember, Frost |
| | Gems print | Separate (press in), Fused to the armour |
| Fit | Fit round the fingers | Snug, Regular, Roomy |
| | Hinge clearance | Tight 0.35, Standard 0.45, Loose 0.55 mm (the cuff sleeve gap follows: 0.25, 0.35, 0.5 mm) |
| Preview and plate | Pose | Open, Relaxed, Grip (preview only, the print is always open) |
| | Print plate | Everything, Hand, Cuff, Gems |

The style's own group is the only one of the two shown (`showIf`). Six presets: Default Sovereign, Sunlit Regent, Laurel Warden, Voidclaw Reaver, Rune Warden, Night Talon.

## How it is built

The page is one file in nine numbered sections. Coordinates: y runs from the wrist to the fingertips (up while printing), z out of the back of the hand, and a right hand has its thumb at -x. A left hand is the same model mirrored in x as the meshes are collected.

1. **Small maths.**
2. **Mesh kit.** A `Shell` is one closed surface; `emit()` flips it if its signed volume is negative. Shells overlap freely and the slicer unions them. `thickSheet` and `ringShell` build walls and turned shapes on shared grid vertices, so every shell is watertight on its own.
3. **Print-in-place joint.** One hinge is used everywhere (`hardware`, `jointLower`, `jointUpper`). The lower part ends in a hood between two ears with cone-shaped holes. The upper part is a bell that slips over them and carries two cones pointing inward into the holes. The bell's rim hovers 0.3 mm above a ledge on the lower part: that ledge is what holds the bell up while it prints (`printCheckOptions.bridgeGap`), and afterwards it stops the finger bending backwards. Finger hinges have 5.6 mm ears; the knuckle hinge is a larger copy (8.2 mm ears).
4. **Finger armour.** `tubePart` lofts a thick tube of squircle sections with rims that may hang. `buildChain` strings a base channel (part of the knuckle plate or the hand), a ring and a tip along one frame. `riseTable` keeps every hanging rim at 45 degrees or steeper against the real bed, so a finger that leans in the fan still prints.
5. **The hand.** `handLayout` holds the proportions; `buildHand` makes the hand shell with its wrist collar and band, the strap over the thumb opening, the knuckle plate ("yoke") hinged at both sides of the hand, and the five chains.
   The knuckle plate is a plain bell around the hinge and closes into a skin over the four finger channels higher up (`yokeP`), so the plate follows each finger instead of ending in a flat shelf. Its top edge is scalloped: a rounded tongue over each finger, dipping between them, and wrapping round the outer side of the first and last finger. The skin is lofted along rays that come up from far under the palm (and fan out from the outer fingers' axes), so it never folds. Each finger channel starts inflated inside that skin and shrinks to its own size at 45 degrees, which is what holds its root up while printing (`inYoke` tells `buildChain` which part of the root stands on the plate). The inside of the plate keeps clear of the hand's hinge hood for every angle the plate can turn to (`hoodZ`).
6. **Detail kit.** Every armour surface is a host: `P(u, v, h)` is the point at angle u, height v, h mm above the surface. Ribbons, studs, spikes, gem settings and runes are small closed shells that stand on a host and sink a little into it. `chartOf` maps millimetres on the back of the hand to host coordinates.
7. **Forearm cuff.** A sleeve over the wrist collar (`buildCuff`). Its shape, relief and elbow edge come from the style.
8. **The two styles.** `makeStyle` returns the hooks the builders call: relief per surface, which quads take the trim colour, and what stands on the finished surface. Gems are shared by both styles (`setGem`).
9. **Putting it together.** `model(p)` builds once per set of options and is reused by `build` (posed) and `printMeshes` (plate). The pose turns each hinged body about its own pin, so the preview bends where the print does.

Mesh names are colours, not parts: `armor`, `trim`, `accent`, `claw`, `strap`, `joint` and `gemA` to `gemH`. One shell can carry several of them, so the armour meshes share `smoothGroup: 'gauntlet'` and are checked as one surface.

### Rules that keep it support-free

- **Relief.** Going up in the print, a surface may step in as sharply as it likes but may only grow out at 45 degrees or less. The hand prints wrist down and the cuff elbow up, so the two use opposite ramps (`bandUp`, `bandDn`). The cuff flares towards the elbow, so its ramps are longer than their height.
- **The thumb gets no relief.** It leans out 38 degrees, so its back already faces the bed.
- **Gem settings follow the armour.** The skirt of a setting is laid on the surface under it and reaches further out where that surface is lower, so it never hovers over a plate step and stays at 45 degrees.
- **Gems.** A loose stone prints table down with a 45 degree crown; long cuts get a taller crown. A fused stone prints on an upright wall, so it has no girdle and a lower crown.
- **Buckles** are lozenges, because a square frame has a flat bar across the print.
- **Studs.** Square studs on the hand stand on a corner (diamonds), so no face is a flat ledge.

## Checks

- `node scripts/ci/check-generator.mjs cosmic-gem-gauntlet-2` passes for the defaults and all six presets: watertight, and the print check reads "no supports needed". There is no baseline entry.
- `node tools/gauntlet2/sweep.mjs all` runs the print check over the presets and every value of every option from each style's defaults (80 combinations), and `sweep.mjs mix` over 30 mixed sets. All are clean, Small included. The print check uses 0.7 mm cells here (`printCheckOptions.cell`), because the full plate would exceed its grid limit at the default size.
- Viewed in the browser at desktop size and at 375 x 667 and 390 x 844: tabs, option buttons, Color tool, Print tab plate, no console errors and no outside requests.

`check-mesh.mjs` was changed with this generator: print meshes that share a `smoothGroup` are now tested together, as display meshes already were.

## What is unproven

Nothing has been printed. In the order they matter:

1. **Hinge clearance.** Eleven hinges at 0.45 mm (Standard). If they fuse, use Loose; if they rattle, Tight. The 0.3 mm gap over each ledge is one layer at 0.3 mm and one and a half at 0.2 mm, so the first layer of every bell bridges a very short span.
2. **Fit.** The proportions come from typical adult hand measurements, not from a tested hand. Fingers enter from the palm side of open channels, and there is no padding or strap: plan on a thin glove underneath.
3. **Cuff sleeve.** A 0.35 mm gap over the collar, held by friction or a drop of glue.
4. **Gem press fit.** Loose stones are 0.12 mm under the seat radius.
5. **Tall thin print.** A hand over 200 mm tall on a wrist-sized footprint. A brim is a sensible precaution.
6. **Fine detail.** Runes, filigree and beads are 0.55 to 1 mm proud; they need a 0.4 mm nozzle and layers of 0.2 mm or finer to read.
