#!/usr/bin/env node
// Builds the holiday generator pages that use the holiday kit: programs/<name>.html = page shell + kit + tools/holiday/<name>.js.
// Usage: node tools/holiday/build.mjs [name ...]     (no name: every page). See docs/holiday-kit.md.
// A source file has two parts split by a line "//#page": the shapes (solid models build them in a background worker) and the config.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), read = (f) => readFileSync(join(here, f), 'utf8').trimEnd();
export const SOLID = ['spider', 'skull-sculptor', 'turkey-builder', 'cornucopia', 'acorn-pinecone-set', 'scarecrow-stacker', 'pumpkin-pie-slice', 'egg-decorator', 'bunny-builder', 'chick-hatcher',
  'flower-pot', 'egg-basket', 'confetti-cannon', 'pot-of-gold', 'leprechaun-hat'];
export const FLAT = ['leaf-press', 'conversation-hearts', 'valentines-card', 'gratitude-place-cards', 'candle-number', 'lucky-horseshoe', 'clover-chain', 'banner-letters', 'firework-burst', 'star-spangled-star'];
const want = process.argv.slice(2);
for (const name of SOLID.concat(FLAT)) {
  if ((want.length && !want.includes(name)) || !existsSync(join(here, name + '.js'))) continue;
  const flat = FLAT.includes(name), [shapes, page] = read(name + '.js').split(/^\s*\/\/#page.*\n/m), styled = /styles: \{/.test(page); // styled: has a Styles tab and the harvest theme
  const code = page.match(/code: '([^']+)'/)[1], title = page.match(/title: (?:'([^']+)'|"([^"]+)")/).slice(1).find(Boolean);
  // From the flexi kit only the shapes, the grid and the rig are needed, not the joints and chains.
  const kit = read('../flexi-v2/kit.js').replace(/ {6}\/\/ ---- Print-in-place ball joint[\s\S]*?(?= {6}\/\/ ---- Rig: bones)/, '').replace(/ {6}\/\/ ---- Chains of links[\s\S]*$/, '');
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${code} ${title} // Maker Makers</title>
  <link rel="stylesheet" href="shared/generator.css">
  <script src="../vendor/three/three.min.js"></script>
  <script src="../vendor/three/OrbitControls.js"></script>
${flat ? '  <script src="shared/fonts-text.js"></script>\n' : ''}${styled ? '  <style>\n' + read('theme.css').replace(/^(?=.)/gm, '    ') + '\n  </style>\n' : ''}</head>
<body class="mm-gen${styled ? ' mm-soft harvest' : ''}">
  <script>
    // ${title}. Generated from tools/holiday/${name}.js and the holiday kit: edit those and run node tools/holiday/build.mjs ${name}.
    // The page layout, the viewport, the Color tool and the exports come from shared/generator-core.js. See docs/holiday-kit.md.
    (function () {
      'use strict';
${flat ? `      var PAGE = '${name}';\n` : ''}${flat ? '' : `      var SOURCE = document.currentScript && document.currentScript.text, PAGE = '${name}';

      //#shapes (from here to #end also runs in the background builders, see mesher.js: nothing in it may touch the page)
`}${flat ? kit.replace(/ {6}\/\/ ---- Marching cubes[\s\S]*$/, '') : kit}
${read('common.js')}
${flat ? read('flat.js') : read('solids.js')}
${shapes.trimEnd()}
${flat ? '' : read('../flexi-v2/mesher.js') + '\n      //#end\n'}${read('page.js')}
${styled ? read('../tabletop-v2/style-tab.js') + '\n' + read('styles.js') + '\n' : ''}${page.trimEnd()}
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
  console.log('wrote programs/' + name + '.html ' + Math.round(html.length / 1024) + ' KB');
}
