// Homepage world map: every group in BUNDLES is a region on one big 2D grid, with generators as tiles
// inside it. The camera pans (drag, wheel, arrow keys) and zooms (pinch, Ctrl+wheel, +/-). Selecting a
// tile snaps the camera to it and opens a details panel; selecting it again opens the generator.
// Layout is automatic: each group is sized to its tiles and packed in rings around the Workshop tile (the `at` and
// `size` fields in js/programs.js are ignored). See docs/homepage.md.

const WORLD = { CELL: 128, TILE: 128, PAD: 8, REGION_GAP: 16, MIN_K: 0.18, MAX_K: 2.4 };
const FAR_ON = 0.5, FAR_OFF = 0.56;   // zoom levels that switch the "far" look on and off (a gap, so it never flickers)
const SORT_MODES = {
  default: 'Groups, biggest in the middle',
  name: 'Groups, A to Z',
  newest: 'Groups, newest first',
  'flat-name': 'No groups, A to Z',
  'flat-newest': 'No groups, newest first'
};
const LAYOUT_KEY = 'mm-home-layout';   // the visitor's own sort and tile order, kept in this browser only
const EMPTY_CELL_SVG = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='128' height='128'%3E%3Crect x='1.5' y='1.5' width='109' height='109' rx='14' fill='%23ffffff' fill-opacity='0.025' stroke='%23ffffff' stroke-opacity='0.16' stroke-width='1.5' stroke-dasharray='5 6'/%3E%3C/svg%3E\")";

const worldState = {
  regions: [],
  bounds: { w: 1, h: 1 },
  cam: { x: 0, y: 0, k: 1 },
  sel: null,        // { type: 'tile'|'empty'|'group', region, prog?, col?, row? }
  anim: null,
  size: { w: 1, h: 1 },
  ready: false,
  applyRaf: 0,      // pending frame that writes the camera transform
  settleT: 0,       // timer that fires when the camera has stopped moving
  moving: false,    // true while the camera is moving (see worldMotion)
  far: false,       // zoomed far out: region names enlarge (see worldSettled)
  vpRect: null,     // cached viewport rectangle, so pointer moves never read layout
  miniBase: null,   // cached minimap background (regions), redrawn only when the layout changes
  miniOn: true,
  searchT: 0,
  panelKey: '',
  mode: 'default',
  groupOrder: [],   // group ids in the order they were packed when the visitor started rearranging
  order: {},        // custom tile order per group id, from drag and drop (see worldMoveTile)
  arranging: false
};

// The Workshop is a large tile in the middle of the map (not a generator). It occupies WORKSHOP.cols x WORKSHOP.rows cells
// starting at cell WORKSHOP.at, and opens the free-range 3D editor at #/workshop. See docs/workshop.md.
const WORKSHOP = { at: [0, 0], cols: 4, rows: 4 };

const wEl = {};

function worldClamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
function worldReducedMotion() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }

// ---------- layout ----------

// Columns and rows for a group of n tiles: close to square (counting the header row), with few unused cells.
function regionShape(n) {
  if (!n) return { w: 2, h: 1 };
  let best = null;
  for (let w = 2; w <= 9; w++) {
    const h = Math.ceil(n / w);
    const score = (w * h - n) * 1.2 + Math.abs(Math.log(w / (h + 1))) * 4 + (w > n ? 3 : 0);
    if (!best || score < best.score) best = { w, h, score };
  }
  return best;
}

