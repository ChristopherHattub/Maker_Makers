# Generator Styling and Conventions

Every generator on the site uses the same layout, the same controls and the same export buttons. A generator does not write any of that. It supplies its parameters, presets, a color palette and a `build()` function that returns triangles. The shared engine does the rest.

This page covers the file layout, the generator contract, the Color tool, exports, and the visual rules. For how the slots are registered on the grid, see [generator-registry.md](generator-registry.md).

## Files

| File | Role |
| --- | --- |
| `programs/shared/generator.css` | Layout and styling for every generator. Uses the same colors and fonts as the site. |
| `programs/shared/generator-core.js` | The engine: page shell, 3D viewport, Parametric and Color tabs, picking, parts, exports. |
| `programs/shared/export-utils.js` | Pure helpers split out of the engine: `escapeXml`, `utf8`, `saveBlob`, `makeZip` (global `MMExport`). Loaded before the engine. |
| `programs/shared/sculpt.js` | The Sculpt tab (pieces, brushes, undo, part-edit mini window; global `MMSculpt`). The engine calls `MMSculpt.create(ctx)` with a context object (config, scene objects as getters, a few callbacks, documented at the top of the file). Loaded after `mesh-utils.js`, before the engine; a page without it has no Sculpt tab. |
| `programs/shared/mesh-utils.js` | Pure mesh helpers: `faceNormalAt`, `weldIds`, `weldCount` (global `MMMesh`). Loaded before the engine. |
| `programs/shared/print-check.js` | The printability check behind the live chip (floating parts, overhangs, thin walls). Also used by `check-mesh.mjs`. |
| `programs/<name>.html` | One generator. It holds `window.MM_GENERATOR` (the config) and loads the two shared files. |

A generator page looks like this:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>MM-002 My Generator // Maker Makers</title>
  <link rel="stylesheet" href="shared/generator.css">
  <script src="../vendor/three/three.min.js"></script>
  <script src="../vendor/three/OrbitControls.js"></script>
</head>
<body class="mm-gen">
  <script>
    window.MM_GENERATOR = { /* config, see below */ };
  </script>
  <script src="shared/export-utils.js"></script>
  <script src="shared/mesh-utils.js"></script>
  <script src="shared/sculpt.js"></script>
  <script src="shared/generator-core.js"></script>
