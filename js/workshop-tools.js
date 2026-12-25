// Workshop tools: colours on shapes, live holes, groups, lining up, repeating, exact sizes, print check. See docs/workshop.md.

// ---------------------------------------------------------------- background work

// Two workers from js/workshop-worker.js: one for combining, one for the print check, so a long check never delays a cut.
const wsWorkers = {};
let wsJobId = 0;

function wsWork(lane, kind, job, transfer) {
  if (wsWorkers[lane] === undefined) {
    try {
      const w = new Worker('js/workshop-worker.js'), wait = new Map();
      w.onmessage = e => { const p = wait.get(e.data.id); wait.delete(e.data.id); if (p) e.data.ok ? p.res(e.data.res) : p.rej(new Error(e.data.err)); };
      w.onerror = () => { wsWorkers[lane] = null; wait.forEach(p => p.rej(new Error('worker stopped'))); wait.clear(); };
      wsWorkers[lane] = { w, wait };
    } catch (err) { wsWorkers[lane] = null; }
  }
  const lw = wsWorkers[lane];
  if (!lw) return wsWorkOnPage(kind, job);
  return new Promise((res, rej) => { const id = ++wsJobId; lw.wait.set(id, { res, rej }); lw.w.postMessage({ id, kind, job }, transfer || []); });
}

// Without workers (very old browsers): the same code, on the page.
async function wsWorkOnPage(kind, job) {
  const load = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  if (!window.WS_WORK) await load('js/workshop-worker.js');
  if (kind !== 'solve' && !window.MM_PRINT_CHECK) await load('programs/shared/print-check.js');
  return WS_WORK[kind](job);
}

// ---------------------------------------------------------------- what a shape looks like: colours, holes, cuts

// o.geo is the whole shape. o.cut is the same shape with the holes that touch it taken out (rebuilt in the background).
// Coloured shapes have o.pal (a list of colours) and geo.userData.ci (for each triangle, an index into it).
const wsShown = o => (WS.mini && WS.mini.o === o ? o.geo : o.cut || o.geo);
const wsHex = c => '#' + c.toString(16).padStart(6, '0');

