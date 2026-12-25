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
  const project = files.find(f => /\.workshop$/i.test(f.name)), picture = files.find(f => WS_PICTURE.test(f.name));
  if (project) { wsOpenProjectFile(project); return; }
  if (picture) { wsDraw(null, picture); return; }
  for (const file of files) {
    if (!/\.stl$/i.test(file.name)) { note = { msg: file.name + ' cannot be opened here. Try an STL, a picture or a project file.' }; continue; }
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
  const vis = WS.objs.filter(o => o.mesh.visible && !o.hole);
  if (!vis.length) wsToast(WS.objs.length ? 'There are only hidden shapes and holes, so there is nothing to save.' : 'Add a shape first.');
  return vis;
}

function wsFileBase(vis) {
  const slug = (vis.length === 1 ? vis[0].name : WS.project.name === WS_UNTITLED ? '' : WS.project.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  return slug || 'workshop';
}

// Calls fn(ax, ay, az, bx, ..., colour index) for each triangle in bed coordinates, outward facing, skipping triangles with no area.
// geo: which version of the shape, by default the one on screen (with its holes cut out).
function wsEachTriangle(o, fn, geo) {
  o.mesh.updateMatrixWorld(true);
  const src = geo || wsShown(o), ci = src.userData.ci, m = o.mesh.matrixWorld, flip = m.determinant() < 0, p = src.attributes.position, idx = src.index, n = idx ? idx.count : p.count;
  const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  for (let i = 0; i + 2 < n; i += 3) {
    for (let j = 0; j < 3; j++) v[j].fromBufferAttribute(p, idx ? idx.getX(i + j) : i + j).applyMatrix4(m);
    if (!(e1.subVectors(v[1], v[0]).cross(e2.subVectors(v[2], v[0])).lengthSq() > 1e-16)) continue;
    const a = v[0], b = flip ? v[2] : v[1], c = flip ? v[1] : v[2];
    fn(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z, ci && o.pal ? ci[i / 3] : 0);
  }
}

async function wsExport() {
  await wsCutsDone();
  const vis = wsExportList();
  if (!vis.length) return;
  const max = vis.reduce((n, o) => n + Math.floor((g => (g.index ? g.index.count : g.attributes.position.count))(wsShown(o)) / 3), 0);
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
async function wsExportObj() {
  await wsCutsDone();
  const vis = wsExportList();
  if (!vis.length) return;
  const base = wsFileBase(vis), hex = c => c.toString(16).padStart(6, '0').toUpperCase();
  const faces = new Map(), verts = [];
  let off = 1;
  vis.forEach(o => {
    const local = new Map(), outs = wsColours(o).map(c => { if (!faces.has(hex(c))) faces.set(hex(c), []); return faces.get(hex(c)); });
    const vid = (x, y, z) => {
      const key = x.toFixed(4) + ' ' + y.toFixed(4) + ' ' + z.toFixed(4);
      let id = local.get(key);
      if (id === undefined) { id = off + local.size; local.set(key, id); verts.push('v ' + key); }
      return id;
    };
    wsEachTriangle(o, (ax, ay, az, bx, by, bz, cx, cy, cz, k) => {
      const a = vid(ax, ay, az), b = vid(bx, by, bz), d = vid(cx, cy, cz);
      if (a !== b && b !== d && a !== d) (outs[k] || outs[0]).push('f ' + a + ' ' + b + ' ' + d);
    });
    off += local.size;
  });
  const obj = ['# Workshop - Maker Makers', 'mtllib ' + base + '.mtl', 'o workshop', verts.join('\n')];
  faces.forEach((f, c) => { if (!f.length) faces.delete(c); });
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
    const hidden = WS.objs.filter(o => o.hidden && !o.hole).length;
    wsToast(vis ? `Saved ${name} (${vis.length} shape${vis.length > 1 ? 's' : ''}${hidden ? ', ' + hidden + ' hidden left out' : ''}).` : `Saved ${name}.`);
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

// ---------------------------------------------------------------- autosave and projects

// Everything is kept in this browser only. localStorage holds the open project's list of shapes (small, written straight away). IndexedDB
// holds the triangles of shapes that cannot be rebuilt from the catalog (opened STLs, generator models, merged and cut shapes), keyed by
// `gid`, and a copy of every project's list.
const WS_SAVE_KEY = 'mm-workshop-v1';
const WS_DB = 'mm-workshop';
const WS_UNTITLED = 'Untitled';
const wsStored = new Set();                       // geometry ids already written
let wsDbPromise = null;

const wsNewId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);

function wsDb() {
  if (!wsDbPromise) wsDbPromise = new Promise((res, rej) => {
    const rq = indexedDB.open(WS_DB, 1);
    setTimeout(() => rej(new Error('storage timed out')), 4000);
    rq.onupgradeneeded = () => { rq.result.createObjectStore('geo'); rq.result.createObjectStore('projects', { keyPath: 'id' }); };
    rq.onsuccess = () => res(rq.result);
    rq.onerror = () => rej(rq.error);
  });
  return wsDbPromise;
}

function wsDbRun(store, mode, fn) {
  return wsDb().then(db => new Promise((res, rej) => {
    const tx = db.transaction(store, mode), rq = fn(tx.objectStore(store));
    tx.oncomplete = () => res(rq && rq.result); tx.onerror = tx.onabort = () => rej(tx.error);
  }));
}

function wsGid(geo) {
  if (!geo.userData.gid) geo.userData.gid = wsNewId();
  return geo.userData.gid;
}

function wsSaveFailed() {
  if (WS.saveWarned) return;
  WS.saveWarned = true;
  wsToast('This browser could not keep all of your work. Save a project file before you close the page.', null, 9000);
}

// The open project as plain data. Extras a generator needs (stamps, paint) can be large, so they are stored with the triangles.
function wsProjectData() {
  const objs = wsSnapshot().map(({ geo, genState, paints, ...rest }) => (rest.cat ? rest : { ...rest, gid: wsGid(geo) }));
  return { v: 2, id: WS.project.id, name: WS.project.name, bed: WS.bed, step: WS.step, objs };
}
const wsGeoRecord = o => { const u = o.geo.userData; return { pos: o.geo.attributes.position.array, ci: u.ci || null, off: u.genOff ? u.genOff.toArray() : null, parts: u.genParts || null, pal: u.pal || null, state: o.genState, paints: o.paints }; };

function wsSave() {
  if (!WS.ready || WS.repeat) return;             // never write over the last scene before it has been read back
  let data;
  try { data = wsProjectData(); localStorage.setItem(WS_SAVE_KEY, JSON.stringify(data)); } catch (err) { wsSaveFailed(); }
  WS.objs.filter(o => !o.cat && !wsStored.has(wsGid(o.geo))).forEach(o => {
    const gid = wsGid(o.geo);
    wsStored.add(gid);
    wsDbRun('geo', 'readwrite', s => s.put(wsGeoRecord(o), gid)).catch(() => { wsStored.delete(gid); wsSaveFailed(); });
  });
  clearTimeout(WS.projT);
  if (data) WS.projT = setTimeout(() => wsKeepProject(data), 1200);
}

// Writes the project into the list. Empty projects are not kept.
function wsKeepProject(data) {
  clearTimeout(WS.projT);
  if (!data.objs.length && data.name === WS_UNTITLED) return Promise.resolve();
  const pic = data.id === WS.project.id && data.objs.length ? wsPicture() : null;
  return wsDbRun('projects', 'readwrite', s => s.put({ ...data, t: Date.now(), pic })).catch(() => {});
}

function wsPicture() {
  try {
    const c = document.createElement('canvas'), v = WS.r.domElement, k = Math.min(v.width, v.height);
    c.width = c.height = 120;
    const extras = [WS.tc, WS.selBox, WS.rulers, WS.marks].filter(x => x && x.visible);
    extras.forEach(x => { x.visible = false; }); WS.r.render(WS.scene, WS.cam); extras.forEach(x => { x.visible = true; });
    c.getContext('2d').drawImage(v, (v.width - k) / 2, (v.height - k) / 2, k, k, 0, 0, 120, 120);
    wsWake();
    return c.toDataURL('image/jpeg', 0.75);
  } catch (err) { return null; }
}

function wsGeoFromRecord(rec, gid) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(rec.pos, 3));
  g.computeVertexNormals(); g.computeBoundingBox();
  g.userData = { gid, ci: rec.ci || undefined, genOff: rec.off ? new THREE.Vector3().fromArray(rec.off) : undefined, genParts: rec.parts || undefined, pal: rec.pal || undefined };
  return g;
}

