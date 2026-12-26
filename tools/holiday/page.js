      // =======================================================================
      // Holiday kit, page side (source: tools/holiday/page.js): a generator names its settings and looks, the tabletop page kit makes the page:
      // picture cards for every choice, background builders, the scene and its reactions.
      // =======================================================================
      function sizeParam(v) { return { group: 'Size', key: 'size', label: 'Size', unit: '%', min: 50, max: 200, step: 5, value: v || 100 }; }
      function opt(group, key, label, options, value, showIf) { var q = { group: group, key: key, label: label, unit: '', min: 0, max: options.length - 1, step: 1, value: value || 0, options: options }; if (showIf) q.showIf = showIf; return q; }
      function num(group, key, label, min, max, value, unit, step, showIf) { var q = { group: group, key: key, label: label, unit: unit === undefined ? '%' : unit, min: min, max: max, step: step || (unit === undefined ? 5 : 1), value: value }; if (showIf) q.showIf = showIf; return q; }
      // Presets name only what differs from the defaults.
      function looks(params, list, texts) {
        return list.map(function (l) { var v = {}; params.forEach(function (q) { v[q.key] = q.value; }); (texts || []).forEach(function (t) { v[t.key] = t.value; }); v.stuck = ''; Object.keys(PAINTS || {}).forEach(function (k) { v[k] = -1; }); return { label: l[0], values: Object.assign(v, l[1]) }; });
      }
      var FEST = { halloween: ['star', 'flame', 'spark'], christmas: ['spark', 'star'], hanukkah: ['star', 'flame'], newyear: ['star', 'spark'], valentines: ['heart'], easter: ['leaf', 'heart', 'star'], birthday: ['star', 'heart', 'spark'], stpatricks: ['leaf', 'star'], july4: ['star', 'spark'], harvest: ['leaf', 'star'] }[SCENE];
      // cfg: code, category, title, fileName, minFrame, partNames, parameters, presets [[label, changes]], styles { cats: [{ key, label, view, only }], view, hint },
      //      texts [{ key, label, value, max, hint }], phrases, stickers (see stickerTab), paints [[label, key of PAINTS]], print (true: build's L.print lays the pieces on the bed),
      //      react { setting: [move, pieces, sprites] }, idle, tap, tick, extra { more engine settings }
      function holidayPage(cfg) {
        var S = cfg.styles || {}, byKey = {}, texts = cfg.texts || [], drop = cfg.drop || [];
        cfg.parameters.forEach(function (q) { byKey[q.key] = q; });
        var react = cfg.react || {};
        cfg.parameters.forEach(function (q) { if (!react[q.key]) react[q.key] = q.options ? ['pop', null, FEST, 0.03] : ['swell', null]; });
        react.size = ['swell'];
        var page = tabletopPage({
          build: make, code: cfg.code, category: cfg.category, title: cfg.title, fileName: cfg.fileName, minFrame: cfg.minFrame, partNames: cfg.partNames, parameters: cfg.parameters,
          looks: looks(cfg.parameters, cfg.presets, texts), presets: [], paints: cfg.paints || [], hint: S.hint || 'Pick a look, mix the cards, then fine-tune the sliders in Parametric', view: S.view || (FLAT ? [0, 62] : [24, 16]),
          cats: (S.cats || []).map(function (c) { var q = byKey[c.key]; return Object.assign({}, c, { label: c.label || q.label, items: q.options, show: q.showIf }); }),
          own: function (p, key) { return cfg.own ? cfg.own(p, key) : 0; }, react: react, confetti: FEST, idle: cfg.idle || (FLAT ? ['hop'] : ['hop', 'wobble', 'nod']), tap: cfg.tap, tick: cfg.tick, plate: cfg.print, table: cfg.table || (FLAT ? 1.35 : 1.7), tilt: cfg.tilt === undefined ? (FLAT ? 58 : 0) : cfg.tilt, jump: cfg.jump || (FLAT ? 0.2 : 0.45),
          surprise: function (v) { // words, faces and pictures are drawn for the card's own colors: a random one could hide them
            (cfg.paints || []).forEach(function (c) { if (cfg.steady || /Words|Name/.test(cfg.paints.map(String).join())) v[c[1]] = -1; });
            return cfg.surprise ? cfg.surprise(v) : {};
          }, openGroups: cfg.openGroups, extra: cfg.extra
        });
        if (texts.length) wordsBox(page, texts, cfg.phrases);
        if (cfg.stickers) {
          page.tabs = page.tabs.concat(stickerTab(cfg.stickers)); page.coloredTabs = page.coloredTabs.concat(cfg.stickers.id || 'stick');
          page.presets.forEach(function (q) { if (q.values.stuck === undefined) q.values.stuck = ''; });
        }
        window.MM_GENERATOR = page;
      }
      // Text boxes at the top of the Styles tab. The words are settings like any other (params[key]), so looks, cards and the Workshop carry them.
      function wordsBox(page, texts, phrases) {
        var tab = page.tabs[0], was = tab.mount, base = page.build, later = page.buildLater, last = texts[0].key;
        function fill(p) { texts.forEach(function (t) { if (p[t.key] === undefined) p[t.key] = t.value; }); return p; }
        page.presets.forEach(function (q) { fill(q.values); });
        page.build = function (p, api) { return base(fill(p), api); };
        page.buildLater = function (p, api, done) { return later(fill(p), api, done); };
        tab.mount = function (container, api) {
          was(container, api);
          function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; }
          var box = el('section', 'mm-dress-sec'), timer = null, boxes = [], chips = [];
          function set(k, v) { var o = {}; texts.forEach(function (t) { if (t.key === k && v) Object.assign(o, t.on); }); o[k] = v; api.setParams(o); } // on: settings that make the words show
          texts.forEach(function (t) {
            var l = el('label', 'mm-dress-label', t.label), i = el('input', 'fest-text');
            l.htmlFor = i.id = 'fest-' + t.key; i.type = 'text'; i.maxLength = t.max || 30; i.placeholder = t.hint || ''; i.autocomplete = 'off'; i.spellcheck = false; i.value = fill(api.params)[t.key];
            i.addEventListener('focus', function () { last = t.key; });
            i.addEventListener('input', function () { var v = i.value; clearTimeout(timer); timer = setTimeout(function () { set(t.key, v); }, 220); });
            box.appendChild(l); box.appendChild(i); boxes.push([t, i, l]);
          });
          if (phrases) { var row = el('div', 'mm-chips'); row.style.marginTop = '0.6rem'; phrases.forEach(function (q) { var b = el('button', 'mm-chip', q); b.type = 'button'; b.addEventListener('click', function () { var t = texts.filter(function (t) { return t.key === last; })[0]; if (t.showIf && !t.showIf(api.params)) t = texts.filter(function (t) { return t.showIf(api.params); })[0] || t; set(t.key, q); }); chips.push(b); row.appendChild(b); }); box.appendChild(row); }
          box.appendChild(el('p', 'mm-note', 'Type <3 for a heart. The words shrink to fit.'));
          container.insertBefore(box, container.children[1] || null);
          setInterval(function () { chips.forEach(function (b) { var on = String(texts.some(function (t) { return api.params[t.key] === b.textContent; })); if (b.getAttribute('aria-pressed') !== on) b.setAttribute('aria-pressed', on); }); boxes.forEach(function (b) { var v = api.params[b[0].key]; if (v !== undefined && document.activeElement !== b[1] && b[1].value !== v) b[1].value = v; var hide = !!b[0].showIf && !b[0].showIf(api.params); b[1].hidden = b[2].hidden = hide; }); }, 300);
        };
      }
      function flatPage(cfg) { holidayPage(cfg); }
      function fontParam(v, showIf) { return opt('Text', 'font', 'Font', FONT_NAMES, v || 0, showIf); }
