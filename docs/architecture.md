# Architecture

## Overview

The site is a single HTML page (`index.html`) with five screens that share one page. `js/app.js` switches between them by showing and hiding sections, driven by the URL hash. There is no framework and no server-side code.

```
index.html
 ├── Header (brand, screen buttons, "Printing Guides")
 ├── <main>
 │    ├── #splash-screen    generator world map (pannable regions of tiles, js/worldmap.js)
 │    ├── #viewer-screen    generator viewer (iframe + top bar)
 │    ├── #workshop-screen  Workshop 3D editor (js/workshop.js)
 │    ├── #map-screen       printer radar (Leaflet + directory list)
 │    └── #guides-screen    searchable printing guide links (js/guides.js)
 └── Footer (with the site disclaimer)
```

Script load order at the bottom of `index.html`:

1. `js/programs.js` defines `GENERATORS`, `BUNDLES` and the `PROGRAMS` array built from them (the slot registry).
2. `js/worldmap.js` holds the homepage world map (layout, camera, hologram hover tiles, minimap, sort and rearrange).
3. `js/workshop.js` holds the Workshop editor. It loads three.js and the other `js/workshop-*.js` files itself the first time the Workshop opens ([workshop.md](workshop.md)).
4. `js/guides.js` holds the printing guides list (`GUIDES`) and its search. `js/app.js` holds the router, viewer and printer map. At the end of the file it starts loading the printer data, runs `initSplash()`, then renders the current route.

Leaflet 1.9.4 is served from `vendor/leaflet/` (CSS in the `<head>`, JS before the local scripts).

## Screens

Only one screen is visible at a time. Navigation sets `location.hash`; `renderRoute()` runs on every `hashchange`, calls `hideAllScreens()` and shows the screen for the hash. So Back and Forward work.

| Hash | Renderer | Reached from | Notes |
| --- | --- | --- | --- |
| (none) | `renderSplash()` | `showSplashScreen()`, brand block, "Generators" | Blanks the generator iframe |
| `#/generator/SLOT-NN` | `renderProgram(id)` | `openProgram(id)` (map tiles and panel) | Loads `programUrl` into the iframe with `location.replace` (no extra history entry) or shows the empty-bay message |
| `#/workshop` | `renderWorkshop()` | Workshop tile, `sendToWorkshop()` | Calls `openWorkshop()` in `js/workshop.js` |
| `#/map` | `renderPrinterMap()` | `showPrinterMapScreen()` | Creates the Leaflet map on first open, otherwise calls `invalidateSize()` |

## Viewer

The viewer's top bar shows the code, category and title, plus three buttons. On phones they collapse into a closed-by-default **Menu** button (`toggleViewerMenu()`, the `menu-open` class on `.viewer-topbar`):

- **Save STL** clicks the generator's own Export .STL button inside the iframe (`saveGeneratorStl()`), so its consent prompt still runs.
- **Send to Workshop** reads the model, settings and extras from the generator (`window.MM_STAGE.getEmbed()`, exposed by the engine), puts them in `window.MM_WORKSHOP_INBOX`, and opens `#/workshop` (`sendToWorkshop()`).
- **Back to Generators.**

The generator runs on the same origin, so the viewer can reach into the iframe. For a slot with a `programUrl` the old placeholder control panel (disabled Export buttons) is hidden by the `has-program` class and the iframe fills the screen.

## Rendering model

Everything on the hub and viewer is generated from data at load time:

- `initSplash()` calls `initWorldMap()` in `js/worldmap.js`, which lays out every group in `BUNDLES` as a region of tiles on the world map (see [homepage.md](homepage.md)).
- Selecting a tile opens a details panel; selecting it again (or "Open generator") calls `openProgram('SLOT-NN')`.

