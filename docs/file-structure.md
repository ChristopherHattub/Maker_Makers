# File Structure

```
.
├── index.html               Page markup: header, five screens, footer disclaimer
├── css/
│   ├── styles.css           Site styles (blueprint theme, homepage world map, viewer, printer map, modal)
│   └── workshop.css         Workshop editor and Workshop tile styles
├── js/
│   ├── programs.js          GENERATORS list, BUNDLES (map regions) and the PROGRAMS slot array built from them
│   ├── worldmap.js          Homepage world map: layout, group covers, zooming, tiles, search, sort, rearrange
│   ├── workshop.js          Workshop 3D editor: layout, 3D view, picking, moving, edit panel, merge / cut, undo
│   ├── workshop-shapes.js   Workshop shape catalog
│   ├── workshop-tools.js    Workshop holes, colours, groups, lining up, sizes, repeat, print check
│   ├── workshop-draw.js     Workshop drawing board and picture tracing
│   ├── workshop-files.js    Workshop import, export, autosave, projects
│   ├── workshop-worker.js   Workshop background work (solids, print check)
│   ├── generator-list.js    Homepage List button: all generators in collapsible groups
│   ├── guides-data.js       Printing guides: links, filament table, problem buttons
│   ├── guides.js            Printing guides: page and search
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
│       ├── panel/           Old side-panel previews, not shown any more
│       └── tiles/           Homepage tiles <id>.webp (256 px) and large/<id>.webp (512 px)
├── programs/                Generator pages, one per slot (ghost-builder.html, ...)
│   └── shared/              Shared generator engine and styles (generator-core.js, export-utils.js, mesh-utils.js, sculpt.js, print-check.js, generator.css, plus fonts-text/ring/wall/pet.js: the big font outline tables that Text Generator, Stamp Maker, Spinner Ring, Wall Panel and Pet Bowl Housing load as plain scripts)
├── tools/
│   ├── tile-art/            Blender scenes for the homepage tiles (see homepage-tiles.md)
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
│   ├── receive-render.mjs   Receives the pictures tools/panel-thumbs.html uploads (default port 5190)
│   ├── build-tiles.py       Turns the tile renders into webp files and js/tile-colors.js
│   ├── build-panel-thumbs.py, panel-thumbs-config.json
│   │                        Turn tools/panel-thumbs.html renders into assets/thumbnails/panel/<id>.webp
│   ├── ci/                  check-generator.mjs (one generator's printability job) and plan.mjs (which generators a push checks)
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
| Redo a homepage tile | `tools/tile-art/`, `scripts/build-tiles.py` (see [homepage-tiles.md](homepage-tiles.md)) |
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

Each generator has `assets/thumbnails/<id>.svg` (named like its page). The homepage tile shows `tiles/<id>.webp` with the title on a name plate (a generator with no render yet shows its SVG).

## Files not to commit

`.gitignore` excludes `node_modules/`, `.env*`, `*.local`, `tmp/`, editor folders and OS metadata. `.claude/worktrees/` (agent worktrees) is ignored too. Nothing in the site needs `node_modules`, because the dev server uses only Node built-ins.
