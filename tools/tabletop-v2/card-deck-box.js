      // =======================================================================
      // Card Deck Box (source: tools/tabletop-v2/card-deck-box.js): the themed boxes in card sizes, standing or lying.
      // =======================================================================
      function buildDeckBox(p, draft) {
        var M = new Model(), t = p.wall, pad = p.clearance + p.sleeve, up = p.upright === 1, iw = p.cardW + pad, id = up ? p.deckT + p.clearance + 1 : p.cardH + pad, ih = up ? p.cardH + pad : p.deckT + p.clearance, floor = 2.4, lidT = 3;
        if (p.divider === 1 && up) id += 1.8;
        var w = iw + 2 * t, d = id + 2 * t, H = floor + ih + lidT, own = BOX_OWN[p.theme], small = Math.min(w, d);
        var B = addCase(M, { w: w, d: d, h: H, t: t, r: Math.min(p.corner, small / 2 - 1), floor: floor, lidT: lidT, gap: p.fit, theme: p.theme, comb: false, window: p.window === 1 ? 0.6 : 0, lidSign: p.window === 1 ? 0 : p.emblem, room: Math.min(small / 2 - t - 4.5, 26), frontSign: p.front, frontRoom: Math.min((H - 8) / 2.6, w * 0.31), draft: draft,
          colors: [tint(p.cBody, own[0]), tint(p.cTrim, own[1]), tint(p.cLid, own[2]), p.theme === 2 && p.cTrim < 0 ? hex(C.gold) : null] });
        M.add('insert', 'box', tint(p.cIn, own[3]), keep(['felt', w, d, t, p.corner, p.divider && up, ih, draft].join(), function () {
          var o = B.I.inset(0.6), l = [loft([atY(o.P, floor - 0.6), atY(o.P, floor + 0.4), atY(o.inset(0.4).P, floor + 0.8)])];
          if (p.divider === 1 && up) { var q = outline(rect(iw + 0.8, 1.6), 0.3, 3); l.push(loft([atY(q.P, floor - 0.5), atY(q.P, B.ledge - 12), atY(q.inset(0.4).P, B.ledge - 11.4)])); }
          return merge(l);
        }));
        M.L.cards = { w: p.cardW, h: p.cardH, t: Math.max(p.deckT * (p.divider === 1 && up ? 0.46 : 0.96), 3), up: up, two: p.divider === 1 && up, z: p.divider === 1 && up ? id / 4 : 0, floor: floor + 0.9, color: tint(p.cIn, own[3]), ink: tint(p.cTrim, own[1]) };
        return M;
      }
