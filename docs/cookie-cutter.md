# Cookie Cutter Maker (slot 153)

`programs/cookie-cutter.html`. Any outline becomes a cookie cutter: a thin wall with a sloped cutting edge and a wide pressing flange, an optional handle bar or cross, and an optional matching press stamp. Prints with no supports.

## Shapes

Circle or oval, Rectangle, Polygon (3 to 10 sides), Star (4 to 12 points, point depth), Flower (4 to 12 petals, petal depth), Heart, Crescent moon (thickness), Teardrop, Christmas tree, Gingerbread person, Cloud, Butterfly, Fish, Bone, Leaf, and **Your picture (silhouette)**. Width and height stretch the shape; turn (steps of 15 degrees) and mirror position it. "Round the corners" (0 to 10 mm) closes concave notches and opens sharp points, so tiny details never become unprintable.

A picture is drawn to a 320 px canvas in the page and never leaves the browser. Dark part, Light part or "Anything not see-through" (for PNGs with a transparent background) decides which pixels are the cookie. Only the biggest connected piece is kept and its holes are filled, so the cutter is always one simple outline.

## How the cutter is built

1. The shape is rasterised on a grid (0.25 to about 0.6 mm per pixel, never more than about 520 pixels across) and cleaned (biggest piece, holes filled, rounded).
2. An exact signed distance field (Felzenszwalb distance transform, slightly blurred) gives the outline at any offset.
3. Marching squares traces the longest loop at four offsets outside the cookie: 0 (the cutter's inside face), the edge tip, the wall thickness, and wall + flange width. A crossing that lands exactly on a grid point is found twice, so repeats are dropped.
4. The loops are joined into strips along one cross-section: flange on the bed (bottom, side, top), wall up, outer face sloping in over the last 2 mm to a flat cutting edge, inner face straight up. Each strip joins two loops by always advancing along the shorter diagonal, so the cutter is one watertight shell. Print it as modelled, flange down; in use the flange is the top you press and the sloped edge cuts.
5. Handle bars are boxes across the centre, as long as the distance field says the flange reaches, 0.4 mm into the flange at each end.

## Press stamp (optional)

A flat plate inside the outline (the outline offset in by the gap, default 0.6 mm), triangulated by ear clipping, with 0 to 2 raised outline lines that follow the shape. Lines have a 0.4 mm chamfer and sit 0.3 mm into the plate. They print facing up, so the plate needs no supports; the stamp is placed beside the cutter. A line is skipped where a thin part of the shape ends before the line does (the loops would not match up).

## Print check

`check-generator.mjs cookie-cutter`: defaults and all 9 presets are watertight, no supports needed. A sweep of 328 variants (every shape with stamp, two lines and cross handle; unrounded; turned, mirrored and stretched; and every slider at min and max for the star, flower, gingerbread, butterfly, tree and moon) is watertight and clean.

## Untested

Nothing is printed. Unproven: whether a 0.8 mm flat edge cuts cleanly in your dough (it is sloped on the outside only), 3D-printed plastic is porous (use food-safe filament and hand-wash, or print single-use), and very thin parts of shapes (limbs under about 4 mm) get small stamp lines or none.
