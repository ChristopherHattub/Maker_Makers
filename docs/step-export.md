# STEP export (real CAD solids)

A small set of **functional, mechanical** generators can export **.STEP** next to .STL and .OBJ. It is a real CAD solid for Fusion 360, Onshape, FreeCAD or SolidWorks: flat faces stay flat, curves are true arcs and circles, holes are real cylinders, and the person can edit, add fillets, drill, or mate it into an assembly. It is not a mesh wrapped in STEP (that opens as thousands of triangles and cannot be edited). Organic generators (animals, bugs, flexi creatures, sculpts, lithophane, gauntlet, text outlines) stay STL / OBJ only, because there is nothing to edit.

Slots with STEP today: **117 Cable Organizer**, **62 Floating Shelf Bracket**, **64 Cable and Remote Caddy**, **65 Tray Maker**, **111 Battery Dispenser**, **106 Console Faceplate**. See [Which generators](#which-generators) for the plan.

## How it works

- Button **Export .STEP (CAD)** sits in the Print tab's export row. The engine adds it only when the generator config has `step`. It goes through the usual consent modal.
- `programs/shared/step-export.js` (`window.MM_STEP`) is **not** a page script tag. `generator-core.js` injects it on the first click (same pattern as `print-check.js`), so page weight is unchanged for everyone who never exports STEP.
- The CAD kernel is **replicad 1.2.1 on OpenCascade (WebAssembly)**, self-hosted in `vendor/replicad/` (no CDN, privacy rule intact; nothing leaves the browser). `replicad.bundle.js` is replicad bundled with esbuild (one file, 0.36 MB), `replicad_single.js` + `replicad_single.wasm` come from `replicad-opencascadejs` 1.2.1. The wasm is 22 MB on disk, about 7 MB over the wire (gzip), fetched once and cached by the browser. Licences are next to them (replicad MIT, OpenCascade LGPL 2.1 with exception). To refresh: `npm i replicad replicad-opencascadejs esbuild` in a scratch folder, `esbuild entry.js --bundle --format=esm --minify` for an entry of `export * from 'replicad'`, copy `replicad_single.js` and `.wasm`.
- The STEP is built from the **current slider values** in the model pose shown in the Parametric tab (not the Print-tab layout), in millimetres, **Z up, sitting on the bed**, the same frame as the STL. Colours are not mapped to the Color tab; the solid carries the generator's default colour and a part name.
- It does not work in the "Download standalone .html generator" copy (no `vendor/`); the button says so in a toast.

## Adding STEP to a generator

Reuse the geometry code instead of writing a second model. The generators already build from outlines (`extrude`, `extrudeXY`, `extrudeYZ`, `box`, `circlePts`, `rrectPts`, `roundPoly`). Make those helpers CAD-aware, and the style functions then produce solids or triangles from the same code:

1. Add `var CAD = null;` next to the helpers and an early `if (CAD) return CAD.prism('XZ' | 'XY' | 'YZ', outer, holes, a0, a1);` in `extrude` / `extrudeXY` / `extrudeYZ`, `if (CAD) return CAD.box(...)` in `box`, and `if (CAD) return CAD.round(pts, r);` at the top of `roundPoly` (see `programs/cable-organizer.html`, `programs/shelf-bracket.html`).
2. Write `function buildCad(p, cad) { CAD = cad; try { ...call the same style functions...; return [{ name, shape: cad.fuse(list), color }]; } finally { CAD = null; } }` and set `step: buildCad` in the config. Pass `null` where the style functions take `THREE`.
3. Solids that touch must **overlap** a little so the union is one body (the mesh code already overlaps parts by 0.3 to 1 mm, which is why it works).
4. Run `node scripts/check-step.mjs programs/<name>.html` (all presets, or one by label). It builds the solids in Node, writes the STEP, reads it back and compares volume (within 10 percent: curves are triangles in the mesh, and overlapping mesh shells count twice), bounding box, centre of mass (catches a mirrored or turned model) and "sits on the bed". `--write dir` keeps the .step files. It needs `npm install --no-save three@0.128.0` only for generators that call `api.THREE`.
5. Open the page, Print tab, click Export .STEP, and open the file in a CAD viewer if you can.

What the kit (`cad` in `step-export.js`) does with an outline: a closed circle becomes a real circle; a run of 4 or more points on one circle (turns of 26 degrees or less) becomes a real arc, so rounded rectangles, keyhole notches and C-clips come out as arcs; `cad.round(pts, r)` rounds straight corners with tangent arcs (the mesh `roundPoly` approximates the same fillet); near-duplicate points under 0.02 mm (the mesh code's anti-voxel nudges) are merged. Free-form curves (a `pow()` swoosh) stay straight segments. `cad.revolveY`, `cad.cylY`, `cad.cut`, `cad.fuse` and the raw `cad.R` (replicad) cover lathe shapes and anything else.

## Which generators

Rule: add STEP where the model is a **fitting part for the real world** (it screws on, clips on, or holds a thing of a known size) and its geometry is plates, walls, holes, cylinders and arcs, so a CAD user will want to edit it. Skip anything sculpted, lofted, noisy or text-shaped.

| Wave | Slots | Why |
| --- | --- | --- |
| Done | 117 Cable Organizer, 62 Floating Shelf Bracket, 64 Cable and Remote Caddy, 65 Tray Maker, 111 Battery Dispenser, 106 Console Faceplate | Extruded outlines with holes and arcs; checked on every preset with `check-step.mjs`. The Faceplate STEP has two parts: the plate with its rim, and the raised relief tiles as a loose compound (fusing hundreds of tiles is very slow, and nobody edits them). The Battery Dispenser leaves out its decorative tapered wraps (`stepOmits` in the config, which the check also leaves out of the mesh comparison). |
| Next, need more than extrusions | 71 Card Deck Box (its own `K` kit with offset print layout), 119 Headphone & Controller Stand (decorative tapered tiles), 104 Paper Towel Holder (lofted bases, lathe rods, stamps), 112 Pet Bowl Housing (lofted housings, name glyphs), 118 Self-Watering Planter, 61 Wall Hook Rack (swept, bent pegs) | Real fitting parts, but each needs a loft, sweep or lathe in the CAD kit (`cad.revolveY` exists, loft and sweep do not yet). Port them one at a time. |
| Dropped | 60 Photo Frame Maker | A profiled moulding lofted round a rounded rectangle: decorative, needs a loft, little to dimension. |
| Later | 44 Gear Train Spinner (involute teeth), 151 Cryptex and 154 Sunglasses (after PR 46 merges; print-in-place clearances are the point of editing them) | Real value in CAD, but needs profile work. |
| Stay STL / OBJ only | Animals (76-90, 124, 129, 132), Flexi creatures (91-100), Sculpt, Lithophane, gauntlet, Text, Pin Maker, Stamp Maker, snowmen, holiday figures, Kalimba, Zoetrope, **63 Bookend Builder** (random / sine-wave silhouettes, nothing a CAD user would dimension) | Organic, lofted, free-form or text-driven: a STEP of them would be a triangle soup. |

## Premium later

STEP is meant to become a premium feature. Nothing is gated or paid today and no payment code exists; when it is, gate the button in `generator-core.js` (the `cfg.step` block next to `exportStep`) and leave the kit alone.

## Known limits

- Unverified in a real CAD program so far: the files re-import cleanly into OpenCascade (valid solid, same volume, bounding box and centre as the mesh), but nobody has opened them in Fusion or Onshape yet.
- Tip rounding on the Cable Organizer's C-clips (0.4 mm) is skipped in the STEP; the mesh has it.
- Large layouts take a second or two to build; the page is idle while it does.