// Fills the empty scene from project data. geoOf(gid) resolves to a geometry record. Shapes that cannot be read are skipped, never the
// whole project. The data may come from a file, so every value is checked.
async function wsFill(d, geoOf) {
  let lost = 0;
  const num = (a, n) => Array.isArray(a) && a.length === n && a.every(Number.isFinite);
  if ([180, 220, 256, 300, 350].includes(d.bed)) WS.bed = d.bed;
  if ([0, 1, 5, 10].includes(d.step)) { WS.step = d.step; if (d.step) WS.lastStep = d.step; }
  WS.project = { id: typeof d.id === 'string' ? d.id : wsNewId(), name: String(d.name || WS_UNTITLED).slice(0, 60) };
  for (const s of d.objs) {
    try {
      if (!num(s.pos, 3) || !num(s.quat, 4) || !num(s.scale, 3)) throw new Error('bad place');
      const spec = { ...s, id: Number.isInteger(s.id) && s.id > 0 && !WS.objs.some(o => o.id === s.id) ? s.id : null, name: String(s.name || 'Shape').slice(0, 60), group: Number.isInteger(s.group) ? s.group : null,
        pal: Array.isArray(s.pal) && s.pal.every(Number.isInteger) ? s.pal : null };
      if (s.cat && !WS.cat[s.cat]) throw new Error('unknown shape');
      if (!s.cat) {
        const rec = await geoOf(s.gid).catch(() => null);
        if (rec && rec.pos && rec.pos.length >= 9) { spec.geo = wsGeoFromRecord(rec, s.gid); spec.genState = rec.state; spec.paints = rec.paints; }
        else if (s.gen && PROGRAMS.some(p => p.id === s.gen)) {      // triangles are gone, but its generator can make it again
          const m = await wsBuildGenerator(s.gen, s.genParams, null);
          spec.geo = wsGenGeometry(m.parts); spec.genState = m.state;
        } else throw new Error('missing model');
      }
      wsAddObject(spec);
    } catch (err) { lost++; }
  }
  if (lost) wsToast(lost + (lost === 1 ? ' shape' : ' shapes') + ' could not be brought back.', null, 6000);
}
const wsStoredGeo = gid => wsDbRun('geo', 'readonly', s => s.get(gid)).then(rec => { if (rec) wsStored.add(gid); return rec; });

