// Homepage world map: every group in BUNDLES is a coloured region on one map, with its generators as tiles inside.
// Two views: the overview (the whole map, every group under a translucent cover with its name in big letters) and one
// group zoomed in (#/group/<id>), where one click on a tile opens the generator. Scrolling out, Esc, the Back button
// and the browser's own Back all return to the overview.
// Where each group sits comes from WORLD_PLAN below; its size follows from how many tiles it has. See docs/homepage.md.

const WORLD = { TILE: 128, PAD: 10, GAP: 12, MAX_K: 3, MAX_TILE_PX: 400 };
const SORT_MODES = {
  default: 'Groups',
  name: 'Groups, tiles A to Z',
  newest: 'Groups, newest tiles first',
  'flat-name': 'No groups, A to Z',
  'flat-newest': 'No groups, newest first'
};
const LAYOUT_KEY = 'mm-home-layout';   // the visitor's own sort and tile order, kept in this browser only

// The map as nested rows and columns of group ids. Every row or column is shared out by tile count, so a group keeps
// its place and its neighbours however many generators it gets.
// The year runs clockwise round the Workshop like the numbers on a clock, with New Year at 12. Birthdays have no date
// and fill the gap between July 4 and Halloween. Outside that ring, related groups sit side by side.
const YEAR_RING = { row: [
  { col: ['christmas', 'hanukkah', 'thanksgiving', 'halloween'] },
  { col: ['newyear', 'workshop', 'july4', 'birthday'] },
  { col: ['valentines', 'stpatricks', 'easter'] }
] };
const WORLD_PLAN = {
  landscape: { row: [
    { col: [{ row: [{ col: ['garden', 'pottery'] }, 'organization'] }, 'decor', { row: ['jewelry', 'personal'] }, 'fidgets'] },
    { col: [YEAR_RING, { row: ['tabletop', 'games', 'toys'] }] },
    { col: ['flexi', 'animals', 'food'] }
  ] },
  portrait: { col: [
    { row: ['flexi', 'animals', 'food'] },
    YEAR_RING,
    { row: ['toys', 'games', 'tabletop', 'fidgets'] },
    { row: [{ col: ['personal', 'jewelry'] }, 'decor', { col: ['organization', { row: ['pottery', 'garden'] }] }] }
  ] },
  flat: { landscape: { row: ['workshop', 'all'] }, portrait: { col: ['workshop', 'all'] } }
};
const VIEW_MS = 620;          // how long zooming in or out takes
const WORKSHOP_WEIGHT = 12;   // the Workshop tile's share of the map, in tiles
const MIN_WEIGHT = 4;         // a group with fewer tiles still gets this much room, so its name can be read

const worldState = {
  regions: [],
  bounds: { w: 1, h: 1 },
  workshop: { x: 0, y: 0, w: 1, h: 1 },
  aspect: 0,        // width / height the current layout was made for
  cam: { x: 0, y: 0, k: 1 },
  view: null,       // id of the group zoomed into, or null for the overview
  anim: null,
  size: { w: 1, h: 1 },
  ready: false,
  shown: false,     // false until the camera has been placed once
  applyRaf: 0,      // pending frame that writes the camera transform
  settleT: 0,       // timer that fires when the camera has stopped moving
  moving: false,    // true while the camera is moving (see worldMotion)
  vpRect: null,     // cached viewport rectangle, so pointer moves never read layout
  wheelLock: false, // after a view change, the rest of the same scroll gesture is ignored
  wheelT: 0,
  searchT: 0,
  mode: 'default',
  order: {},        // custom tile order per group id, from drag and drop (see worldMoveTile)
  arranging: false
};

const wEl = {};

function worldClamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
function worldReducedMotion() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
function worldFlat() { return worldState.mode.startsWith('flat'); }
// Without groups, or while rearranging, there is nothing to zoom into: the map just pans and zooms freely.
function worldFree() { return worldFlat() || worldState.arranging; }

// ---------- layout ----------

function planIds(node) {
  return typeof node === 'string' ? [node] : (node.row || node.col).flatMap(planIds);
}

// Columns, rows and tile scale that show n tiles as large as possible in a w x h box.
function regionGrid(n, w, h) {
  let best = { cols: 1, rows: 1, s: Math.min(w, h) / WORLD.TILE };
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols), s = Math.min(w / cols, h / rows) / WORLD.TILE;
    if (cols === 1 || s > best.s) best = { cols, rows, s };
  }
  return best;
}

