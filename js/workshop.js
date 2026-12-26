// Workshop: a free-range 3D editor. Add shapes, open STL files, move / turn / size / combine them, and save the result.
// Runs entirely in the browser: files are read locally, never uploaded, and the autosave stays on this device. See docs/workshop.md.
//
//   js/workshop.js          (this file) screen layout, 3D view, selection, transforms, combine, undo
//   js/workshop-shapes.js   the shape catalog and text
//   js/workshop-useful.js   the Useful set: gears, hinges, bolts, boxes and other working parts
//   js/workshop-tools.js    colours, live holes, groups, line up, repeat, exact sizes, print check
//   js/workshop-draw.js     the drawing board and picture tracing
//   js/workshop-files.js    STL in, STL / OBJ out, autosave and projects
//   js/workshop-worker.js   background work (combining solids, print check)
// Only this file is loaded with the site; the rest comes with three.js the first time the Workshop opens (WS_LIBS).
//
// The scene is Z-up like a slicer: the bed is the XY plane, so what you see matches what you export.

const WS_LIBS = [
  'vendor/three/three.min.js',
  'vendor/three/OrbitControls.js',
  'vendor/three/TransformControls.js',
  'vendor/three/BufferGeometryUtils.js',
  'programs/shared/fonts-text.js',
  'js/workshop-props.js',
  'js/workshop-useful.js',
  'js/workshop-shapes.js',
  'js/workshop-tools.js',
  'js/workshop-draw.js',
  'js/workshop-files.js'
];

// sel: selected shapes, in the order they were picked (the first one is the base of a Cut). multi: "Pick more" is on.
// even: typed sizes keep the shape's proportions. repeat: the Repeat tool's settings while it is open. project: { id, name }.
// step: grid step in mm, 0 = no snapping. wake: draw until this time (the view is only drawn while something changes).
const WS = { ready: false, loading: null, objs: [], sel: [], multi: false, hist: [], hi: -1, mode: 'translate', step: 5, lastStep: 5, bed: 256, nextId: 1, set: 'basic', q: '', wake: 0, busy: 0, even: true, repeat: null, project: null };
const wsEl = {};
const wsById = id => document.getElementById(id);
const wsPhone = () => window.matchMedia('(max-width: 760px)').matches;

// ---------------------------------------------------------------- icons (24 x 24 line drawings)

const WS_ICONS = {
  back: 'M15 5l-7 7 7 7', undo: 'M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3', redo: 'M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3',
  open: 'M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2zM12 11v5M9.5 13.5L12 11l2.5 2.5', save: 'M12 4v11M7 10.5l5 5 5-5M4 20h16',
  more: 'M5 12h.01M12 12h.01M19 12h.01', plus: 'M12 5v14M5 12h14', edit: 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3', list: 'M4 6h16M4 12h16M4 18h16',
  move: 'M12 3v18M3 12h18M12 3L9.5 5.500M12 3l2.5 2.500M12 21l-2.5-2.500M12 21l2.5-2.500M3 12l2.5-2.500M3 12l2.5 2.500M21 12l-2.5-2.500M21 12l-2.5 2.5',
  turn: 'M20 12a8 8 0 11-2.5-5.800M20 3v4h-4', size: 'M4 14v6h6M20 10V4h-6M4 20l7-7M20 4l-7 7',
  up: 'M12 20V5M6 11l6-6 6 6', down: 'M12 4v15M6 13l6 6 6-6', left: 'M20 12H5M11 6l-6 6 6 6', right: 'M4 12h15M13 6l6 6-6 6', middle: 'M12 3v4M12 17v4M3 12h4M17 12h4M12 12h.01',
  bed: 'M4 20h16M12 3v12M7.5 10.500L12 15l4.5-4.5', back2: 'M7 17L17 7M9 7h8v8', front2: 'M17 7L7 17M15 17H7V9',
  spinl: 'M4 12a8 8 0 103-6.200M4 4v4h4', spinr: 'M20 12a8 8 0 11-3-6.200M20 4v4h-4', quarter: 'M5 19V9a4 4 0 014-4h10M15 1l4 4-4 4M5 19h.01', tip: 'M4 20h16M6 16l9-9 4 4-9 9M5 9a7 7 0 015-5M10 4H6.500M10 4v3.5',
  roll: 'M4 20h16M12 16a5 5 0 100-10 5 5 0 000 10M18 5a9 9 0 013 5', flip: 'M4 12h16M7 8l5-5 5 5M7 16l5 5 5-5', mirror: 'M12 3v18M9 7L3 17h6zM15 7l6 10h-6z', straight: 'M4 20h16M7 20V7h10v13',
  bigger: 'M4 4h16v16H4zM12 8v8M8 12h8', smaller: 'M7 7h10v10H7zM10 12h4', taller: 'M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4', flatter: 'M12 3v6M9 6.500L12 9.500l3-3M12 21v-6M9 17.500l3-3 3 3M4 12h16',
  wider: 'M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4', thinner: 'M3 12h6M6.5 9L9.5 12l-3 3M21 12h-6M17.5 9l-3 3 3 3M12 4v16', deeper: 'M6 18L18 6M6 12v6h6M18 12V6h-6', shallower: 'M4 20l6-6M5 14h5v5M20 4l-6 6M19 10h-5V5',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1', trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 018 0v3', unlock: 'M6 11h12v9H6zM8 11V8a4 4 0 017.5-2',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6', eyeoff: 'M4 4l16 16M9.5 5.300A10 10 0 0112 5c6 0 10 7 10 7a18 18 0 01-3 3.600M6 7.500A17 17 0 002 12s4 7 10 7a10 10 0 004-.800',
  multi: 'M4 4h9v9H4zM17 14v7M13.5 17.500h7', merge: 'M9 15a6 6 0 116-6 6 6 0 11-6 6z', cut: 'M15 9a6 6 0 10-6 6M15 9a6 6 0 11-6 6M15 9a6 6 0 00-6 6', overlap: 'M9 15A6 6 0 119 3a6 6 0 010 12zM15 21a6 6 0 110-12 6 6 0 010 12z',
  swap: 'M7 4L3 8l4 4M3 8h14M17 12l4 4-4 4M21 16H7', fit: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M9 9h6v6H9z', top: 'M4 8l8-4 8 4-8 4zM4 8v8l8 4 8-4V8', front: 'M5 5h14v14H5z', iso: 'M12 3l8 4.500v9L12 21l-8-4.500v-9zM12 12l8-4.500M12 12v9M12 12L4 7.5',
  text: 'M5 6V4h14v2M12 4v16M9 20h6', close: 'M6 6l12 12M18 6L6 18', done: 'M5 13l5 5L19 7', warn: 'M12 4l9 16H3zM12 10v4M12 17h.01', outline: 'M5 19C2 12 6 4 13 4s9 7 5 12-10 7-13 3z', eraser: 'M8 20h12M4 15l9-10 7 6-8 9H8z', picture: 'M3 5h18v14H3zM3 16l5-5 5 5 3-3 5 4M16 9h.01',
  hole: 'M4 4h16v16H4zM12 16a4 4 0 100-8 4 4 0 000 8', repeat: 'M3 8h6v8H3zM12 8h3v8h-3zM18 8h3v8h-3z', group: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 8h5v5H8zM12 12h4v4h-4z', ungroup: 'M4 4h7v7H4zM13 13h7v7h-7z', stack: 'M7 4h10v7H7zM4 13h16v7H4z', flat: 'M3 20h18M6 16l10-3-3-9-9 4z', folder: 'M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z', link: 'M9 15l6-6M10 6l2-2a4 4 0 016 6l-2 2M14 18l-2 2a4 4 0 01-6-6l2-2', check: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5',
  search: 'M11 18a7 7 0 100-14 7 7 0 000 14M20 20l-4-4'
};
function wsIcon(n) { return `<svg class="ws-i" viewBox="0 0 24 24" aria-hidden="true"><path d="${WS_ICONS[n]}"/></svg>`; }

// ---------------------------------------------------------------- setup

function wsLoadLibs() {
  if (window.wsCatalog && window.wsLoad) return Promise.resolve();
  if (WS.loading) return WS.loading;
  const solid = wsLoadSolid();                             // alongside the rest
  WS.loading = WS_LIBS.reduce((p, src) => p.then(() => new Promise((res, rej) => {
    if (src.includes('three.min') && window.THREE) return res();
    const s = document.createElement('script');
    s.src = src; s.onload = res; s.onerror = () => rej(new Error('Could not load ' + src));
    document.head.appendChild(s);
  })), Promise.resolve()).then(() => solid);
  WS.loading.catch(() => { WS.loading = null; });          // a failed load can be tried again
  return WS.loading;
}

// Manifold (WebAssembly) builds the Useful shapes. A browser that cannot run it still gets the rest of the Workshop.
function wsLoadSolid() {
  if (window.WS_SOLID) return null;
  return import('../vendor/manifold/manifold.js').then(m => m.default()).then(m => { m.setup(); window.WS_SOLID = m; })
    .catch(err => { console.warn('The Useful shapes are not available:', err); });
}

function openWorkshop() {
  const root = wsById('workshop-screen');
  if (WS.ready) { wsResize(); wsTakeInbox(); return; }
  if (root.dataset.built) return;
  root.dataset.built = '1';
  root.innerHTML = '<div class="ws-app"><p class="ws-message">Loading the Workshop&hellip;</p></div>';
  wsLoadLibs().then(() => wsInit(root)).catch(err => {
    console.error(err);
    const why = window.THREE && !WS.r ? 'Your browser could not start 3D graphics (WebGL). Try another browser, or turn on hardware acceleration.' : 'The Workshop could not be loaded. Check your connection.';
    root.innerHTML = `<div class="ws-app"><p class="ws-message">${why}<br><button class="btn" type="button" onclick="openWorkshop()">Try again</button></p></div>`;
    root.dataset.built = '';
  });
}

