#!/usr/bin/env node
// Builds the Fidgets & Clickers v2 pages: programs/<name>.html = page shell + the shared kits + the generator's own file.
// Usage: node tools/fidgets-v2/build.mjs [name]      The kit and the picture menu come from tools/tabletop-v2, home-v2 and flexi-v2.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), tools = join(here, '..');
const PAGES = [ // page, code, title, extra shape files. <page>.css, when there is one, follows theme.css
  ['gear-train', 'MM-044', 'Gear Train Spinner'],
  ['fidget-slider', 'MM-045', 'Fidget Slider'],
  ['spinner-ring', 'MM-046', 'Spinner Ring', ['ring-fonts']],
  ['spiral-tower', 'MM-047', 'Twisty Spiral Tower'],
  ['rattle-ball', 'MM-048', 'Rattle Ball Cage'],
  ['chain', 'MM-049', 'Chain-Link Fidget Chain'],
  ['flipper', 'MM-050', 'Flip-Flop Flipper'],
  ['fidget-spinner', 'MM-114', 'Fidget Spinner'],
  ['key-clicker', 'MM-010', 'Key Clicker', ['clicker.js', 'key-tops.js']],
  ['image-clicker', 'MM-012', 'Image Clicker', ['clicker.js']]
];
const read = (f) => readFileSync(join(tools, f), 'utf8').trimEnd();
const part = (f, from, to) => { // a piece of another kit's file, so that it is not copied by hand
  const t = read(f), a = from ? t.indexOf(from) : 0, b = to ? t.indexOf(to) : t.length;
  if (a < 0 || b < 0) throw new Error('tools/' + f + ' changed: section not found');
  return t.slice(a, b).trimEnd();
};
const lib = (f) => f === 'ring-fonts'
  ? '      // Outline fonts, copied from programs/shared/fonts-ring.js so that the background builders have them (SIL OFL 1.1, tools/text-fonts/licenses).\n' + readFileSync(join(tools, '..', 'programs', 'shared', 'fonts-ring.js'), 'utf8').trimEnd()
  : read('fidgets-v2/' + f);
for (const [name, code, title, libs = []] of PAGES) {
  if (process.argv[2] && process.argv[2] !== name) continue;
  if (!existsSync(join(here, name + '.js'))) { console.log('no ' + name + '.js yet'); continue; }
  const [shapes, page] = read('fidgets-v2/' + name + '.js').split('//#page');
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
${(read('fidgets-v2/theme.css') + (existsSync(join(here, name + '.css')) ? '\n' + read('fidgets-v2/' + name + '.css') : '')).replace(/^(?=.)/gm, '    ')}
  </style>
</head>
<body class="mm-gen mm-soft playroom">
  <script>
    // ${title}. Generated from tools/fidgets-v2 (toys.js, figures.js, playroom.js, ${name}.js), tools/tabletop-v2, tools/home-v2 and
    // tools/flexi-v2/kit.js: edit those and run node tools/fidgets-v2/build.mjs. See docs/fidgets-v2.md.
    // The page layout, the viewport, the Color tool and the exports come from shared/generator-core.js.
    (function () {
      'use strict';
      var SOURCE = document.currentScript && document.currentScript.text, PAGE = '${name}';

      //#shapes (from here to #end also runs in the background builders, see mesher.js: nothing in it may touch the page)
${[part('flexi-v2/kit.js', '', '      // ---- Print-in-place ball joint'), read('tabletop-v2/solids.js'), read('tabletop-v2/emblems.js'), read('home-v2/plates.js'), read('fidgets-v2/toys.js'), read('fidgets-v2/figures.js'), ...libs.map(lib), shapes.trimEnd(), read('tabletop-v2/mesher.js')].join('\n')}
      //#end
${[read('tabletop-v2/stage.js'), read('fidgets-v2/playroom.js'), part('home-v2/room.js', '      function showOnly('), read('tabletop-v2/style-tab.js'), read('tabletop-v2/page-kit.js'), page.trimEnd().replace(/^\n/, '')].join('\n')}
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