function wsShow(o) {
  const src = wsShown(o), m = o.mesh.material, ci = src.userData.ci, many = !!(o.pal && ci && !o.hole);
  if (many) {
    // Copies share triangles but not colours, so each coloured shape draws through its own light wrapper.
    const v = new THREE.BufferGeometry(), n = src.attributes.position.count, col = new Float32Array(n * 3), pal = o.pal.map(c => new THREE.Color(c));
    for (let i = 0; i < n; i++) { const c = pal[ci[(i / 3) | 0]] || pal[0]; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    v.setAttribute('position', src.attributes.position); v.setAttribute('normal', src.attributes.normal); v.setAttribute('color', new THREE.BufferAttribute(col, 3));
    v.boundingBox = src.boundingBox;
    if (o.mesh.geometry !== src && o.mesh.geometry !== o.geo) o.mesh.geometry.dispose();
    o.mesh.geometry = v;
  } else o.mesh.geometry = src;
  if (m.vertexColors !== many) { m.vertexColors = many; m.needsUpdate = true; }
  m.color.setHex(o.hole ? 0xff5a4d : many ? 0xffffff : o.color);
  m.transparent = o.hole; m.opacity = o.hole ? 0.4 : 1; m.depthWrite = !o.hole;
  o.mesh.renderOrder = o.hole ? 2 : 0;
  wsWake();
}

// All colours of a shape as numbers, and the one it mostly is.
const wsColours = o => (o.pal && o.geo.userData.ci ? o.pal : [o.color]);

function wsRecolour(o, i, c) {
  if (i === null) { o.pal = null; o.color = c; } else if (o.pal) { o.pal = o.pal.map((x, k) => (k === i ? c : x)); }
  wsShow(o);
}

// ---------------------------------------------------------------- live holes

// A hole cuts every solid it touches. A hole in a group cuts only its group.
const wsHolesFor = o => (o.hole || o.hidden ? [] : WS.objs.filter(h => h.hole && !h.hidden && (h.group || null) === (h.group ? o.group || null : null) && wsBox(h).intersectsBox(wsBox(o))));
const wsCutCache = new Map();                      // so undo and moving a shape together with its holes need no new work

function wsCutKey(o, holes) {
  const inv = new THREE.Matrix4().copy(o.mesh.matrixWorld).invert(), r = m => m.elements.map(v => (Math.round(v * 1e4) / 1e4 || 0)).join();
  // The scale of the shape matters for how fine the cut is, its place does not.
  return [o.geo.uuid, ...holes.map(h => h.geo.uuid + r(inv.clone().multiply(h.mesh.matrixWorld)))].join('|');
}

function wsTriangles(o, geo) {
  const pos = [], col = [];
  wsEachTriangle(o, (...t) => { for (let i = 0; i < 9; i++) pos.push(t[i]); col.push(t[9]); }, geo);
  return { pos: new Float32Array(pos), col: new Uint8Array(col) };
}

function wsRefreshCuts() {
  WS.objs.forEach(o => {
    if (WS.mini && WS.mini.o === o) return;
    const holes = wsHolesFor(o), key = holes.length ? wsCutKey(o, holes) : '';
    if (o.cutKey === key) return;
    o.cutKey = key;
    if (!key) { if (o.cut) { o.cut = null; wsShow(o); } return; }
    if (wsCutCache.has(key)) { o.cut = wsCutCache.get(key); wsShow(o); return; }
    const inv = new THREE.Matrix4().copy(o.mesh.matrixWorld).invert(), flip = o.mesh.matrixWorld.determinant() < 0;
    const parts = [wsTriangles(o, o.geo), ...holes.map(h => wsTriangles(h, h.geo))];
    WS.cuts = (WS.cuts || 0) + 1;
    const job = wsWork('solid', 'solve', { parts, ops: holes.map(() => 'subtract'), keep: 0 }, parts.map(p => p.pos.buffer)).then(r => {
      const g = new THREE.BufferGeometry(), p = r.pos;
      if (flip) for (let i = 0; i < p.length; i += 9) for (let k = 0; k < 3; k++) { const t = p[i + 3 + k]; p[i + 3 + k] = p[i + 6 + k]; p[i + 6 + k] = t; }
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.applyMatrix4(inv);
      g.computeVertexNormals(); g.computeBoundingBox();
      g.userData.ci = r.col;
      wsCutCache.set(key, g); if (wsCutCache.size > 40) wsCutCache.delete(wsCutCache.keys().next().value);
      if (o.cutKey === key && WS.objs.includes(o)) { o.cut = g; wsShow(o); }
    }).catch(err => {
      console.error(err);
      if (o.cutKey === key) { o.cut = null; wsShow(o); wsToast('The hole could not be cut out of ' + o.name + '. The shape may have gaps in its surface.', null, 6000); }
    }).finally(() => { WS.cuts--; wsCheckSoon(); });
    WS.cutting = Promise.all([WS.cutting, job]);
  });
}

// Saving waits for cuts that are still being made.
async function wsCutsDone() {
  if (WS.cuts) wsToast('Finishing the holes…', null, 60000);
  await WS.cutting;
}

function wsToggleHole() {
  const to = !WS.sel.every(o => o.hole);
  WS.sel.filter(o => !o.locked).forEach(o => { o.hole = to; wsShow(o); });
  wsCommit();
  if (to) wsToast(WS.objs.some(o => !o.hole && !o.hidden && wsHolesFor(o).length) ? 'It cuts every shape it touches. Move it any time.' : 'Now slide it into another shape to cut it.', null, 5000);
}

// ---------------------------------------------------------------- groups

const wsMembers = o => (o.group ? WS.objs.filter(x => x.group === o.group) : [o]);
const wsWithGroups = list => [...new Set(list.flatMap(wsMembers))];
// The selection as things that stay whole: single shapes and complete groups, in the order they were picked.
function wsUnits(list) {
  const out = [], seen = new Set();
  list.forEach(o => { const k = o.group || 'o' + o.id; if (!seen.has(k)) { seen.add(k); out.push(list.filter(x => (x.group || 'o' + x.id) === k)); } });
  return out;
}

function wsGroup() {
  if (WS.sel.length < 2) return;
  const g = Math.max(0, ...WS.objs.map(o => o.group || 0)) + 1;
  WS.sel.forEach(o => { o.group = g; });
  WS.multi = false;
  wsSelect(WS.sel); wsCommit();
  wsToast(WS.sel.some(o => o.hole) && WS.sel.some(o => !o.hole) ? 'Grouped. Holes in it now cut only this group.' : 'Grouped. They move, turn and copy as one.', null, 5000);
}
function wsUngroup() { WS.sel.forEach(o => { o.group = null; }); wsSelect(WS.sel); wsCommit(); }

// ---------------------------------------------------------------- stack, line up, lay flat

// how: "x:min", "x:mid", "x:max", "y:...", "z:..." or "stack". The first thing picked stays where it is.
function wsAlign(how) {
  const units = wsUnits(WS.sel);
  if (units.length < 2) return;
  const [axis, side] = how.split(':');
  let base = wsUnionBox(units[0]), stuck = 0;
  units.slice(1).forEach(u => {
    if (u.some(o => o.locked)) { stuck++; return; }
    const b = wsUnionBox(u), d = new THREE.Vector3();
    if (how === 'stack') { base.getCenter(d).sub(b.getCenter(new THREE.Vector3())); d.z = base.max.z - b.min.z; }
    else d[axis] = side === 'min' ? base.min[axis] - b.min[axis] : side === 'max' ? base.max[axis] - b.max[axis] : (base.min[axis] + base.max[axis] - b.min[axis] - b.max[axis]) / 2;
    if (axis === 'z') d.z = Math.max(d.z, -b.min.z);
    u.forEach(o => o.mesh.position.add(d));
    if (how === 'stack') base = wsUnionBox(u);
  });
  wsAttachGizmo(); wsCommit();
  if (stuck) wsToast('Locked shapes stayed where they were.');
}

function wsPickFace(on) {
  WS.pickFace = on;
  wsEl.app.classList.toggle('picking', !!on);
  wsRenderSide();
  if (on) { if (wsPhone()) wsSheet(''); wsToast((wsPhone() ? 'Tap' : 'Click') + ' the side that should lie on the bed.', { label: 'Cancel', fn: () => wsPickFace(false) }, 20000); }
}

function wsLayFlat(o, hit) {
  wsPickFace(false); wsById('ws-toast').classList.remove('show');
  if (!WS.sel.includes(o)) wsSelect([o]);
  const tx = wsTxBegin(WS.sel);
  if (!tx) return;
  const n = hit.face.normal.clone().applyMatrix3(new THREE.Matrix3().getNormalMatrix(o.mesh.matrixWorld)).normalize();
  if (o.mesh.matrixWorld.determinant() < 0) n.negate();
  if (n.dot(WS.cam.position.clone().sub(hit.point)) < 0) n.negate();      // the side you can see is the outside
  tx.onBed = true;
  wsTxTurn(tx, new THREE.Quaternion().setFromUnitVectors(n, new THREE.Vector3(0, 0, -1)));
  wsAttachGizmo(); wsCommit();
}

// ---------------------------------------------------------------- exact sizes

// "25", "25.4 mm", "1in", '1.5"' or "1/2in" -> millimetres, or NaN.
function wsParseSize(text) {
  const m = String(text).trim().toLowerCase().replace(',', '.').match(/^(\d*\.?\d+)(?:\s*\/\s*(\d+))?\s*(mm|cm|in|inch|inches|")?$/);
  if (!m) return NaN;
  return Number(m[1]) / (m[2] ? Number(m[2]) : 1) * ({ cm: 10, in: 25.4, inch: 25.4, inches: 25.4, '"': 25.4 }[m[3]] || 1);
}

function wsSetSize(axis, mm) {
  if (!(mm > 0)) { wsToast('Type a size such as 25, 2.5cm or 1/2in.'); wsInspectorValues(true); return; }
  if (mm < 0.4 || mm > 3000) { wsToast('Sizes go from 0.4 to 3000 mm.'); wsInspectorValues(true); return; }
  let ok = false;
  for (let i = 0; i < (WS.even ? 1 : 12); i++) {          // shapes at an odd angle need a few rounds to land on the number
    const tx = wsTxBegin(WS.sel);
    if (!tx) return;
    const s = tx.box.getSize(new THREE.Vector3()), k = mm / s[axis];
    if (Math.abs(k - 1) < 1e-5) { ok = true; break; }
    const f = WS.even ? new THREE.Vector3(k, k, k) : new THREE.Vector3(1, 1, 1);
    f[axis] = k;
    if (!wsTxScale(tx, f)) { wsToast('That size would make another side too small or too big.'); break; }
    ok = true;
  }
  wsAttachGizmo(); wsCheckBed();
  if (ok) wsCommit();
  wsInspectorValues(true);
}

function wsSetLift(mm) {
  const tx = wsTxBegin(WS.sel);
  if (!tx || !(mm >= 0 && mm <= 1000)) { wsInspectorValues(true); return; }
  wsTxMove(tx, new THREE.Vector3(0, 0, mm - tx.low));
  wsAttachGizmo(); wsCommit(); wsInspectorValues(true);
}

// Measuring lines with a number on each, shown while the Size tool is on. Tapping a number lets you type it.
function wsMeasure() {
  wsSelectionBox();
  const show = WS.ready && WS.mode === 'scale' && WS.sel.length && !WS.mini && !WS.repeat, box = wsById('ws-measure');
  if (!WS.rulers) {
    WS.rulers = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffd400 }));
    WS.rulers.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(54), 3)); WS.rulers.frustumCulled = false;
    WS.scene.add(WS.rulers);
  }
  WS.rulers.visible = !!show; box.hidden = !show;
  if (!show) return;
  const b = wsUnionBox(WS.sel), a = b.min, c = b.max, g = 5, t = 1.6;
  const rows = [['x', [a.x, a.y - g, a.z], [c.x, a.y - g, a.z], [0, t, 0]], ['y', [c.x + g, a.y, a.z], [c.x + g, c.y, a.z], [t, 0, 0]], ['z', [c.x + g, a.y - g, a.z], [c.x + g, a.y - g, c.z], [t, 0, 0]]], pts = [];
  WS.cam.updateMatrixWorld();
  const w = wsEl.stage.clientWidth, h = wsEl.stage.clientHeight;
  rows.forEach(([k, p, q, tick], i) => {
    pts.push(...p, ...q);
    [p, q].forEach(e => { pts.push(e[0] - tick[0], e[1] - tick[1], e[2], e[0] + tick[0], e[1] + tick[1], e[2]); });
    const el = box.children[i], v = new THREE.Vector3((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2).project(WS.cam), len = c[k] - a[k];
    el.textContent = wsMm(len);
    el.style.transform = `translate(-50%, -50%) translate(${((v.x + 1) / 2 * w).toFixed(1)}px, ${((1 - v.y) / 2 * h).toFixed(1)}px)`;
    el.style.visibility = v.z < 1 ? 'visible' : 'hidden';
  });
  WS.rulers.geometry.attributes.position.array.set(pts); WS.rulers.geometry.attributes.position.needsUpdate = true;
}
// A thin box round each picked thing. (Tinting the shape itself would show its colours wrong.)
function wsSelectionBox() {
  if (!WS.selBox) { WS.selBox = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x00e5ff })); WS.selBox.frustumCulled = false; WS.scene.add(WS.selBox); }
  const units = WS.ready && !WS.mini && !WS.repeat ? wsUnits(WS.sel.filter(o => o.mesh.visible)) : [], pts = [];
  WS.selBox.visible = units.length > 0;
  units.slice(0, 60).forEach(u => {
    const { min: a, max: b } = wsUnionBox(u).expandByScalar(0.4), at = i => [i & 1 ? b.x : a.x, i & 2 ? b.y : a.y, Math.max(0.02, i & 4 ? b.z : a.z)];
    [[0, 1], [1, 3], [3, 2], [2, 0], [4, 5], [5, 7], [7, 6], [6, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(e => pts.push(...at(e[0]), ...at(e[1])));
  });
  const key = pts.join();
  if (key === WS.selBox.userData.key) return;
  WS.selBox.userData.key = key;
  WS.selBox.geometry.dispose(); WS.selBox.geometry = new THREE.BufferGeometry(); WS.selBox.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
}
const wsMm = v => String(Math.round(v * 10) / 10);

// ---------------------------------------------------------------- repeat

// Copies in a row, a grid or a circle, shown live. The copies become real shapes on Done.
function wsRepeatStart() {
  const src = WS.sel.filter(o => !o.locked && !o.hidden);
  if (!src.length) return;
  const s = wsUnionBox(src).getSize(new THREE.Vector3());
  WS.multi = false;
  WS.repeat = { src, made: [], how: 'row', dir: 'x', n: 3, rows: 2, gap: 4, r: Math.max(20, Math.ceil(Math.max(s.x, s.y) * 1.2)), turn: true, size: s };
  WS.tc.detach();
  wsRepeatBuild(); wsRenderSide();
  if (wsPhone()) wsSheet('edit');
}

function wsRepeatPlaces(R) {
  const out = [], w = R.size.x + R.gap, d = R.size.y + R.gap;
  if (R.how === 'row') for (let i = 1; i < R.n; i++) out.push([R.dir === 'x' ? i * w : 0, R.dir === 'y' ? -i * d : 0, R.dir === 'z' ? i * (R.size.z + R.gap) : 0, 0]);
  else if (R.how === 'grid') { for (let j = 0; j < R.rows; j++) for (let i = 0; i < R.n; i++) if (i || j) out.push([i * w, -j * d, 0, 0]); }
  else for (let i = 1; i < R.n; i++) { const a = i * 2 * Math.PI / R.n; out.push([R.r * Math.sin(a), R.r * Math.cos(a) - R.r, 0, R.turn ? -a : 0]); }      // the original is the top of the circle
  return out;
}

function wsRepeatBuild() {
  const R = WS.repeat, places = wsRepeatPlaces(R), tris = R.src.reduce((n, o) => n + o.geo.attributes.position.count / 3, 0);
  R.made.forEach(wsRemove); R.made = [];
  R.tooMany = places.length * R.src.length > 300 || tris * places.length > 3e6;
  if (R.tooMany) { wsWake(); return; }
  const c = wsUnionBox(R.src).getCenter(new THREE.Vector3());
  let g = Math.max(0, ...WS.objs.map(o => o.group || 0));
  places.forEach(([x, y, z, a]) => {
    const ids = {}, q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), a);
    R.src.forEach(o => {
      if (o.group && !ids[o.group]) ids[o.group] = ++g;
      const k = wsAddObject({ ...wsSpec(o), id: null, name: wsFreeName(o.name), group: o.group ? ids[o.group] : null });
      k.mesh.position.sub(c).applyQuaternion(q).add(c).add(new THREE.Vector3(x, y, z)); k.mesh.quaternion.premultiply(q);
      k.cut = o.cut; wsShow(k);
      R.made.push(k);
    });
  });
  wsCheckBed();
}

