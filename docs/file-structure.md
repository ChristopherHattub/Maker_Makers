# File Structure

```
.
├── index.html               Page markup: header, five screens, footer disclaimer
├── css/
│   ├── styles.css           Site styles (blueprint theme, homepage world map, viewer, printer map, modal)
│   └── workshop.css         Workshop editor and Workshop tile styles
├── js/
│   ├── programs.js          GENERATORS list, BUNDLES (map regions) and the PROGRAMS slot array built from them
│   ├── worldmap.js          Homepage world map: layout, camera, selection, hologram hover tiles, minimap, sort, rearrange
│   ├── workshop.js          Workshop 3D editor: layout, 3D view, picking, moving, edit panel, merge / cut, undo
│   ├── workshop-shapes.js   Workshop shape catalog
│   ├── workshop-tools.js    Workshop holes, colours, groups, lining up, sizes, repeat, print check
│   ├── workshop-draw.js     Workshop drawing board and picture tracing
│   ├── workshop-files.js    Workshop import, export, autosave, projects
│   ├── workshop-worker.js   Workshop background work (solids, print check)
│   ├── guides.js            Printing guides: GUIDES link list and search
│   ├── printer-map.js       Printer map: search, filters, directory, Leaflet layers
│   └── app.js               Router, viewer
├── data/
│   ├── public-printers.json Verified printer listings (built by tools/printer-map/)
│   ├── us-libraries.json    Every US public library (federal survey, unverified for printing)
│   ├── us-places.json       US towns and ZIP codes for the map search
│   └── osm-candidates.json  Unverified OSM makerspace candidates (dimmed, toggled)
├── assets/
│   ├── dress-cards/         Picture sheets for the articulated animals' Dress Up tab (tools/flexi-v2/cards.html)
│   ├── style-cards/         Picture sheets for the tabletop and organizer generators' Styles tab (tools/tabletop-v2/cards.mjs)
│   └── thumbnails/          Slot thumbnails, one <id>.svg per generator
│       ├── panel/           Full-colour side-panel previews, <id>.webp (640 x 480)
│       ├── pro/             Optional PNG tile art, only seen on a homepage tile that has no hologram yet
│       └── sprites/         Hologram hover tiles: poster-<id>.webp (still, loaded first), holo-<id>.webp (atlas,
│                            loaded on hover / tap / idle), base-tile.webp, manifest-v2.json
│                            (obj-*.webp, sheet-*.webp and manifest.json are the older Gemini frames)
├── programs/                Generator pages, one per slot (ghost-builder.html, ...)
│   └── shared/              Shared generator engine and styles (generator-core.js, export-utils.js, mesh-utils.js, sculpt.js, print-check.js, generator.css, plus fonts-text/ring/wall/pet.js: the big font outline tables that Text Generator, Stamp Maker, Spinner Ring, Wall Panel and Pet Bowl Housing load as plain scripts)
├── tools/
│   ├── hologram.html        Renders a generator's real model as a 24-frame hologram atlas
│   ├── panel-thumbs.html    Renders the full-colour side-panel previews (assets/thumbnails/panel/)
│   ├── animals/             Sources, shared kit, builder, thumbnails and print check for the animals (slots 76-90)
│   ├── holiday/             Sources, Blender sculpts and build script of the 50 holiday generators (docs/holiday-kit.md)
│   ├── flexi/               Shape and joint kit used by tools/animals, and the clearance check
│   ├── gauntlet2/           sweep.mjs: print check over every option of the Cosmic Gem Gauntlet 2.0 (slot 140)
│   ├── food-v2/             Sources, shared food shapes, builder and check for the Play Food generators (slots 141-150; see food-v2.md)
│   ├── gravity-walker/      walk-sim.mjs: the ramp-walking simulation for the Gravity Walker (slot 122)
│   ├── text-fonts/          Builds the packed OFL font data for the Text Generator (slot 101)
│   └── ring-fonts/          Trims the Text Generator's font outlines into the Spinner Ring page (build.mjs)
├── scripts/
│   ├── dev-server.mjs       Zero-dependency static server with live reload
│   ├── receive-render.mjs   Receives the atlases tools/hologram.html uploads (default port 5190)
│   ├── build-holo.py        Turns those atlases into holo-<id>.webp and updates manifest-v2.json
│   ├── hologram-config.json Per-generator hologram colour and framing
│   ├── build-panel-thumbs.py, panel-thumbs-config.json
│   │                        Turn tools/panel-thumbs.html renders into assets/thumbnails/panel/<id>.webp
│   ├── ci/                  check-generator.mjs (one generator's printability job) and plan.mjs (which generators a push checks)
│   ├── build-hover-sheets.py, build-sprite-sheets.py, sprite-tints.json
│   │                        Older Gemini sprite pipeline (kept for the ?gemini frames and the base tile)
├── ci/
│   └── printability-baseline.json  Known print-check errors per generator, the ratchet for CI (see printability-ci.md)
├── .github/workflows/printability.yml  Per-generator printability check on GitHub Actions
├── vendor/                  Self-hosted third-party code: three/ (r128), leaflet/, leaflet.markercluster/, rapier/, three-csg/, fonts/ (see architecture.md)
├── screenshots/             Reference screenshots from earlier reviews (not used by the site)
├── .claude/
│   ├── launch.json          Preview-server config (runs dev-server.mjs on port 5173)
│   └── skills/makermakers-generator/  Generator skill: SKILL.md, reference.md, check-mesh.mjs (watertight / manifold), check-overhang.mjs, thumbnail-template.svg
├── docs/                    This documentation (start at README.md)
├── CLAUDE.md, AGENTS.md     Agent entry point (AGENTS.md just points to CLAUDE.md)
├── .editorconfig            UTF-8, LF line endings, 2-space indent, final newline
├── .gitignore               OS, editor, node_modules, .env, tmp/ and .claude/worktrees/ entries
├── .nojekyll                Tells GitHub Pages to serve files as-is
├── package.json             Two npm scripts (dev, serve); no dependencies
├── DISCLAIMER.md            Full "as is" disclaimer (draft, needs legal review)
├── README.md                Project overview and short how-tos
└── LICENSE                  Placeholder; no license chosen yet
```