// Puts the last project back when the Workshop opens, and throws away triangles no project uses any more.
async function wsLoad() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(WS_SAVE_KEY) || 'null'); } catch (err) { /* storage blocked or damaged: start empty */ }
  WS.project = { id: wsNewId(), name: WS_UNTITLED };
  if (d && Array.isArray(d.objs)) await wsFill(d, wsStoredGeo);
  try {
    const keep = new Set(((d && d.objs) || []).map(s => s.gid));
    (await wsDbRun('projects', 'readonly', s => s.getAll())).forEach(p => p.objs.forEach(s => keep.add(s.gid)));
    wsDbRun('geo', 'readwrite', s => { const rq = s.getAllKeys(); rq.onsuccess = () => rq.result.forEach(k => { if (!keep.has(k)) s.delete(k); }); return rq; }).catch(() => {});
  } catch (err) { /* storage unavailable */ }
}

// Leaves the open project (it stays in the list) and shows another one, or an empty one.
async function wsSwitchProject(d, geoOf) {
  wsCloseMini();
  if (WS.ready) await wsKeepProject(wsProjectData());
  WS.ready = false;
  WS.objs.slice().forEach(wsRemove); WS.sel = []; WS.multi = false;
  if (d) await wsFill(d, geoOf); else WS.project = { id: wsNewId(), name: WS_UNTITLED };
  WS.ready = true; WS.hist = []; WS.hi = -1;
  wsBuildBed(); wsSelect([]); wsCommit(); wsView('iso');
  wsProjectName();
}

function wsProjectName() { wsById('ws-project').querySelector('span').textContent = WS.project.name; }