function wsRepeatEnd(ok) {
  const R = WS.repeat;
  if (!R) return;
  WS.repeat = null;
  if (!ok) R.made.forEach(wsRemove);
  wsSelect(ok ? R.src.concat(R.made) : R.src); wsCommit();
  if (ok && R.made.length) wsToast('Made ' + R.made.length + (R.made.length === 1 ? ' copy.' : ' copies.'), wsUndoAct());
}

function wsRepeatHTML() {
  const R = WS.repeat, seg = (k, list) => `<div class="ws-seg ws-seg${list.length}">${list.map(([v, l]) => `<button data-a="rep:${k}=${v}" aria-pressed="${String(R[k]) === v}"><span>${l}</span></button>`).join('')}</div>`;
  const s = (k, label, min, max, step, unit) => wsSlider('data-rep="' + k + '"', { label, min, max, step, unit }, R[k]);
  return `<div class="ws-block"><h4>Repeat</h4>${seg('how', [['row', 'Row'], ['grid', 'Grid'], ['circle', 'Circle']])}
    ${R.how === 'row' ? seg('dir', [['x', 'Sideways'], ['y', 'Forward'], ['z', 'Up']]) : ''}
    ${s('n', R.how === 'grid' ? 'Across' : 'How many', 2, R.how === 'circle' ? 36 : 20, 1)}
    ${R.how === 'grid' ? s('rows', 'Rows', 1, 20, 1) : ''}
    ${R.how === 'circle' ? s('r', 'Circle size', 5, 120, 1, 'mm') + `<label class="ws-check"><input type="checkbox" data-rep="turn" ${R.turn ? 'checked' : ''}> Turn each one to face out</label>` : s('gap', 'Gap', 0, 50, 0.5, 'mm')}
    <p class="ws-note" id="ws-rep-note"></p>
    <div class="ws-two"><button class="ws-b ws-wide" data-a="repcancel"><span>Cancel</span></button><button class="ws-b ws-wide ws-go" data-a="repdone">${wsIcon('done')}<span>Done</span></button></div></div>`;
}

