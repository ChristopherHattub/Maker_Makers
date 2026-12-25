      // =======================================================================
      // Play food kitchen (source: tools/food-v2/kitchen.js): the picnic table the food stands on and the settings all food pages share.
      // =======================================================================
      function STAGE_SET(table, T) {
        function mat(o) { return new T.MeshStandardMaterial(Object.assign({ roughness: 0.95 }, o)); }
        function add(g, m, y) { var q = new T.Mesh(g, m); q.position.y = y; table.add(q); return q; }
        var c = document.createElement('canvas'), x = c.getContext('2d'), n = 18, s = 1024 / n, i, j;
        c.width = c.height = 1024; x.fillStyle = '#fffaf2'; x.fillRect(0, 0, 1024, 1024); x.fillStyle = 'rgba(255, 138, 160, 0.42)';
        for (i = 0; i < n; i += 2) { x.fillRect(i * s, 0, s, 1024); x.fillRect(0, i * s, 1024, s); }
        var cloth = new T.CanvasTexture(c); cloth.anisotropy = 8; if (T.sRGBEncoding) cloth.encoding = T.sRGBEncoding;
        var edge = new T.Shape(), m = 36, R = 66;
        for (i = 0; i <= m * 8; i++) { var a = i / (m * 8) * TAU, r = R + 1.7 * Math.abs(Math.sin(a * m / 2)); edge[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); }
        var g = new T.ShapeGeometry(edge), P = g.attributes.position, U = g.attributes.uv;
        for (j = 0; j < P.count; j++) U.setXY(j, P.getX(j) / 136 + 0.5, P.getY(j) / 136 + 0.5);
        add(g, mat({ map: cloth }), -0.05).rotation.x = -Math.PI / 2;
        add(new T.CylinderGeometry(72, 71, 3.4, 128), mat({ color: '#f3cf9f' }), -1.85);
        add(new T.CylinderGeometry(70, 63, 5, 128), mat({ color: '#d9a566' }), -6);
        for (i = 0; i < 36; i++) { var t = i / 36 * TAU, d = add(new T.SphereGeometry(0.75, 12, 8), mat({ color: '#ff8aa0' }), 0); d.position.x = 64 * Math.cos(t); d.position.z = 64 * Math.sin(t); d.scale.y = 0.35; }
      }
      var YUM = ['Yum!', 'Nom nom!', 'Tasty!', 'Order up!', 'So sweet!', 'One more bite!', 'Chef\'s kiss!'];
      function hasFace(p) { return Math.round(p.face) > 0; }
      // o: as in tabletopPage, plus words: labels for a tap, faceView / hatView: camera of those cards, faceWith, hatWith, only: RegExp of the food pieces for the face cards
      // Settings called face, hat, limbs and plate get their cards, colours and reactions here.
      function foodPage(o) {
        var has = {}; o.parameters.forEach(function (p) { has[p.key] = p; });
        var shared = [];
        if (has.face) shared.push({ key: 'face', label: 'Faces', items: FACES, show: has.face.showIf, view: o.faceView || [6, 6], with: o.faceWith, only: /^(?!plate|hat|limbs|arms)/ });
        if (has.hat) shared.push({ key: 'hat', label: 'Wearing', items: HATS, show: has.hat.showIf, view: o.hatView || [14, 12], with: o.hatWith });
        if (has.limbs) shared.push({ key: 'limbs', label: 'Arms and feet', items: LIMBS, show: has.limbs.showIf, view: o.faceView || [10, 8], with: o.limbsWith || o.hatWith });
        if (has.plate) shared.push({ key: 'plate', label: 'Served on', items: PLATES, view: [20, 48], with: o.plateWith, show: has.plate.showIf });
        o.cats = (o.cats || []).concat(shared);
        o.react = Object.assign({ face: ['nod', null, ['heart']], hat: ['hop', null, ['star', 'spark']], limbs: ['hop', null, ['star']], plate: ['drop', /^plate/, ['spark']], size: ['swell'], faceSize: ['nod'], seed: ['wobble', null, ['spark']] }, o.react);
        var said = 0;
        if (!o.tap) o.tap = function (b) { Stage.play(pickOne(['hop', 'wobble', 'spin', 'nod']), [b]); Stage.burst(['heart', 'star'], b, 7); Stage.knock([520, 660]); if (said++ % 2 === 0) Stage.say(pickOne(o.words || YUM), b); return true; };
        o.partNames = Object.assign({ face_ink: 'Eyes and mouth', face_shine: 'Eye sparkle', face_cheeks: 'Cheeks', face_red: 'Heart eyes and tongue', face_pink: 'Tongue', face_gold: 'Star eyes', hat: 'Hat', hatTrim: 'Hat trim', limbs: 'Feet', arms: 'Arms', plate: 'Plate', plateEdge: 'Plate edge', plateRim: 'Plate pattern', sprinkles: 'Sprinkles', sprinklesa: 'Sprinkles 1', sprinklesb: 'Sprinkles 2', sprinklesc: 'Sprinkles 3' }, o.partNames);
        Object.keys(o.partNames).forEach(function (k) { for (var i = 0; i < (o.pieces || 0); i++) o.partNames[k + i] = o.partNames[k] + ' ' + (i + 1); }); // several foods in one model
        var own = o.own;
        o.own = function (p, k) { return k === 'cPlate' ? [C.sky, C.sky, C.pink, C.red, C.red, C.golden, C.mint][Math.round(p.plate)] : own(p, k); };
        return tabletopPage(Object.assign({ minFrame: 70, table: 1.7, plate: true, confetti: ['star', 'heart', 'spark'], hint: 'Tap the food to play with it', idle: ['hop', 'wobble', 'nod'] }, o));
      }
      // a look: the page's defaults (without colours touched) plus these values
      function looksOf(parameters, paints, list) {
        var d = {}; parameters.forEach(function (p) { d[p.key] = p.value; }); paints.forEach(function (c) { d[c[1]] = -1; });
        return list.map(function (l) { return { label: l[0], values: Object.assign({}, d, l[1]) }; });
      }
