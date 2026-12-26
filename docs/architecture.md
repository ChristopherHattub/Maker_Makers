# Architecture

## Overview

The site is a single HTML page (`index.html`) with five screens that share one page. `js/app.js` switches between them by showing and hiding sections, driven by the URL hash. There is no framework and no server-side code.

```
index.html
 ├── Header (brand with the live generator count, screen buttons, "Printing Guides")
 ├── <main>
 │    ├── #splash-screen    generator map (covered groups that zoom in, js/worldmap.js)
 │    ├── #viewer-screen    generator viewer (iframe + top bar)
 │    ├── #workshop-screen  Workshop 3D editor (js/workshop.js)
 │    ├── #map-screen       printer map (search, directory list, Leaflet)
 │    └── #guides-screen    searchable printing guide links (js/guides.js)
 └── Footer (with the site disclaimer)
```

Script load order at the bottom of `index.html`:

1. `js/programs.js` defines `GENERATORS`, `BUNDLES` and the `PROGRAMS` array built from them (the slot registry).
2. `js/worldmap.js` holds the homepage world map (layout, group covers, zooming, tiles, sort and rearrange).
3. `js/workshop.js` holds the Workshop editor. It loads three.js and the other `js/workshop-*.js` files itself the first time the Workshop opens ([workshop.md](workshop.md)).
4. `js/guides.js` is the printing guides page and its search, with its links in `js/guides-data.js`. `js/generator-list.js` is the homepage's List window. `js/printer-map.js` holds the printer map, which loads its data when the screen is first opened. `js/app.js` holds the router and viewer. At the end of the file it runs `initSplash()`, then renders the current route.

Leaflet 1.9.4 and its marker clustering plugin are served from `vendor/leaflet/` and `vendor/leaflet.markercluster/` (CSS in the `<head>`, JS before the local scripts).

## Screens

Only one screen is visible at a time. Navigation sets `location.hash`; `renderRoute()` runs on every `hashchange`, calls `hideAllScreens()` and shows the screen for the hash. So Back and Forward work.

| Hash | Renderer | Reached from | Notes |
| --- | --- | --- | --- |
| (none) | `renderSplash()` | `showSplashScreen()`, brand block, "Generators" | Blanks the generator iframe |
| `#/group/<id>` | `renderSplash()` | A group on the map, `backToMap()` | The map zoomed into that group (`worldMapShown()` reads the id) |
| `#/generator/SLOT-NN` | `renderProgram(id)` | `openProgram(id)` (map tiles) | Loads `programUrl` into the iframe with `location.replace` (no extra history entry) or shows the empty-bay message |
| `#/workshop` | `renderWorkshop()` | Workshop tile, `sendToWorkshop()` | Calls `openWorkshop()` in `js/workshop.js` |
| `#/map`, `#/map/TX` | `renderPrinterMap(code)` in `js/printer-map.js` | `showPrinterMapScreen()` | Loads the data and creates the Leaflet map on first open; a state code shows that state |

## Viewer

The viewer's top bar shows the code, category and title, plus three buttons. On phones they collapse into a closed-by-default **Menu** button (`toggleViewerMenu()`, the `menu-open` class on `.viewer-topbar`):

- **Save STL** clicks the generator's own Export .STL button inside the iframe (`saveGeneratorStl()`), so its consent prompt still runs.
- **Send to Workshop** reads the model, settings and extras from the generator (`window.MM_STAGE.getEmbed()`, exposed by the engine), puts them in `window.MM_WORKSHOP_INBOX`, and opens `#/workshop` (`sendToWorkshop()`).
- **Back to Generators.**

The generator runs on the same origin, so the viewer can reach into the iframe. For a slot with a `programUrl` the old placeholder control panel (disabled Export buttons) is hidden by the `has-program` class and the iframe fills the screen. A generator opens scrolled past the top bar, so that all of it is in view (`showGeneratorInView()` in `js/app.js`); scroll up for the top bar's buttons.

## Rendering model

Everything on the hub and viewer is generated from data at load time:

- `initSplash()` calls `initWorldMap()` in `js/worldmap.js`, which lays out every group in `BUNDLES` as a region of tiles on the world map (see [homepage.md](homepage.md)).
- Selecting a group zooms into it (`#/group/<id>`); one click on a tile there calls `openProgram('SLOT-NN')`.

Markup is built with template strings and assigned with `innerHTML`. The homepage map escapes generator and group text with `escapeHTML()`. The printer map does the same, and only follows `http(s)` links.

## State