// Packs the regions (already in priority order) around the Workshop: each goes to the free spot that touches
// something already placed and sits closest to the Workshop's centre, so the map grows outward in rings.
function layoutWorld(groups) {
  const C = WORLD.CELL, P = WORLD.PAD, G = WORLD.REGION_GAP;
  const regions = groups.map(g => {
    const { w, h } = regionShape(g.members.length);
    return { group: g, w, h, pw: w * C + P * 2, ph: (h + 1) * C + P * 2 };
  });
  const ws = { x: WORKSHOP.at[0] * C, y: WORKSHOP.at[1] * C, w: WORKSHOP.cols * C, h: WORKSHOP.rows * C };
  const placed = [ws];
  const wcx = ws.x + ws.w / 2, wcy = ws.y + ws.h / 2;
  const clash = (x, y, w, h) => placed.some(p => x < p.x + p.w + G && p.x < x + w + G && y < p.y + p.h + G && p.y < y + h + G);
  regions.forEach(r => {
    const xs = [], ys = [];
    placed.forEach(p => {
      xs.push(p.x + p.w + G, p.x - r.pw - G, p.x, p.x + p.w - r.pw);
      ys.push(p.y + p.h + G, p.y - r.ph - G, p.y, p.y + p.h - r.ph);
    });
    let best = null;
    for (const x of xs) for (const y of ys) {
      if (clash(x, y, r.pw, r.ph)) continue;
      const d = Math.hypot(x + r.pw / 2 - wcx, y + r.ph / 2 - wcy);
      if (!best || d < best.d - 0.5) best = { x, y, d };
    }
    r.px = best.x; r.py = best.y;
    placed.push({ x: r.px, y: r.py, w: r.pw, h: r.ph });
  });
  const minX = Math.min(...placed.map(p => p.x)), minY = Math.min(...placed.map(p => p.y));
  const maxX = Math.max(...placed.map(p => p.x + p.w)), maxY = Math.max(...placed.map(p => p.y + p.h));
  worldState.bounds = { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
  return regions;
}

// Pixel position of a tile cell in world space.
function cellRect(region, col, row) {
  const C = WORLD.CELL;
  return { x: region.px + WORLD.PAD + col * C, y: region.py + WORLD.PAD + (row + 1) * C, w: WORLD.TILE, h: WORLD.TILE };
}

// Outline of a region as a rounded path: a rectangle, with the empty end of a part-filled last row cut away.
function regionPath(r) {
  const C = WORLD.CELL, P = WORLD.PAD, n = r.group.members.length;
  const last = n ? n - r.w * (r.h - 1) : r.w;
  const pts = last === r.w
    ? [[0, 0], [r.pw, 0], [r.pw, r.ph], [0, r.ph]]
    : [[0, 0], [r.pw, 0], [r.pw, r.ph - C], [last * C + P * 2, r.ph - C], [last * C + P * 2, r.ph], [0, r.ph]];
  const rad = 18;
  let d = '';
  pts.forEach((pt, i) => {
    const prev = pts[(i + pts.length - 1) % pts.length], next = pts[(i + 1) % pts.length];
    const toward = (a, b) => {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.min(rad, len / 2) / len;
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    };
    const p1 = toward(pt, prev), p2 = toward(pt, next);
    d += `${i ? 'L' : 'M'}${p1[0]} ${p1[1]}Q${pt[0]} ${pt[1]} ${p2[0]} ${p2[1]}`;
  });
  return d + 'Z';
}

// ---------- groups, sorting and the visitor's own arrangement ----------

function worldLoadSaved() {
  try {
    const v = JSON.parse(localStorage.getItem(LAYOUT_KEY) || '{}');
    if (v.mode in SORT_MODES) worldState.mode = v.mode;
    if (v.order && typeof v.order === 'object') worldState.order = v.order;
    if (Array.isArray(v.groupOrder)) worldState.groupOrder = v.groupOrder;
  } catch (e) { /* storage blocked or corrupt: use the defaults */ }
}

function worldSave() {
  try { localStorage.setItem(LAYOUT_KEY, JSON.stringify({ mode: worldState.mode, order: worldState.order, groupOrder: worldState.groupOrder })); } catch (e) { /* ignore */ }
}

// The groups to show right now, as copies of BUNDLES entries with their own member lists.
function worldViewGroups() {
  const mode = worldState.mode;
  const byTitle = (a, b) => a.title.localeCompare(b.title);
  const byNew = (a, b) => b.slot - a.slot;

  if (mode.startsWith('flat')) {
    const all = [...new Set(BUNDLES.flatMap(b => b.members))].sort(mode === 'flat-name' ? byTitle : byNew);
    return [{ id: 'all', name: 'All generators', accent: '#00e5ff', description: 'Every generator in one block.', members: all }];
  }

  const saved = worldState.order, placed = {};
  if (mode === 'default') {
    Object.keys(saved).forEach(gid => (saved[gid] || []).forEach(id => { if (!placed[id]) placed[id] = gid; }));
  }
  const groups = BUNDLES.filter(b => b.members.length || b.planned).map((b, i) => {
    let members = b.members.filter(p => !placed[p.id] || placed[p.id] === b.id);
    if (mode === 'default' && saved[b.id]) {
      const ordered = saved[b.id].map(id => PROGRAMS.find(p => p.id === id)).filter(p => p && p.programUrl && placed[p.id] === b.id);
      members = ordered.concat(members.filter(p => !ordered.includes(p)));
    } else if (mode === 'name') members = members.slice().sort(byTitle);
    else if (mode === 'newest') members = members.slice().sort(byNew);
    return { ...b, members, _i: i };
  });
  const newest = g => g.members.reduce((m, p) => Math.max(m, p.slot), -1);
  groups.sort((a, b) => {
    if (!a.members.length !== !b.members.length) return a.members.length ? -1 : 1;   // empty groups last
    if (mode === 'name') return a.name.localeCompare(b.name);
    if (mode === 'newest') return newest(b) - newest(a);
    if (mode === 'default' && worldState.groupOrder.length) {   // keep the map steady once the visitor has arranged it
      const at = g => { const i = worldState.groupOrder.indexOf(g.id); return i < 0 ? 1e9 : i; };
      if (at(a) !== at(b)) return at(a) - at(b);
    }
    return b.members.length - a.members.length || a._i - b._i;
  });
  return groups;
}

// ---------- tile art ----------

// Every tile is a little scene rendered in Blender round the generator's own model (tools/tile-art, docs/homepage-tiles.md):
// assets/thumbnails/tiles/<id>.webp (256 px) and tiles/large/<id>.webp (512 px), <id> being the basename of thumbnailUrl.
// The colour of its name plate is in js/tile-colors.js. A generator without a render shows its SVG thumbnail.
const TILE_DIR = 'assets/thumbnails/tiles/';

function tileId(url) { return url.replace(/^.*\/([^/]+)\.\w+$/, '$1'); }

// Zoomed in (or on a sharp screen), the tiles in view swap to the large picture once it is decoded, so nothing flashes.
function worldSharpen() {
  if (worldState.cam.k * WORLD.TILE * (window.devicePixelRatio || 1) < 300) return;
  const { x, y, k } = worldState.cam, { w, h } = worldState.size;
  worldState.regions.forEach(r => r.group.members.forEach((p, i) => {
    const c = cellRect(r, i % r.w, Math.floor(i / r.w));
    if (c.x * k + x > w || (c.x + c.w) * k + x < 0 || c.y * k + y > h || (c.y + c.h) * k + y < 0) return;
    const img = wEl.tileById.get(p.id)?.querySelector('.tile-art[data-large]');
    if (!img) return;
    const src = img.dataset.large, big = new Image();
    img.removeAttribute('data-large');
    big.src = src;
    big.decode().then(() => { img.src = src; }, () => {});
  }));
}

// Side panel preview: a full-colour render of the generator's real model (assets/thumbnails/panel/<id>.webp, made by
// tools/panel-thumbs.html). Falls back to the normal SVG thumbnail when there is no render yet.
function panelThumbUrl(url) {
  return url.replace(/^(.*\/)?([^/]+)\.\w+$/, 'assets/thumbnails/panel/$2.webp');
}

// ---------- render ----------

function regionHTML(r) {
  const g = r.group;
  const filled = g.members.length;
  const C = WORLD.CELL;
  const tiles = g.members.map((p, i) => {
    const col = i % r.w, row = Math.floor(i / r.w);
    const id = p.thumbnailUrl ? tileId(p.thumbnailUrl) : '';
    const cap = typeof TILE_COLORS !== 'undefined' && TILE_COLORS[id];
    const art = !id ? '<span class="tile-empty">+</span>'
      : cap ? `<img class="tile-art" src="${TILE_DIR}${id}.webp" data-large="${TILE_DIR}large/${id}.webp" alt="" loading="lazy" decoding="async" draggable="false">`
      : `<img class="tile-art" src="${p.thumbnailUrl}" alt="" loading="lazy" decoding="async" draggable="false">`;
    const search = escapeHTML(`${p.title} ${p.category} ${p.description} ${g.name}`.toLowerCase());
    return `
      <button class="tile" type="button" data-id="${p.id}" data-search="${search}"
              style="left:${col * C}px; top:${row * C}px${cap ? `; --cap:${cap}` : ''}" aria-label="${escapeHTML(p.title)}, ${escapeHTML(g.name)}">
        <span class="tile-card">${art}<span class="tile-label"><span>${escapeHTML(p.title)}</span></span></span>
      </button>`;
  }).join('');

  return `
    <section class="region${g.planned ? ' planned' : ''}${filled ? '' : ' no-tiles'}" data-region="${g.id}"
             style="left:${r.px}px; top:${r.py}px; width:${r.pw}px; height:${r.ph}px; --accent:${g.accent || '#00e5ff'}">
      <div class="region-heat" aria-hidden="true"></div>
      <svg class="region-shape" width="${r.pw}" height="${r.ph}" aria-hidden="true"><path d="${regionPath(r)}"/></svg>
      <div class="region-inner" style="left:${WORLD.PAD}px; top:${WORLD.PAD}px; width:${r.w * C}px; height:${(r.h + 1) * C}px">
        <div class="region-head" data-act="group">
          <h3>${escapeHTML(g.name)}</h3>
          <span class="region-meta">${filled ? `${filled}` : 'COMING SOON'}</span>
        </div>
        <div class="region-slots" style="top:${C}px; width:${r.w * C}px; height:${r.h * C}px${filled ? '' : `; background-image:${EMPTY_CELL_SVG}; background-size:${C}px ${C}px`}">
          ${tiles}
        </div>
      </div>
    </section>`;
}

function workshopTileHTML() {
  const C = WORLD.CELL, w = WORKSHOP.cols * C, h = WORKSHOP.rows * C;
  return `
    <button class="workshop-tile" type="button" style="left:${WORKSHOP.at[0] * C}px; top:${WORKSHOP.at[1] * C}px; width:${w}px; height:${h}px"
            aria-label="Workshop: a free-range 3D editor. Import STL files, add shapes, move, scale and rotate.">
      <img class="ws-art" src="${TILE_DIR}large/workshop.webp" alt="" decoding="async" draggable="false">
      <span class="ws-label"><strong>Workshop</strong><em>Import STLs &middot; add shapes &middot; move, scale, rotate</em></span>
    </button>`;
}

function initWorldMap() {
  worldLoadSaved();
  wEl.root = document.getElementById('world');
  wEl.vp = document.getElementById('world-viewport');
  wEl.canvas = document.getElementById('world-canvas');
  wEl.panel = document.getElementById('world-panel');
  wEl.mini = document.getElementById('world-minimap');
  wEl.search = document.getElementById('world-search');
  wEl.hint = document.getElementById('world-hint');
  wEl.sort = document.getElementById('world-sort');
  wEl.arrange = document.getElementById('world-arrange');
  wEl.reset = document.getElementById('world-reset');

  worldBuild();
  bindWorldInput();
  bindWorldArrange();
  new ResizeObserver(worldResized).observe(wEl.root);
  worldState.ready = true;
  worldState.needsHome = true;
  worldMapShown();
}

// (Re)creates every region and tile from the current sort and arrangement. Tiles are plain DOM, so this is cheap
// enough to run after each drop; the camera is left where it is.
function worldBuild() {
  worldSelect(null);
  const groups = worldViewGroups();
  worldState.regions = layoutWorld(groups);
  wEl.canvas.innerHTML = worldState.regions.map(regionHTML).join('') + workshopTileHTML() + '<div class="cell-cursor" id="cell-cursor" hidden></div>';
  wEl.cursor = document.getElementById('cell-cursor');
  wEl.tiles = [...wEl.canvas.querySelectorAll('.tile')];
  wEl.tileById = new Map(wEl.tiles.map(t => [t.dataset.id, t]));
  worldState.miniBase = null;

  const filled = groups.reduce((n, g) => n + g.members.length, 0);
  document.getElementById('world-stats').textContent =
    `${filled} generators${worldState.mode.startsWith('flat') ? '' : ` · ${groups.filter(g => g.members.length).length} groups`}`;
  wEl.sort.value = worldState.mode;
  wEl.reset.hidden = !Object.keys(worldState.order).length;
  worldRedraw();
  if (wEl.search.value) worldSearch(wEl.search.value, false);
}

// The map fills the window between the header and the footer, so the disclaimer stays visible.
function worldSizeToWindow() {
  const header = document.querySelector('header');
  const footer = document.querySelector('footer');
  const h = window.innerHeight - (header ? header.offsetHeight : 0) - (footer ? footer.offsetHeight : 0);
  const px = `${Math.max(window.innerWidth <= 760 ? 540 : 360, h)}px`;
  if (wEl.root.style.height !== px) wEl.root.style.height = px;
}

function worldResized() {
  const r = wEl.vp.getBoundingClientRect();
  if (!r.width) return;
  worldState.vpRect = r;
  const miniOn = wEl.mini.offsetWidth > 0;   // hidden on phones: skip drawing it
  if (r.width === worldState.size.w && r.height === worldState.size.h && miniOn === worldState.miniOn) return;
  worldState.miniOn = miniOn;
  worldState.size = { w: r.width, h: r.height };
  worldRedraw();
}

// Called by the router each time the home screen is shown.
function worldMapShown() {
  if (!worldState.ready) return;
  worldSizeToWindow();
  worldResized();
  if (worldState.needsHome && worldState.size.w > 1) {
    worldState.needsHome = false;
    worldHome(true);
  }
}

// Resize events can fire many times per frame (and on phones as the address bar slides), so handle one per frame.
let worldResizeRaf = 0;
window.addEventListener('resize', () => {
  if (!wEl.root || worldResizeRaf) return;
  worldResizeRaf = requestAnimationFrame(() => { worldResizeRaf = 0; worldMapShown(); });
});

// ---------- camera ----------

// Asks for the camera transform to be written. Pointer, wheel and key events can come many times per frame,
// so they only update worldState.cam and the write happens once, in the next frame.
function worldApply() {
  if (!worldState.applyRaf) worldState.applyRaf = requestAnimationFrame(worldFlush);
}

function worldFlush() {
  if (worldState.applyRaf) { cancelAnimationFrame(worldState.applyRaf); worldState.applyRaf = 0; }
  const { x, y, k } = worldState.cam;
  wEl.canvas.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
  worldDrawMinimap();
  worldMotion();
}

// While the camera moves nothing but the transform changes: restyling the map mid-gesture (the "far" look, hover
// effects) makes the browser repaint the whole layer, which shows up as a hitch. That waits until it settles.
function worldMotion() {
  if (!worldState.moving) { worldState.moving = true; if (!worldState.arranging) wEl.root.classList.add('moving'); }
  clearTimeout(worldState.settleT);
  worldState.settleT = setTimeout(worldSettled, 140);
}

function worldSettled() {
  worldState.moving = false;
  wEl.root.classList.remove('moving');
  const far = worldState.cam.k < (worldState.far ? FAR_OFF : FAR_ON);
  if (far !== worldState.far) { worldState.far = far; wEl.root.classList.toggle('far', far); }
  worldSharpen();
}

function worldRedraw() { worldApply(); }

function worldStopAnim() {
  if (worldState.anim) cancelAnimationFrame(worldState.anim);
  worldState.anim = null;
}

function worldCenterOf(cam) {
  const { w, h } = worldState.size;
  return { x: (w / 2 - cam.x) / cam.k, y: (h / 2 - cam.y) / cam.k };
}

function worldAnimateTo(target, ms = 650) {
  worldStopAnim();
  const from = { ...worldState.cam };
  if (worldReducedMotion() || ms === 0) { Object.assign(worldState.cam, target); worldApply(); return; }
  const { w, h } = worldState.size;
  const c0 = worldCenterOf(from), c1 = worldCenterOf(target);
  const t0 = performance.now();
  const step = now => {
    let t = Math.min(1, (now - t0) / ms);
    t = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const k = from.k * Math.pow(target.k / from.k, t);
    const cx = c0.x + (c1.x - c0.x) * t, cy = c0.y + (c1.y - c0.y) * t;
    worldState.cam = { k, x: w / 2 - cx * k, y: h / 2 - cy * k };
    worldFlush();
    worldState.anim = t < 1 ? requestAnimationFrame(step) : null;
  };
  worldState.anim = requestAnimationFrame(step);
}

// The area of the viewport not covered by the details panel.
function worldFreeArea() {
  const { w, h } = worldState.size;
  if (wEl.panel.hidden) return { w, h, cx: w / 2, cy: h / 2 };
  if (w > 760) return { w: w - 372, h, cx: (w - 372) / 2, cy: h / 2 };
  const free = h * 0.46;
  return { w, h: free, cx: w / 2, cy: free / 2 };
}

function worldFocusRect(rect, k, animate = true) {
  const area = worldFreeArea();
  const target = {
    k,
    x: area.cx - (rect.x + rect.w / 2) * k,
    y: area.cy - (rect.y + rect.h / 2) * k
  };
  if (animate) worldAnimateTo(target); else { worldStopAnim(); worldState.cam = target; worldApply(); }
}

function worldFitRect(rect, minK, maxK, animate) {
  const { w, h } = worldState.size;
  const k = worldClamp(Math.min((w - 80) / rect.w, (h - 120) / rect.h), minK, maxK);
  worldFocusRect(rect, k, animate);
}

// The home view: centred on the Workshop tile, close enough to read the first ring of groups around it.
function worldHome(instant) {
  const C = WORLD.CELL, { w, h } = worldState.size;
  // On a phone, start further out so the groups around the Workshop show too.
  const k = w < 760 ? worldClamp(w / (13 * C), WORLD.MIN_K, 1)
                    : worldClamp(Math.min(w / (9.5 * C), h / (7 * C)), 0.3, 1);
  worldFocusRect({ x: WORKSHOP.at[0] * C, y: WORKSHOP.at[1] * C, w: WORKSHOP.cols * C, h: WORKSHOP.rows * C }, k, !instant);
}

function worldFitAll() {
  worldFitRect(worldState.bounds, WORLD.MIN_K, 1, true);
}

function worldZoomAt(sx, sy, newK) {
  const cam = worldState.cam;
  const k = worldClamp(newK, WORLD.MIN_K, WORLD.MAX_K);
  const wx = (sx - cam.x) / cam.k, wy = (sy - cam.y) / cam.k;
  cam.x = sx - wx * k; cam.y = sy - wy * k; cam.k = k;
  worldApply();
}

// ---------- selection ----------

function worldRegion(id) { return worldState.regions.find(r => r.group.id === id); }

function worldSelect(sel) {
  worldState.sel = sel;
  (worldState.selEls || []).forEach(el => el.classList.remove('selected'));
  worldState.selEls = [];
  if (wEl.cursor) wEl.cursor.hidden = true;
  if (!sel) { wEl.panel.hidden = true; worldState.panelKey = ''; wEl.root.classList.remove('has-selection'); return; }

  wEl.root.classList.add('has-selection');
  sel.region.el = sel.region.el || wEl.canvas.querySelector(`[data-region="${sel.region.group.id}"]`);
  sel.region.el.classList.add('selected');
  worldState.selEls.push(sel.region.el);
  let rect, k = Math.min(2, Math.max(worldState.cam.k, 1.3));

  if (sel.type === 'tile') {
    const i = sel.region.group.members.indexOf(sel.prog);
    sel.col = i % sel.region.w; sel.row = Math.floor(i / sel.region.w);
    const tileEl = wEl.canvas.querySelector(`.tile[data-id="${sel.prog.id}"]`);
    tileEl.classList.add('selected');
    worldState.selEls.push(tileEl);
    rect = cellRect(sel.region, sel.col, sel.row);
  } else if (sel.type === 'empty') {
    rect = cellRect(sel.region, sel.col, sel.row);
    const c = wEl.cursor;
    c.style.left = `${rect.x}px`; c.style.top = `${rect.y}px`;
    c.style.setProperty('--accent', sel.region.group.accent);
    c.hidden = false;
  } else {
    const r = sel.region;
    rect = { x: r.px, y: r.py, w: r.pw, h: r.ph };
    k = null;
  }

  wEl.panel.hidden = false;
  worldRenderPanel();
  if (k === null) {
    const area = worldFreeArea();
    const kk = worldClamp(Math.min((area.w - 60) / rect.w, (area.h - 60) / rect.h), 0.4, 1.4);
    worldFocusRect(rect, kk);
  } else {
    worldFocusRect(rect, k);
  }
  wEl.hint.classList.add('gone');
}

function worldTileTap(prog, region) {
  const s = worldState.sel;
  if (s && s.type === 'tile' && s.prog === prog) { openProgram(prog.id); return; }
  worldSelect({ type: 'tile', region, prog });
}

function worldRenderPanel() {
  const s = worldState.sel;
  const g = s.region.group;
  let detail = '';
  if (s.type === 'tile') {
    const p = s.prog;
    detail = `
      <div class="panel-tile">
        <div class="panel-art">${p.thumbnailUrl ? `<img src="${panelThumbUrl(p.thumbnailUrl)}" alt="" onerror="this.onerror=null;this.src='${p.thumbnailUrl}'">` : ''}</div>
        <span class="panel-kicker">${escapeHTML(p.category || 'GENERATOR')}</span>
        <h4>${escapeHTML(p.title)}</h4>
        <p>${escapeHTML(p.description || '')}</p>
        <button type="button" class="btn btn-primary panel-open" data-act="open" data-id="${p.id}">Open generator &#9654;</button>
        <span class="panel-note">Or select the tile again.</span>
      </div>`;
  } else if (s.type === 'empty') {
    detail = `
      <div class="panel-tile">
        <span class="panel-kicker">OPEN SLOT // ${escapeHTML(g.name.toUpperCase())}</span>
        <h4>Nothing here yet</h4>
        <p>This spot is reserved for a future ${escapeHTML(g.name)} generator.</p>
      </div>`;
  }

  // Stepping between tiles of the same group only swaps the detail and the highlighted member; the group part
  // (and its thumbnails) is rebuilt only when the group changes.
  const key = g.id + ':' + g.members.length;
  if (worldState.panelKey !== key || !wEl.panel.firstElementChild) {
    worldState.panelKey = key;
    const open = g.members.length ? 0 : s.region.w * s.region.h;
    const members = g.members.map(p => `
    <button type="button" class="panel-member" data-act="pick" data-id="${p.id}" title="${escapeHTML(p.title)}">
      ${p.thumbnailUrl ? `<img src="${panelThumbUrl(p.thumbnailUrl)}" alt="" loading="lazy" onerror="this.onerror=null;this.src='${p.thumbnailUrl}'">` : ''}
      <span>${escapeHTML(p.title)}</span>
    </button>`).join('');
    wEl.panel.style.setProperty('--accent', g.accent);
    wEl.panel.innerHTML = `
    <button type="button" class="panel-close" data-act="close" aria-label="Close details">&#10006;</button>
    <div class="panel-group">
      <span class="panel-kicker">GROUP</span>
      <h3>${escapeHTML(g.name)}</h3>
      <p>${escapeHTML(g.description || '')}</p>
      <div class="panel-stats"><strong>${g.members.length}</strong> generator${g.members.length === 1 ? '' : 's'} ${open ? ` &middot; <strong>${open}</strong> open slot${open === 1 ? '' : 's'}` : ''}</div>
      ${members ? `<div class="panel-members">${members}</div>` : '<div class="panel-soon">No generators in this group yet.</div>'}
    </div>
    <div class="panel-detail"></div>`;
  }
  wEl.panel.querySelectorAll('.panel-member.on').forEach(m => m.classList.remove('on'));
  if (s.prog) wEl.panel.querySelector(`.panel-member[data-id="${s.prog.id}"]`)?.classList.add('on');
  wEl.panel.querySelector('.panel-detail').innerHTML = detail;
}

function worldPanelClick(e) {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const s = worldState.sel;
  if (b.dataset.act === 'close') worldSelect(null);
  else if (b.dataset.act === 'open') openProgram(b.dataset.id);
  else if (b.dataset.act === 'pick') {
    const prog = PROGRAMS.find(p => p.id === b.dataset.id);
    worldTileTap(prog, s.region);
  }
}

// ---------- input ----------

function worldTap(e) {
  if (worldState.arranging) return;   // taps do nothing while rearranging
  if (e.target.closest('.workshop-tile')) { location.hash = '#/workshop'; return; }
  const tile = e.target.closest('.tile');
  if (tile) {
    const prog = PROGRAMS.find(p => p.id === tile.dataset.id);
    const region = worldRegion(tile.closest('.region').dataset.region);
    worldTileTap(prog, region);
    return;
  }
  const slots = e.target.closest('.region-slots');
  if (slots) {
    const region = worldRegion(slots.closest('.region').dataset.region);
    const rect = slots.getBoundingClientRect();
    const k = worldState.cam.k;
    const col = Math.floor((e.clientX - rect.left) / (WORLD.CELL * k));
    const row = Math.floor((e.clientY - rect.top) / (WORLD.CELL * k));
    const inCell = ((e.clientX - rect.left) / k) % WORLD.CELL <= WORLD.TILE && ((e.clientY - rect.top) / k) % WORLD.CELL <= WORLD.TILE;
    if (inCell && !region.group.members.length && col >= 0 && col < region.w && row >= 0 && row < region.h) {
      const s = worldState.sel;
      if (s && s.type === 'empty' && s.region === region && s.col === col && s.row === row) { worldSuggest(region.group); return; }
      worldSelect({ type: 'empty', region, col, row });
      return;
    }
  }
  const region = e.target.closest('.region');
  if (region) { worldSelect({ type: 'group', region: worldRegion(region.dataset.region) }); return; }
  if (worldState.sel) worldSelect(null);
}

function bindWorldInput() {
  const vp = wEl.vp;
  const pointers = new Map();
  let drag = null, lastPinch = null, tileDrag = null;

  // The viewport rectangle is read when a gesture starts, not on every event (a read after a style write forces layout).
  const rel = (e, fresh) => {
    const r = (fresh || !worldState.vpRect) ? (worldState.vpRect = vp.getBoundingClientRect()) : worldState.vpRect;
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  vp.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    worldStopAnim();
    if (worldState.moving) { worldState.moving = false; wEl.root.classList.remove('moving'); }   // a tap must hit the tile
    if (worldState.arranging && !pointers.size) {
      const tile = e.target.closest('.tile');
      if (tile) { tileDrag = { id: e.pointerId, tile, sx: e.clientX, sy: e.clientY, moved: false, raf: 0 }; return; }
    }
    pointers.set(e.pointerId, rel(e, true));
    if (pointers.size === 1) {
      drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, cx: worldState.cam.x, cy: worldState.cam.y, moved: false };
    } else if (pointers.size === 2) {
      if (drag) drag.moved = true;
      const [a, b] = [...pointers.values()];
      lastPinch = { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
      try { vp.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    }
  });

  vp.addEventListener('pointermove', e => {
    if (tileDrag && tileDrag.id === e.pointerId) { worldDragMove(tileDrag, e); return; }
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, rel(e));
    if (pointers.size >= 2 && lastPinch) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      worldState.cam.x += mx - lastPinch.mx; worldState.cam.y += my - lastPinch.my;
      if (lastPinch.d > 0) worldZoomAt(mx, my, worldState.cam.k * d / lastPinch.d); else worldApply();
      lastPinch = { d, mx, my };
      return;
    }
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.moved && Math.hypot(dx, dy) > 6) {
      drag.moved = true;
      try { vp.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      vp.classList.add('panning');
    }
    if (drag.moved) {
      worldState.cam.x = drag.cx + dx; worldState.cam.y = drag.cy + dy;
      worldApply();
    }
  });

  const end = e => {
    if (tileDrag && tileDrag.id === e.pointerId) {
      const t = tileDrag;
      tileDrag = null;
      worldDragEnd(t, e.type === 'pointerup');
      return;
    }
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (drag && drag.id === e.pointerId) {
      const tap = !drag.moved && e.type === 'pointerup';
      drag = null;
      vp.classList.remove('panning');
      if (tap) worldTap(e);
    }
    if (pointers.size < 2) lastPinch = null;
  };
  vp.addEventListener('pointerup', end);
  vp.addEventListener('pointercancel', end);

  // Keyboard activation of a focused tile (mouse and touch go through the pointer path above).
  vp.addEventListener('click', e => { if (e.detail === 0 && !worldState.arranging) worldTap(e); });

  vp.addEventListener('wheel', e => {
    e.preventDefault();
    worldStopAnim();
    if (e.ctrlKey || e.metaKey) {
      const p = rel(e, !worldState.moving);
      worldZoomAt(p.x, p.y, worldState.cam.k * Math.exp(-e.deltaY * 0.01));
    } else {
      worldState.cam.x -= e.deltaX; worldState.cam.y -= e.deltaY;
      worldApply();
    }
  }, { passive: false });

  // Focus moves the browser's own scroll; keep the viewport pinned and let the camera do the moving.
  vp.addEventListener('scroll', () => { vp.scrollLeft = 0; vp.scrollTop = 0; });
  vp.addEventListener('focusin', e => {
    const tile = e.target.closest && e.target.closest('.tile');
    if (!tile || !tile.matches(':focus-visible')) return;
    const prog = PROGRAMS.find(p => p.id === tile.dataset.id);
    const s = worldState.sel;
    if (!(s && s.prog === prog)) worldSelect({ type: 'tile', region: worldRegion(tile.closest('.region').dataset.region), prog });
  });

  vp.addEventListener('keydown', e => {
    if (e.target.matches && e.target.matches('input')) return;
    const step = 90;
    const moves = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (e.key === 'Escape') { worldSelect(null); return; }
    if (e.target === vp && moves[e.key]) {
      e.preventDefault(); worldStopAnim();
      worldState.cam.x += moves[e.key][0]; worldState.cam.y += moves[e.key][1]; worldApply();
    } else if (e.key === '+' || e.key === '=') worldZoomAt(worldState.size.w / 2, worldState.size.h / 2, worldState.cam.k * 1.25);
    else if (e.key === '-') worldZoomAt(worldState.size.w / 2, worldState.size.h / 2, worldState.cam.k / 1.25);
    else if (e.key === '0') worldFitAll();
  });

  wEl.panel.addEventListener('click', worldPanelClick);
  // Keep panel gestures from panning the map underneath.
  wEl.panel.addEventListener('wheel', e => e.stopPropagation());

  const zoomBy = f => {
    worldStopAnim();
    const { w, h } = worldState.size;
    const cam = worldState.cam;
    const target = worldClamp(cam.k * f, WORLD.MIN_K, WORLD.MAX_K);
    const area = worldFreeArea();
    const c = { x: (area.cx - cam.x) / cam.k, y: (area.cy - cam.y) / cam.k };
    worldAnimateTo({ k: target, x: area.cx - c.x * target, y: area.cy - c.y * target }, 250);
  };
  document.getElementById('world-zoom-in').addEventListener('click', () => zoomBy(1.4));
  document.getElementById('world-zoom-out').addEventListener('click', () => zoomBy(1 / 1.4));
  document.getElementById('world-fit').addEventListener('click', worldFitAll);

  const toolsBtn = document.getElementById('world-tools-toggle'), tools = document.getElementById('world-tools');
  toolsBtn.addEventListener('click', () => {
    const open = tools.hidden;
    tools.hidden = !open;
    toolsBtn.setAttribute('aria-expanded', String(open));
    toolsBtn.classList.toggle('open', open);
    if (open) wEl.search.focus({ preventScroll: true });
  });
  // Each search restyles every tile, so wait for a pause in typing.
  wEl.search.addEventListener('input', () => {
    clearTimeout(worldState.searchT);
    worldState.searchT = setTimeout(() => worldSearch(wEl.search.value), 140);
  });
  wEl.search.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    clearTimeout(worldState.searchT);
    worldSearch(wEl.search.value, false);
    const first = wEl.canvas.querySelector('.tile.match');
    if (!first) return;
    const prog = PROGRAMS.find(p => p.id === first.dataset.id);
    worldSelect({ type: 'tile', region: worldRegion(first.closest('.region').dataset.region), prog });
  });

  // Minimap: press or drag to jump the camera.
  let miniDown = false, miniRect = null;
  const miniJump = e => {
    const m = worldMiniGeom();
    const r = miniRect;
    const wx = (e.clientX - r.left - m.ox) / m.s + worldState.bounds.x;
    const wy = (e.clientY - r.top - m.oy) / m.s + worldState.bounds.y;
    worldStopAnim();
    const { w, h } = worldState.size, k = worldState.cam.k;
    worldState.cam.x = w / 2 - wx * k; worldState.cam.y = h / 2 - wy * k;
    worldApply();
  };
  wEl.mini.addEventListener('pointerdown', e => { miniDown = true; miniRect = wEl.mini.getBoundingClientRect(); wEl.mini.setPointerCapture(e.pointerId); miniJump(e); });
  wEl.mini.addEventListener('pointermove', e => { if (miniDown) miniJump(e); });
  wEl.mini.addEventListener('pointerup', () => { miniDown = false; });
}

