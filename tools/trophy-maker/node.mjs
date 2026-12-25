// The Trophy Maker's model code (no page, no 3D view) for node scripts: import { load } from './node.mjs'.
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
const here = dirname(fileURLToPath(import.meta.url)), read = (f) => readFileSync(join(here, f), 'utf8');
export function load() {
  const win = {};
  new Function('window', read('../../programs/shared/models-trophy.js'))(win);
  return new Function('window', read('../../programs/shared/fonts-text.js') + '\nvar PI = Math.PI, TAU = PI * 2;\n' + ['lettering', 'model', 'looks'].map((f) => read('src/' + f + '.js')).join('\n') +
    '\nreturn { LOOKS, PARTS, autoPlace, build, check, make, size, settle, remove, shapeOf, snapshot, restore, items: () => items, clear: () => { items = []; } };')(win);
}
