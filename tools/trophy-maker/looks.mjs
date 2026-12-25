// Writes the ready-made trophies to /tmp/trophy-cache/looks.json, so Blender can take their pictures (blender/bake.py looks).
import { writeFileSync } from 'fs';
import { load } from './node.mjs';
const A = load(), b64 = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
writeFileSync('/tmp/trophy-cache/looks.json', JSON.stringify(A.LOOKS.map((l) => { l.make(); return { id: l.id, slots: A.build().map((m) => [m.name, b64(m.P), b64(m.I)]) }; })));
console.log(A.LOOKS.length + ' trophies');
