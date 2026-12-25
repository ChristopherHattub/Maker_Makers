      // =======================================================================
      // Craft room (source: tools/craft-v2/craft.js): pictures from the visitor's own files and small page helpers.
      // =======================================================================
      // A button in the Styles tab that turns a picture file into numbers, right here in the browser. The numbers are kept as params[key], a
      // text "width,height,name:data" with one grey value per dot (0..255 as base64), so that the background builders see them too.
      function pictureBox(cfg, o) { // o: { key, side, label, note, read(ctx, w, h): Uint8Array, set(params, w, h): more settings, clear: settings }
        var tab = cfg.tabs[0], was = tab.mount;
        tab.mount = function (container, api) {
          was(container, api);
          var box = document.createElement('section'), l = document.createElement('span'), row = document.createElement('div'), input = document.createElement('input'), n = document.createElement('p');
          function button(cls, text, on) { var b = document.createElement('button'); b.type = 'button'; b.className = 'mm-btn ' + cls; b.textContent = text; b.addEventListener('click', on); row.appendChild(b); return b; }
          function load(file) {
            if (!file || !/^image\//.test(file.type)) { api.toast('Pick an image file (PNG, JPG, WebP or SVG)'); return; }
            var url = URL.createObjectURL(file), img = new Image();
            function bad() { URL.revokeObjectURL(url); api.toast('That picture could not be read'); }
            img.onerror = bad;
            img.onload = function () {
              try {
                var a = img.naturalWidth || 300, b = img.naturalHeight || 300, k = o.side / Math.max(a, b), w = Math.max(8, Math.round(a * k)), h = Math.max(8, Math.round(b * k)), cv = document.createElement('canvas'), x = cv.getContext('2d');
                cv.width = w; cv.height = h; x.drawImage(img, 0, 0, w, h);
                var d = o.read(x.getImageData(0, 0, w, h).data, w, h), s = '', v = {}, i;
                for (i = 0; i < d.length; i += 4096) s += String.fromCharCode.apply(null, d.subarray(i, i + 4096));
                v[o.key] = w + ',' + h + ',' + file.name.replace(/[^\w .-]/g, '').slice(0, 40) + ':' + btoa(s);
                URL.revokeObjectURL(url);
                api.setParams(Object.assign(v, o.set ? o.set(api.params, w, h) : {}));
              } catch (e) { bad(); }
            };
            img.src = url;
          }
          box.className = 'mm-dress-sec'; l.className = 'mm-dress-label'; l.textContent = o.label; row.className = 'mm-dress-actions'; n.className = 'mm-note';
          input.type = 'file'; input.accept = 'image/*'; input.style.display = 'none'; input.setAttribute('aria-label', o.label);
          input.addEventListener('change', function () { load(input.files && input.files[0]); input.value = ''; });
          button('mm-btn--solid', 'Choose a picture', function () { input.click(); });
          var drop = button('', 'Remove it', function () { var v = {}; v[o.key] = ''; api.setParams(Object.assign(v, o.clear || {})); });
          [l, input, row, n].forEach(function (e) { box.appendChild(e); });
          container.insertBefore(box, container.children[1] || null);
          var last = null;
          function show() { var v = api.params[o.key] || ''; if (v === last) return; last = v; drop.style.display = v ? '' : 'none'; n.textContent = v ? 'Using ' + v.slice(0, v.indexOf(':')).split(',').slice(2).join(',') : o.note; }
          show(); setInterval(show, 400);
        };
        return cfg;
      }
      function noteBox(cfg, text) { // a short note at the top of the Styles tab
        var tab = cfg.tabs[0], was = tab.mount;
        tab.mount = function (container, api) { was(container, api); var p = document.createElement('p'); p.className = 'mm-note'; p.textContent = text; container.insertBefore(p, container.children[1] || null); };
        return cfg;
      }