// Shares out a rectangle with the window's proportions between the groups, following WORLD_PLAN.
function layoutWorld(groups, aspect) {
  const byId = new Map(groups.map(g => [g.id, g])), G = WORLD.GAP;
  const shape = aspect >= 1 ? 'landscape' : 'portrait';
  let plan = (worldFlat() ? WORLD_PLAN.flat : WORLD_PLAN)[shape];
  const known = new Set(planIds(plan)), extra = groups.filter(g => !known.has(g.id)).map(g => g.id);
  if (extra.length) plan = { [aspect >= 1 ? 'row' : 'col']: [plan, { [aspect >= 1 ? 'col' : 'row']: extra }] };   // groups the plan does not name yet

  const weight = node => {
    if (node === 'workshop') return WORKSHOP_WEIGHT;
    if (typeof node === 'string') return byId.has(node) ? Math.max(MIN_WEIGHT, byId.get(node).members.length) : 0;
    return (node.row || node.col).reduce((sum, c) => sum + weight(c), 0);
  };
  const area = weight(plan) * WORLD.TILE * WORLD.TILE * 1.35;   // room for gaps and borders, so tiles come out near full size
  const W = Math.sqrt(area * aspect), H = W / aspect;

  const regions = [];
  const place = (node, x, y, w, h) => {
    if (node === 'workshop') { worldState.workshop = { x, y, w, h }; return; }
    if (typeof node === 'string') {
      const group = byId.get(node), P = WORLD.PAD;
      const grid = regionGrid(group.members.length, w - P * 2, h - P * 2), T = WORLD.TILE * grid.s;
      regions.push({ group, px: x, py: y, pw: w, ph: h, w: grid.cols, h: grid.rows, s: grid.s,
                     ox: (w - T * grid.cols) / 2, oy: (h - T * grid.rows) / 2 });
      return;
    }
    const kids = (node.row || node.col).filter(c => weight(c) > 0), total = kids.reduce((s, c) => s + weight(c), 0);
    const room = (node.row ? w : h) - G * (kids.length - 1);
    let at = node.row ? x : y;
    kids.forEach(c => {
      const len = room * weight(c) / total;
      if (node.row) place(c, at, y, len, h); else place(c, x, at, w, len);
      at += len + G;
    });
  };
  place(plan, 0, 0, W, H);
  worldState.bounds = { x: 0, y: 0, w: W, h: H };
  worldState.aspect = aspect;
  regions.sort((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group));   // Tab order follows BUNDLES
  return regions;
}

// Position of the i-th tile of a region in world space (s: its scale). While its group is open, a region has its own
// arrangement in r.open (see openLayout), with a part-filled last row centred.
function cellRect(r, i) {
  const { w, s, ox, oy } = r.open || r, T = WORLD.TILE * s, n = r.group.members.length, row = Math.floor(i / w);
  const gap = r.open && row === Math.floor((n - 1) / w) ? (w - (n - row * w)) / 2 : 0;
  return { x: r.px + ox + (i % w + gap) * T, y: r.py + oy + row * T, w: T, h: T, s };
}

// How an open group shows: its tiles arranged afresh to be as large as the window allows, round the region's own centre.
// `panel` is the coloured block behind them, k the camera scale at which it all fits.
function openLayout(r) {
  const a = worldArea(r.group.id), P = a.w < 760 ? 8 : 16, n = Math.max(1, r.group.members.length);
  const grid = regionGrid(n, a.w - P * 2, a.h - P * 2), px = Math.min(WORLD.TILE * grid.s, WORLD.MAX_TILE_PX);
  const W = px * grid.cols + P * 2, H = px * grid.rows + P * 2;
  const q = Math.sqrt(r.pw * r.ph / (W * H));   // map units per screen pixel: the panel is as big on the map as the region was
  const panel = { x: (r.pw - W * q) / 2, y: (r.ph - H * q) / 2, w: W * q, h: H * q };
  return { w: grid.cols, h: grid.rows, s: px * q / WORLD.TILE, ox: panel.x + P * q, oy: panel.y + P * q, panel, k: 1 / q };
}

