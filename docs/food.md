# Play food generators (slots 141-150)

Ten fully customisable food-item generators in the **Play Food** group (`bundle: 'food'`), category prefix `FOOD //`.
They are decor and toys, not kitchen tools: nothing here is meant to touch real food.

| Slot | Page | Source | What you make |
| --- | --- | --- | --- |
| 141 | `programs/berry-patch.html` | `tools/food/berry-patch.js` | Strawberry (lying or standing, seeds in dimples, calyx, bite), raspberry, blackberry, blueberry cluster, cherry pair |
| 142 | `programs/donut-shop.html` | `tools/food/donut-shop.js` | Ring, filled, French cruller or long john; glaze flavour, coverage, drips, sprinkles, drizzle, bite |
| 143 | `programs/pizza-party.html` | `tools/food/pizza-party.js` | Whole pizza, slices that fit together, or one slice; crust, sauce, cheese and six toppings |
| 144 | `programs/sushi-bar.html` | `tools/food/sushi-bar.js` | Maki, inside-out roll, nigiri, onigiri, or a platter on a board |
| 145 | `programs/burger-stacker.html` | `tools/food/burger-stacker.js` | Sesame bun, 1-3 patties, melted cheese, tomato, lettuce, onion, pickles |
| 146 | `programs/ice-cream-parlor.html` | `tools/food/ice-cream-parlor.js` | Waffle, sugar or cake cone, or a cup, 1-4 scoops, sauce, sprinkles, cherry, wafer |
| 147 | `programs/taco-builder.html` | `tools/food/taco-builder.js` | 1-3 crunchy or soft tacos with fillings |
| 148 | `programs/cookie-jar.html` | `tools/food/cookie-jar.js` | Macaron, chocolate chip, cream sandwich, iced sugar cookie (round, heart, star, flower, gingerbread person) |
| 149 | `programs/fruit-slices.html` | `tools/food/fruit-slices.js` | Orange, lemon, lime, grapefruit, kiwi, watermelon and apple slices; whole, half, quarter or wedge; glass-rim slot |
| 150 | `programs/bakery-bread.html` | `tools/food/bakery-bread.js` | Croissant, soft pretzel, baguette, round loaf, cinnamon roll, pull-apart rolls; scores, flour, toppings |

## Build

The pages are generated. Edit the sources in `tools/food/`, then:

```
node tools/food/build.mjs              # all ten
node tools/food/build.mjs donut-shop   # one or more by name
```

`build.mjs` concatenates `tools/flexi/flexi-lib.js` + `tools/animals/animal-kit.js` + `tools/food/food-kit.js` + the
generator source into the page's config script, the same way `tools/animals/build.mjs` does. The slot, code and title
list is the `FOODS` table at the top of `build.mjs`.

## Two ways the models are made

- **Sculpted** (berries, donuts, sushi pieces other than maki, burger, ice cream, taco, macarons and drop cookies, bread):
  the animal kit's voxel `Sculpt` field. Forms blend, the support pass trims anything steeper than about 45 degrees,
  specks not joined to the bed are dropped, and the mesh is watertight by construction. Painted regions become separate
  colour entries. These pages get the Sculpt tab (`sculpt: sculptModule([...])`).
- **Flat layered shells** (pizza, maki rolls, iced sugar cookies, fruit slices): closed polar or extruded solids that
  each start a little higher than the layer under them (crust, sauce, cheese, toppings; peel, pith, pulp, seeds). They print
  with no supports and change colour cleanly by layer height on a single-extruder printer.

Small toppings (sprinkles, seeds, chips, salt) are separate shells sunk into the surface: `foodScatter` casts rays down onto
the finished field and `foodCapsule` / `foodDot` place a capsule or a 45 degree dome at each hit.

## food-kit.js helpers

| Helper | Use |
| --- | --- |
| `foodRng(seed)` | Seeded random for the Shuffle slider |
| `Sculpt.sdf / torus / puck / box / revolve / paintFn` | Extra Sculpt forms: any distance function, a ring, a rounded puck, a rounded box, a body of revolution along an axis, paint where a function is negative |
| `foodBite(S, c, dir, R, n, flesh)` | A row of round bites from an edge; paints the bitten surface; returns the cuts |
| `foodClearOfBite(cuts, p, m)` | Keeps toppings off a bitten edge |
| `foodScatter(S, opts)` | Points on the finished surface hit from above (or from `opts.from`), with gap, minimum upward normal and a keep filter. Rays start just over the field, so they always reach it |
| `foodCapsule`, `foodDot` | A sprinkle / seed lying on a hit, or a flat dome pressed into it |
| `polarSolid(cx, cz, Rfn, a0, a1, y0, top, rings, na)` | Closed polar heightfield: a disc or a sector with side walls (pizza, fruit, maki fillings) |
| `annulusSolid`, `flatShape`, `ovalPoly`, `foodRings` | Rings, extruded outlines, ovals, ring spacing packed toward the edge |
| `grainBump(x, y, z, size)` | 0..1 grain bumps (rice, crumb, cookie texture, flour spots) |

## Rules that kept them support-free

- A sculpted form must reach below `y = 0`. A form that only touches the bed at exactly `y = 0` is trimmed away entirely.
- Spheres and rounded bodies sit with their centre at about 0.6-0.7 of their height radius, so the bed cut is near the
  equator; higher and the support pass leaves a cone under them.
- The support pass allows about 28 degrees from vertical per layer at the cell size, so thin slanted parts (cherry stems)
  must stay within about 22 degrees of upright or they get cut apart.
- Cell size grows with the model size (`new Sculpt(clamp(size / k, min, max))`) to keep large models under about 150k triangles.
- Toppings use a minimum upward normal (0.55-0.65) and stay clear of bites and of the edge of the layer they sit on
  (pizza toppings follow the cheese's wavy edge; sugar-cookie piping and sprinkles stay inside a true inset of the icing).
- The iced sugar cookie insets outlines with a distance-based inset (`insetPoly` in `cookie-jar.js`), not a radial
  scale, so narrow parts like gingerbread arms keep an icing margin.

## Checking

```
node .claude/skills/makermakers-generator/check-mesh.mjs programs/<name>.html --all     # every preset
node tools/animals/pc.mjs programs/<name>.html --preset "<label>" --set key=value       # print check only
SPOTS=1 node tools/animals/pc.mjs ...                                                     # also print where the issues are
```

Every preset of all ten passes watertight and the print check with no supports (2026-11-19). Slider extremes were swept
per generator with no print-check errors left; a few yellow warnings (small overhang) remain at the very largest sizes, and with every slider at its maximum the tallest ice creams, tacos and loaves reach 200k-275k triangles.

## Status

None of the ten has been physically printed. The supports-free result comes from the print check only. Thin bits to
watch on a real print: sprinkles and seeds (about 0.8-1 mm), cherry stems, lettuce ruffles, the gingerbread icing on
narrow limbs and the drizzle lines.
