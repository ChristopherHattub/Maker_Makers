# Flexi v2: dress-up flexi animals

The second generation of flexi animals, starting with the **Flexi Baby Chick** (slot 166, `programs/flexi-baby-chick.html`). The page plays like a dress-up game: a **Dress Up** tab right after Parametric, and the animal reacts to every edit. The first ten flexi creatures ([flexi-creatures.md](flexi-creatures.md)) are unchanged.

**Status:** unprinted. The chick's shape is a stand-in: Chris's reference picture had not arrived when it was modelled. Hologram tile and side-panel render are not made yet (wait for the final shape).

## Files (edit these, then `node tools/flexi-v2/build.mjs`)

| File in `tools/flexi-v2/` | Role |
| --- | --- |
| `kit.js` | Shapes as signed distance functions, grid sampling, marching cubes, the lying-down ball joint, and `Rig` (bones, paintable entries, joint cuts, cache). |
| `baby-chick.js` | The chick's proportions, body, face and `WARDROBE` (item names, default colours, shapes in `dressChick`). |
| `stage.js` | The pastel stage, idle life, reactions, sprites and optional chirps (`Pet`). |
| `dress-tab.js` | The Dress Up tab: pills, picture cards rendered from the real pieces, colour dots. |
| `baby-chick-page.js` | Sliders, looks, which reaction each setting plays, display and print poses. |
| `theme.css` | Page colours (soft theme tokens). Card styles are `.mm-dress-*` in `shared/generator.css`. |

A new animal needs its own version of the two `baby-chick*` files and a line in `PETS` in `build.mjs`.

## How it prints

- It stands up on screen and **prints lying on its back** (`printMeshes`). Every moving piece rests on the bed, so there is no vertical joint printed in mid-air.
- `Grid.prop` props each piece from the top layer down: a layer must cover the one above it, less a set overhang per mm. `reach` is that slope (0.9 is about 42 degrees from vertical; items use 0.2 to 0.5).
- Joints: head, waist (can be turned off), two wings, two feet. A ball sits 0.7 of its radius above the bed with its stem running down to the bed; the socket closes with a 45 degree roof and its mouth is narrower than the ball. V-shaped gaps leave roughly 10 degrees of bend each way at the neck and waist.
- Wearables belong to one bone. They get the same joint cuts as the bone, and `avoid` keeps them off other bones, so nothing worn fuses a joint. They are printed as part of the chick, not as separate clip-ons.
- Each wearable is its own closed shell overlapping the body, with its own colour for the OBJ export.

## Editing notes

- Every choice is a parameter (hidden ones for the wardrobe, colours as `COLORS` indexes, -1 = the item's own colour), so presets and the Workshop see them.
- Reactions only move the meshes on screen, never the exported geometry. They stop in the Print tab, in Flat lighting and in the wireframe views. `prefers-reduced-motion` starts with dancing off; the tab has Dancing and Chirps switches (chirps start off).
- While a slider is held the chick is built coarsely; letting go builds the real one. Finished pieces are cached by the settings they depend on (`Rig.key`): **a new dependency must be added to the key**.

## Checks (2026-12-23)

All presets, every item and the slider extremes are watertight. The default and most items report no supports needed; a few hats, held sticks and the 180% size show 5 to 10 mm² warnings at small tips. Joint gaps measured at the default 0.4 mm: 0.35 mm or more over 22 mixed outfits and extremes. `check-mesh.mjs` and `tools/flexi/check-flexi.mjs` both work on the page.