// Puts a region's tiles and panel where cellRect and r.open say, gliding there from where they were.
function worldArrangeRegion(r, open, animate) {
  const spots = () => r.group.members.map((p, i) => cellRect(r, i)), box = () => (r.open ? r.open.panel : { x: 0, y: 0, w: r.pw, h: r.ph });
  const from = spots(), boxFrom = box();
  r.open = open;
  const to = spots(), boxTo = box(), { s, ox, oy } = open || r;
  const slots = r.el.querySelector('.region-slots'), back = r.el.querySelector('.region-back');
  Object.assign(slots.style, { left: `${ox}px`, top: `${oy}px`, transform: `scale(${s})` });
  Object.assign(back.style, { left: `${boxTo.x}px`, top: `${boxTo.y}px`, width: `${boxTo.w}px`, height: `${boxTo.h}px` });
  const glide = { duration: VIEW_MS, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' };
  // Cancel the running glides first, in one call: asking each tile in turn would flush style once per tile.
  r.el.getAnimations({ subtree: true }).forEach(an => { if (!(an instanceof CSSTransition) && an.effect && an.effect.target && an.effect.target.closest('.region-slots, .region-back')) an.cancel(); });
  const move = (el, a, b, u) => {
    if (animate) el.animate([{ transform: `translate(${(a.x - b.x) / u}px, ${(a.y - b.y) / u}px) scale(${a.w / b.w}, ${a.h / b.h})` }, { transform: 'none' }], glide);
  };
  move(back, boxFrom, boxTo, 1);
  r.group.members.forEach((p, i) => {
    const tile = slots.querySelector(`[data-id="${p.id}"]`);
    tile.style.left = `${(to[i].x - r.px - ox) / s}px`;
    tile.style.top = `${(to[i].y - r.py - oy) / s}px`;
    move(tile, from[i], to[i], s);
  });
  clearTimeout(r.raised);
  r.el.classList.toggle('gliding', animate);   // stays above its neighbours until it is back in its own outline
  if (animate) r.raised = setTimeout(() => r.el.classList.remove('gliding'), VIEW_MS);
}

// ---------- group names ----------

let nameCtx = null;
const NAME_FONT = "600 100px 'Fredoka', ui-rounded, system-ui, sans-serif";

// Breaks a name into the lines that let it be biggest in a w x h box: { lines, size } (on a tie, the narrower one).
function fitName(name, w, h) {
  nameCtx = nameCtx || document.createElement('canvas').getContext('2d');
  nameCtx.font = NAME_FONT;
  const words = name.toUpperCase().replace(/ & /g, ' &\u00a0').split(' ');
  let best = null;
  for (let bits = 0; bits < 1 << (words.length - 1); bits++) {
    const lines = [words[0]];
    words.slice(1).forEach((word, i) => { if (bits >> i & 1) lines.push(word); else lines[lines.length - 1] += ' ' + word; });
    const widest = Math.max(...lines.map(l => nameCtx.measureText(l).width)) / 100 + 0.16;   // 0.16: the outline
    const size = Math.min(w * 0.9 / widest, h * 0.8 / lines.length, 100);
    if (!best || size > best.size + 0.01 || (size > best.size - 0.01 && widest < best.widest)) best = { lines, size, widest };
  }
  return best;
}

function worldFitNames() {
  worldState.regions.forEach(r => {
    const el = r.el.querySelector('.region-name'), fit = fitName(r.group.name, r.pw, r.ph);
    el.style.fontSize = `${fit.size.toFixed(1)}px`;
    el.innerHTML = fit.lines.map(escapeHTML).join('<br>');
  });
}

// ---------- groups, sorting and the visitor's own arrangement ----------

function worldLoadSaved() {
  try {
    const v = JSON.parse(localStorage.getItem(LAYOUT_KEY) || '{}');
    if (v.mode in SORT_MODES) worldState.mode = v.mode;
    if (v.order && typeof v.order === 'object') worldState.order = v.order;
  } catch (e) { /* storage blocked or corrupt: use the defaults */ }
}

function worldSave() {
  try { localStorage.setItem(LAYOUT_KEY, JSON.stringify({ mode: worldState.mode, order: worldState.order })); } catch (e) { /* ignore */ }
}

// The groups to show right now, as copies of BUNDLES entries with their own member lists.
function worldViewGroups() {
  const mode = worldState.mode;
  const byTitle = (a, b) => a.title.localeCompare(b.title);
  const byNew = (a, b) => b.slot - a.slot;

  if (worldFlat()) {
    const all = [...new Set(BUNDLES.flatMap(b => b.members))].sort(mode === 'flat-name' ? byTitle : byNew);
    return [{ id: 'all', name: 'All generators', accent: '#00e5ff', description: 'Every generator in one block.', members: all }];
  }

  const saved = worldState.order, placed = {};   // generator id -> ids of the groups the visitor's arrangement has it in
  if (mode === 'default') {
    BUNDLES.forEach(b => (saved[b.id] || []).forEach(id => { (placed[id] = placed[id] || []).push(b.id); }));   // ids of groups that no longer exist are ignored
  }
  return BUNDLES.filter(b => b.members.length || b.planned).map(b => {
    let members = b.members.filter(p => !placed[p.id] || placed[p.id].includes(b.id));
    if (mode === 'default' && saved[b.id]) {
      const ordered = saved[b.id].map(id => PROGRAMS.find(p => p.id === id)).filter(p => p && p.programUrl);
      members = ordered.concat(members.filter(p => !ordered.includes(p)));
    } else if (mode === 'name') members = members.slice().sort(byTitle);
    else if (mode === 'newest') members = members.slice().sort(byNew);
    return { ...b, members };
  });
}

// ---------- tile art ----------

// Every tile is a little scene rendered in Blender round the generator's own model (tools/tile-art, docs/homepage-tiles.md):
// assets/thumbnails/tiles/<id>.webp (256 px) and tiles/large/<id>.webp (512 px), <id> being the basename of thumbnailUrl.
// The colour of its name plate is in js/tile-colors.js. A generator without a render shows its SVG thumbnail.
const TILE_DIR = 'assets/thumbnails/tiles/';

function tileId(url) { return url.replace(/^.*\/([^/]+)\.\w+$/, '$1'); }

// Zoomed in (or on a sharp screen), the tiles in view swap to the large picture once it is decoded, so nothing flashes.
function worldSharpen() {
  const { x, y, k } = worldState.cam, { w, h } = worldState.size;
  const queue = [];
  worldState.regions.forEach(r => r.group.members.forEach((p, i) => {
    const c = cellRect(r, i);
    if (c.w * k * (window.devicePixelRatio || 1) < 300) return;
    if (c.x * k + x > w || (c.x + c.w) * k + x < 0 || c.y * k + y > h || (c.y + c.h) * k + y < 0) return;
    const img = wEl.tileById.get(p.id)?.querySelector('.tile-art[data-large]');
    if (!img) return;
    img.removeAttribute('data-large');
    queue.push([img, img.dataset.large]);
  }));
  // A few pictures per frame: decoding every visible one at once stalls the frame that follows a zoom.
  const next = () => {
    queue.splice(0, 4).forEach(([img, src]) => { const big = new Image(); big.src = src; big.decode().then(() => { img.src = src; }, () => {}); });
    if (queue.length) setTimeout(next, 50);
  };
  next();
}

// ---------- render ----------

function tileHTML(p, groupName, style) {
  const id = p.thumbnailUrl ? tileId(p.thumbnailUrl) : '';
  const cap = typeof TILE_COLORS !== 'undefined' && TILE_COLORS[id];
  const art = !id ? '<span class="tile-empty">+</span>'
    : cap ? `<img class="tile-art" src="${TILE_DIR}${id}.webp" data-large="${TILE_DIR}large/${id}.webp" alt="" loading="lazy" decoding="async" draggable="false">`
    : `<img class="tile-art" src="${p.thumbnailUrl}" alt="" loading="lazy" decoding="async" draggable="false">`;
  const search = escapeHTML(`${p.title} ${p.category} ${p.description} ${groupName}`.toLowerCase());
  return `
      <button class="tile" type="button" data-id="${p.id}" data-search="${search}"
              style="${style}${cap ? `; --cap:${cap}` : ''}" aria-label="${escapeHTML(p.title)}, ${escapeHTML(groupName)}">
        <span class="tile-card">${art}<span class="tile-label"><span>${escapeHTML(p.title)}</span></span></span>
      </button>`;
}

// The Featured bar: a single row of the generators named in FEATURED (js/programs.js), over the overview only.
function bindFeatured() {
  const list = FEATURED.map(id => PROGRAMS.find(p => p.id === id)).filter(p => p && p.programUrl);
  wEl.featured.querySelector('.featured-row').innerHTML = list.map(p => tileHTML(p, 'Featured', '')).join('');
  wEl.featured.addEventListener('click', e => { const t = e.target.closest('.tile'); if (t) openProgram(t.dataset.id); });
  wEl.featured.addEventListener('mouseover', e => worldCaption(e.target));
  wEl.featured.addEventListener('mouseleave', () => worldCaption(null));
  wEl.featured.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) worldCaption(e.target); });

  // The row scrolls sideways: by swipe, wheel, or the arrows, which show only while there is more on their side.
  const row = wEl.featured.querySelector('.featured-row'), [prev, next] = wEl.featured.querySelectorAll('.featured-nav');
  const update = () => {
    prev.hidden = row.scrollLeft < 2;
    next.hidden = row.scrollLeft > row.scrollWidth - row.clientWidth - 2;
  };
  const step = dir => row.scrollBy({ left: dir * row.clientWidth * 0.7, behavior: worldReducedMotion() ? 'auto' : 'smooth' });
  prev.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  row.addEventListener('scroll', update, { passive: true });
  row.addEventListener('wheel', e => {
    if (row.scrollWidth <= row.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    row.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1);
  }, { passive: false });
  new ResizeObserver(update).observe(row);
}

