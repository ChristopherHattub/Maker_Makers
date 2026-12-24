# Flexi v2: dress-up flexi animals

The second generation of flexi animals. Slots 166-173 are the **Chick**, **Octopus**, **Penguin**, **Dragon**, **Scorpion**, **Snake**, **Cat** and **Crocodile**; slots 174-188 are the **Dog**, **Lion**, **Monkey**, **Seahorse**, **Fish**, five birds, **Whale**, **Grasshopper**, **Beetle**, **Caterpillar** and **Ant**. The pages play like a dress-up game: a **Dress Up** tab right after Parametric, and the animal reacts to every edit. The first ten flexi creatures (slots 91-100) were removed on 2026-12-23. Pages 166-173, the dog, lion, monkey and seahorse are named `programs/flexi-baby-<name>.html`, the others `programs/flexi-<name>.html` (the fish is `flexi-fish-v2.html`); keep those names so nothing cached or linked breaks.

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
| `baby-fish.js`, `baby-fish-page.js` | The Flexi Fish (slot 178, `programs/flexi-fish-v2.html`): nine species in one page, see below. |
| `baby-seahorse.js`, `baby-seahorse-page.js` | The seahorse (slot 177): head with a snout, a ringed torso of eight plates and a tapering tail. |
| `bug.js`, `bug-page.js`, `bug-<name>*.js`, `baby-caterpillar*.js` | The shared body and page of the beetle, ant and grasshopper, their species files, and the caterpillar. |
| `bird.js`, `bird-page.js` | The shared bird body and page for slots 179-183 (see [How the birds print](#how-the-birds-print)). |
| `bird-crow*.js`, `bird-seagull*.js`, `bird-chicken*.js`, `bird-falcon*.js`, `bird-pigeon*.js` | Each bird's `SPECIES` (base proportions and its styles, called kinds) and page config (looks, presets, labels). |
| `baby-monkey*.js` | The same for the monkey. |
| `check-gaps.mjs` | Joint check: smallest gap between pieces that meet and how far each joint turns before it touches, see [Checking joints](#checking-joints). |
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

- One piece, flat on its belly, all joints in place. One smooth outline per species (`SPEC` in `baby-whale.js`: height and half width at six steps, the mouth line, the flipper outline, half a fluke) is sliced into links behind a big head, so the silhouette runs on across the gaps.
- Three species: **humpback** (long flippers, small fin, head bumps, throat grooves), **orca** (tall fin, broad paddles, eye and saddle patches), **beluga** (round forehead, no fin). Fin, markings, mouth and fluke can override the species.
- Links join by `hitch` balls of 4.4 mm. The flippers turn on the 45 degree double-cone `axle`; the fluke is a flat plate on the last link.
- No foot wear. On the stage the tail sways sideways; the real print stays flat.


## How the fish prints (slot 178, `flexi-fish-v2.html`)

- One page, nine species (`KINDS` in `baby-fish.js`): clownfish, blue tang, betta, goldfish, angelfish, koi, manta ray, hammerhead and swordfish. A species is only numbers: a body profile `[t, height, half width]` along the body, the head ellipsoids and eye spot, the back fin (kind, range, height), the tail kind, the side fins, and the default pattern. The sliders and the Fins / Pattern selects override them, so any mix works. Species presets only set colours and the species; the sliders keep their values.
- Everything prints in one go, straight, belly on the bed: the head, then a few long body links (3 or 4 by species; the Links slider overrides it) joined by `hitch` ball joints of at least 3.3 mm (the snake's chain, with `slope: 0.2` and `ky: 0.06`, an optional size read by `linkJoint`), the last link carrying the tail. The chain wiggles from side to side like a swimming fish.
- Every link is cut from one smooth body profile in distance along the chain (`L.top(s)`, `L.half(s)`), so the silhouette is continuous across the joints. The head is the species' ellipsoids joined to the first link's cross-section, so no step shows at the neck. Sockets need a half width of 4.8 mm and a height of 8.4 mm, so the profile is clamped to that wherever a socket sits (the manta's tail whip is the only part thinner, and it is the tip, which has no socket).
- Back fin: one slice per link (1.7 mm thick, 0.7 mm clear of the link ends), so the fin bends with the body. Side fins are two small leaves on link 0, tilted 45 degrees down and out so they print with no support. The tail is one plate on the last link: a fan opening at 45 degrees from a narrow root (`TAIL_SHAPES`), its lower half squashed to fit above the bed, so no edge overhangs more than 45 degrees.
- The manta has its own layout: a disc head, two jointed wing links on each side and a jointed tail, so its wings do flap. The hammerhead's head is one wide ellipsoid with the eyes on its tips; the swordfish's bill is a cone lying on the bed.
- Wardrobe: hats, glasses, neckwear (on link 0), a body outfit (`SLIM_BACK`, links 1 to the one before the tail) and tail bows. Nothing is held (no hands).
- `p.__bend` (radians, not a slider) bends every body joint, and `p.__bend0` the head joint, for `tools/flexi/check-flexi.mjs --bend` and `--set __bend0=0.18`.

## How the bugs print (grasshopper 185, beetle 186, caterpillar 187, ant 188)

- The beetle, ant and grasshopper share `bug.js` (layout, shapes, joints) and `bug-page.js`; each species file `bug-<name>.js` holds a `BUG` object (body links, head, legs, antennae, markings) and `bug-<name>-page.js` its colours, styles and labels. The caterpillar has its own `baby-caterpillar*.js`.
- Everything prints flat in one piece. A head, three thorax links carrying six legs of four links each, and an abdomen chain. The leg balls are 3.05 mm or more in links 9.6 mm high; smaller ones slip out. The antennae stand on the head and are not jointed.
- Grasshopper: the hind legs are a second, longer chain. Beetle: rhino horn or stag jaws, which lie on the bed. Ant: a thin waist, then a round abdomen.
- Caterpillar: a round head, a chest link with two arms, then fat rings (8 to 20) with a pair of jointed legs on every ring. It prints on a wide arc instead of a tight spiral, which is what leaves room for all the legs.
- On screen the legs stand on tiptoe. That is a pose; the loose print may not hold it.

## How the birds print

Crow & Raven (179), Seagull (180), Chicken (181), Falcon (182) and Pigeon (183) share `bird.js` + `bird-page.js`; a species file only sets proportions, colours and markings per style (`SPECIES.kinds`, 4 or 5 each, 22 in all). They use the chick's plan: an upright egg body in three pieces (chest, tummy, tail rump) joined by print-in-place hitches; the head clicks on by a split snap ball; each wing hangs by a loop on a 3.5 mm pin through a notch in the chest and swings out; the feet click into the chest. Tail feathers are thin vertical leaves fanned and leaning back, with tips kept above the bed. Everything prints standing in four groups (body with wings and tail, head, left foot, right foot). Slider limits protect the joints: Chubbiness 85-120 and Joint clearance 0.4-0.6 mm.

The breast and the wings carry raised, scalloped rows of feathers (`bibs` and `layers` in `bird.js`). The wing feathers fan out from the shoulder with the lowest on the bed, the outer tail feathers come down to the bed, and toes, bills and heels are sunk a little into it, which is what keeps the overhangs down.

Birds, checked by calculation (not printed): every preset is watertight; the four print-in-place joints move and hold by 0.5 mm on the ten styles tested, with gaps of 0.35 mm or more. The print check still marks about 30 to 55 mm² of small overhangs on most styles (toes, bill, leg socket mouths, tail tips), up to about 95 mm² with glasses or hats, recorded in the baseline. The head and feet click in: the ball is 0.45 mm (neck) and 0.34 mm (feet) wider than the lip on each side and its slot closes far enough to let it through, bending the halves about 2%. Whether that snaps in well has to be tried.

## How the monkey prints

- Two pieces: the body (chest, waist, rump, four limbs and the tail, all joints in place) and the head, which clicks on afterwards. Built from the cat's joints, so the body is a cat-style layout with the monkey's shapes: upright torso, big round head and ears, yellow face patch and belly, curly tail.
- Chest, waist and rump are joined by two `hitch` joints (ball 3.8 mm, seams leaning back 0.2 and widening to the sides) and the head by the same `snap` as the cat. The seams are placed so the neck post (z 2.5) and the hip pins (z -22) each sit inside one piece: the torso is deep (about 45 mm front to back) because the tail socket, the second ball and the hip pins all need their own wall.
- Arms and legs turn on `axle` pins at the shoulder and hip. **Elbows, wrists, knees and ankles are ball joints that lie on the bed** (`foreLeg` in `kit.js`): the upper arm or thigh stands on the bed with a socket in its foot, and a forearm and hand (or a shin and foot) lie in front of it as a two-link chain. In the print the legs point outwards so they clear the arms; the page turns the knees and ankles forward.
- Hands lie flat; the feet stand up and show their soles.
- Ears are discs on the sides of the head with a yellow lining. The head is propped with `reach: 0.55` (steeper than the default 0.9), which keeps the lower rim of big ears from printing as an overhang.
- The tail is the cat's chain (4 to 10 links, curl slider). **Banana** is the monkey's own held item (index 7 of `hold`, drawn by `bananaHold` in `baby-monkey.js`, standing on the bed at the tail tip and leaning the way the tail points); the shared `carry()` draws the other six.
- Styles (presets): default orange, capuchin, spider monkey, snow monkey, golden tamarin, sock monkey, candy monkey, chunky baby, then 13 outfits. Each style is a set of colours plus coat, face patch, belly patch, ears, hair tuft, mouth and tail tip.

## Checking joints

`node tools/flexi-v2/check-gaps.mjs programs/flexi-baby-monkey.html [preset | --all] [--quiet]` builds the animal at 100% size with the page's own code and reports (1) the smallest distance between every two pieces that meet (point to triangle, so exact to the mesh) and flags any pair closer than 80% of the joint clearance, and (2) for each joint how many degrees the moving side turns before it touches the rest (`WHERE=1` prints the contact point). It works on the cat's layout (hitch waist, axle limbs, chain tail, snap neck) so it also runs on the cat. Section 3 is a pull-out test: each limb, the head and every tail ball are slid away and must stop within a few mm; "SLIDES OUT" means the joint is a loose peg (a gap measurement alone cannot see this). `check-mesh.mjs` has `--set=key=value,...` to build one setting at a time, which is how the wardrobe and sliders were swept.
## How the dog prints

Steward asked for one-piece dogs that match the five reference photos, with minimal supports (24 Dec 2026), so the dog is built differently from the other flexis: it stands on its own legs and prints like that.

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

- A lion cub lying down (sphinx pose), built on the cat's skeleton: chest, waist and rump join with `hitch` balls, the four legs turn on axles, the tail is a chain of links, and the head clicks onto the chest. The body prints in one go, belly on the bed, with every joint in place; the head prints on its own, standing on its neck plane.
- Legs: the front legs turn at the shoulder and have ball joints at the elbow and the wrist, the hind legs turn at the hip and have one at the ankle. They lie on the bed in front of the upper leg (`foreLeg` in `kit.js`, shared with the monkey).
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

**New animals after the rework (2026-12-24), all by calculation, nothing printed.** `check-joints.mjs` on the defaults, weakest hold and smallest gap in mm at the 0.4 mm clearance:

| Animal | Joints | Weakest hold | Smallest gap |
| --- | --- | --- | --- |
| Dog | 11 | 0.43 | 0.33 |
| Monkey | 22 | 0.54 | 0.35 |
| Seahorse | 30 | 0.39 | 0.36 |
| Fish (clownfish) | 3 | 0.48 | 0.36 |
| Crow | 4 | 0.51 | 0.38 |
| Seagull | 4 | 0.51 | 0.35 |
| Chicken | 4 | 0.51 | 0.38 |
| Falcon | 4 | 0.51 | 0.38 |
| Pigeon | 4 | 0.51 | 0.35 |
| Whale (humpback) | 8 | 0.57 | 0.38 |
| Grasshopper | 32 | 0.31 | 0.34 |
| Beetle | 29 | 0.31 | 0.32 |
| Caterpillar | 47 | 0.31 | 0.36 |
| Ant | 32 | 0.36 | 0.34 |

Every preset is watertight. The defaults print without supports in the check except the birds; dressed presets show small overhangs, mostly under glasses, listed in `ci/printability-baseline.json`. A wider clearance weakens the hold, so the slider stops at 0.5 mm on most of them: there the weakest joints are the leg tips of the bugs (about 0.2 mm).

## How the seahorse prints

- One flat piece, a chain like the snake's: a big head with a short flared snout, then 30 links by default (20 to 40), printed as an open spiral. The first links are the round torso, the rest taper into the tail (balls 3 mm or more, links 9.3 mm high or more). The dorsal fin sits on links 3 to 6, a slice on each; the cheek fins stand on the bed.
- On screen `skeleton` in `baby-seahorse-page.js` stands the torso up and coils the tail on the floor. That is a pose.
- Styles: body (smooth, ringed, spiny, knobbly), back crest, dorsal fin (fan, frill, spiky; a thin plate carried on links 6 to 10, each link holds its own slice), crest (coronet, spines, fan, horns), cheek fins, snout length, mouth, eyes, patterns, tail tip. Eight presets mix them.
- The snout is a tube with its underside chamfered at 45 degrees (`snoutF`) so it prints without supports. Side dots (`gems`) are flatter on small tail links and the lower dot is left off links under 6 mm half width; round dots there made the print check flag overhangs.
- Dress Up uses the snake's wardrobe (hat, glasses, neckwear, body wear on the torso, tail wear, tail holds). The Dress Up cards show the printed layout, so `shot` in the page file is in that layout's own coordinates (the head sits at the origin).

Lion (2026-12-24): all 112 variants (every preset and look, every option and slider extreme) are watertight. The default and 11 of 21 presets and looks read "no supports needed"; the rest show small overhangs (about 10 to 40 mm2), mostly the first layers under a tail joint, hats, bows and balloons, recorded in the baseline. `check-joints.mjs` says "all joints move and hold" for the default, every preset and look, and 16 extremes (gap 0.3, 4 or 9 links, tail thickness, paw size, chubbiness, head size, tail ends, mane, ears): gaps at the joints are 0.35 mm or more at the default 0.4 mm, the legs swing 15 to 40 degrees and cannot be pulled out sideways, and no ball slips out of its socket. It found and fixed: legs without their locking cone (grid box at `x0 - 8`), leg cones poking into the neck well on slim bodies (neck post moved forward, `HZ = 13`), a slim rump leaving too little wall round the tail socket (rear cap), and balls too small to hold (body 4.8 mm, tail 4.7 down to 4.1 mm). The Joint clearance slider stops at 0.4 mm and Tail curl at 25%, because wider gaps or a dead-straight tail let the last joints come apart. The hind legs lift only about 15 degrees (the belly is in the way).