Markup is built with template strings and assigned with `innerHTML`. The homepage map escapes generator and group text with `escapeHTML()`. The printer map does not (see [Known issues](#known-issues)).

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
| Verified printer list | `PUBLIC_PRINTERS`, loaded from `data/public-printers.json` | Page session |
| Leaflet map and markers | `leafletMap`, `markersLayer`, `userMarker` | Page session |

All persisted state is in `localStorage`, plus IndexedDB for the Workshop. Every read and write handles errors, so the site still works when storage is blocked.

## Printing guides

The header button opens `#/guides`. `js/guides.js` holds a `GUIDES` array of `{ title, url, topic, source, desc, tags }`; adding an entry is the only change needed. Search matches every typed word against title, description, topic, source and tags, and the chips filter by topic. Text is escaped, links open in a new tab with `noopener noreferrer`, and nothing is stored or sent. Only add links you have opened and confirmed load.

## Vendored libraries

`vendor/` holds everything third-party so visitors contact no CDN: `three/` (r128, OrbitControls, TransformControls, BufferGeometryUtils), `leaflet/` (1.9.4 with images), `fonts/` (Fredoka and Nunito, latin and latin-ext woff2 plus `fonts.css`) and `three-csg/three-csg.bundle.js` (three 0.160 + three-bvh-csg 0.0.16 + BufferGeometryUtils, bundled with esbuild, loaded on first Workshop Merge / Cut). Generator pages reference `../vendor/three/...`. To rebuild the CSG bundle: install `three@0.160.0 three-bvh-csg@0.0.16 three-mesh-bvh@0.7.3 esbuild` in a scratch folder and bundle an entry that re-exports `three`, `three/examples/jsm/utils/BufferGeometryUtils.js` and `three-bvh-csg` as the named namespaces `three`, `utils`, `csg`.

## External services

The site calls no first-party backend. Everything else is a public, keyless service.

| Service | Used for | Where in code |
| --- | --- | --- |
| Local `data/public-printers.json` | Verified printer listings | `loadPublicPrinters()` |
| Esri ArcGIS World Street Map tiles | Map tiles | `initLeafletMap()` |
| OpenStreetMap Nominatim | Worldwide place search (geocoding) | `searchLocationWorldwide()` |
| Overpass API (overpass-api.de) | Nearby hackerspaces, 3D printing shops and libraries | `scanGlobalPrintersNear()` |

If a service is unreachable, the map shows the verified listings and the status line says so. Overpass errors are caught silently.

## Styling

`css/styles.css` holds all styles. It uses a "blueprint" theme built from CSS custom properties (`--bp-cyan`, `--bp-amber`, `--bp-bg-main`, and so on) defined in `:root` at the top of the file. Layout is responsive; the hub tiles and viewer switch sizes at the 1100px and 680px breakpoints.

## Known issues

These are current behaviors to know about. None are blocking for the static, trusted-data use the site has today.

- **Unescaped HTML on the printer map.** Printer fields are inserted with `innerHTML` without escaping. The printer JSON files are trusted, but live OpenStreetMap results are not. Their name, address and equipment text appear in popups and cards, and their `website` tag becomes an `href`. A `javascript:` URL in that tag would run when clicked. Validate or escape these before the scan results are shown.
- **Viewer buttons.** The viewer header has Save STL (clicks the generator's own export button, consent modal included) and Send to Workshop. Exporting itself happens inside the generator (STL, and OBJ + MTL zip; there is no 3MF).
- **Leftover viewer code.** The viewer's placeholder panel still has disabled "Export .STL / .OBJ" and "Download Standalone .HTML" buttons (only visible on empty slots), and `downloadStandaloneHTML()` in `app.js` is no longer called by anything. Downloads happen inside the generator. `confirmSiteDownload()` is the consent dialog for Workshop downloads.
- **Candidate popups have no link.** Unverified candidates store their site in `website`, but the popup only links `url`, so candidate popups show no website link.
- **Silent scan failures.** Overpass errors are swallowed, so a failed scan looks like an empty one.
- **Distance check is in degrees.** Deciding which verified listings to include in a scan uses a degree distance, not kilometers.