function regionHTML(r) {
  const g = r.group, T = WORLD.TILE, n = g.members.length;
  const tiles = g.members.map((p, i) => tileHTML(p, g.name, `left:${(i % r.w) * T}px; top:${Math.floor(i / r.w) * T}px`)).join('');

  return `
    <section class="region" data-region="${g.id}" aria-label="${escapeHTML(g.name)}"
             style="left:${r.px}px; top:${r.py}px; width:${r.pw}px; height:${r.ph}px; --accent:${g.accent || '#00e5ff'}">
      <div class="region-back" style="left:0; top:0; width:${r.pw}px; height:${r.ph}px"></div>
      <div class="region-slots" style="left:${r.ox}px; top:${r.oy}px; width:${r.w * T}px; height:${r.h * T}px; transform:scale(${r.s})">
        ${tiles}
      </div>
      <button class="region-cover" type="button" aria-label="${escapeHTML(g.name)}: ${n ? `${n} generator${n === 1 ? '' : 's'}` : 'coming soon'}"><span class="region-name" aria-hidden="true"></span></button>
    </section>`;
}

function workshopTileHTML() {
  const { x, y, w, h } = worldState.workshop;
  return `
    <button class="workshop-tile" type="button" style="left:${x}px; top:${y}px; width:${w}px; height:${h}px"
            aria-label="Workshop: a free-range 3D editor. Import STL files, add shapes, move, scale and rotate.">
      <img class="ws-art" src="${TILE_DIR}large/workshop.webp" alt="" decoding="async" draggable="false">
      <span class="ws-label"><strong>Workshop</strong><em>Import STLs &middot; add shapes &middot; move, scale, rotate</em></span>
    </button>`;
}

function initWorldMap() {
  worldLoadSaved();
  ['back', 'heading', 'text', 'search', 'sort', 'arrange', 'reset', 'bar', 'featured', 'viewport', 'canvas'].forEach(id => {
    wEl[id] = document.getElementById(`world-${id}`);
  });
  wEl.root = document.getElementById('world');
  wEl.vp = wEl.viewport;

  bindFeatured();
  bindWorldInput();
  bindWorldArrange();
  new ResizeObserver(() => worldMapShown()).observe(wEl.root);
  if (document.fonts && document.fonts.load) document.fonts.load(NAME_FONT).then(() => { if (worldState.regions.length) worldFitNames(); }, () => {});
  worldState.ready = true;
}

// (Re)creates every region and tile from the current sort, arrangement and window shape. Tiles are plain DOM, so this
// is cheap enough to run after each drop.
function worldBuild() {
  const area = worldArea(null);
  const groups = worldViewGroups();
  worldState.regions = layoutWorld(groups, worldClamp(area.w / area.h, 0.5, 2.6));
  wEl.canvas.innerHTML = worldState.regions.map(regionHTML).join('') + workshopTileHTML() + '<div class="cell-cursor" id="cell-cursor" hidden></div>';
  wEl.cursor = document.getElementById('cell-cursor');
  worldState.regions.forEach(r => { r.el = wEl.canvas.querySelector(`[data-region="${r.group.id}"]`); });
  wEl.tiles = [...wEl.canvas.querySelectorAll('.tile')];
  wEl.tileById = new Map(wEl.tiles.map(t => [t.dataset.id, t]));
  worldState.total = new Set(groups.flatMap(g => g.members)).size;
  worldFitNames();

  wEl.sort.value = worldState.mode;
  wEl.reset.hidden = !Object.keys(worldState.order).length;
  if (worldState.view && !worldRegion(worldState.view)) worldState.view = null;
  if (worldState.view) worldArrangeRegion(worldRegion(worldState.view), openLayout(worldRegion(worldState.view)), false);
  worldViewUI();
  if (wEl.search.value) worldSearch(wEl.search.value);
}

