# Additional Materials and Assembly

Generators that need something that is not printed (a magnet, an LED, screws, soil), or that go together from several pieces, show a folded section **Additional Materials and Assembly** on the Print tab: what you need, safety notes and numbered step cards. A tap on a card plays that step in the 3D view; the bar at the bottom of the view goes to the next step or closes it.

| File | What it holds |
| --- | --- |
| `programs/shared/assembly-steps.js` | The content: one function per page, for every generator, also the generated ones |
| `programs/shared/assembly.js` | The section, the cards, the caption bar, the animation and the props |
| `programs/shared/generator-core.js` | Loads both when the Print tab first opens, and hides the model while a step plays |
| `programs/shared/generator.css` | `.mm-asm*` styles, for the dark and the soft (`mm-soft`) pages |

Nothing goes into the generator pages, so pages built from `tools/` need no rebuild. Moving copies exist only while a step plays; exports never contain them.

## Adding steps for a page

`MM_ASSEMBLY_STEPS['page-name'] = function (p, h) { return { need, warn, split, steps }; }`. The key is the page's file name without `.html` (or `cfg.assembly`). `p` is the current parameters. Return `null` when these settings need no assembly, and the section disappears. It runs again after every rebuild; `null` entries in the lists are dropped.

- `need`: things to have ready, with sizes from `p`. `warn`: general safety notes; reuse the texts in `SAFE`. A `warn` on a step is for the danger of that step alone.
- `split: { meshName: axis }` shows one mesh as two loose parts, `name.0` and `name.1`, cut through its middle.

| Step field | Meaning |
| --- | --- |
| `title`, `text`, `warn` | The words on the card |
| `put` | Printed parts that arrive in this step: `{ m, from, spin, delay, rot, order, at, keep, again }`, one, a list, or a function of `h`. `m` is a mesh name, a RegExp or `function (name, entry)`. Parts are hidden in the steps before. They start in their print-plate pose when the page has `printMeshes` (`keep` stops that). `rot` + `at` (center) set the final pose on pages whose `build()` is the plate layout. `again: n` brings back a part that is on stage up to step `n` (counted from 0) |
| `props` | Things that are not printed: `{ kind, at, from, dir, rot, travel, spin, delay, how, brief, color, ... }`. `dir` is where the foot or tip points. `how` is `in`, `grow` or `draw` |
| `out` | Parts that leave (snap-off pieces): `{ m, to, spin, vanish }` |
| `rock` | Parts wiggled loose: `{ m, about, axis, deg }` |
| `turn`, `lift` | Turn the whole model, in degrees (`[180, 0, 0]` upside down, `[90, 0, 0]` stands a flat model up), and raise it |
| `view`, `wide` | Camera side, and no zoom to small parts |
| `only`, `brief` | Hide the model; drop this step's props in later steps |

Prop kinds are in `PROPS` in `assembly.js`: magnet, coin, ball, box, can, cone, screw, battery, led, taper, switch, bearing, ring, pin, die, cloth, photo, cards, sweets, plant, bowl, headphones, controller, slab (wall, desk or shoe), glue, cord, band, track.

The helper `h` reads places from the model, so that steps follow the sliders: `box(sel)`, `each(sel)`, `has(sel)`, `openings(from, sel, through)` (finds holes and pockets seen from `under`, `top`, `front` or `back`, biggest first), `height(sel, x, z, r)`, `spot(name)` (print-plate places in the finished model), `pieces()` (pages that tag meshes with `piece`), `above(y)`. Prefer these to fixed numbers.

## Rules

- Say what can hurt: magnets, button batteries, glue, heat, blades, cords near children, drilling, loads on a wall. Lights are always battery or low power LED, never a flame, an incandescent bulb or a high output LED bulb.
- A size in the text comes from `p` or from the model.
- The steps describe untested prints. Correct them after a real print.

## Checking

`MM_STAGE.assembly` on a generator page has `play(k)`, `stop()`, `guide()` and `still(seconds)`, which freezes the running step for a screenshot and returns its length. Look at every step once in the middle and once at the end, with the options that change it. All steps were looked at this way on 2026-12-26; none has been followed with a real print.