function worldSearch(query, pan = true) {
  const q = query.trim().toLowerCase();
  wEl.root.classList.toggle('searching', Boolean(q));
  let first = null;
  wEl.tiles.forEach(t => {
    const hit = Boolean(q) && t.dataset.search.includes(q);
    if (t.classList.contains('match') !== hit) t.classList.toggle('match', hit);
    if (hit && !first) first = t;
  });
  if (first && pan) {
    // Pan to the first match without opening details.
    const prog = PROGRAMS.find(p => p.id === first.dataset.id);
    const region = worldRegion(first.closest('.region').dataset.region);
    const i = region.group.members.indexOf(prog);
    worldFocusRect(cellRect(region, i % region.w, Math.floor(i / region.w)), Math.max(worldState.cam.k, 1));
  }
}

// ---------- minimap ----------

function worldMiniGeom() {
  const W = wEl.mini.width, H = wEl.mini.height, b = worldState.bounds;
  const s = Math.min((W - 8) / b.w, (H - 8) / b.h);
  return { s, ox: (W - b.w * s) / 2, oy: (H - b.h * s) / 2 };
}

// The regions never move while the camera does, so they are painted once into a cached canvas; each frame only
// copies that and strokes the viewport rectangle. Skipped entirely when the minimap is hidden (phones).
function worldMiniBase() {
  const c = document.createElement('canvas');
  c.width = wEl.mini.width; c.height = wEl.mini.height;
  const ctx = c.getContext('2d');
  const { s, ox, oy } = worldMiniGeom();
  const b = worldState.bounds;
  worldState.regions.forEach(r => {
    ctx.globalAlpha = r.group.members.length ? 0.85 : 0.28;
    ctx.fillStyle = r.group.accent || '#00e5ff';
    ctx.fillRect(ox + (r.px - b.x) * s, oy + (r.py - b.y) * s, r.pw * s, r.ph * s);
  });
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = '#00e5ff';
  ctx.fillRect(ox + (WORKSHOP.at[0] * WORLD.CELL - b.x) * s, oy + (WORKSHOP.at[1] * WORLD.CELL - b.y) * s, WORKSHOP.cols * WORLD.CELL * s, WORKSHOP.rows * WORLD.CELL * s);
  return c;
}

