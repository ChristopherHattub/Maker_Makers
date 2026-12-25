#!/usr/bin/env node
// Builds programs/item-clicker.html = page shell + the articulated kit's distance functions + this folder's files. Usage: node tools/item-clicker/build.mjs
// See docs/item-clicker.md. parts.js comes from the CAD parts (bake.mjs), the pictures from cards.mjs.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), read = (f) => readFileSync(join(here, f), 'utf8').trimEnd();
const kit = read('../flexi-v2/kit.js'), end = kit.indexOf('      // ---- Print-in-place ball joint');
if (end < 0) throw new Error('tools/flexi-v2/kit.js changed: joint section not found');
const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>MM-163 Item Clicker // Maker Makers</title>
  <link rel="stylesheet" href="shared/generator.css">
  <script src="../vendor/three/three.min.js"></script>
  <script src="../vendor/three/OrbitControls.js"></script>
  <style>
${read('theme.css').replace(/^(?=.)/gm, '    ')}
  </style>
</head>
<body class="mm-gen mm-soft arcade">
  <script>
    // Item Clicker. Generated from tools/item-clicker (parts.js, shapes.js, stage.js, loadout.js, page.js), tools/flexi-v2/kit.js and
    // tools/tabletop-v2/mesher.js: edit those and run node tools/item-clicker/build.mjs. See docs/item-clicker.md.
    // The page layout, the viewport, the Color tool and the exports come from shared/generator-core.js.
    (function () {
      'use strict';
      var SOURCE = document.currentScript && document.currentScript.text, PAGE = 'item-clicker';

      //#shapes (from here to #end also runs in the background builders, see mesher.js: nothing in it may touch the page)
${[kit.slice(0, end).trimEnd(), read('parts.js'), read('shapes.js'), read('../tabletop-v2/mesher.js')].join('\n')}
      //#end
${['stage.js', 'loadout.js', 'page.js'].map(read).join('\n')}
    })();
  </script>
  <script src="shared/export-utils.js"></script>
  <script src="shared/mesh-utils.js"></script>
  <script src="shared/sculpt.js"></script>
  <script src="shared/generator-core.js"></script>
</body>
</html>
`;
writeFileSync(join(here, '..', '..', 'programs', 'item-clicker.html'), html);
console.log('wrote programs/item-clicker.html (' + Math.round(html.length / 1024) + ' KB)');