async function wsProjects() {
  if (document.getElementById('ws-projects')) return;
  wsCloseMini();
  await wsKeepProject(wsProjectData());
  let all = [];
  try { all = (await wsDbRun('projects', 'readonly', s => s.getAll())).sort((a, b) => b.t - a.t); } catch (err) { /* storage blocked: only the open one */ }
  const m = document.createElement('div');
  m.className = 'site-modal ws-app-modal'; m.id = 'ws-projects'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Projects');
  const date = t => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  const row = p => `<li data-id="${escapeHTML(p.id)}"><button data-do="open">${p.pic && /^data:image\/jpeg;base64,[\w+/=]+$/.test(p.pic) ? `<img src="${p.pic}" alt="">` : '<i></i>'}<span><b>${escapeHTML(p.name)}</b><small>${p.objs.length} ${p.objs.length === 1 ? 'shape' : 'shapes'}, ${date(p.t)}</small></span></button><button data-do="delete" title="Delete" aria-label="Delete ${escapeHTML(p.name)}">${wsIcon('trash')}</button></li>`;
  const others = () => all.filter(p => p.id !== WS.project.id);
  const draw = () => {
    m.innerHTML = `<div class="site-modal-box ws-projects"><h2>Projects</h2>
      <label>This project <input type="text" class="bp-input" maxlength="60" value="${escapeHTML(WS.project.name)}"></label>
      <div class="ws-proj-acts"><button class="btn" data-do="new">New project</button><button class="btn" data-do="file">Open a file</button><button class="btn" data-do="save">Save as a file</button></div>
      ${others().length ? `<h3>Other projects</h3><ul>${others().map(row).join('')}</ul>` : ''}
      <p class="ws-note">Projects are kept in this browser on this device. Save one as a file to move it to another computer or to keep a backup.</p>
      <div class="site-modal-actions"><button class="btn btn-primary" data-do="close">Close</button></div></div>`;
  };
  const close = () => { document.removeEventListener('keydown', key, true); m.remove(); };
  const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  document.addEventListener('keydown', key, true);
  m.addEventListener('input', e => { if (e.target.type === 'text') { WS.project.name = e.target.value.trim() || WS_UNTITLED; wsProjectName(); wsSave(); } });
  m.addEventListener('click', async e => {
    if (e.target === m) { close(); return; }
    const b = e.target.closest('[data-do]'), li = e.target.closest('li');
    if (!b) return;
    const p = li && all.find(x => x.id === li.dataset.id), what = b.dataset.do;
    if (what === 'delete') {
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Delete?'; return; }           // a second press, so nothing goes by accident
      all = all.filter(x => x !== p); draw();
      wsDbRun('projects', 'readwrite', s => s.delete(p.id)).catch(() => {});
      return;
    }
    close();
    if (what === 'open') { await wsSwitchProject(p, wsStoredGeo); wsToast('Opened ' + p.name + '.'); }
    else if (what === 'new') { await wsSwitchProject(null); }
    else if (what === 'file') wsById('ws-file').click();
    else if (what === 'save') wsSaveProjectFile();
  });
  draw(); document.body.appendChild(m);
  m.querySelector('input').focus();
}

// A project file (.workshop) is a plain zip: project.json, plus for each stored model geo/<gid>.json and its triangles in geo/<gid>.bin.
function wsSaveProjectFile() {
  if (!WS.objs.length) { wsToast('Add a shape first.'); return; }
  const enc = v => new TextEncoder().encode(JSON.stringify(v)), files = [{ name: 'project.json', data: enc({ app: 'Maker Makers Workshop', ...wsProjectData() }) }], done = new Set();
  WS.objs.filter(o => !o.cat).forEach(o => {
    const gid = wsGid(o.geo), { pos, ci, ...rest } = wsGeoRecord(o);
    if (done.has(gid)) return;
    done.add(gid);
    files.push({ name: 'geo/' + gid + '.json', data: enc({ ...rest, ci: !!ci }) }, { name: 'geo/' + gid + '.bin', data: new Uint8Array(pos.buffer, pos.byteOffset, pos.byteLength) });
    if (ci) files.push({ name: 'geo/' + gid + '.col', data: ci });
  });
  const slug = WS.project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'project';
  wsDownload(wsZip(files), slug + '.workshop');
}

// Reads a zip made by wsZip (stored, not compressed) into { name: bytes }.
function wsUnzip(buf) {
  const dv = new DataView(buf), out = {};
  let at = 0;
  while (at + 30 <= buf.byteLength && dv.getUint32(at, true) === 0x04034b50) {
    const size = dv.getUint32(at + 18, true), n = dv.getUint16(at + 26, true), x = dv.getUint16(at + 28, true), from = at + 30 + n + x;
    if (dv.getUint16(at + 8, true) !== 0 || from + size > buf.byteLength) throw new Error('not one of our files');
    out[new TextDecoder().decode(new Uint8Array(buf, at + 30, n))] = buf.slice(from, from + size);
    at = from + size;
  }
  return out;
}

async function wsOpenProjectFile(file) {
  try {
    const z = wsUnzip(await file.arrayBuffer()), json = n => JSON.parse(new TextDecoder().decode(z[n])), d = json('project.json');
    if (!Array.isArray(d.objs)) throw new Error('no shapes');
    d.id = wsNewId();                                      // always a new entry in the list, never over an old one
    const gids = {};                                       // fresh ids too, so a file cannot replace stored models
    d.objs.forEach(s => { if (!s.cat && s.gid) s.gid = (gids[s.gid] = gids[s.gid] || { old: s.gid, now: wsNewId() }).now; });
    const back = Object.fromEntries(Object.values(gids).map(g => [g.now, g.old]));
    await wsSwitchProject(d, async gid => {
      const old = 'geo/' + back[gid], rec = json(old + '.json'), pos = new Float32Array(z[old + '.bin']);
      if (pos.length % 9 || !pos.every(Number.isFinite)) throw new Error('damaged model');
      return { ...rec, pos, ci: rec.ci ? new Uint8Array(z[old + '.col']) : null };
    });
    wsToast('Opened ' + WS.project.name + '.');
  } catch (err) { console.error(err); wsToast('Could not read ' + file.name + '. It is not a Workshop project, or it is damaged.', null, 6000); }
}
