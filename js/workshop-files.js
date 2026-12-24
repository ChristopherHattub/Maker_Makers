// Workshop files: STL import, STL / OBJ export and the autosave. Everything stays in this browser. See docs/workshop.md.

// ---------------------------------------------------------------- import

const WS_MAX_IMPORT = 250 * 1024 * 1024;

// Binary or ASCII STL -> flat triangle array. Triangles with broken numbers are left out.
function wsParseSTL(buf) {
  const dv = new DataView(buf), n = buf.byteLength >= 84 ? dv.getUint32(80, true) : 0;
  const start = new TextDecoder().decode(new Uint8Array(buf, 0, Math.min(400, buf.byteLength)));
  const ascii = /^\s*solid/.test(start) && /facet|endsolid/.test(start);
  let pos;
  if (!ascii && n > 0 && 84 + n * 50 <= buf.byteLength) {          // some programs add extra bytes at the end
    pos = new Float32Array(n * 9);
    for (let i = 0; i < n; i++) for (let j = 0; j < 9; j++) pos[i * 9 + j] = dv.getFloat32(84 + i * 50 + 12 + j * 4, true);
  } else {
    const txt = new TextDecoder().decode(buf), out = [], re = /vertex\s+(\S+)\s+(\S+)\s+(\S+)/g;
    let m; while ((m = re.exec(txt))) out.push(+m[1], +m[2], +m[3]);
    pos = new Float32Array(out.slice(0, out.length - out.length % 9));
  }
  let k = 0;
  for (let i = 0; i < pos.length; i += 9) {
    let ok = true;
    for (let j = 0; j < 9; j++) if (!isFinite(pos[i + j])) ok = false;
    if (ok) { if (k !== i) pos.copyWithin(k, i, i + 9); k += 9; }
  }
  return k === pos.length ? pos : pos.slice(0, k);
}

async function wsImportFiles(files) {
  const added = [];
  let note = null;
  for (const file of files) {
    if (!/\.stl$/i.test(file.name)) { note = { msg: file.name + ' is not an .stl file.' }; continue; }
    if (file.size > WS_MAX_IMPORT) { note = { msg: file.name + ' is too big to open here (over 250 MB).' }; continue; }
    wsToast('Opening ' + file.name + '…', null, 60000);
    try {
      const pos = wsParseSTL(await file.arrayBuffer());
      if (pos.length < 9) throw new Error('no triangles');
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const o = wsAddObject({ name: wsFreeName(file.name.replace(/\.stl$/i, '')), geo: wsCentre(g), color: 0xb0c4de });
      wsToBed(o); wsPlaceFree(o); added.push(o);
    } catch (err) { note = { msg: 'Could not read ' + file.name + '. It may be damaged or not a real STL.' }; }
  }
  if (added.length) {
    if (WS.mini) wsCloseMini();
    wsSelect(added); wsCommit(); wsFocus();
    const s = wsUnionBox(added).getSize(new THREE.Vector3()), big = Math.max(s.x, s.y, s.z);
    if (!note && added.length === 1 && big < 2) note = { msg: 'That model is tiny (' + big.toFixed(2) + ' mm). It may have been saved in metres.', act: { label: 'Make it 1000x bigger', fn: () => wsScaleBy(added, 1000) } };
    else if (!note && added.length === 1 && Math.max(s.x, s.y) > WS.bed) note = { msg: 'That model is bigger than the bed.', act: { label: 'Shrink to fit', fn: () => wsScaleBy(added, 0.95 * WS.bed / Math.max(s.x, s.y)) } };
    else if (!note) note = { msg: added.length === 1 ? 'Opened ' + added[0].name + '.' : 'Opened ' + added.length + ' files.' };
  }
  if (note) wsToast(note.msg, note.act, note.act ? 9000 : 4000);
}

// ---------------------------------------------------------------- export

function wsExportList() {
  const vis = WS.objs.filter(o => o.mesh.visible);
  if (!vis.length) wsToast(WS.objs.length ? 'Every shape is hidden, so there is nothing to save.' : 'Add a shape first.');
  return vis;
}

function wsFileBase(vis) {
  const slug = vis.length === 1 ? vis[0].name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) : '';
  return slug || 'workshop';
}