function wsLayoutHTML() {
  const views = [['fit', 'Fit', 'Show everything, or the selected shape (F)'], ['top', 'Top', 'Look from above'], ['front', 'Front', 'Look from the front'], ['iso', '3D', '3D view']];
  return `
  <div class="ws-app" id="ws-app" data-sheet="">
    <div class="ws-top">
      <button class="ws-tb ws-phone-only" data-a="back" title="Back to the generators" aria-label="Back to the generators">${wsIcon('back')}</button>
      <button class="ws-tb ws-title" data-a="projects" id="ws-project" title="Projects: rename, start a new one, open another">${wsIcon('folder')}<span>Untitled</span></button>
      <button class="ws-tb" data-a="undo" title="Undo (Ctrl+Z)" aria-label="Undo">${wsIcon('undo')}</button>
      <button class="ws-tb" data-a="redo" title="Redo (Ctrl+Shift+Z)" aria-label="Redo">${wsIcon('redo')}</button>
      <span class="ws-spacer"></span>
      <button class="ws-tb" data-a="import" title="Open an STL, a picture or a project file. You can also drop files on the 3D view.">${wsIcon('open')}<span>Open</span></button>
      <span class="ws-pop"><button class="ws-tb ws-primary" data-a="menu:save" aria-haspopup="true" aria-expanded="false">${wsIcon('save')}<span>Save</span></button>
        <div class="ws-menu" id="ws-menu-save" hidden>
          <button data-a="exportObj"><b>With colors (OBJ)</b><small>For Bambu Studio, OrcaSlicer and PrusaSlicer</small></button>
          <button data-a="export"><b>One color (STL)</b><small>Works in every slicer</small></button>
          <button data-a="saveProject"><b>Project file</b><small>To keep a backup, or carry on somewhere else</small></button>
        </div></span>
      <span class="ws-pop"><button class="ws-tb" data-a="menu:more" aria-haspopup="true" aria-expanded="false" title="More" aria-label="More">${wsIcon('more')}</button>
        <div class="ws-menu" id="ws-menu-more" hidden>
          <label>Bed size <select id="ws-bed" class="bp-input">${[180, 220, 256, 300, 350].map(b => `<option value="${b}">${b} mm</option>`).join('')}</select></label>
          <button data-a="projects"><b>Projects</b><small>Start a new one or open another</small></button>
          <button data-a="clear"><b>Remove everything</b><small>You can undo it</small></button>
          <button data-a="help"><b>Help and shortcuts</b></button>
          <button data-a="terms"><b>Terms</b></button>
          <p class="ws-note">Your work is kept in this browser only. Nothing is uploaded.</p>
        </div></span>
    </div>
    <div class="ws-main">
      <aside class="ws-lib" id="ws-lib" aria-label="Add a shape">
        <div class="ws-lib-head"><h4>Add a shape</h4><button class="ws-x ws-phone-only" data-a="sheet:" aria-label="Close">${wsIcon('close')}</button></div>
        <input id="ws-q" type="search" class="bp-input" placeholder="Search shapes" aria-label="Search shapes" autocomplete="off">
        <div id="ws-sets" class="ws-sets" role="group" aria-label="Shape sets"></div>
        <div id="ws-cards" class="ws-cards"></div>
      </aside>
      <div class="ws-stage" id="ws-stage">
        <div class="ws-empty" id="ws-empty"><b>Start building</b><span class="ws-desk-only">Pick a shape on the left, or drop an STL or a picture here.</span><span class="ws-phone-only">Tap Add to pick a shape.</span></div>
        <div class="ws-status" id="ws-status" hidden>${wsIcon('warn')}<span></span><button data-a="bringback">Bring back</button></div>
        <div class="ws-checkbox"><button id="ws-check" data-a="check" data-state="off" aria-expanded="false" hidden>${wsIcon('check')}<span></span></button><div id="ws-check-list" class="ws-check-list" hidden></div></div>
        <div class="ws-measure" id="ws-measure" hidden>${['x', 'y', 'z'].map(k => `<button data-a="size:${k}" title="Type an exact size"></button>`).join('')}</div>
        <div class="ws-views">${views.map(([v, l, t]) => `<button data-v="${v}" title="${t}">${wsIcon(v)}<span>${l}</span></button>`).join('')}</div>
        <div class="ws-toast" id="ws-toast" role="status" aria-live="polite"></div>
        <div class="ws-drop">Drop to open</div>
      </div>
      <div class="ws-mini" id="ws-mini" hidden><div class="ws-mini-head"><b></b><button data-a="miniclose">${wsIcon('done')} Done</button></div><div class="ws-mini-body"></div></div>
      <aside class="ws-side" id="ws-side"><div id="ws-insp"></div><div id="ws-shapes"></div></aside>
    </div>
    <nav class="ws-nav ws-phone-only" aria-label="Workshop panels">
      <button data-a="sheet:add">${wsIcon('plus')}<span>Add</span></button>
      <button data-a="sheet:edit" id="ws-nav-edit">${wsIcon('edit')}<span>Edit</span></button>
      <button data-a="sheet:list">${wsIcon('list')}<span id="ws-nav-count">Shapes</span></button>
    </nav>
    <input type="file" id="ws-file" multiple hidden>
  </div>`;
}

async function wsInit(root) {
  THREE.Object3D.DefaultUp.set(0, 0, 1);
  WS.sets = wsCatalog();
  WS.cat = {};
  WS.sets.forEach(s => s.items.forEach(i => { WS.cat[i.id] = i; }));

  const T = THREE;
  const r = new T.WebGLRenderer({ antialias: true });        // throws when WebGL is missing: openWorkshop() shows why
  root.innerHTML = wsLayoutHTML();
  wsEl.root = root; wsEl.app = wsById('ws-app'); wsEl.stage = wsById('ws-stage'); wsEl.side = wsById('ws-side');
  r.setPixelRatio(Math.min(2, window.devicePixelRatio));
  r.domElement.setAttribute('aria-label', '3D view of the print bed');
  wsEl.stage.prepend(r.domElement);
  // A phone may drop the 3D context in the background; allow it to come back instead of leaving a blank view.
  r.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); wsToast('The 3D view paused. Your shapes are safe.', null, 6000); });
  r.domElement.addEventListener('webglcontextrestored', () => wsWake(2000));

  const scene = new T.Scene(); scene.background = new T.Color(0x06152d);
  const cam = new T.PerspectiveCamera(45, 1, 1, 6000);
  scene.add(new T.HemisphereLight(0xffffff, 0x5a6a88, 0.7));       // soft enough that painted colours look like themselves
  const sun = new T.DirectionalLight(0xffffff, 0.45); sun.position.set(120, -160, 260); scene.add(sun);
  const orbit = new T.OrbitControls(cam, r.domElement);
  orbit.enableDamping = true; orbit.minDistance = 10; orbit.maxDistance = 2500;
  orbit.mouseButtons = { LEFT: T.MOUSE.ROTATE, MIDDLE: T.MOUSE.DOLLY, RIGHT: T.MOUSE.PAN };
  orbit.addEventListener('change', () => wsWake(300));
  const tc = new T.TransformControls(cam, r.domElement);
  // Keep the handles simple: three arrows, three rings, three size handles plus one for all sides. Dragging the shape itself slides it.
  const keep = { translate: /^[XYZ]$/, rotate: /^[XYZ]$/, scale: /^([XYZ]|XYZ[XYZ]?)$/ };
  [tc._gizmo.gizmo, tc._gizmo.picker, tc._gizmo.helper].forEach(sets => Object.keys(keep).forEach(m => {
    sets[m].children.filter(h => /^[XYZE]+$/.test(h.name) && !keep[m].test(h.name)).forEach(h => sets[m].remove(h));
  }));
  scene.add(tc);
  Object.assign(WS, { r, scene, cam, orbit, tc, pivot: new T.Object3D() });
  scene.add(WS.pivot);
  tc.addEventListener('dragging-changed', e => { orbit.enabled = !e.value; if (e.value) wsGizmoStart(); else wsGizmoEnd(); });
  tc.addEventListener('objectChange', wsGizmoMove);

  window.addEventListener('message', wsMiniMessage);
  wsBuildBed();
  wsMakeThumbs();
  wsRenderCatalog();
  wsBindUI();
  wsResize();
  wsView('iso', true);
  new ResizeObserver(wsResize).observe(wsEl.stage);
  const loop = now => {
    requestAnimationFrame(loop);
    if (now > WS.wake || !document.body.classList.contains('on-workshop')) return;
    orbit.update(); wsMeasure(); r.render(scene, cam);
  };
  loop(0);

  await wsLoad();
  wsBuildBed();
  WS.ready = true;
  WS.hist = []; WS.hi = -1;
  wsProjectName(); wsRenderSide(); wsCommit();
  if (WS.objs.length) wsView('iso', true);
  wsTakeInbox();
}

// The view is drawn only while something is happening, so an idle Workshop does not run the battery down.
function wsWake(ms) { WS.wake = Math.max(WS.wake, performance.now() + (ms || 500)); }

// A model sent from a generator page ("Send to Workshop"): add it as an editable generator shape and zoom to it.
function wsTakeInbox() {
  const m = window.MM_WORKSHOP_INBOX;
  if (!m) return;
  window.MM_WORKSHOP_INBOX = null;
  wsCloseMini();
  const o = wsAddObject({ name: wsFreeName(m.name), gen: m.gen, genParams: m.params, genState: m.state, paints: m.paints, geo: wsGenGeometry(m.parts) });
  wsTakePalette(o); wsPutNew(o); wsFocus();
  wsToast(m.name + ' is in the Workshop. Double-click it to change it.');
}

// Catalog pictures are small renders of the real 3D shapes, made once with a throwaway renderer.
function wsMakeThumbs() {
  try {
    const T = THREE, S = 160, r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setSize(S, S, false); r.setPixelRatio(1);
    const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 2000); cam.up.set(0, 0, 1);
    sc.add(new T.HemisphereLight(0xffffff, 0x445577, 1.0));
    const dl = new T.DirectionalLight(0xffffff, 0.9); dl.position.set(1, -1.5, 2); sc.add(dl);
    const mat = new T.MeshStandardMaterial({ color: 0x5fc4ff, roughness: 0.45, metalness: 0.05, side: T.DoubleSide });
    WS.sets.forEach(set => set.items.forEach(item => {
      if (item.gen || !item.build) return;
      try {
        const g = wsCentre(item.build(item.params ? { ...item.params } : undefined)), mesh = new T.Mesh(g, mat);
        sc.add(mesh);
        const rad = g.boundingBox.getSize(new T.Vector3()).length() / 2;
        cam.position.set(1, -1.25, 0.9).normalize().multiplyScalar(rad * 4); cam.lookAt(0, 0, 0);
        r.render(sc, cam); item.thumb = r.domElement.toDataURL('image/png');
        sc.remove(mesh); g.dispose();
      } catch (err) { /* keep the emoji icon */ }
    }));
    r.dispose(); r.forceContextLoss();
  } catch (err) { /* thumbnails are optional */ }
}

function wsResize() {
  if (!WS.r) return;
  const w = wsEl.stage.clientWidth, h = wsEl.stage.clientHeight;
  if (!w || !h) return;
  WS.r.setSize(w, h); WS.cam.aspect = w / h; WS.cam.updateProjectionMatrix();
  wsMeasure();
  WS.r.render(WS.scene, WS.cam);                          // straight away, so a resize never flashes black
  wsWake();
}

function wsBuildBed() {
  const T = THREE, s = WS.bed, h = s / 2;
  if (WS.bedGroup) { WS.scene.remove(WS.bedGroup); WS.bedGroup.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) x.material.dispose(); }); }
  const g = new T.Group();
  const lines = [];
  for (let k = 0; k <= h; k += 10) [k, -k].forEach(v => { lines.push(v, -h, 0, v, h, 0, -h, v, 0, h, v, 0); });    // 10 mm grid from the middle
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.Float32BufferAttribute(lines, 3));
  const grid = new T.LineSegments(lg, new T.LineBasicMaterial({ color: 0x1a4a7a })); grid.position.z = -0.05;
  const plate = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({ color: 0x0a2246, transparent: true, opacity: 0.85 })); plate.position.z = -0.1;
  const rim = new T.LineLoop(new T.BufferGeometry().setFromPoints([[-h, -h], [h, -h], [h, h], [-h, h]].map(p => new T.Vector3(p[0], p[1], 0))), new T.LineBasicMaterial({ color: 0x00e5ff }));
  // The limit of the print volume, shown only when something sticks out of it.
  const edge = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(s, s, s)), new T.LineBasicMaterial({ color: 0xffae00, transparent: true, opacity: 0.7 }));
  edge.position.z = h; edge.visible = false;
  g.add(plate, grid, rim, edge);
  WS.bedGroup = g; WS.bedEdge = edge; WS.scene.add(g);
  wsById('ws-bed').value = String(s);
  wsWake();
}

// ---------------------------------------------------------------- camera

