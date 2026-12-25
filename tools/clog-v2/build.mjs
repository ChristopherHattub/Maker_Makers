#!/usr/bin/env node
// Builds the clog pages: programs/<name>.html = page shell + the shared kits + the Blender models + the generator's own file.
// Usage: node tools/clog-v2/build.mjs [name]      Models: python3 tools/clog-v2/blender/bake.py, then `bake.py pack`.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), tools = join(here, '..');
const PAGES = [ // page, code, title, models
  ['clog-faceplate-maker', 'MM-162', 'Clog Faceplate Maker', 'plate'],
  ['clog-charm-maker', 'MM-189', 'Clog Charm Maker', 'charm']
];
const read = (f) => readFileSync(join(tools, f), 'utf8').trimEnd();
for (const [name, code, title, models] of PAGES) {
  if (process.argv[2] && process.argv[2] !== name) continue;
  const [shapes, page] = read('clog-v2/' + name + '.js').split('//#page');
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
${read('clog-v2/theme.css').replace(/^(?=.)/gm, '    ')}
  </style>
</head>
<body class="mm-gen mm-soft clogshop">
  <script>
    // ${title}. Generated from tools/clog-v2 (clog.js, shop.js, ${name}.js and the Blender models in blender/), tools/home-v2/room.js, tools/tabletop-v2 (solids.js,
    // mesher.js, stage.js, style-tab.js, page-kit.js) and tools/flexi-v2/kit.js: edit those and run node tools/clog-v2/build.mjs. See docs/clog-v2.md.
    // The page layout, the viewport, the Color tool and the exports come from shared/generator-core.js.
    (function () {
      'use strict';
      var SOURCE = document.currentScript && document.currentScript.text, PAGE = '${name}';

      //#shapes (from here to #end also runs in the background builders, see mesher.js: nothing in it may touch the page)
${[kit(), read('tabletop-v2/solids.js')].join('\n')}
      // The Blender models (tools/clog-v2/models-${models}.json)
      var MODELS = ${read('clog-v2/models-' + models + '.json')};
      var SHOE = ${read('clog-v2/models-shoe.json')};
${[read('clog-v2/clog.js'), shapes.trimEnd(), read('tabletop-v2/mesher.js')].join('\n')}
      //#end
${[read('tabletop-v2/stage.js'), read('tabletop-v2/style-tab.js'), read('tabletop-v2/page-kit.js'), helpers(), read('clog-v2/shop.js'), page.trimEnd().replace(/^\n/, '')].join('\n')}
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
function kit() { // the distance functions, marching cubes and Grid of the flexi kit, without its print-in-place joints and rig
  const t = read('flexi-v2/kit.js'), end = t.indexOf('      // ---- Print-in-place ball joint');
  if (end < 0) throw new Error('tools/flexi-v2/kit.js changed: joint section not found');
  return t.slice(0, end).trimEnd();
}
function helpers() { // showOnly and wordsBox of the Home & Decor room, without its table
  const t = read('home-v2/room.js'), from = t.indexOf('      function showOnly(');
  if (from < 0) throw new Error('tools/home-v2/room.js changed: showOnly not found');
  return t.slice(from);
}
