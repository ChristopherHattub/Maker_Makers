#!/usr/bin/env node
// Builds the animal generator pages: programs/<name>.html = page shell + tools/flexi/flexi-lib.js
// + tools/animals/animal-kit.js + tools/animals/<name>.js
// Usage: node tools/animals/build.mjs [name ...]   (no names = all)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
// Only these two are still built here. The other animals moved to tools/animals-v2 (dress-up version);
// their first-version sources are kept in this folder for reference and are not built.
const ANIMALS = [
  ['flexi-snake', 'MM-080', 'Articulated Snake'],
  ['flexi-fish', 'MM-081', 'Flexi Fish'],
  ['bunny-sitter', 'MM-126', 'Bunny & Hare Sitter'],
  ['fox-wolf', 'MM-127', 'Fox & Wolf'],
  ['frog-toad', 'MM-125', 'Frog & Toad']
];
const lib = readFileSync(join(here, '..', 'flexi', 'flexi-lib.js'), 'utf8');
const kit = readFileSync(join(here, 'animal-kit.js'), 'utf8');
const want = process.argv.slice(2);
for (const [name, code, title] of ANIMALS) {
  if (want.length && !want.includes(name)) continue;
  const src = join(here, name + '.js');
  if (!existsSync(src)) { console.log('skip ' + name + ' (no source yet)'); continue; }
  const body = readFileSync(src, 'utf8');
  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${code} ${title} // Maker Makers</title>
  <link rel="stylesheet" href="shared/generator.css">
  <script src="../vendor/three/three.min.js"></script>
  <script src="../vendor/three/OrbitControls.js"></script>
</head>
<body class="mm-gen">
  <script>
    // ${title}: built from the shared animal kit (tools/animals/animal-kit.js on top of tools/flexi/flexi-lib.js)
    // and tools/animals/${name}.js. Rebuild with node tools/animals/build.mjs.
    // The page layout, the viewport, the Color tool and the exports come from shared/generator-core.js.
    (function () {
      'use strict';

${lib}
${kit}
${body}
    })();
  </script>
  <script src="shared/export-utils.js"></script>
  <script src="shared/mesh-utils.js"></script>
  <script src="shared/sculpt.js"></script>
  <script src="shared/generator-core.js"></script>
</body>
</html>
`;
  writeFileSync(join(root, 'programs', name + '.html'), html);
  console.log('wrote programs/' + name + '.html');
}
