# Flexi v2: dress-up flexi animals

The second generation of flexi animals, the **Flexi Chick** (slot 166, `programs/flexi-baby-chick.html`), the **Flexi Octopus** (slot 167, `programs/flexi-baby-octopus.html`), the **Flexi Penguin** (slot 168, `programs/flexi-baby-penguin.html`), the **Flexi Dragon** (slot 169, `programs/flexi-baby-dragon.html`), and the **Scorpion** (170), **Snake** (171), **Cat** (172), **Crocodile** (173) and **Monkey** (176), same file naming. The pages play like a dress-up game: a **Dress Up** tab right after Parametric, and the animal reacts to every edit. The first ten flexi creatures (slots 91-100) were removed on 2026-12-23. These animals were called "Flexi Baby ..." until then; file names, thumbnail ids and URLs keep the `flexi-baby-` prefix so nothing cached or linked breaks.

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
| `baby-scorpion*.js`, `baby-snake*.js`, `baby-cat*.js`, `baby-crocodile*.js`, `baby-monkey*.js` | The same for these five. |
| `check-gaps.mjs` | Joint check: smallest gap between pieces that meet and how far each joint turns before it touches, see [Checking joints](#checking-joints). |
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

## How the monkey prints

- Two pieces: the body (chest, waist, rump, four limbs and the tail, all joints in place) and the head, which clicks on afterwards. Built from the cat's joints, so the body is a cat-style layout with the monkey's shapes: upright torso, big round head and ears, yellow face patch and belly, curly tail.
- Chest, waist and rump are joined by two `hitch` joints (ball 3.8 mm, seams leaning back 0.2 and widening to the sides) and the head by the same `snap` as the cat. The seams are placed so the neck post (z 2.5) and the hip pins (z -22) each sit inside one piece: the torso is deep (about 45 mm front to back) because the tail socket, the second ball and the hip pins all need their own wall.
- The arms hang from the shoulders on `axle` pins (13.2 mm out from the middle, in a shoulder bump so the pin has wall all round) and end in hands lying flat on the bed. The legs are folded haunches on pins at the rump (13.4 mm out) with a big foot plate standing at the front and toes pointing up. The arms and legs are one piece each: the elbow and knee are modelled bends with a groove, **not hinges**. The yellow hands and feet are a thin colour layer cut by a plane across the wrist (`beyond`).
- The neck top is cut 3 mm below the chin and tapers, so the head can nod about 12 to 16 degrees; the arms are 6 mm clear of the hind feet so they can swing back about 25 degrees.
- Ears are discs on the sides of the head with a yellow lining. The head is propped with `reach: 0.55` (steeper than the default 0.9), which keeps the lower rim of big ears from printing as an overhang.
- The tail is the cat's chain (4 to 10 links, curl slider). **Banana** is the monkey's own held item (index 7 of `hold`, drawn by `bananaHold` in `baby-monkey.js`, standing on the bed at the tail tip and leaning the way the tail points); the shared `carry()` draws the other six.
- Styles (presets): default orange, capuchin, spider monkey, snow monkey, golden tamarin, sock monkey, candy monkey, chunky baby, then 13 outfits. Each style is a set of colours plus coat, face patch, belly patch, ears, hair tuft, mouth and tail tip.

## Checking joints

`node tools/flexi-v2/check-gaps.mjs programs/flexi-baby-monkey.html [preset | --all] [--quiet]` builds the animal at 100% size with the page's own code and reports (1) the smallest distance between every two pieces that meet (point to triangle, so exact to the mesh) and flags any pair closer than 80% of the joint clearance, and (2) for each joint how many degrees the moving side turns before it touches the rest (`WHERE=1` prints the contact point). It works on the cat's layout (hitch waist, axle limbs, chain tail, snap neck) so it also runs on the cat. Section 3 is a pull-out test: each limb, the head and every tail ball are slid away and must stop within a few mm; "SLIDES OUT" means the joint is a loose peg (a gap measurement alone cannot see this). `check-mesh.mjs` has `--set=key=value,...` to build one setting at a time, which is how the wardrobe and sliders were swept.

## Editing notes

- Every choice is a parameter (hidden ones for the wardrobe, colours as `COLORS` indexes, -1 = the item's own colour), so presets and the Workshop see them.
- Reactions only move the meshes on screen, never the exported geometry. They stop in the Print tab, in Flat lighting and in the wireframe views. `prefers-reduced-motion` starts with dancing off; the tab has Dancing and Chirps switches (chirps start off).
- While a slider is held the chick is built coarsely; letting go builds the real one. Finished pieces are cached by the settings they depend on (`Rig.key`): **a new dependency must be added to the key**.

## Joints that hold (2026-12-24)

`node tools/flexi/check-joints.mjs programs/<page>.html [preset]` turns every joint until it touches and pulls it in 26 directions. A joint that can leave with less than 0.3 mm of plastic in the way is reported as LOOSE. Run it next to `check-flexi.mjs`, which only measures clearance: a joint that is not locked at all passes that one. It found two faults:

- **Legs on `axle`** (cat, dragon, crocodile) had no locking cone: the leg's sampling box began 1 mm inside the body, so the cone was cut off and the legs slid out. The box has to reach `x0 - 8`.
- **Balls under about 3.5 mm** could drop out through the bottom of the socket. Below 4.5 mm the ball and its cavity now taper at 45 degrees underneath, and the mouth is a little narrower. Clearances did not change (0.34 mm or more at the 0.4 mm setting).

Still weak on the defaults, held by less than 0.3 mm: the outer octopus arm links, the scorpion's legs and body bands, the first joints of the snake and the crocodile's head, the first tail joint of the cat. Bigger balls would fix them. None of this has been printed.

## Checks (2026-12-23)

Chick: all presets, every item and the slider extremes are watertight, with no floating parts. The print check flags overhangs on all of them, about 37 mm² on the default: the short bridges over the wing notches, the wing undersides and the leg socket rims; 180% size is the worst. Gaps between the print-in-place pieces at the default 0.4 mm are 0.32 mm or more over 22 mixed outfits and extremes (0.27 mm at the 0.3 mm setting). The snap balls clear their sockets by 0.1 mm when seated.

Octopus: 85 variants (all presets, every item, slider extremes) are watertight with nothing floating. Gaps between all links are 0.34 mm or more at the default 0.4 mm over 18 mixed variants (0.24 mm at the 0.3 mm setting). The print check gives the default a small warning (about 8 mm² under the cheeks); neckwear adds more, the swim ring and tutu the most (up to about 190 mm²). At 100% it is about 150 mm across; larger sizes or 8 links may need a bed over 180 mm.

Penguin: 97 variants (every preset, look, option and slider extreme) are watertight. Gaps are 0.30 mm or more at 0.4 mm over 14 mixed variants plus every held item with the bulky outfits (0.24 mm at the 0.3 mm setting). The print check marks about 36 mm² of overhang on the default.

Dragon: 148 variants are watertight. Gaps are 0.31 mm or more at 0.4 mm over 16 mixed variants (0.25 mm at the 0.3 mm setting). The print check marks about 10 mm² of overhang on the default, at most 31 mm² at 100% size. The default needs about 140 x 175 mm of bed; big wings, special tail tips or 9 or more links need up to 260 mm in one direction, or print the pieces separately.

Scorpion, snake, cat and crocodile: every preset, option and slider extreme (about 100 variants each) is watertight. Gaps are about 0.3 mm or more at 0.4 mm over 10 to 16 mixed variants each. The print check marks small overhangs on some glasses, socks and held items.

Monkey (2026-12-24): all 21 presets and about 100 single-setting variants (every hat, glasses, neckwear, back item, hand and foot wear, tail wear and held item, every option, slider extremes) are watertight with nothing floating. 12 of the 21 presets, including the default monkey, print with no supports in the check; the other 9 show 3 to 19 mm² of overhang: glasses frames (the Shades, up to 18 mm²), the star wand, the curl tuft and the bobble of the Santa hat, and a rim of the scarf or boots. Gaps: no two pieces that meet are closer than 0.32 mm at the default 0.4 mm clearance in any preset (the tail and waist joints measure 0.36 to 0.39 mm; the neck click-in is 0.10 mm by design). Range of motion on the default: hind legs turn 85 degrees both ways at the hip, arms 85 degrees forward and 25 back, head turns 60 degrees and nods or tilts 12 to 16, tail joints bend 35 degrees one way and 10 to 15 the other (the tail is pre-curled), and the waist only wiggles 4 to 8 degrees (the seams are nearly flat, as on the cat). The elbows and knees do not bend. Pull-out test (the moving side is slid away; a locked joint must touch within a few mm): all four limb pins, the head and every tail ball are locked, and `tools/flexi/check-joints.mjs` (26 pull directions) reports "all 14 joints move and hold" on the default and on all eight styles. It first flagged chest/waist, rump/tail and two tail links as loose. Fixes: the two body balls are 4.2 mm radius (were 3.8), the first tail ball is at least 4.5 mm radius (the rump socket held it by 0 mm at 3.3), the tail starts 1 mm further back, the rump has a low back bumper so the socket has plastic behind it, and the first tail socket is the open (slotted) kind. Limb sampling boxes start at `x0 - 8`. The tester was run per style, not on slider extremes (tail size, links count). Nothing is printed; the 0.4 mm clearances, the shoulder and hip pins, the neck click-in and the banana are unproven.
