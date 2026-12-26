# Monster Mixer (slot 201)

`programs/monster-mixer.html`, bundle `games`. A catching game that ends in a print: body parts fall out of the pipes of a monster lab, the visitor slides a body under the ones they want, and the finished monster can be downloaded as a colored .OBJ. **Nothing here has been physically printed.**

The page is generated. Edit `tools/monster-mixer/` and run `node tools/monster-mixer/build.mjs`. It also takes in the shape kits `tools/flexi-v2/kit.js`, `tools/flexi-v2/mesher.js` and `tools/animals-v2/figure.js`, so rebuild it after a change there.

| File | What it holds |
| --- | --- |
| `blender/` | The sculpts, as Python for Blender: `m_bodies.py`, `m_heads.py`, `m_faces.py` (10 eye styles, 10 mouths), `m_limbs.py`, `m_extras.py` (backs and tops), `m_lab.py` (the stage and the bomb, paint, eye and mouth that fall). `mkit.py` is the kit, `bake.py` writes `programs/shared/models-monster.js`. |
| `models.js` | Reads the baked meshes, moves, mirrors and bends them, and turns them into distances for the print (`meshField`). |
| `parts.js` | The 106 parts, in `SETS`: 14 bodies, 16 heads, 18 arms, 14 leg pairs, 12 tails, 12 backs, 20 tops. Which model each one uses, how the seed varies it, and where eyes, mouths, hats and wings go. |
| `monster.js` | The monster as plain data, what a catch does to it (`addPart`, `losePart`), where parts sit (`layout`), the printed model (`buildMonster`), names, weirdness, colours and the choice of the next thing to fall (`nextItem`). |
| `light.js`, `lab.js` | Glossy vinyl materials with a small mirror image of a room, the glass, and the lab put together from the `set.*` models. |
| `game.js` | Input, score, cards, the background builders and the generator config. |
| `check.mjs` | Print check without a browser: `node tools/monster-mixer/check.mjs [first seed] [count]` for random monsters, `check.mjs <shard> <shards> parts` for every part once. |

## The models

All 170 models are sculpted in Blender: `python3 tools/monster-mixer/blender/bake.py [name or start* ...]` (needs `pip install bpy numpy`; all of them take about half a minute on four cores), then `build.mjs`. **Never edit `programs/shared/models-monster.js` by hand.** Without names the script bakes everything; with names it reuses the rest from `/tmp/monster-bake`, so bake everything once first.

- A model is a list of pieces, `P(colour key, objects, v=voxel size, s=smoothing, t=triangles, d=1 for a small detail)`. The pieces are fused, sculpted (grooves, fur, decals) and thinned. The stored normals come from the full-size sculpt, and every point carries how much light reaches it, so a few thousand triangles still look smooth.
- The file is 6.5 MB (about 4 MB compressed on the way). Points are 1/25 mm steps. No two points of a mesh share a place, or the print check would see torn edges; `bake.py` prints a line with `!!` when a part's mesh is not closed.
- The game draws these meshes as they are. The page switches the renderer to sRGB while the game is on and back for the Edit tab.
- The game is drawn with at most 1.5 dots per pixel. A slow device (under about 48 frames a second) gets 1.2, then 1, then no shadows (`spare`).

## The game

- The cart follows the mouse or a finger dragged anywhere, or is pushed with the arrow keys (A and D). It slides (`slide`): it is pulled towards the pointer like a spring with little friction, so it overshoots, coasts after a key is let go, throws dust when it turns back and bounces off the ends. The monster leans against the push, hops and squashes.
- Fast lasts 60 seconds, Frantic 50 (`SPEEDS`: fall speed, seconds between parts, share of bombs). Nobody can catch everything, on purpose. Parts speed up by 30 % towards the end (`pace`) and fall faster on narrow screens, where the way is shorter (`reach`).
- 4 to 7 pipes are spread over the width of the screen. A pipe rattles for 0.3 seconds before it drops something, and a spot on the floor shows where it will land. Three in ten swing from side to side. A missed part bounces off the floor.
- A part grows on the side it lands on: up to three heads (left, middle, right) and two arms a side. The first legs fill both sides, later ones replace one side. A new part on a full spot replaces the old one. A ring and a line of text show where the lowest reachable part would go.
- Also falling: extra eyes, new mouths, paint (five other colours) and bombs, which knock off a random part and push the cart.
- Score: 10 a catch, 50 in a golden bubble, 20 for a bomb that just misses. Catches less than 2.6 seconds apart make a combo, which multiplies by up to 5; every eighth one turns on a magnet for 3 seconds. A golden bubble also adds 3 seconds, five times a game at most.
- `plan` sets the events: a part shower (no bombs), a bomb alert and the final rush over the last 10 seconds. The wall changes colour with them.
- Every new part shows itself off for 1.25 seconds (`flaunt`): arms wave, legs kick, heads look around, hats are tossed up, tails wag, wings flap. For a tail or a back part the monster turns its back to the player (`spin`). It also faces the way it rolls and makes a full turn every 5 to 8 seconds while it moves.
- **Spit out** (S) takes back the last catch, three times a game. **Keep mixing** on the result card adds 20 seconds to the same monster.
- The start screen shows the base monster of the next game on the cart (`G.base`), and **Reroll** picks another body and other colours, never the same kind twice in a row. The game starts with exactly that one.
- There is one set of 20 colours (`COLORS`). A monster wears five of them, chosen by `mix` and never two that look alike (`unlike`), so that it prints with few filaments. Paint and **Shuffle colors** on the Edit tab choose again. Monsters saved while there were four sets still carry `pal` and keep their colours.
- What is missing comes more often (`wants`), and the last few things do not repeat (`bag`).
- The final score adds five points for every percent of weirdness (different parts, extra heads, arms and eyes, odd pairs). The best score is kept in `localStorage` as `mm-monster-mixer-score`, mute as `mm-monster-mixer-mute`. Nothing is sent anywhere.
- The big words and the ones over a catch are `.mm-game-shout` and `.mm-game-pop` in `programs/shared/generator.css`. With reduced motion set they only fade, and the camera does not shake.

