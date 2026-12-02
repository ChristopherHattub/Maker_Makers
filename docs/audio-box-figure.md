# Audio Box Figure (slot 160)

`programs/audio-box-figure.html`. A sculpted character on a base plate that holds a magnet and, optionally, an NFC tag, for use with a Toniebox. The page says "compatible with Toniebox" in text only; it carries no Tonies logos, names on the model, or characters, and all twelve figures are original. It is not affiliated with or endorsed by Tonies.

It makes the **housing**. What the box plays comes from the NFC tag you put in and how that tag is set up with the box or a community tool; the generator does not touch any of that.

## What it makes

Print it base down, no rotation. Every part is its own mesh with its own default colour (set per character), so the OBJ export and the Color tab map straight to filaments: base, rim ring, feet, body, belly, muzzle, ears, inner ears, eye whites / visor, eyes, eye shine, nose / beak, mouth, cheeks, horn / antenna / plates, mane, hat, hat trim / ear cups, headphones, scarf / bow tie, base decorations, name.

| Group | Controls |
| --- | --- |
| Character | 12 characters (bear, bunny, cat, puppy, fox, owl, penguin, frog, unicorn, dino, robot, ghost), expression (happy, calm, smiling eyes, surprised), height, width, head size, ear / horn / antenna size, rosy cheeks, belly patch |
| Accessories | Hat (party hat, crown, beanie with pom-pom, bow), headphones, neckwear (scarf with a tail, bow tie) |
| Base plate | Shape (round, rounded square, hexagon, octagon, scalloped, cog), width, thickness, bottom and top edge bevel, rim ring in a second colour, decorations (stars, hearts, music notes, dots) |
| Magnet pocket | None, one centred, two, or four; common sizes (6x2, 8x2, 10x2, 10x3, 12x2, 12x3, 15x2, 20x3 mm) or a custom size; clearance; ring radius; flat bridged roof or a 45 degree cone roof |
| NFC tag | Pocket for a 20, 25, 30 or 35 mm disc tag or a custom size, tag thickness, clearance |
| Pocket access | Open underside (glue in after printing) or sealed inside (pause the print and drop the parts in) |
| Name tab | Name curved along the front of the base (or straight), five open-licence fonts, capitals, letter height and raise |

## How the figure stays support-free

- The body is one loft: a radius for each of 105 heights and 96 angles, from a body and a head ellipsoid blended together (head 8% larger for the animals, for a chibi look), times a squarish cross-section for the robot, plus soft bumps for arms, snouts, tails, cheeks and the frog's eye domes. A muzzle is mostly a body bump with a thin coloured patch on top.
- Each angle column is then limited so the radius never grows by more than 0.86 mm per mm of height (about 41 degrees). Every underside, wherever the sliders put it, becomes a ramp a printer can lay down.
- Face parts, patches, cheeks, ear cups and the like are domed plates laid on the surface (sunk 0.9 mm in). Each plate checks the surface under its edge and thins its lower edge until the top faces down no more than about 47 degrees; it is also never thicker than that slope allows measured up from its lowest point. Lines (smiles, closed eyes) are rows of overlapping small domes, so there are no flat downward ends.
- Ears are flattened lathe solids leaning out along the head, with the inner ear as a plate on a plane just inside the ear front. Horns, antenna, crown points and dino plates are lathes with 45 degree or shallower undersides.
- Headphone cups sit at the widest point of the head, so the band never runs under the curve.
- The figure stands about 0.12 x base width behind the centre (at most 4 mm) when there is a name, leaving the front for the letters, and shrinks if its footprint (feet included) would come within 1.4 mm of the base edge.

Measured: all 13 presets and a 40-variant random sweep over every slider are watertight with no floating parts. The only print-check errors are the pocket roofs (below, in the baseline); a few 2 to 3 mm² spots under some muzzles and mouths are below the slicer-relevant size.

## How the base is built

