# Workshop: the 3D editor

A large tile in the middle of the homepage map opens `#/workshop`, an editor for combining shapes, text, drawings, imported STLs and generator models.

Layout: **Add a shape** on the left, the 3D view in the middle, the **edit panel** for the picked shape on the right, and a short bar on top (project name, undo, redo, Open, Save, more). On a phone the same panels are sheets behind three buttons at the bottom: Add, Edit and Shapes.

## Using it

- **Add:** sets are Basic, Useful (plate, tray, gear, hook, bracket, screw hole, keyhole, slot), Text and signs, Items (the props of the Prop Maker, with only that prop's controls, [prop-maker.md](prop-maker.md)) and Generators, with a search box across all of them. Most shapes have sliders (teeth, corners, wall, screw size) in the edit panel.
- **Move, Turn, Size:** drag a shape over the bed, use the coloured handles, or use the big buttons. Holding a button repeats it, and the whole hold is one undo step. The Move / Turn / Size switch stays pinned to the edge of the panel.
- **Exact sizes:** type into Wide, Deep and Tall. Plain numbers are mm; `2.5cm` and `1/2in` also work. The link button keeps the proportions. In Size mode the 3D view shows measuring lines; tap a number to type it.
- **Holes:** Hole turns a shape into a hole that cuts every solid it touches. It stays movable, and pressing Hole again makes it solid. A hole inside a group cuts only that group.
- **Several shapes:** Pick more (or Shift-click), then Group, Merge, Cut, Overlap, line up, or stack. The first one picked is the one that stays put, and the one that is cut.
- **Lay flat:** tap a face to turn that face onto the bed.
- **Repeat:** a row, grid or circle of copies, shown live before you press Done.
- **Text:** ten smooth fonts, the ones the Text Generator uses. A character that no font has falls back to the old pixel letters.
- **Draw:** draw an outline, or use a pen and an eraser. Drop in an SVG, PNG or JPG and it is traced into a solid. "Change the drawing" opens it again.
- **Print check:** the chip on the 3D view runs the same check as the generators ([Print check](generator-styling.md#print-check-live-warning-chip)) on everything visible. Its list has one-tap fixes: put it on the bed, find a better side. It is an estimate. Above 500,000 triangles it does not run.
- **Projects:** tap the project name to rename it, start another, or switch. Several are kept in the browser. "Project file" saves a `.workshop` file for a backup or another device; Open or a drop reads it back.
- **Save:** OBJ with colours (zip of .obj + .mtl for Bambu Studio, OrcaSlicer and PrusaSlicer) or STL. Hidden shapes and holes are left out, cuts are applied, and the download goes through the site's consent dialog.
- **Generators:** adding one places its real default model with its colours. Double-click it, or press "Change this shape", for its own controls beside the 3D view, Color tab included. Clicking the model there paints or stamps it. Press Done when finished.
- **From a generator:** Send to Workshop in the viewer's top bar brings the current model with its settings, stamps and paint (`window.MM_WORKSHOP_INBOX`, filled by `sendToWorkshop()` in `js/app.js`).
- **Keys:** M / R / S tool, G snap, B to bed, H hide, F fit, arrows slide (Shift 5 steps, Alt 1 mm), PageUp / PageDown lift, Ctrl+D copy, Ctrl+A pick all, Ctrl+Z / Ctrl+Shift+Z undo / redo, Del delete, Esc let go. They are listed under More > Help.

## Privacy

Nothing is uploaded. Files and pictures are read in the browser, and pictures are only drawn onto a canvas, so nothing inside an SVG can run. Work is kept in this browser: the open project's shape list in `localStorage` (`mm-workshop-v1`), and triangles and other projects in IndexedDB (`mm-workshop`, stores `geo` and `projects`). If storage is full or blocked, the editor says so and suggests a project file.

## How it is built

| File | Holds |
| --- | --- |
| `js/workshop.js` | Loader, layout, 3D view, picking, moving, edit panel, merge / cut, undo |
| `js/workshop-shapes.js` | The shape catalog, text and outline shapes |
| `js/workshop-tools.js` | Worker calls, colours, live holes, groups, lining up, exact sizes, repeat, print check |
| `js/workshop-draw.js` | Drawing board and picture tracing |
| `js/workshop-files.js` | STL import, STL / OBJ export, autosave, projects, project files |
| `js/workshop-worker.js` | Background work: solids (three-bvh-csg) and the print check |
| `css/workshop.css` | Editor and homepage tile styles |

Only `js/workshop.js` is in `index.html`. The rest (`WS_LIBS`), three.js and the font outlines load the first time the Workshop opens; the CSG bundle loads in the worker on the first cut. Without workers the same code runs on the page.

- The scene is Z-up like a slicer, so exports need no axis change. All state is in the global `WS`.
- **Moving goes through one path.** `wsTxBegin`, then `wsTxMove` / `wsTxTurn` / `wsTxScale` / `wsTxMirror`, then `wsTxSettle`, always on the whole selection from its starting pose, so a group never drifts apart.
- **Use `wsBox(o)` for sizes.** three r128's `Box3.setFromObject` gives a loose box for turned shapes, which made them float above the bed.
- **Holes:** `o.geo` is the whole shape and `o.cut` the shape with holes taken out. `wsRefreshCuts()` rebuilds the ones whose key (`wsCutKey`) changed. Moving a solid and its hole together needs no new cut.
- **Colours:** a shape with several colours has `o.pal` and one index per triangle in `geo.userData.ci`. Merge, cut and export keep them.
- **Drawing is on demand:** call `wsWake()` after changing something in the scene.
- **Undo** (`wsCommit()`) stores the shape list; triangles are shared, not copied.
- **A `.workshop` file** is a plain uncompressed zip with the project as JSON and the triangles as binary files.
- The homepage tile is `workshopTileHTML()` in `js/worldmap.js`, placed by `WORKSHOP` at the top of that file.

## Adding shapes

Add an entry to a set in `js/workshop-shapes.js`: `{ id, name, icon, params, fields, build(params) }`. `build` returns a closed Z-up geometry in mm, `params` are the defaults, and `fields` are the sliders and lists in the edit panel. Avoid open edges: holes and merging need closed shapes.

Generators are listed automatically from `PROGRAMS`, leaving out the `fidgets` group and the ids in `functional` (SLOT-27, SLOT-41). They talk to the Workshop through `?embed=workshop` ([Workshop embed](generator-styling.md#workshop-embed)).

## Known limits

- Merge, cut and holes can come out rough on shapes with gaps or with parts that overlap themselves, such as some imported STLs or script lettering.
- The mini editor has no Print tab. State outside a generator's sliders is only kept if the generator defines `embedState`.
- Shapes made here have not been test-printed.