| State | Where | Lifetime |
| --- | --- | --- |
| Slot registry | `PROGRAMS` in `js/programs.js` | Static, edited by hand |
| Active generator | `activeProgram` in `app.js` | Page session |
| Homepage sort and tile arrangement | `localStorage` key `mm-home-layout` | Per browser, survives reloads |
| Open Workshop project | `localStorage` key `mm-workshop-v1` (shape list) and IndexedDB `mm-workshop`, store `geo` (triangles) | Per browser, survives reloads |
| Other Workshop projects | IndexedDB `mm-workshop`, store `projects` | Per browser, survives reloads |
| Bird House autosave | `localStorage` key `mm-bird-house` | Per browser, survives reloads |
| Model handed to the Workshop | `window.MM_WORKSHOP_INBOX` | Until the Workshop picks it up |
| Printer map data, filters and Leaflet map | Private variables in `js/printer-map.js` | Page session |

All persisted state is in `localStorage`, plus IndexedDB for the Workshop. Every read and write handles errors, so the site still works when storage is blocked.

## Printing guides

The header button opens `#/guides`. `js/guides.js` draws the page and `js/guides-data.js` holds all of its data; adding an entry there is the only change needed. The search at the top looks through both guide sections; each section also has its own search box, which a new search at the top clears.

- `BAMBU_GUIDES`: links into the Bambu Lab wiki by topic, each `[title, path, extra search words, printers]`. No printers means it suits all of them. `BAMBU_PRINTERS` are the filter buttons.
- `GUIDES`: guides on other sites, `{ title, url, topic, source, desc, tags }`.
- `GUIDE_PROBLEMS`: the "What went wrong?" buttons; each puts its words in the search box, so a guide is found by adding that word to it.
- `GUIDE_TIPS`: the picture tips. The pictures (`assets/guides/tips/`, 640 x 480) are Blender scenes in the homepage tile style, made with `python3 tools/tile-art/tips.py assets/guides/tips [id]`.
- `GUIDE_FILAMENTS`: the filament table. Ranges are Bambu Lab's; drying spans Bambu Lab's and Prusa's tables for dryers and ovens.

One search covers both lists: every typed word has to appear. Text is escaped, links open in a new tab with `noopener noreferrer`, and nothing is stored or sent. Only add links you have opened and confirmed load.

## Vendored libraries

`vendor/` holds everything third-party so visitors contact no CDN: `three/` (r128, OrbitControls, TransformControls, BufferGeometryUtils), `leaflet/` (1.9.4 with images), `leaflet.markercluster/` (1.5.3, MIT), `rapier/` (0.14.0 physics, loaded only by the Food Tower), `manifold/` (4.0.0 solid modelling, Apache-2.0, loaded only by the Workshop), `fonts/` (Fredoka and Nunito, latin and latin-ext woff2 plus `fonts.css`) and `three-csg/three-csg.bundle.js` (three 0.160 + three-bvh-csg 0.0.16 + BufferGeometryUtils, bundled with esbuild, loaded on first Workshop Merge / Cut). Generator pages reference `../vendor/three/...`. To rebuild the CSG bundle: install `three@0.160.0 three-bvh-csg@0.0.16 three-mesh-bvh@0.7.3 esbuild` in a scratch folder and bundle an entry that re-exports `three`, `three/examples/jsm/utils/BufferGeometryUtils.js` and `three-bvh-csg` as the named namespaces `three`, `utils`, `csg`.

## External services

The site calls no first-party backend. Everything else is a public, keyless service.

| Service | Used for | Where in code |
| --- | --- | --- |
| Local `data/*.json` | Verified printers, makerspaces, US libraries, US towns and ZIP codes | `loadData()` in `js/printer-map.js` |
| Esri ArcGIS World Street Map tiles | Map tiles | `initMap()` |
| OpenStreetMap Nominatim | Worldwide place search, only when its button is pressed | `searchWorldwide()` |
| Overpass API (overpass-api.de) | Nearby makerspaces, 3D printing shops and libraries, only when its button is pressed | `scanHere()` |

If a service is unreachable, the verified listings and US search keep working and the status line says that OpenStreetMap did not answer.

## Styling

`css/styles.css` holds all styles. It uses a "blueprint" theme built from CSS custom properties (`--bp-cyan`, `--bp-amber`, `--bp-bg-main`, and so on) defined in `:root` at the top of the file. Layout is responsive; the hub tiles and viewer switch sizes at the 1100px and 680px breakpoints.

## Known issues

These are current behaviors to know about. None are blocking for the static, trusted-data use the site has today.

- **Viewer buttons.** The viewer header has Download (`MM_STAGE.download()`, the generator's own export, consent modal included) and Send to Workshop. Exporting itself happens inside the generator (STL, and OBJ + MTL zip; there is no 3MF).
- **No generator download.** The site no longer offers a standalone .html download of a generator (removed 19 Nov 2026, ahead of a paid tier); only .STL and .OBJ exports remain, inside the generator.