function wsFlyTo(target, pos, now) {
  const t0 = WS.orbit.target.clone(), p0 = WS.cam.position.clone(), s = performance.now(), id = WS.fly = {};
  const put = e => { WS.orbit.target.lerpVectors(t0, target, e); WS.cam.position.lerpVectors(p0, pos, e); wsWake(); };
  if (now || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { put(1); return; }
  const step = () => {
    if (WS.fly !== id) return;                            // a newer move, or the visitor took over
    const t = Math.min(1, (performance.now() - s) / 450);
    put(t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    if (t < 1) requestAnimationFrame(step);
  };
  step();
}

// Looks at a box from a direction, far enough away to see all of it.
function wsLookAtBox(box, dir, now) {
  const c = box.getCenter(new THREE.Vector3()), rad = Math.max(box.getSize(new THREE.Vector3()).length() / 2, 20);
  const v = WS.cam.fov * Math.PI / 360, half = Math.min(v, Math.atan(Math.tan(v) * WS.cam.aspect));
  wsFlyTo(c, c.clone().add(dir.clone().normalize().multiplyScalar(rad / Math.sin(half) * 1.05)), now);
}

function wsView(v, now) {
  if (v === 'fit') { wsFocus(); return; }
  const dir = { top: [0, -0.001, 1], front: [0, -1, 0.12], iso: [0.75, -1, 0.75] }[v], vis = WS.objs.filter(o => o.mesh.visible);
  const box = new THREE.Box3(new THREE.Vector3(-45, -45, 0), new THREE.Vector3(45, 45, 20));     // never closer than the middle of the bed
  if (vis.length) box.union(wsUnionBox(vis));
  wsLookAtBox(box, new THREE.Vector3(...dir), now);
}

function wsFocus() {
  const list = WS.sel.length ? WS.sel : WS.objs.filter(o => o.mesh.visible);
  if (!list.length) { wsView('iso'); return; }
  const box = wsUnionBox(list).expandByScalar(8);
  wsLookAtBox(box, WS.cam.position.clone().sub(WS.orbit.target));
}

// ---------------------------------------------------------------- messages

// act: optional { label, fn } button inside the message.
function wsToast(msg, act, ms) {
  const t = wsById('ws-toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.toggle('has-act', !!act);
  if (act) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = act.label;
    b.addEventListener('click', () => { t.classList.remove('show'); act.fn(); });
    t.appendChild(b);
  }
  t.classList.add('show');
  clearTimeout(wsToast.t); wsToast.t = setTimeout(() => t.classList.remove('show'), ms || (act ? 6000 : 3000));
}
const wsUndoAct = () => ({ label: 'Undo', fn: wsUndo });

function wsDialog(title, html) {
  const m = document.createElement('div');
  m.className = 'site-modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', title);
  m.innerHTML = `<div class="site-modal-box"><h2>${title}</h2>${html}<div class="site-modal-actions"><button class="btn btn-primary" type="button">Close</button></div></div>`;
  const close = () => { document.removeEventListener('keydown', key, true); m.remove(); };
  const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
  document.addEventListener('keydown', key, true);
  m.addEventListener('click', e => { if (e.target === m || e.target.closest('.site-modal-actions button')) close(); });
  document.body.appendChild(m);
  m.querySelector('.site-modal-actions button').focus();
}

function wsHelp() {
  const keys = [['M, R, S', 'Move, turn, size'], ['Arrow keys', 'Slide (Shift = 5 steps, Alt = 1 mm)'], ['Page Up / Down', 'Lift and lower'], ['G', 'Snap on or off'], ['B', 'Put it on the bed'], ['F', 'Fit the view'],
    ['H', 'Hide'], ['Ctrl+D', 'Copy'], ['Ctrl+A', 'Pick everything'], ['Ctrl+Z', 'Undo'], ['Ctrl+Shift+Z', 'Redo'], ['Delete', 'Remove'], ['Esc', 'Let go of the shape']];
  wsDialog('Workshop help', `<p><b>Pick</b> a shape by clicking or tapping it. <b>Slide</b> it by dragging. On a touch screen, tap it first, then drag.</p>
    <p><b>Look around</b> by dragging empty space. Scroll or pinch to zoom. Right-drag or use two fingers to pan.</p>
    <p><b>Several at once</b>: pick one, press Pick more (or hold Shift), pick another. Then group, line up, stack, merge or cut them.</p>
    <p><b>Holes</b>: press Hole and the shape cuts whatever it touches. You can still move it, or press Hole again to make it solid.</p>
    <p><b>Exact sizes</b>: type into the size boxes. Millimeters by default; 2.5cm and 1/2in work too.</p>
    <p><b>Generator shapes</b> can be changed: double-click one, or press Change this shape.</p>
    <table class="ws-keys">${keys.map(k => `<tr><th>${k[0]}</th><td>${k[1]}</td></tr>`).join('')}</table>`);
}

// ---------------------------------------------------------------- objects

function wsMaterial(color) { return new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, side: THREE.DoubleSide }); }

function wsCentre(geo) {
  geo.computeBoundingBox();
  const c = new THREE.Vector3(); geo.boundingBox.getCenter(c);
  geo.translate(-c.x, -c.y, -c.z);
  geo.computeVertexNormals(); geo.computeBoundingBox();
  return geo;
}

// "Cube", then "Cube 2", "Cube 3"... so shapes can be told apart in the list.
function wsFreeName(name) {
  const base = name.replace(/ \d+$/, ''), used = new Set(WS.objs.map(o => o.name));
  if (!used.has(name)) return name;
  let n = 2; while (used.has(base + ' ' + n)) n++;
  return base + ' ' + n;
}

// Keeps a catalog shape's settings inside what its sliders allow (they may come from an old save or somebody else's project file).
function wsCleanParams(item, params) {
  if (!item.params) return null;
  const p = { ...item.params, ...(params && item.old) }, src = params || {};       // `old`: settings that did not exist when it was saved
  (item.fields || []).forEach(f => {
    const v = src[f.k];
    if (f.options) { const hit = f.options.find(o => String(o[0]) === String(v)); if (hit) p[f.k] = hit[0]; } else if (Number.isFinite(v)) p[f.k] = Math.max(f.min, Math.min(f.max, v));
  });
  if ('text' in p && typeof src.text === 'string') p.text = src.text.slice(0, 300);
  if (item.id === 'drawing') { p.k = Number.isFinite(src.k) ? src.k : 1; p.loops = (Array.isArray(src.loops) ? src.loops : []).map(l => (Array.isArray(l) ? l : []).filter(q => Array.isArray(q) && Number.isFinite(q[0]) && Number.isFinite(q[1]))).filter(l => l.length > 2); }
  return p;
}

function wsAddObject(spec) {
  const item = spec.cat && WS.cat[spec.cat];
  const o = { id: spec.id || WS.nextId, name: spec.name, cat: spec.cat || null, params: item ? wsCleanParams(item, spec.params) : null, gen: spec.gen || null, genParams: spec.genParams || null, genState: spec.genState || null, paints: spec.paints || null,
              geo: spec.geo || null, color: Number.isInteger(spec.color) ? spec.color & 0xffffff : 0x7ab3ff, pal: spec.pal || null, hole: !!spec.hole, group: spec.group || null, locked: !!spec.locked, hidden: !!spec.hidden };
  if (o.cat && !o.geo) o.geo = wsCentre(item.build(o.params));
  WS.nextId = Math.max(WS.nextId, o.id + 1);
  o.mesh = new THREE.Mesh(o.geo, wsMaterial(o.color));
  o.mesh.userData.o = o; o.mesh.visible = !o.hidden;
  if (spec.pos) { o.mesh.position.fromArray(spec.pos); o.mesh.quaternion.fromArray(spec.quat); o.mesh.scale.fromArray(spec.scale); }
  WS.scene.add(o.mesh); WS.objs.push(o);
  wsShow(o);
  return o;
}

function wsPutNew(o) { wsToBed(o); wsPlaceFree(o); wsSelect([o]); wsCommit(); }

function wsRemove(o) {
  WS.scene.remove(o.mesh); o.mesh.material.dispose(); o.mesh.geometry.dispose(); o.geo.dispose();          // dispose only frees the graphics card copy; undo can still use it
  WS.objs = WS.objs.filter(x => x !== o);
}

// Exact bounds of a shape on the bed. (three's own Box3.setFromObject turns the box, not the shape, so tilted shapes come out too big
// and would float.) The extents are kept until the shape is turned, resized or rebuilt.
function wsBox(o) {
  o.mesh.updateMatrixWorld(true);
  const e = o.mesh.matrixWorld.elements, key = [0, 1, 2, 4, 5, 6, 8, 9, 10].map(i => e[i].toFixed(6)).join();
  if (!o.ext || o.ext.geo !== o.geo || o.ext.key !== key) {
    const p = o.geo.attributes.position.array, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < p.length; i += 3) for (let k = 0; k < 3; k++) {
      const v = e[k] * p[i] + e[4 + k] * p[i + 1] + e[8 + k] * p[i + 2];
      if (v < lo[k]) lo[k] = v;
      if (v > hi[k]) hi[k] = v;
    }
    o.ext = { geo: o.geo, key, lo, hi };
  }
  const x = o.ext;
  return new THREE.Box3(new THREE.Vector3(x.lo[0] + e[12], x.lo[1] + e[13], x.lo[2] + e[14]), new THREE.Vector3(x.hi[0] + e[12], x.hi[1] + e[13], x.hi[2] + e[14]));
}
function wsUnionBox(list) { const b = new THREE.Box3(); list.forEach(o => b.union(wsBox(o))); return b; }
function wsToBed(o) { o.mesh.position.z -= wsBox(o).min.z; }

// Put a new shape on the nearest clear spot to the middle of the bed, so added shapes do not stack on each other.
// It looks to the right and in front first, where the default view does not hide the new shape behind an old one.
function wsPlaceFree(o) {
  const b = wsBox(o), c = b.getCenter(new THREE.Vector3());
  o.mesh.position.x -= c.x; o.mesh.position.y -= c.y;
  const others = WS.objs.filter(x => x !== o && x.mesh.visible).map(wsBox);
  const w = b.max.x - b.min.x, d = b.max.y - b.min.y, h = WS.bed / 2;
  let spare = null;
  for (let r = 0; r < 60; r++) for (let i = 0; i < Math.max(1, r * 8); i++) {
    const a = r ? -(i / (r * 8)) * Math.PI * 2 : 0, x = Math.round(Math.cos(a) * r * 6 / 5) * 5, y = Math.round(Math.sin(a) * r * 6 / 5) * 5;
    if (others.some(q => Math.abs(x - (q.min.x + q.max.x) / 2) < (w + q.max.x - q.min.x) / 2 + 3 && Math.abs(y - (q.min.y + q.max.y) / 2) < (d + q.max.y - q.min.y) / 2 + 3)) continue;
    if (Math.abs(x) + w / 2 <= h && Math.abs(y) + d / 2 <= h) { o.mesh.position.x += x; o.mesh.position.y += y; return; }
    spare = spare || [x, y];                               // clear, but off the bed: only used when the bed is full
  }
  if (spare) { o.mesh.position.x += spare[0]; o.mesh.position.y += spare[1]; }
}

function wsOutside(o) {
  const b = wsBox(o), h = WS.bed / 2 + 0.01;
  return b.min.x < -h || b.max.x > h || b.min.y < -h || b.max.y > h || b.max.z > WS.bed + 0.01;
}

function wsCheckBed() {
  const out = WS.objs.filter(o => o.mesh.visible && !o.hole && wsOutside(o)), s = wsById('ws-status');
  if (WS.bedEdge) WS.bedEdge.visible = out.length > 0;
  s.hidden = !out.length;
  if (out.length) s.querySelector('span').textContent = (out.length === 1 ? out[0].name + ' is' : out.length + ' shapes are') + ' outside the print area';
  wsWake();
}

function wsBringBack() {
  let big = 0;
  wsUnits(WS.objs.filter(o => o.mesh.visible && !o.hole)).filter(u => u.some(wsOutside)).forEach(u => {
    const b = wsUnionBox(u), all = wsWithGroups(u), h = WS.bed / 2, s = b.getSize(new THREE.Vector3());
    ['x', 'y'].forEach(k => {
      if (s[k] > WS.bed) big++;
      const d = s[k] > WS.bed ? -(b.min[k] + b.max[k]) / 2 : Math.max(0, -h - b.min[k]) - Math.max(0, b.max[k] - h);
      all.forEach(o => { o.mesh.position[k] += d; });
    });
    if (s.z > WS.bed) big++;
    const dz = Math.min(b.min.z, Math.max(0, b.max.z - WS.bed));
    all.forEach(o => { o.mesh.position.z -= dz; });
  });
  wsAttachGizmo(); wsCommit();
  if (big) wsToast('Some of it is bigger than the bed. Make it smaller, or pick a bigger bed in the menu.', null, 6000);
}

// ---------------------------------------------------------------- generator shapes

