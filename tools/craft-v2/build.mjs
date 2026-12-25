#!/usr/bin/env node
// Builds the Art & Craft v2 pages: programs/<name>.html = page shell + the shared kits + the generator's own file.
// Usage: node tools/craft-v2/build.mjs [name]      The kits come from tools/tabletop-v2, tools/home-v2 and tools/flexi-v2.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const tools = join(dirname(fileURLToPath(import.meta.url)), '..');
const PAGES = [ // page, code, title
  ['pottery-wheel', 'MM-015', 'Pottery Wheel'],
  ['self-watering-planter', 'MM-118', 'Self-Watering Planter'],
  ['spirograph-plate', 'MM-134', 'Spirograph Art Plate'],
  ['mandala-coaster', 'MM-135', 'Mandala Coaster'],
  ['lithophane-maker', 'MM-152', 'Lithophane Maker'],
  ['cookie-cutter', 'MM-153', 'Cookie Cutter Maker']
];
const read = (f) => readFileSync(join(tools, f), 'utf8').trimEnd();
for (const [name, code, title] of PAGES) {
  if (process.argv[2] && process.argv[2] !== name) continue;
  const [shapes, page] = read('craft-v2/' + name + '.js').split('//#page');
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${code} ${title} // Maker Makers</title>
  <link rel="stylesheet" href="shared/generator.css">
  <script src="../vendor/three/three.min.js"></script>
  <script src="../vendor/three/OrbitControls.js"></script>
  <style>
${read('craft-v2/theme.css').replace(/^(?=.)/gm, '    ')}
  </style>
</head>
<body class="mm-gen mm-soft craftroom">
  <script>
    // ${title}. Generated from tools/craft-v2 (drawings.js, friends.js, craft.js, ${name}.js), tools/home-v2 (plates.js, room.js), tools/tabletop-v2
    // and tools/flexi-v2/kit.js: edit those and run node tools/craft-v2/build.mjs. See docs/craft-v2.md.
    // The page layout, the viewport, the Color tool and the exports come from shared/generator-core.js.
    (function () {
      'use strict';
      var SOURCE = document.currentScript && document.currentScript.text, PAGE = '${name}';

      //#shapes (from here to #end also runs in the background builders, see mesher.js: nothing in it may touch the page)
${[kit(), read('tabletop-v2/solids.js'), read('tabletop-v2/emblems.js'), read('home-v2/plates.js'), read('craft-v2/drawings.js'), ...(shapes.includes('befriend(') ? [read('craft-v2/friends.js')] : []), shapes.trimEnd(), read('tabletop-v2/mesher.js')].join('\n')}
      //#end
${[read('tabletop-v2/stage.js'), read('home-v2/room.js'), read('tabletop-v2/style-tab.js'), read('tabletop-v2/page-kit.js'), read('craft-v2/craft.js'), page.trimEnd().replace(/^\n/, '')].join('\n')}
    })();
  </script>
  <script src="shared/export-utils.js"></script>
  <script src="shared/mesh-utils.js"></script>
  <script src="shared/sculpt.js"></script>
  <script src="shared/generator-core.js"></script>
</body>
</html>
`;
  writeFileSync(join(tools, '..', 'programs', name + '.html'), html);
  console.log('wrote programs/' + name + '.html (' + Math.round(html.length / 1024) + ' KB)');
}
function kit() { // the distance functions, marching cubes and Grid of the articulated kit, without its print-in-place joints and rig
  const t = read('flexi-v2/kit.js'), end = t.indexOf('      // ---- Print-in-place ball joint');
  if (end < 0) throw new Error('tools/flexi-v2/kit.js changed: joint section not found');
  return t.slice(0, end).trimEnd();
}