function worldDrawMinimap() {
  if (!wEl.mini || !worldState.miniOn) return;
  const ctx = wEl.mini.getContext('2d');
  const { s, ox, oy } = worldMiniGeom();
  const b = worldState.bounds;
  if (!worldState.miniBase) worldState.miniBase = worldMiniBase();
  ctx.clearRect(0, 0, wEl.mini.width, wEl.mini.height);
  ctx.drawImage(worldState.miniBase, 0, 0);
  const { cam, size } = worldState;
  const vx = ox + (-cam.x / cam.k - b.x) * s, vy = oy + (-cam.y / cam.k - b.y) * s;
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#ffffff';
  ctx.strokeRect(vx, vy, size.w / cam.k * s, size.h / cam.k * s);
}

// ---------- sorting and rearranging ----------

function bindWorldArrange() {
  wEl.sort.innerHTML = Object.entries(SORT_MODES).map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
  wEl.sort.value = worldState.mode;
  wEl.sort.addEventListener('change', () => worldSortTo(wEl.sort.value));
  wEl.arrange.addEventListener('click', () => {
    worldState.arranging = !worldState.arranging;
    worldArrangeUI();
    worldSelect(null);
  });
  wEl.reset.addEventListener('click', () => {
    worldState.order = {};
    worldState.groupOrder = [];
    worldSave();
    worldBuild();
  });
  worldArrangeUI();
}