// Generator shapes carry the generator's real model. A hidden copy of the generator page (?embed=workshop) builds it and
// posts the triangles back; double-clicking the shape opens the same page as a mini editor (see wsOpenMini).
function wsGenGeometry(parts) {
  const n = parts.reduce((a, p) => a + p.positions.length, 0), pos = new Float32Array(n);
  let k = 0;
  parts.forEach(p => { for (let i = 0; i < p.positions.length; i += 3) { pos[k++] = p.positions[i]; pos[k++] = -p.positions[i + 2]; pos[k++] = p.positions[i + 1]; } });   // Y-up -> Z-up
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.computeBoundingBox();
  g.userData.genOff = g.boundingBox.getCenter(new THREE.Vector3());          // where the generator's own origin sits before centring
  g.userData.genParts = parts.map(p => ({ name: p.name, tris: p.positions.length / 9 }));
  const pal = [], ci = new Uint8Array(n / 9), slot = c => { const v = parseInt(String(c).slice(1), 16) || 0; let i = pal.indexOf(v); if (i < 0) { if (pal.length < 250) { i = pal.length; pal.push(v); } else i = 0; } return i; };
  if (parts.every(p => p.color || p.pal)) {              // the generator's own colours and paint
    let t = 0;
    parts.forEach(p => { const own = (p.pal || [p.color]).map(slot), m = p.positions.length / 9; for (let i = 0; i < m; i++) ci[t++] = own[p.tint ? p.tint[i] : 0]; });
    g.userData.ci = ci; g.userData.pal = pal;
  }
  return wsCentre(g);
}

// Gives a shape the colours its generator sent: one colour as a plain colour, more as a list.
function wsTakePalette(o) {
  const pal = o.geo.userData.pal;
  if (pal && pal.length) { o.color = pal[0]; o.pal = pal.length > 1 ? pal.slice() : null; } else o.pal = null;
  wsShow(o);
  return o;
}

// The Items tab is the Prop Maker with one prop picked: prop is its id, and the page then shows only that prop's controls.
const WS_PROP_GEN = 'SLOT-203';
const wsPropOf = (genId, params) => (genId === WS_PROP_GEN && params && WS_PROPS[params.item] || [])[0] || null;

function wsGenFrame(genId, name, prop) {
  const f = document.createElement('iframe');
  f.title = name + ' controls';
  f.src = PROGRAMS.find(p => p.id === genId).programUrl + '?embed=workshop' + (prop ? '&item=' + prop : '');
  return f;
}

// Builds a generator's model in a hidden page and resolves with its { parts, params, state }. params: null for the defaults.
function wsBuildGenerator(genId, params, state, prop) {
  return new Promise((res, rej) => {
    const f = wsGenFrame(genId, 'Generator', prop || wsPropOf(genId, params));
    f.style.cssText = 'position:fixed;left:-2000px;top:0;width:700px;height:700px;border:0;visibility:hidden';
    let wait = !!params;
    const end = () => { window.removeEventListener('message', onMsg); clearTimeout(timer); f.remove(); };
    const onMsg = e => {
      if (e.source !== f.contentWindow || !e.data || e.data.type !== 'mm-model') return;
      if (wait) { wait = false; f.contentWindow.postMessage({ type: 'mm-set-params', params, state }, '*'); return; }
      const data = e.data; end();
      if (data.parts && data.parts.some(p => p.positions.length)) res(data); else rej(new Error('empty model'));
    };
    const timer = setTimeout(() => { end(); rej(new Error('timed out')); }, 45000);
    window.addEventListener('message', onMsg);
    document.body.appendChild(f);
  });
}

function wsAddGenerator(item) {
  if (WS.busy >= 3) { wsToast('Still making the last shapes. One moment.'); return; }
  WS.busy++; wsEl.app.classList.add('busy');
  wsToast('Making ' + item.name + '…', null, 60000);
  wsBuildGenerator(item.gen, null, null, item.prop).then(d => {
    wsCloseMini();
    wsPutNew(wsTakePalette(wsAddObject({ name: wsFreeName(item.name), gen: item.gen, genParams: d.params, genState: d.state, paints: d.paints, geo: wsGenGeometry(d.parts) })));
    wsFocus();
    wsToast(item.name + ' added. Double-click it to change it.');
  }).catch(() => wsToast('Could not load ' + item.name + '. Try again.', { label: 'Try again', fn: () => wsAddGenerator(item) }))
    .finally(() => { WS.busy--; wsEl.app.classList.toggle('busy', WS.busy > 0); });
}

// Mini editor: zoom in on the shape and show the generator's own controls beside it. Changes rebuild the shape in place.
// The whole visit is one undo step.
function wsOpenMini(o) {
  wsCloseMini();
  if (o.locked) { wsToast('This shape is locked. Unlock it first.'); return; }
  WS.multi = false;
  wsSelect([o], true);
  const f = wsGenFrame(o.gen, o.name, wsPropOf(o.gen, o.genParams));
  f.className = 'ws-mini-frame';
  WS.mini = { o, f, first: true, changed: false, t: 0 };
  const box = wsById('ws-mini');
  box.querySelector('b').textContent = o.name;
  const wait = document.createElement('p'); wait.className = 'ws-message'; wait.textContent = 'Loading the controls…';
  WS.mini.wait = wait;
  box.querySelector('.ws-mini-body').replaceChildren(wait, f);
  box.hidden = false;
  wsEl.app.classList.add('mini');
  wsShow(o); wsSheet(''); wsResize(); wsAttachGizmo(); wsRenderSide(); wsCheckSoon(); wsFocus();
}

function wsCloseMini() {
  const m = WS.mini;
  if (!m) return;
  clearTimeout(m.t); m.f.remove(); WS.mini = null;
  wsById('ws-mini').hidden = true; wsEl.app.classList.remove('mini'); wsResize();
  m.o.cutKey = null; wsShow(m.o);
  wsAttachGizmo();
  if (m.changed) wsCommit(); else { wsRefreshCuts(); wsRenderSide(); wsCheckSoon(); }
  wsWake();
}

function wsMiniMessage(e) {
  const m = WS.mini;
  if (!m || e.source !== m.f.contentWindow || !e.data || e.data.type !== 'mm-model') return;
  const o = m.o;
  m.wait.hidden = true;
  if (m.first) { m.first = false; if (o.genParams) { m.f.contentWindow.postMessage({ type: 'mm-set-params', params: o.genParams, state: o.genState, paints: o.paints || [] }, '*'); m.echo = true; return; } }
  if (!e.data.parts.some(p => p.positions.length)) return;
  const c = wsBox(o).getCenter(new THREE.Vector3()), low = wsBox(o).min.z;
  const had = JSON.stringify(o.geo.userData.pal || null);
  const off = o.geo.userData.genOff;
  o.geo.dispose(); o.geo = wsGenGeometry(e.data.parts);
  o.genParams = e.data.params; o.genState = e.data.state; o.paints = e.data.paints || null;
  // Colours picked in the Workshop stay, unless the colours were changed in the generator's own controls.
  if (JSON.stringify(o.geo.userData.pal || null) !== had) wsTakePalette(o); else wsShow(o);
  if (off && e.data.state && e.data.state.sculpt) {        // a sculpted model stays put, only the piece being worked on moves
    o.mesh.position.add(o.geo.userData.genOff.clone().sub(off).multiply(o.mesh.scale).applyQuaternion(o.mesh.quaternion));
  } else {
    const b = wsBox(o), n = b.getCenter(new THREE.Vector3());
    o.mesh.position.x += c.x - n.x; o.mesh.position.y += c.y - n.y; o.mesh.position.z += low - b.min.z;
  }
  if (m.echo) m.echo = false; else m.changed = true;       // the first rebuild only repeats the settings we sent
  wsCheckBed(); wsInspectorValues();
  clearTimeout(m.t); m.t = setTimeout(wsSave, 600);
}

// A click on the shape while its editor is open goes to the generator as a pick (stamps and similar tools), converted from
// the Workshop's coordinates back to the generator's own (Y-up, uncentred) ones.
function wsMiniPick(hit) {
  const m = WS.mini, o = m.o, off = o.geo.userData.genOff;
  if (!off || !o.geo.userData.genParts) return;
  const local = o.mesh.worldToLocal(hit.point.clone()).add(off), n = hit.face.normal;
  let tri = hit.faceIndex, name = 'body', part = 0;
  for (const p of o.geo.userData.genParts) { if (tri < p.tris) { name = p.name; break; } tri -= p.tris; part++; }
  m.f.contentWindow.postMessage({ type: 'mm-pick', point: [local.x, local.z, -local.y], normal: [n.x, n.z, -n.y], meshName: name, meshIndex: part, triangle: tri }, '*');
}

function wsAddFromCatalog(id) {
  const item = WS.cat[id];
  if (!WS.ready || !item) return;
  if (wsPhone()) wsSheet('');
  wsRepeatEnd(true);
  if (item.gen) { wsAddGenerator(item); return; }
  wsCloseMini();
  WS.multi = false;
  const o = wsAddObject({ name: wsFreeName(item.name), cat: id, params: item.params, hole: item.hole });
  wsPutNew(o);
  // Follow the new shape only when it landed out of sight.
  WS.cam.updateMatrixWorld();
  if (o.hole) wsToast('This is a hole. Slide it into a shape to cut it.', null, 5000);
  const v = wsBox(o).getCenter(new THREE.Vector3()).project(WS.cam);
  if (Math.abs(v.x) > 0.85 || Math.abs(v.y) > 0.85) wsView('iso');
  if (wsPhone()) wsSheet('edit');
}

// ---------------------------------------------------------------- transforms

// Every change of place goes through these: start from a snapshot of the selection, apply one change to it as a unit, then settle.
// Several selected shapes always move, turn and grow together around their shared middle.
function wsTxBegin(list) {
  const items = list.filter(o => !o.locked && o.mesh.visible);
  if (!items.length) return null;
  const b = wsUnionBox(items);
  return { box: b, c: b.getCenter(new THREE.Vector3()), low: b.min.z, onBed: b.min.z < 0.05,
    items: items.map(o => ({ o, p: o.mesh.position.clone(), q: o.mesh.quaternion.clone(), s: o.mesh.scale.clone() })) };
}

function wsTxMove(tx, d) {
  d.z = Math.max(d.z, -tx.low);                            // never below the bed
  tx.items.forEach(i => i.o.mesh.position.copy(i.p).add(d));
}

function wsTxTurn(tx, q) {
  tx.items.forEach(i => {
    i.o.mesh.quaternion.copy(q).multiply(i.q);
    i.o.mesh.position.copy(i.p).sub(tx.c).applyQuaternion(q).add(tx.c);
  });
  wsTxSettle(tx);
}

// f: factors along the bed's X, Y and Z, or along the shape's own axes when local is set. Returns false when the result is absurd.
function wsTxScale(tx, f, local) {
  const size = tx.box.getSize(new THREE.Vector3()), even = Math.abs(f.x - f.y) < 1e-9 && Math.abs(f.y - f.z) < 1e-9;
  if (['x', 'y', 'z'].some(k => !(f[k] > 0) || (f[k] < 1 && size[k] * f[k] < 0.4) || (f[k] > 1 && size[k] * f[k] > 3000))) return false;
  tx.items.forEach(i => {
    const own = even || local ? f : wsOwnAxes(i.q, f);
    i.o.mesh.scale.copy(i.s).multiply(own);
    if (!local) i.o.mesh.position.copy(i.p).sub(tx.c).multiply(f).add(tx.c);
  });
  wsTxSettle(tx);
  return true;
}

// "Taller" on a shape that was tipped over must still make it taller: hand each bed-axis factor to the shape axis that points that way.
function wsOwnAxes(q, f) {
  const m = new THREE.Matrix4().makeRotationFromQuaternion(q).elements, out = [1, 1, 1], pairs = [];
  for (let w = 0; w < 3; w++) for (let a = 0; a < 3; a++) pairs.push([Math.abs(m[a * 4 + w]), w, a]);
  pairs.sort((x, y) => y[0] - x[0]);
  const usedW = {}, usedA = {}, fs = [f.x, f.y, f.z];
  pairs.forEach(([, w, a]) => { if (!usedW[w] && !usedA[a]) { usedW[w] = usedA[a] = 1; out[a] = fs[w]; } });
  return new THREE.Vector3(...out);
}

