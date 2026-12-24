# Flexi v2: dress-up flexi animals

The second generation of flexi animals, the **Flexi Chick** (slot 166, `programs/flexi-baby-chick.html`), the **Flexi Octopus** (slot 167, `programs/flexi-baby-octopus.html`), the **Flexi Penguin** (slot 168, `programs/flexi-baby-penguin.html`), the **Flexi Dragon** (slot 169, `programs/flexi-baby-dragon.html`), and the **Scorpion** (170), **Snake** (171), **Cat** (172) and **Crocodile** (173), same file naming. The pages play like a dress-up game: a **Dress Up** tab right after Parametric, and the animal reacts to every edit. The first ten flexi creatures (slots 91-100) were removed on 2026-12-23. These animals were called "Flexi Baby ..." until then; file names, thumbnail ids and URLs keep the `flexi-baby-` prefix so nothing cached or linked breaks.

**Status:** all unprinted. The chick's shape follows Chris's reference photo (2026-12-23): bell-shaped head with a two-lobe comb, egg body in three pieces, scalloped breast, hinged wings, three tail feathers, three-toed feet. The octopus follows a second photo: round head leaning back, beaded topknot, skirt with eight sockets, arms of hooked links.

## Files (edit these, then `node tools/flexi-v2/build.mjs`)

| File in `tools/flexi-v2/` | Role |
| --- | --- |
| `kit.js` | Shapes as signed distance functions, grid sampling, marching cubes, the joints (`hitch` prints in place, `snap` clicks together), and `Rig` (bones, paintable entries, joint cuts, cache). |
| `wardrobe.js` | Shared by all animals: `COLORS`, `RACK` (hats, glasses, neckwear, held items) and the code that fits them on a head, neck or hand; eye styles. |
| `mesher.js` | Packs `build()`'s pieces into welded meshes, and runs that in background workers (see [Speed](#speed)). |
| `page-kit.js` | Shared page logic: looks, reactions to edits, display list, hidden wardrobe parameters (`petPage`). |
| `baby-chick.js` | The chick's proportions, body, face and `WARDROBE` (item names, default colours, its own outfits and shoes). |
| `stage.js` | The sky-blue stage, idle life, reactions, sprites and optional chirps (`Pet`). |
| `dress-tab.js` | The Dress Up tab: pills, picture cards, colour dots. |
| `cards.html` | Draws the picture sheets for those cards, see [Speed](#speed). |
| `baby-chick-page.js` | Sliders, looks, which reaction each setting plays, display and print poses. |
| `baby-octopus.js`, `baby-octopus-page.js` | The same two files for the octopus. |
| `baby-penguin.js`, `baby-penguin-page.js` | The same for the penguin. |
| `baby-dragon.js`, `baby-dragon-page.js` | The same for the dragon. |
| `baby-dog.js`, `baby-dog-page.js` | The same for the dog (slot 174). `tools/flexi-v2/check-motion.mjs` swings its joints and tests that they lock. |
| `baby-scorpion*.js`, `baby-snake*.js`, `baby-cat*.js`, `baby-crocodile*.js` | The same for these four. |
| `theme.css` | Page colours (soft theme tokens). Card styles are `.mm-dress-*` in `shared/generator.css`. |

A new animal needs its own version of the two `baby-chick*` files and a line in `PETS` in `build.mjs`.

## Speed

A finished model takes one to several seconds to build on a slow computer, so none of that happens on the page itself:

- **Background building.** Two workers run the text between `//#shapes` and `//#end` in the page's own script (kit, wardrobe, the animal's shape file, `mesher.js`). Nothing in there may touch `document` or `window`. One worker builds the finished model, the other a rough one to look at while a slider is held or the body changes. Only the newest request counts. Results reach the engine through `cfg.buildLater`; `build()` still works on the spot for the check scripts, for browsers without workers and for an export that cannot wait.
- **Exports never use a rough model.** The engine finishes the model first (`settleBuild`).
- **Only changed meshes travel.** A mesh that did not change keeps its `id`, is not sent again and stays on the graphics card. This works because `Rig.memo` and `placeRing` hand back the same array for the same input, so never edit a `tris` array in place.
- **`skeleton()` and `slotOf()` run on the page** with a copy of `L` that has no functions in it.
- **`easyDraw`** (engine option): fewer pixels when frames are slow, no drawing while nothing moves.
- **Card pictures** ship as one sheet per animal in `assets/dress-cards/`, drawn from the default animal. **Redraw them after changing a shape, a look, a wardrobe item or a default:** run `node scripts/receive-render.mjs --out assets/dress-cards`, then open `tools/flexi-v2/cards.html` through the dev server (`?pets=chick` for one). A sheet of the wrong size, or none (the standalone download), makes the tab draw the pictures live; a sheet that is merely out of date is not noticed.

