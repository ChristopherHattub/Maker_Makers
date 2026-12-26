// 3D Printing Guides: links to guides on other sites, with one search over all of them.
// The links, the filament table and the problem buttons are data in js/guides-data.js; adding an entry there is all it takes.
// q searches both guide sections; bambuQ and otherQ are the search boxes inside each section.
var guidesState = { q: '', bambuQ: '', otherQ: '', topic: '', printer: '' };

function guidesEl(id) { return document.getElementById(id); }
function guidesWords(q) { return q.toLowerCase().split(/\s+/).filter(Boolean); }
function guidesMatch(words, text) {
  text = text.toLowerCase();
  return words.every(function (w) { return text.indexOf(w) >= 0; });
}

function guidesChips(box, options, key) {
  box.innerHTML = options.map(function (o) {
    return '<button type="button" class="btn guides-chip" data-value="' + escapeHTML(o[0]) + '">' + escapeHTML(o[1]) + '</button>';
  }).join('');
  box.addEventListener('click', function (e) {
    var b = e.target.closest('.guides-chip');
    if (!b) return;
    guidesState[key] = b.dataset.value;
    renderGuidesList();
  });
}

function guidesPressed(box, value) {
  box.querySelectorAll('.guides-chip').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.value === value)); });
}

function initGuides() {
  var search = guidesEl('guides-search'), bambuSearch = guidesEl('guides-bambu-search'), otherSearch = guidesEl('guides-other-search'), topics = [];
  GUIDES.forEach(function (g) { if (topics.indexOf(g.topic) < 0) topics.push(g.topic); });
  guidesChips(guidesEl('guides-filters'), [['', 'All']].concat(topics.map(function (t) { return [t, t]; })), 'topic');
  guidesChips(guidesEl('guides-printers'), [['', 'All printers']].concat(BAMBU_PRINTERS), 'printer');

  guidesEl('guides-problems').insertAdjacentHTML('beforeend', GUIDE_PROBLEMS.map(function (p) {
    return '<button type="button" class="btn guides-problem" data-q="' + escapeHTML(p[1]) + '">' + escapeHTML(p[0]) + '</button>';
  }).join(''));
  guidesEl('guides-tips-list').innerHTML = GUIDE_TIPS.map(function (t) {
    return '<li class="guide-tip"><img src="assets/guides/tips/' + t[0] + '.webp" alt="" width="640" height="480" loading="lazy" decoding="async">' +
      '<div><strong>' + escapeHTML(t[1]) + '</strong><p>' + escapeHTML(t[2]) + '</p>' +
      '<a href="' + escapeHTML(BAMBU_WIKI + t[3]) + '" target="_blank" rel="noopener noreferrer" aria-label="How to: ' + escapeHTML(t[1]) + '">Show me how <span aria-hidden="true">&#8599;</span></a></div></li>';
  }).join('');
  guidesEl('guides-filament-rows').innerHTML = GUIDE_FILAMENTS.map(function (row) {
    return '<tr>' + row.map(function (cell, i) { return i ? '<td>' + escapeHTML(cell) + '</td>' : '<th scope="row">' + escapeHTML(cell) + '</th>'; }).join('') + '</tr>';
  }).join('');

  // A search looks through everything, so it drops the topic filter. The printer stays: it is about the visitor, not the question.
  function searchFor(q) {
    search.value = guidesState.q = q;
    guidesState.topic = guidesState.bambuQ = guidesState.otherQ = '';
    bambuSearch.value = otherSearch.value = '';
    renderGuidesList();
  }
  search.addEventListener('input', function () { searchFor(search.value); });
  bambuSearch.addEventListener('input', function () { guidesState.bambuQ = bambuSearch.value; renderGuidesList(); });
  otherSearch.addEventListener('input', function () { guidesState.otherQ = otherSearch.value; guidesState.topic = ''; renderGuidesList(); });
  guidesEl('guides-clear').addEventListener('click', function () { searchFor(''); search.focus(); });
  guidesEl('guides-problems').addEventListener('click', function (e) {
    var b = e.target.closest('.guides-problem');
    if (b) searchFor(b.dataset.q === guidesState.q ? '' : b.dataset.q);
  });
  document.querySelector('.guides-jump').addEventListener('click', function (e) {
    var b = e.target.closest('[data-jump]');
    if (b) guidesEl(b.dataset.jump).scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  renderGuidesList();
}

function guideCard(g) {
  return '<a class="guide-card" href="' + escapeHTML(g.url) + '" target="_blank" rel="noopener noreferrer">' +
    '<span class="guide-kicker">' + escapeHTML(g.topic) + ' // ' + escapeHTML(g.source) + '</span>' +
    '<strong>' + escapeHTML(g.title) + ' <span aria-hidden="true">&#8599;</span></strong>' +
    '<span class="guide-desc">' + escapeHTML(g.desc) + '</span>' +
    '<span class="guide-host">' + escapeHTML(g.url.replace(/^https:\/\/(www\.)?/, '').replace(/\/.*$/, '')) + '</span></a>';
}

function bambuLink(g) {
  var names = (g[3] || []).map(function (id) { return BAMBU_PRINTERS.find(function (p) { return p[0] === id; })[1]; });
  return '<li><a href="' + escapeHTML(BAMBU_WIKI + g[1]) + '" target="_blank" rel="noopener noreferrer">' + escapeHTML(g[0]) + '</a>' +
    names.map(function (n) { return '<span class="guide-printer">' + escapeHTML(n) + '</span>'; }).join('') + '</li>';
}

// The first topic starts open. While searching, or with a printer picked, every topic with a match is open.
function renderBambuGuides(words) {
  var printer = guidesState.printer, count = 0;
  guidesEl('guides-bambu-list').innerHTML = BAMBU_GUIDES.map(function (t, i) {
    var hits = t.guides.filter(function (g) {
      if (printer && g[3] && g[3].indexOf(printer) < 0) return false;
      return guidesMatch(words, 'bambu lab wiki ' + g[0] + ' ' + g[2] + ' ' + (t.words || '') + ' ' + (g[3] || []).join(' '));
    });
    count += hits.length;
    return hits.length ? '<details class="fold"' + (i === 0 || words.length || printer ? ' open' : '') + '><summary><span>' + escapeHTML(t.topic) +
      '</span><span class="fold-n">' + hits.length + '</span></summary><ul>' + hits.map(bambuLink).join('') + '</ul></details>' : '';
  }).join('');
  return count;
}

function renderGuidesList() {
  var words = guidesWords(guidesState.q), searching = words.length > 0;
  var bambuWords = guidesWords(guidesState.bambuQ), otherWords = guidesWords(guidesState.otherQ);
  var others = GUIDES.filter(function (g) {
    return (!guidesState.topic || g.topic === guidesState.topic) &&
      guidesMatch(words.concat(otherWords), g.title + ' ' + g.desc + ' ' + g.topic + ' ' + g.source + ' ' + (g.tags || ''));
  });
  var bambu = renderBambuGuides(words.concat(bambuWords));
  var bambuTotal = BAMBU_GUIDES.reduce(function (n, t) { return n + t.guides.length; }, 0);
  guidesEl('guides-list').innerHTML = others.map(guideCard).join('');

  guidesPressed(guidesEl('guides-filters'), guidesState.topic);
  guidesPressed(guidesEl('guides-printers'), guidesState.printer);
  guidesEl('guides-problems').querySelectorAll('.guides-problem').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.q === guidesState.q)); });
  guidesEl('guides-clear').hidden = !searching;
  guidesEl('guides-extras').hidden = searching;
  document.querySelector('.guides-jump').hidden = searching;
  // A section with its own search or filter in use stays, so that can be changed even when nothing matches.
  var showBambu = bambu > 0 || !!guidesState.printer || bambuWords.length > 0;
  var showOther = others.length > 0 || otherWords.length > 0;
  guidesEl('guides-bambu').hidden = !showBambu;
  guidesEl('guides-other').hidden = !showOther;
  guidesEl('guides-bambu-none').hidden = bambu > 0;
  guidesEl('guides-other-none').hidden = others.length > 0;
  guidesEl('guides-empty').hidden = showBambu || showOther;
  guidesEl('guides-bambu-count').textContent = bambu;
  guidesEl('guides-other-count').textContent = others.length;
  guidesEl('guides-count').textContent = (bambu + others.length) + ' OF ' + (bambuTotal + GUIDES.length) + ' GUIDES';
}

function renderGuides() {
  hideAllScreens();
  document.getElementById('guides-screen').style.display = 'block';
  var iframe = document.getElementById('external-program-iframe');
  if (iframe) setFrameUrl(iframe, 'about:blank');
  window.scrollTo({ top: 0 });
}
