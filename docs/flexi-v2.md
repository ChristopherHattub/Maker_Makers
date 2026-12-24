# Flexi v2: dress-up flexi animals

The second generation of flexi animals, the **Flexi Chick** (slot 166, `programs/flexi-baby-chick.html`), the **Flexi Octopus** (slot 167, `programs/flexi-baby-octopus.html`), the **Flexi Penguin** (slot 168, `programs/flexi-baby-penguin.html`), the **Flexi Dragon** (slot 169, `programs/flexi-baby-dragon.html`), and the **Scorpion** (170), **Snake** (171), **Cat** (172) and **Crocodile** (173), same file naming, and the **Flexi Whale** (slot 184, `programs/flexi-whale.html`, files `baby-whale*.js`). The pages play like a dress-up game: a **Dress Up** tab right after Parametric, and the animal reacts to every edit. The first ten flexi creatures (slots 91-100) were removed on 2026-12-23. These animals were called "Flexi Baby ..." until then; file names, thumbnail ids and URLs keep the `flexi-baby-` prefix so nothing cached or linked breaks.
The second generation of flexi animals, the **Flexi Chick** (slot 166, `programs/flexi-baby-chick.html`), the **Flexi Octopus** (slot 167, `programs/flexi-baby-octopus.html`), the **Flexi Penguin** (slot 168, `programs/flexi-baby-penguin.html`), the **Flexi Dragon** (slot 169, `programs/flexi-baby-dragon.html`), and the **Scorpion** (170), **Snake** (171), **Cat** (172), **Crocodile** (173) and **Seahorse** (177), same file naming. The pages play like a dress-up game: a **Dress Up** tab right after Parametric, and the animal reacts to every edit. The first ten flexi creatures (slots 91-100) were removed on 2026-12-23. These animals were called "Flexi Baby ..." until then; file names, thumbnail ids and URLs keep the `flexi-baby-` prefix so nothing cached or linked breaks.
The second generation of flexi animals, the **Flexi Chick** (slot 166, `programs/flexi-baby-chick.html`), the **Flexi Octopus** (slot 167, `programs/flexi-baby-octopus.html`), the **Flexi Penguin** (slot 168, `programs/flexi-baby-penguin.html`), the **Flexi Dragon** (slot 169, `programs/flexi-baby-dragon.html`), and the **Scorpion** (170), **Snake** (171), **Cat** (172), **Crocodile** (173) and **Monkey** (176), same file naming. The pages play like a dress-up game: a **Dress Up** tab right after Parametric, and the animal reacts to every edit. The first ten flexi creatures (slots 91-100) were removed on 2026-12-23. These animals were called "Flexi Baby ..." until then; file names, thumbnail ids and URLs keep the `flexi-baby-` prefix so nothing cached or linked breaks.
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
| `baby-dog.js`, `baby-dog-page.js` | The same for the dog (slot 174). `tools/flexi-v2/check-motion.mjs` swings its joints and tests that they lock. |
| `baby-scorpion*.js`, `baby-snake*.js`, `baby-cat*.js`, `baby-crocodile*.js` | The same for these four. |
| `baby-whale.js`, `baby-whale-page.js` | The same for the whale (humpback, orca, beluga). |
| `baby-fish.js`, `baby-fish-page.js` | The Flexi Fish (slot 178, `programs/flexi-fish-v2.html`): nine species in one page, see below. |
| `baby-seahorse.js`, `baby-seahorse-page.js` | The seahorse (slot 177): head with a snout, a ringed torso of eight plates and a tapering tail. |
| `bird.js`, `bird-page.js` | The shared bird body and page for slots 179-183 (see [How the birds print](#how-the-birds-print)). |
| `bird-crow*.js`, `bird-seagull*.js`, `bird-chicken*.js`, `bird-falcon*.js`, `bird-pigeon*.js` | Each bird's `SPECIES` (base proportions and its styles, called kinds) and page config (looks, presets, labels). |
| `baby-scorpion*.js`, `baby-snake*.js`, `baby-cat*.js`, `baby-crocodile*.js`, `baby-monkey*.js` | The same for these five. |
| `check-gaps.mjs` | Joint check: smallest gap between pieces that meet and how far each joint turns before it touches, see [Checking joints](#checking-joints). |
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

## How the whale prints

- One piece, flat on its belly, all joints in place. It is the crocodile's build (chain of links, two turning legs) with the legs turned into flippers and the hind pair dropped.
- Three species in one page, chosen by `species`: **humpback** (long flippers, wide fluke, small hump fin, head bumps and throat grooves), **orca** (tall fin, broad paddle flippers, white eye and saddle patches, optional little teeth), **beluga** (round forehead melon, short flippers, no fin). `SPEC` in `baby-whale.js` holds each species' proportions; the head, fin and markings branch on `species`. Fin, markings, mouth, fluke shape and fluke size can override the species default.
- **Body:** neck, chest (flippers), 2 to 5 band links, hip, then 5 to 12 tail links that taper. Links join by `hitch` balls like the crocodile; the belly is a second colour (`sole`), higher up the sides on humpback and orca.
- **Flippers:** each is a flat paddle (2.9 mm thick, on the bed) joined to a root blob that turns on the same 45 degree double-cone `axle` as the crocodile's legs, so it swings up and down beside the chest. It is cut back from the next three links so it never touches them.
- **Fluke:** a flat 2.6 mm plate on the bed, glued into the tip link (its own colour piece). Two swept lobes by default, or round, heart or wide.
- **Dorsal fin:** a vertical plate on a body link, leaning back at most 25 degrees from vertical.
- Wardrobe: hats, glasses, neckwear, back (saddle, blanket, backpack, bow, garland, jumper, wings), tail wear and held items (on the second-last link so they clear the fluke). There is no foot wear: flippers have no paw slot.
- On the stage the tail sways sideways; the real print stays flat.
## How the fish prints (slot 178, `flexi-fish-v2.html`)

- One page, nine species (`KINDS` in `baby-fish.js`): clownfish, blue tang, betta, goldfish, angelfish, koi, manta ray, hammerhead and swordfish. A species is only numbers: a body profile `[t, height, half width]` along the body, the head ellipsoids and eye spot, the back fin (kind, range, height), the tail kind, the side fins, and the default pattern. The sliders and the Fins / Pattern selects override them, so any mix works. Species presets only set colours and the species; the sliders keep their values.
- Everything prints in one go, straight, belly on the bed: the head, then 4 to 9 body links joined by `hitch` ball joints (the snake's chain, with `slope: 0.2` and `ky: 0.06`, a new optional size read by `linkJoint`), the last link carrying the tail. The chain wiggles from side to side like a swimming fish.
- Every link is cut from one smooth body profile in distance along the chain (`L.top(s)`, `L.half(s)`), so the silhouette is continuous across the joints. The head is the species' ellipsoids joined to the first link's cross-section, so no step shows at the neck. Sockets need a half width of 4.8 mm and a height of 8.4 mm, so the profile is clamped to that wherever a socket sits (the manta's tail whip is the only part thinner, and it is the tip, which has no socket).
- Back fin: one slice per link (1.7 mm thick, 0.7 mm clear of the link ends), so the fin bends with the body. Side fins are two small leaves on link 0, tilted 45 degrees down and out so they print with no support. The tail is one plate on the last link: a fan opening at 45 degrees from a narrow root (`TAIL_SHAPES`), its lower half squashed to fit above the bed, so no edge overhangs more than 45 degrees.
- The manta is a wide flat body (half width up to 24 mm) with the head fused into it and a long whip tail; its wings do not flap on their own, the segments just bend. The hammerhead's head is one wide ellipsoid with the eyes on its tips; the swordfish's bill is a cone lying on the bed (its centre sinks as it narrows, so its underside never rises into an overhang).
- Wardrobe: hats, glasses, neckwear (on link 0), a body outfit (`SLIM_BACK`, links 1 to the one before the tail) and tail bows. Nothing is held (no hands).
- `p.__bend` (radians, not a slider) bends every body joint, and `p.__bend0` the head joint, for `tools/flexi/check-flexi.mjs --bend` and `--set __bend0=0.18`.
## How the bugs print (grasshopper 185, beetle 186, caterpillar 187, ant 188)

- Files `baby-grasshopper*.js`, `baby-beetle*.js`, `baby-caterpillar*.js`, `baby-ant*.js`; pages `programs/flexi-<name>.html` (no `baby-` prefix). The caterpillar is the snake's chain with fatter links, stubby feet and antennae (a spiral print); the other three are the scorpion's layout: a head, three thorax bands carrying six three-joint legs, and an abdomen chain that takes the place of the tail. The two antennae are small limbs on the head.
- Everything prints flat in one piece, nothing to assemble. Legs and antennae are `hitch` chains, so each leg and antenna bends at every joint, as do the body links.
- Grasshopper: the hind legs are a second, bigger chain (`L.hind`, bones `hind0`-`hind3`, named `legL3`/`legR3` on the page) at 116 degrees. Folded wing plates are a coloured layer on the links. Beetle: shield and two shell bands, optional rhino horn (leans 20 degrees from upright) and stag jaws (lie on the bed). Ant: a thin waist link, then a round abdomen.
- Held items sit on the front left leg's tip (the caterpillar holds with its tail like the snake).
- On screen the legs stand on tiptoe with raised antennae (`bow` in each page's `skeleton`). The poses are tuned by eye, not by physics.
## How the birds print

Crow & Raven (179), Seagull (180), Chicken (181), Falcon (182) and Pigeon (183) share `bird.js` + `bird-page.js`; a species file only sets proportions, colours and markings per style (`SPECIES.kinds`, 4 or 5 each, 22 in all). They use the chick's plan: an upright egg body in three pieces (chest, tummy, tail rump) joined by print-in-place hitches; the head clicks on by a split snap ball; each wing hangs by a loop on a 3.5 mm pin through a notch in the chest and swings out; the feet click into the chest. Tail feathers are thin vertical leaves fanned and leaning back, with tips kept above the bed. Everything prints standing in four groups (body with wings and tail, head, left foot, right foot). Slider limits protect the joints: Chubbiness 85-120 and Joint clearance 0.4-0.6 mm.

Birds, checked by calculation (not printed): every style, preset and slider extreme is watertight; gaps between print-in-place pieces are 0.30 mm or more at the 0.4 mm default over all 22 styles. The print check still marks small overhangs on the defaults (toe and wing-tip contact, leg socket mouths, tail tips, beak underside; roughly 45 to 95 mm²), recorded in `ci/printability-baseline.json`. `tools/flexi/check-joints.mjs` (copied from the whale branch with its `kit.js` fix) finds every joint moving (18 to 48 degrees, wings 30 to 40 degrees) and none coming apart on all 22 styles; it caught the tail joint's small 4.1 mm ball pulling out backwards, so the tail now uses the same 4.8 mm ball as the waist. Head and feet are click-in parts and read as touching by design. Still unproven until a real print: the 0.4 mm joints, the wing loops, thin tail leaves, claws and ear tufts, and the snap fits.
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
## How the dog prints

- Breeds are presets, not separate models: French bulldog, corgi, dachshund, husky, pug, dalmatian, candy pup and brown and white set muzzle length and width, ears (upright, bat, floppy, folded button, tipped), coat (face mask, husky face, corgi blaze, patches, spots), wrinkles, tail tip, waist rings (1 to 3) and colours. Every setting is also a slider or select.
- Two print pieces: the body (chest, 1-3 waist rings, rump, four legs, tail links; every joint in place) and the head, which clicks onto the neck post afterwards.
- The belly runs on a keel (a 9 mm radius rod down to the bed, extended under the tail socket) so the ring balls, which must sit near the bed, have plastic round them. Without the keel under the tail socket the tail ball pulled straight out.
- Ring joints are `hitch` balls of 4.6 mm radius (4.5 and up hold best; smaller ones can drop out). The seam faces are cones (`DISH`), so rings bend sideways, not just a hair. Rings need to be 12 mm long or more (Ring length slider starts at 96%), or the ball of one joint meets the next seam.
- Legs turn on `axle()` cones. The leg's sampling box must start at `x0 - 8`, not `x0 - 1`, or the locking cone is cut off and the leg slides out.
- Floppy ears hang about 8 degrees out from vertical; more than about 12 degrees reads as overhang.

## Checks (2026-12-24, Dog)

All 22 variants (defaults and every preset) are watertight. The print check is clean on the default and every breed; six wardrobe looks (Birthday, School run, Little wizard, Garden party, Black tie, Movie star) show small overhangs from hats, glasses and back items, in the baseline like the cat's. `check-flexi.mjs`: smallest rest gap 0.37 mm at 0.4 mm (0.21 mm at the 0.3 mm setting, so use 0.35 or more). `check-joints.mjs`: every joint moves and holds on the default and all eight breed presets plus two slider extremes (9 to 17 joints each). `check-motion.mjs`: legs swing about 50 degrees one way and 25 the other, ring joints bend 0.1 rad sideways and 0.12 up and down clear, and legs, ring joints and tail balls cannot be pulled apart or dropped out. All by calculation; nothing is printed. The head's snap neck and the 0.4 mm clearances need a test print.
## How the lion prints

- A lion cub lying down (sphinx pose), built on the cat's skeleton: chest, waist and rump join with `hitch` balls, the four legs turn on axles, the tail is a chain of links, and the head clicks onto the chest. The body prints in one go, belly on the bed, with every joint in place; the head prints on its own, standing on its neck plane.
- Legs: the front legs lie forward on the bed (shoulder disc, a slanting upper arm, a flat forearm and paw); the hind legs are a round haunch and a foot tucked forward. They turn at the shoulder and the hip only. The reference photo also has elbow and wrist hinges; those are not modelled, only grooves and the colour pins show where they would be.
- Mane (`Mane style`: Full, Wild, Cub fluff, Mohawk, None for a lioness): one shell on the head bone in its own colour, a ring of swept tufts round a window that leaves the face free. The tufts print propped from the neck plane at 0.55 reach (about 29 degrees from vertical) so they need no supports. The mane stays above the neck plane, so it never touches the chest. `Mane size` runs 80 to 130%.
- Beard (`Chest beard`: None, Short, Long): a 2.3 mm raised layer of zig-zag tufts on the front of the chest under the head, in the mane colour, kept clear of the legs and the head.
- Ears are round plates leaning out of the mane with a lining in the nose colour; `Tufted` adds a small tuft, `Pointy` is the cat's shape. The tail ends in a tuft (`Tail end`: Lion tuft, Big tuft, Rounded, Pointed, Heart).
- Styles are presets: Default lion cub, Maned king, Lioness, White lion, Spotted cub, Tiger-striped cub, Mohawk punk, Barbary lion, Shadow lion, plus the twelve dress-up looks shared with the cat.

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

Whale (2026-12-24): all 21 presets and about 50 slider, option and outfit extremes are watertight. Gaps between print-in-place parts are 0.36 mm or more at 0.4 mm (flipper to chest 0.52 mm). The print check is clean except held items on a few outfits (flower, star wand, ice cream), the same known overhang as the other flexis (in the baseline). Unprinted: the 0.4 mm joints, the flipper axles and the thin fluke tips are unproven; the 2.6 mm fluke and the tall orca fin may warp or snap in PLA.
Fish (slot 178): defaults, all 28 presets and the wardrobe on several species are watertight. Gaps between all links are 0.35 mm or more at 0.4 mm with every joint bent 10 degrees, on all nine species and on four of them at the chubbiest, 9-link, big-tail extreme (0.36 mm or more); the default clownfish straight is 0.37 mm or more. The head's joint was also checked bent 10 degrees both ways (`__bend0`, on top of the chain bent 10 degrees) on all nine species: 0.37 mm or more. The head holds by the same ball-and-narrower-mouth joint as the links. The default clownfish, blue tang, angelfish and manta ray print check clean (no supports needed); the others show warnings of 3 to 6 mm2 at the foot of the tail fan, the first layers of the fan's lower edge. The bend limit is about 11 degrees a joint (`slope: 0.2`).
## How the seahorse prints

- One flat piece, a chain like the snake's: head, then 38 links by default (24 to 52), printed as an open spiral. The first eight links are the torso (up to 22 mm wide and 18 mm tall, `slope` 0.12 so the plates stay close), the rest taper into a slim tail. Torso joints bend only 0.1 rad in the print, the tail 0.15; everything is free to move further (see Checks).
- The torso is stood up on screen by `lift` in `skeleton` in `baby-seahorse-page.js`: the lower links rise at 0.3 rad a joint, the neck bends forward at 0.18 rad a joint (the most a neck link can bend down, measured), and the head joint tips 0.8 rad. The tail is coiled flat on the floor.
- Styles: body (smooth, ringed, spiny, knobbly), back crest, dorsal fin (fan, frill, spiky; a thin plate carried on links 6 to 10, each link holds its own slice), crest (coronet, spines, fan, horns), cheek fins, snout length, mouth, eyes, patterns, tail tip. Eight presets mix them.
- The snout is a tube with its underside chamfered at 45 degrees (`snoutF`) so it prints without supports. Side dots (`gems`) are flatter on small tail links and the lower dot is left off links under 6 mm half width; round dots there made the print check flag overhangs.
- Dress Up uses the snake's wardrobe (hat, glasses, neckwear, body wear on the torso, tail wear, tail holds). The Dress Up cards show the printed layout, so `shot` in the page file is in that layout's own coordinates (the head sits at the origin).

Seahorse checks (2026-12-24, by calculation only): 93 variants (every preset, every wardrobe item, slider extremes) are watertight. Gaps between linked parts are 0.38 mm or more at the 0.4 mm default (0.28 mm at 0.3), checked on 6 mixed variants; the coils stay at least 1.5 mm apart. A swing test (turn each link about its ball by 0.1 rad steps and look for overlap) found every joint free: torso links 0.1 to 0.3 rad sideways beyond their printed bend and over 0.6 rad up, tail links 0.3 to 0.4 rad one way and 0.6 the other, neck links only 0.2 rad forward, and the head joint 1.0 rad forward but 0.1 back and 0.2 sideways. The print check marks about 6 mm2 of overhang on the default (spots near the head's rear corners and tail links, 2 to 3 mm up); other variants show up to 90 mm2 (a 0.6 mm gap setting). Unprinted: the 0.4 mm joints, the thin dorsal fin and the tail tip.
Monkey (2026-12-24): all 21 presets and about 100 single-setting variants (every hat, glasses, neckwear, back item, hand and foot wear, tail wear and held item, every option, slider extremes) are watertight with nothing floating. 12 of the 21 presets, including the default monkey, print with no supports in the check; the other 9 show 3 to 19 mm² of overhang: glasses frames (the Shades, up to 18 mm²), the star wand, the curl tuft and the bobble of the Santa hat, and a rim of the scarf or boots. Gaps: no two pieces that meet are closer than 0.32 mm at the default 0.4 mm clearance in any preset (the tail and waist joints measure 0.36 to 0.39 mm; the neck click-in is 0.10 mm by design). Range of motion on the default: hind legs turn 85 degrees both ways at the hip, arms 85 degrees forward and 25 back, head turns 60 degrees and nods or tilts 12 to 16, tail joints bend 35 degrees one way and 10 to 15 the other (the tail is pre-curled), and the waist only wiggles 4 to 8 degrees (the seams are nearly flat, as on the cat). The elbows and knees do not bend. Pull-out test (the moving side is slid away; a locked joint must touch within a few mm): all four limb pins, the head and every tail ball are locked, and `tools/flexi/check-joints.mjs` (26 pull directions) reports "all 14 joints move and hold" on the default and on all eight styles. It first flagged chest/waist, rump/tail and two tail links as loose. Fixes: the two body balls are 4.2 mm radius (were 3.8), the first tail ball is at least 4.5 mm radius (the rump socket held it by 0 mm at 3.3), the tail starts 1 mm further back, the rump has a low back bumper so the socket has plastic behind it, and the first tail socket is the open (slotted) kind. Limb sampling boxes start at `x0 - 8`. The tester was run per style, not on slider extremes (tail size, links count). Nothing is printed; the 0.4 mm clearances, the shoulder and hip pins, the neck click-in and the banana are unproven.
Lion (2026-12-24): all 112 variants (every preset and look, every option and slider extreme) are watertight. The default and 11 of 21 presets and looks read "no supports needed"; the rest show small overhangs (about 10 to 40 mm2), mostly the first layers under a tail joint, hats, bows and balloons, recorded in the baseline. `check-joints.mjs` says "all joints move and hold" for the default, every preset and look, and 16 extremes (gap 0.3, 4 or 9 links, tail thickness, paw size, chubbiness, head size, tail ends, mane, ears): gaps at the joints are 0.35 mm or more at the default 0.4 mm, the legs swing 15 to 40 degrees and cannot be pulled out sideways, and no ball slips out of its socket. It found and fixed: legs without their locking cone (grid box at `x0 - 8`), leg cones poking into the neck well on slim bodies (neck post moved forward, `HZ = 13`), a slim rump leaving too little wall round the tail socket (rear cap), and balls too small to hold (body 4.8 mm, tail 4.7 down to 4.1 mm). The Joint clearance slider stops at 0.4 mm and Tail curl at 25%, because wider gaps or a dead-straight tail let the last joints come apart. The hind legs lift only about 15 degrees (the belly is in the way).
