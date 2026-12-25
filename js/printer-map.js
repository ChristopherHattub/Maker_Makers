// Printer map (#/map): public 3D printers across the United States.
//
// Three sources, never mixed up on screen:
//   data/public-printers.json  verified: facts read on the venue's own page. Always shown.
//   data/osm-candidates.json   makerspaces from OpenStreetMap, unverified. Off until switched on.
//   data/us-libraries.json     every US public library (federal survey), unverified. Off until switched on.
// Searching happens in the browser with data/us-places.json, so a US search sends nothing anywhere. OpenStreetMap is
// only contacted when the visitor presses "Search worldwide" or "Scan OpenStreetMap here". See docs/printer-map.md.
(function () {
  const STATE_NAMES = {
    AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware',
    DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa',
    KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota',
    MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey',
    NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon',
    PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah',
    VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming'
  };
  const US_BOUNDS = [[24.4, -125], [49.4, -66.9]];
  const PAGE = 40;            // directory cards added at a time
  const NEARBY_LIBRARIES = 12; // libraries to ask, listed after a search

  const $ = id => document.getElementById(id);
  let verified = [];
  let spaces = [];
  let libraries = [];
  let places = {};
  let dataReady = null;

  let map = null;
  let verifiedLayer = null;
  let spacesLayer = null;
  let librariesLayer = null;
  let nearbyLayer = null;
  let originMarker = null;
  let markerFor = new Map();

  // What the directory and map show: a state, a searched place, or the whole country.
  const view = { state: '', origin: null, radius: 50, free: false, noCard: false, how: '', extra: [], shown: PAGE };

  /* ---------- data ---------- */

  async function loadJSON(url, fallback) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(res.status);
      return await res.json();
    } catch (e) {
      return fallback;
    }
  }

  function loadData() {
    if (dataReady) return dataReady;
    const main = loadJSON('data/public-printers.json', []).then(list => { verified = list; });
    const rest = Promise.all([
      loadJSON('data/osm-candidates.json', []).then(list => { spaces = list; }),
      loadJSON('data/us-places.json', {}).then(data => { places = data; }),
      loadJSON('data/us-libraries.json', { rows: [] }).then(data => {
        libraries = data.rows.map(r => ({
          name: r[0], address: r[1] + ', ' + r[2] + ', ' + r[3] + ' ' + r[4], city: r[2], region: r[3],
          phone: r[5], lat: r[6], lng: r[7], type: 'PUBLIC LIBRARY', verified: false, library: true
        }));
      })
    ]);
    dataReady = main.then(() => { fillStates(); refresh(); return rest; }).then(() => {
      // A library that already has a verified listing is not listed a second time.
      libraries = libraries.filter(l => !verified.some(v => Math.abs(v.lat - l.lat) < 0.002 && Math.abs(v.lng - l.lng) < 0.002));
      $('candidate-count').textContent = spaces.length.toLocaleString('en-US');
      $('library-count').textContent = libraries.length.toLocaleString('en-US');
      refresh();
    });
    return dataReady;
  }

  function fillStates() {
    const counts = {};
    verified.forEach(v => { counts[v.region] = (counts[v.region] || 0) + 1; });
    $('map-state').innerHTML = '<option value="">All states</option>' + Object.keys(STATE_NAMES)
      .sort((a, b) => STATE_NAMES[a].localeCompare(STATE_NAMES[b]))
      .map(s => `<option value="${s}">${STATE_NAMES[s]} (${counts[s] || 0})</option>`).join('');
    $('map-state').value = view.state;
  }

  /* ---------- helpers ---------- */

  function miles(aLat, aLng, bLat, bLng) {
    const rad = Math.PI / 180;
    const h = Math.sin((bLat - aLat) * rad / 2) ** 2 +
      Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin((bLng - aLng) * rad / 2) ** 2;
    return 7918 * Math.asin(Math.sqrt(h));
  }

  const distance = loc => miles(view.origin.lat, view.origin.lng, loc.lat, loc.lng);
  const milesText = d => (d < 10 ? d.toFixed(1) : Math.round(d)) + ' mi';

  // Only http(s) links are ever put on the page; map data from OpenStreetMap is written by strangers.
  function safeUrl(url) {
    if (!url) return '';
    try {
      const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(url) ? url : 'https://' + url);
      return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : '';
    } catch (e) {
      return '';
    }
  }

  function status(text) { $('map-status-tag').textContent = text; }

  function placeWord(text) {
    return String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[.'’]/g, '').replace(/[^a-z0-9]+/g, ' ')
      .replace(/\bsaint\b/g, 'st').replace(/\bmount\b/g, 'mt').replace(/\bfort\b/g, 'ft').trim();
  }

  /* ---------- filters ---------- */

  function passes(loc) {
    if (view.free && loc.free !== true) return false;
    if (view.noCard && loc.card !== 'none') return false;
    if (view.how && loc.how !== view.how && loc.how !== 'both') return false;
    return true;
  }

  // The verified listings for the current view, nearest first after a search, otherwise by state and town.
  function currentListings() {
    let list = verified.filter(passes);
    if (view.origin) {
      return list.filter(l => distance(l) <= view.radius).sort((a, b) => distance(a) - distance(b));
    }
    if (view.state) list = list.filter(l => l.region === view.state);
    const canada = l => (l.country && l.country !== 'US' ? 1 : 0);
    return list.sort((a, b) => canada(a) - canada(b) ||
      (STATE_NAMES[a.region] || a.region || '').localeCompare(STATE_NAMES[b.region] || b.region || '') ||
      a.city.localeCompare(b.city) || a.name.localeCompare(b.name));
  }

  /* ---------- cards and popups ---------- */

  const CARD_TEXT = { none: 'No library card needed', card: 'Library card needed', residents: 'Local cardholders only' };
  const HOW_TEXT = { request: 'Send a file, staff print it', 'hands-on': 'Print it yourself', both: 'Send a file or print it yourself' };

  function tagsHTML(loc) {
    const tags = [];
    if (loc.free === true) tags.push('<span class="map-tag map-tag-free">Free</span>');
    if (HOW_TEXT[loc.how]) tags.push(`<span class="map-tag">${HOW_TEXT[loc.how]}</span>`);
    if (CARD_TEXT[loc.card]) tags.push(`<span class="map-tag">${CARD_TEXT[loc.card]}</span>`);
    return tags.length ? `<div class="map-tags">${tags.join('')}</div>` : '';
  }

  function linksHTML(loc) {
    const url = safeUrl(loc.url || loc.website);
    const links = [];
    if (url) links.push(`<a class="popup-link" href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">&#8599; ${loc.verified === false ? 'Website' : 'Official page'}</a>`);
    if (loc.phone) links.push(`<a class="popup-link popup-link-quiet" href="tel:+1${escapeHTML(loc.phone.replace(/\D/g, ''))}">${escapeHTML(loc.phone)}</a>`);
    links.push(`<a class="popup-link popup-link-quiet" href="https://www.openstreetmap.org/directions?to=${loc.lat}%2C${loc.lng}" target="_blank" rel="noopener noreferrer">Directions</a>`);
    return `<div class="popup-links">${links.join('')}</div>`;
  }

  function popupHTML(loc) {
    const row = (label, text) => (text ? `<p><strong>${label}:</strong> ${escapeHTML(text)}</p>` : '');
    const notice = loc.library
      ? '<p class="map-unverified"><strong>UNVERIFIED:</strong> a public library near you. We have not checked whether it has a 3D printer. Call and ask.</p>'
      : '<p class="map-unverified"><strong>UNVERIFIED:</strong> found on OpenStreetMap. We have not confirmed that the public can print here. Check with them first.</p>';
    return `
      <div class="bp-popup">
        <h3>${escapeHTML(loc.name)}</h3>
        ${loc.verified === false ? notice : tagsHTML(loc)}
        ${loc.status ? `<p class="map-status-note">${escapeHTML(loc.status)}</p>` : ''}
        ${row('ADDRESS', loc.address)}
        ${row('PRINTERS', loc.equipment)}
        ${row('HOW IT WORKS', loc.access)}
        ${row('COST', loc.fee)}
        ${row('CHECK LOG', loc.checked)}
        ${loc.verifiedDate ? row('CHECKED', loc.verifiedDate + ' on the official page') : ''}
        ${linksHTML(loc)}
      </div>`;
  }

  function cardHTML(loc) {
    const away = view.origin ? `<span class="map-distance">${milesText(distance(loc))}</span>` : '';
    if (loc.verified === false) {
      return `<h4>${escapeHTML(loc.name)} ${away}</h4><p>${escapeHTML(loc.address || 'Address not listed')}</p>${loc.phone ? `<p>${escapeHTML(loc.phone)}</p>` : ''}`;
    }
    return `
      <h4>${escapeHTML(loc.name)} ${away}</h4>
      ${tagsHTML(loc)}
      ${loc.status ? `<p class="map-status-note">${escapeHTML(loc.status)}</p>` : ''}
      <p>${escapeHTML(loc.address)}</p>
      <p class="map-card-equipment">${escapeHTML(loc.equipment)}</p>
      ${loc.fee ? `<p><strong>${escapeHTML(loc.fee)}</strong></p>` : ''}`;
  }

  function addCard(parent, loc) {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'printer-card' + (loc.verified === false ? ' printer-card-unverified' : '');
    card.innerHTML = cardHTML(loc);
    card.onclick = () => openLocation(loc);
    parent.appendChild(card);
  }

  function addHeading(parent, text, note) {
    const h = document.createElement('div');
    h.className = 'printer-list-heading';
    h.innerHTML = `<strong>${escapeHTML(text)}</strong>${note ? `<span>${escapeHTML(note)}</span>` : ''}`;
    parent.appendChild(h);
  }

  function addButton(parent, text, action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn printer-list-button';
    b.textContent = text;
    b.onclick = action;
    parent.appendChild(b);
  }

  function openLocation(loc) {
    if (!map) return;
    const marker = markerFor.get(loc);
    if (window.innerWidth <= 1100) $('printer-map').scrollIntoView({ block: 'center', behavior: 'smooth' });
    if (marker && verifiedLayer.hasLayer(marker)) {
      verifiedLayer.zoomToShowLayer(marker, () => marker.openPopup());
      return;
    }
    map.setView([loc.lat, loc.lng], Math.max(map.getZoom(), 14));
    if (marker) marker.openPopup();
    else L.popup().setLatLng([loc.lat, loc.lng]).setContent(popupHTML(loc)).openOn(map);
  }

  /* ---------- directory ---------- */

  function renderDirectory(list) {
    const el = $('printer-list');
    el.innerHTML = '';
    $('hub-count').textContent = `${list.length} VERIFIED`;

    let lastState = null;
    list.slice(0, view.shown).forEach(loc => {
      if (!view.origin && loc.region !== lastState) {
        lastState = loc.region;
        addHeading(el, STATE_NAMES[loc.region] || `${loc.region}, Canada`);
      }
      addCard(el, loc);
    });
    if (list.length > view.shown) {
      addButton(el, `Show more (${list.length - view.shown})`, () => { view.shown += PAGE; renderDirectory(currentListings()); });
    }

    if (view.origin) renderNearby(el, list);
    else if (!list.length) renderEmptyState(el);
  }

  function renderEmptyState(el) {
    const filtered = view.free || view.noCard || view.how;
    const note = document.createElement('p');
    note.className = 'printer-list-note';
    note.textContent = !verified.length ? 'Loading locations...' : filtered
      ? 'No verified location matches these filters.'
      : `We have not verified a public 3D printer in ${STATE_NAMES[view.state] || 'this area'} yet. Search your town to list the libraries near you.`;
    el.appendChild(note);
    if (filtered) addButton(el, 'Clear filters', clearFilters);
  }

  // After a search: the closest verified place when none is in range, then makerspaces and libraries worth asking.
  function renderNearby(el, inRange) {
    if (!inRange.length) {
      const nearest = verified.filter(passes).sort((a, b) => distance(a) - distance(b))[0];
      addHeading(el, `None within ${view.radius} miles`, nearest ? 'The closest verified place:' : '');
      if (nearest) addCard(el, nearest);
    }
    const near = (list, max) => list.filter(l => distance(l) <= view.radius).sort((a, b) => distance(a) - distance(b)).slice(0, max);
    const makers = near(spaces.concat(view.extra), NEARBY_LIBRARIES);
    if (makers.length) {
      addHeading(el, 'Makerspaces', 'Unverified. Many need a membership.');
      makers.forEach(l => addCard(el, l));
    }
    const libs = near(libraries, NEARBY_LIBRARIES);
    if (libs.length) {
      addHeading(el, 'Libraries to ask', 'Unverified. We have not checked for a 3D printer.');
      libs.forEach(l => addCard(el, l));
    }
    addButton(el, 'Scan OpenStreetMap here', scanHere);

    nearbyLayer.clearLayers();
    makers.concat(libs).forEach(l => {
      const m = dimMarker(l);
      markerFor.set(l, m);
      nearbyLayer.addLayer(m);
    });
  }

  /* ---------- map ---------- */

  const dot = (cls, size) => L.divIcon({ className: '', html: `<div class="bp-map-dot ${cls}"></div>`, iconSize: [size, size], iconAnchor: [size / 2, size / 2], popupAnchor: [0, -size / 2] });
  const bubble = cls => cluster => {
    const n = cluster.getChildCount();
    const size = n < 10 ? 32 : n < 100 ? 38 : n < 1000 ? 46 : 54;
    return L.divIcon({ className: '', html: `<div class="map-cluster ${cls}">${n < 1000 ? n : (n / 1000).toFixed(1) + 'k'}</div>`, iconSize: [size, size] });
  };

  function pin(loc, icon, pane = 'markerPane') {
    return L.marker([loc.lat, loc.lng], { icon, title: loc.name, alt: loc.name, pane }).bindPopup(() => popupHTML(loc), { maxWidth: Math.min(320, map.getSize().x - 64), minWidth: 120, autoPanPaddingTopLeft: [8, 8], autoPanPaddingBottomRight: [8, 40] });
  }
  const dimMarker = loc => pin(loc, dot(loc.library ? 'bp-map-dot-library' : 'bp-map-dot-candidate', 14));

  function initMap() {
    map = L.map('printer-map', { minZoom: 3, worldCopyJump: true }).fitBounds(US_BOUNDS);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19,
      className: 'blueprint-arcgis-tiles',
      attribution: 'Tiles &copy; Esri | Places &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>, <a href="https://www.geonames.org/" target="_blank" rel="noopener noreferrer">GeoNames</a> | Libraries: IMLS'
    }).addTo(map);
    // Verified pins get their own pane so they always sit on top of the unverified ones.
    map.createPane('verified').style.zIndex = 620;
    const cluster = (cls, clusterPane = 'markerPane') => L.markerClusterGroup({ clusterPane, iconCreateFunction: bubble(cls), showCoverageOnHover: false, chunkedLoading: true, maxClusterRadius: 46 });
    librariesLayer = cluster('map-cluster-library');
    spacesLayer = cluster('map-cluster-space');
    nearbyLayer = L.layerGroup().addTo(map);
    verifiedLayer = cluster('', 'verified').addTo(map);
  }

  function refresh() {
    if (!map) return;
    const list = currentListings();
    verifiedLayer.clearLayers();
    nearbyLayer.clearLayers();
    markerFor = new Map();
    // The map keeps every matching pin, so panning away from a search still shows the rest of the country.
    verifiedLayer.addLayers(verified.filter(passes).map(loc => {
      const m = pin(loc, dot('', 20), 'verified');
      markerFor.set(loc, m);
      return m;
    }));
    renderDirectory(list);
    drawToggled();
  }

  function drawToggled() {
    [['map-show-spaces', spacesLayer, spaces], ['map-show-libraries', librariesLayer, libraries]].forEach(([id, layer, list]) => {
      if ($(id).checked) {
        if (layer.getLayers().length !== list.length) {
          layer.clearLayers();
          layer.addLayers(list.map(dimMarker));
        }
        if (!map.hasLayer(layer)) map.addLayer(layer);
      } else if (map.hasLayer(layer)) {
        map.removeLayer(layer);
      }
    });
  }

  function stateBounds(code) {
    const rows = (places[code] || []).filter(r => r[2] < 0); // the far Aleutians cross the date line
    if (!rows.length) return US_BOUNDS;
    const lat = rows.map(r => r[1]);
    const lng = rows.map(r => r[2]);
    return [[Math.min(...lat), Math.min(...lng)], [Math.max(...lat), Math.max(...lng)]];
  }

  /* ---------- search ---------- */

  // Places matching what was typed: ZIP codes, then towns (bigger ones first).
  function findPlaces(text, max) {
    const zip = text.trim().match(/^(\d{5})(-\d{4})?$/);
    const found = [];
    if (zip) {
      for (const st in places) {
        for (const r of places[st]) {
          if (!r[3].includes(zip[1])) continue;
          const hit = r[3].split(' ').find(z => z.startsWith(zip[1]));
          if (!hit) continue;
          const own = hit.split(':');
          return [{ label: `${r[0]}, ${st} ${zip[1]}`, lat: own[1] ? +own[1] : r[1], lng: own[2] ? +own[2] : r[2], state: st }];
        }
      }
      return found;
    }
    let q = placeWord(text);
    let only = '';
    const words = q.split(' ');
    for (const st in STATE_NAMES) { // "austin tx", "portland, maine"
      const name = placeWord(STATE_NAMES[st]);
      if (words.length > 1 && words[words.length - 1] === st.toLowerCase()) { only = st; q = words.slice(0, -1).join(' '); break; }
      if (q.endsWith(' ' + name) && name.length > (only ? STATE_NAMES[only].length : 0)) only = st;
    }
    if (only && q.endsWith(' ' + placeWord(STATE_NAMES[only]))) q = q.slice(0, -placeWord(STATE_NAMES[only]).length).trim();
    if (q.length < 2) return found;
    for (const st in places) {
      if (only && st !== only) continue;
      for (const r of places[st]) {
        const name = placeWord(r[0]);
        if (!name.startsWith(q)) continue;
        const exact = name === q || name === q + ' city';
        found.push({ label: `${r[0]}, ${st}`, lat: r[1], lng: r[2], state: st, rank: (exact ? 1000 : 0) + r[3].split(' ').length });
      }
    }
    return found.sort((a, b) => b.rank - a.rank).slice(0, max);
  }

  function findState(text) {
    const q = text.trim().toLowerCase();
    return Object.keys(STATE_NAMES).find(s => s.toLowerCase() === q || STATE_NAMES[s].toLowerCase() === q) || '';
  }

  function findNames(text, max) {
    const q = placeWord(text);
    if (q.length < 3) return [];
    const hit = l => placeWord(l.name).includes(q);
    return verified.filter(hit).concat(libraries.filter(hit)).slice(0, max);
  }

  let options = [];
  let active = -1;

  function suggest() {
    const text = $('map-search-input').value;
    const box = $('map-suggestions');
    options = [];
    active = -1;
    if (text.trim().length >= 2) {
      const st = findState(text);
      if (st) options.push({ label: STATE_NAMES[st], hint: 'state', go: () => setState(st) });
      findPlaces(text, 6).forEach(p => options.push({ label: p.label, hint: 'place', go: () => searchNear(p) }));
      findNames(text, 4).forEach(l => options.push({ label: l.name, hint: `${l.city}, ${l.region}`, go: () => showOne(l) }));
    }
    box.innerHTML = options.map((o, i) => `<li role="option" id="map-option-${i}" data-i="${i}">${escapeHTML(o.label)} <span>${escapeHTML(o.hint)}</span></li>`).join('');
    box.hidden = !options.length;
    $('map-search-input').setAttribute('aria-expanded', String(!!options.length));
    $('map-search-input').removeAttribute('aria-activedescendant');
  }

  function closeSuggestions() {
    $('map-suggestions').hidden = true;
    $('map-search-input').setAttribute('aria-expanded', 'false');
    $('map-search-input').removeAttribute('aria-activedescendant');
    active = -1;
  }

  function pick(i) {
    const o = options[i];
    if (!o) return;
    $('map-search-input').value = o.label;
    closeSuggestions();
    o.go();
  }

  function moveActive(step) {
    if (!options.length || $('map-suggestions').hidden) return;
    active = (active + step + options.length) % options.length;
    [...$('map-suggestions').children].forEach((li, i) => li.classList.toggle('active', i === active));
    $('map-search-input').setAttribute('aria-activedescendant', 'map-option-' + active);
  }

  async function runSearch() {
    const text = $('map-search-input').value.trim();
    if (!text) return;
    closeSuggestions();
    await loadData();
    const st = findState(text);
    const place = findPlaces(text, 1)[0];
    // "New York" and "Washington" are states and towns: an exact state name wins, the town is in the suggestions.
    if (st) return setState(st);
    if (place) return searchNear(place);
    const named = findNames(text, 1)[0];
    if (named) return showOne(named);
    status(`"${text}" is not in our list of US places`);
    const el = $('printer-list');
    el.innerHTML = '';
    addHeading(el, 'Place not found', 'Check the spelling, or try a ZIP code.');
    addButton(el, 'Search worldwide (sends your text to OpenStreetMap)', () => searchWorldwide(text));
  }

  function setOrigin(p) {
    if (originMarker) map.removeLayer(originMarker);
    originMarker = null;
    view.origin = p;
    view.extra = [];
    view.shown = PAGE;
    if (!p) return;
    originMarker = L.marker([p.lat, p.lng], {
      icon: L.divIcon({ className: '', html: '<div class="bp-user-dot"></div>', iconSize: [18, 18] }), title: p.label, alt: p.label
    }).addTo(map).bindPopup(() => `<div class="bp-popup"><h3>${escapeHTML(p.label)}</h3></div>`);
  }

  function fitRadius() {
    const c = L.latLng(view.origin.lat, view.origin.lng);
    map.fitBounds(c.toBounds(view.radius * 2 * 1609));
  }

  function searchNear(place) {
    view.state = '';
    $('map-state').value = '';
    setHash('');
    setOrigin(place);
    refresh();
    fitRadius();
    const n = currentListings().length;
    status(`${n} verified ${n === 1 ? 'location' : 'locations'} within ${view.radius} miles of ${place.label}`);
  }

  function setState(code) {
    view.state = code;
    $('map-state').value = code;
    setHash(code);
    setOrigin(null);
    refresh();
    map.fitBounds(code ? stateBounds(code) : US_BOUNDS);
    const n = currentListings().length;
    status(code ? `${STATE_NAMES[code]}: ${n} verified ${n === 1 ? 'location' : 'locations'}` : overview());
  }

  function showOne(loc) {
    searchNear({ label: loc.name, lat: loc.lat, lng: loc.lng, state: loc.region });
    openLocation(loc);
  }

  function overview() {
    const us = verified.filter(v => STATE_NAMES[v.region]);
    return `${us.length} verified locations in ${new Set(us.map(v => v.region)).size} of 51 (states and DC)`;
  }

  // Keeps a shareable address for the chosen state without adding a step to the Back button.
  function setHash(code) {
    const hash = '#/map' + (code ? '/' + code : '');
    if (location.hash !== hash) history.replaceState(null, '', hash);
  }

  /* ---------- OpenStreetMap, only when asked ---------- */

  async function searchWorldwide(text) {
    status(`Asking OpenStreetMap for "${text}"...`);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(text)}&limit=1`);
      if (!res.ok) throw new Error(res.status);
      const hit = (await res.json())[0];
      if (!hit) { status(`OpenStreetMap does not know "${text}"`); return; }
      searchNear({ label: hit.display_name.split(',').slice(0, 2).join(','), lat: parseFloat(hit.lat), lng: parseFloat(hit.lon) });
      await scanHere();
    } catch (e) {
      status('OpenStreetMap did not answer. Try again in a minute.');
    }
  }

  async function scanHere() {
    const at = view.origin;
    if (!at) return;
    status(`Scanning OpenStreetMap near ${at.label}...`);
    // Rounded to about 1 km, so the exact spot is not sent.
    const around = `(around:25000,${at.lat.toFixed(2)},${at.lng.toFixed(2)})`;
    const query = `[out:json][timeout:15];(nwr["leisure"="hackerspace"]${around};nwr["amenity"="makerspace"]${around};nwr["craft"="3d_printing"]${around};nwr["service:3dprinting"="yes"]${around};);out center 60;`;
    try {
      const res = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: query });
      if (!res.ok) throw new Error(res.status);
      const known = new Set(spaces.map(s => s.osm));
      const found = ((await res.json()).elements || []).map(el => {
        const t = el.tags || {};
        return {
          name: t.name || 'Unnamed makerspace', type: 'MAKERSPACE', osm: `${el.type}/${el.id}`, verified: false,
          lat: el.lat || (el.center && el.center.lat), lng: el.lon || (el.center && el.center.lon),
          address: [[t['addr:housenumber'], t['addr:street']].filter(Boolean).join(' '), t['addr:city'], t['addr:postcode']].filter(Boolean).join(', '),
          website: t.website || t['contact:website'] || ''
        };
      }).filter(l => l.lat && l.lng && !known.has(l.osm));
      if (view.origin !== at) return;
      view.extra = found;
      refresh();
      status(found.length ? `OpenStreetMap added ${found.length} more near ${at.label}` : `OpenStreetMap has nothing more near ${at.label}`);
    } catch (e) {
      if (view.origin === at) status('OpenStreetMap did not answer. Try again in a minute.');
    }
  }

  /* ---------- screen ---------- */

  function clearFilters() {
    view.free = view.noCard = false;
    view.how = '';
    $('map-free').checked = $('map-nocard').checked = false;
    $('map-how').value = '';
    refresh();
  }

  function resetMap() {
    $('map-search-input').value = '';
    closeSuggestions();
    clearFilters();
    setState('');
  }

  function bind() {
    const input = $('map-search-input');
    input.addEventListener('input', suggest);
    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); moveActive(e.key === 'ArrowDown' ? 1 : -1); }
      else if (e.key === 'Enter') { e.preventDefault(); if (active >= 0) pick(active); else runSearch(); }
      else if (e.key === 'Escape') closeSuggestions();
    });
    input.addEventListener('blur', () => setTimeout(closeSuggestions, 150));
    $('map-suggestions').addEventListener('mousedown', e => {
      const li = e.target.closest('li');
      if (li) { e.preventDefault(); pick(+li.dataset.i); }
    });
    $('map-search-button').addEventListener('click', runSearch);
    $('map-reset').addEventListener('click', resetMap);
    $('map-state').addEventListener('change', e => { input.value = ''; setState(e.target.value); });
    $('map-radius').addEventListener('change', e => {
      view.radius = +e.target.value;
      if (view.origin) searchNear(view.origin);
    });
    $('map-free').addEventListener('change', e => { view.free = e.target.checked; view.shown = PAGE; refresh(); });
    $('map-nocard').addEventListener('change', e => { view.noCard = e.target.checked; view.shown = PAGE; refresh(); });
    $('map-how').addEventListener('change', e => { view.how = e.target.value; view.shown = PAGE; refresh(); });
    $('map-show-spaces').addEventListener('change', drawToggled);
    $('map-show-libraries').addEventListener('change', drawToggled);
  }

  // Shows the screen. `code` is the state in the address, as in #/map/TX.
  window.renderPrinterMap = function (code) {
    hideAllScreens();
    $('map-screen').style.display = 'block';
    const state = STATE_NAMES[(code || '').toUpperCase()] ? code.toUpperCase() : '';
    setTimeout(() => {
      const first = !map;
      if (first) { initMap(); bind(); }
      else map.invalidateSize();
      loadData().then(() => {
        if (first || state !== view.state) { if (!(view.origin && !state)) setState(state); }
      });
    }, 120);
  };
})();