Without colours, seeds and mouths there are about 2 x 10^18 combinations: 14 bodies, one to three heads with or without a top, up to four arms, legs, tail and back.

## How a monster is stored

`{ body: {k, s}, heads: [{at, k, s, top, eyes, mouth}], arms: {L, R}, legs: {L, R}, tail, back, top, mix }`. `k` is the kind, `s` the seed that picks sizes, eyes and colours. `validMonster` checks one that comes back from the Workshop.

## Speed

What keeps the game free of hitches:

- **Nothing that is drawn with a material of its own is thrown away during a game.** three.js deletes a shader with its last material, so the first version compiled one again at almost every catch and dust cloud (23 times in 25 seconds). Now sparks are one instanced mesh, halos and landing spots come from pools (`pools`), and the first frames draw one of everything (`warmUp`). A game compiles no shader at all.
- Meshes are sent to the graphics card one or two at a time by drawing them too small to see (`load`), not all in the frame in which a part drops.
- A part is made ready one shell per frame while it waits in the pipe, and `layout.memo` hands the same mesh to the monster that catches it. Meshes that only the catch calls for (a neck, a hat for another head) are made over the next frames, and then the part pops up (`showMonster` with `after`, `makeReady`).
- The start screen decodes the models and measures their skins in the background (`chores`).
- The size of the view is read only when it changes, and words are written only when they differ (`setText`). Faces and other small shells throw no shadow.

In a headless browser half of all frames took under 0.1 ms of script, 99 in 100 under 2 ms and the worst of 40 seconds 11 ms. A finished monster has 70,000 triangles on average, the whole scene 180,000 on a phone and up to 420,000 on a wide screen, in 110 to 260 draw calls. Not measured on a real phone. Paint only changes material colours. The printed model is built in two background workers, a quick draft and the fine one; without workers the page builds it itself.

## The printed model

- `melt` joins all big shells into one figure with small fillets, props it from the bed up (`Grid.prop`), and shares the skin out again so that every part keeps its colour. A hidden `core` 0.2 mm under the skin closes the seams. Small details (eyes, teeth, spots) keep their exact Blender mesh (`stick`); the figure fills them from inside and grows a prop under them, but never over a face.
- Bodies on tall legs get a mound under the tummy. Bases: none, round, stone, gear. The plaque has a pixel font, up to 10 letters.
- Of 42 random monsters (seeds 101-114, 201-214, 301-314), all were watertight with nothing floating. 26 showed a red chip for scattered small overhangs, mostly 8 to 28 mm² in total and 45 at worst, under hands, chins, feather tips and wing edges. A few thin tips can still read as floating (2 of about 150 seeds, 3 to 4 mm²). The simpler shapes of the first version had 41 of 100, 5 to 22 mm².
- The default model is seed 25, which passes the CI check.

## Adding a part

Sculpt it in the right `blender/m_*.py` with `@model('arm.name')`, bake it, and add an entry to its set in `parts.js`. The first piece is the skin that carries markings. Arms, legs and tails start at the joint and only rise, or they hang in the air. The build stops when two files declare the same name, because they share one scope. Run it, then `check.mjs 0 1 parts`.

## Not tried yet

Printing one. The thin parts (antennae, wand, wing edges, claws), how well arms hold at the shoulder and whether the small overhangs need supports are unproven.