function wsRepeatSet(k, v) {
  const R = WS.repeat;
  R[k] = typeof R[k] === 'number' ? Number(v) : typeof R[k] === 'boolean' ? v === true || v === 'true' : v;
  wsRepeatBuild();
  const note = wsById('ws-rep-note');
  if (note) note.textContent = R.tooMany ? 'That is too many shapes to show. Use fewer copies.' : '';
}

// ---------------------------------------------------------------- print check

// The same check as the generators (programs/shared/print-check.js): floating parts, steep overhangs and thin walls.
const WS_CHECK_MAX = 500000;                       // triangles

function wsCheckSoon() {
  clearTimeout(WS.checkT);
  const chip = wsById('ws-check'), list = WS.objs.filter(o => o.mesh.visible && !o.hole);
  WS.checkSeq = (WS.checkSeq || 0) + 1;
  if (!WS.ready || !list.length) { chip.hidden = true; wsCheckOpen(false); return; }
  if (WS.mini || WS.repeat) { chip.hidden = true; wsCheckOpen(false); return; }      // called again when they finish
  chip.hidden = false;
  if (!chip.textContent.trim()) chip.querySelector('span').textContent = 'Checking…';
  if (WS.cuts) return;
  WS.checkT = setTimeout(wsCheckRun, 700);
}

