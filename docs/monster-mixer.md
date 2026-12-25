# Monster Mixer (slot 201)

`programs/monster-mixer.html`, bundle `games`. A catching game that ends in a print: body parts fall out of the pipes of a monster lab, the visitor slides a body under the ones they want, and the finished monster can be downloaded as a colored .OBJ. **Nothing here has been physically printed.**

The page is generated. Edit `tools/monster-mixer/` and run `node tools/monster-mixer/build.mjs`. It also takes in the shape kits `tools/flexi-v2/kit.js`, `tools/flexi-v2/mesher.js` and `tools/animals-v2/figure.js`, so rebuild it after a change there.

| File | What it holds |
| --- | --- |
| `parts.js` | The 106 parts as distance fields, in `SETS`: 14 bodies, 16 heads, 18 arms, 14 leg pairs, 12 tails, 12 backs, 20 tops. Plus 10 mouths, the eye styles and the body markings. |
| `monster.js` | The monster as plain data, what a catch does to it (`addPart`, `losePart`), where parts sit (`layout`), the printed model (`buildMonster`), names, weirdness, colour sets and the choice of the next thing to fall (`nextItem`). |
| `game.js` | The lab, input, score, cards, the background builders and the generator config. |
| `check.mjs` | Print check without a browser: `node tools/monster-mixer/check.mjs [first seed] [count]` for random monsters, `check.mjs <shard> <shards> parts` for every part once. |

## The game

- The cart follows the mouse, a finger dragged anywhere, or the arrow keys (A and D). S or **Spit out** takes back the last catch, three times a game.
- A part grows on the side it lands on: up to three heads (left, middle, right) and two arms a side. The first legs fill both sides, later ones replace one side, so odd pairs happen. A new part on a full spot replaces the old one. A pulsing ring and a line of text show where the lowest reachable part would go.
- Also falling: extra eyes, new mouths, paint (another order of the same five colours) and bombs, which knock off a random part.
- What is missing comes more often (`wants`), and the last few things do not repeat (`bag`).
- Relaxed lasts 60 seconds, Frantic 45 with faster parts and more bombs (`SPEEDS`). **Keep mixing** on the result card adds 20 seconds to the same monster.
- Weirdness (0 to 100 %) counts different parts, extra heads, arms and eyes, and odd pairs. The best one is kept in `localStorage` as `mm-monster-mixer-best`, mute as `mm-monster-mixer-mute`. Nothing is sent anywhere.
- The number of lanes (3 to 9) and the height of the pipes follow the shape of the screen.

Without colours, seeds and mouths there are about 2 x 10^18 combinations: 14 bodies, one to three heads with or without a top, up to four arms, legs, tail and back.

## How a monster is stored

`{ body: {k, s}, heads: [{at, k, s, top, eyes, mouth}], arms: {L, R}, legs: {L, R}, tail, back, top, pal, mix }`. `k` is the kind, `s` the seed that picks sizes, eyes and colours. `validMonster` checks one that comes back from the Workshop.

## Speed

A part is meshed one shell per frame while it waits in the pipe, and `layout.memo` hands the same mesh to the monster that catches it, so a catch costs almost nothing (under 1 ms a frame on average, about 60 ms at worst in a headless browser). Paint only changes material colours. The printed model is built in two background workers, a quick draft and the fine one; without workers the page builds it itself.

## The printed model

- `melt` joins all big shells into one figure with small fillets, props it from the bed up (`Grid.prop`), and shares the skin out again so that every part keeps its colour. A hidden `core` 0.3 mm under the skin closes the seams. Small details (eyes, teeth, spots) are meshed finer on their own (`stick`).
- Bodies on tall legs get a mound under the tummy. Bases: none, round, stone, gear. The plaque has a pixel font, up to 10 letters.
- Every part alone passes the print check except three with 2 to 10 mm² of overhang (butterfly wings, antlers, shark head).
- Of 100 random monsters, all were watertight with nothing floating. 41 showed a red chip for scattered small overhangs, 5 to 22 mm² in total, mostly under hands, chins and tail tips. A steeper prop (0.68) barely helped and thickened the parts.

## Adding a part

Add an entry to its set in `parts.js`: a name and a `make(r)` that returns shells `{ f, c, d }` (distance function, colour key, `d: 1` for a small detail). The first shell is the skin that carries markings. Run the build, then `check.mjs 0 1 parts`.

## Not tried yet

Printing one. The thin parts (antennae, wand, wing edges, claws), how well arms hold at the shoulder and whether the small overhangs need supports are unproven.
