#!/usr/bin/env node
// Builds data/public-printers.json from verified-us.mjs and verified-hand.json (the older, hand-placed listings).
// Coordinates and missing addresses come from data/us-libraries.json, so build that one first.
// Fails when a branch matches no library, so a listing is never placed by guesswork.
import fs from 'node:fs';
import { SYSTEMS, CHECKED } from './verified-us.mjs';

const at = p => new URL(p, import.meta.url);
const libs = JSON.parse(fs.readFileSync(at('../../data/us-libraries.json'), 'utf8')).rows;
const DROP = /\b(the|public|library|libraries|branch|regional|area|system|district|of|county|memorial|city|free|center|ideaLAB|makerspace|studio|studios|lab)\b/gi;
const words = t => new Set(t.replace(DROP, ' ').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean));
const plain = t => t.toLowerCase().replace(/\bsaint\b/g, 'st').replace(/[^a-z0-9]/g, '');
const number = a => (a.match(/^\d+/) || [''])[0];

function match(sys, branch) {
  const [name, city, address, hint] = branch;
  if (hint && hint.lat) return [[name, '', city, sys.state, '', hint.phone, hint.lat, hint.lng]];
  const inState = libs.filter(l => l[3] === sys.state);
  if (hint) return inState.filter(l => plain(l[0]) === plain(hint));
  if (address) {
    const zip = address.slice(-5);
    const same = inState.filter(l => number(l[1]) === number(address) && (l[4] === zip || plain(l[2]) === plain(city)));
    if (same.length) return same;
  }
  const want = words(name || sys.system);
  const score = l => { const have = words(l[0]); let n = 0; want.forEach(w => { if (have.has(w)) n++; }); return n / Math.max(1, want.size); };
  const near = inState.filter(l => plain(l[2]) === plain(city));
  const pool = near.length === 1 && !name ? near : near.filter(l => score(l) === 1);
  return pool;
}

const problems = [];
const out = JSON.parse(fs.readFileSync(at('verified-hand.json'), 'utf8'));
for (const sys of SYSTEMS) {
  for (const b of sys.branches) {
    const found = match(sys, b);
    const name = b[0] ? (b[0].includes(sys.system) ? b[0] : `${sys.system}, ${b[0]}`) : sys.system;
    if (found.length !== 1) {
      problems.push(`${sys.state} ${name} (${b[1]}): ${found.length ? found.map(l => `${l[0]} / ${l[1]}, ${l[2]}`).join(' | ') : 'no match'}`);
      continue;
    }
    const l = found[0];
    if (process.argv.includes('--list')) console.log(`${sys.state} ${name}  =>  ${l[0]}, ${l[1]}, ${l[2]} ${l[4]}`);
    out.push({
      name, city: b[1], region: sys.state, country: 'US', type: 'PUBLIC LIBRARY', lat: l[6], lng: l[7],
      address: b[2] || `${l[1]}, ${l[2]}, ${l[3]} ${l[4]}`, phone: l[5],
      equipment: sys.equipment, access: sys.access, how: sys.how, card: sys.card, free: sys.free, fee: sys.fee,
      ...(sys.status ? { status: sys.status } : {}),
      url: sys.url, source: sys.system, verifiedDate: CHECKED
    });
  }
}
if (problems.length) {
  console.error(`${problems.length} branches need a clearer name, town or address:\n` + problems.join('\n'));
  process.exit(1);
}
fs.writeFileSync(at('../../data/public-printers.json'), '[\n' + out.map(o => JSON.stringify(o)).join(',\n') + '\n]\n');
console.log(`${out.length} verified locations in ${new Set(out.filter(o => o.country === 'US').map(o => o.region)).size} of 51 (states and DC)`);
