#!/usr/bin/env node
// Packs the STL files exported from the CAD parts in cad/ into parts.js, which the page carries inside it.
// Usage: node tools/item-clicker/bake.mjs <folder with the STL files>   (only needed after the CAD parts change)
// A part is points on a 0.005 mm grid (Int16) and corner numbers (Uint16), both in base64.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PARTS = ['switch_seat', 'stem_snug', 'stem_socket', 'stem_loose', 'sleeve', 'sleeve_side', 'dial', 'gear', 'spinner', 'flower', 'joystick',
  'roller_frame', 'roller_wheel', 'slider_frame', 'slider_pad', 'bolt', 'nut', 'mx_housing', 'mx_stem'];
const from = process.argv[2], STEP = 0.005;
if (!from) { console.error('usage: bake.mjs <folder with the STL files>'); process.exit(2); }
const out = [];
for (const name of PARTS) {
  const b = readFileSync(join(from, name + '.stl')), n = b.readUInt32LE(80), ids = new Map(), pts = [], idx = [];
  for (let t = 0; t < n; t++) {
    const c = [0, 1, 2].map((k) => {
      const q = [0, 1, 2].map((a) => Math.round(b.readFloatLE(84 + t * 50 + 12 + k * 12 + a * 4) / STEP)), key = q.join();
      if (!ids.has(key)) { ids.set(key, ids.size); pts.push(...q); }
      return ids.get(key);
    });
    if (c[0] !== c[1] && c[1] !== c[2] && c[0] !== c[2]) idx.push(...c);
  }
  const edges = new Map();
  for (let i = 0; i < idx.length; i += 3) for (let k = 0; k < 3; k++) { const e = idx[i + k] + '>' + idx[i + (k + 1) % 3]; edges.set(e, (edges.get(e) || 0) + 1); }
  let bad = 0;
  for (const [e, c] of edges) if (c > 1 || !edges.has(e.split('>').reverse().join('>'))) bad++;
  if (bad || ids.size > 65535) { console.error(name + ': ' + bad + ' bad edges, ' + ids.size + ' points'); process.exitCode = 1; }
  out.push(`        ${name}: ['${Buffer.from(new Int16Array(pts).buffer).toString('base64')}',\n          '${Buffer.from(new Uint16Array(idx).buffer).toString('base64')}']`);
  console.log(name, idx.length / 3, 'triangles');
}
const text = `      // =======================================================================
      // CAD parts (made by tools/item-clicker/bake.mjs from tools/item-clicker/cad/, do not edit): the switch seat, the stem socket and
      // every fidget piece, exactly as they were checked for fit and movement in CAD. Z up, mm.
      // =======================================================================
      var BAKED = {
${out.join(',\n')}
      };
`;
writeFileSync(join(dirname(fileURLToPath(import.meta.url)), 'parts.js'), text);
console.log(Math.round(text.length / 1024) + ' KB');