async function wsCheckRun() {
  const seq = WS.checkSeq, list = WS.objs.filter(o => o.mesh.visible && !o.hole), chip = wsById('ws-check');
  const n = list.reduce((s, o) => s + wsShown(o).attributes.position.count / 3, 0);
  if (n > WS_CHECK_MAX) { wsCheckShow(null, 'Too detailed to check here'); return; }
  chip.dataset.state = 'busy'; chip.querySelector('span').textContent = 'Checking…';
  try {
    if (WS.checking) return;                       // one at a time: the newest runs when this one is back
    WS.checking = true;
    const all = list.map(o => wsTriangles(o).pos), pos = new Float32Array(all.reduce((s, p) => s + p.length, 0));
    let k = 0; all.forEach(p => { pos.set(p, k); k += p.length; });
    const r = await wsWork('check', 'check', { pos }, [pos.buffer]);
    WS.checking = false;
    if (seq !== WS.checkSeq) { wsCheckRun(); return; }
    wsCheckShow(r, r.skipped ? 'Too big to check here' : null);
  } catch (err) { console.error(err); WS.checking = false; chip.hidden = true; }
}

function wsCheckShow(r, why) {
  const chip = wsById('ws-check'), bad = r && !why && r.issues.some(i => i.severity === 'error'), warn = r && !why && r.issues.length;
  WS.check = why ? null : r;
  chip.dataset.state = why ? 'off' : bad ? 'bad' : warn ? 'warn' : 'ok';
  chip.querySelector('span').textContent = why || (bad ? 'Needs supports' : warn ? 'Print warning' : 'No supports needed');
  if (WS.checkOpen) wsCheckOpen(true);
}

