# Flexi v2: dress-up flexi animals

The second generation of flexi animals, the **Flexi Chick** (slot 166, `programs/flexi-baby-chick.html`), the **Flexi Octopus** (slot 167, `programs/flexi-baby-octopus.html`), the **Flexi Penguin** (slot 168, `programs/flexi-baby-penguin.html`), the **Flexi Dragon** (slot 169, `programs/flexi-baby-dragon.html`), and the **Scorpion** (170), **Snake** (171), **Cat** (172), **Crocodile** (173) and **Lion** (175, `programs/flexi-baby-lion.html`), same file naming. The pages play like a dress-up game: a **Dress Up** tab right after Parametric, and the animal reacts to every edit. The first ten flexi creatures (slots 91-100) were removed on 2026-12-23. These animals were called "Flexi Baby ..." until then; file names, thumbnail ids and URLs keep the `flexi-baby-` prefix so nothing cached or linked breaks.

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
| `baby-scorpion*.js`, `baby-snake*.js`, `baby-cat*.js`, `baby-crocodile*.js`, `baby-lion*.js` | The same for these five. |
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

## How the lion prints

- A lion cub lying down (sphinx pose), built on the cat's skeleton: chest, waist and rump join with `hitch` balls, the four legs turn on axles, the tail is a chain of links, and the head clicks onto the chest. The body prints in one go, belly on the bed, with every joint in place; the head prints on its own, standing on its neck plane.
- Legs: the front legs lie forward on the bed (shoulder disc, a slanting upper arm, a flat forearm and paw); the hind legs are a round haunch and a foot tucked forward. They turn at the shoulder and the hip only. The reference photo also has elbow and wrist hinges; those are not modelled, only grooves and the colour pins show where they would be.
- Mane (`Mane style`: Full, Wild, Cub fluff, Mohawk, None for a lioness): one shell on the head bone in its own colour, a ring of swept tufts round a window that leaves the face free. The tufts print propped from the neck plane at 0.55 reach (about 29 degrees from vertical) so they need no supports. The mane stays above the neck plane, so it never touches the chest. `Mane size` runs 80 to 130%.
- Jointed mane (`Mane style`: Jointed segments): two chains of upright, wedge-shaped blades, one down each cheek and round the back, printed in place with the head. Each chain hooks into a boss on the head by a ball joint (2.8 mm ball) and every blade is hinged to the next the same way, so the mane really fans and swings. The ring is a circle round the head (radius 28.5 mm, 29.5 with cheek fluff, not growing beyond 106% head size) so each joint bends only about 18 degrees at rest, and the faces between blades are tilted to half that bend so they lie parallel. `Jointed mane segments per side` runs 3 to 5 and is cut back by itself on a small head so the two chains never meet; `Mane size` scales the blades. The mane's own clearance is held at 0.44 to 0.46 mm (in model units) whatever the slider says: with such small balls, 0.40 or less fuses at the rest bend (0.27 mm measured) and more than 0.46 lets them pull out. The blades stand on the bed (head standing on its chin), so they need no supports. Known limit: with head size 118, cheek fluff on, cheeks 100 and chubbiness 116 together, the last blade's ball holds by 0.29 mm only (the tester's limit is 0.3).
- Beard (`Chest beard`: None, Short, Long): a 2.3 mm raised layer of zig-zag tufts on the front of the chest under the head, in the mane colour, kept clear of the legs and the head.
- Ears are round plates leaning out of the mane with a lining in the nose colour; `Tufted` adds a small tuft, `Pointy` is the cat's shape. The tail ends in a tuft (`Tail end`: Lion tuft, Big tuft, Rounded, Pointed, Heart).
- Styles are presets: Default lion cub, Maned king, Jointed mane, Lioness, White lion, Spotted cub, Tiger-striped cub, Mohawk punk, Barbary lion, Shadow lion, plus the twelve dress-up looks shared with the cat.

## Editing notes

- Every choice is a parameter (hidden ones for the wardrobe, colours as `COLORS` indexes, -1 = the item's own colour), so presets and the Workshop see them.
- Reactions only move the meshes on screen, never the exported geometry. They stop in the Print tab, in Flat lighting and in the wireframe views. `prefers-reduced-motion` starts with dancing off; the tab has Dancing and Chirps switches (chirps start off).
- While a slider is held the chick is built coarsely; letting go builds the real one. Finished pieces are cached by the settings they depend on (`Rig.key`): **a new dependency must be added to the key**.

## Joints that hold (2026-12-24)

`node tools/flexi/check-joints.mjs programs/<page>.html [preset]` turns every joint until it touches and pulls it in 26 directions. A joint that can leave with less than 0.3 mm of plastic in the way is reported as LOOSE. Run it next to `check-flexi.mjs`, which only measures clearance: a joint that is not locked at all passes that one. It found these faults, all fixed in the kit or the animal files:

- **Legs on `axle`** (cat, dragon, crocodile) had no locking cone: the leg's sampling box began 1 mm inside the body, so the cone was cut off and the legs slid out. The box has to reach `x0 - 8`.
- **Every `hitch` socket was too wide at the middle.** Its 45 degree roof began at the ball's equator, 1.4 mm outside the cavity, instead of where it touches the cavity higher up. That thinned the walls and opened the mouth.
- **Balls under about 4.5 mm** could drop out through the bottom of the socket. The ball and its cavity now taper at 45 degrees underneath, and the mouth is narrower (`flare`, `widen`).
- **Rounded shapes left no lip around the socket.** A head, hip or slim link curves away before the gap plane. `cuff(J, r, g, wall, high)` adds a solid collar there: join it to any new head, stub or link that holds a ball. `buildLinks` adds it by itself when the next ball is under 3.1 mm.
- **A socket open on top** (`openLink`, low links) holds about half as well as a roofed one. Give a link enough height for the roof if you can: 8.9 mm for a 2.8 mm ball.

On the defaults every joint of the eight live flexis now holds by 0.2 mm or more. A wider clearance weakens the hold, because the ball gets more room to slip: at 0.5 mm the weakest is about 0.14 mm, and at 0.6 mm small balls come out, so the clearance slider stops at 0.5 mm on the cat, dragon, crocodile, scorpion and snake. None of this has been printed.

## Checks (2026-12-23)

Chick: all presets, every item and the slider extremes are watertight, with no floating parts. The print check flags overhangs on all of them, about 37 mm² on the default: the short bridges over the wing notches, the wing undersides and the leg socket rims; 180% size is the worst. Gaps between the print-in-place pieces at the default 0.4 mm are 0.32 mm or more over 22 mixed outfits and extremes (0.27 mm at the 0.3 mm setting). The snap balls clear their sockets by 0.1 mm when seated.

Octopus: 85 variants (all presets, every item, slider extremes) are watertight with nothing floating. Gaps between all links are 0.34 mm or more at the default 0.4 mm over 18 mixed variants (0.24 mm at the 0.3 mm setting). The print check gives the default a small warning (about 8 mm² under the cheeks); neckwear adds more, the swim ring and tutu the most (up to about 190 mm²). At 100% it is about 150 mm across; larger sizes or 8 links may need a bed over 180 mm.

Penguin: 97 variants (every preset, look, option and slider extreme) are watertight. Gaps are 0.30 mm or more at 0.4 mm over 14 mixed variants plus every held item with the bulky outfits (0.24 mm at the 0.3 mm setting). The print check marks about 36 mm² of overhang on the default.

Dragon: 148 variants are watertight. Gaps are 0.31 mm or more at 0.4 mm over 16 mixed variants (0.25 mm at the 0.3 mm setting). The print check marks about 10 mm² of overhang on the default, at most 31 mm² at 100% size. The default needs about 140 x 175 mm of bed; big wings, special tail tips or 9 or more links need up to 260 mm in one direction, or print the pieces separately.

Scorpion, snake, cat and crocodile: every preset, option and slider extreme (about 100 variants each) is watertight. Gaps are about 0.3 mm or more at 0.4 mm over 10 to 16 mixed variants each. The print check marks small overhangs on some glasses, socks and held items.

Lion (2026-12-24): all 112 variants (every preset and look, every option and slider extreme) are watertight. The default and 11 of 21 presets and looks read "no supports needed"; the rest show small overhangs (about 10 to 40 mm2), mostly the first layers under a tail joint, hats, bows and balloons, recorded in the baseline. `check-joints.mjs` says "all joints move and hold" for the default, every preset and look, and 16 extremes (gap 0.3, 4 or 9 links, tail thickness, paw size, chubbiness, head size, tail ends, mane, ears): gaps at the joints are 0.35 mm or more at the default 0.4 mm, the legs swing 15 to 40 degrees and cannot be pulled out sideways, and no ball slips out of its socket. It found and fixed: legs without their locking cone (grid box at `x0 - 8`), leg cones poking into the neck well on slim bodies (neck post moved forward, `HZ = 13`), a slim rump leaving too little wall round the tail socket (rear cap), and balls too small to hold (body 4.8 mm, tail 4.7 down to 4.1 mm). The Joint clearance slider stops at 0.4 mm and Tail curl at 25%, because wider gaps or a dead-straight tail let the last joints come apart. The hind legs lift only about 15 degrees (the belly is in the way).
