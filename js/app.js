function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function initSplash() {
  document.getElementById('brand-count').textContent = GENERATORS.length + ' GENERATORS // ';
  initWorldMap();
  initGuides();
}

let activeProgram = PROGRAMS[0];

function hideAllScreens() {
  // A hidden generator frame would keep the focus, and with it every key press (Esc on the homepage map).
  const frame = document.getElementById('external-program-iframe');
  if (frame && document.activeElement === frame) { frame.blur(); window.focus(); }
  // A generator opens scrolled down (showGeneratorInView); the next screen starts at the top again.
  if (document.getElementById('viewer-screen').style.display === 'block') window.scrollTo(0, 0);
  history.scrollRestoration = 'auto';
  document.body.classList.remove('on-splash');
  document.getElementById('splash-screen').style.display = 'none';
  document.getElementById('viewer-screen').style.display = 'none';
  document.getElementById('map-screen').style.display = 'none';
  document.getElementById('guides-screen').style.display = 'none';
  document.getElementById('workshop-screen').style.display = 'none';
  document.body.classList.remove('on-workshop');
}

// Navigation is driven by the URL hash so the browser Back and Forward buttons work:
// '' = homepage map, '#/group/halloween' = the map zoomed into a group, '#/generator/SLOT-01' = viewer, '#/map' or '#/map/TX' = printer map (js/printer-map.js), '#/guides' = printing guides.
function goTo(hash) {
  if (location.hash === hash || (!hash && !location.hash)) {
    renderRoute();
  } else {
    location.hash = hash;
  }
}

function renderRoute() {
  const hash = location.hash;
  const genMatch = hash.match(/^#\/generator\/(.+)$/);
  if (genMatch && PROGRAMS.some(p => p.id === decodeURIComponent(genMatch[1]))) {
    renderProgram(decodeURIComponent(genMatch[1]));
  } else if (hash === '#/workshop') {
    renderWorkshop();
  } else if (hash === '#/guides') {
    renderGuides();
  } else if (/^#\/map(\/|$)/.test(hash)) {
    renderPrinterMap(hash.split('/')[2]);
  } else {
    renderSplash();
  }
}

function showSplashScreen() { goTo(''); }
// Leaves a generator for the map as it was: still zoomed into the group it was opened from.
function backToMap() { goTo(worldState.view ? `#/group/${worldState.view}` : ''); }
function openProgram(progId) { goTo(`#/generator/${encodeURIComponent(progId)}`); }
function showPrinterMapScreen() { goTo('#/map'); }
function showGuidesScreen() { goTo('#/guides'); }

// Assigning iframe.src adds a browser history entry, which would make Back reload the frame
// instead of leaving the generator. location.replace swaps the frame without one.
function setFrameUrl(iframe, url) {
  try {
    iframe.contentWindow.location.replace(new URL(url, location.href).href);
  } catch (e) {
    iframe.src = url;
  }
}

function renderSplash() {
  if (document.body.classList.contains('on-splash')) { worldMapShown(); return; }   // only the map's own view changed
  hideAllScreens();
  document.getElementById('splash-screen').style.display = 'block';
  document.body.classList.add('on-splash');
  worldMapShown();
  const iframe = document.getElementById('external-program-iframe');
  if (iframe) setFrameUrl(iframe, 'about:blank');
}

// The generator runs in an iframe on the same origin; its engine exposes window.MM_STAGE (see generator-core.js).
function generatorStage() {
  const frame = document.getElementById('external-program-iframe');
  try { return frame.contentWindow.MM_STAGE || null; } catch (e) { return null; }
}

// Opens the generator's own "Before you download" warning, the same one as its Print tab.
function downloadModel() {
  const stage = generatorStage();
  if (!stage || !stage.download) { alert('The generator is still loading. Try again in a moment.'); return; }
  setViewerMenu(false);
  stage.download();
}

// Hands the built model (plus its settings and extras such as stamps) to the Workshop and opens it.
function sendToWorkshop() {
  const stage = generatorStage();
  if (!stage || !stage.getEmbed) { alert('The generator is still loading. Try again in a moment.'); return; }
  const m = stage.getEmbed();
  window.MM_WORKSHOP_INBOX = { gen: activeProgram.id, name: activeProgram.title, params: m.params, state: m.state, paints: m.paints, parts: m.parts };
  goTo('#/workshop');
}

function renderWorkshop() {
  hideAllScreens();
  document.getElementById('workshop-screen').style.display = 'block';
  document.body.classList.add('on-workshop');
  const iframe = document.getElementById('external-program-iframe');
  if (iframe) setFrameUrl(iframe, 'about:blank');
  openWorkshop();
}

// Scrolls past the viewer's top bar so that the whole generator shows between the site header and the bottom of the window.
// It sits up to 20 px below the header, less when the window is short.
function showGeneratorInView() {
  window.scrollTo(0, 0);
  const header = document.querySelector('header').offsetHeight;
  const frame = document.getElementById('external-program-iframe').getBoundingClientRect();
  const spare = window.innerHeight - header - frame.height;
  history.scrollRestoration = 'manual';   // a reload would bring back the old position
  if (frame.bottom <= window.innerHeight) return;   // phones: the top bar fits too
  window.scrollTo(0, frame.top - header - Math.max(0, Math.min(20, spare / 2)));
}

function renderProgram(progId) {
  activeProgram = PROGRAMS.find(p => p.id === progId) || PROGRAMS[0];

  hideAllScreens();
  setViewerMenu(false);
  document.getElementById('viewer-screen').style.display = 'block';
  document.getElementById('viewer-screen').classList.toggle('has-program', Boolean(activeProgram.programUrl));
  const code = `MM-${String(activeProgram.slot).padStart(3, '0')}`;
  document.getElementById('viewer-code').textContent = `${code} // ${activeProgram.category || 'EMPTY BAY'}`;
  document.getElementById('viewer-title').textContent = activeProgram.title || 'UNASSIGNED MODULE';
  document.getElementById('stage-slot-tag').textContent = `MACHINERY SOCKET // ${activeProgram.id}`;

  const iframe = document.getElementById('external-program-iframe');
  const emptyMsg = document.getElementById('empty-stage-message');
  const saveBtns = ['btn-download', 'btn-to-workshop'].map(id => document.getElementById(id));

  if (activeProgram.programUrl) {
    emptyMsg.style.display = 'none';
    iframe.style.display = 'block';
    setFrameUrl(iframe, activeProgram.programUrl);
    saveBtns.forEach(b => { b.disabled = false; });
  } else {
    iframe.style.display = 'none';
    setFrameUrl(iframe, 'about:blank');
    emptyMsg.style.display = 'block';
    saveBtns.forEach(b => { b.disabled = true; });
  }
  if (activeProgram.programUrl) showGeneratorInView();
}

initSplash();
window.addEventListener('hashchange', renderRoute);
renderRoute();

// Phone layout: the viewer top bar's actions sit in a menu that starts closed.
function setViewerMenu(open) {
  var bar = document.querySelector('.viewer-topbar');
  var btn = document.getElementById('viewer-menu-toggle');
  if (!bar || !btn) return;
  bar.classList.toggle('menu-open', open);
  btn.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function toggleViewerMenu() {
  setViewerMenu(!document.querySelector('.viewer-topbar').classList.contains('menu-open'));
}