Measured on 2026-12-23 with the processor slowed 4 times and no graphics card (the workers themselves are not slowed by that test): the longest freeze while loading went from 2.2-8.1 s to 0.5-0.8 s, letting go of a slider from 2.0-7.2 s to 0.1-0.3 s, and opening Dress Up from 9.5-14.2 s to under 0.5 s.

## How the chick prints

- Four pieces, standing up as shown, laid out by `printMeshes`: the body with its wings (one piece, joints in place), the head, and two legs. Each bone has its own bed height (`BED` for the body, `CHIN` for the head, 0 for the feet).
- `Grid.prop` props each piece from the top layer down: a layer must cover the one above it, less `reach` mm per mm of height (0.9 is about 42 degrees from vertical).
- **Body:** chest, middle and rump are joined by `hitch` joints. The ball sits 0.7 of its radius above the bed with its stem running down to the bed; the socket closes with a 45 degree roof. The gaps open upward so the body can wag. Wiggly body off makes it one piece.
- **Wings:** each hangs by a loop around a 3.5 mm pin that bridges a notch in the chest, and rests on the bed while printing. It swings outward.
- **Head and legs:** a split ball on a post (`snap`) pushes into a socket whose lip is 9% of the ball radius tighter (0.45 mm for the neck, 0.34 mm for the legs). The neck post stands in a well so its halves can bend. Expect to tune `bite` after a first print.
- Wearables belong to one bone. They get the same joint cuts as the bone, and `avoid` keeps them off other bones. An outfit is cut into `top`, `middle` and `bottoms`, one per body piece. Held items are part of the wing, with the stick standing on the bed.
- Each wearable is its own closed shell overlapping the body, with its own colour for the OBJ export.

## How the octopus prints

- One piece, flat on the bed, in the pose it is shown in with dancing off. No assembly.
- Each arm is a chain of links joined by `hitch` balls. The sockets have a slot on top, so an arm curls up as well as sideways. The first links sit in sockets in the skirt.
- Every arm uses the same links: a link is built once in its own frame (rig `S` in `buildOctopus`) and copied into place, bent a little more link by link (Curl on the bed, at most 0.21 rad a joint; more makes neighbours touch).
- A link's ball stem and slot fin must end inside the wall before the next socket (`a.from + 1.5`), or two links fuse.
- `sole` in `Rig.add` splits off the bottom 1.3 mm as a second colour, the suckers.
- The two lifted arms on the stage are animation only.

## How the penguin prints

- Four pieces. The body (chest, middle, rump and both flippers) lies on its back with all joints in place; the head and the two feet stand and click in.
- Its bones are `lying` ones: `Rig.bone(id, bed, cuts, true)` measures print height along z, with `bed` the z of the back. The page turns them for printing with `plateUp`.
- A held egg is wide, so it moves out and keeps clear of the clothes; other held items hang from a stick. Re-check gaps when adding one.

## How the dragon prints

- Four pieces. Chest, rump, legs and tail stand on the bed with all joints in place; the head stands beside them; the two wings lie flat.
- Legs turn on `axle`, a horizontal double cone at 45 degrees inside a matching bore, so no roof is flat. The recess rims slope out at 45 degrees too.
- The tail uses `linkJoint` from the kit, like the octopus arms, in rig `S`. Sockets are roofed; a link too low for a roof (`open`) gets a slot on top.
- Wings are built flat in rig `F` (u outwards, v up) and stood up by `L.wingFrames`; `printMeshes` turns them back. The outer wing turns on a disc with a V rim. The click-in ball lies on its side, on a foot.
- The tail prints nearly straight. On the stage each joint is bent to at most 0.32 rad in total, which is what the link faces allow.

## How the chain animals print (scorpion, snake, crocodile, and the cat's tail)

- `kit.js` builds chains: `sizeLinks` (sizes), `runLinks` (positions with a bend per joint), `buildLinks` (shape, joint and decoration of every link) and `placeLinks`. `same(i)` marks identical links, which are built once and copied; without it the snake takes 24 s instead of about 4.
- Everything prints flat, in one piece except the cat, whose head clicks on. The snake prints as a spiral; its middle is sized so that no joint bends over 0.23 rad. More bend makes neighbours touch.
- `above(link, y0, g)` lets a saddle, bow or pair of wings reach over the neighbouring links once it is above them. The reach slopes up at 45 degrees so it needs no supports. Keep the link's socket cut when replacing its cuts.
- The page poses the chain with `chainJoints` and `poseChain`. The raised snake neck and scorpion tail are a screen pose; the loose print may not hold them.
- `shot` in a page file frames the Dress Up cards: x, y, height, z and the way to the camera.

