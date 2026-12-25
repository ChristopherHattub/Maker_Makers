#!/usr/bin/env node
// Builds programs/bird-house.html from the files in this folder. The Blender parts are a separate step: python3 tools/bird-house/parts.py
// Usage: node tools/bird-house/build.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const read = (f) => (existsSync(join(here, f)) ? readFileSync(join(here, f), 'utf8') : '');
const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>MM-123 Bird House // Maker Makers</title>
  <link rel="stylesheet" href="shared/generator.css">
  <script src="../vendor/three/three.min.js"></script>
  <script src="../vendor/three/OrbitControls.js"></script>
  <script src="shared/parts-bird-house.js"></script>
  <style>
${read('theme.css').replace(/^(?=.)/gm, '    ')}  </style>
</head>
<body class="mm-gen mm-soft birdhouse">
  <script>
    // Bird House: a building game that makes a printable, click-together bird house. Generated from tools/bird-house
    // (shapes.js, house.js, assemble.js, balcony.js, catalog.js, game.js, stage.js, page.js): edit those and run node tools/bird-house/build.mjs. See docs/bird-house.md.
    (function () {
      'use strict';
${read('shapes.js')}
${read('house.js')}
${read('assemble.js')}
${read('balcony.js')}
${read('catalog.js')}
${read('game.js')}
${read('stage.js')}
${read('page.js')}
    })();
  </script>
  <script src="shared/export-utils.js"></script>
  <script src="shared/mesh-utils.js"></script>
  <script src="shared/sculpt.js"></script>
  <script src="shared/generator-core.js"></script>
</body>
</html>
`;
writeFileSync(join(here, '..', '..', 'programs', 'bird-house.html'), html);
console.log('wrote programs/bird-house.html, ' + Math.round(html.length / 1024) + ' KB');