// The map fills the window between the header and the footer, so the disclaimer stays visible.
function worldSizeToWindow() {
  const header = document.querySelector('header');
  const footer = document.querySelector('footer');
  const h = window.innerHeight - (header ? header.offsetHeight : 0) - (footer ? footer.offsetHeight : 0);
  const px = `${Math.max(window.innerWidth <= 760 ? 620 : 420, h)}px`;
  if (wEl.root.style.height !== px) wEl.root.style.height = px;
}

// Called by the router each time the home screen is shown or its address changes, and when the window changes size.
function worldMapShown() {
  if (!worldState.ready || !document.body.classList.contains('on-splash')) return;
  worldSizeToWindow();
  const r = wEl.vp.getBoundingClientRect();
  if (!r.width) return;
  worldState.vpRect = r;
  const resized = r.width !== worldState.size.w || r.height !== worldState.size.h;
  if (resized) {
    worldState.size = { w: r.width, h: r.height };
    const a = worldArea(null), aspect = worldClamp(a.w / a.h, 0.5, 2.6);
    if (!worldState.regions.length || Math.abs(aspect / worldState.aspect - 1) > 0.04) worldBuild();
  }
  const m = location.hash.match(/^#\/group\/([\w-]+)$/);
  worldSetView(m && !worldFlat() && worldRegion(m[1]) ? m[1] : null, resized || !worldState.shown);
  worldState.shown = true;
}

// Resize events can fire many times per frame (and on phones as the address bar slides), so handle one per frame.
let worldResizeRaf = 0;
window.addEventListener('resize', () => {
  if (!wEl.root || worldResizeRaf) return;
  worldResizeRaf = requestAnimationFrame(() => { worldResizeRaf = 0; worldMapShown(); });
});

// ---------- views: the overview and one group ----------

function worldRegion(id) { return worldState.regions.find(r => r.group.id === id); }

// Goes to a group, or to the overview (id null). Every group has its own address, so the browser's Back button leaves
// it and coming back from a generator returns to it. Stepping between groups, or back out, adds no history.
function worldGo(id) {
  if (id === worldState.view) { worldHome(); return; }
  const fromMap = history.state && history.state.mmFromMap;
  if (id && worldState.view) history.replaceState(history.state, '', `#/group/${id}`);
  else if (id) history.pushState({ mmFromMap: true }, '', `#/group/${id}`);
  worldSetView(id);
  if (!id) {
    if (fromMap) history.back();
    else history.pushState(null, '', location.pathname + location.search);
  }
}

function worldSetView(id, instant) {
  const changed = id !== worldState.view;
  if (!changed && !instant) return;
  // Someone moving by keyboard is taken along: into the group's first tile, and back out to its cover.
  const last = worldRegion(worldState.view), kbd = document.activeElement && wEl.root.contains(document.activeElement) && document.activeElement.matches(':focus-visible');
  worldState.view = id;
  const glide = !instant && !worldReducedMotion();
  if (changed && last) worldArrangeRegion(last, null, glide);
  if (id && window.scrollY) window.scrollTo({ top: 0, behavior: glide ? 'smooth' : 'auto' });
  if (id) worldArrangeRegion(worldRegion(id), openLayout(worldRegion(id)), glide);
  if (changed) {
    worldViewUI();
    const r = worldRegion(id), typing = document.activeElement === wEl.search;
    if (kbd && !typing) (r ? r.el.querySelector('.tile') : last && last.el.querySelector('.region-cover'))?.focus({ preventScroll: true });
  }
  worldHome(instant);
}

// Classes, reachability and the bar for the current view.
function worldViewUI() {
  const { view, arranging } = worldState, flat = worldFlat();
  wEl.root.classList.toggle('zoomed', Boolean(view));
  wEl.root.classList.toggle('flat', flat);
  worldState.regions.forEach(r => {
    const open = flat || arranging || r.group.id === view;
    r.el.classList.toggle('open', open);
    r.el.querySelector('.region-slots').inert = !open;   // tiles under a cover take no clicks and no focus
    r.el.querySelector('.region-cover').inert = open;
  });
  wEl.back.hidden = !view;
  wEl.featured.classList.toggle('away', !worldFeaturedOn(view));
  wEl.featured.inert = !worldFeaturedOn(view);
  worldCaption(null);
}

// The line of text in the bar: what the pointer is on, or else where you are.
function worldCaption(el) {
  const tile = el && el.closest('.tile'), region = el && el.closest('.region');
  const g = (region && worldRegion(region.dataset.region) || worldRegion(worldState.view) || {}).group;
  const plural = n => `${n} generator${n === 1 ? '' : 's'}`;
  let head = 'Generator Map', text = `Pick a group to zoom in. ${plural(worldState.total || 0)} in ${worldState.regions.length} groups.`;
  if (worldState.arranging) { head = 'Rearrange'; text = 'Drag a tile to a new spot or into another group, then press Done.'; }
  else if (tile) { const p = PROGRAMS.find(q => q.id === tile.dataset.id); head = p.title; text = p.description || ''; }
  else if (worldFlat()) text = `${plural(worldState.total || 0)}. Scroll to zoom, drag to move.`;
  else if (g) { head = g.name; text = `${plural(g.members.length)}. ${g.description || ''}`; }
  if (wEl.heading.textContent !== head) wEl.heading.textContent = head;
  if (wEl.text.textContent !== text) wEl.text.textContent = text;
}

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
  worldMotion();
}

// While the camera moves nothing but the transform changes. The map gets its own layer only for that time, so it is
// drawn again (sharp) at the new scale once it settles.
function worldMotion() {
  if (!worldState.moving) { worldState.moving = true; wEl.root.classList.add('moving'); }
  clearTimeout(worldState.settleT);
  worldState.settleT = setTimeout(worldSettled, 160);
}