function wsTxMirror(tx) {
  tx.items.forEach(i => {                                  // mirror left to right, exactly, whatever way the shape is turned
    i.o.mesh.quaternion.set(i.q.x, -i.q.y, -i.q.z, i.q.w);
    i.o.mesh.scale.set(-i.s.x, i.s.y, i.s.z);
    i.o.mesh.position.x = 2 * tx.c.x - i.p.x;
  });
}

// What stood on the bed stays on the bed; what was lifted stays lifted but never goes below it.
function wsTxSettle(tx) {
  const low = wsUnionBox(tx.items.map(i => i.o)).min.z;
  if (tx.onBed || low < 0) tx.items.forEach(i => { i.o.mesh.position.z -= low; });
}

function wsScaleBy(list, k) {
  const tx = wsTxBegin(list.filter(o => WS.objs.includes(o)));
  if (tx && wsTxScale(tx, new THREE.Vector3(k, k, k))) { wsPlaceFree(tx.items[0].o); wsAttachGizmo(); wsCommit(); wsFocus(); }
}

// Panel buttons: "nudge:x,y,z", "turn:axis,degrees", "grow:x,y,z", "color:#hex" and a few words.
// With keep set the history entry is left to the caller (hold-to-repeat). Returns whether anything changed.
function wsChange(a, keep) {
  const [kind, arg] = a.split(':'), v = (arg || '').split(',');
  if (WS.mini) return false;
  if (kind === 'color') {                                  // "#hex", or "2,#hex" for one colour of a shape with several
    const at = v.length > 1 ? Number(v[0]) : null, c = parseInt(v[v.length - 1].slice(1), 16);
    WS.sel.forEach(o => wsRecolour(o, at, c));
    if (!keep) wsCommit();
    return true;
  }
  const tx = wsTxBegin(WS.sel);
  if (!tx) { if (WS.sel.length) wsToast('This shape is locked or hidden.'); return false; }
  if (kind === 'nudge') wsTxMove(tx, new THREE.Vector3(...v.map(Number)).multiplyScalar(WS.nudge || WS.step || 1));
  else if (kind === 'turn') wsTxTurn(tx, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(+(v[0] === 'x'), +(v[0] === 'y'), +(v[0] === 'z')), Number(v[1]) * Math.PI / 180));
  else if (kind === 'grow') { if (!wsTxScale(tx, new THREE.Vector3(...v.map(Number)))) { wsToast('That is as far as it goes.'); return false; } }
  else if (kind === 'drop') wsTxMove(tx, new THREE.Vector3(0, 0, -tx.low));
  else if (kind === 'center') wsTxMove(tx, new THREE.Vector3(-tx.c.x, -tx.c.y, 0));
  else if (kind === 'mirror') wsTxMirror(tx);
  else if (kind === 'straight') { tx.items.forEach(i => i.o.mesh.quaternion.set(0, 0, 0, 1)); wsTxSettle(tx); }
  wsAttachGizmo(); wsCheckBed(); wsInspectorValues();
  if (!keep) wsCommit();
  return true;
}

function wsDuplicate() {
  if (!WS.sel.length) return;
  const w = Math.ceil(wsUnionBox(WS.sel).getSize(new THREE.Vector3()).x) + 4, ids = {};
  let g = Math.max(0, ...WS.objs.map(o => o.group || 0));
  const copies = WS.sel.map(o => {
    if (o.group && !ids[o.group]) ids[o.group] = ++g;
    const c = wsAddObject({ ...wsSpec(o), id: null, name: wsFreeName(o.name), locked: false, group: o.group ? ids[o.group] : null });
    c.mesh.position.x += w;
    return c;
  });
  // Beside the original on the right; on the left when the right is off the bed and the left is not.
  if (copies.some(wsOutside)) {
    copies.forEach(c => { c.mesh.position.x -= 2 * w; });
    if (copies.some(wsOutside)) copies.forEach(c => { c.mesh.position.x += 2 * w; });
  }
  wsSelect(copies); wsCommit();
}

function wsDelete() {
  const list = WS.sel.filter(o => !o.locked);
  if (!list.length) { if (WS.sel.length) wsToast('Locked shapes are not deleted. Unlock it first.'); return; }
  list.forEach(wsRemove);
  WS.multi = false;
  wsSelect([]); wsCommit();
  wsToast(list.length === 1 ? list[0].name + ' deleted.' : list.length + ' shapes deleted.', wsUndoAct());
}

function wsToggle(key, o) {
  const list = o ? [o] : WS.sel;
  if (!list.length) return;
  const to = !list[0][key];
  list.forEach(x => { x[key] = to; x.mesh.visible = !x.hidden; });
  if (key === 'hidden' && to) WS.sel = WS.sel.filter(x => !x.hidden);
  wsSelect(WS.sel); wsCommit();
}

// ---------------------------------------------------------------- selection, handles and dragging

// Picking one shape of a group picks the whole group, unless alone is set (from the list).
function wsSelect(list, alone) {
  if (WS.mini && !(list.length === 1 && list[0] === WS.mini.o)) return;   // locked to the shape being edited until Done
  list = list.filter(o => WS.objs.includes(o));
  WS.sel = alone ? [...new Set(list)] : wsWithGroups(list);
  if (!WS.sel.length) WS.multi = false;
  wsAttachGizmo();
  wsRenderSide();
}
function wsToggleSel(o) { const all = wsMembers(o); wsSelect(WS.sel.includes(o) ? WS.sel.filter(x => !all.includes(x)) : WS.sel.concat(all)); }

// The handles sit on an invisible pivot in the middle of the selection. Dragging them moves the pivot, and the pivot's change is
// applied to the shapes (wsGizmoMove), so one shape and several shapes behave the same.
function wsAttachGizmo() {
  const tc = WS.tc, list = WS.sel.filter(o => !o.locked && o.mesh.visible);
  tc.detach(); wsWake();
  if (WS.mini || WS.repeat || !list.length) return;
  wsUnionBox(list).getCenter(WS.pivot.position);
  WS.pivot.scale.set(1, 1, 1);
  if (WS.mode === 'scale' && list.length === 1) WS.pivot.quaternion.copy(list[0].mesh.quaternion); else WS.pivot.quaternion.set(0, 0, 0, 1);
  WS.pivot.updateMatrixWorld(true);
  tc.setMode(WS.mode);
  tc.setRotationSnap(WS.step ? Math.PI / 12 : null); tc.setScaleSnap(WS.step ? 0.05 : null);
  tc.attach(WS.pivot);
}

const wsSnap = v => (WS.step ? Math.round(v / WS.step) * WS.step : v);

function wsGizmoStart() {
  WS.gz = { tx: wsTxBegin(WS.sel), p: WS.pivot.position.clone(), q: WS.pivot.quaternion.clone(), one: WS.sel.length === 1 };
}

function wsGizmoMove() {
  const g = WS.gz, P = WS.pivot;
  if (!g || !g.tx) return;
  if (WS.mode === 'translate') {
    const d = P.position.clone().sub(g.p);
    d.set(wsSnap(d.x), wsSnap(d.y), wsSnap(d.z));
    wsTxMove(g.tx, d); P.position.copy(g.p).add(d);
  } else if (WS.mode === 'rotate') wsTxTurn(g.tx, P.quaternion.clone().multiply(g.q.clone().invert()));
  else {
    const f = P.scale.clone();
    ['x', 'y', 'z'].forEach(k => { f[k] = Math.max(0.05, f[k]); });
    if (!g.one) { const k = ['x', 'y', 'z'].reduce((m, a) => (Math.abs(f[a] - 1) > Math.abs(f[m] - 1) ? a : m), 'x'); f.setScalar(f[k]); }   // several shapes grow evenly
    wsTxScale(g.tx, f, g.one);
  }
  wsCheckBed(); wsInspectorValues();
}

function wsGizmoEnd() {
  WS.gz = null;
  setTimeout(() => { wsAttachGizmo(); wsCommit(); }, 0);   // after the handles have finished their own clean-up
}

function wsRay(e) {
  const rect = WS.r.domElement.getBoundingClientRect(), ray = new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1), WS.cam);
  return ray;
}

function wsPick(e) {
  const hit = wsRay(e).intersectObjects(WS.objs.filter(o => o.mesh.visible && (!WS.mini || o === WS.mini.o)).map(o => o.mesh), false)[0];
  return hit ? { o: hit.object.userData.o, hit } : { o: null, hit: null };
}

function wsBindPointer() {
  const el = WS.r.domElement;
  let down = null;                                         // the press in progress: { id, x, y, o, hit, add, moved, tx, plane, start }
  const end = (e, cancel) => {
    if (!down || e.pointerId !== down.id) return;
    const d = down; down = null;
    WS.orbit.enabled = true;
    if (d.tx && d.did) { if (cancel) wsTxMove(d.tx, new THREE.Vector3()); wsAttachGizmo(); wsCheckBed(); wsCommit(); return; }
    if (cancel || d.moved) return;
    if (WS.mini) { if (d.hit) wsMiniPick(d.hit); return; }
    if (WS.pickFace) { if (d.o) wsLayFlat(d.o, d.hit); return; }
    if (WS.repeat) return;
    if (!d.o) { if (!d.add) { wsSelect([]); if (wsPhone()) wsSheet(''); } return; }
    if (d.add) wsToggleSel(d.o); else if (!(d.o.group && WS.sel.length === 1 && WS.sel[0] === d.o)) wsSelect([d.o]);       // a member picked in the list stays picked
    if (wsPhone() && WS.sel.length) wsSheet('edit');
  };
  el.addEventListener('pointerdown', e => {
    WS.fly = null;
    // A second finger: put back whatever the first one was dragging and let the view zoom.
    if (down) { end({ pointerId: down.id }, true); return; }
    if (WS.gz && !e.isPrimary) {
      if (WS.gz.tx) WS.gz.tx.items.forEach(i => { i.o.mesh.position.copy(i.p); i.o.mesh.quaternion.copy(i.q); i.o.mesh.scale.copy(i.s); });
      WS.tc.dragging = false; WS.tc.axis = null; return;
    }
    if (e.button !== 0 || WS.tc.axis || WS.tc.dragging) return;
    const p = wsPick(e), touch = e.pointerType === 'touch';
    down = { id: e.pointerId, x: e.clientX, y: e.clientY, o: p.o, hit: p.hit, add: e.shiftKey || WS.multi, moved: false };
    if (!p.o || WS.mini || WS.pickFace || WS.repeat || p.o.locked) return;
    if (!WS.sel.includes(p.o)) { if (touch || down.add) return; wsSelect([p.o]); }       // on a touch screen only a picked shape slides, so looking around never moves things
    down.tx = wsTxBegin(WS.sel);
    down.plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -p.hit.point.z);
    down.start = p.hit.point.clone();
    WS.orbit.enabled = false;
    try { el.setPointerCapture(e.pointerId); } catch (err) { /* the pointer is already gone */ }
  });
  el.addEventListener('pointermove', e => {
    if (!down || e.pointerId !== down.id) return;
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > (e.pointerType === 'touch' ? 8 : 4)) down.moved = true;
    if (!down.tx || !down.moved) return;
    const pt = wsRay(e).ray.intersectPlane(down.plane, new THREE.Vector3());
    if (!pt) return;                                       // pointing at the sky
    const lim = WS.bed, d = pt.sub(down.start);            // a low camera angle would otherwise fling shapes into the distance
    d.set(wsSnap(Math.max(-lim, Math.min(lim, d.x))), wsSnap(Math.max(-lim, Math.min(lim, d.y))), 0);
    wsTxMove(down.tx, d); down.did = true;
    WS.pivot.position.copy(down.tx.c).add(d);
    wsCheckBed();
  });
  el.addEventListener('pointerup', e => end(e, false));
  el.addEventListener('pointercancel', e => end(e, true));
  el.addEventListener('dblclick', e => {
    const p = wsPick(e);
    if (!p.o || WS.mini) return;
    if (p.o.gen) { wsOpenMini(p.o); return; }
    if (p.o.cat === 'drawing') { wsDraw(p.o); return; }
    const t = wsById('ws-text');
    if (t) { t.focus(); t.select(); }
  });
}

