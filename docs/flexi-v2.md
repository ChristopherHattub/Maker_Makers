# Articulated v2: dress-up articulated animals

The second generation of articulated animals. Slots 166-173 are the **Chick**, **Octopus**, **Penguin**, **Dragon**, **Scorpion**, **Snake**, **Cat** and **Crocodile**; slots 174-188 are the **Dog**, **Lion**, **Monkey**, **Seahorse**, **Fish**, five birds, **Whale**, **Grasshopper**, **Beetle**, **Caterpillar** and **Ant**. The pages play like a dress-up game: a **Dress Up** tab right after Parametric, and the animal reacts to every edit. The first ten articulated creatures (slots 91-100) were removed on 2026-12-23. Pages 166-173, the dog, lion, monkey and seahorse are named `programs/flexi-baby-<name>.html`, the others `programs/flexi-<name>.html` (the fish is `flexi-fish-v2.html`); keep those names so nothing cached or linked breaks.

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
| `cards.html` | Draws the picture sheets for those cards (also for the [solid animals](animals-v2.md)), see [Speed](#speed). |
| `baby-chick-page.js` | Sliders, looks, which reaction each setting plays, display and print poses. |
| `baby-octopus.js`, `baby-octopus-page.js` | The same two files for the octopus. |
| `baby-penguin.js`, `baby-penguin-page.js` | The same for the penguin. |
| `baby-dragon.js`, `baby-dragon-page.js` | The same for the dragon. |
| `baby-dog.js`, `baby-dog-page.js` | The same for the dog (slot 174). |
| `baby-scorpion*.js`, `baby-snake*.js`, `baby-cat*.js`, `baby-crocodile*.js` | The same for these four. |
| `baby-whale.js`, `baby-whale-page.js` | The same for the whale (humpback, orca, beluga). |
| `baby-fish.js`, `baby-fish-page.js` | The Articulated Fish (slot 178, `programs/flexi-fish-v2.html`): nine species in one page, see below. |
| `baby-seahorse.js`, `baby-seahorse-page.js` | The seahorse (slot 177): a standing ringed torso, a head that turns on it and a coiling tail. |
| `bug.js`, `bug-page.js`, `bug-<name>*.js`, `baby-caterpillar*.js` | The shared body and page of the beetle, ant and grasshopper, their species files, and the caterpillar. |
| `bird.js`, `bird-page.js` | The shared bird body and page for slots 179-183 (see [How the birds print](#how-the-birds-print)). |
| `bird-crow*.js`, `bird-seagull*.js`, `bird-chicken*.js`, `bird-falcon*.js`, `bird-pigeon*.js` | Each bird's `SPECIES` (base proportions and its styles, called kinds) and page config (looks, presets, labels). |
| `baby-monkey*.js` | The same for the monkey. |
| `check-gaps.mjs` | Gap check: the smallest distance between every two moving pieces with everything they wear, see [Checking joints](#checking-joints). |
| `baby-lion*.js` | The same for the lion. |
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

## How the whale prints

Rebuilt on 2026-12-24 to match the three reference photos.

- One piece, flat on its belly, all joints in place, and support-free in the print check on the undressed styles (at most 8 mm² on the Baby orca). One smooth outline per species (`SPEC` in `baby-whale.js`: height and half width at six steps, the mouth line, the flipper outline, half a fluke) is sliced into a few big links behind the head, each a little proud of the one in front. The belly narrows at 45 degrees to the strip it stands on, so it looks round without supports.
- Three species: **humpback** (the head and chest are one piece that carries the long knobbly flippers; small fin on the first link, head bumps, pleated throat), **orca** (tall fin with a coloured rear edge, broad paddles, eye patch, white flame and grey saddle) and **beluga** (round forehead over a short beak, no fin). Fin, markings, mouth and fluke can override the species. The humpback has 4 links and the others 5; **Body bands** starts at 0.
- Links join by `hitch` balls of 4.4 mm, 3.5 mm at the last joint. The flippers turn on the 45 degree double-cone `axle`, in the head of the humpback (`flipZ`) and in the first link of the others (`L.flips` says where). A flipper slopes from the shoulder to its tip and stands on a thin keel, which is why it needs no support. The fluke grows out of the last link.
- The clearance is kept between 0.32 and 0.58 mm at 100% size whatever the size slider says, and the clearance slider stops at 0.5 mm.
- Held items stand on the link before the fluke (`holdBed` in `tailHold`), not through it: a stick from the bed jammed the next joint.
- Calculated: every joint moves and holds on all species, six dressed looks and the slider extremes; the weakest was the last joints of a 9-link tail at 80% size and 0.5 mm (0.24 mm). On the stage the humpback lifts its fluke, a pose the loose print may not hold.

## How the fish prints (slot 178, `flexi-fish-v2.html`)

Rebuilt on 2026-12-24 to match the reference photo.

- One page, nine species (`KINDS` in `baby-fish.js`): clownfish, blue tang, betta, goldfish, angelfish, koi, manta ray, hammerhead and swordfish. A species is a table of numbers in mm: body rows `[s, belly, back, half width]` from the nose to the tail, where it is cut, the eye and mouth, and the outline of every fin with its colour zones. The comment above the table explains each field.
- Everything prints in one go, straight, belly on the bed. The body is one smooth shape cut across into 3 to 5 pieces (`slices` in `kit.js`), which turn sideways on cone pins (`conePin`): a double cone on a stem inside a matching cavity, all at 45 degrees, so nothing inside the joint needs support. The front face of each piece is a shallow cone, which leaves room to bend.
- Fins are ribbed plates that stand on the pieces. A fin that passes over a joint is cut with it, and the part that leans past the cut stays with the piece it grows from. Low side fins slope down to a strip on the bed (`slopingFin`); high ones stand up beside the body, and one that would end less than 3.6 mm above the bed is lowered to stand on it. A tail piece whose belly hangs just above the bed stands on a low keel (`keel`).
- Print check: the clownfish, koi, goldfish, angelfish and manta stay under the 8 mm² limit; the blue tang, betta, hammerhead and swordfish have 9 to 15 mm² of small spots under the side fins, bill or back fin.
- The manta has its own layout: a disc head, two jointed wing links on each side and a tail of small ball-joint links.
- Wardrobe: hats, glasses, neckwear, a body outfit (`SLIM_BACK`) and tail bows. Nothing is held (no hands).

## How the bugs print (grasshopper 185, beetle 186, caterpillar 187, ant 188)

Rebuilt on 2026-12-24 to match the four reference photos.

- The beetle, ant and grasshopper share `bug.js` (layout, shapes, joints) and `bug-page.js`; each species file `bug-<name>.js` holds a `BUG` object (body rows, cuts, head, legs, antennae, markings) and `bug-<name>-page.js` its colours, styles, sliders and standing pose. The caterpillar has its own `baby-caterpillar*.js`.
- Everything prints flat in one piece, almost without supports. The body is one smooth shape cut into pieces that turn sideways on cone pins, like the fish.
- Legs lie flat on the bed. Each has a hip that swings on a cone pin, then a hinge at the hip, knee and ankle (`hinge` in `kit.js`: a flat tongue between two cheeks, held by a 45 degree cone on each side). Hinges bend up and down only, 100 degrees or more, so the printed bug can be stood on its legs the way the stage shows it. How well friction holds that pose is unproven.
- Ant: the head stands on a neck that widens at 45 degrees, so it prints above the thorax without support, and the mandibles reach down to the bed. The waist is a hinge too, so the abdomen can hang down. Grasshopper: the hind legs are long, with the pattern on a broad thigh; the wings are drawn over all the pieces they pass. Beetle: three to five shell slices; the rhino horn stands on the head, the stag jaws lie on the bed.
- Antennae lean at most 45 degrees and are not jointed.
- Caterpillar: the head and chest are one upright piece that leans on a 45 degree foot, with two hinged arms. Behind it come round rings on cone pins, each with a pair of short hinged legs, and a tail with a little face. It prints in a straight line, about 190 mm long at 100% size, so a small printer needs fewer rings, a smaller size or a diagonal.
- The clearance is kept between 0.32 and 0.5 mm at 100% size whatever the size slider says.
- Clothes have to leave the joints alone: socks stay thin round the ankle (`sock` in `bug.js`), and on the caterpillar everything a ring wears is cut away over its legs (`arch`) and a held item stands further from the tail. Before that, socks, scarf, tail stripes and the balloon fused joints.
- Checks: the default of each bug, 15 dressed looks and the slider extremes, with every joint moving and holding. All by calculation, nothing printed. Test first: a leg, both for the 0.4 mm hinges and for whether it stays where it is put.

## How the birds print

Rebuilt on 2026-12-24 to match the six reference photos (crow, raven, seagull, chicken, falcon, pigeon) and to print in one piece.

Crow & Raven (179), Seagull (180), Chicken (181), Falcon (182) and Pigeon (183) share `bird.js` + `bird-page.js`; a species file only sets proportions, bill, feathers, markings and colours per style (`SPECIES.kinds`, 4 or 5 each, 22 in all, each laid over `SPECIES.base` and `BIRD_BASE`).

- **Print:** standing on its feet as shown, in one piece with every joint in place. It needs small tree supports "on build plate only" under the belly, the lower edge of the wings and the bill (`supportAdvice`). The print check marks about 270 to 490 mm² on the undressed styles.
- **Body:** a tube of spheres (`trunk`) from the neck to the tail root, cut into chest, middle and rump with two `conePin()` joints. The first cut leans back at the top, so the whole neck ring stays on the chest. The belly narrows to a rounded keel (`trunkOf`), which takes about a third off the supports and hardly shows from the usual view.
- **Head:** turns on an upright `ballPin()` in a dish at the top of the chest. `under` is the cone below the head; it stops just outside the neck, or it would slice off the bill.
- **Wings:** a height map (`wingFeathers`, `heightMap`): rows of long feathers under a rounded shoulder, with coloured feathers or tips per row (`wing.paint`). Each wing hangs by a loop on a pin across a notch in the chest and swings out. Clothes and scarves keep about 2 mm away from the wings, measured with `L.offWings`: the wing's own height map reads too far beside its steep outline, which let scarves touch the shoulder.
- **Legs:** `axle()` cones in hollows under the chest, with a stop peg, so each leg swings about 14 degrees each way and the bird does not fold up. `foot.z` moves the feet back under the weight of a bird whose tail is in the air (chicken, seagull).
- **Tail:** `down` tails reach the bed at 40 degrees or steeper, so they need no support and steady the bird; `up` (chicken), `level` (seagull) and `wheel` (fantail) tails stand on the rump.
- **Feathers:** `plumage()` draws the overlapping rows on breast, neck, thighs and shoulders; **Feather layers** sets how far they stand out. The first breast row fades out at the neck ring.
- Slider limits protect the joints: Chubbiness 85-112 (from about 114 the print check finds the Hen's wings starting in mid-air) and Joint clearance 0.4-0.6 mm. The gap in the model never goes below 0.32 mm at 100% scale, so a bird at 180% has a little more room than the slider says.
- Checks: all 82 presets are watertight with nothing floating. `check-joints.mjs`: all seven joints move and hold on all 22 styles, two outfits and nine slider extremes; smallest gap 0.30 mm at the 0.4 mm setting, weakest hold 0.49 mm (0.35 at 0.6). The weight sits over the feet, or between the feet and the tail. All by calculation, nothing printed. Test first: the waist pins and the wing loops.

## How the monkey prints

Rebuilt on 2026-12-24 to match the reference photo and to print in one piece.

- It prints sitting up as shown, in one piece with every joint in place. One pear-shaped torso stands on the bed; there is no waist joint. The print check marks only about 100 mm² of overhang (chin and the undersides of the ears), so a small tree support "on build plate only" under each is enough, and many printers will manage without.
- **Head:** turns on an upright `ballPin()` in a dish on top of the torso. The underside of the head is a 45 degree cone (`headCone`) and the dish is shallower, so the head turns all the way round and nods about 15 degrees each way.
- **Arms:** the upper arm turns on an `axle()` at the shoulder. Elbow and wrist are `perch()` joints: the piece below has a socket that opens upward and the piece above ends in a 45 degree cone with a ball on a stem. A slot in the socket (front of the elbow, back of the wrist) lets them bend about 50 degrees. In the print the hands lie flat and point outward, clear of the legs; on screen they are turned forward over the thighs.
- **Legs:** a thigh, a shin and a foot that stands up and shows its sole, a chain on the bed straight from the body (`foreLeg` in `kit.js`). The body is cut back only as wide as each leg needs (`lanes`), so the belly stays round between them.
- **Face:** the outline of the face patch is measured along the head (`faceO`), not straight from the front, so its edge stands square on the surface.
- The tail is the cat's chain (4 to 10 links, curl slider). **Banana** is the monkey's own held item (index 7 of `hold`, drawn by `bananaHold` in `baby-monkey.js`, standing on the bed at the tail tip and leaning the way the tail points); the shared `carry()` draws the other six.
- Styles (presets): default orange, capuchin, spider monkey, snow monkey, golden tamarin, sock monkey, candy monkey, chunky baby, then 13 outfits. Each style is a set of colours plus coat, face patch, belly patch, ears, hair tuft, mouth and tail tip.
- Checks: all 21 presets and 12 slider extremes are watertight with nothing floating, 40 to 430 mm² of overhang (most with the biggest head). `check-joints.mjs`: all 20 joints move and hold on the default, four outfits and 11 extremes; smallest gap 0.33 mm at the 0.4 mm setting (0.28 at 0.35), weakest hold 0.42 mm (0.36 at 0.5). All by calculation. Test first: the elbow and wrist balls, which start printing 0.4 mm above the floor of their sockets.

## Checking joints

Run both on a new or changed animal; each needs only Node and the built page.

- `node tools/flexi/check-joints.mjs programs/<page>.html [preset] [--set key=value ...]` swings every joint and pulls it in 26 directions. LOOSE means a part slides off, STIFF that it does not turn. It works on the bare bodies, on a 0.3 mm grid, so it does not see clothes or raised trim.
- `node tools/flexi-v2/check-gaps.mjs programs/<page>.html [preset | --all] [--set key=value ...] [--min mm]` measures the smallest distance between every two pieces with all the layers they wear, exact to the mesh, and lists pairs closer than 0.28 mm. It found scarves that touched the wings of the falcon and pigeon, and a blanket that touched the next slice of the beetle's shell, on outfits that had passed the joint check.

## How the dog prints

Steward asked for one-piece dogs that match the five reference photos, with minimal supports (24 Dec 2026), so the dog is built differently from the other articulated animals: it stands on its own legs and prints like that.

- **Supports:** each body ring starts in mid-air and the chin overhangs, so it needs small tree supports under the belly and chin. They must be set to "on build plate only", or the slicer may fill the joints. The page says so (`supportAdvice`), the print check chip reads "Needs supports" on every preset, and the baseline records it.
- **Waist:** `conePin()`: a double cone on an upright axis with a stem of diamond section, so every face inside the joint is 45 degrees or steeper. The pin sits in the piece behind. Rings need to be 14.8 mm long or more (Ring length starts at 90%), or the stem of one joint meets the socket of the next.
- **Neck:** `ballPin()` on a neck that leans 38 degrees forward (`LEAN`). The neck top falls away from the middle, so the head turns all the way and rocks about 25 degrees. On screen the head is turned and rocked within that range to look at you, as in the photos.
- **Legs:** `axle()` cones in arches cut into the chest and rump. The arches and the backs of the legs are 45 degree cones about the axle, so they nest at any angle and print without support. A peg on each leg runs in a curved pocket (`stopPeg`, `stopRoom`): front paws only swing forward and hind paws only back, so the dog does not fold up.
- **Tails:** nub, stub and curl are part of the rump. Whip and plume are links on balls; the lip of each socket has to reach 0.8 mm past its narrowest point (`up` in `tailTop`) and the link has to be long enough to form it, or the ball pulls out.
- **Faces:** `headShape()` has five (bulldog, pug, corgi, husky, long snout). `fold()` rolls skin round the lips along the same outline as the face mask, `ridge()` adds wrinkles and carves the mouth, `fringe()` cuts cheek fur, `locks()` and `ruff()` make the chest fur. The folds are steep, so the head is returned at 0.75 of its distance; without that the grid skips cells and leaves holes.
- Breeds are presets, not separate models. Every setting is also a slider or select. The buckle and beaded collars (neck items 7 and 8) are only on the dog.

## Checks (2026-12-24, Dog)

All 40 variants tried (defaults, every preset and look, 20 slider extremes and outfits) are watertight. The print check flags only overhangs: about 200 mm² under each belly ring and about 320 mm² under the chin. `check-joints.mjs`: every joint moves and holds on the default, all eight breeds and 14 slider extremes; the smallest gap is about 0.3 mm at the 0.4 mm setting and the weakest joint (a tail link at 80% size and 0.5 mm clearance) holds by 0.5 mm. All by calculation; nothing is printed. Test first: whether supports stay out of the joints, the neck and the tail links.

## How the lion prints

Rebuilt on 2026-12-24 to match the reference photo and to print in one piece.

- A lion cub lying down, printed as shown in one piece: chest, waist and rump join with `hitch` balls, the legs turn on axles, the tail is a chain of links, and the head with its mane turns on a leaning `ballPin()` (30 degrees). It needs a small tree support, "on build plate only", under the beard tip and the chin (about 250 mm² of overhang on the default).
- The chest is kept inside a ball round the neck joint (`L.reach`) and the beard outside it, so the head turns freely. Neckwear takes the place of the beard, which would hide it.
- Legs: the front legs have an elbow and a wrist, the hind legs a knee and an ankle, all balls that lie on the bed (`foreLeg`). `Joint pins` shows the joints as coloured dots, as in the photo.
- **Mane** (`Lion locks`, `Wild`, `Cub fluff`, `Mohawk`, `None (lioness)`): rows of leaf-shaped locks (`lock()` in `kit.js`, laid out by `maneLocks` on `maneForm`), joined with `crowd()`. `hairline` cuts a clean edge round the face. Under a hat the locks are cut flat (`hatRoom`), as far out as the hat goes.
- **Jointed segments:** two or three slices of the mane on each cheek, each on a ball on the one below, with the head and beard as the anchor. Four segments fused, so the slider stops at three; below 94% mane size the balls no longer fit, so the mane stays at 94%. Cheek fluff is left off with this mane, because it filled the gap behind the segments.
- A looser fit than 0.4 mm needs deeper sockets, or the waist and paws come apart: `wide` in `layout` raises them.
- Styles are presets: Default lion cub, Maned king, Jointed mane, Lioness, White lion, Spotted cub, Tiger-striped cub, Mohawk punk, Barbary lion, Shadow lion, plus the twelve dress-up looks shared with the cat.
- Checks: all 22 presets and 28 slider extremes are watertight with nothing floating; overhang is 150 to 750 mm² on presets, up to about 2100 mm² with the biggest head and mane together. `check-joints.mjs`: every joint moves and holds on the default, five presets and 14 extremes, including clearance 0.5 mm; smallest gap 0.31 mm at the 0.4 mm setting, weakest hold 0.35 mm. The jointed mane's balls have gaps of about 0.32 mm. All by calculation. Test first: the jointed mane and the neck.

## Editing notes

- Every choice is a parameter (hidden ones for the wardrobe, colours as `COLORS` indexes, -1 = the item's own colour), so presets and the Workshop see them.
- Reactions only move the meshes on screen, never the exported geometry. They stop in the Print tab, in Flat lighting and in the wireframe views. `prefers-reduced-motion` starts with dancing off; the tab has Dancing and Chirps switches (chirps start off).
- While a slider is held the chick is built coarsely; letting go builds the real one. Finished pieces are cached by the settings they depend on (`Rig.key`): **a new dependency must be added to the key**, and that includes the settings of any piece it rests on or keeps clear of. Test it by moving a slider away and back: a piece that keeps its old shape has a setting missing from its key.

## Joints that hold (2026-12-24)

`node tools/flexi/check-joints.mjs programs/<page>.html [preset]` turns every joint until it touches and pulls it in 26 directions. A joint that can leave with less than 0.3 mm of plastic in the way is reported as LOOSE. Run it next to `check-flexi.mjs`, which only measures clearance: a joint that is not locked at all passes that one. It found these faults, all fixed in the kit or the animal files:

- **Legs on `axle`** (cat, dragon, crocodile) had no locking cone: the leg's sampling box began 1 mm inside the body, so the cone was cut off and the legs slid out. The box has to reach `x0 - 8`.
- **Every `hitch` socket was too wide at the middle.** Its 45 degree roof began at the ball's equator, 1.4 mm outside the cavity, instead of where it touches the cavity higher up. That thinned the walls and opened the mouth.
- **Balls under about 4.5 mm** could drop out through the bottom of the socket. The ball and its cavity now taper at 45 degrees underneath, and the mouth is narrower (`flare`, `widen`).
- **Rounded shapes left no lip around the socket.** A head, hip or slim link curves away before the gap plane. `cuff(J, r, g, wall, high)` adds a solid collar there: join it to any new head, stub or link that holds a ball. `buildLinks` adds it by itself when the next ball is under 3.1 mm.
- **A socket open on top** (`openLink`, low links) holds about half as well as a roofed one. Give a link enough height for the roof if you can: 8.9 mm for a 2.8 mm ball.

On the defaults every joint of the eight live articulated animals now holds by 0.2 mm or more. A wider clearance weakens the hold, because the ball gets more room to slip: at 0.5 mm the weakest is about 0.14 mm, and at 0.6 mm small balls come out, so the clearance slider stops at 0.5 mm on the cat, dragon, crocodile, scorpion and snake. None of this has been printed.

## Checks (2026-12-23)

Chick: all presets, every item and the slider extremes are watertight, with no floating parts. The print check flags overhangs on all of them, about 37 mm² on the default: the short bridges over the wing notches, the wing undersides and the leg socket rims; 180% size is the worst. Gaps between the print-in-place pieces at the default 0.4 mm are 0.32 mm or more over 22 mixed outfits and extremes (0.27 mm at the 0.3 mm setting). The snap balls clear their sockets by 0.1 mm when seated.

Octopus: 85 variants (all presets, every item, slider extremes) are watertight with nothing floating. Gaps between all links are 0.34 mm or more at the default 0.4 mm over 18 mixed variants (0.24 mm at the 0.3 mm setting). The print check gives the default a small warning (about 8 mm² under the cheeks); neckwear adds more, the swim ring and tutu the most (up to about 190 mm²). At 100% it is about 150 mm across; larger sizes or 8 links may need a bed over 180 mm.

Penguin: 97 variants (every preset, look, option and slider extreme) are watertight. Gaps are 0.30 mm or more at 0.4 mm over 14 mixed variants plus every held item with the bulky outfits (0.24 mm at the 0.3 mm setting). The print check marks about 36 mm² of overhang on the default.

Dragon: 148 variants are watertight. Gaps are 0.31 mm or more at 0.4 mm over 16 mixed variants (0.25 mm at the 0.3 mm setting). The print check marks about 10 mm² of overhang on the default, at most 31 mm² at 100% size. The default needs about 140 x 175 mm of bed; big wings, special tail tips or 9 or more links need up to 260 mm in one direction, or print the pieces separately.

Scorpion, snake, cat and crocodile: every preset, option and slider extreme (about 100 variants each) is watertight. Gaps are about 0.3 mm or more at 0.4 mm over 10 to 16 mixed variants each. The print check marks small overhangs on some glasses, socks and held items.

**New animals after the rework (2026-12-24), all by calculation, nothing printed.** `check-joints.mjs` on the defaults, weakest hold and smallest gap in mm at the 0.4 mm clearance:

| Animal | Joints | Weakest hold | Smallest gap | Weakest hold, all its presets |
| --- | --- | --- | --- | --- |
| Dog (French bulldog) | 7 | 0.78 | 0.36 | 0.56 |
| Lion | 23 | 0.35 | 0.36 | 0.35 |
| Monkey | 20 | 0.43 | 0.33 | 0.42 |
| Seahorse | 21 | 0.44 | 0.33 | 0.31 |
| Fish (clownfish) | 2 | 0.45 | 0.34 | 0.36 |
| Crow | 7 | 0.50 | 0.31 | 0.42 |
| Seagull | 7 | 0.50 | 0.33 | 0.50 |
| Chicken | 7 | 0.52 | 0.31 | 0.49 |
| Falcon | 7 | 0.51 | 0.32 | 0.49 |
| Pigeon | 7 | 0.49 | 0.33 | 0.49 |
| Whale (humpback) | 6 | 0.70 | 0.38 | 0.43 |
| Grasshopper | 32 | 0.47 | 0.32 | 0.47 |
| Beetle | 28 | 0.48 | 0.32 | 0.47 |
| Caterpillar | 53 | 0.46 | 0.18 * | 0.46 |
| Ant | 31 | 0.45 | 0.25 * | 0.45 |

\* The tester reads a 0.3 mm grid, which makes the gap in thin hinges look smaller than it is. Measured between the triangles, the smallest are 0.33 mm on both, at the hinges of the legs.

All 306 presets (styles and dressed looks) were run through `check-joints.mjs`: every joint moves and holds. All 578 single wardrobe items, and every held item at its smallest and largest size, were run through the print check: nothing floats.

Every preset is watertight. Most defaults print without supports in the check; the dog, lion, monkey, seahorse and birds, which stand up in one piece, need small ones. Dressed presets show small overhangs, mostly under glasses, listed in `ci/printability-baseline.json`. A wider clearance weakens the hold, so the slider stops at 0.5 mm on most of them: at 80% size and 0.5 mm the bugs still hold by 0.35 mm or more, a goldfish's body joint by 0.31 mm, and the weakest is the end of a whale's tail with 9 links (0.24 mm).

## How the seahorse prints

Rebuilt on 2026-12-24 to match the reference photo and to print in one piece.

- It prints standing up as shown. The torso is one rigid piece that rises from the bed; `SPINE` in `baby-seahorse.js` gives its middle line, depth and width at each height, and `TORSO` is a lookup table of that curve. The belly leans forward by 45 degrees at most, and the centre of mass of body and head is about 3 mm inside the front edge of the foot (calculated), so it should stand without the tail.
- **Rings:** `torso()` adds a ridge every 6.7 mm with a point on each edge (`EDGES`: a flat belly, wide sides, a narrow back). Each ridge climbs gently from below and drops sharply above, so it needs no support. The seam down each side is a groove.
- **Fins:** the back crest, dorsal fin and head crest are flat plates in the middle plane (`web()`), with spines and round tips on top. The lower edge of the dorsal fin climbs at 45 degrees.
- **Head:** turns on an upright `ballPin()` in the neck, 60 degrees each way and further, and nods about 9 degrees. The rings of the back carry on up the back of the head (`nape`). The jaw and snout overhang by about 80 mm²: use a small tree support, "on build plate only".
- **Tail:** a chain of links on the bed that starts inside the foot (`foreLeg` in `kit.js`), 12 to 26 links. It prints in a wide curve; on screen `skeleton` winds it into a coil. The curled tip is one solid piece.
- Checks: all 20 presets and 12 slider extremes are watertight with nothing floating, 64 to 180 mm² of overhang. `check-joints.mjs`: every joint moves and holds on the default, nine presets and ten extremes; smallest gap 0.33 mm at the 0.4 mm setting (0.26 at 0.35), weakest hold 0.40 mm (0.34 at 0.5). All by calculation. Test first: the neck, and the first tail joint inside the foot.