function worldSettled() {
  worldState.moving = false;
  wEl.root.classList.remove('moving');
  worldSharpen();
  // A small scroll that did not reach the next view springs back.
  if (!worldFree() && !worldState.pressed) {
    const { k } = worldState.cam, home = worldHomeCam().k;
    if (worldState.view ? k < home * 0.99 : Math.abs(k / home - 1) > 0.01) worldHome();
  }
}

function worldStopAnim() {
  if (worldState.anim) cancelAnimationFrame(worldState.anim);
  worldState.anim = null;
}

function worldAnimateTo(target, ms = VIEW_MS) {
  worldStopAnim();
  const from = { ...worldState.cam };
  if (worldReducedMotion() || ms === 0) { worldState.cam = target; worldFlush(); return; }
  // Move in a straight line on screen between the two framings: x and y follow the scale, so the zoom has one fixed point.
  const t0 = performance.now();
  const step = now => {
    let t = worldClamp((now - t0) / ms, 0, 1);
    t = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const k = from.k * Math.pow(target.k / from.k, t);
    const f = Math.abs(target.k / from.k - 1) < 0.001 ? t : (k - from.k) / (target.k - from.k);
    worldState.cam = { k, x: from.x + (target.x - from.x) * f, y: from.y + (target.y - from.y) * f };
    worldFlush();
    worldState.anim = t < 1 ? requestAnimationFrame(step) : null;
  };
  worldState.anim = requestAnimationFrame(step);
}

// The Featured bar shows over the overview; a zoomed group, and the map without groups, get its room.
function worldFeaturedOn(view) { return !view && !worldFlat(); }

// The part of the map below the bars, for a view (by default the current one).
function worldArea(view = worldState.view) {
  const { w } = worldState.size, m = w < 760 ? 6 : 12;
  // On a small phone the map runs on below the window; an open group keeps to the part on screen.
  const h = view ? Math.min(worldState.size.h, window.innerHeight - document.querySelector('header').offsetHeight) : worldState.size.h;
  const top = wEl.bar.offsetHeight + (worldFeaturedOn(view) ? wEl.featured.offsetHeight : 0) + m;
  return { x: m, y: top, w: w - m * 2, h: h - top - m };
}

// The rectangle the current view is about (an open group's panel, or the whole map), and the camera that frames it.
function worldViewRect() {
  const r = worldRegion(worldState.view);
  if (!r) return worldState.bounds;
  const { x, y, w, h } = r.open.panel;
  return { x: r.px + x, y: r.py + y, w, h };
}

function worldHomeCam() {
  const a = worldArea(), rect = worldViewRect(), r = worldRegion(worldState.view);
  const k = r ? r.open.k : Math.min(a.w / rect.w, a.h / rect.h);
  return { k, x: a.x + a.w / 2 - (rect.x + rect.w / 2) * k, y: a.y + a.h / 2 - (rect.y + rect.h / 2) * k };
}

function worldHome(instant) { worldAnimateTo(worldHomeCam(), instant ? 0 : undefined); }

// Keeps the current view on screen while it is dragged or zoomed.
function worldLimit() {
  const cam = worldState.cam, a = worldArea(), rect = worldViewRect();
  const slack = worldState.view ? 0.25 : worldState.arranging ? 0.4 : 0;
  const axis = (pos, start, len, from, size) => {
    const lo = from + size - (start + len) * cam.k, hi = from - start * cam.k;   // far edge, near edge
    return worldClamp(pos, Math.min(lo, hi) - size * slack, Math.max(lo, hi) + size * slack);
  };
  cam.x = axis(cam.x, rect.x, rect.w, a.x, a.w);
  cam.y = axis(cam.y, rect.y, rect.h, a.y, a.h);
}

// Zooms about a screen point. Zooming out past a group's framing leaves it; zooming in on the overview enters the group
// under the pointer. Returns true when it changed the view.
function worldZoomAt(sx, sy, newK) {
  const cam = worldState.cam, home = worldHomeCam().k, wx = (sx - cam.x) / cam.k, wy = (sy - cam.y) / cam.k;
  if (!worldFree()) {
    if (worldState.view && newK < home * 0.88) { worldGo(null); return true; }
    if (!worldState.view && newK > home * 1.15) {
      const r = worldState.regions.find(g => wx >= g.px && wx <= g.px + g.pw && wy >= g.py && wy <= g.py + g.ph);
      if (r) { worldGo(r.group.id); return true; }
    }
  }
  const lo = worldState.view ? home * 0.8 : home, hi = Math.max(WORLD.MAX_K, home);
  const k = worldClamp(newK, lo, !worldFree() && !worldState.view ? home * 1.3 : hi);
  cam.x = sx - wx * k; cam.y = sy - wy * k; cam.k = k;
  worldLimit();
  worldApply();
  return false;
}

// ---------- input ----------