//#page
      // -----------------------------------------------------------------------
      // The page: tap to open, a hand of cards comes out
      // -----------------------------------------------------------------------
      var propKey = '';
      function cardBack(T, c) {
        var e = document.createElement('canvas'), x = e.getContext('2d'), i, j, W = e.width = 192, H = e.height = 272;
        x.fillStyle = '#fffaf0'; x.fillRect(0, 0, W, H); x.fillStyle = c.color; x.fillRect(12, 12, W - 24, H - 24); x.strokeStyle = c.ink; x.lineWidth = 4; x.strokeRect(20, 20, W - 40, H - 40);
        x.save(); x.beginPath(); x.rect(22, 22, W - 44, H - 44); x.clip(); x.globalAlpha = 0.45; x.lineWidth = 2.5; for (i = -20; i < 30; i++) { x.beginPath(); x.moveTo(i * 18, 0); x.lineTo(i * 18 + H, H); x.moveTo(i * 18, H); x.lineTo(i * 18 + H, 0); x.stroke(); } x.restore();
        x.fillStyle = c.ink; x.beginPath(); for (i = 0; i < 6; i++) { j = Math.PI / 6 + i * Math.PI / 3; x.lineTo(W / 2 + 46 * Math.cos(j), H / 2 + 46 * Math.sin(j)); } x.fill(); x.fillStyle = c.color; x.beginPath(); for (i = 0; i < 3; i++) { j = -Math.PI / 2 + i * TAU / 3; x.lineTo(W / 2 + 26 * Math.cos(j), H / 2 + 26 * Math.sin(j)); } x.fill();
        return new T.CanvasTexture(e);
      }
      function cardPlay(B, t, dt, rig, M) {
        var busy = placeLid(B, t, dt, rig, M), G = Stage.props(), T = Stage.env().THREE, c = rig.L.cards, key = JSON.stringify(c);
        if (key !== propKey) {
          propKey = key; G.children.slice().forEach(function (m) { G.remove(m); m.geometry.dispose(); });
          var back = new T.MeshStandardMaterial({ map: cardBack(T, c), roughness: 0.6 }), side = new T.MeshStandardMaterial({ color: '#f4ecd8', roughness: 0.8 });
          (c.two ? [-1, 1] : [1]).forEach(function (s) { var m = new T.Mesh(new T.BoxGeometry(c.w, c.h, c.t), [side, side, side, side, back, back]); m.userData = { deck: s }; G.add(m); });
          for (var i = 0; i < 5; i++) { var m = new T.Mesh(new T.BoxGeometry(c.w, c.h, 0.5), [side, side, side, side, back, back]); m.userData = { card: i }; G.add(m); }
        }
        var u = Stage.ease((LID.open - 0.35) / 0.65), o = rig.off, top = rig.L.lid.h;
        G.children.forEach(function (m) {
          m.visible = LID.open > 0.02;
          var q = m.userData;
          if (q.deck) { if (c.up) { m.rotation.set(0, 0, 0); m.position.set(o[0], o[1] + c.floor + c.h / 2, o[2] + (c.two ? q.deck * c.z : 0)); } else { m.rotation.set(-Math.PI / 2, 0, 0); m.position.set(o[0], o[1] + c.floor + c.t / 2, o[2]); } return; }
          var a = (q.card - 2) * 0.24 * u, r = c.h * 0.9, sway = Math.sin(t * 1.6 + q.card * 0.5) * 0.015 * u, rise = c.up ? u * c.h * 0.62 : top + c.h * 0.62 * u; // a fan held above the box
          if (!c.up && u < 0.02) { m.visible = false; return; }
          m.rotation.set(c.up ? 0 : -0.35 * u, 0, -a - sway); m.position.set(o[0] + Math.sin(a + sway) * r, o[1] + c.floor + c.h / 2 + rise - (1 - Math.cos(a)) * r, o[2] + (c.two ? c.z : 0) + (2 - q.card) * 0.7 - (c.up ? 0 : 10));
        });
        return busy || LID.open > 0.5;
      }
      function look(label, v) { return { label: label, values: Object.assign({ theme: 0, cardW: 63.5, cardH: 88.9, deckT: 30, sleeve: 2, clearance: 1, upright: 1, wall: 2.6, corner: 6, divider: 0, window: 0, emblem: 0, front: 0, cBody: -1, cTrim: -1, cLid: -1, cIn: -1 }, v) }; }
      window.MM_GENERATOR = tabletopPage({
        build: buildDeckBox, code: 'MM-071', category: 'TABLETOP // CARDS', title: 'Card Deck Box', fileName: 'Card_Deck_Box', minFrame: 175, tilt: 20, view: [26, 22], table: 1.7, plate: true, openGroups: ['Style'], hint: 'Tap the box to open and close it', idle: ['hop'],
        partNames: { body: 'Deck box', trim: 'Box trim', lid: 'Lid', lidTrim: 'Lid trim', emblem: 'Lid emblem', front: 'Front emblem', insert: 'Inside' },
        parameters: [
          choice('Style', 'theme', 'Theme', THEMES, 2), choice('Style', 'front', 'Emblem on the front', ['None'].concat(SIGN_NAMES), 10), choice('Style', 'emblem', 'Emblem on the lid', ['None'].concat(SIGN_NAMES), 0, { showIf: function (p) { return p.window < 1; } }),
          slider('Cards', 'cardW', 'Card width', ' mm', 35, 90, 0.5, 63.5), slider('Cards', 'cardH', 'Card height', ' mm', 50, 130, 0.5, 88.9), slider('Cards', 'deckT', 'Deck thickness (about 0.3 mm a card)', ' mm', 8, 80, 1, 30), slider('Cards', 'sleeve', 'Sleeve padding (0 = bare cards)', ' mm', 0, 4, 0.2, 2), slider('Cards', 'clearance', 'Extra clearance', ' mm', 0.4, 2.5, 0.1, 1),
          choice('Box', 'upright', 'Stands', ['Flat', 'Upright'], 1), slider('Box', 'wall', 'Wall thickness', ' mm', 2, 4, 0.2, 2.6), slider('Box', 'corner', 'Corner roundness', ' mm', 3, 14, 1, 6), choice('Box', 'divider', 'Divider (two decks, upright only)', ['None', 'Divider'], 0, { showIf: function (p) { return p.upright > 0; } }),
          choice('Lid', 'window', 'Lid', ['Solid', 'Window']), slider('Lid', 'fit', 'Lid clearance', ' mm', 0.1, 0.5, 0.05, 0.25)
        ],
        presets: [look('Poker deck (upright)', { theme: 7, front: 16 }), look('Bridge deck', { cardW: 57, cardH: 89, deckT: 28, theme: 0, front: 18 }), look('Tarot deck', { cardW: 70, cardH: 120, deckT: 38, theme: 6, front: 12 }), look('Mini cards', { cardW: 41, cardH: 63, deckT: 24, theme: 8, front: 14 }), look('Two poker decks (divider)', { deckT: 62, divider: 1, theme: 5, front: 11 })],
        looks: [
          look('Dragon tome', { theme: 2, front: 10, corner: 3 }), look('Tarot keeper', { cardW: 70, cardH: 120, deckT: 38, theme: 11, front: 3, corner: 4 }), look('Dungeon tower', { theme: 3, front: 5, corner: 3 }), look('Scaled deck', { theme: 4, front: 8 }), look('Cyber deck', { theme: 5, front: 15, corner: 4, cBody: C.onyx, cTrim: C.sky }), look('Rune stone', { theme: 6, front: 2 }),
          look('Casino royale', { theme: 7, front: 16, corner: 3 }), look('Honey deck', { theme: 8, front: 13, corner: 10 }), look('Loot chest', { theme: 1, front: 4, upright: 0 }), look('Sweethearts', { theme: 10, front: 9, corner: 10 }), look('Hero shield', { theme: 0, front: 6, cBody: C.blue }), look('Ranger crate', { theme: 9, front: 14, corner: 3 })
        ],
        cats: [
          { key: 'theme', label: 'Themes', items: THEMES }, { key: 'front', label: 'Front emblems', items: ['None'].concat(SIGN_NAMES), view: [0, 8], only: /^(body|trim|front)/ }, { key: 'emblem', label: 'Lid emblems', items: ['None'].concat(SIGN_NAMES), view: [0, 80], only: /^(lid|emblem)/, with: { window: 0 } },
          { key: 'upright', label: 'Stands', items: ['Flat', 'Upright'] }, { key: 'window', label: 'Lids', items: ['Solid', 'Window'], view: [10, 60], only: /^(lid|emblem)/ }
        ],
        paints: [['Box', 'cBody'], ['Trim', 'cTrim'], ['Lid', 'cLid'], ['Inside and cards', 'cIn']],
        own: function (p, k) { return BOX_OWN[p.theme][{ cBody: 0, cTrim: 1, cLid: 2, cIn: 3 }[k]]; },
        react: { theme: ['drop', null, ['star', 'spark'], 0.15], front: ['spin', null, ['star']], emblem: ['flip', /lid/, ['star']], upright: ['flip', null, ['spark']], window: ['flip', /lid/, ['spark']], divider: ['hop'], cardW: ['swell'], cardH: ['swell'], deckT: ['swell'], sleeve: ['swell'], clearance: ['swell'], wall: ['swell'], corner: ['wobble'], fit: ['wobble', /lid/] },
        tap: toggleLid, tick: cardPlay,
        surprise: function () { return { upright: 1, window: 0 }; }
      });