// Where every tile sits in the world right now, by generator id.
function worldTilePositions() {
  const pos = new Map();
  worldState.regions.forEach(r => r.group.members.forEach((p, i) => pos.set(p.id, cellRect(r, i % r.w, Math.floor(i / r.w)))));
  return pos;
}

const SORT_MOVE_MS = 760, SORT_JITTER_MS = 140;

// Changing the sort: the tiles glide to their new cells.
function worldSortTo(mode) {
  const from = worldTilePositions(), glide = !worldReducedMotion() && wEl.tiles.length;
  worldState.mode = mode;
  worldSave();
  worldArrangeUI();
  worldBuild();
  worldHome(false);
  if (!glide) return;
  const to = worldTilePositions();
  wEl.tiles.forEach(tile => {
    const a = from.get(tile.dataset.id), b = to.get(tile.dataset.id);
    if (!a || !b || (a.x === b.x && a.y === b.y)) return;
    tile.animate(
      [{ transform: `translate(${a.x - b.x}px, ${a.y - b.y}px)` }, { transform: 'none' }],
      { duration: SORT_MOVE_MS, delay: Math.random() * SORT_JITTER_MS, easing: 'cubic-bezier(0.3, 0.1, 0.2, 1)', fill: 'backwards' });
  });
  wEl.canvas.querySelectorAll('.region').forEach(r => r.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' }));
}

function worldArrangeUI() {
  const flat = worldState.mode.startsWith('flat');
  if (flat) worldState.arranging = false;
  wEl.arrange.disabled = flat;
  wEl.arrange.title = flat ? 'Switch to a grouped sort to rearrange tiles' : 'Drag tiles to reorder them, or into another group';
  wEl.arrange.setAttribute('aria-pressed', String(worldState.arranging));
  wEl.arrange.textContent = worldState.arranging ? 'Done' : 'Rearrange';
  wEl.root.classList.toggle('arranging', worldState.arranging);
  wEl.hint.textContent = worldState.arranging
    ? 'Drag a tile to a new spot or into another group, then press Done'
    : 'Drag to pan · pinch or Ctrl+scroll to zoom · select a tile, then select it again to open it';
  wEl.hint.classList.toggle('gone', !worldState.arranging);
}

// Where a screen point would drop a tile: the region under it and the cell index in that region.
function worldDropAt(clientX, clientY) {
  const r = wEl.vp.getBoundingClientRect(), { x, y, k } = worldState.cam;
  const wx = (clientX - r.left - x) / k, wy = (clientY - r.top - y) / k;
  const C = WORLD.CELL, P = WORLD.PAD;
  const region = worldState.regions.find(g => wx >= g.px && wx <= g.px + g.pw && wy >= g.py && wy <= g.py + g.ph);
  if (!region) return null;
  const col = worldClamp(Math.floor((wx - region.px - P) / C), 0, region.w - 1);
  const row = worldClamp(Math.floor((wy - region.py - P) / C) - 1, 0, region.h - 1);
  return { region, idx: row * region.w + col };
}

// Moving only writes a transform on the dragged tile and (once per frame) positions one marker, so it stays smooth.
function worldDragMove(t, e) {
  const dx = e.clientX - t.sx, dy = e.clientY - t.sy;
  if (!t.moved) {
    if (Math.hypot(dx, dy) < 6) return;
    t.moved = true;
    try { wEl.vp.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    t.tile.classList.add('dragging');
    wEl.vp.classList.add('panning');
  }
  t.x = e.clientX; t.y = e.clientY;
  if (t.raf) return;
  t.raf = requestAnimationFrame(() => {
    t.raf = 0;
    const k = worldState.cam.k;
    t.tile.style.transform = `translate(${(t.x - t.sx) / k}px, ${(t.y - t.sy) / k}px) scale(1.08)`;
    t.drop = worldDropAt(t.x, t.y);
    const c = wEl.cursor;
    if (!t.drop) { c.hidden = true; return; }
    const n = t.drop.region.group.members.length;
    const idx = Math.min(t.drop.idx, Math.max(0, n - (t.drop.region.group.members.includes(PROGRAMS.find(p => p.id === t.tile.dataset.id)) ? 1 : 0)));
    const rect = cellRect(t.drop.region, idx % t.drop.region.w, Math.floor(idx / t.drop.region.w));
    c.style.left = `${rect.x}px`; c.style.top = `${rect.y}px`;
    c.style.setProperty('--accent', t.drop.region.group.accent);
    c.hidden = false;
  });
}

function worldDragEnd(t, committed) {
  cancelAnimationFrame(t.raf);
  wEl.vp.classList.remove('panning');
  t.tile.classList.remove('dragging');
  t.tile.style.transform = '';
  wEl.cursor.hidden = true;
  if (!t.moved || !committed) return;
  const drop = worldDropAt(t.x, t.y);
  if (!drop) return;
  const prog = PROGRAMS.find(p => p.id === t.tile.dataset.id);
  const from = worldRegion(t.tile.closest('.region').dataset.region);
  worldMoveTile(prog, from, drop.region, drop.idx);
}

// Moves a tile to a cell (same group or another), remembers the whole arrangement in this browser, and redraws.
function worldMoveTile(prog, from, to, idx) {
  const wasDefault = worldState.mode === 'default';
  const lists = {};
  worldState.regions.forEach(r => { lists[r.group.id] = r.group.members.map(p => p.id); });
  lists[from.group.id] = lists[from.group.id].filter(id => id !== prog.id);
  lists[to.group.id].splice(Math.min(idx, lists[to.group.id].length), 0, prog.id);
  if (!worldState.groupOrder.length || !wasDefault) worldState.groupOrder = worldState.regions.map(r => r.group.id);
  worldState.order = lists;
  worldState.mode = 'default';
  worldSave();

  if (wasDefault && from === to) {
    // Same group: nothing changes size, so just slide the tiles to their new cells.
    const C = WORLD.CELL;
    from.group.members = lists[from.group.id].map(id => PROGRAMS.find(p => p.id === id));
    from.group.members.forEach((p, i) => {
      const el = wEl.canvas.querySelector(`.region[data-region="${from.group.id}"] .tile[data-id="${p.id}"]`);
      el.style.left = `${(i % from.w) * C}px`; el.style.top = `${Math.floor(i / from.w) * C}px`;
      el.classList.toggle('has-left', i % from.w > 0); el.classList.toggle('has-up', i >= from.w);
    });
    wEl.reset.hidden = false;
    return;
  }
  worldBuild();
}