</body>
</html>
```

Rules for these lines:

- The `<body>` must have `class="mm-gen"`. The engine builds everything inside it.
- The stylesheet link must be exactly `<link rel="stylesheet" href="shared/generator.css">`.
- The four engine script tags (`export-utils.js`, `mesh-utils.js`, `sculpt.js`, `generator-core.js`) must be exactly as in the template, in that order, directly after the config script: the checkers match them. The Sculpt tab lives in `sculpt.js` and reaches the engine only through its context object.
- The config script comes **before** the engine script.
- Use three.js r128 with OrbitControls (the versions the site already uses). Do not add other libraries.

Keep those exact tags; the generator pages and tools rely on them.

## The config (`window.MM_GENERATOR`)

| Field | Required | Meaning |
| --- | --- | --- |
| `code` | yes | Id shown in the header, for example `MM-001`. |
| `category` | yes | Short label after the id, for example `SPOOKY // FIGURES`. |
| `title` | yes | Name shown big in the header. |
| `fileName` | yes | Default export file name, without extension. Spaces and symbols are removed. |
| `printerLink` | no | Target of "Find local printer for this STL". Defaults to `../index.html#map-screen`. |
| `defaultColor` | no | Paint color used for parts with no paint. Defaults to the first palette entry. |
| `palette` | yes | `[{ name, color }]`. Shown as swatches in the Color tool. Eight entries lay out as two rows. |
| `partNames` | no | Maps a mesh name to a label, for example `{ body: 'Ghost body', detail: 'Stamp' }`. |
| `printMeshes(params, api, built)` | no | Returns the meshes that are really printed, when they differ from the display pose (see [Display pose and print plate](#display-pose-and-print-plate)). |
| `printReady()` | no | Returns false while the generator is still making the mesh that is really printed (for example a fine mesh made in a background worker). The live print check waits and retries every 300 ms instead of calling `printMeshes` early. |
| `coloredTabs` | no | Array of generator tab ids that show the part colors (mesh `color` fields and Color-tab paint) instead of the neutral Parametric grey. Holiday Tree's Decorate tab uses it. |
| `modelTabLabel`, `modelTitle`, `modelLockedHint` | no | Other names for the Parametric tab and its heading, and the tooltip while `api.lockModel(true)` disables the tab. Food Tower. |
| `hideColorTab` | no | Leaves out the Color tab. |
| `flatView` | no | `true` for flat things (pins, plates): the first view and the Front button look down on the face. |
| `printButton` | no | `true` replaces the Print tab with a green PRINT button at the bottom right of the 3D view (also `api.print()`). Its popup is the consent modal with a file name field and Export .OBJ. |
| `hideModelTab` | no | Hides the Parametric tab. Move its controls into a generator tab with `api.takeParams()` (Holiday Tree does). |
| `showcase` | no | Jewellery render for one tab (see [Showcase render](#showcase-render)). |
| `minFrame` | no | Smallest model size in mm the camera frames (default 120). Set it for small models. |
| `printSettings` | no | Only `material` is read (default `'PLA'`): the Print tab's starting material. |
| `parameters` | yes | The sliders. See below. A parameter may carry `showIf: function (params) { return ...; }`: the slider is hidden while it returns false, and an accordion group whose sliders are all hidden is hidden too (Spinner Ring: text sliders only for Text, pattern sliders only for Pattern). Hidden sliders keep their values. |
| `presets` | no | `[{ label, values }]`. Each preset sets some parameters. |
| `build(params, api)` | yes | Returns the mesh list. See [build()](#build-params-api). |
| `mount(container, api)` | no | Adds generator-only controls under the sliders (for example, a stamp picker). |
| `onStage(info)` / `onFrame()` | no | `onStage` gets `{ THREE, scene, camera, renderer, controls, container, modelGroup, ... }` once; `onFrame` runs every animation frame. The Spinner Ring uses them for its Print tab demo (it moves the meshes in `modelGroup`, never the exported geometry; the caption uses `.mm-anim-caption`). Reset anything you move when the tab is left. |
| `buildLater(params, api, done)` | no | For slow models built in a worker. Return false to have `build()` called at once, or true and later call `done(entries, finished)`, with a rough model first if you like. The old model stays up meanwhile, the print check waits, and exports and Send to Workshop call `build()` if the finished model is not there yet. An entry may carry `mesh` (`{ position, normal, index, lo, hi, mid }`, one paintable part) so the engine draws it as is, with `positions` as a getter; `entries.standing = true` skips the placing on the plate. See [flexi-v2.md](flexi-v2.md#speed). |
| `easyDraw` | no | `true` lowers the resolution in steps when frames are slow and skips drawing while nothing changes. `onFrame()` must then return `false` when nothing it animates is moving. |
| `onPaint(part, color)` | no | Called after a part is painted in the Color tab, so a generator can react (Articulated Chick does a happy wiggle). Return `true` if the generator stored the colour itself (Bird House does): the engine then drops its own paint and rebuilds. |
| `onClearPaint(api)` | no | Called when the visitor clears all paint. A generator that keeps the colours itself (`onPaint` returns `true`) drops them here (Racetrack Builder). |
| `onHover(hit, api)` | no | Called on pointer move with the hit under the cursor, or `null`. |
| `creaseShading` | no | Degrees. Shade a vertex only from faces within this angle of each other, so flat tops and straight walls keep crisp edges (Text Generator: 35). Default is fully smooth. |
| `paintWholeMesh(name)` / `onPickEmpty(api)` | no | `paintWholeMesh` returns true for meshes where one click on the Color tab paints every part of that mesh (adds "Paint everything this color" and "Back to the default colors"). `onPickEmpty` runs when a click hits nothing (not on the Color tab). Modular Wall Shelf. |
| `onPick(hit, api)` | no | Called on a click in the Parametric tab. The hit has the same shape as for `onHover`. |

### Less common fields

These are read by the engine but only a few generators use them. Reach for them only when a generator genuinely needs a custom stage or tab layout.

| Field | Meaning |
| --- | --- |
| `tabs`, `tabsFirst` | Extra editor tabs (see [Visual conventions](#visual-conventions)). `tabsFirst: true` puts them before Parametric and makes the first one the opening tab (Fancy Ring). |
| `hideModelTab` | Hides the Parametric tab entirely; the first entry of `tabs` opens first. The generator can pull the Parametric controls into its own tab with `api.takeParams()`. |
| `openGroups` | Accordion groups that start open (default: the first). |
| `extrasTitle` | Heading of the accordion section that holds the `mount()` extras (default "Stamps & tools"). |
| `optionButtons` | `true` renders every categorical parameter as a row of buttons instead of a dropdown ([Choice controls](#choice-controls-engine-owned)). For generators that are all choices and no sliders (Cosmic Gem Gauntlet 2.0). |
| `onTab(tab, api)` | Called after the visitor switches tab, with the tab id (`'model'`, `'color'`, `'print'`, `'sculpt'` or a custom id). |
| `embedState` | `{ get(), set(state) }` for state that lives outside `parameters`; sent to and restored from the Workshop ([Workshop embed](#workshop-embed)). |
| `sculpt` | `false` opts out of the Sculpt tab; an object customises its pieces ([Sculpt tab](#sculpt-tab-experimental-cfgsculpt)). Ignored when `printMeshes` is set or in the Workshop embed. |
| `printCheck`, `printCheckOptions` | `printCheck: false` hides the print-check chip; `printCheckOptions` is `{ minWall, cell, bridgeGap, bedGap }` (`bedGap` in mm: roofs this close to the bed count as bridges, for shallow pockets in the back of a flat plate; `bridgeGap` in mm: a solid that far straight below still counts as support, for deliberate print-in-place gaps; default 0). |
| `supportAdvice` | Text for the print check's list when a model is meant to print with supports: where they go and how to set them. Used by the Articulated Dog. |
| parameter `cards` | On a parameter: `cards: [{ value, label }]` shows picture cards instead of a slider, dropdown or toggle. `cardPic(node, card)` draws the picture (set a background image on the node), `fine: true` keeps the slider under the cards, `onCard(card)` takes over what a tap does. Used by Bird House. |
| `hidePresets` | Leaves out the Presets chips when the page shows its presets another way. `check-mesh.mjs --all` still checks them. |
| `customStage` | Makes the renderer transparent (no navy background, no plate or grid) so the generator draws its own backdrop with `onStage`. Used by Gift Box, Snowman Builder (`ornament-stacker.html`), Gingerbread House and Pottery Wheel. |
| `onStage(env)` | Called once after the scene exists. `env` has `THREE`, `scene`, `camera`, `renderer`, `controls`, `hemi`, `key`, `rim`, `plateMesh`, `grid`, `container` and `modelGroup`. |
| `onFrame()` | Called every animation frame before the render, for turntables and other live effects. |
| `targetHeight` | Camera framing height in mm for an empty model (default 40). |

### Parameters

Each entry in `parameters` makes one slider. Sliders are grouped by `group` in the order they first appear.

```js
{ group: 'Body', key: 'height', label: 'Height', unit: ' mm', min: 40, max: 120, step: 1, value: 85 }
```

- `key` is the property name in `params`.
- `unit` is appended to the value shown. Put the leading space in yourself, for example `' mm'`, or use `'°'` for an angle.
- `format(v)` (optional) replaces the value text entirely, for example `'Flat line'` at zero.
- Changes rebuild the model. The engine batches rebuilds into one per animation frame, so a generator does not need its own throttling.

Name the groups with plain words. The engine upper-cases them.

### build(params, api)

`build` returns an array of mesh entries. Each entry is:

```js
{
  name: 'body',                    // Used for part labels and for onPick/onHover hit.meshName
  positions: Float32Array,         // Triangles, non-indexed: 9 numbers per triangle, in mm
  shade: Float32Array,             // Optional. One value 0..1 per vertex (3 per triangle). 1 darkens the vertex (cavities).
  smoothGroup: 'ghost'             // Optional. Entries with the same value are lit as one surface (no seam between them).
}
```

Coordinates:

- Use **Y-up** in the model, the same as three.js. The engine turns it into Z-up for printing when you export. Do not rotate it yourself.
- Units are millimetres.
- Do not put the model on the bed yourself. The engine moves the lowest point to `z = 0` on export.
- Write triangles, not indexed geometry. Shared vertices are welded by the engine (to 0.001 mm) when it smooths normals and finds parts.

Split a surface into several entries when part of it should be painted on its own (the Ghost Builder puts the eyes and mouth in a `face` entry). Give the entries the same `smoothGroup` so the lighting has no seam where they meet. The part list shows each entry's parts separately.

Build from `params` only. Anything the model depends on should be a parameter or part of the config closure, so the same inputs always give the same mesh.

Use `api.THREE` for three.js helpers (geometry, matrices). A common pattern for placed features, such as stamps, is to build a `THREE.ExtrudeGeometry`, transform it with `applyMatrix4`, then copy `position.array` into the entry.

### The api object

| Member | Use |
| --- | --- |
| `api.THREE` | The three.js namespace. |
| `api.params` | Live parameter values. Read them, do not write them. Use `setParams` instead. |
| `api.setParams(values)` | Sets several parameters, updates the sliders and rebuilds. Used by presets. |
| `api.rebuild()` | Rebuilds the model on the next frame. Call it after your own state (for example, a list of stamps) changes. |
| `api.setPreview(entry or null)` | Shows a translucent preview mesh (`{ positions }`). Use it for hover previews. |
| `api.toast(message)` | Shows a short message above the viewport. |
| `api.centerCamera('front' or 'iso')` | Frames the model. |
| `api.setSpin(on)` | Starts or stops the slow turntable of the [showcase render](#showcase-render). |
| `api.takeParams()` | Returns a fragment holding the Parametric controls (presets, groups, View) so a generator tab can show them in its own menu. Used with `hideModelTab`. |
| `api.sculpt` | The Sculpt tab's state object (tool, selection, stored edits). Read-only for generators. |

## Parametric and Color tabs

### Choice controls (engine-owned)

Parameters are sliders only when they are real quantities. Categorical parameters are rendered by the engine as:

- **Two options**: two buttons side by side, both always visible, the selected one highlighted (`.mm-toggle`). This covers every on/off switch.
- **Three or more options**: a dropdown (`<select>`), or a wrapping row of buttons (`.mm-toggle--many`, two per row, three per row for three, six or more than four options) when the parameter sets `buttons: true` or the generator sets `cfg.optionButtons: true`. `buttons: false` on a parameter keeps its dropdown.
- **Picture pickers** (`choices: [{ label, svg }]`, see Key Clicker's body shape) stay as icon buttons, with any number of options. Add `dots: true` for square pictures with a circle under each that fills green when picked (Food Tower's plaque).
- **Picture tiles** (`choices` with `tiles: true`, see the Dice Tower): rounded square pictures with the name underneath and a green border on the selected one, `cols` per row (default 3; use 2 for a pair). A choice has a `label` and either `svg` (drawn in an 80 x 80 box) or `img` (an address, a data URI, or a function of the parameters that returns one). Optional: `value` (default: its position), for choices that stand for a size, and `note`, a small second line. Keep `min`, `max` and `step` on the parameter for the checks.

A slider can also have `icon: function (value) { return '<svg …>'; }`, a small drawing beside its title that follows the value, and `warn: function (value) { return 'text' or ''; }`, a message that shows under the slider for six seconds when it is moved to a value that needs one.

A generator does not build these. Declare a plain integer parameter (`step: 1`, 2 to 8 values) and either give it `options: ['Off', 'On']` (value = `min` + index), or give it a `format` that returns names with no digits (`['None', 'Ball', 'Sparkle'][v]`, `v >= 1 ? 'On' : 'Off'`), which the engine detects automatically. Set `slider: true` on the parameter to opt out. A format that contains digits (`v + ' mm'`) keeps the slider.

The panel has three tabs: Parametric, Color tool and Print. Only one is shown at a time.

**Parametric** ends with a **View** section holding a *Display* dropdown (engine-owned, every generator gets it): *Solid*, *Wireframe* (only the triangle edges the model is built from) and *Solid + edges* (shaded model with the edges on top). It is a display mode only; exports are unchanged, and the Color tab always shows the solid so painting stays readable. Below it are presets, the sliders, and anything from `mount`. The model shows its part colors and any Color-tab paint, so edits made in the Color tab are still visible when switching back. A **Colors** button next to Front / Iso (bottom right of the viewport, Parametric tab only) turns the colors off for a neutral grey view.

Placement tools belong to the Parametric tab. In the Color tab the engine does not call `onHover` or `onPick`, clears any preview, and uses a pointer cursor (a crosshair in the Parametric tab when the generator has `onPick`). A generator does not need to handle this itself.

**Color tool** shows the palette, a custom color picker, and the list of parts. Colors also show in the Parametric and Print tabs. Click the model to paint the part under the cursor, or click a part in the list.

### How parts are found

The engine splits each mesh into parts, so the user can paint a whole body, a detail, or a stamp in one click:

1. Two triangles that share an edge join the same part, unless the surface turns more than **50°** across that edge.
2. Parts with fewer than **200 triangles** are merged into the neighboring part they touch most. This stops jagged cut-out faces from becoming single-triangle parts.
3. Each mesh is treated separately, so a stamp sitting on the body is its own part even when it overlaps it.

The largest part of a mesh is named by `partNames`. The others are numbered `Part 2`, `Part 3`, and so on. Every label shows its triangle count.

Both thresholds are constants at the top of `generator-core.js` (`CREASE_COS`, `MIN_PART_TRIS`). Change them there, not per generator, so every generator splits parts the same way.

### How paint is kept

Paint is stored by each part's centre, not by its triangle numbers. When a slider changes the mesh, each saved paint is matched to the nearest part of the same mesh name within 40 mm. So paint survives normal edits. A part that moves far from where it was painted loses its color.

Paint resets when the page reloads. The engine does not save it.

## Exports

| Button | Output |
| --- | --- |
| Export .STL | Binary STL, one solid, Z-up, on the bed. No color (STL cannot carry color). |
| Export .OBJ (colors) | `<name>-obj.zip` with `<name>.obj` and `<name>.mtl`, one material per Color-tab color (see [Print tab](#print-tab)). |

Every export goes through the engine's consent modal (`confirmDownload`; a page with a download of its own, such as the Racetrack Builder's kit of parts, calls `api.confirmDownload(label, proceed)`); the download button stays disabled until the box is ticked.

The file name is the `File name` field in the Export block at the bottom of the Print tab, which starts from `fileName`.

The STL export applies this transform: Y-up becomes Z-up (`x, y, z` becomes `x, -z, y`), and the lowest point sits on the bed. Keep this in mind when you compare an export with the viewport.

### Print tab

The **Print** tab (engine-owned) has a single option, **Material** (PLA, PETG, ABS, ASA, TPU), which changes the finish of the realistic preview. There are no slicer settings. Exports are .STL (no color) and **.OBJ (colors)**, a zip with `name.obj` and `name.mtl`: one named material per distinct Color-tab color (`usemtl` groups) that Bambu Studio, OrcaSlicer and PrusaSlicer offer to map to filaments (Cura ignores colors). It writes no print settings. Every generator gets it from the engine. A generator may set `printSettings: { material: 'TPU' }` to change the starting material; nothing else is read.

### Display pose and print plate

Some models look right in one pose and print in another. Fancy Ring shows the ring upright with the stone set, but prints two ring halves and a loose stone. `cfg.printMeshes` returns those print meshes (`[{ name, positions }]`, closed shells, on y = 0). When it is set, Export .STL, Export .OBJ, the print check and the Print tab use them; the other tabs and the Workshop keep the `build()` meshes. Colors follow the mesh name: each print mesh takes the color of the first part with the same name. `check-mesh.mjs` also tests these meshes for watertightness.

**Optional print variant.** A generator can offer the print layout only on request (Paper Towel Holder: a tall rod split in two). Keep `printMeshes` and add `printActive(params)`; while it returns false the model prints as shown and the Sculpt tab stays. While it returns true the print layout is used, and `printShowParts(params)` (optional) picks whether the Print tab shows the layout (true) or the assembled model (false); the print check marks only show on the layout. `printPanel(container, api)` (optional) adds the generator's own controls to the Print tab, between Material and the Export block. `check-mesh.mjs` checks both the shown model and the print variant.

### Lighting modes (engine-owned)

The View accordion has a **Lighting** select, remembered in `localStorage` (`mm-lighting`, wrapped in `try/catch`). It only changes the preview; exports are unchanged. Every generator gets it from `generator-core.js`.

- **Soft light** (default): shadows off, hemisphere 0.65 plus ambient 0.25 (about 0.9), key and rim off, and a weak (0.3) directional fill attached to the camera, so brightness does not depend on the orbit angle.
- **Flat + outlines**: unlit `MeshBasicMaterial` with the vertex colours (so the Color tab and part shading still show), plus `EdgesGeometry` outlines at a 30 degree crease angle. Outlines are skipped above 400,000 triangles.
- The Print tab keeps its realistic studio render and shadows in both modes.

Generators must not set lights, shadows or materials themselves (`onStage` tweaks to `hemi`, `key` and `rim` colours are tolerated, but the engine sets the intensities after `onStage`). Keep colours in vertex colours / the palette so both modes look right.

### Showcase render

`cfg.showcase = { tab, materials, look(params) }` shows the model as jewellery while `tab` is open: polished metal, faceted stones (a shader that reflects off virtual pavilion facets, with colored fire) on a dark stage with a slow turntable. `materials` maps a mesh name to `'metal'` or `'gem'`. `look` returns `{ metal: '#hex', roughness, gem: '#hex' }`. `api.setSpin(on)` starts or stops the turntable. It is a preview only; exports never change, and the page's own panels keep the site style. Set `tabsFirst: true` to open the page on that tab.

Three options turn it into an everyday look for the editor tabs (Cosmic Gem Gauntlet 2.0 uses all three): `tab` may be a list (`['model', 'color']`); `stage: false` keeps the usual plate, background, lights and camera (no pedestal, no turntable), and steps aside when the visitor picks the Flat + outlines lighting; `vertexColors: true` tints the metal and the stones with each part's own colour (its default or a Color-tool paint) instead of `look()`'s colours, so `look` only needs to return `{ roughness }`.

### Print check (live warning chip)

Every generator page gets a small chip at the bottom left of the 3D view, run by `programs/shared/print-check.js` (loaded by the engine next to `generator-core.js`). About half a second after the sliders stop moving, the finished model is voxelised the way a slicer sees it (union of all shells, nonzero winding, 0.4 mm cells) and three things are looked for (if the print meshes carry a `piece` name, each piece is checked by itself, so a plate of many pieces keeps the fine cells):

| Kind | Meaning |
| --- | --- |
| Floating part | A piece that starts above the bed and is not connected to anything that reaches it (prints as spaghetti). |
| Overhang | Solid with nothing under it within about 50° from vertical (a 45° slope passes, 60° fails). Sags or strands without supports. |
| Thin wall | Features thinner than 0.8 mm, which a 0.4 mm nozzle may skip. |

A one-layer air gap (a print-in-place clearance, a thin slit) counts as bridged: a voxel with solid two layers straight below it is supported, because on the check's grid a gap of 0.3-0.4 mm reads as empty or full depending on where the layers fall. Gaps two or more layers tall still fail.

The chip is green ("No supports needed"), amber (warnings only) or red ("Needs supports"). Clicking it lists the problems, and red dots in the 3D view mark where. It is an estimate from the mesh, not a guarantee, and it never blocks an export. A generator can opt out with `printCheck: false` or tune it with `printCheckOptions` (`{ minWall, cell, bridgeGap }`). `node .claude/skills/makermakers-generator/check-mesh.mjs programs/<name>.html` runs the same check after the watertight test (`--strict` fails on errors), so use it on defaults, presets and slider extremes. The check ignores the Workshop embed. On the page it runs in a background worker, so a big model does not freeze the editor; if a worker cannot start, it runs on the page.

### Sculpt tab (experimental, `cfg.sculpt`)

A generator that sets `cfg.sculpt` gets a **Sculpt** tab, right after Parametric, with two tools. Every generator has it unless it sets `sculpt: false` (Fancy Ring, Pottery Wheel and Text Generator do). A generator with `printMeshes` never gets it, because its printed mesh differs from what is shown.

- **Select**: click a piece (or pick it from the list), which tints it, and drag it to move it, stretch it with the three sliders, delete or restore it.
- **Sculpt**: six brushes (Grab, Inflate, Deflate, Smooth, Flatten, Pinch) with size, strength and a left-right mirror. A warning shows beside the size slider from 20 mm and the strength slider from 60%. Strokes are stored and replayed on every rebuild, so they survive slider changes. The surface stays closed.

Undo, Redo (Ctrl+Z, and Ctrl+Y or Ctrl+Shift+Z; Cmd on a Mac) and Reset all cover both tools. Pieces are listed in collapsible sections (`section`), and a piece with a `parent` nests under that piece. The print check does not run while this tab is open; it runs once on leaving it. After any edit the viewport shows the flag "Sculpted Models may have print errors", on every tab. Edits reach exports and the print check. They are not saved on reload, and the Workshop embed does not offer the tab.

Without any setup, each separate closed shell of the model becomes a piece, named from `partNames` (`sculptGeneric` in the engine). A shell moves, stretches or deletes as a whole, so a model built as one connected shell has only one piece, though the brushes still work on it. `cfg.sculptLink(meshName, lo, hi, ctx)` (optional; `ctx` is `{ lo, hi }`, the bounds of the whole model) can return `{ key, label }` to join shells into one piece: the Vehicle Generator joins each tire, hub cap and hidden axle pin into one wheel. Delete or Backspace removes the selected piece. On the animals, if an edit breaks a sculpted surface into separate solids (deleting a body leaves its stripes, for example), each extra solid is listed as its own piece under the original. The animals give finer pieces through the kit, by setting `cfg.sculpt` to `{ pieces: [{ id, label, section, parent }], available(), pieceAt(point), bounds(id), isUnder(id, parent) }`. The build reads `api.sculpt.edits` (`{ id: { m: [x, y, z], s: [x, y, z], del } }`) and `api.sculpt.draft` (true while dragging, for a coarser fast mesh). For generators built with the animal kit, `sculptModule(pieces)` in `tools/animals/animal-kit.js` supplies all of this: name the pieces with `S.piece(id, parent)`, call `S.useEdits(api, scale)`, and pass `S` to `finishSculpt`. A moved piece skips the kit's support trimming, so it can overhang or float, which is why the flag exists. See [animals.md](animals.md).

### Part edit: Parametric plus move in one tab (experimental, `cfg.partEdit`)

Set `partEdit: true` (and leave `sculpt` unset) to fold the Sculpt tab's select-and-move into the Parametric tab. The Sculpt tab stays but has only the brushes (no Select/Move tool); the engine switches `sc8.tool` with the tab. On the Parametric tab a tap picks a piece (highlighted as in Sculpt), dragging a picked piece moves it, and empty space orbits. A mini window (`#mm-pe`, `.mm-pe` in `generator.css`) opens over the 3D view with only that piece's sliders; they are the same controls as the left panel and stay in sync with it. The window also has Undo and Reset position. Delete and Backspace are off in this mode, and moving a piece shows the usual "Sculpted models may have print errors" flag.

A parameter belongs to a piece through `part`: a piece label or a list of labels, matched against the piece's `sculptLink` label (or `partNames`). Parameters without `part` show only in the left panel. Pieces come from `sculptGeneric`, so use `sculptLink` to join the overlapping shells of one part. The first Battery Dispenser used it; no page does at the moment.

## No standalone download

Generators cannot be downloaded as a file from the site (removed 19 Nov 2026). Only .STL and .OBJ exports exist. Still keep the engine script tags exactly as in the template and never write a literal `</script>` inside the engine or a config.

## Visual conventions

The engine applies these. A generator should not restyle the page.

- **Header.** The id and category on top, the title below it. Two buttons on the right: *Find local printer for this STL* (green) and *Back to grid*.
- **Inside the site viewer.** The viewer's own top bar shows the id and title with *Save STL*, *Send to Workshop* and *Back to Generators*, so a generator loaded in the viewer hides its header and fills the frame. The viewer reaches into the frame through `window.MM_STAGE` (set by the engine), so keep the engine's button ids (`mm-export-stl`) as they are. The engine adds `mm-framed` to `<body>` when the page is in an iframe. The viewer hides its empty placeholder panel for any slot that has a `programUrl` (the `has-program` class in `css/styles.css`). Opened on its own, the generator keeps its header.
- **Panel.** Left column, 380 px wide on desktop. Tabs at the top (Parametric, Color tool, Print). There is no footer: the Export block (triangle count, file name, Export .STL and .OBJ, disclaimer) sits at the bottom of the Print tab so the other tabs show more settings. Button text wraps, so long labels never overflow.
- **Viewport.** Right column. Orbit by dragging. The top-left hint and the top-right size readout (`X x Y x Z MM`) are fixed. *Front* and *Iso* sit at the bottom right.
- **Colors and fonts.** Blueprint palette from `css/styles.css`: deep navy background, cyan for lines and active states, green and amber for the two secondary actions. Monospace font throughout.
- **Build plate.** A square plate sized to the smallest common bed the model fits on: 184 mm (A1 mini), then 256 mm (X1 / P1 / A1), then 350 mm, then the next 50 mm step. The plate is centred on the origin, so build models centred in x and z. The engine also enforces this: after every `build()` (and `printMeshes()`) it moves the model so its bounding box is centred in x and z and rests on y = 0, so an off-centre generator still sits on the plate and gets the right bed size. Picks and hovers passed to `onPick` / `onHover` and `api.setPreview` geometry stay in the generator's own `build()` coordinates (the engine converts). Still build centred where you can; once a model is sculpted its placement is frozen until the next unedited rebuild. The size readout names the bed (`… MM // 184 MM BED`). `PLATE_SIZES` in `generator-core.js` holds the steps.
- **Accordion sections.** Every slider group (by its `group` name), the Presets, the generator's `mount()` extras (titled `cfg.extrasTitle`, default "Stamps & tools") and the View switch are collapsible `<details class="mm-acc">` sections. The first parameter group is open by default; set `openGroups: ['Shape', 'Ribs']` in the config to open others. Order slider groups so the most-used one comes first.
- **Second export warning.** A generator with a specific hazard can set `exportWarning: { title, paragraphs: [...], agree }`. After the standard consent is accepted, the engine shows this second modal (its own checkbox) and the download only starts once it is accepted too (Tea Light Lantern's fire-safety warning). Keep warnings out of the Parametric tab.
- **Print tab = realistic render.** Selecting the Print tab switches the viewport to a realistic look for every generator, automatically: the painted colors from the Color tool, a material finish (PLA satin, PETG glossy with clearcoat, ABS/ASA matte, TPU soft), faint horizontal layer lines, a studio reflection environment and a lighter bed. It updates live when the material changes. It is a preview only; nothing changes in the export. Generators need to do nothing.
- **Extra tabs.** A generator can add its own editor tabs with `tabs: [{ id, label, hint, mount, onHover, onPick }]`; they appear after Parametric. Parameters with `tab: '<id>'` render as open accordion sections in that tab, below the tab's `mount()` content. Pumpkin Plotter uses this for its Carve tab (shape picker, tap-to-carve, auto face).
- **Phone width (860 px and below).** Mandatory for every generator and provided by the engine; never add generator-specific mobile CSS. The page never scrolls. The viewport is pinned to the top (40% of the height) and the panel becomes a sheet below it: a drag handle (drag to resize, tap to flip between big model and big controls), a fixed tab bar (Parametric / Color tool / Print) and the scrolling controls. Exports live in the Print tab. Sliders get 36 px touch targets, the canvas uses `touch-action: none` so orbit gestures never scroll the page, and the header shrinks to a single line with only *Back to grid*. Nothing scrolls sideways.

Do not add colors, fonts or layout rules inside a generator page. If a generator needs a new style, add it to `shared/generator.css` so every generator gets it.

### Classes for generator-only controls

Use these in `mount()` so extra controls look like the rest of the panel:

| Class | Use |
| --- | --- |
| `mm-group` / `mm-group-title` | A labelled block inside your `mount()` container (which is already inside an accordion section). |
| `mm-acc` / `mm-acc-title` / `mm-acc-body` | A collapsible section (`<details>` with a `<summary>`), if you need another one. |
| `mm-note` | Small explanatory text. |
| `mm-chips` / `mm-chip` | A row of toggle chips. Set `aria-pressed="true"` on the active one. |
| `mm-icon-chips` / `mm-icon-chip` | A row of picture buttons: an inline `<svg>` (filled with the accent color) above a short label. Use these when choices are shapes. Set `aria-pressed="true"` on the active one. |
| `mm-preset-card` (in a `mm-preset-cards` grid) | Visual preset button: an inline `<svg>` thumbnail above a short label. Use for presets that are easier to pick by picture (Pumpkin Plotter's face presets). |
| `mm-btn` (with `mm-btn--green`, `--amber`, `--solid`, `--block`) | Buttons. |
| `mm-export-row` | Two equal columns. |

## Checklist for a new generator

1. Copy `programs/ghost-builder.html` and change the config. Keep the two shared tags and the script order.
2. Set `code`, `category`, `title`, `fileName` and `palette`.
3. Add one entry per slider to `parameters`, grouped by topic.
4. Write `build(params)`. Return triangles in Y-up millimetres. Add `shade` only if the model has cavities worth darkening.
5. Add `presets` if the model has recognisable settings.
6. Add `mount`, `onHover` and `onPick` only if the user needs to place things on the model.
7. Add a slot entry in `js/programs.js`, pointing `programUrl` at the page (see [generator-registry.md](generator-registry.md)).
8. Do nothing for the footer disclaimer: the engine adds it.
9. Open the page in the preview. Check that the Color tool lists sensible parts, that paint survives a slider change, that the STL opens.
10. Make its homepage tile (see [homepage-tiles.md](homepage-tiles.md)).

## Workshop embed

Loaded with `?embed=workshop`, the engine hides its header, 3D view and Print tab, and posts the model to the parent after every rebuild or paint change (`mm-model`: `params`, `state`, `paints`, and `parts` with `positions`, `color` and, once painted, `pal` plus a `tint` index per triangle). The parent can send `mm-set-params` (`params`, `state`, `paints`) and `mm-pick`, a click on the model in the Workshop's own view, which paints on the Color tab and otherwise goes to the active tab's `onPick`. A generator whose state lives outside its parameters (placed stamps, carves) should define `embedState: { get(), set(v) }` so that state survives the trip. A generator with `printMeshes` can set `embedPrint: true` to hand over the print layout instead of the assembled view (used by the clickers, whose switches are only drawn on screen). Nothing else is needed per generator. See [workshop.md](workshop.md).

## Disclaimer

The engine adds the "Disclaimer" block at the bottom of the Print tab's Export block in every generator. A generator page must not add or remove it. The text lives in `DISCLAIMER_SHORT` / `DISCLAIMER_ITEMS` in `generator-core.js`, and is mirrored in `index.html` (`#site-disclaimer`) and in [`DISCLAIMER.md`](../DISCLAIMER.md). Edit all three together. It is a best-effort draft and not legal advice (the visible text does not say so); a lawyer should review it for the owner's jurisdiction. Styles are `.mm-disclaimer*` in `shared/generator.css`.

## Limits

- Paint is not saved. Reloading the page clears it.
- Part detection uses fixed thresholds. A very coarse mesh can split into more or fewer parts than expected. Use a finer mesh for parts that must be painted separately.
- `build()` runs on every slider move. Keep it fast: a few tens of thousands of triangles rebuild comfortably. Much larger models will feel slow.