// ---------------------------------------------------------------- buttons and keys

function wsBindUI() {
  const root = wsEl.root;
  wsBindPointer();
  ['pointerdown', 'pointermove', 'pointerup', 'wheel', 'touchmove', 'keydown', 'input'].forEach(t => root.addEventListener(t, () => wsWake(800), { passive: true }));

  // Hold a slide / spin / size button to keep going. One undo step is kept when it is let go.
  let hold = null;
  const holdStop = () => {
    if (!hold) return;
    clearTimeout(hold.t0); clearInterval(hold.t1);
    const did = hold.did; hold = null;
    if (did) wsCommit();
  };
  root.addEventListener('pointerdown', e => {
    if (!e.target.closest('.ws-pop')) wsMenu(null);
    WS.pressing = !!e.target.closest('.ws-side');          // see wsRenderSide
    const b = e.target.closest('[data-hold]');
    if (!b || e.button !== 0) return;
    holdStop();
    const h = hold = { did: false }, tick = () => { if (wsChange(b.dataset.a, true)) h.did = true; };
    tick();
    h.t0 = setTimeout(() => { h.t1 = setInterval(tick, Number(b.dataset.hold)); }, 350);
  });
  const release = () => { holdStop(); if (WS.pressing) setTimeout(() => { WS.pressing = false; if (WS.sideStale) wsRenderSide(); }, 0); };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  window.addEventListener('blur', release);

  root.addEventListener('click', e => {
    const b = e.target.closest('[data-a],[data-v],[data-set],[data-add]');
    if (!b) { const li = e.target.closest('li[data-id],li[data-group]'); if (li) wsListClick(e, li); return; }
    if (b.dataset.hold && e.detail > 0) return;            // mouse and touch presses were handled on pointerdown; keyboard presses come here
    if (b.dataset.v) wsView(b.dataset.v);
    else if (b.dataset.set) { WS.set = b.dataset.set; WS.q = ''; wsById('ws-q').value = ''; wsRenderCatalog(); wsById('ws-cards').scrollTop = 0; }
    else if (b.dataset.add) wsAddFromCatalog(b.dataset.add);
    else wsAction(b.dataset.a, b);
  });
  wsEl.side.addEventListener('input', wsSideInput);
  wsEl.side.addEventListener('change', e => { if (e.target.id === 'ws-name' || e.target.type === 'color' || e.target.dataset.p) wsCommit(); wsSideChange(e.target); });
  wsEl.side.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) e.target.blur(); });
  wsById('ws-bed').addEventListener('change', e => { WS.bed = Number(e.target.value); wsBuildBed(); wsCheckBed(); wsSave(); });
  wsById('ws-q').addEventListener('input', e => { WS.q = e.target.value.trim().toLowerCase(); wsRenderCatalog(); });
  wsById('ws-file').addEventListener('change', e => { wsImportFiles([...e.target.files]); e.target.value = ''; });
  const st = wsEl.stage, isFile = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
  st.addEventListener('dragover', e => { if (isFile(e)) { e.preventDefault(); st.classList.add('dragover'); } });
  st.addEventListener('dragleave', e => { if (!st.contains(e.relatedTarget)) st.classList.remove('dragover'); });
  st.addEventListener('drop', e => { e.preventDefault(); st.classList.remove('dragover'); wsImportFiles([...e.dataTransfer.files]); });

  window.addEventListener('keydown', wsKey);
  document.addEventListener('visibilitychange', () => { if (document.hidden) wsSave(); });
}

function wsKey(e) {
  if (!WS.ready || !document.body.classList.contains('on-workshop') || document.querySelector('.site-modal')) return;
  const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
  if (k === 'escape') {
    if (document.querySelector('.ws-menu:not([hidden])')) wsMenu(null);
    else if (WS.pickFace) wsPickFace(false);
    else if (WS.repeat) wsRepeatEnd(false);
    else if (WS.mini) wsCloseMini();
    else if (WS.checkOpen) wsCheckOpen(false);
    else if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) e.target.blur();
    else wsSelect([]);
    return;
  }
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  const go = fn => { e.preventDefault(); fn(); };
  if (mod) {
    if (k === 'z') go(() => (e.shiftKey ? wsAction('redo') : wsAction('undo')));
    else if (k === 'y') go(() => wsAction('redo'));
    else if (k === 'd') go(() => wsAction('dup'));
    else if (k === 'a') go(() => { wsCloseMini(); wsSelect(WS.objs.filter(o => o.mesh.visible && !o.locked)); });
    return;
  }
  if (WS.mini || WS.repeat) return;
  const arrow = { arrowleft: '-1,0,0', arrowright: '1,0,0', arrowup: '0,1,0', arrowdown: '0,-1,0', pageup: '0,0,1', pagedown: '0,0,-1' }[k];
  if (k === 'delete' || k === 'backspace') go(wsDelete);
  else if (k === 'm' || k === 'r' || k === 's') wsAction('mode:' + { m: 'translate', r: 'rotate', s: 'scale' }[k]);
  else if (k === 'g') { wsAction('step:' + (WS.step ? 0 : WS.lastStep)); wsToast('Snap ' + (WS.step ? 'on (' + WS.step + ' mm)' : 'off')); }
  else if (k === 'b') wsAction('drop');
  else if (k === 'h') wsToggle('hidden');
  else if (k === 'f') wsFocus();
  else if (arrow && WS.sel.length) go(() => { WS.nudge = e.shiftKey ? (WS.step || 1) * 5 : e.altKey ? 1 : 0; wsChange('nudge:' + arrow); WS.nudge = 0; });
}

function wsMenu(id) {
  ['save', 'more'].forEach(m => {
    const el = wsById('ws-menu-' + m), open = m === id && el.hidden;
    el.hidden = !open;
    el.previousElementSibling.setAttribute('aria-expanded', String(open));
  });
}

