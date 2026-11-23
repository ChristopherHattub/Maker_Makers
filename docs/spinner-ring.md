# Spinner Ring (slot 46)

`programs/spinner-ring.html`, bundle `fidgets`. A finger ring whose outer band spins around a fixed inner band. It **prints in place as one piece**, already assembled, standing on the bed with no supports.

## History

1. **Print-in-place V rib** (Oct 28): a 45-degree V rib on the spinning band ran in a V groove in the inner band, 0.4 mm apart. Chris's print spun, but not for long, and stopped working after 200+ spins: two large sliding faces, with layer steps and a drooping 45-degree overhang (the rib's underside) rubbing on each other.
2. **Two-piece snap fit** (Oct 30 to 31): the bands printed apart and snapped together. Two prints of a rigid inner band would not turn flat into the groove, and a slit inner band followed. Chris found the print-in-place version worked much better, so on Nov 18 the ring went back to print-in-place.

3. **Rollers** (Nov 18 to 23): print-in-place with 2.2 mm ridged rollers between the bands. Chris's print failed: the slender rollers stood on 1.6 mm feet (after the bed chamfer), tipped over mid-print and turned into spaghetti, though the bands printed fine. Removed. Free-standing pins this thin do not print reliably.

## Mechanism: refined V rib

The original print-in-place rib, refined for a longer spin and less wear. A 45-degree V rib on the spinning band runs in a 1.6 mm deep V groove in the inner band, 0.4 mm apart (`GAP`).

- **Narrow bearing lands.** The bands only come within 0.4 mm on a 1.5 mm land at each face (`LAND`). Between the lands the inner band is relieved by 0.3 mm (`REL`, 45-degree steps), so the sliding area is much smaller than the original full-width faces.
- **Room under the rib.** The rib's underside is the one overhang, and it droops when printed. Its lower flank is moved up by 0.2 mm (`DROOP`, a 0.2 mm flat under the tip), giving about 0.54 mm there instead of 0.4, so the droop cannot drag on the groove.
- **Bed chamfers.** Every edge on the bed where the two bands face each other has a 0.3 mm 45-degree chamfer (`CH`), so elephant foot cannot weld the first layers together.
- **Fixed on purpose.** These are constants, not sliders, so every ring comes off the bed working.
- **First use:** hold the inner band and twist the spinning band hard both ways until it turns freely. A drop of silicone grease or a rub of candle wax helps, but do not use oil on PLA for long.

The 2D profile check gives at least 0.4 mm everywhere and 0.54 mm under the rib, at 14 to 24 mm finger sizes and 8 to 16 mm widths. **The refined rib has not been printed**, so the spin time and wear life are unproven.

## Decoration (Show on the band)

`Plain`, `Text`, `Pattern` or `Shape`.

### Text

Up to 16 characters in one of 11 fonts: `Pixel dots` (the original 5x7 lettering) and the 10 OFL outline fonts of the Text Generator (Bold block, Tall condensed, Soft rounded, Bubble, Slab serif, Script, Retro script, Chunky caps, Marker, Comic caps). Slider groups: Font, Text height, Text height off the band, Repeat around the ring (copies are dropped or the text shrunk when it would not fit around the ring).

Font data lives in `programs/shared/fonts-ring.js` (loaded by the page). `node tools/ring-fonts/build.mjs` copies it from `programs/shared/fonts-text.js` (which `tools/text-fonts/build.mjs` fills from the TTFs) and trims it to ASCII letters, digits and common punctuation. Licences: `tools/text-fonts/licenses/` (SIL OFL 1.1). Outline code (`triangulate`, `glyphShapes`) is copied from the Text Generator, with one change: `cleanLoop` also removes zero-width spikes (the Marker font has them and they left holes in the cap).

How a letter is made: built flat in (along band, up band, out from band), split into smaller triangles (`refineForBend`, edges about 3 mm or less) and bent around the band. The letters lean up by `SHEAR` (1.25 mm per mm of height) so the underside of every stroke rises at about 38 degrees from the vertical and prints with no supports on a ring that stands on its edge. The foot is buried 0.6 mm into the band and the vertical range is limited so neither the tip nor the foot leaves the band (an earlier version dipped below the bed).

### Patterns

Five, each a function of the unrolled band (`makePattern`) that returns a height 0 to 1. Edges ramp over about the relief height (a 43 degree flank), so raised and engraved relief print with no supports. Tile counts are rounded so the pattern joins without a seam. The pattern is written into the spinning band's outer surface as a height field (about 0.22 mm grid), so the band stays one closed shell. **Relief** switches between Raised and Engraved; engraved depth is limited so the band keeps at least 1.3 mm of wall under the groove. Line weight under about 1.6 mm does not reach the full relief height (the flanks meet in a ridge).

| Pattern | Sliders (besides size, line weight, relief height, relief) |
| --- | --- |
| Honeycomb | Centre dot size, Inner hexagon |
| Sea waves (scales) | Rings in each scale, Scales (all rings or alternate solid with an engraved ring) |
| Woven ribbons | Gap between ribbons (two diagonal ribbon families, over and under) |
| Rosette lattice | Petals, Inner petals |
| Flow maze | Tile style (curves, double curves, diagonals), Shuffle (seed) |

Sliders that do not apply to the chosen decoration or pattern are hidden with the engine's `showIf` parameter flag (see [generator-styling.md](generator-styling.md)).

### Shape

Unlike a pattern, this changes the band's own silhouette (`makeShape01`): the outer radius becomes `rout + depth * f(angle, height)`. Five shapes: Gear teeth, Soft lobes, Faceted gem, Twisted flutes (lobes that twist up the band), Ripples (rings up the band). Sliders: teeth/lobes/facets (3 to 16), shape depth, twist, ripples. Twist and ripple rates are capped so no flank leans past about 40 degrees from the vertical, and the shape never goes below the plain band radius, so the wall under the groove stays full. The band has square top and bottom edges in this mode (no bevel). 320 extreme combinations passed the mesh and print checks.

## Print tab demo

When the Print tab is open, `onFrame` plays a 10 second loop on the model meshes. The ring stands on the bed, tilts toward the viewer, and the spinning band is flicked and slows down. A caption (`.mm-anim-caption`) names the three steps: it prints as one piece, break it free the first time, then flick it. It only changes mesh transforms. Exports, the print check and the Color tool use the unmoved geometry, and the transforms are reset when another tab opens.

## Checks

`node .claude/skills/makermakers-generator/check-mesh.mjs programs/spinner-ring.html --all` (defaults and all presets): every shell watertight, print check "no supports needed". A wider sweep (all 11 fonts x 94 characters x 2 text depths, strings of 16 characters, and every pattern across size, line weight, relief, depth, width and the pattern-specific extremes) found no open or non-manifold meshes. The CI job `spinner-ring` runs the same check, with no baseline entry.

Known limits: no kerning; script letters overlap (a hair of offset per letter keeps their corner points from coinciding); the Color tool splits each band into a few parts (bead and bore surfaces are separate parts) and each letter is its own part; the hologram tile still shows the older assembled ring.
