# Prop Maker (slot 203) and the Workshop's Items tab

One generator with 87 props: food, hats, adventure gear, nature, things for the home, gadgets, sports and vehicles. The Items tab of the Workshop is the same generator with one prop picked, so there is one set of models and one set of controls. Page: `programs/prop-maker.html`, built with `node tools/props/build.mjs` on the tabletop page kit ([tabletop-v2.md](tabletop-v2.md)). **Never edit the page, `js/workshop-props.js`, the prop models or the picture sheets by hand.**

| File | What it is |
| --- | --- |
| `tools/props/items-*.js` | One `item({...})` per prop: options (`pick`), sliders (`slide`), ready looks (`looks`) and `make(q, b)`, which picks parts and bends them |
| `tools/props/prop-kit.js` | The part list (`b.put`, `b.badge`, `b.solid`) and the bends (`size`, `zone`, `wall`, `move`, `turn` and so on) |
| `tools/props/props-tab.js`, `page.js`, `theme.css` | The Items tab, the page and its look |
| `tools/props/blender/*.py` | The Blender models. `python3 tools/props/blender/bake.py [names]` writes `programs/shared/props/<id>.json` |
| `tools/props/cards.mjs` | Draws the picture cards: `assets/prop-cards/items.webp` (all props, 8 across) and `<id>.webp` (the options of one prop) |
| `tools/props/check.mjs` | Checks props: closed surfaces, floating parts, overhangs. `-v`, `--mix N`, `--quick`, or `crown point=2` for one variant |
| `js/workshop-props.js` | Written by the build: id, name and kind of every prop, in the order of the sheet and of the `item` setting |

## How a prop is made

A Blender model has one fixed shape, so a prop is a set of parts that the page picks, stretches, bends, repeats and recolours. A blade gets longer without changing its tip, a ribbon follows the wall of a taller hat. Each prop's models are one JSON file (60 to 300 KB) that loads when the prop is picked, so 87 props do not slow the page down.

Tall, thin and flat-faced props (sword, key, guitar, headphones, TV, rocket and others, 44 in all, marked `lays: true`) stand up on screen and print lying down. The Workshop gets them lying down too (`cfg.embedPrint`).

## Add a prop

1. Model the parts in one of the `tools/props/blender/` files and bake them. The bake stops when a part is not closed.
2. Add an `item({...})` at the **end** of a file. New props must come last in the whole list: saved Workshop projects store a prop by its number.
3. `node tools/props/build.mjs`, then `node tools/props/cards.mjs <id> items`, then `node tools/props/check.mjs <id>`.

## In the Workshop

`js/workshop-shapes.js` makes the Items cards from `WS_PROPS`. A card opens `prop-maker.html?embed=workshop&item=<id>` hidden, takes its model, and "Change this shape" or a double-click shows that page with only this prop's options, sliders and colours. The seven simple items from before are still there, hidden, for older projects. `prop-maker.html?item=<id>` opens the full page with a prop.

## Printing

Nothing has been printed. Every default passes the print check without an error, and so do most looks. 22 of the 349 ready looks, all among the first 37 props, have small overhangs (4 to 80 mm², baseline), such as the stacked books and cookies, the cruller and the chest that peeks open; the chip on the page says so. Thin parts (guitar strings, glasses of the lantern, stems, feathers, watch hands, antennas) and hollow hats are unproven. The props are 30 to 110 mm tall at 100 %; Overall size goes up to 300 %.