- One closed shell with stepped pockets: each pocket is a column of steps, each narrower and deeper than the one below, so the magnet can sit inside the tag pocket and nothing shares an edge.
- Pocket diameter is the part size plus the clearance slider; depth is the part thickness plus 0.2 mm. The base thickness grows if the pockets need it (at least 1.4 mm above the deepest pocket, plus the 0.6 mm floor when sealed).
- With one centred magnet and the tag on, the magnet pocket is a step inside the tag pocket. With two or four magnets and the tag on, the magnets move out to a ring clear of the tag; if the base is too small for that, one centred magnet is used.
- **Open pockets** open to the underside: glue the parts in after printing and cover with a sticker.
- **Sealed pockets** start on a 0.6 mm floor and are closed over the top. The Print notes panel shows the height to pause at; drop the magnet (and tag) in and resume. Nothing can come out, which is the safer choice for small children.
- A flat pocket roof printed base down is a bridge (about 10 mm for a 10 mm magnet, the tag width for a tag pocket). Most printers bridge that fine; the print check flags it and it is in the printability baseline. **Pocket roof: 45 degree cone** replaces the magnet roof with a stepped cone that needs no bridging, at the cost of a thicker base.
- The rim ring is a second-colour band just inside the top bevel. Decorations sit on a ring near the rim and skip any spot the figure or the name covers. The name is fitted to the arc in front of the figure (it shrinks to fit, and is left out if the gap is under 2.4 mm).

## Defaults and the numbers behind them

Real figures and bases are not documented by the manufacturer, so every size below comes from community models and is **unverified against a real figure**. Measure your own figure and box before relying on a fit; the generator exposes everything as a slider for that reason.

| Item | Value in the generator | Source |
| --- | --- | --- |
| Base width | 52 mm default, 38 to 70 mm | A community NFC case for the box is described with a 39 mm inner diameter ([MakerWorld model 200466](https://makerworld.com/en/models/200466)); the Traveltonie print-and-stack model uses an image about 39 mm across ([MakerWorld 2080134](https://makerworld.com/en/models/2080134-traveltonie)). The default is larger than 39 mm so the figure stands stably and leaves room for the name; no official footprint was found. Narrow it toward 40 mm if your box needs a smaller footprint. |
| Default magnet | 10 x 3 mm | Both MakerWorld models above use 10 x 3 mm disc magnets. A snap-in tag case reports a 6 x 2 mm press-fit magnet (Printables model 1197605), and one tag model is titled "20x3mm magnet" (Printables 787452; page text not readable when checked). The preset list covers these. |
| NFC tag | Disc pocket, 25 mm default, 0.4 mm clearance, 1 mm thick | A 38 mm tag diameter is reported for a snap-in tag case (Printables 1197605); the Traveltonie page says its tag is a transparent sticker of type ICODE SLIX-L (ISO/IEC 15693, 13.56 MHz) cut to fit, with no diameter given. The tag type that works with a given box is not verified here. |
| Tag distance from the box | Open: flush on the underside. Sealed: 0.6 mm above the bed | MakerWorld 200466 says to keep the NFC tag at least 4 mm from the Toniebox; this is not tested in the generator and the page does not say what it is measured from. Try the stack order on your own box. |
| What the box reads | Not modelled | A community answer says the chip identifies the figure and the magnet only holds it on ([iFixit answer](https://www.ifixit.com/Answers/View/595663/Can+Tonie+figure+RFID+be+placed+into+a+different+figurine+English+Q&A)); the Traveltonie page says its stack works only with community tools (teddyCloud or teddyBench). The Creative Tonie Disk model has pockets for the magnets in a figure's feet and a chip hole in its face, and has you pause the print to insert them ([MakerWorld 187515](https://makerworld.com/en/models/187515-creative-tonie-disk)). |
| Magnet polarity | Not modelled | Check polarity against a real figure before gluing; magnets that repel the box will not hold. |

Print settings reported by those community models: PETG, 0.12 to 0.2 mm layers, 2 to 3 walls, 10 to 15% infill.

## Printing

- Base down. No supports for any preset apart from the bridged pocket roofs (use the cone roof to avoid the magnet one).
- Small face parts (eye shine, nostrils, cheek patches) are 0.4 to 1 mm proud of the body; use a 0.4 mm nozzle or smaller and 0.12 to 0.16 mm layers for them to show. Multi-colour printing (AMS or similar) uses the per-part colours from the OBJ export.
- Nothing here has been printed. Unproven: the pocket clearances, the bridged roofs, the sealed-pocket pause height on a real slicer, thin details (antenna, crown points, bunny ear tips) and whether the box reads a tag at the base thickness you choose.

## Files

- `programs/audio-box-figure.html`: the whole generator. The geometry kit is copied from the Miniature Base, the lettering code and fonts (`shared/fonts-pet.js`) from the Pet Bowl Housing.
- `assets/thumbnails/audio-box-figure.svg`, hologram atlas and poster, side-panel render (`scripts/panel-thumbs-config.json` keeps only the camera; colours come from the generator).
- Printability baseline entry in `ci/printability-baseline.json` (the bridged pocket roofs).
