#!/usr/bin/env node
// Builds the holiday generator pages: programs/<page>.html = page shell + kit + tools/holiday/<source>.js.
// Usage: node tools/holiday/build.mjs [source ...]     (no name: every page). See docs/holiday-kit.md.
// A source file has two parts split by a line "//#page": the shapes (they run in a background worker too) and the settings of the page.
// blend('name') and model('name') in the shapes pull in sculpts made in Blender (tools/holiday/blender, packed in blender/lib).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { css } from './themes.mjs';
import { PAGES } from './pages.mjs';

const here = dirname(fileURLToPath(import.meta.url)), read = (f) => readFileSync(join(here, f), 'utf8').trimEnd();
const want = process.argv.slice(2);
// From the flexi kit only the shapes, the grid and the rig are needed, not the joints and chains.
const kit = read('../flexi-v2/kit.js').replace(/ {6}\/\/ ---- Print-in-place ball joint[\s\S]*?(?= {6}\/\/ ---- Rig: bones)/, '').replace(/ {6}\/\/ ---- Chains of links[\s\S]*$/, '');
for (const [name, { theme, flat, file = name, libs = [], fonts, joints }] of Object.entries(PAGES)) {
  if ((want.length && !want.includes(name)) || !existsSync(join(here, name + '.js'))) continue;
  const [shapes, page] = read(name + '.js').split(/^\s*\/\/#page.*\n/m), code = page.match(/code: '([^']+)'/)[1], title = page.match(/title: (?:'([^']+)'|"([^"]+)")/).slice(1).find(Boolean);
  const maker = page.match(/^\s*\/\/#build (\w+)/m)?.[1] || page.match(/(?:\}|\)), (build\w+)\);?\s*$/m)?.[1];
  if (!maker) throw new Error(name + ': no build function named');
  const both = libs.map((l) => read(l + '.js').split(/^\s*\/\/#end-shapes.*\n/m)), source = [...both.map((b) => b[0]), shapes].join('\n'), sculpts = [...new Set([...source.matchAll(/(?:blend|model)\('([\w-]+)'/g)].map((m) => m[1]).concat([...source.matchAll(/\/\/#sculpts ([\w\- ]+)/g)].flatMap((m) => m[1].trim().split(/\s+/))))];
  const data = '      var BLEND = {' + sculpts.map((s) => `\n        '${s}': ${read('blender/lib/' + s + '.json')}`).join(',') + (sculpts.length ? '\n      ' : '') + '};';
  const paints = /var PAINTS = /.test(shapes) ? '' : '      var PAINTS = null;\n';
  const font = flat || fonts;
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${code} ${title} // Maker Makers</title>
  <link rel="stylesheet" href="shared/generator.css">
  <script src="../vendor/three/three.min.js"></script>
  <script src="../vendor/three/OrbitControls.js"></script>
${font ? '  <script src="shared/fonts-text.js"></script>\n' : ''}  <style>
${css(theme).replace(/^(?=.)/gm, '    ')}
  </style>
</head>
<body class="mm-gen mm-soft fest">
  <script>
    // ${title}. Generated from tools/holiday/${name}.js and the holiday kit: edit those and run node tools/holiday/build.mjs ${name}.
    // The page layout, the viewport, the Color tool and the exports come from shared/generator-core.js. See docs/holiday-kit.md.
    (function () {
      'use strict';
      var ${font ? '' : 'SOURCE = document.currentScript && document.currentScript.text, '}PAGE = '${file}', SCENE = '${theme}', FLAT = ${!!flat};

      //#shapes (from here to #end also runs in the background builders, see mesher.js: nothing in it may touch the page)
${data}
${paints}${flat && !fonts ? kit.replace(/ {6}\/\/ ---- Marching cubes[\s\S]*$/, '') : joints ? read('../flexi-v2/kit.js') : kit}
${read('common.js')}
${read('adapt.js')}
${flat || fonts ? read('flat.js') : ''}
${flat ? '' : read('solids.js')}
${source.trimEnd()}
      function make(p, draft) { return finish(${flat ? `(function () { var F = new Flat(THREE); ${maker}(p, F); return F.done(); })()` : maker + '(p, draft)'}, p); }
${read('../tabletop-v2/mesher.js').replace('function drawable(', 'function drawableCrisp(')}
      //#end
${read('../tabletop-v2/stage.js')}
${read('scenes.js')}
${read('../tabletop-v2/style-tab.js')}
${read('../tabletop-v2/page-kit.js')}
${read('page.js')}
${both.map((b) => b[1] || '').join('\n')}
${page.trimEnd()}
    })();
  </script>
  <script src="shared/export-utils.js"></script>
  <script src="shared/mesh-utils.js"></script>
  <script src="shared/sculpt.js"></script>
  <script src="shared/generator-core.js"></script>
</body>
</html>
`;
  writeFileSync(join(here, '..', '..', 'programs', file + '.html'), html);
  console.log('wrote programs/' + file + '.html ' + Math.round(html.length / 1024) + ' KB');
}
