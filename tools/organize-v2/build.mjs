#!/usr/bin/env node
// Builds the organizer pages: programs/<name>.html = page shell + the shared kit files + the generator's own file.
// Usage: node tools/organize-v2/build.mjs [name]
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), table = join(here, '..', 'tabletop-v2');
const PAGES = [ // page, code, title
  ['tray-maker', 'MM-065', 'Tray Maker'],
  ['remote-caddy', 'MM-064', 'Remote & Desk Caddy'],
  ['cable-organizer', 'MM-117', 'Cable Organizer'],
  ['paper-towel-holder', 'MM-104', 'Paper Towel Holder'],
  ['headphone-controller-stand', 'MM-119', 'Headphone & Controller Stand'],
  ['battery-dispenser', 'MM-111', 'Battery Dispenser'],
  ['pet-bowl-housing', 'MM-112', 'Pet Bowl Housing']
];
const own = (f) => readFileSync(join(here, f), 'utf8').trimEnd(), shared = (f) => readFileSync(join(table, f), 'utf8').trimEnd();
for (const [name, code, title] of PAGES) {
  if (process.argv[2] && process.argv[2] !== name) continue;
  if (!existsSync(join(here, name + '.js'))) { console.log('no ' + name + '.js yet'); continue; }
  const [shapes, page] = own(name + '.js').split('//#page');
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${code} ${title.replace('&', '&amp;')} // Maker Makers</title>
  <link rel="stylesheet" href="shared/generator.css">
  <script src="../vendor/three/three.min.js"></script>
  <script src="../vendor/three/OrbitControls.js"></script>
  <style>
${own('theme.css').replace(/^(?=.)/gm, '    ')}
  </style>
</head>
<body class="mm-gen mm-soft tidyhome">
  <script>
    // ${title}. Generated from tools/organize-v2 (kit.js, parts.js, letters.js, page.js, ${name}.js), tools/tabletop-v2 (solids.js, emblems.js, mesher.js,
    // stage.js, style-tab.js, page-kit.js) and tools/flexi-v2/kit.js: edit those and run node tools/organize-v2/build.mjs. See docs/organize-v2.md.
    // The page layout, the viewport, the Color tool and the exports come from shared/generator-core.js.
    (function () {
      'use strict';
      var SOURCE = document.currentScript && document.currentScript.text, PAGE = '${name}';

      //#shapes (from here to #end also runs in the background builders, see mesher.js: nothing in it may touch the page)
${[kit(), shared('solids.js'), shared('emblems.js'), own('kit.js'), own('letters.js'), own('parts.js'), shapes.trimEnd(), shared('mesher.js')].join('\n')}
      //#end
${[shared('stage.js'), shared('style-tab.js'), shared('page-kit.js'), own('page.js'), page.trimEnd().replace(/^\n/, '')].join('\n')}
    })();
  </script>
  <script src="shared/export-utils.js"></script>
  <script src="shared/mesh-utils.js"></script>
  <script src="shared/sculpt.js"></script>
  <script src="shared/generator-core.js"></script>
</body>
</html>
`;
  writeFileSync(join(here, '..', '..', 'programs', name + '.html'), html);
  console.log('wrote programs/' + name + '.html (' + Math.round(html.length / 1024) + ' KB)');
}
function kit() { // the distance functions, marching cubes and Grid of the articulated kit, without its print-in-place joints and rig
  const t = readFileSync(join(here, '..', 'flexi-v2', 'kit.js'), 'utf8'), end = t.indexOf('      // ---- Print-in-place ball joint');
  if (end < 0) throw new Error('tools/flexi-v2/kit.js changed: joint section not found');
  return t.slice(0, end).trimEnd();
}