// Phone panels: '' (none), 'add', 'edit' or 'list'. On a wide screen every panel is always visible and this does nothing.
function wsSheet(s) {
  if (wsEl.app.dataset.sheet === s) return;
  wsEl.app.dataset.sheet = s;
  wsEl.root.querySelectorAll('.ws-nav button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.a === 'sheet:' + s && !!s)));
  wsResize();
}

function wsAction(a, btn) {
  if (a.startsWith('menu:')) { wsMenu(a.slice(5)); return; }
  if (btn && btn.closest('.ws-menu')) wsMenu(null);
  if (a.startsWith('sheet:')) {
    const s = a.slice(6);
    if (s === 'edit' && !WS.sel.length) { wsToast('Tap a shape first.'); return; }
    wsSheet(wsEl.app.dataset.sheet === s ? '' : s); return;
  }
  if (a === 'help') { wsHelp(); return; }
  if (a === 'terms') { wsDialog('Terms', wsById('site-disclaimer').innerHTML.replace('<details>', '<details open>')); return; }
  if (a === 'back') { location.hash = ''; return; }
  wsCloseMini();                                           // anything else finishes the generator's controls first
  if (a === 'miniclose') return;
  if (!WS.ready) return;
  if (a.startsWith('rep:')) { const [k, v] = a.slice(4).split('='); wsRepeatSet(k, v); wsRenderSide(); return; }
  if (a === 'repdone' || a === 'repcancel') { wsRepeatEnd(a === 'repdone'); return; }
  wsRepeatEnd(true);                                       // and keeps the copies that are being shown
  if (WS.pickFace) wsPickFace(false);
  if (a === 'check') { wsCheckOpen(!WS.checkOpen); return; }
  if (a.startsWith('fix:')) { wsFix(a.slice(4)); return; }
  if (a.startsWith('size:')) { if (wsPhone()) wsSheet('edit'); const el = wsEl.side.querySelector(`[data-size="${a.slice(5)}"]`); if (el) { el.focus(); el.select(); } return; }
  if (a.startsWith('step:')) { WS.step = Number(a.slice(5)); if (WS.step) WS.lastStep = WS.step; wsAttachGizmo(); wsRenderSide(); wsSave(); }
  else if (a.startsWith('mode:')) { WS.mode = a.slice(5); wsAttachGizmo(); wsRenderSide(); }
  else if (a.startsWith('align:')) wsAlign(a.slice(6));
  else if (a === 'group') wsGroup();
  else if (a === 'ungroup') wsUngroup();
  else if (a === 'hole') wsToggleHole();
  else if (a === 'repeat') wsRepeatStart();
  else if (a === 'flat') wsPickFace(true);
  else if (a === 'even') { WS.even = !WS.even; wsRenderSide(); }
  else if (a === 'draw') { if (wsPhone()) wsSheet(''); wsDraw(); }
  else if (a === 'redraw') { if (WS.sel[0]) wsDraw(WS.sel[0]); }
  else if (a === 'projects') wsProjects();
  else if (a === 'saveProject') wsSaveProjectFile();
  else if (a.startsWith('bool-')) wsBoolean(a.slice(5));
  else if (/^(nudge|turn|grow|color|drop|center|mirror|straight)\b/.test(a)) wsChange(a);
  else if (a === 'edit') { const o = WS.sel[0]; if (o && o.gen) wsOpenMini(o); }
  else if (a === 'import') wsById('ws-file').click();
  else if (a === 'export') wsExport();
  else if (a === 'exportObj') wsExportObj();
  else if (a === 'undo') wsUndo();
  else if (a === 'redo') wsRedo();
  else if (a === 'clear') { if (WS.objs.length) { WS.objs.slice().forEach(wsRemove); wsSelect([]); wsCommit(); wsToast('Everything removed.', wsUndoAct(), 9000); } }
  else if (a === 'textgen') location.hash = '#/generator/SLOT-101';
  else if (a === 'dup') wsDuplicate();
  else if (a === 'del') wsDelete();
  else if (a === 'lock') wsToggle('locked');
  else if (a === 'bringback') wsBringBack();
  else if (a === 'swap') wsSelect(wsUnits(WS.sel).reverse().flat());
  else if (a === 'multi') { WS.multi = !WS.multi; wsRenderSide(); if (WS.multi) { if (wsPhone()) wsSheet(''); wsToast('Now ' + (wsPhone() ? 'tap' : 'click') + ' more shapes to add them.', null, 4000); } }
}

// ---------------------------------------------------------------- add panel

// Generator cards use the small homepage tile art (js/tile-colors.js lists the generators that have it).
function wsCard(i) {
  const id = i.img && tileId(i.img);
  const src = id && typeof TILE_COLORS !== 'undefined' && TILE_COLORS[id] ? `${TILE_DIR}${id}.webp` : i.img || i.thumb;
  const ic = i.prop ? `<span class="ws-prop" style="background-position:${i.at[0]}% ${i.at[1]}%"></span>` : src ? `<img src="${escapeHTML(src)}" alt="" loading="lazy" draggable="false">` : `<span class="ws-emoji">${i.icon}</span>`;
  return `<button class="ws-card" data-add="${escapeHTML(i.id)}" title="${escapeHTML(i.name)}">${ic}<span>${escapeHTML(i.name)}</span></button>`;
}

function wsRenderCatalog() {
  const q = WS.q;
  wsById('ws-sets').innerHTML = WS.sets.map(s => `<button class="ws-chip" data-set="${s.id}" aria-pressed="${s.id === WS.set && !q}">${escapeHTML(s.name)}</button>`).join('') + `<button class="ws-chip ws-draw-chip" data-a="draw" title="Draw an outline or use a picture">${wsIcon('edit')}Draw</button>`;
  const sets = q ? WS.sets.map(s => ({ s, items: s.items.filter(i => !i.hidden && i.name.toLowerCase().includes(q)) })).filter(x => x.items.length) : [{ s: null, items: WS.sets.find(s => s.id === WS.set).items.filter(i => !i.hidden) }];
  const grid = items => `<div class="ws-grid-set">${items.map(wsCard).join('')}</div>`, kinds = items => [...new Set(items.map(i => i.kind))];      // the Items tab is split by kind
  wsById('ws-cards').innerHTML = sets.length ? sets.map(x => x.s ? `<h5>${escapeHTML(x.s.name)}</h5>${grid(x.items)}` : kinds(x.items).map(k => (k ? `<h5>${escapeHTML(k)}</h5>` : '') + grid(x.items.filter(i => i.kind === k))).join('')).join('') : '<p class="ws-note">Nothing matches that search.</p>';
}

// ---------------------------------------------------------------- edit panel

const WS_COLORS = ['#ff5252', '#ff9f1c', '#ffd400', '#7bd34a', '#00c2a8', '#4aa3ff', '#7a5cff', '#ff6ec7', '#ffffff', '#9aa5b1', '#6b4a2f', '#222222'];

function wsBtn(a, icon, label, tip, hold) {
  return `<button class="ws-b" data-a="${a}"${hold ? ` data-hold="${hold}"` : ''} title="${tip || label}">${wsIcon(icon)}<span>${label}</span></button>`;
}

// Only the buttons of the chosen tool are shown: Move, Turn or Size.
function wsPadHTML() {
  if (WS.mode === 'rotate') {
    return `<div class="ws-pad">${wsBtn('turn:z,15', 'spinl', 'Spin left', '15 degrees', 110)}${wsBtn('turn:z,-15', 'spinr', 'Spin right', '15 degrees', 110)}${wsBtn('turn:z,90', 'quarter', 'Quarter', 'Quarter turn')}${wsBtn('mirror', 'mirror', 'Mirror')}
      ${wsBtn('turn:x,90', 'tip', 'Tip over')}${wsBtn('turn:y,90', 'roll', 'Roll')}${wsBtn('turn:x,180', 'flip', 'Flip', 'Upside down')}${wsBtn('straight', 'straight', 'Reset', 'Undo all turning')}</div>`;
  }
  if (WS.mode === 'scale') {
    const g = (f, i, l) => wsBtn('grow:' + f, i, l, '', 150);
    return `<div class="ws-pad">${g('1.1,1.1,1.1', 'bigger', 'Bigger')}${g('1,1,1.1', 'taller', 'Taller')}${g('1.1,1,1', 'wider', 'Wider')}${g('1,1.1,1', 'deeper', 'Deeper')}
      ${g('0.9,0.9,0.9', 'smaller', 'Smaller')}${g('1,1,0.9', 'flatter', 'Shorter')}${g('0.9,1,1', 'thinner', 'Narrower')}${g('1,0.9,1', 'shallower', 'Slimmer')}</div>`;
  }
  const n = (d, i, l) => wsBtn('nudge:' + d, i, l, '', 60);
  return `<div class="ws-pad"><i></i>${n('0,1,0', 'back2', 'Back')}<i></i>${n('0,0,1', 'up', 'Lift')}
    ${n('-1,0,0', 'left', 'Left')}${wsBtn('center', 'middle', 'Middle', 'Middle of the bed')}${n('1,0,0', 'right', 'Right')}${n('0,0,-1', 'down', 'Lower')}
    <i></i>${n('0,-1,0', 'front2', 'Front')}<i></i>${wsBtn('drop', 'bed', 'To bed', 'Put it on the bed (B)')}</div>`;
}

// Millimetre sliders show the real size, also when the shape has been made bigger or smaller since.
function wsFieldText(f, v, o) {
  if (f.unit !== 'mm' || !o) return v + (f.unit ? (f.unit === '%' ? '%' : ' ' + f.unit) : '');
  if (f.ax) return wsMm(v * Math.abs(o.mesh.scale[f.ax])) + ' mm';
  return wsMm(v * Math.abs(/^(thick|thickness|tall|len)$/.test(f.k) ? o.mesh.scale.z : o.mesh.scale.x)) + ' mm';
}
function wsSlider(attr, f, v, o, off = '') {
  return `<label class="ws-range"${off}><span>${f.label}</span><output>${wsFieldText(f, v, o)}</output><input type="range" ${attr} min="${f.min}" max="${f.max}" step="${f.step}" value="${v}"></label>`;
}

function wsCombineHTML() {
  const sel = WS.sel, units = wsUnits(sel), whole = units.length === 1 && sel[0].group && sel.length > 1;
  if (sel.length < 2) return '';
  if (whole) return `<div class="ws-block"><button class="ws-b ws-wide" data-a="ungroup">${wsIcon('ungroup')}<span>Ungroup</span></button>
    <div class="ws-two">${wsBtn('bool-union', 'merge', 'Merge into one', 'Join them into one shape for good')}${wsBtn('bool-intersect', 'overlap', 'Keep overlap', 'Keep only the part they share')}</div></div>`;
  const n = u => `<b>${escapeHTML(u.length > 1 ? 'the group' : u[0].name)}</b>`, al = (k, t) => `<button data-a="align:${k}">${t}</button>`;
  return `<div class="ws-block"><h5>Combine</h5><div class="ws-four">${wsBtn('group', 'group', 'Group', 'Keep them together, still separate shapes')}${wsBtn('bool-union', 'merge', 'Merge', 'Join them into one shape')}${wsBtn('bool-subtract', 'cut', 'Cut', 'Cut the others out of the first')}${wsBtn('bool-intersect', 'overlap', 'Overlap', 'Keep only the part they share')}</div>
    <p class="ws-note">Cut takes ${units.length === 2 ? n(units[1]) : units.length - 1 + ' shapes'} out of ${n(units[0])}. ${units.length === 2 ? '<button class="ws-link" data-a="swap">Swap</button>' : ''}</p></div>
    <div class="ws-block"><h5>Line up with ${n(units[0])}</h5><div class="ws-align"><span>Sides</span>${al('x:min', 'Left')}${al('x:mid', 'Middle')}${al('x:max', 'Right')}<span>Depth</span>${al('y:min', 'Front')}${al('y:mid', 'Middle')}${al('y:max', 'Back')}</div>
    <button class="ws-b ws-wide" data-a="align:stack">${wsIcon('stack')}<span>Stack on top</span></button></div>`;
}

function wsParamHTML(o) {
  const item = WS.cat[o.cat], f = (item && item.fields) || [], off = x => (x.if && !x.if(o.params) ? ' hidden' : '');
  if (!f.length) return '';
  const one = x => (x.options ? `<label class="ws-pick"${off(x)}><span>${x.label}</span><select data-p="${x.k}" class="bp-input">${x.options.map(([v, l]) => `<option value="${v}"${String(v) === String(o.params[x.k]) ? ' selected' : ''}>${l}</option>`).join('')}</select></label>` : wsSlider(`data-p="${x.k}"`, x, o.params[x.k], o, off(x)));
  return `<div class="ws-block">${o.cat === 'text' ? `<textarea id="ws-text" data-p="text" rows="2" maxlength="300" class="bp-input" aria-label="Text">${escapeHTML(o.params.text)}</textarea>` : ''}
    ${o.cat === 'drawing' ? `<button class="ws-b ws-wide ws-hot" data-a="redraw">${wsIcon('edit')}<span>Change the drawing</span></button>` : ''}${f.map(one).join('')}
    ${o.cat === 'text' ? '<button class="ws-link" data-a="textgen">Plaques and more in the Text Generator</button>' : ''}</div>`;
}

function wsColourHTML() {
  const o = WS.sel[0], list = wsColours(o), one = WS.sel.length === 1, any = wsHex(o.color);
  if (WS.sel.every(x => x.hole)) return '';
  const each = one && list.length > 1 ? `<p class="ws-note">Its own colors. Press one to change it.</p><div class="ws-colors">${list.slice(0, 21).map((c, i) => `<label class="ws-sw" style="background:${wsHex(c)}" title="${wsHex(c)}"><input type="color" data-pal="${i}" value="${wsHex(c)}" aria-label="Color ${i + 1}"></label>`).join('')}</div><p class="ws-note">Or one color for all of it:</p>` : '';
  return `<div class="ws-block"><h5>Color</h5>${each}<div class="ws-colors">${WS_COLORS.map(c => `<button class="ws-sw" data-a="color:${c}" style="background:${c}" aria-label="Color ${c}" aria-pressed="${list.length === 1 && c === any}"></button>`).join('')}<label class="ws-sw ws-any" title="Any color"><input type="color" id="ws-anycolor" value="${any}" aria-label="Any color"></label></div></div>`;
}

function wsInspectorHTML() {
  const sel = WS.sel;
  if (WS.mini) return '';
  if (WS.repeat) return wsRepeatHTML();
  if (!sel.length) return '';
  const o = sel[0], one = sel.length === 1, locked = sel.every(x => x.locked), whole = !one && wsUnits(sel).length === 1;
  const size = (k, l) => `<label><span>${l}</span><input type="text" inputmode="decimal" data-size="${k}" aria-label="${l}, millimeters" autocomplete="off"></label>`;
  const head = one ? `<input type="text" id="ws-name" maxlength="60" value="${escapeHTML(o.name)}" aria-label="Name">` : `<h4>${whole ? 'Group of ' + sel.length : sel.length + ' shapes'}</h4>`;
  if (locked) return `<div class="ws-block">${head}<button class="ws-b ws-wide" data-a="lock">${wsIcon('unlock')}<span>Unlock to change it</span></button></div>`;
  const seg = [['translate', 'move', 'Move', 'M'], ['rotate', 'turn', 'Turn', 'R'], ['scale', 'size', 'Size', 'S']], on = (a, icon, label, tip, press) => `<button class="ws-b" data-a="${a}" aria-pressed="${press}" title="${tip}">${wsIcon(icon)}<span>${label}</span></button>`;
  return `<div class="ws-block">${head}
      <div class="ws-size">${size('x', 'Wide')}${size('y', 'Deep')}${size('z', 'Tall')}<button data-a="even" aria-pressed="${WS.even}" title="${WS.even ? 'Sizes change together. Press to change one side alone.' : 'Each side changes alone. Press to keep the proportions.'}" aria-label="Keep proportions">${wsIcon('link')}</button></div>
      ${one && o.gen ? `<button class="ws-b ws-wide ws-hot" data-a="edit">${wsIcon('edit')}<span>Change this shape</span></button>` : ''}
      <div class="ws-three">${wsBtn('dup', 'copy', 'Copy', 'Copy (Ctrl+D)')}${wsBtn('repeat', 'repeat', 'Repeat', 'Copies in a row, grid or circle')}${wsBtn('del', 'trash', 'Delete', 'Delete (Del)')}
        ${on('hole', 'hole', 'Hole', 'Make it a hole that cuts other shapes', sel.every(x => x.hole))}${on('multi', 'multi', WS.multi ? 'Picking' : 'Pick more', 'Pick more shapes (or hold Shift)', WS.multi)}${wsBtn('lock', 'lock', 'Lock', 'Keep it from moving')}</div></div>
    ${wsCombineHTML()}
    ${one && o.params ? wsParamHTML(o) : ''}
    <div class="ws-seg ws-modes" role="group" aria-label="Tool">${seg.map(([m, i, l, k]) => `<button data-a="mode:${m}" aria-pressed="${WS.mode === m}" title="${l} (${k})">${wsIcon(i)}<span>${l}</span></button>`).join('')}</div><div class="ws-block">
      ${wsPadHTML()}
      ${WS.mode === 'scale' ? '' : `<div class="ws-steps"><span>Snap</span>${[[0, 'Off'], [1, '1'], [5, '5'], [10, '10 mm']].map(([n, l]) => `<button data-a="step:${n}" aria-pressed="${WS.step === n}">${l}</button>`).join('')}</div>`}
      ${WS.mode === 'translate' ? '<label class="ws-lift"><span>Above the bed</span><input type="text" inputmode="decimal" data-lift aria-label="Height above the bed, millimeters" autocomplete="off"></label>' : ''}</div>
    ${wsColourHTML()}`;
}

function wsListHTML() {
  const sel = WS.sel;
  if (!WS.objs.length) return '<h5>Shapes</h5><p class="ws-note">Nothing here yet.</p>';
  const row = o => `<li data-id="${o.id}" class="${sel.includes(o) ? 'sel' : ''}${o.hidden ? ' off' : ''}${o.group ? ' in' : ''}">
      <button class="n"><i class="${o.hole ? 'hole' : ''}" style="background:${o.hole ? 'none' : wsColours(o).length > 1 ? `linear-gradient(90deg, ${wsColours(o).slice(0, 4).map(wsHex).join(', ')})` : wsHex(o.color)}"></i>${escapeHTML(o.name)}</button>
      <button data-t="hidden" title="${o.hidden ? 'Show' : 'Hide'}" aria-label="${o.hidden ? 'Show' : 'Hide'} ${escapeHTML(o.name)}">${wsIcon(o.hidden ? 'eyeoff' : 'eye')}</button>
      <button data-t="locked" class="${o.locked ? 'on' : ''}" title="${o.locked ? 'Unlock' : 'Lock'}" aria-label="${o.locked ? 'Unlock' : 'Lock'} ${escapeHTML(o.name)}">${wsIcon(o.locked ? 'lock' : 'unlock')}</button></li>`;
  return `<h5>Shapes (${WS.objs.length})</h5><ul class="ws-list">${wsUnits(WS.objs.slice().reverse()).map(u => (u.length > 1 ? `<li data-group="${u[0].group}" class="${u.every(o => sel.includes(o)) ? 'sel' : ''}"><button class="n">${wsIcon('group')} Group of ${u.length}</button></li>` : '') + u.map(row).join('')).join('')}</ul>`;
}

function wsListClick(e, li) {
  const gid = Number(li.dataset.group), o = WS.objs.find(x => (gid ? x.group === gid : x.id === Number(li.dataset.id))), t = e.target.closest('button[data-t]');
  if (!o) return;
  wsCloseMini(); wsRepeatEnd(true);
  if (t) wsToggle(t.dataset.t, o);
  else if (e.shiftKey || e.ctrlKey || e.metaKey || WS.multi) wsToggleSel(o);
  else { wsSelect([o], !gid); if (wsPhone()) wsSheet('edit'); }
}

function wsRenderSide() {
  // Replacing the panel between a press and its click would swallow the click (typing a name, then pressing a button), so wait for it.
  if (WS.pressing) { WS.sideStale = true; wsInspectorValues(); return; }
  WS.sideStale = false;
  const act = document.activeElement, inside = act && wsEl.side.contains(act), sel = WS.sel.map(o => o.id).join();
  const typing = inside && act.matches('input:not([type=checkbox]),textarea') && WS.sideSel === sel;
  if (!typing) {
    const key = inside && (act.id ? '#' + act.id : act.dataset.a ? `[data-a="${act.dataset.a}"]` : act.dataset.p ? `[data-p="${act.dataset.p}"]` : null);
    wsById('ws-insp').innerHTML = wsInspectorHTML();
    const again = key && wsById('ws-insp').querySelector(key);
    if (again) again.focus({ preventScroll: true });       // keep the keyboard on the same button
  }
  WS.sideSel = sel;
  wsById('ws-shapes').innerHTML = wsListHTML();
  wsById('ws-empty').hidden = !WS.ready || WS.objs.length > 0;
  wsById('ws-nav-count').textContent = WS.objs.length ? `Shapes (${WS.objs.length})` : 'Shapes';
  wsById('ws-nav-edit').disabled = !WS.sel.length;
  if (!WS.sel.length && wsEl.app.dataset.sheet === 'edit') wsSheet('');
  wsEl.root.querySelector('[data-a="undo"]').disabled = WS.hi <= 0;
  wsEl.root.querySelector('[data-a="redo"]').disabled = WS.hi >= WS.hist.length - 1;
  wsInspectorValues();
}

// Fills the number boxes. A box that is being typed in is left alone unless all is set.
function wsInspectorValues(all) {
  if (!WS.sel.length || WS.mini || WS.repeat) return;
  const b = wsUnionBox(WS.sel), z = b.getSize(new THREE.Vector3());
  wsEl.side.querySelectorAll('[data-size],[data-lift]').forEach(el => { if (all || el !== document.activeElement) el.value = wsMm(el.dataset.size ? z[el.dataset.size] : Math.max(0, b.min.z)); });
}

// Number boxes act when they are finished (Enter, or moving on), not on every key.
function wsSideChange(t) {
  if (t.dataset.size) { if (t.value !== wsMm(wsUnionBox(WS.sel).getSize(new THREE.Vector3())[t.dataset.size])) wsSetSize(t.dataset.size, wsParseSize(t.value)); }
  else if ('lift' in t.dataset) wsSetLift(t.value.trim() === '0' ? 0 : wsParseSize(t.value));
}

// Rebuilds a catalog shape with new settings, keeping its place and what it stands on.
function wsSetParams(o, p) {
  const low = wsBox(o).min.z;
  o.params = { ...o.params, ...p };
  o.geo.dispose(); o.geo = wsCentre(WS.cat[o.cat].build(o.params)); o.cut = null; o.cutKey = null;
  wsShow(o);
  o.mesh.position.z += low - wsBox(o).min.z;
  wsAttachGizmo(); wsCheckBed(); wsInspectorValues();
}

function wsSideInput(e) {
  const t = e.target, o = WS.sel[0], out = t.type === 'range' && t.parentElement.querySelector('output');
  if (out) out.textContent = t.dataset.p ? wsFieldText(WS.cat[o.cat].fields.find(x => x.k === t.dataset.p), t.value, o) : t.value + out.textContent.replace(/^[-\d.]+/, '');
  if (t.dataset.rep) { wsRepeatSet(t.dataset.rep, t.type === 'checkbox' ? t.checked : t.value); return; }
  if (!o) return;
  if (t.id === 'ws-name') { if (t.value.trim()) o.name = t.value.trim(); }
  else if (t.id === 'ws-anycolor') wsChange('color:' + t.value, true);
  else if (t.dataset.pal) { wsChange('color:' + t.dataset.pal + ',' + t.value, true); t.parentElement.style.background = t.value; }
  else if (t.dataset.p) {
    const f = WS.cat[o.cat].fields.find(x => x.k === t.dataset.p), hit = f && f.options && f.options.find(x => String(x[0]) === t.value);
    wsSetParams(o, { [t.dataset.p]: hit ? hit[0] : f ? Number(t.value) : t.value });
    // Settings that do nothing with this choice step aside.
    WS.cat[o.cat].fields.forEach(x => { if (x.if) wsEl.side.querySelector(`[data-p="${x.k}"]`).parentElement.hidden = !x.if(o.params); });
  }
}

// ---------------------------------------------------------------- merge / cut / overlap

// Combining for good, unlike holes, which stay movable. The work is done by three-bvh-csg in the background (js/workshop-worker.js).
// It works best on closed shapes; open or self-overlapping ones may give rough results. Every shape keeps its colours.
async function wsBoolean(op) {
  if (WS.combining) return;
  const parts = WS.sel.filter(o => o.mesh.visible && !o.locked);
  if (parts.length < 2) { wsToast('Pick two or more shapes that are not locked.'); return; }
  // Merge joins the solids and then takes out the holes that were picked with them. Cut and Overlap treat a hole like any other shape.
  const solids = parts.filter(o => !o.hole), bake = op === 'union' && solids.length && solids.length < parts.length;
  const list = bake ? solids.concat(parts.filter(o => o.hole)) : parts, first = wsUnits(list)[0].length;
  const ops = list.slice(1).map((o, i) => (bake ? (o.hole ? 'subtract' : 'union') : op === 'subtract' && i + 1 < first ? 'union' : op));       // a group counts as one thing to cut from
  const base = wsUnionBox(op === 'subtract' ? list.slice(0, first) : [list[0]]);
  if (op !== 'union' && !list.slice(op === 'subtract' ? first : 1).some(o => wsBox(o).intersectsBox(base))) { wsToast('Those shapes do not touch. Slide them into each other first.'); return; }
  WS.combining = true; wsEl.app.classList.add('busy');
  wsToast('Combining shapes…', null, 60000);
  const at = WS.hi;
  try {
    const pal = [], data = list.map(o => {
      const own = wsColours(o).map(c => { let i = pal.indexOf(c); if (i < 0) { i = pal.length < 250 ? pal.push(c) - 1 : 0; } return i; }), t = wsTriangles(o, o.geo);
      t.col = t.col.map(k => own[k] || 0);
      return t;
    });
    const r = await wsWork('solid', 'solve', { parts: data, ops, keep: 0 }, data.map(p => p.pos.buffer));
    if (WS.hi !== at || parts.some(o => !WS.objs.includes(o))) { wsToast('The shapes changed, so nothing was combined.'); return; }
    if (!r.pos.length) { wsToast(op === 'intersect' ? 'Those shapes share no space, so nothing would be left.' : 'Nothing would be left, so nothing was changed.'); return; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(r.pos, 3));
    g.computeBoundingBox();
    const c = g.boundingBox.getCenter(new THREE.Vector3()), used = [...new Set(r.col)].sort((a, b) => a - b);
    wsCentre(g);
    if (used.length > 1) g.userData.ci = r.col.map(k => used.indexOf(k));
    const word = { union: 'Merged', subtract: 'Cut', intersect: 'Overlap' }[op], group = parts.every(o => o.group === parts[0].group) && WS.objs.some(o => o.group === parts[0].group && !parts.includes(o)) ? parts[0].group : null;
    parts.forEach(wsRemove);
    WS.multi = false;
    const colours = used.map(k => pal[k]);
    const o = wsAddObject({ name: wsFreeName(op === 'subtract' ? list[0].name : word), geo: g, color: colours[0], pal: colours.length > 1 ? colours : null, hole: list[0].hole, group, pos: c.toArray(), quat: [0, 0, 0, 1], scale: [1, 1, 1] });
    wsSelect([o]); wsCommit();
    wsToast({ union: 'Merged into one shape.', subtract: 'Cut done.', intersect: 'Kept the part they share.' }[op], wsUndoAct());
  } catch (err) {
    console.error(err);
    wsToast('Could not combine those shapes. They may have gaps in their surface.', null, 5000);
  } finally { WS.combining = false; wsEl.app.classList.toggle('busy', WS.busy > 0); }
}

// ---------------------------------------------------------------- undo

// One shape as plain data, and the whole scene.
const wsSpec = o => ({ id: o.id, name: o.name, cat: o.cat, params: o.params, gen: o.gen, genParams: o.genParams, genState: o.genState, paints: o.paints, geo: o.geo, color: o.color, pal: o.pal, hole: o.hole, group: o.group, locked: o.locked, hidden: o.hidden,
  pos: o.mesh.position.toArray(), quat: o.mesh.quaternion.toArray(), scale: o.mesh.scale.toArray() });
const wsSnapshot = () => WS.objs.map(wsSpec);

function wsRestore(h) {
  WS.objs.slice().forEach(wsRemove);
  h.objs.forEach(s => wsAddObject(s));
  wsSelect(h.sel.map(id => WS.objs.find(o => o.id === id)).filter(Boolean), true);
  wsRefreshCuts(); wsCheckSoon(); wsCheckBed(); wsSave();
}

// Call after every finished change: keeps an undo step (unless nothing really changed), refreshes the panels and autosaves.
function wsCommit() {
  const objs = wsSnapshot(), sig = JSON.stringify(objs.map(({ geo, genParams, genState, paints, ...s }) => [s, geo.uuid]));
  const last = WS.hist[WS.hi];
  if (!last || last.sig !== sig) {
    WS.hist = WS.hist.slice(0, WS.hi + 1);
    WS.hist.push({ objs, sig, sel: WS.sel.map(o => o.id) });
    if (WS.hist.length > 80) WS.hist.shift();
    WS.hi = WS.hist.length - 1;
  }
  wsRefreshCuts(); wsRenderSide(); wsCheckBed(); wsCheckSoon(); wsSave();
}
function wsUndo() { if (WS.hi > 0) wsRestore(WS.hist[--WS.hi]); }
function wsRedo() { if (WS.hi < WS.hist.length - 1) wsRestore(WS.hist[++WS.hi]); }
