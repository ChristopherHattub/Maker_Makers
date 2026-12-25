# Spinner Ring (slot 46)

Built from `tools/fidgets-v2/spinner-ring.js` ([fidgets-v2.md](fidgets-v2.md)); never edit `programs/spinner-ring.html` by hand. A finger ring whose outer band spins around a fixed inner band. It **prints in place as one piece**, already assembled, standing on the bed with no supports.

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

## Decoration

22 choices for the band (a word in 11 fonts, pictures, patterns), six band shapes, edges and colour mixes. Every picture is a second shell in the band whose sides slope at 45 degrees, so it prints without supports. Font data: `programs/shared/fonts-ring.js`, made by `node tools/ring-fonts/build.mjs`; licences in `tools/text-fonts/licenses/`.