function worldTap(target) {
  if (worldState.arranging) return;   // taps do nothing while rearranging
  if (target.closest('.workshop-tile')) { location.hash = '#/workshop'; return; }
  const tile = target.closest('.tile');
  if (tile) { openProgram(tile.dataset.id); return; }
  const region = target.closest('.region');
  if (region) { if (!worldFlat() && region.dataset.region !== worldState.view) worldGo(region.dataset.region); return; }
  if (worldState.view) worldGo(null);   // the empty space round the map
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
    if (worldState.arranging && !pointers.size) {
      const tile = e.target.closest('.tile');
      if (tile) { tileDrag = { id: e.pointerId, tile, sx: e.clientX, sy: e.clientY, moved: false, raf: 0 }; return; }
    }
    pointers.set(e.pointerId, rel(e, true));
    worldState.pressed = true;
    // (A press while the map is still gliding, such as the second half of a double click, is not a tap: `early`.)
    if (pointers.size === 1) {
      drag = { id: e.pointerId, target: e.target, sx: e.clientX, sy: e.clientY, cx: 0, cy: 0, moved: false, early: worldState.moving };
    } else if (pointers.size === 2) {
      worldStopAnim();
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
    if (pointers.size >= 2) {
      if (!lastPinch) return;            // this pinch already changed the view
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      worldState.cam.x += mx - lastPinch.mx; worldState.cam.y += my - lastPinch.my;
      const switched = lastPinch.d > 0 && worldZoomAt(mx, my, worldState.cam.k * d / lastPinch.d);
      lastPinch = switched ? null : { d, mx, my };
      return;
    }
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.moved && Math.hypot(dx, dy) > 6) {
      drag.moved = true;
      worldStopAnim();
      drag.cx = worldState.cam.x - dx; drag.cy = worldState.cam.y - dy;
      try { vp.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      vp.classList.add('panning');
    }
    if (drag.moved) {
      worldState.cam.x = drag.cx + dx; worldState.cam.y = drag.cy + dy;
      worldLimit();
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
    worldState.pressed = pointers.size > 0;
    if (drag && drag.id === e.pointerId) {
      const tap = !drag.moved && !drag.early && e.type === 'pointerup', target = drag.target;
      drag = null;
      vp.classList.remove('panning');
      if (tap) worldTap(target);
    } else if (pointers.size < 2 && drag) drag = null;
    if (pointers.size < 2) lastPinch = null;
    if (!pointers.size) worldMotion();   // springs back if the gesture ended between two views
  };
  vp.addEventListener('pointerup', end);
  vp.addEventListener('pointercancel', end);

  // Keyboard activation of a focused tile or group (mouse and touch go through the pointer path above).
  vp.addEventListener('click', e => { if (e.detail === 0) worldTap(e.target); });

  vp.addEventListener('wheel', e => {
    e.preventDefault();
    // One scroll changes the view once: what is left of the gesture (and a trackpad's glide) is ignored until it pauses.
    clearTimeout(worldState.wheelT);
    worldState.wheelT = setTimeout(() => { worldState.wheelLock = false; }, 160);
    if (worldState.wheelLock || worldState.anim) return;
    const dy = worldClamp(e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1), -140, 140);
    if (!dy) return;
    const p = rel(e, !worldState.moving);
    worldState.wheelLock = worldZoomAt(p.x, p.y, worldState.cam.k * Math.exp(-dy * (e.ctrlKey || e.metaKey ? 0.01 : 0.0018)));
  }, { passive: false });

  // Focus moves the browser's own scroll; keep the viewport pinned and let the camera do the moving.
  vp.addEventListener('scroll', () => { vp.scrollLeft = 0; vp.scrollTop = 0; });

  vp.addEventListener('mouseover', e => worldCaption(e.target));
  vp.addEventListener('mouseleave', () => worldCaption(null));
  vp.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) worldCaption(e.target); });

  // On the document, because after a mouse click nothing in the map has the focus.
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || e.defaultPrevented || !worldState.view || !document.body.classList.contains('on-splash')) return;
    if ((e.target === wEl.search && wEl.search.value) || document.querySelector('dialog[open], .site-modal')) return;
    e.preventDefault();
    worldGo(null);
  });
  wEl.back.addEventListener('click', () => worldGo(null));

  const toolsBtn = document.getElementById('world-tools-toggle'), tools = document.getElementById('world-tools');
  toolsBtn.addEventListener('click', () => {
    const open = tools.classList.toggle('open');
    toolsBtn.setAttribute('aria-expanded', String(open));
    if (open) wEl.search.focus({ preventScroll: true });
  });
  // Each search restyles every tile, so wait for a pause in typing.
  wEl.search.addEventListener('input', () => {
    clearTimeout(worldState.searchT);
    worldState.searchT = setTimeout(() => worldSearch(wEl.search.value), 140);
  });
  // Enter zooms into the group with the best matches: a hit in a generator's name beats any in its description.
  wEl.search.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    clearTimeout(worldState.searchT);
    worldSearch(wEl.search.value);
    const q = wEl.search.value.trim().toLowerCase();
    const hits = r => [...r.el.querySelectorAll('.tile.match')].reduce((n, t) => n + (t.textContent.toLowerCase().includes(q) ? 100 : 1), 0);
    const best = worldState.regions.reduce((a, b) => (hits(b) > hits(a) ? b : a));
    if (!worldFlat() && hits(best) && best.group.id !== worldState.view) worldGo(best.group.id);
  });
}

// Matching tiles light up, and the covers of their groups turn clear so they can be seen from the overview.
function worldSearch(query) {
  const q = query.trim().toLowerCase();
  wEl.root.classList.toggle('searching', Boolean(q));
  wEl.tiles.forEach(t => t.classList.toggle('match', Boolean(q) && t.dataset.search.includes(q)));
  worldState.regions.forEach(r => r.el.classList.toggle('has-match', Boolean(r.el.querySelector('.tile.match'))));
}

// ---------- sorting and rearranging ----------

function bindWorldArrange() {
  wEl.sort.innerHTML = Object.entries(SORT_MODES).map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
  wEl.sort.value = worldState.mode;
  wEl.sort.addEventListener('change', () => worldSortTo(wEl.sort.value));
  wEl.arrange.addEventListener('click', () => {
    if (worldState.view) worldGo(null);
    worldState.arranging = !worldState.arranging;
    worldArrangeUI();
    worldViewUI();
    worldHome();
  });
  wEl.reset.addEventListener('click', () => {
    worldState.order = {};
    worldSave();
    worldBuild();
    worldHome(true);
  });
  worldArrangeUI();
}

