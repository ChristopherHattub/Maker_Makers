# Audio Box Figure (slot 160)

`programs/audio-box-figure.html`. A custom character on a round base plate that holds a magnet and, optionally, an NFC tag, for use with a Toniebox. The page says "compatible with Toniebox" in text only; it carries no Tonies logos, names on the model, or characters, and the figures are original (bear, bunny, cat, robot, ghost, dino). It is not affiliated with or endorsed by Tonies.

It makes the **housing**. What the box plays comes from the NFC tag you put in and how that tag is set up with the box or a community tool; the generator does not touch any of that.

## What it makes

Print it base down, no rotation. One export holds six paintable parts: base plate, figure body, ears / antenna / back plates, face, belly patch and scarf, and the name lettering.

| Group | Controls |
| --- | --- |
| Figure | Character (6), height, width, belly flare, ear / antenna size, face (none, eyes, eyes and smile), belly patch, scarf |
| Base plate | Shape (round, rounded square, hexagon, octagon), width, thickness, bottom and top edge bevel |
| Magnet pocket | None, one centred, two, or four around the centre; common sizes (6x2, 8x2, 10x2, 10x3, 12x2, 12x3, 15x2, 20x3 mm) or a custom size; clearance; ring radius; flat bridged roof or a 45 degree cone roof |
| NFC tag | Recess on the underside for a 20, 25, 30 or 35 mm disc tag or a custom size, tag thickness, clearance |
| Name tab | Raised name along the front rim, font (five open-licence fonts), capitals, letter height and raise |

## How the base is built

- Every pocket opens to the underside, so the magnet and the tag go in after printing and are glued or covered with a sticker. Nothing needs a pause in the print.
- Pocket diameter is the part size plus the clearance slider; depth is the part thickness plus 0.2 mm. The base thickness grows if the pockets need more material (at least 1.4 mm stays above the deepest pocket).
- With one centred magnet and the NFC recess on, the magnet pocket is a deeper step inside the tag recess, so the tag sits flush under the magnet. With two or four magnets and the tag on, the magnets move out to a ring clear of the tag. If the base is too small for that, the generator puts one magnet in the centre instead.
- A magnet pocket roof printed base down is a bridge (about 10 mm for a 10 mm magnet). It is flat by default, which most printers bridge fine; the print check flags it and it is listed in the printability baseline. **Pocket roof: 45 degree cone** replaces it with a stepped cone that needs no bridging, at the cost of a thicker base. The NFC recess roof is always a flat bridge.
- The figure stands on the base with 0.4 mm of overlap, and its footprint is kept at least 1.3 mm inside the base edge.
- Name lettering sits on the base top in front of the figure. It shrinks to the gap available (the generator skips it when the gap is under 2.4 mm) and to the width of the base at that row.

## Defaults and the numbers behind them

Real figures and bases are not documented by the manufacturer, so every size below comes from community models and is **unverified against a real figure**. Measure your own figure and box before relying on a fit; the generator exposes everything as a slider for that reason.

| Item | Value in the generator | Source |
| --- | --- | --- |
| Base width | 44 mm default, 36 to 70 mm | A community NFC case for the box is described with a 39 mm inner diameter ([MakerWorld model 200466](https://makerworld.com/en/models/200466)); the Traveltonie print-and-stack model uses an image about 39 mm across ([MakerWorld 2080134](https://makerworld.com/en/models/2080134-traveltonie)). Default is a little larger than 39 mm so the figure stands stably; no official footprint was found. |
| Default magnet | 10 x 3 mm | Both MakerWorld models above use 10 x 3 mm disc magnets. A snap-in tag case reports a 6 x 2 mm press-fit magnet (Printables model 1197605), and one tag model is titled "20x3mm magnet" (Printables 787452; page text not readable when checked). The preset list covers these. |
| NFC tag | Disc recess, 25 mm default, 0.4 mm clearance, 1 mm thick | A 38 mm tag diameter is reported for a snap-in tag case (Printables 1197605); the Traveltonie page says its tag is a transparent sticker of type ICODE SLIX-L (ISO/IEC 15693, 13.56 MHz) cut to fit, with no diameter given. The tag type that works with a given box is not verified here. |
| Tag distance from the box | Tag sits flush on the underside | MakerWorld 200466 says to keep the NFC tag at least 4 mm from the Toniebox; this is not tested in the generator and the page does not say what it is measured from. Try the stack order on your own box. |
| What the box reads | Not modelled | A community answer says the chip identifies the figure and the magnet only holds it on ([iFixit answer](https://www.ifixit.com/Answers/View/595663/Can+Tonie+figure+RFID+be+placed+into+a+different+figurine+English+Q&A)); the Traveltonie page says its stack works only with community tools (teddyCloud or teddyBench). The Creative Tonie Disk model has pockets for the magnets in a figure's feet and a chip hole in its face, and has you pause the print to insert them ([MakerWorld 187515](https://makerworld.com/en/models/187515-creative-tonie-disk)). |
| Magnet polarity | Not modelled | Check polarity against a real figure before gluing; magnets that repel the box will not hold. |

Print settings reported by those community models: PETG, 0.12 to 0.2 mm layers, 2 to 3 walls, 10 to 15% infill.

## Printing

- Base down, no supports for the defaults except the bridged magnet pocket roof (use the cone roof to avoid it).
- The figure body flares at most 35% and the profile is built so the underside never leans past about 45 degrees. Raise "Belly flare" only if you accept steeper overhangs.
- Ears lean outward along the dome so their undersides stay shallow; back plates on the dino are tilted along the back.
- Nothing here has been printed. Unproven: the pocket clearances, the bridged roofs, and whether the box reads a tag at the base thickness you choose.

## Files

- `programs/audio-box-figure.html`: the whole generator. The geometry kit is copied from the Miniature Base, the lettering code and fonts (`shared/fonts-pet.js`) from the Pet Bowl Housing.
- `assets/thumbnails/audio-box-figure.svg`, hologram atlas and poster, side-panel render entry in `scripts/panel-thumbs-config.json`.
- Printability baseline entry in `ci/printability-baseline.json` (the bridged magnet and tag roofs).