// Shapes that hang in the air with nothing underneath them.
function wsFloating() {
  const vis = WS.objs.filter(o => o.mesh.visible && !o.hole);
  return wsUnits(vis).filter(u => { const b = wsUnionBox(u); return b.min.z > 0.05 && !u.some(o => o.locked) && !vis.some(x => !u.includes(x) && wsBox(x).expandByScalar(0.05).intersectsBox(b)); });
}

function wsCheckOpen(open) {
  const el = wsById('ws-check-list'), r = WS.check;
  WS.checkOpen = open; el.hidden = !open;
  wsById('ws-check').setAttribute('aria-expanded', String(!!open));
  if (WS.marks) { WS.scene.remove(WS.marks); WS.marks.children.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); WS.marks = null; }
  wsWake();
  if (!open) return;
  const names = { floating: 'Floating part', overhang: 'Overhang', thin: 'Thin wall' }, has = k => r && r.issues.some(i => i.kind === k);
  const fixes = [];
  if (has('floating') && wsFloating().length) fixes.push('<button data-a="fix:drop">Put it on the bed</button>');
  if (has('overhang') || has('floating')) fixes.push('<button data-a="fix:turn">Find a better side</button>');
  el.innerHTML = !r ? '<p class="ws-note">This scene is too big to check here. Your slicer can show where supports are needed.</p>'
    : !r.issues.length ? '<p>No floating parts, no overhang steeper than about 50° and no wall thinner than 0.8 mm.</p><p class="ws-note">This is an estimate, not a guarantee.</p>'
      : r.issues.map(i => `<p><b>${names[i.kind] || 'Check'}</b> ${escapeHTML(i.message)}</p>`).join('') + (fixes.length ? `<div class="ws-fixes">${fixes.join('')}</div>` : '') + '<p class="ws-note">Red dots show where. Supports in your slicer also help.</p>';
  if (r && r.spots.length) {
    WS.marks = new THREE.Group();
    r.spots.forEach(s => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(Math.max(1.2, Math.min(4, Math.sqrt(s.area) / 2.2)), 12, 8), new THREE.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: 0.55, depthTest: false }));
      m.position.set(s.x, s.y, s.z); m.renderOrder = 5; WS.marks.add(m);
    });
    WS.scene.add(WS.marks);
  }
}