## What to edit for common tasks

| Task | Files |
| --- | --- |
| Add or update a generator slot | `js/programs.js`, plus files in `programs/` and `assets/thumbnails/` (see the generator skill) |
| Rebuild the Text Generator font data | `tools/text-fonts/build.mjs` (downloads the OFL fonts, writes `programs/shared/fonts-text.js`; licences in `tools/text-fonts/licenses/`; see [text-generator.md](text-generator.md)) |
| Rebuild the Spinner Ring font data | `node tools/ring-fonts/build.mjs` (copies the trimmed outlines from `programs/shared/fonts-text.js` into `programs/shared/fonts-ring.js`; see [spinner-ring.md](spinner-ring.md)) |
| Change a Play Food generator | `tools/food-v2/<name>.js` (or the shared `pantry.js` and `kitchen.js` there), then `node tools/food-v2/build.mjs [name]` (see [food-v2.md](food-v2.md)) |
| Re-render a hologram tile | `tools/hologram.html`, `scripts/build-holo.py`, `scripts/hologram-config.json` (see [hologram-tiles.md](hologram-tiles.md)) |
| Change the homepage world map | `js/worldmap.js` |
| Change the viewer or routing | `js/app.js` |
| Change the Workshop | `js/workshop.js`, `js/workshop-*.js`, `css/workshop.css` ([workshop.md](workshop.md)) |
| Change every generator's layout, tabs or exports | `programs/shared/generator-core.js`, `programs/shared/generator.css` |
| Change the look | `css/styles.css` |
| Change page layout or add a screen | `index.html` (and `js/app.js` for navigation) |
| Add a verified printer listing | `tools/printer-map/verified-us.mjs`, then `node tools/printer-map/build-verified.mjs` ([printer-map.md](printer-map.md)) |
| Review an unverified candidate | `data/osm-candidates.json` (add it to `tools/printer-map/verified-us.mjs` once checked) |
| Change how the site is published | Repository **Settings > Pages** (deploy from `main` / root) |

## Thumbnails and hover tiles

Each generator has `assets/thumbnails/<id>.svg` (named like its page). The homepage tile shows the hologram `sprites/holo-<id>.webp` on the shared base tile, with the title as text (a tile with no hologram falls back to `pro/<id>.png`, then the SVG); the SVG also appears in the details panel and in the Workshop's Generators set. A slot without a `programUrl` gets no homepage tile.

## Files not to commit

`.gitignore` excludes `node_modules/`, `.env*`, `*.local`, `tmp/`, editor folders and OS metadata. `.claude/worktrees/` (agent worktrees) is ignored too. Nothing in the site needs `node_modules`, because the dev server uses only Node built-ins.