// Calls fn(ax, ay, az, bx, ...) for each triangle in bed coordinates, outward facing, skipping triangles with no area.
function wsEachTriangle(o, fn) {
  o.mesh.updateMatrixWorld(true);
  const m = o.mesh.matrixWorld, flip = m.determinant() < 0, p = o.geo.attributes.position, idx = o.geo.index, n = idx ? idx.count : p.count;
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  for (let i = 0; i + 2 < n; i += 3) {
    for (let j = 0; j < 3; j++) v[j].fromBufferAttribute(p, idx ? idx.getX(i + j) : i + j).applyMatrix4(m);
    if (!(e1.subVectors(v[1], v[0]).cross(e2.subVectors(v[2], v[0])).lengthSq() > 1e-16)) continue;
    const a = v[0], b = flip ? v[2] : v[1], c = flip ? v[1] : v[2];
    fn(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  }
}

function wsExport() {
  const vis = wsExportList();
  if (!vis.length) return;
  const max = vis.reduce((n, o) => n + Math.floor((o.geo.index ? o.geo.index.count : o.geo.attributes.position.count) / 3), 0);
  const buf = new ArrayBuffer(84 + max * 50), dv = new DataView(buf);
  new TextEncoder().encodeInto('MakerMakers Workshop', new Uint8Array(buf, 0, 80));
  let n = 0;
  vis.forEach(o => wsEachTriangle(o, (...t) => {
    const at = 84 + n * 50, ux = t[3] - t[0], uy = t[4] - t[1], uz = t[5] - t[2], wx = t[6] - t[0], wy = t[7] - t[1], wz = t[8] - t[2];
    const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx, l = Math.hypot(nx, ny, nz) || 1;
    dv.setFloat32(at, nx / l, true); dv.setFloat32(at + 4, ny / l, true); dv.setFloat32(at + 8, nz / l, true);
    for (let j = 0; j < 9; j++) dv.setFloat32(at + 12 + j * 4, t[j], true);
    n++;
  }));
  dv.setUint32(80, n, true);
  wsDownload(buf.slice(0, 84 + n * 50), wsFileBase(vis) + '.stl', vis);
}

// OBJ + MTL zip with colours: one usemtl group per colour (Bambu / Orca / Prusa offer to map them to filaments).
// Only colours, never print settings.
function wsExportObj() {
  const vis = wsExportList();
  if (!vis.length) return;
  const base = wsFileBase(vis), hex = c => c.toString(16).padStart(6, '0').toUpperCase();
  const faces = new Map(), verts = [];
  let off = 1;
  vis.forEach(o => {
    const c = hex(o.color), local = new Map();
    if (!faces.has(c)) faces.set(c, []);
    const out = faces.get(c);
    const vid = (x, y, z) => {
      const key = x.toFixed(4) + ' ' + y.toFixed(4) + ' ' + z.toFixed(4);
      let id = local.get(key);
      if (id === undefined) { id = off + local.size; local.set(key, id); verts.push('v ' + key); }
      return id;
    };
    wsEachTriangle(o, (ax, ay, az, bx, by, bz, cx, cy, cz) => {
      const a = vid(ax, ay, az), b = vid(bx, by, bz), d = vid(cx, cy, cz);
      if (a !== b && b !== d && a !== d) out.push('f ' + a + ' ' + b + ' ' + d);
    });
    off += local.size;
  });
  const obj = ['# Workshop - Maker Makers', 'mtllib ' + base + '.mtl', 'o workshop', verts.join('\n')];
  faces.forEach((f, c) => obj.push('g color_' + c, 'usemtl color_' + c, f.join('\n')));
  const mtl = ['# Maker Makers colors', ...[...faces.keys()].map(c => {
    const rgb = [0, 2, 4].map(k => (parseInt(c.slice(k, k + 2), 16) / 255).toFixed(4)).join(' ');
    return `newmtl color_${c}\nKa ${rgb}\nKd ${rgb}\nKs 0 0 0\nd 1\nillum 1\n`;
  })].join('\n');
  const enc = t => new TextEncoder().encode(t);
  wsDownload(wsZip([{ name: base + '.obj', data: enc(obj.join('\n') + '\n') }, { name: base + '.mtl', data: enc(mtl) }]), base + '-obj.zip', vis);
}

// Every download on the site goes through the consent prompt (confirmSiteDownload in js/app.js).
function wsDownload(data, name, vis) {
  confirmSiteDownload(() => {
    const url = URL.createObjectURL(new Blob([data], { type: 'application/octet-stream' }));
    const link = document.createElement('a'); link.href = url; link.download = name; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    const hidden = WS.objs.length - vis.length;
    wsToast(`Saved ${name} (${vis.length} shape${vis.length > 1 ? 's' : ''}${hidden ? ', ' + hidden + ' hidden left out' : ''}).`);
  });
}

// Minimal ZIP writer (store, no compression), enough for the .obj + .mtl package.
function wsZip(files) {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; table[n] = c >>> 0; }
  const crc32 = d => { let c = 0xffffffff; for (let i = 0; i < d.length; i++) c = table[(c ^ d[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const enc = new TextEncoder(), locals = [], centrals = [];
  let offset = 0;
  files.forEach(f => {
    const nb = enc.encode(f.name), crc = crc32(f.data), l = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46));
    l.setUint32(0, 0x04034b50, true); l.setUint16(4, 20, true); l.setUint16(6, 0x0800, true); l.setUint32(14, crc, true); l.setUint32(18, f.data.length, true); l.setUint32(22, f.data.length, true); l.setUint16(26, nb.length, true);
    locals.push(new Uint8Array(l.buffer), nb, f.data);
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint32(16, crc, true); c.setUint32(20, f.data.length, true); c.setUint32(24, f.data.length, true); c.setUint16(28, nb.length, true); c.setUint32(42, offset, true);
    centrals.push(new Uint8Array(c.buffer), nb);
    offset += 30 + nb.length + f.data.length;
  });
  const cs = centrals.reduce((n, x) => n + x.length, 0), end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, cs, true); end.setUint32(16, offset, true);
  const all = locals.concat(centrals, [new Uint8Array(end.buffer)]), out = new Uint8Array(all.reduce((n, x) => n + x.length, 0));
  let pos = 0; all.forEach(x => { out.set(x, pos); pos += x.length; });
  return out;
}

// ---------------------------------------------------------------- autosave

// Two places, both in this browser only: localStorage holds the list of shapes (small, written straight away), IndexedDB holds the
// triangles of shapes that cannot be rebuilt from the catalog (imported STLs, generator models, merged and cut shapes), keyed by `gid`.
const WS_SAVE_KEY = 'mm-workshop-v1';
const WS_DB = 'mm-workshop';
const wsStored = new Set();                       // geometry ids already written
let wsDbPromise = null;

function wsDb() {
  if (!wsDbPromise) wsDbPromise = new Promise((res, rej) => {
    const rq = indexedDB.open(WS_DB, 1);
    setTimeout(() => rej(new Error('storage timed out')), 4000);
    rq.onupgradeneeded = () => rq.result.createObjectStore('geo');
    rq.onsuccess = () => res(rq.result);
    rq.onerror = () => rej(rq.error);
  });
  return wsDbPromise;
}

function wsDbRun(mode, fn) {
  return wsDb().then(db => new Promise((res, rej) => {
    const tx = db.transaction('geo', mode), rq = fn(tx.objectStore('geo'));
    tx.oncomplete = () => res(rq && rq.result); tx.onerror = tx.onabort = () => rej(tx.error);
  }));
}

function wsGid(geo) {
  if (!geo.userData.gid) geo.userData.gid = Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
  return geo.userData.gid;
}

function wsSaveFailed() {
  if (WS.saveWarned) return;
  WS.saveWarned = true;
  wsToast('This browser could not keep all of your work. Save an STL before you close the page.', null, 9000);
}

function wsSave() {
  if (!WS.ready) return;                          // never write over the last scene before it has been read back
  try {
    const objs = wsSnapshot().map(({ geo, genState, ...rest }) => (rest.cat ? rest : { ...rest, gid: wsGid(geo) }));
    localStorage.setItem(WS_SAVE_KEY, JSON.stringify({ bed: WS.bed, step: WS.step, objs }));
  } catch (err) { wsSaveFailed(); }
  WS.objs.filter(o => !o.cat && !wsStored.has(wsGid(o.geo))).forEach(o => {
    const gid = wsGid(o.geo), ud = o.geo.userData;
    wsStored.add(gid);
    wsDbRun('readwrite', s => s.put({ pos: o.geo.attributes.position.array, off: ud.genOff ? ud.genOff.toArray() : null, parts: ud.genParts || null, state: o.genState }, gid))
      .catch(() => { wsStored.delete(gid); wsSaveFailed(); });
  });
}

// Puts the last scene back. Shapes that cannot be read are skipped, never the whole scene.
async function wsLoad() {
  let d = null, lost = 0;
  try { d = JSON.parse(localStorage.getItem(WS_SAVE_KEY) || 'null'); } catch (err) { /* storage blocked or damaged: start empty */ }
  if (!d || !Array.isArray(d.objs)) return;
  if (d.bed) WS.bed = d.bed;
  if (typeof d.step === 'number') WS.step = d.step;
  for (const s of d.objs) {
    try {
      const spec = { ...s };
      if (s.cat && !WS.cat[s.cat]) throw new Error('unknown shape');
      if (!s.cat) {
        const rec = await wsDbRun('readonly', st => st.get(s.gid)).catch(() => null);
        if (rec && rec.pos) {
          const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(rec.pos, 3));
          g.computeVertexNormals(); g.computeBoundingBox();
          g.userData = { gid: s.gid, genOff: rec.off ? new THREE.Vector3().fromArray(rec.off) : undefined, genParts: rec.parts || undefined };
          spec.geo = g; spec.genState = rec.state; wsStored.add(s.gid);
        } else if (s.gen && PROGRAMS.some(p => p.id === s.gen)) {     // triangles are gone, but its generator can make it again
          const m = await wsBuildGenerator(s.gen, s.genParams, null);
          spec.geo = wsGenGeometry(m.parts); spec.genState = m.state;
        } else throw new Error('missing model');
      }
      wsAddObject(spec);
    } catch (err) { lost++; }
  }
  const keep = new Set(d.objs.map(s => s.gid));
  wsDbRun('readwrite', st => { const rq = st.getAllKeys(); rq.onsuccess = () => rq.result.forEach(k => { if (!keep.has(k)) st.delete(k); }); return rq; }).catch(() => {});
  if (lost) wsToast(lost + (lost === 1 ? ' shape' : ' shapes') + ' from last time could not be brought back.', null, 6000);
}