async function wsFix(kind) {
  if (kind === 'drop') {
    wsFloating().forEach(u => { const low = wsUnionBox(u).min.z; u.forEach(o => { o.mesh.position.z -= low; }); });
    wsAttachGizmo(); wsCommit(); wsToast('Put on the bed.', wsUndoAct());
    return;
  }
  // Try six ways up for each thing on the bed and keep the one with the least overhang.
  const units = wsUnits(WS.objs.filter(o => o.mesh.visible && !o.hole)).filter(u => !u.some(o => o.locked)).slice(0, 8);
  const touching = units.some((u, i) => units.some((v, j) => j > i && wsUnionBox(u).intersectsBox(wsUnionBox(v))));
  const things = touching ? [units.flat()] : units, at = WS.hi;
  wsToast('Trying other sides…', null, 60000);
  wsEl.app.classList.add('busy');
  let turned = 0;
  try {
    for (const u of things) {
      const all = u.map(o => wsTriangles(o).pos), pos = new Float32Array(all.reduce((s, p) => s + p.length, 0));
      if (pos.length / 9 > 150000) continue;
      let k = 0; all.forEach(p => { pos.set(p, k); k += p.length; });
      const r = await wsWork('check', 'best', { pos }, [pos.buffer]);
      if (WS.hi !== at || u.some(o => !WS.objs.includes(o))) { wsToast('The shapes changed, so nothing was turned.'); return; }
      if (!r.turn[0] && !r.turn[1]) continue;
      const holes = WS.objs.filter(h => h.hole && !h.hidden && u.some(o => wsHolesFor(o).includes(h)));       // holes turn with their shape
      const tx = wsTxBegin(u.concat(holes)), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), rad = Math.PI / 180;
      const q = new THREE.Quaternion().setFromAxisAngle(Y, r.turn[1] * rad).multiply(new THREE.Quaternion().setFromAxisAngle(X, r.turn[0] * rad));
      wsTxTurn(tx, q);
      const low = wsUnionBox(u).min.z; u.concat(holes).forEach(o => { o.mesh.position.z -= low; });
      turned++;
    }
    if (turned) { wsAttachGizmo(); wsCommit(); wsToast('Turned to the side with the least overhang.', wsUndoAct()); } else wsToast('This is already the best side. Use supports in your slicer.', null, 5000);
  } catch (err) { console.error(err); wsToast('Could not work out a better side.'); } finally { wsEl.app.classList.toggle('busy', WS.busy > 0); }
}
