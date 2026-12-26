// The "List" button on the homepage: every generator as plain links, in one collapsible section per group.
// Built from BUNDLES (js/programs.js) the first time it is opened, so new generators and groups appear by themselves.
(function () {
  const $ = id => document.getElementById(id);
  const dialog = $('gen-list'), body = $('gen-list-body'), search = $('gen-list-search'), all = $('gen-list-all');
  let sections = [];

  function build() {
    const total = new Set(BUNDLES.flatMap(b => b.members)).size;
    $('gen-list-title').textContent = `All generators (${total})`;
    body.innerHTML = BUNDLES.filter(b => b.members.length).map(b => {
      const items = b.members.slice().sort((x, y) => x.title.localeCompare(y.title)).map(p =>
        `<li><a href="#/generator/${encodeURIComponent(p.id)}">${escapeHTML(p.title)}</a></li>`).join('');
      return `<details class="fold" style="--accent:${b.accent || '#00e5ff'}"><summary><span>${escapeHTML(b.name)}</span><span class="fold-n">${b.members.length}</span></summary><ul>${items}</ul></details>`;
    }).join('') + '<p class="gen-list-none" hidden>Nothing by that name.</p>';
    sections = [...body.querySelectorAll('details')];
    // 'toggle' does not bubble, so listen on the way down.
    body.addEventListener('toggle', label, true);
  }

  function label() { all.textContent = sections.some(d => !d.hidden && !d.open) ? 'Expand all' : 'Collapse all'; }

  // Shows the names that contain every typed word (or all of a group whose own name matches) and opens their groups.
  function filter() {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    const hit = text => words.every(w => text.toLowerCase().includes(w));
    sections.forEach(d => {
      const group = hit(d.querySelector('summary span').textContent);
      let n = 0;
      d.querySelectorAll('li').forEach(li => { const on = group || hit(li.textContent); li.hidden = !on; if (on) n++; });
      d.hidden = !n;
      d.open = Boolean(words.length && n);
    });
    body.querySelector('.gen-list-none').hidden = sections.some(d => !d.hidden);
    label();
  }

  $('world-list').addEventListener('click', () => {
    if (!sections.length) build();
    search.value = '';
    filter();
    dialog.showModal();
    body.scrollTop = 0;
  });
  $('gen-list-close').addEventListener('click', () => dialog.close());
  search.addEventListener('input', filter);
  all.addEventListener('click', () => {
    const open = sections.some(d => !d.hidden && !d.open);
    sections.forEach(d => { d.open = open; });
  });
  // A click on the backdrop closes it; so does leaving the page by a link or the browser's Back button.
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  window.addEventListener('hashchange', () => { if (dialog.open) dialog.close(); });
})();