// Where every tile sits in the world right now, by generator id.
function worldTilePositions() {
  const pos = new Map();
  worldState.regions.forEach(r => r.group.members.forEach((p, i) => pos.set(p.id, cellRect(r, i))));
  return pos;
}

const SORT_MOVE_MS = 760, SORT_JITTER_MS = 140;

// Changing the sort: the tiles glide to their new cells.
function worldSortTo(mode) {
  const from = worldTilePositions();
  worldState.mode = mode;
  if (worldFlat() && worldState.view) worldGo(null);
  worldSave();
  worldArrangeUI();
  worldBuild();
  worldHome(true);
  if (worldReducedMotion()) return;
  const to = worldTilePositions();
  wEl.tiles.forEach(tile => {
    const a = from.get(tile.dataset.id), b = to.get(tile.dataset.id);
    if (!a || !b || (a.x === b.x && a.y === b.y && a.w === b.w)) return;
    tile.animate(
      [{ transformOrigin: '0 0', transform: `translate(${(a.x - b.x) / b.s}px, ${(a.y - b.y) / b.s}px) scale(${a.w / b.w})` }, { transformOrigin: '0 0', transform: 'none' }],
      { duration: SORT_MOVE_MS, delay: Math.random() * SORT_JITTER_MS, easing: 'cubic-bezier(0.3, 0.1, 0.2, 1)', fill: 'backwards' });
  });
}

function worldArrangeUI() {
  const flat = worldFlat();
  if (flat) worldState.arranging = false;
  wEl.arrange.disabled = flat;
  wEl.arrange.title = flat ? 'Switch to a grouped sort to rearrange tiles' : 'Drag tiles to reorder them, or into another group';
  wEl.arrange.setAttribute('aria-pressed', String(worldState.arranging));
  wEl.arrange.textContent = worldState.arranging ? 'Done' : 'Rearrange';
  wEl.root.classList.toggle('arranging', worldState.arranging);
}

// Where a screen point would drop a tile: the region under it and the cell index in that region.
function worldDropAt(clientX, clientY) {
  const r = wEl.vp.getBoundingClientRect(), { x, y, k } = worldState.cam;
  const wx = (clientX - r.left - x) / k, wy = (clientY - r.top - y) / k;
  const region = worldState.regions.find(g => wx >= g.px && wx <= g.px + g.pw && wy >= g.py && wy <= g.py + g.ph);
  if (!region) return null;
  const T = WORLD.TILE * region.s;
  const col = worldClamp(Math.floor((wx - region.px - region.ox) / T), 0, region.w - 1);
  const row = worldClamp(Math.floor((wy - region.py - region.oy) / T), 0, region.h - 1);
  return { region, idx: row * region.w + col };
}

// Moving only writes a transform on the dragged tile and (once per frame) positions one marker, so it stays smooth.
function worldDragMove(t, e) {
  const dx = e.clientX - t.sx, dy = e.clientY - t.sy;
  if (!t.moved) {
    if (Math.hypot(dx, dy) < 6) return;
    t.moved = true;
    t.from = worldRegion(t.tile.closest('.region').dataset.region);
    try { wEl.vp.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    t.tile.classList.add('dragging');
    t.from.el.classList.add('dragging-from');
    wEl.vp.classList.add('panning');
  }
  t.x = e.clientX; t.y = e.clientY;
  if (t.raf) return;
  t.raf = requestAnimationFrame(() => {
    t.raf = 0;
    const k = worldState.cam.k * t.from.s;
    t.tile.style.transform = `translate(${(t.x - t.sx) / k}px, ${(t.y - t.sy) / k}px) scale(1.08)`;
    t.drop = worldDropAt(t.x, t.y);
    const c = wEl.cursor;
    if (!t.drop) { c.hidden = true; return; }
    const { region } = t.drop, n = region.group.members.length;
    const rect = cellRect(region, Math.min(t.drop.idx, Math.max(0, region === t.from ? n - 1 : n)));
    c.style.left = `${rect.x}px`; c.style.top = `${rect.y}px`;
    c.style.width = `${rect.w}px`; c.style.height = `${rect.h}px`;
    c.style.setProperty('--accent', region.group.accent);
    c.hidden = false;
  });
}

function worldDragEnd(t, committed) {
  cancelAnimationFrame(t.raf);
  wEl.vp.classList.remove('panning');
  t.tile.classList.remove('dragging');
  t.tile.style.transform = '';
  wEl.cursor.hidden = true;
  if (t.from) t.from.el.classList.remove('dragging-from');
  if (!t.moved || !committed) return;
  const drop = worldDropAt(t.x, t.y);
  if (drop) worldMoveTile(PROGRAMS.find(p => p.id === t.tile.dataset.id), t.from, drop.region, drop.idx);
}

// Moves a tile to a cell (same group or another), remembers the whole arrangement in this browser, and redraws.
function worldMoveTile(prog, from, to, idx) {
  const lists = {};
  worldState.regions.forEach(r => { lists[r.group.id] = r.group.members.map(p => p.id); });
  lists[from.group.id] = lists[from.group.id].filter(id => id !== prog.id);
  lists[to.group.id] = lists[to.group.id].filter(id => id !== prog.id);
  lists[to.group.id].splice(Math.min(idx, lists[to.group.id].length), 0, prog.id);
  worldState.order = lists;
  worldState.mode = 'default';
  worldSave();
  worldBuild();
}
