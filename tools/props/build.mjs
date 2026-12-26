#!/usr/bin/env node
// Builds programs/prop-maker.html = page shell + the shared kits + the props, and js/workshop-props.js, the list of props for the Workshop's Items set.
// Usage: node tools/props/build.mjs      Models: python3 tools/props/blender/bake.py      Pictures: node tools/props/cards.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const tools = join(dirname(fileURLToPath(import.meta.url)), '..'), root = join(tools, '..');
const read = (f) => readFileSync(join(tools, f), 'utf8').trimEnd();
const swap = (text, a, b) => { if (!text.includes(a)) throw new Error('not found: ' + a); return text.replace(a, () => b); };
const kit = (() => { const t = read('flexi-v2/kit.js'), end = t.indexOf('      // ---- Print-in-place ball joint'); if (end < 0) throw new Error('tools/flexi-v2/kit.js changed'); return t.slice(0, end).trimEnd(); })();
const items = ['food', 'hats', 'quest', 'nature', 'home', 'tech', 'house', 'snack', 'sport', 'ride', 'wild'].map((n) => read('props/items-' + n + '.js')).join('\n');
// The background builders run from a blob, so they are told where the models are.
const mesher = swap(read('tabletop-v2/mesher.js'), `new Blob(["'use strict';\\n" + `, `new Blob(["'use strict';\\nvar PROP_BASE = " + JSON.stringify(PROP_BASE) + ";\\n" + `);
const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>MM-203 Prop Maker // Maker Makers</title>
  <link rel="stylesheet" href="shared/generator.css">
  <script src="../vendor/three/three.min.js"></script>
  <script src="../vendor/three/OrbitControls.js"></script>
  <style>
${read('props/theme.css').replace(/^(?=.)/gm, '    ')}
  </style>
</head>
<body class="mm-gen mm-soft propshop">
  <script>
    // Prop Maker. Generated from tools/props (prop-kit.js, items-*.js, props-tab.js, page.js), tools/tabletop-v2 (solids.js, mesher.js, stage.js, page-kit.js)
    // and tools/flexi-v2/kit.js: edit those and run node tools/props/build.mjs. See docs/prop-maker.md. The Blender models are in shared/props/, one file per
    // prop. The page layout, the viewport, the Color tool and the exports come from shared/generator-core.js.
    (function () {
      'use strict';
      var SOURCE = document.currentScript && document.currentScript.text, PAGE = 'prop-maker', PROP_BASE = document.baseURI ? new URL('shared/props/', document.baseURI).href : '';

      //#shapes (from here to #end also runs in the background builders, see mesher.js: nothing in it may touch the page)
${[kit, read('tabletop-v2/solids.js'), read('props/prop-kit.js'), items, mesher].join('\n')}
      //#end
${[read('tabletop-v2/stage.js'), read('props/props-tab.js'), swap(read('tabletop-v2/page-kit.js'), 'lookOnly: o.lookOnly,', 'lookOnly: o.lookOnly, named: named,'), read('props/page.js')].join('\n')}
    })();
  </script>
  <script src="shared/export-utils.js"></script>
  <script src="shared/mesh-utils.js"></script>
  <script src="shared/sculpt.js"></script>
  <script src="shared/generator-core.js"></script>
</body>
</html>
`;
writeFileSync(join(root, 'programs/prop-maker.html'), html);
const list = new Function([kit, read('tabletop-v2/solids.js'), read('props/prop-kit.js'), items].join('\n') + '\nreturn ITEMS;')().map((o) => [o.id, o.name, o.set]);
writeFileSync(join(root, 'js/workshop-props.js'), `// The props in the Workshop's Items set: [id, name, set]. Written by tools/props/build.mjs, do not edit. Pictures: assets/prop-cards/items.webp, eight in a row.
const WS_PROPS = [
${list.map((l) => '  ' + JSON.stringify(l).replace(/"/g, "'").replace(/,/g, ', ')).join(',\n')}
];
`);
console.log('wrote programs/prop-maker.html (' + Math.round(html.length / 1024) + ' KB), ' + list.length + ' props');