## How the dog prints

- Breeds are presets, not separate models: French bulldog, corgi, dachshund, husky, pug, dalmatian, candy pup and brown and white set muzzle length and width, ears (upright, bat, floppy, folded button, tipped), coat (face mask, husky face, corgi blaze, patches, spots), wrinkles, tail tip, waist rings (1 to 3) and colours. Every setting is also a slider or select.
- Two print pieces: the body (chest, 1-3 waist rings, rump, four legs, tail links; every joint in place) and the head, which clicks onto the neck post afterwards.
- The belly runs on a keel (a 9 mm radius rod down to the bed, extended under the tail socket) so the ring balls, which must sit near the bed, have plastic round them. Without the keel under the tail socket the tail ball pulled straight out.
- Ring joints are `hitch` balls of 4.6 mm radius (4.5 and up hold best; smaller ones can drop out). The seam faces are cones (`DISH`), so rings bend sideways, not just a hair. Rings need to be 12 mm long or more (Ring length slider starts at 96%), or the ball of one joint meets the next seam.
- Legs turn on `axle()` cones. The leg's sampling box must start at `x0 - 8`, not `x0 - 1`, or the locking cone is cut off and the leg slides out.
- Floppy ears hang about 8 degrees out from vertical; more than about 12 degrees reads as overhang.

## Checks (2026-12-24, Dog)

All 22 variants (defaults and every preset) are watertight. The print check is clean on the default and every breed; six wardrobe looks (Birthday, School run, Little wizard, Garden party, Black tie, Movie star) show small overhangs from hats, glasses and back items, in the baseline like the cat's. `check-flexi.mjs`: smallest rest gap 0.37 mm at 0.4 mm (0.21 mm at the 0.3 mm setting, so use 0.35 or more). `check-joints.mjs`: every joint moves and holds on the default and all eight breed presets plus two slider extremes (9 to 17 joints each). `check-motion.mjs`: legs swing about 50 degrees one way and 25 the other, ring joints bend 0.1 rad sideways and 0.12 up and down clear, and legs, ring joints and tail balls cannot be pulled apart or dropped out. All by calculation; nothing is printed. The head's snap neck and the 0.4 mm clearances need a test print.

## Editing notes

- Every choice is a parameter (hidden ones for the wardrobe, colours as `COLORS` indexes, -1 = the item's own colour), so presets and the Workshop see them.
- Reactions only move the meshes on screen, never the exported geometry. They stop in the Print tab, in Flat lighting and in the wireframe views. `prefers-reduced-motion` starts with dancing off; the tab has Dancing and Chirps switches (chirps start off).
- While a slider is held the chick is built coarsely; letting go builds the real one. Finished pieces are cached by the settings they depend on (`Rig.key`): **a new dependency must be added to the key**.

## Checks (2026-12-23)

Chick: all presets, every item and the slider extremes are watertight, with no floating parts. The print check flags overhangs on all of them, about 37 mm² on the default: the short bridges over the wing notches, the wing undersides and the leg socket rims; 180% size is the worst. Gaps between the print-in-place pieces at the default 0.4 mm are 0.32 mm or more over 22 mixed outfits and extremes (0.27 mm at the 0.3 mm setting). The snap balls clear their sockets by 0.1 mm when seated.

Octopus: 85 variants (all presets, every item, slider extremes) are watertight with nothing floating. Gaps between all links are 0.34 mm or more at the default 0.4 mm over 18 mixed variants (0.24 mm at the 0.3 mm setting). The print check gives the default a small warning (about 8 mm² under the cheeks); neckwear adds more, the swim ring and tutu the most (up to about 190 mm²). At 100% it is about 150 mm across; larger sizes or 8 links may need a bed over 180 mm.

Penguin: 97 variants (every preset, look, option and slider extreme) are watertight. Gaps are 0.30 mm or more at 0.4 mm over 14 mixed variants plus every held item with the bulky outfits (0.24 mm at the 0.3 mm setting). The print check marks about 36 mm² of overhang on the default.

Dragon: 148 variants are watertight. Gaps are 0.31 mm or more at 0.4 mm over 16 mixed variants (0.25 mm at the 0.3 mm setting). The print check marks about 10 mm² of overhang on the default, at most 31 mm² at 100% size. The default needs about 140 x 175 mm of bed; big wings, special tail tips or 9 or more links need up to 260 mm in one direction, or print the pieces separately.

Scorpion, snake, cat and crocodile: every preset, option and slider extreme (about 100 variants each) is watertight. Gaps are about 0.3 mm or more at 0.4 mm over 10 to 16 mixed variants each. The print check marks small overhangs on some glasses, socks and held items.
