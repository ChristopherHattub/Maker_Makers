/* What each generator needs besides plastic, and how it goes together: the content of the "Additional Materials and Assembly" section
   on the Print tab. One function per page: (params, h) -> null (nothing to assemble with these settings) or { need, warn, steps }.
   The step fields, the props and the helper h are listed in docs/assembly-steps.md; assembly.js draws and plays them. */
(function () {
  'use strict';

  // ---------------------------------------------------------------- safety notes used by several generators
  var SAFE = {
    small: 'Small parts are a choking hazard. Keep them away from children under 3 and from pets.',
    magnet: 'Magnets are very dangerous if swallowed: two of them can pinch and tear the gut. Keep loose magnets away from children and pets, and get medical help at once if one is swallowed.',
    glue: 'Super glue bonds skin in seconds and gives off fumes. Work in fresh air, wear gloves and eye protection, and keep it away from children.',
    battery: 'Keep button batteries away from children. They can cause deadly burns within two hours if swallowed: get emergency help at once. Check that every battery compartment is screwed shut.',
    led: 'Use battery powered LED lights only. Never a real flame, an incandescent bulb or a high output LED bulb: the plastic softens, melts and can catch fire.',
    drill: 'Before you drill, check the wall for pipes and electric cables. Wear eye protection.',
    wall: 'Use screws and wall plugs made for your wall. The printed part has no tested load rating: load it slowly, check it often, and never hang it over a bed, a crib or a seat.',
    cord: 'Cords and ribbons are a strangling hazard. Keep them away from babies and small children, and never put a loop round a child\'s neck.',
    snap: 'Snapped plastic can fly off and leaves sharp edges. Wear eye protection and smooth the edges with a file or sandpaper.',
    food: 'Printed plastic has tiny grooves that hold germs. Do not keep unwrapped food in contact with it unless you use food-safe filament and a food-safe coating.'
  };

  // ---------------------------------------------------------------- helpers
  function mm(v) { return String(Math.round(v * 10) / 10) + ' mm'; }
  function not(re) { return function (n) { return !re.test(n); }; }
  function range(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return a; }
  function near(list, r, slack) { return list.filter(function (o) { return Math.abs(o.r - r) < (slack || 0.8); }); }
  function topmost(list) { return list.slice().sort(function (a, b) { return a.at[2] - b.at[2]; })[0]; }

  // A flat, face-up model is stood up on its lower edge, so that it hangs the way it does on a wall.
  var UPRIGHT = [90, 0, 0], OVER = [180, 0, 0];

  // Thread a cord through a hole in a flat, face-up model (sel: the mesh with the hole).
  function hangFlat(sel, title, text, warn) {
    return {
      title: title || 'Thread a cord through the hole', text: text || 'Pass a string or ribbon through the hole and tie the ends in a double knot.', warn: warn, turn: UPRIGHT, view: 'front', wide: true,
      props: function (h) {
        if (!h.has(sel)) sel = null;
        var o = topmost(h.openings('top', sel, true).filter(function (q) { return q.r > 0.8 && q.r < 14; })), t = h.box(sel).max[1];
        if (!o) return null;
        var x = o.at[0], z = o.at[2];
        return { kind: 'cord', r: Math.min(1, o.r * 0.4), closed: true, pts: [[x, t / 2, z - o.r * 0.4], [x + 1, t + 2, z - o.r - 3], [x + 5, t, z - 26], [x, t / 2, z - 52], [x - 5, 0, z - 26], [x - 1, -2, z - o.r - 3]] };
      }
    };
  }
  // The same for a model that stands up and has a ring on top (its hole seen from the front).
  function hangUp(sel, title, text, warn) {
    return {
      title: title || 'Thread a cord through the loop', text: text || 'Pass a string or ribbon through the loop on top and tie the ends in a double knot.', warn: warn, view: 'iso', wide: true,
      props: function (h) {
        return h.openings('front', sel, true).slice(0, 3).map(function (o) {
          var x = o.at[0], y = o.at[1], z = o.at[2];
          return { kind: 'cord', r: Math.min(0.9, o.r * 0.4), closed: true, pts: [[x, y + o.r * 0.4, z], [x + 1, y + o.r + 2, z + 3], [x + 4, y + 26, z + 2], [x, y + 48, z], [x - 4, y + 26, z - 2], [x - 1, y + o.r + 2, z - 3]] };
        });
      }
    };
  }
  // A split key ring through the outermost small hole of a flat model.
  function keyring(sel, text, view) {
    return {
      title: 'Add a key ring', text: text || 'Open a split ring with a thumbnail or a butter knife and turn it through the hole until it snaps shut.', view: view || 'iso', wide: true,
      props: function (h) {
        var B = h.box(sel), best = null, far = -1e9;
        h.openings('top', sel, true).forEach(function (o) {
          if (o.r < 1 || o.r > 9) return;
          var x = (o.at[0] - B.c[0]), z = (o.at[2] - B.c[2]), edge = Math.max(Math.abs(x) - B.size[0] / 2, Math.abs(z) - B.size[2] / 2);
          if (edge > far) { far = edge; best = { o: o, d: Math.abs(x) - B.size[0] / 2 > Math.abs(z) - B.size[2] / 2 ? [Math.sign(x), 0] : [0, Math.sign(z)] }; }
        });
        if (!best) return null;
        var r = Math.max(9, -far * 1.6), d = best.d, o = best.o;
        return { kind: 'ring', r: r, t: Math.min(0.9, o.r * 0.4), at: [o.at[0] + d[0] * r, B.c[1], o.at[2] + d[1] * r], rot: [0, Math.atan2(-d[1], d[0]) * 180 / Math.PI, 0], from: [d[0] * 34, 0, d[1] * 34] };
      }
    };
  }

  // Things glued into the pockets under a model (magnets, weights). r: radius of the thing, o: { sel, depth, kind, title, text, warn, color, h }
  function pockets(r, o) {
    function find(h) { return near(h.openings('under', o.sel), r, o.slack || 0.9); }
    return [{
      title: 'Put a drop of glue in each pocket', text: 'Turn the print over. One small drop of super glue per pocket is enough; it must not run over the rim.', turn: OVER, brief: true, view: 'top',
      props: function (h) { return find(h).map(function (q) { return { kind: 'glue', r: Math.min(2, r * 0.45), dots: [[q.at[0], q.at[1] + o.depth - 0.4, q.at[2]]] }; }); }
    }, {
      title: o.title, text: o.text, turn: OVER, warn: o.warn, view: 'iso',
      props: function (h) { return find(h).map(function (q) { return { kind: o.kind || 'magnet', r: r - 0.15, h: o.h || o.depth - 0.2, color: o.color, at: [q.at[0], q.at[1] + o.depth, q.at[2]], dir: [0, 1, 0], travel: 30 }; }); }
    }];
  }

  // Screws straight through a model into a wall behind it. o: { from, sel, r (screw radius), title, text, warn, max }
  function screwsBack(o) { // the model stands up already, its back toward -z
    return {
      title: o.title || 'Screw it to the wall', text: o.text, warn: o.warn, view: o.view || 'iso', wide: true,
      props: function (h) {
        var B = h.box(), M = h.box(o.sel), holes = near(h.openings('front', o.sel, true), o.r, o.slack || 1.6).slice(0, o.max || 6), t = o.thick || M.max[2];
        return [{ kind: 'slab', w: B.size[0] * 1.5, h: B.size[1] * 1.25, t: 6, at: [B.c[0], B.c[1], M.min[2] - 3.2], from: [0, 0, -40], delay: 0 }].concat(holes.map(function (q, i) {
          return { kind: 'screw', r: o.r * 0.8, len: t - M.min[2] + 14, at: [q.at[0], q.at[1], t], dir: [0, 0, -1], travel: 45, spin: 3, delay: 0.7 + i * 0.35 };
        }));
      }
    };
  }
  function screwsFlat(o) { // the model lies on its back and is shown stood up against the wall
    return {
      title: o.title || 'Screw it to the wall', text: o.text, warn: o.warn, turn: o.turn === undefined ? UPRIGHT : o.turn, view: o.view || 'iso', wide: true,
      props: function (h) {
        var B = h.box(), M = h.box(o.sel), holes = near(h.openings('top', o.sel, true), o.r, o.slack || 1.6).slice(0, o.max || 6), t = o.thick || M.max[1];
        return [{ kind: 'slab', w: B.size[0] * 1.4, h: B.size[2] * 1.4, t: 6, at: [B.c[0], M.min[1] - 3.2, B.c[2]], rot: [90, 0, 0], from: [0, -40, 0], delay: 0 }].concat(holes.map(function (q, i) {
          return { kind: 'screw', r: o.r * 0.8, len: t - M.min[1] + 14, at: [q.at[0], t, q.at[2]], dir: [0, -1, 0], travel: 45, spin: 3, delay: 0.7 + i * 0.35 };
        }));
      }
    };
  }
  function lid(re, text, title) { return { title: title || 'Put the lid on', text: text || 'Set the lid on top and press it down gently. If it is tight, sand the rim a little.', put: { m: re, from: [0, 45, 0] } }; }

  var G = window.MM_ASSEMBLY_STEPS = {};

  // ================================================================ things that hang: a hole or a loop and a cord
  function hanging(when, sel, up) {
    return function (p, h) {
      if (!when(p, h)) return null;
      return { need: ['String, ribbon or thin cord, about 30 cm'], warn: [SAFE.cord], steps: [(up ? hangUp : hangFlat)(sel)] };
    };
  }
  var loopOn = function (p) { return p.loop; };
  G.snowflake = hanging(loopOn, /^loop/);
  G['leaf-press'] = function (p) {
    if (p.mode === 0 && p.loop) return hanging(loopOn, /^(loop|leaf)$/)(p);
    if (p.mode !== 2) return null;
    return {
      need: ['Super glue'], warn: [SAFE.glue, SAFE.food],
      steps: [
        { title: 'Glue the handle to the back', text: 'Turn the stamp over, put a few drops of glue on the wide foot of the handle and press it onto the middle for 30 seconds. Let it dry for a day.', turn: OVER, put: { m: 'knob', rot: [180, 0, 0], at: function (h, c, size) { var s = h.box('stamp'); return [s.c[0], s.min[1] - size[1] / 2, s.c[2]]; }, from: [0, -45, 0] } },
        { title: 'Dust with flour and press', text: 'Flour the stamp, press it straight down into cold dough and lift it off.', lift: 6, brief: true, put: { m: /.*/, again: 0, keep: true, from: [0, -45, 0] }, props: function (h) { var s = h.box('stamp'); return { kind: 'can', color: '#e9c48a', r: s.size[0] * 0.52, h: 7, at: [s.c[0], h.box('leaf').max[1] - 1, s.c[2]], from: [0, 0, 0], delay: 0 }; }, turn: OVER }
      ]
    };
  };
  G['firework-burst'] = hanging(loopOn, 'loop');
  G['star-spangled-star'] = hanging(loopOn, /^(loop|star)$/);
  G['cookie-jar'] = hanging(loopOn, 'loop');
  G['mandala-coaster'] = hanging(function (p) { return p.mode === 1; }, 'loop');
  G['countdown-clock'] = hanging(function (p) { return p.hole; }, 'dial');
  G['ornament-stacker'] = hanging(loopOn, 'loop', true);
  G['acorn-pinecone-set'] = hanging(loopOn, 'loops', true);
  G['egg-decorator'] = hanging(function (p) { return p.top === 3; }, 'loop', true);
  G['clover-chain'] = function (p) {
    return {
      need: ['Two pieces of string or ribbon, or two small hooks'], warn: [SAFE.cord],
      steps: [{
        title: 'Tie a string to each end', text: 'Pass a string through the ring at each end, knot it, and hang the row between two hooks.', view: 'top', wide: true,
        props: function (h) {
          var B = h.box('rings');
          return h.openings('top', 'rings', true).filter(function (o) { return o.r > 1 && Math.abs(Math.abs(o.at[0] - B.c[0]) - B.size[0] / 2) < o.r + 4; }).slice(0, 2).map(function (o) { var s = o.at[0] > B.c[0] ? 1 : -1, x = o.at[0], z = o.at[2]; return { kind: 'cord', closed: true, r: 0.9, pts: [[x, 1, z], [x + s * 8, 5, z + 1], [x + s * 45, 6, z - 12], [x + s * 45, 2, z - 13], [x + s * 8, -1, z - 1]] }; });
        }
      }]
    };
  };
  G['spirograph-plate'] = function (p, h) {
    if (p.mount === 0) return hanging(loopOn, /^lug/)({ loop: 1 }, h);
    if (p.mount === 1) return {
      need: ['Ribbon, about 40 cm'], warn: [SAFE.cord],
      steps: [{
        title: 'Tie a ribbon through both holes', text: 'Push one end through each hole from the front and tie a thick knot at the back.', turn: UPRIGHT, view: 'front', wide: true,
        props: function (g) { var a = g.openings('top', 'lug0', true)[0], b = g.openings('top', 'lug1', true)[0]; if (!a || !b) return null; a = a.at; b = b.at; return { kind: 'cord', r: 1.3, pts: [[a[0], -3, a[2]], [a[0], 5, a[2]], [a[0] + 8, 3, a[2] - 24], [0, 2, a[2] - 44], [b[0] - 8, 3, b[2] - 24], [b[0], 5, b[2]], [b[0], -3, b[2]]] }; }
      }]
    };
    if (p.mount === 2) return { need: ['Nothing extra'], steps: [{ title: 'Slide the plate into the stand', text: 'Push the lower edge into the slot until it sits firmly. Sand the edge if it is tight.', put: { m: not(/^stand$/), from: [0, 70, 0] } }] };
    return null;
  };
  G['lucky-horseshoe'] = function (p) {
    if (!p.loop) return null;
    return {
      need: ['Two small nails or screws, no thicker than ' + mm(p.hole), 'Hammer or screwdriver', 'Or a ribbon through the holes'], warn: [SAFE.drill, SAFE.wall],
      steps: [screwsFlat({ sel: 'shoe', r: p.hole / 2, slack: 1.4, max: 2, title: 'Fix it to the wall or door', text: 'Hold it level and put a nail or a small screw through a hole on each side. Drive them in gently, so that the plastic does not crack.' })]
    };
  };
  G['wall-panel'] = function (p) {
    var free = { title: 'Free the moving parts', text: 'Push every slider, checkbox and dial gently back and forth until it moves. They print a hair away from the panel and may stick at first.', warn: 'Do not force a stuck part with a blade held toward your hand.', view: 'iso', wide: true, rock: { m: /^(knobs|chips)$/, axis: [0, 1, 0], deg: 3 } };
    var hang = p.hang === 1 ? screwsFlat({ sel: 'plate', r: p.holeD / 2, max: 2, text: 'Hold the panel level, mark both holes, drill, push in wall plugs and drive the screws until the heads just touch.' }) : p.hang === 2 ? {
      title: 'Hang it on one screw', text: 'Drive a screw into the wall and leave 3 mm of it standing out. Hold the panel against the wall, let the head enter the wide part of the keyhole and slide the panel down.', turn: UPRIGHT, view: 'iso', wide: true, put: { m: /.*/, again: 0, from: [0, 60, -14] },
      props: function (h) { var B = h.box('plate'), o = topmost(h.openings('under', 'plate')) || { at: [B.c[0], 0, B.min[2] + 14] }; return [{ kind: 'slab', w: B.size[0] * 1.35, h: B.size[2] * 1.35, t: 5, at: [B.c[0], -3, B.c[2]], rot: [90, 0, 0], from: [0, -1, 0], delay: 0 }, { kind: 'screw', r: 1.6, len: 12, at: [o.at[0], 1.4, o.at[2]], dir: [0, -1, 0], travel: 30, spin: 2, delay: 0 }]; }
    } : null;
    return { need: [p.hang === 1 ? 'Two screws up to ' + mm(p.holeD - 0.5) + ' thick, with wall plugs' : p.hang === 2 ? 'One flat-head screw with a wall plug' : null, p.hang ? 'Drill, screwdriver and a level' : null], warn: p.hang ? [SAFE.drill, SAFE.wall] : [], steps: [free, hang] };
  };

  // ================================================================ keychains and chains
  G['name-keychain'] = function (p, h) {
    var ring = keyring('base');
    return ring.props(h) ? { need: ['One split key ring, 20 to 25 mm wide'], warn: [SAFE.small], steps: [ring] } : null;
  };
  G.chain = function (p) { return p.end === 1 ? { need: ['One split key ring, 20 to 25 mm wide'], warn: [SAFE.small], steps: [{ title: 'Free the joints', text: 'Lift the chain off the bed and wiggle every charm until the joints move.', view: 'iso', wide: true, rock: { m: /^(charm|ink|cheeks)2$/, axis: [1, 0, 0], deg: 12 } }, keyring(null, 'Turn a split ring through the big ring at the end of the chain until it snaps shut.')] } : null; };
  G['conversation-hearts'] = function (p) { return p.loop ? { need: ['One split key ring, 20 to 25 mm wide'], warn: [SAFE.small, 'These are not candies. Do not leave them where a child could mistake them for sweets.'], steps: [keyring('candy1')] } : null; };
  G['text-generator'] = function (p, h) {
    var s = h.cfg.testState || {};
    if (!s.hole || s.hole === 'none' || !h.has('base')) return null;
    if (h.box('base').size[0] > 90) return { need: ['String or ribbon, or a small nail'], warn: [SAFE.cord], steps: [hangFlat('base')] };
    return { need: ['One split key ring, 20 to 25 mm wide'], warn: [SAFE.small], steps: [keyring('base')] };
  };
  G['stamp-maker'] = function () {
    return {
      need: ['Ink pad (washable ink for children)', 'Paper', 'Optional: fine sandpaper to level the raised picture'], warn: ['Use non-toxic ink, and do not stamp skin or food.'],
      steps: [
        { title: 'Ink the raised side', text: 'Turn the stamp face down and dab it on the ink pad a few times, without pushing.', turn: OVER, lift: 7, brief: true, put: { m: /.*/, again: 0, keep: true, from: [0, -40, 0] }, props: function (h) { var B = h.box(); return [{ kind: 'box', w: B.size[0] * 1.15, d: B.size[2] * 1.2, h: 7, color: '#3b4a8f', at: [B.c[0], B.max[1], B.c[2]], from: [0, 0, 0], delay: 0 }]; } },
        { title: 'Press it on paper', text: 'Set it straight down, press the whole back evenly for two seconds and lift it straight up.', turn: OVER, lift: 1, brief: true, put: { m: /.*/, again: 1, keep: true, from: [0, -40, 0] }, props: function (h) { var B = h.box(); return [{ kind: 'box', w: B.size[0] * 1.7, d: B.size[2] * 1.8, h: 1, color: '#ffffff', at: [B.c[0], B.max[1], B.c[2]], from: [0, 0, 0], delay: 0 }]; } }
      ]
    };
  };

  // ================================================================ clickers with keyboard switches
  function switches(n) { return range(n).map(function (k) { return { m: new RegExp('^(switch|stem)' + k + '$'), from: [0, 42, 0], delay: k * 0.3, keep: true }; }); }
  var SWITCH_NEED = 'MX style keyboard switch (Cherry MX, Gateron, Kailh and similar, with a cross-shaped stem)';
  G['key-clicker'] = function (p) {
    var n = p.count;
    return {
      need: [n + ' × ' + (n > 1 ? SWITCH_NEED.replace('switch ', 'switches ') : SWITCH_NEED), p.loop ? 'One split key ring' : null], warn: [SAFE.small, 'Do not use switches from a keyboard that is plugged in.'],
      steps: [
        { title: n > 1 ? 'Press the switches into the body' : 'Press the switch into the body', text: 'Hold the switch with the cross on top and push it straight into its square hole until both side clips snap. Cut off the metal legs if they stop it from sitting flat.', warn: 'Cut metal legs fly off: wear eye protection.', put: switches(n) },
        { title: n > 1 ? 'Push the keycaps on' : 'Push the keycap on', text: 'Line up the cross under the cap with the cross on the switch and press straight down.', put: range(n).map(function (k) { return { m: new RegExp('^(?!switch|stem|body)\\D+' + k + '(\\D.*)?$'), from: [0, 34, 0], delay: k * 0.3 }; }) },
        p.loop ? keyring('body') : null
      ]
    };
  };
  G['image-clicker'] = function (p) {
    return {
      need: ['1 × ' + SWITCH_NEED, p.loop ? 'One split key ring' : null], warn: [SAFE.small, 'Do not use a switch from a keyboard that is plugged in.'],
      steps: [
        { title: 'Press the switch into the body', text: 'Hold the switch with the cross on top and push it straight into the square hole until both side clips snap. Cut off the metal legs if they stop it from sitting flat.', warn: 'Cut metal legs fly off: wear eye protection.', put: switches(1) },
        { title: 'Push the picture button on', text: 'Line up the cross under the button with the cross on the switch and press straight down.', put: { m: not(/^(body|switch|stem)/), from: [0, 36, 0] } },
        p.loop ? keyring('body', null, 'back') : null
      ]
    };
  };
  G['item-clicker'] = function (p, h) {
    var K = range(12).filter(function (k) { return h.has(new RegExp('^fidget' + k + '\\D*$')); }), CAP = /^(cap\d*|socket)$/;
    return {
      need: ['1 × ' + SWITCH_NEED, K.length ? 'For a rolling piece: 10 mm of 1.75 mm filament as its axle' : null], warn: [SAFE.small, 'Do not use a switch from a keyboard that is plugged in.'],
      steps: [
        { title: 'Press the switch into its seat', text: 'Hold the switch with the cross on top and push it into the square seat until both side clips snap. Cut off the metal legs if they stop it from sitting flat.', warn: 'Cut metal legs fly off: wear eye protection.', props: function (g) { var s = g.box('seat'); return { kind: 'switch', at: [s.c[0], s.max[1], s.c[2]], from: [0, 44, 0] }; } },
        { title: 'Push the button on', text: 'Line up the cross socket under the button with the switch and press straight down until it holds.', put: { m: CAP, from: [0, 40, 0] } },
        K.length ? { title: 'Snap the fidget pieces in', text: 'Push the split peg of each piece into its hole until it clicks. It should still turn or slide.', put: function (g) { var B = g.box(/^body/); return K.map(function (k, i) { var re = new RegExp('^fidget' + k + '\\D*$'), c = g.box(re).c, o = g.box('hole' + k), d = o.empty ? [c[0] - B.c[0], 0, c[2] - B.c[2]] : [c[0] - o.c[0], 0, c[2] - o.c[2]], n = Math.hypot(d[0], d[2]) || 1; return { m: re, from: [d[0] / n * 34, 0, d[2] / n * 34], delay: i * 0.4 }; }); }, wide: true } : null
      ]
    };
  };

  // ================================================================ lights
  G['pumpkin-plotter'] = function (p) {
    if (!p.inside) return null;
    return {
      need: ['One battery powered LED tea light, about 38 mm wide or smaller'], warn: [SAFE.led, SAFE.battery],
      steps: [
        { title: 'Put an LED tea light inside', text: 'Switch the light on and lower it through the opening onto the floor.', props: function (h) { var L = h.box('lid'); return { kind: 'led', r: Math.min(18, L.size[0] * 0.36), at: [L.c[0], 3, L.c[2]], from: [0, 70, 0] }; } },
        lid(/^(lid|stem|hat.*|leaf|vine|bow.*)$/, 'Set the lid on the opening. Leave it off now and then to let any warmth out.')
      ]
    };
  };
  G['tealight-lantern'] = function (p, h) {
    return {
      need: ['One battery powered LED tea light, up to ' + mm(p.tealD) + ' wide'], warn: [SAFE.led, SAFE.battery],
      steps: [
        { title: 'Put an LED tea light inside', text: 'Switch it on and lower it onto the middle of the floor. Only use a battery powered one.', props: { kind: 'led', r: p.tealD / 2 - 1, at: [0, p.base, 0], from: [0, h.box().max[1] + 25, 0] }, wide: true },
        p.top >= 3 ? lid(/^(roof|knob)/, 'Set the roof on the walls. Lift it off to reach the light.', 'Put the roof on') : null
      ]
    };
  };
  G['gingerbread-house'] = function (p) {
    if (!p.light) return null;
    return {
      need: ['One small battery powered LED tea light that fits the hole in the floor'], warn: [SAFE.led, SAFE.battery, 'The house is plastic. Do not eat it.'],
      steps: [{ title: 'Set the house over the light', text: 'Switch the light on, stand it on the table and lower the house over it, so that the windows glow.', put: { m: /.*/, from: [0, 70, 0] }, props: function (h) { var o = h.openings('under')[0]; return { kind: 'led', r: Math.min(18, o ? o.r * 0.8 : 14), at: o ? [o.at[0], 0, o.at[2]] : [0, 0, 0], from: [0, 0, 0], delay: 0 }; }, wide: true }]
    };
  };
  G['lithophane-maker'] = function (p) {
    if (p.form >= 2) return {
      need: ['One battery powered LED light or a low power USB LED puck that fits inside'], warn: [SAFE.led, SAFE.battery],
      steps: [{ title: 'Lower the lamp over an LED light', text: 'Switch the light on, stand it on the table and set the lamp over it. The picture shows once the room is dim.', put: { m: /.*/, from: [0, 95, 0] }, props: function (h) { return { kind: 'led', r: Math.min(20, h.box('panel').size[0] * 0.3), at: [0, 0, 0], from: [0, 0, 0], delay: 0 }; }, wide: true }]
    };
    return {
      need: ['A window, or a cool LED light to stand behind it', p.layout === 3 ? 'String or thin wire' : null, p.layout === 2 ? 'A small easel or a picture ledge' : null], warn: [SAFE.led].concat(p.layout === 3 ? [SAFE.cord] : []),
      steps: [
        p.layout === 3 ? hangUp('loop', null, 'Tie a string through the loop and hang the panel in front of a window.') : null,
        { title: 'Light it from behind', text: 'Place an LED light a hand width behind the panel. The thin parts glow and the picture appears.', warn: 'Keep any lamp that gets warm at least 10 cm away. Matte PLA softens at about 55 °C, so do not leave it in a hot car or on a sunny sill in summer.', view: 'left', wide: true, props: function (h) { var B = h.box(); return p.layout === 2 ? null : { kind: 'led', r: 17, at: [0, B.min[1], B.min[2] - 45], from: [0, 0, -70] }; } }
      ].filter(function (s, i) { return s && !(p.layout === 2 && i === 1); })
    };
  };
  G['accordion-lampshade'] = function (p) {
    return {
      need: ['A table lamp with a harp and a ' + (p.stud ? 'M10 x 1' : '1/4"-27') + ' threaded stud on top', 'One low power LED bulb, 5 to 9 W (a "40 or 60 W equivalent")', 'Optional: hot glue for loose pegs'],
      warn: ['Only use a low power LED bulb that stays cool. Never an incandescent, halogen or high output LED bulb: the shade can soften, melt and catch fire.', 'Keep at least 5 cm of air between the bulb and the shade, switch the lamp off when you leave the room, and stop using the shade if it feels warm or changes shape.', 'Unplug the lamp before you work on it.'],
      steps: [
        { title: 'Drop the spider into the shade', text: 'Lower the three arms into the shade and press each peg into its pocket at the rim. Add a dab of hot glue if a peg is loose.', warn: 'Hot glue burns skin.', put: { m: 'spider', from: [0, 110, 0] }, wide: true },
        { title: 'Unplug the lamp and fit an LED bulb', text: 'Let the old bulb cool down, take it out and screw in a low power LED bulb.', warn: 'No incandescent, halogen or high output LED bulbs.', view: 'front', only: true, wide: true, lift: 20, props: function (h) { var y = h.box('spider').min[1]; return [{ kind: 'cord', how: 'in', closed: true, r: 1.6, color: '#c9a24a', pts: [[0, y - 1, 0], [26, y - 12, 0], [46, y - 70, 0], [22, y - 140, 0], [0, y - 146, 0], [-22, y - 140, 0], [-46, y - 70, 0], [-26, y - 12, 0]], from: [0, 0, 0], delay: 0 }, { kind: 'can', r: 11, h: 45, color: '#c9a24a', at: [0, y - 190, 0], from: [0, 0, 0], delay: 0 }, { kind: 'can', r: 3.2, h: 24, color: '#c9a24a', at: [0, y - 2, 0], from: [0, 0, 0], delay: 0 }, { kind: 'ball', r: 24, color: '#fff6dc', at: [0, y - 146, 0], from: [0, 0, 110], spin: 2, delay: 0.3 }]; } },
        { title: 'Set the shade on the harp', text: 'Lower the shade over the harp so that the stud comes through the middle of the spider.', view: 'iso', wide: true, lift: 20, put: { m: /^(shade|spider)$/, again: 0, keep: true, from: [0, 190, 0] } },
        p.finStyle ? { title: 'Screw the finial on', text: 'Turn the finial onto the stud clockwise until it just holds the shade. Finger tight is enough.', lift: 20, put: { m: 'finial', from: [0, 60, 0], spin: 3 } } : { title: 'Fasten it with the lamp\'s own finial', text: 'Screw the finial of your lamp back on, finger tight.', lift: 20, props: function (h) { return { kind: 'ball', r: 9, color: '#c9a24a', at: [0, h.box('spider').max[1] + 3, 0], from: [0, 60, 0], spin: 3 }; } }
      ]
    };
  };
  G['menorah-creator'] = function (p) {
    var N = range(9);
    if (p.candles) return {
      need: ['Optional: a drop of glue for loose candles'], warn: ['The printed candles and flames are decoration. Never light them, and never put real burning candles in this menorah: it is plastic, it melts and it burns.', SAFE.small],
      steps: [{ title: 'Press the candles into the cups', text: 'Push one printed candle into each cup, with the shamash in the raised one in the middle. Add one each night if you like.', wide: true, view: 'front', put: function (h) { return N.map(function (k) { return { m: new RegExp('^(candle|flame)' + k + '$'), from: [0, 55, 0], delay: k * 0.22 }; }); } }]
    };
    return {
      need: ['Nine battery powered LED candles, about 10 mm wide at the foot'], warn: ['Never burn real candles in this menorah. It is plastic: it softens, melts and catches fire. For the real lighting use a metal or ceramic one.', SAFE.battery],
      steps: [{
        title: 'Stand an LED candle in each cup', text: 'Push the candles in gently, with the shamash in the raised cup in the middle. Wrap a bit of tape round a candle that is loose.', view: 'front', wide: true,
        props: function (h) {
          var B = h.box('cups'), R = B.size[2] / 2, side = B.size[0] / 2 - R;
          return N.map(function (k) { var x = B.c[0] + (k - 4) / 4 * side; return { kind: 'taper', r: 4.8, h: 38, at: [x, h.height('cups', x, B.c[2], R) - 12, B.c[2]], from: [0, 60, 0], delay: k * 0.22 }; });
        }
      }]
    };
  };

  // ================================================================ boxes, cards and party things
  G['gift-box-2'] = function (p, h) {
    return {
      need: ['Your gift', h.has('bow') ? 'Optional: a drop of glue for the topper' : null, p.showTag ? 'Thin string or ribbon for the tag, about 15 cm' : null], warn: [SAFE.small],
      steps: [
        { title: 'Put the gift inside', text: 'Add some tissue paper so that it does not rattle.', brief: true, props: function (g) { var B = g.box('box'), s = Math.min(B.size[0], B.size[2]) * 0.45; return { kind: 'box', w: s, h: Math.min(B.size[1] * 0.6, s), d: s, color: '#ffd84d', at: [B.c[0], 3, B.c[2]], from: [0, 75, 0] }; } },
        lid(/^lid/),
        h.has('bow') || h.has('pin') ? { title: 'Press the topper on', text: 'Push the peg into the hole in the lid and the topper onto the peg.', put: [{ m: 'pin', from: [0, 40, 0] }, { m: not(/^(box|ribbon|pattern|lid.*|tag.*)$/), from: [0, 45, 0], delay: 0.5 }] } : null,
        p.showTag ? { title: 'Tie the name tag on', text: 'Thread the string through the hole of the tag and tie it to the ribbon.', put: { m: /^tag/, from: [0, 0, 45] } } : null
      ]
    };
  };
  G['pumpkin-pie-slice'] = function (p) {
    if (p.make !== 0) return null;
    return {
      need: ['A small treat or gift'], warn: [SAFE.food],
      steps: [
        { title: 'Fill the slice', text: 'Put wrapped sweets or a small gift inside.', brief: true, props: function (h) { var B = h.box('crust'); return { kind: 'sweets', r: 12, at: [B.c[0], 5, B.min[2] + B.size[2] * 0.32], from: [0, 55, 0] }; } },
        lid(null, 'Lay the lid on the ledge inside the rim, with its crust at the back.')
      ].map(function (s, i) {
        if (i) s.put = { m: not(/^(crust|filling)$/), from: [0, 50, 0], at: function (h, c, size) { var a = h.box('crust'), b = h.box('top'); return [c[0] + a.c[0] - b.c[0], c[1] + a.max[1] - b.max[1], c[2] + h.box('filling').max[2] - b.max[2] - 3]; } };
        return s;
      })
    };
  };
  G['gratitude-place-cards'] = function (p) {
    if (!p.stand) return null;
    return {
      need: ['Nothing extra'],
      steps: [{ title: 'Slide the card into the stand', text: 'Hold the card upright, with the name to the front, and push its lower edge into the slot. If it is tight, sand the edge; if it is loose, add a bit of tape.', put: { m: not(/^stand$/), from: [0, 45, 0], rot: [90 - p.lean, 0, 0], at: function (h) { var S = h.box('stand'), H = h.box('card').size[2] / 2, a = p.lean * Math.PI / 180; return [S.c[0], 2.6 + H * Math.cos(a) + 0.5, S.min[2] + 13 - H * Math.sin(a) + 0.5]; } } }]
    };
  };
  G['valentines-card'] = function (p) {
    if (!p.stand) return null;
    return {
      need: ['Nothing extra'],
      steps: [{ title: 'Slide the card into the foot', text: 'Hold the card upright and push its lower edge into the slot. If it is tight, sand the edge; if it is loose, add a bit of tape.', turn: [0, 90, 0], put: { m: not(/^stand$/), from: [0, 60, 0], rot: [90 - 11.3, -90, 0], order: 'YXZ', at: function (h) { var S = h.box('stand'), H = h.box('card').size[2] / 2; return [S.c[0] + H * 0.196 - 1, 2.6 + H * 0.98, S.c[2]]; } } }]
    };
  };
  G.pinata = function (p, h) {
    function slots(g) { return g.openings('under', 'door', true).slice(0, 2).map(function (o) { return o.at; }); }
    return {
      need: ['Small wrapped sweets or confetti', 'Ribbon for the door, about 40 cm', p.loop ? 'Strong string to hang it' : null, 'A little tape'],
      warn: ['Pull the ribbon to open it. Do not hit it with a stick: hard plastic breaks into sharp pieces.', 'Wrapped sweets and small toys are a choking hazard for children under 3.', SAFE.cord],
      steps: [
        { title: 'Fill it from below', text: 'Turn it upside down and fill the pocket loosely. Leave a finger of space, so that the sweets can fall out.', turn: OVER, brief: true, props: function (g) { var D = g.box('door'); return { kind: 'sweets', r: Math.min(D.size[0], D.size[2]) * 0.34, at: [D.c[0], 26, D.c[2]], dir: [0, 1, 0], travel: 70 }; } },
        { title: 'Thread the ribbon and close the door', text: 'Pass the ribbon through both slots in the door, so that both ends hang outside, and press the door in until the bumps hold it.', turn: OVER, put: { m: 'door', from: [0, -55, 0], delay: 0 }, props: function (g) { var s = slots(g); if (s.length < 2) return null; return { kind: 'cord', how: 'in', delay: 0, from: [0, -55, 0], r: 1.4, color: '#ffd84d', pts: [[s[0][0] - 6, -60, s[0][2]], [s[0][0], -14, s[0][2]], [s[0][0], 3.4, s[0][2]], [s[1][0], 3.4, s[1][2]], [s[1][0], -14, s[1][2]], [s[1][0] + 6, -60, s[1][2]]] }; } },
        p.loop ? { title: 'Hang it up', text: 'Tie the string through the loop and hang the pinata from a strong hook. Then pull both ribbon ends down to open it.', lift: 70, view: 'iso', wide: true, props: function (g) { var o = g.openings('front', 'loop', true)[0] || { at: g.box('loop').c, r: 3 }, x = o.at[0], y = o.at[1], z = o.at[2]; return { kind: 'cord', closed: true, r: 1.1, color: '#7cc4ff', pts: [[x, y + o.r * 0.5, z], [x + 2, y + 14, z + 7], [x + 3, y + 60, z + 3], [x, y + 100, z], [x - 3, y + 60, z - 3], [x - 2, y + 14, z - 7]] }; } } : { title: 'Pull to open', text: 'Hold it over the table and pull both ribbon ends straight down.', lift: 70, out: { m: 'door', to: [0, -45, 0] }, view: 'iso', wide: true }
      ]
    };
  };
  G['banner-letters'] = function (p) {
    if (!p.join) return p.loops ? { need: ['String or ribbon for each end'], warn: [SAFE.cord], steps: [{ title: 'Tie a string to each end', text: 'Pass a string through each end loop, knot it, and hang the banner between two hooks.', turn: UPRIGHT, view: 'front', wide: true, props: function (h) { var B = h.box('string'), o = h.openings('top', 'string', true).filter(function (q) { return q.r > 0.8 && q.r < 8; }).sort(function (a, b) { return a.at[0] - b.at[0]; }); return [o[0], o[o.length - 1]].filter(Boolean).map(function (q) { var s = q.at[0] > B.c[0] ? 1 : -1, x = q.at[0], z = q.at[2]; return { kind: 'cord', r: 0.8, closed: true, pts: [[x, 1, z], [x + s * 6, 4, z - 3], [x + s * 40, 3, z - 26], [x + s * 40, 0, z - 28], [x + s * 6, -2, z - 4]] }; }); } }] } : null;
    return {
      need: ['Ribbon, up to ' + mm(p.ribbon + 2) + ' wide and 50 cm longer than the banner'], warn: [SAFE.cord],
      steps: [{ title: 'Thread the ribbon through the flags', text: 'Go down through one slot of a flag and up through the other, flag by flag, in the order of the letters. Then hang both ends up.', turn: UPRIGHT, view: 'front', wide: true, props: function (h) {
        var s = h.openings('top', /^flags/, true).sort(function (a, b) { return a.at[0] - b.at[0]; }), rows = {}, out = [];
        s.forEach(function (o) { var k = Math.round(o.at[2] / 12); (rows[k] = rows[k] || []).push(o); });
        Object.keys(rows).forEach(function (k) { var r = rows[k], pts = [[r[0].at[0] - 28, 2, r[0].at[2] - 6]]; r.forEach(function (o, i) { pts.push([o.at[0] - 1.5, i % 2 ? -1.5 : 3.5, o.at[2]], [o.at[0] + 1.5, i % 2 ? 3.5 : -1.5, o.at[2]]); }); pts.push([r[r.length - 1].at[0] + 28, 2, r[0].at[2] - 6]); out.push({ kind: 'cord', r: 1.1, color: '#ff6f91', pts: pts }); });
        return out;
      } }]
    };
  };
  G['cupcake-maker'] = function (p) {
    if (!p.box) return null;
    return {
      need: ['A small gift or wrapped sweets'], warn: [SAFE.food, SAFE.small],
      steps: [
        { title: 'Fill the cup', text: 'Put wrapped sweets or a small gift in the paper cup.', brief: true, props: function (h) { return { kind: 'sweets', r: h.box('liner').size[0] * 0.3, at: [0, h.box('liner').max[1] - 12, 0], from: [0, 55, 0] }; } },
        { title: 'Put the frosting on', text: 'The frosting is the lid. Set it on the cup and press it down gently.', put: function (h) { return { m: h.above(h.box('liner').max[1] * 0.8), from: [0, 45, 0] }; } }
      ]
    };
  };
  G['cake-stacker'] = function (p) {
    if (!p.make || p.tiers < 2) return null;
    function tier(h) { return function (e) { var y = h.top(e), k = 0; while (k < p.tiers - 1 && y > h.box('cake' + k).max[1] + 4) k++; return k; }; }
    return {
      need: ['Optional: glue, if it should stay together'], warn: ['The cake is plastic. Do not eat it, and never put burning candles on it.'],
      steps: range(p.tiers).slice(1).map(function (k) { return { title: 'Stack tier ' + (k + 1), text: 'Set the next smaller tier on the peg and press it down. Turn it until the pattern lines up.', put: function (h) { var t = tier(h); return { m: function (n, e) { return !/^(cake0|plate|stand|eyes|shine|mouth|blush)/.test(n) && t(e) === k; }, from: [0, 45, 0] }; } }; })
    };
  };
  G['party-hat'] = function (p) {
    if (!p.elastic) return null;
    return {
      need: ['Thin elastic cord, about 35 cm'], warn: [SAFE.cord + ' Use a soft elastic that comes off easily, and take the hat off before running or climbing.'],
      steps: [{ title: 'Tie an elastic band in the two holes', text: 'Push one end of the elastic through the hole on each side from the outside and tie a thick knot on the inside. It should sit loosely under the chin.', lift: 62, view: 'iso', wide: true, props: function () { var y = Math.max(p.brimH, 5) + 4, x = p.baseR; return { kind: 'cord', r: 0.9, color: '#ffffff', pts: [[-x + 5, y, 0], [-x - 4, y, 0], [-x - 5, y - 8, 0], [-x * 0.75, -32, 0], [0, -54, 0], [x * 0.75, -32, 0], [x + 5, y - 8, 0], [x + 4, y, 0], [x - 5, y, 0]] }; } }]
    };
  };
  G['party-whistle'] = function (p) {
    if (!p.loop) return null;
    return {
      need: ['Cord with a safety clip that opens when pulled, or a key ring'], warn: ['Do not blow it next to an ear: loud whistles can harm hearing.', SAFE.cord, SAFE.small],
      steps: [{ title: 'Thread a cord through the loop', text: 'Pass the cord through the loop at the back and knot it. For wearing, only use a cord with a clip that opens when it is pulled.', view: 'side', wide: true, props: function (h) { var L = h.box('loop').c; return { kind: 'cord', closed: true, r: 0.9, pts: [[L[0], L[1], L[2]], [L[0] + 6, L[1] + 2, L[2] - 5], [L[0] + 16, L[1] + 40, L[2] - 30], [L[0], L[1] + 78, L[2] - 44], [L[0] - 16, L[1] + 40, L[2] - 30], [L[0] - 6, L[1] + 2, L[2] - 5]] }; } }]
    };
  };
  G['flower-pot'] = function (p) {
    if (!p.inside) return null;
    return {
      need: [p.drain ? 'A saucer' : 'A layer of pebbles, since the pot has no drain hole', 'Potting soil', 'A small plant'], warn: ['Printed walls can seep. Keep a waterproof saucer under the pot, away from electric devices.'],
      steps: [
        p.drain ? { title: 'Stand the pot in a saucer', text: 'It catches the water that runs out of the drain hole.', props: function (h) { return { kind: 'can', r: h.box().size[0] * 0.56, r2: h.box().size[0] * 0.62, h: 4, color: '#8fa3bf', at: [0, -4, 0], from: [0, 0, 70] }; }, lift: 4 } : { title: 'Add a layer of pebbles', text: 'About a finger deep, so that the roots do not stand in water.', props: function (h) { return { kind: 'sweets', r: h.box().size[0] * 0.28, at: [0, 4, 0], from: [0, 60, 0] }; }, view: 'top' },
        { title: 'Fill in the soil', text: 'Leave a finger of space below the rim.', lift: 4, view: 'top', props: function (h) { var B = h.box('pot'); return { kind: 'can', how: 'grow', flat: true, r: B.size[0] * 0.33, r2: B.size[0] * 0.4, h: B.size[1] * 0.8 - 4, color: '#5b4032', at: [0, 4, 0] }; } },
        { title: 'Plant it and water a little', text: 'Set the plant in the middle, press the soil down lightly and water it sparingly.', lift: 4, wide: true, props: function (h) { var B = h.box('pot'); return { kind: 'plant', r: B.size[0] * 0.3, at: [0, B.size[1] * 0.8, 0], from: [0, 60, 0] }; } }
      ]
    };
  };
  G['butterfly-wings'] = function (p) {
    if (p.use === 1) return hanging(function () { return true; }, 'loop')(p);
    if (p.use !== 2) return null;
    return { need: ['One round magnet, ' + mm(p.magnet) + ' wide and 2 mm thick', 'Super glue'], warn: [SAFE.magnet, SAFE.glue], steps: pockets(p.magnet / 2, { depth: 2.2, title: 'Press the magnet in', text: 'Push the magnet flush into the pocket and let the glue dry for an hour before you put it on the fridge.' }) };
  };
  G['holiday-tree-topper'] = function (p) {
    return {
      need: ['Your tree', 'Optional: a drop of glue for the peg'], warn: ['Do not lean over a wobbly ladder, and keep the topper clear of hot lights and candles.'],
      steps: [
        { title: 'Push the head onto the peg', text: 'Line up the hole under the figure with the peg on the bell and press it straight down.', put: { m: not(/^(socket|bell|trim|collar)/), from: [0, 55, 0] } },
        { title: 'Set it on the tree tip', text: 'Lower the socket over the top of the tree. If it wobbles, wrap the tip with a bit of ribbon.', lift: p.depth * 2, wide: true, put: { m: /.*/, again: 0, from: [0, 75, 0] }, props: { kind: 'cone', r: p.tipD * 1.45, h: p.depth * 3, at: [0, -p.depth * 2, 0], from: [0, 0, 0], delay: 0 } }
      ]
    };
  };
  G['dreidel-creator'] = function () {
    return { need: ['Optional: a drop of glue'], warn: [SAFE.small], steps: [{ title: 'Push the handle into the top', text: 'Press the peg of the handle straight into the hole. Add a drop of glue if it is loose, and let it dry before you spin.', put: { m: /^(handle|knob)$/, from: [0, 40, 0] } }] };
  };
  G['hanukkah-fidgets'] = function (p, h) {
    var near608 = p.middle === 1, ring = h.box('ring'), pits = p.ends !== 1 ? [] : h.openings('top', 'body').filter(function (o) { return o.r > 3 && Math.hypot(o.at[0] - ring.c[0], o.at[2] - ring.c[2]) > ring.size[0] / 2; }), coins = pits.length, wide = coins ? pits[0].r * 2 : 0;
    if (!coins && !near608) return null;
    var c = ring.c;
    return {
      need: [near608 ? 'One 608 bearing (22 mm wide, 7 mm thick, 8 mm hole)' : null, coins ? coins + ' coins or steel washers up to ' + mm(wide - 0.3) + ' wide (a US penny is 19.1 mm, a dime 17.9 mm' + (wide < 19.3 ? '; set a wider arm for bigger ones' : '') + ')' : null, 'Super glue for loose parts'],
      warn: [SAFE.small, 'Keep the spinner away from your face, and check that nothing is loose before you spin it.', SAFE.glue], split: near608 ? { pads: 0 } : null,
      steps: [
        near608 ? { title: 'Press the bearing in', text: 'Push the bearing straight into the middle until it is flush. A vise or a flat board helps. Keep glue away from the balls.', props: { kind: 'bearing', r: 11, h: 7, at: [c[0], h.box('ring').c[1] - 3.5, c[2]], from: [0, 40, 0] } } : null,
        near608 ? { title: 'Push the caps on both sides', text: 'Press one cap into the bearing from the top and the other from below. They must not touch the spinner.', put: [{ m: 'pads.0', at: function (g, m, s) { return [c[0], g.box('ring').c[1] + 3.5 + 0.8 - s[1] / 2 + 0.6, c[2]]; }, rot: [180, 0, 0], from: [0, 40, 0] }, { m: 'pads.1', at: function (g, m, s) { return [c[0], g.box('ring').c[1] - 3.5 - 0.8 + s[1] / 2 - 0.6, c[2]]; }, rot: [0, 0, 0], from: [0, -40, 0] }], lift: 8 } : null,
        coins ? { title: 'Glue a coin into each arm', text: 'A drop of glue in each pocket, then press the coin in flat. The weight makes it spin longer. Let it dry for an hour.', lift: near608 ? 8 : 0, wide: true, props: function (g) { return pits.map(function (o, i) { return { kind: 'coin', color: '#c77b45', r: o.r - 0.3, h: 1.5, at: [o.at[0], g.box('body').max[1] - Math.min(o.depth, 5), o.at[2]], from: [0, 35, 0], delay: i * 0.3 }; }); } } : null
      ]
    };
  };

  // ================================================================ fidgets
  G['rattle-ball'] = function () {
    return {
      need: ['Side cutters or a small file'], warn: [SAFE.snap, SAFE.small],
      steps: [
        { title: 'Twist the ball off its pin', text: 'Reach between the bars with a finger or a blunt stick and turn the ball back and forth until the thin neck snaps.', warn: 'Wear eye protection.', rock: { m: /^(ball|orb.*)$/, axis: [0, 1, 0], deg: 28 } },
        { title: 'Take the stub out and smooth it', text: 'Shake the loose bit out through the bars, trim what is left of the pin and file the edges round.', out: { m: 'pin', to: [0, 3, 46] } }
      ]
    };
  };
  G.flipper = function (p, h) {
    return {
      need: ['Six straight pieces of 1.75 mm filament, each ' + mm(2 * p.ratio * p.size - 2) + ' long', 'Side cutters', 'Pliers'], warn: [SAFE.small, 'Cut ends are sharp and fly off. Wear eye protection.'],
      steps: [
        { title: 'Hook the six pieces into a ring', text: 'Put the bar of each piece into the fork of the one before it, with the pictures of one kind on the same side.', wide: true, put: range(5).map(function (i) { return { m: new RegExp('^[a-zA-Z]+' + (i + 1) + '$'), delay: i * 0.45, from: [0, 60, 0] }; }) },
        { title: 'Push a filament pin through each hinge', text: 'Slide a pin through every joint with pliers until both ends are flush. Melt or glue the ends a little if a pin wanders.', wide: true, props: function (g) {
          return range(6).map(function (k) {
            var s = g.spot('piece' + k), L = 2 * p.ratio * p.size - 2;
            if (!s) return null;
            var y = s.box.min[1] + p.hinge * 0.78, d = s.dir([1, 0, 0]), at = s.at([s.box.c[0], y, s.box.c[2]]);
            if (d[1] > 0) d = d.map(function (v) { return -v; });
            return { kind: 'can', r: 1.1, h: L, color: '#ffffff', dir: d, at: at.map(function (v, i) { return v + d[i] * L / 2; }), travel: 42, delay: k * 0.35 };
          }).filter(Boolean);
        } },
        { title: 'Turn it inside out', text: 'Push the ring through its own middle, slowly at first. If a hinge is stiff, work it back and forth.', wide: true, rock: { m: /.*/, axis: [0, 1, 0], deg: 14 } }
      ]
    };
  };
  G['fidget-spinner'] = function (p, h) {
    var weights = p.fill === 8, bearing = p.centre === 1;
    if (!weights && !bearing) return null;
    return {
      need: [bearing ? 'One 608 bearing (22 mm wide, 7 mm thick, 8 mm hole)' : null, weights ? p.arms + ' weights, ' + mm(p.pocket) + ' wide: coins, steel washers' + (p.pocket > 21.8 ? ' or 608 bearings' : '') : null, 'Super glue for loose parts'],
      warn: [SAFE.small, 'Keep the spinner away from your face, and check that nothing is loose before you spin it.', SAFE.glue],
      steps: [
        bearing ? { title: 'Press the bearing in', text: 'Push the bearing straight into the middle until it is flush. A vise or a flat board helps. Keep glue away from the balls.', lift: 6, props: function (g) { var c = g.box('core').c; return { kind: 'bearing', r: 11, h: 7, at: [c[0], c[1] - 3.5, c[2]], from: [0, 40, 0] }; } } : null,
        bearing ? { title: 'Push the thumb pads on', text: 'Press one pad into the bearing from the top and the other from below. They hold the bearing between your fingers.', lift: 6, put: [{ m: /^padTop/, from: [0, 38, 0] }, { m: /^padBottom/, from: [0, -30, 0] }] } : null,
        weights ? { title: 'Glue a weight into each arm', text: 'A drop of glue in each pocket, then press the weight in flat. Use the same weight in every arm, or it will wobble.', lift: bearing ? 6 : 0, wide: true, props: function (g) { return near(g.openings('top', 'body'), p.pocket / 2, 1.2).slice(0, p.arms).map(function (o, i) { return { kind: 'magnet', r: p.pocket / 2 - 0.3, h: Math.max(2, p.thick * 0.6), at: [o.at[0], g.box('body').min[1] + p.thick * 0.2, o.at[2]], from: [0, 35, 0], delay: i * 0.3 }; }); } } : null
      ]
    };
  };
  G['vehicle-maker'] = function () {
    return {
      need: ['Side cutters or a small file'], warn: [SAFE.snap, SAFE.small],
      steps: [
        { title: 'Snap the thin shim off', text: 'Turn the car over and peel the flat print shim away from the chassis and the tires.', warn: 'Wear eye protection.', turn: OVER, out: { m: 'shim', to: [0, -38, 0] } },
        { title: 'Free the wheels', text: 'Turn every wheel back and forth by hand until it spins, then roll the car gently on a table.', view: 'side', wide: true, rock: { m: /^(tire|rim)$/, axis: [1, 0, 0], deg: 3 } }
      ]
    };
  };

  // ================================================================ home
  G['coaster-set'] = function (p) {
    if (!p.holder) return null;
    return {
      need: ['Optional: small cork or felt dots for the underside'], warn: ['Plastic coasters soften under very hot pots and mugs. PETG takes more heat than PLA.'],
      steps: [{ title: 'Stack the coasters in the holder', text: 'Stick felt dots under them if you like, then drop them in. Lift them out through the finger notch.', put: range(p.count - 1).map(function (i) { return { m: new RegExp('^c' + (i + 1) + '_'), from: [0, 55, 0], delay: i * 0.4 }; }) }]
    };
  };
  G['photo-frame'] = function (p, h) {
    var s = h.spot('frame');
    if (!s) return null;
    var out = s.dir([0, 1, 0]), tilt = -Math.asin(Math.max(-1, Math.min(1, out[1]))) * 180 / Math.PI, back = out.map(function (v) { return -v * 70; });
    function layer(y) { return s.at([s.box.c[0], s.box.min[1] + y, s.box.c[2]]); }
    return {
      need: ['Your photo, ' + mm(p.photoW) + ' × ' + mm(p.photoH), 'Optional: a sheet of clear acrylic, 1 to 2 mm thick, the size of the photo', p.back === 1 ? 'A nail or a small hook' : null], warn: ['Use acrylic instead of glass: cut glass is sharp and breaks.'].concat(p.back === 1 ? [SAFE.drill] : []),
      steps: [
        { title: 'Lay the photo in the pocket', text: 'From behind: first the clear sheet, if you use one, then the photo with its face to the front.', view: 'back', wide: true, props: [{ kind: 'photo', w: p.photoW - 1, h: p.photoH - 1, at: layer(4), rot: [tilt, 0, 0], from: back }] },
        { title: 'Press the back plate in', text: 'Push the back plate into the pocket until it is flush. A strip of tape keeps it there.', view: 'back', wide: true, put: { m: 'back', from: back } },
        p.back === 0 ? { title: 'Slide the stand in', text: 'Push the fin into the slot in the back plate and stand the frame on a table.', view: 'back', wide: true, put: { m: 'fin', from: [0, 0, -70] } } : null,
        p.back === 1 ? { title: 'Hang it up', text: 'Hang the loop on a nail or a small hook.', view: 'iso', wide: true, props: function (g) { var L = g.box('loop'); return { kind: 'screw', r: 1.6, len: 14, at: [L.c[0], L.c[1] + 1, L.max[2] + 3], dir: [0, 0, -1], travel: 40 }; } } : null
      ]
    };
  };
  G['self-watering-planter'] = function (p, h) {
    if (p.kit !== 0 || !h.has('insert')) return p.kit === 0 ? null : { need: ['The other two parts: print the saucer, the pot and the insert', 'Cotton rope, about ' + mm(p.wick - 1) + ' thick'], steps: [{ title: 'Print all three parts first', text: 'Choose "All in one, in place" under What to print to see every step of the assembly.', view: 'iso', wide: true }] };
    var I = h.box('insert'), P = h.box('pot'), y0 = I.min[1], floor = P.min[1] + p.wall;
    function wickAt(from) { return { kind: 'cord', how: from ? 'in' : 'draw', delay: 0, from: from, r: p.wick * 0.36, color: '#f6efe0', pts: [[0, y0 + 46, 0], [2, y0 + 22, 0], [0, y0 + 3, 0], [2, floor + 1, 2], [18, floor + 2, 8], [32, floor + 2, 0], [36, floor + 2, -16]] }; }
    return {
      need: ['Cotton rope or a cotton shoelace, about ' + mm(p.wick - 1) + ' thick and 20 cm long', 'Potting soil and a small plant', 'Water'],
      warn: [SAFE.snap, 'Printed walls can seep. Test it with water in a sink for a day first, and keep it away from sockets and electric devices.'],
      steps: [
        { title: 'Twist the insert loose', text: 'The insert is held by a few thin tacks. Turn it until they snap, then lift it out and trim the stubs.', out: { m: 'insert', to: [0, P.size[1] * 1.25, 0] }, wide: true },
        { title: 'Thread the wick', text: 'Push the cotton rope through the hole in the floor of the insert. Leave a hand width inside and enough below to lie on the bottom of the pot. Then lower the insert back in.', wide: true, view: 'iso', put: { m: 'insert', again: 0, keep: true, from: [0, P.size[1] * 1.25, 0], delay: 0 }, props: wickAt([0, P.size[1] * 1.25, 0]) },
        { title: 'Fill in soil and a plant', text: 'Hold the wick upright while you fill in the soil, so that it reaches the roots. Water the soil once from above.', wide: true, props: [{ kind: 'can', how: 'grow', flat: true, r: I.size[0] * 0.3, r2: I.size[0] * 0.42, h: I.size[1] - 14, color: '#5b4032', at: [0, y0 + 4, 0] }, { kind: 'plant', r: I.size[0] * 0.42, at: [0, I.max[1] - 10, 0], from: [0, 60, 0], delay: 1 }] },
        { title: 'Pour water into the gap at the rim', text: 'Fill until water comes out of the overflow hole into the saucer. The wick then draws up what the plant needs. Refill when the pot feels light.', wide: true, brief: true, props: function () { var z = (I.size[2] / 2 + P.size[2] / 2) / 2, a = -0.7; return { kind: 'cord', r: 1.8, color: '#5ab0ff', pts: [[Math.sin(a) * z * 1.5, P.max[1] + 60, Math.cos(a) * z * 1.5], [Math.sin(a) * z * 1.15, P.max[1] + 42, Math.cos(a) * z * 1.15], [Math.sin(a) * z, P.max[1] + 10, Math.cos(a) * z], [Math.sin(a) * z, P.max[1] - 30, Math.cos(a) * z]] }; } }
      ]
    };
  };
  G['modular-shelf'] = function (p, h) {
    if (!p.hang) return null;
    return {
      need: ['Two flat-head screws, 3 to 4 mm thick, with wall plugs', 'Drill, screwdriver and a level'], warn: [SAFE.drill, SAFE.wall],
      steps: [{
        title: 'Screw it to the wall', text: 'Hold the shelf level, mark both holes in the back plate, drill, push in wall plugs and drive the screws until they hold.', view: 'iso', wide: true,
        props: function (g) {
          var B = g.box(), o = g.openings('front', null, true).filter(function (q) { return q.r > 0.9 && q.r < 5; }).sort(function (a, b) { return b.at[1] - a.at[1]; }).slice(0, 2);
          return [{ kind: 'slab', w: B.size[0] * 1.5, h: B.size[1] * 1.3, t: 6, at: [B.c[0], B.c[1], B.min[2] - 3.2], from: [0, 0, -45], delay: 0 }].concat(o.map(function (q, i) { return { kind: 'screw', r: 1.6, len: 18, at: [q.at[0], q.at[1], p.back], dir: [0, 0, -1], travel: 60, spin: 3, delay: 0.7 + i * 0.4 }; }));
        }
      }, { title: 'Load it slowly', text: 'Put the heaviest things low and close to the wall, and check after a day that the screws still sit tight.', brief: true, wide: true, props: function (g) { var B = g.box(); return { kind: 'ball', r: Math.min(p.cellW, p.cellH) * 0.24, at: [B.min[0] + p.cellW * 1.5, p.slab, p.depth * 0.55], from: [0, 0, 60] }; } }]
    };
  };

  // ================================================================ organizers
  G['cable-organizer'] = function (p) {
    if (p.type === 1) return {
      need: ['Optional: thin felt or rubber tape to protect the desk'], warn: ['Do not hang heavy adapters on it, and keep cables out of the way of feet.'],
      steps: [{ title: 'Push the clamp onto the desk edge', text: 'It is made for a desk ' + mm(p.desk) + ' thick. Slide it on all the way, then press each cable into a slot.', turn: null, view: 'left', wide: true, put: { m: /.*/, from: [0, 0, 60] }, props: function (h) { var A = h.box('arms'), g = p.desk; return { kind: 'box', clear: 0.6, color: '#b98a5a', w: A.size[0] * 2.6, h: g - 0.6, d: 90, at: [A.c[0], A.min[1] + p.plate + 0.3 + (A.size[1] - 2 * p.plate - g) / 2, A.max[2] - 47], from: [0, 0, 0], delay: 0 }; } }]
    };
    if (p.type < 2 || p.type > 4) return null;
    var tray = p.type === 2, tape = p.type > 2 && p.mount === 1, D = p.screw;
    return {
      need: [tape ? 'Strong double-sided tape' : (tray ? 'Four' : 'Two') + ' screws, up to ' + mm(D) + ' thick' + (tray ? ' and shorter than the desk top is thick' : ''), tape ? 'Alcohol wipe' : 'Drill and screwdriver'],
      warn: [tray ? 'Check the length of the screws, so that they do not come out of the desk top. Wear eye protection when you drill above your head.' : tape ? null : SAFE.drill, 'Do not cover power adapters: they need air. Do not overload the tray or run cables where they get pinched.'],
      steps: [
        tape ? { title: 'Stick tape on the back', text: 'Wipe the desk and the strip with alcohol, stick the tape on the flat side and press the strip on for a minute. Wait an hour before you load it.', turn: OVER, view: 'iso', props: function (h) { var S = h.box('strip'); return p.type === 3 ? { kind: 'box', w: S.size[0] * 0.9, d: S.size[2] * 0.7, h: 0.8, color: '#ffffff', at: [S.c[0], -0.8, S.c[2]], from: [0, -30, 0] } : [-1, 1].map(function (s) { return { kind: 'box', w: S.size[0] * 0.36, d: S.size[2] * 0.9, h: 0.8, color: '#ffffff', at: [S.c[0] + s * S.size[0] * 0.29, -0.8, S.c[2]], from: [0, -30, 0] }; }); } } : tray ? {
          title: 'Screw it under the desk', text: 'Hold the tray against the underside of the desk, mark the four holes, drill shallow pilot holes and drive the screws in from below.', view: 'low', wide: true, lift: 40,
          props: function (h) { var B = h.box(), P = h.box('posts'); return [{ kind: 'slab', w: B.size[0] * 1.3, h: B.size[2] * 1.6, t: 16, color: '#b98a5a', at: [0, P.max[1] + 8.3, 0], rot: [90, 0, 0], from: [0, 45, 0], delay: 0 }].concat(h.openings('under', 'posts', true).filter(function (o) { return o.r < D; }).slice(0, 4).map(function (o, i) { return { kind: 'screw', r: D * 0.4, len: 18, at: [o.at[0], P.max[1] - 4, o.at[2]], dir: [0, 1, 0], travel: 50, spin: 3, delay: 0.8 + i * 0.3 }; })); }
        } : screwsFlat({ sel: 'strip', r: D / 2, max: p.type === 3 ? 4 : 8, turn: null, title: 'Screw it down', text: 'Hold the strip where the cables run, mark the holes, drill shallow pilot holes and drive the screws until they just hold.' }),
        { title: tray ? 'Lay the cables and plugs in' : 'Press the cables in', text: tray ? 'Put the power strip and the extra cable in the tray. Leave room for air round the adapters.' : 'Push each cable into a clip until it snaps in.', wide: true, turn: null, lift: tray ? 40 : 0, view: 'iso', props: function (h) { var B = h.box('body'), y = tray ? 8 : B.max[1] - p.cable * 0.9, n = tray ? 3 : 1; return range(n).map(function (i) { var z = tray ? (i - 1) * B.size[2] * 0.26 : B.c[2]; return { kind: 'cord', r: p.cable / 2 * 0.95, color: ['#2b3140', '#5ab0ff', '#ff9d4d'][i], pts: tray || p.type === 4 ? [[B.min[0] - 30, y + 6, z], [B.min[0] * 0.6, y, z], [B.max[0] * 0.6, y, z], [B.max[0] + 30, y + 6, z]] : [[0, y, B.min[2] - 45], [0, y, B.c[2]], [0, y, B.max[2] + 45]] }; }); } }
      ].map(function (s, i) { if (p.type === 4 && i === 1) s.props = function (h) { var B = h.box('body'); return { kind: 'cord', r: p.cable * 0.47, color: '#2b3140', pts: [[B.min[0], B.max[1] - p.cable * 0.9, B.min[2] - 40], [B.min[0] + 4.5, B.max[1] - p.cable * 0.9, B.min[2] + 5], [B.min[0] + 4.5, B.max[1] - p.cable * 0.9, B.max[2] - 5], [B.min[0], B.max[1] - p.cable * 0.9, B.max[2] + 40]] }; }; return s; })
    };
  };
  G['paper-towel-holder'] = function (p, h) {
    var roll = { title: 'Put a roll on', text: p.kind ? 'Unscrew the end, slide a roll on and screw the end back.' : 'Slide a roll over the rod, then screw the top on.', view: 'iso', wide: true, brief: true, props: function (g) { var R = g.box('rod'); return { kind: 'can', r: p.rollD / 2, h: Math.min(p.rollH, R.size[1] - 8), color: '#ffffff', clear: 0.55, at: [R.c[0], R.min[1] + 3, R.c[2]], from: [0, R.size[1] + 40, 0] }; } };
    var rods = { title: 'Screw the rod together', text: 'Turn the rod pieces into each other and onto the post, clockwise, until they are hand tight.', wide: true, put: function (g) {
      return g.each('rod').map(function (b) { return b.max[1]; }).sort(function (a, b) { return a - b; }).map(function (y, k) { return { m: function (n, e) { return n === 'rod' && Math.abs(g.top(e) - y) < 0.5; }, from: [0, 90, 0], spin: 3, delay: k * 0.9 }; });
    } };
    var top = { title: 'Screw the top on', text: 'Turn it clockwise until it is hand tight. It unscrews again to change the roll.', wide: true, put: { m: 'top', from: [0, 60, 0], spin: 3 } };
    if (p.kind === 1) return {
      need: [[2, 3, 4][p.screws] + ' screws, up to ' + mm(p.screw) + ' thick, with wall plugs', 'Drill, screwdriver and a level'], warn: [SAFE.drill, SAFE.wall],
      steps: [rods, Object.assign(screwsFlat({ sel: 'base', r: p.screw / 2, max: 4, text: 'Hold the plate level on the wall or under a cabinet, mark the holes, drill, push in wall plugs and drive the screws.' })), Object.assign({}, roll, { turn: UPRIGHT }), Object.assign({}, top, { turn: UPRIGHT })]
    };
    return {
      need: [p.heavy ? null : 'Dry sand, about 0.5 to 1 kg', p.heavy ? null : 'Optional: glue or tape to seal the cover', 'Optional: felt or rubber feet'], warn: p.heavy ? [] : ['Pour sand slowly and do not breathe the dust.'],
      steps: [
        p.heavy ? null : { title: 'Fill the base with dry sand', text: 'Fill it almost to the ledge and shake it level. The weight keeps the stand upright when you tear off a sheet.', props: function (g) { var B = g.box('base'), r = Math.min(B.size[0], B.size[2]) * 0.42; return { kind: 'can', how: 'grow', flat: true, r: r, h: B.size[1] - 9, color: '#e2c48d', at: [B.c[0], 3, B.c[2]] }; } },
        p.heavy ? null : { title: 'Lay the cover on', text: 'Set the cover over the post into the ledge. Seal it with a little glue if you want to move the stand often.', put: { m: 'cover', from: [0, 60, 0] } },
        rods, roll, top
      ]
    };
  };
  G['headphone-controller-stand'] = function (p) {
    var s = p.setup, pad = { kind: 'controller', w: 150 };
    if (s >= 3) return {
      need: ['Two to four screws, up to ' + mm(p.screw) + ' thick' + (s === 4 ? ' and shorter than the desk top is thick' : ', with wall plugs'), 'Drill and screwdriver'], warn: s === 4 ? ['Check the length of the screws, so that they do not come out of the desk top. Wear eye protection.'] : [SAFE.drill, SAFE.wall],
      steps: [
        s === 4 ? { title: 'Screw it under the desk', text: 'Hold the plate against the underside of the desk, mark the holes, drill shallow pilot holes and drive the screws in from below.', view: 'low', wide: true, lift: 30, props: function (h) { var M = h.box('mount'); return [{ kind: 'slab', w: 170, h: 150, t: 16, color: '#b98a5a', at: [M.c[0], M.max[1] + 8.3, M.c[2]], rot: [90, 0, 0], from: [0, 45, 0], delay: 0 }].concat(near(h.openings('under', 'mount', true), p.screw / 2, 1.6).slice(0, 4).map(function (o, i) { return { kind: 'screw', r: p.screw * 0.4, len: 18, at: [o.at[0], M.min[1], o.at[2]], dir: [0, 1, 0], travel: 50, spin: 3, delay: 0.8 + i * 0.35 }; })); } } : screwsBack({ sel: 'mount', r: p.screw / 2, max: 4, text: 'Hold it level, mark the holes, drill, push in wall plugs and drive the screws until they hold.' }),
        { title: s === 5 ? 'Rest the controller on it' : 'Hang the headphones on', text: s === 5 ? 'Set the controller on the rest and check that it does not slide.' : 'Lay the headband on the hook, behind the lip.', view: 'iso', wide: true, brief: true, lift: s === 5 ? 0 : 130, props: function (h) { var H = h.box('hook'); return s === 5 ? { kind: 'controller', w: 150, at: [H.c[0], H.max[1] - 34, H.c[2] + 12], rot: [-20, 0, 0], from: [0, 60, 60] } : { kind: 'headphones', r: 75, at: [H.c[0], h.height('hook', H.c[0], H.min[2] + H.size[2] * 0.6, 7) + 5, H.min[2] + H.size[2] * 0.6], from: [0, 45, 70] }; } }
      ]
    };
    return {
      need: ['Optional: super glue for the plugs', 'Optional: felt or rubber feet'], warn: [SAFE.glue],
      steps: [
        s !== 1 ? { title: 'Plug the figure into the base', text: 'Push the foot of the figure straight down into its socket until it stops. Add glue if it should never come off.', wide: true, put: { m: 'post', from: [0, 110, 0] } } : null,
        s !== 0 ? { title: 'Plug the controller rest in', text: 'Push the rest into its socket until it stops.', wide: true, put: { m: 'rest', from: [0, 90, 0] } } : null,
        { title: 'Put your gear on', text: s === 0 ? 'Hang the headphones over the top.' : s === 1 ? 'Set the controller on the rest and check that it does not slide.' : 'Hang the headphones over the top and set the controller on the rest.', wide: true, brief: true, props: function (h) { var out = [], P = h.box('post'), R = h.box('rest'); if (s !== 1) out.push({ kind: 'headphones', r: Math.max(75, P.size[0] * 0.55), at: [P.c[0], P.max[1] + 6, P.c[2]], from: [0, 80, 0] }); if (s !== 0) out.push(Object.assign({}, pad, { at: [R.c[0], R.min[1] + 62, R.max[2] - 16], rot: [-p.lean, 0, 0], from: [0, 50, 70] })); return out; } }
      ]
    };
  };
  var CELLS = [['AA', 7.25, 50.5], ['AAA', 5.25, 44.5], ['C', 13.1, 50], ['D', 17.1, 61.5], ['CR123', 8.5, 34.5], ['18650', 9.25, 65]];
  G['battery-dispenser'] = function (p) {
    var lanes = range(p.lanes).map(function (i) { return CELLS[p['b' + i]]; });
    return {
      need: [lanes.map(function (c) { return c[0]; }).filter(function (c, i, a) { return a.indexOf(c) === i; }).join(', ') + ' batteries', p.stand ? 'Two screws, up to ' + mm(p.screw) + ' thick, with wall plugs' : null, p.stand ? 'Drill, screwdriver and a level' : null],
      warn: ['Never store loose batteries with keys, coins or other metal: a short circuit can start a fire. Keep old and new ones apart.', 'Batteries are dangerous if swallowed. Keep the dispenser out of reach of children.', lanes.some(function (c) { return c[0] === '18650'; }) ? 'Only store 18650 cells with undamaged wraps, and never charge them in the dispenser.' : null].concat(p.stand ? [SAFE.drill, SAFE.wall] : []),
      steps: [
        p.stand ? screwsBack({ sel: 'back', r: p.screw / 2, slack: 1.4, max: 4, text: 'Hold it level, mark the holes in the back plate, drill, push in wall plugs and drive the screws until they hold.' }) : null,
        { title: 'Drop the batteries in', text: 'Lay them in from the top, all facing the same way. Take them out at the front.', wide: true, props: function (h) {
          var out = [], L = h.each(/^ramp$/).filter(function (b) { return b.min[1] < 1; }).sort(function (a, b) { return a.c[0] - b.c[0]; });
          lanes.forEach(function (c, i) { var b = L[i]; if (!b) return; var r = c[1], z = (b.min[2] + b.max[2]) / 2 - 1.5, n = Math.min(5, Math.floor((p.hgt - 18) / (2 * r))); for (var k = 0; k < n; k++) out.push({ kind: 'battery', r: r, len: c[2], rot: [0, 0, 90], at: [b.c[0] + c[2] / 2, 17 + r + k * 2 * r, z - r * 0.4], from: [0, p.hgt + 20 - k * 2 * r, 0], delay: k * 0.35 + i * 0.15 }); });
          return out;
        } }
      ]
    };
  };
  G['pet-bowl-housing'] = function (p) {
    return {
      need: [(p.count === 2 ? 'Two bowls' : 'One bowl') + ', ' + mm(p.rimW) + ' wide across the rim' + (p.count === 2 && p.second !== 100 ? ' (the second one ' + p.second + ' % as big)' : ''), 'Optional: rubber feet or a non-slip mat'], warn: ['Do not let your pet chew the plastic: swallowed pieces can injure it. Take the holder away if you see bite marks.', 'Food and water belong in the bowl only, not in the printed holder. Wash the holder often.'],
      steps: [
        p.count === 2 && p.join === 1 ? { title: 'Link the two holders', text: 'Set them side by side and press the bone down into both notches.', wide: true, put: { m: 'link', from: [0, 60, 0] } } : null,
        { title: p.count === 2 ? 'Drop the bowls in' : 'Drop the bowl in', text: 'Lower it straight down until the rim rests on the edge. Check that the holder does not tip or slide.', wide: true, props: function (h) {
          var top = h.box(/^(base|rim)$/).max[1], want = p.under / 2 + p.clear;
          return h.openings('top', /^(base|rim|body)$/).filter(function (o) { return o.r > want * 0.45; }).slice(0, p.count).map(function (o, i) { var k = i ? p.second / 100 : 1, y = top + (p.hold === 1 ? 0 : p.hold === 2 ? p.high * 0.5 : p.lipT) * k; return { kind: 'bowl', r: p.rimW / 2 * k, r1: p.under / 2 * k, r2: p.bottom / 2 * k, h: p.high * k, at: [o.at[0], y - p.high * k, o.at[2]], from: [0, 90, 0], delay: i * 0.5 }; });
        } }
      ]
    };
  };

  // ================================================================ tabletop
  G['dice-vault'] = function (p) {
    return {
      need: ['Your dice', 'Optional: a piece of felt for the floor'], warn: [SAFE.small],
      steps: [
        { title: 'Put the dice in', text: 'Lay a piece of felt in first if you want it quiet.', wide: true, props: function (h) { var o = h.openings('top', 'insert').filter(function (q) { return q.r > p.dieSize * 0.3 && q.r < p.dieSize * 1.1; }).slice(0, 12), I = h.box('insert'), C = ['#ff5d73', '#5ab0ff', '#5fd08a', '#ffd84d', '#c79bff']; if (!o.length) o = range(6).map(function (i) { return { at: [I.c[0] + (i % 3 - 1) * I.size[0] * 0.28, 0, I.c[2] + (i < 3 ? -0.22 : 0.22) * I.size[2]], depth: 1 }; }); return o.map(function (q, i) { return { kind: 'die', r: p.dieSize * 0.46, color: C[i % 5], at: [q.at[0], Math.max(3, I.max[1] - p.depth), q.at[2]], from: [0, 60, 0], delay: i * 0.18 }; }); } },
        lid(/^(lid|lidTrim|emblem|window.*)$/, 'Set the lid on the box. It lifts off again; there is no lock, so use a rubber band for travel.')
      ]
    };
  };
  G['card-deck-box'] = function (p) {
    return {
      need: ['A deck of cards, up to ' + mm(p.cardW) + ' × ' + mm(p.cardH) + ' and ' + mm(p.deckT) + ' thick'],
      steps: [
        { title: 'Slide the cards in', text: 'Try a few cards first. If they rub, sand the seam inside.', wide: true, props: function (h) { var I = h.box('insert'), y = I.max[1]; return p.upright ? { kind: 'cards', w: p.cardW, h: p.cardH, d: p.deckT * 0.94, at: [I.c[0], y, I.c[2]], from: [0, p.cardH + 30, 0] } : { kind: 'cards', w: p.cardW, h: p.cardH, d: p.deckT * 0.94, at: [I.c[0], y + p.deckT / 2, I.c[2] - p.cardH / 2], rot: [90, 0, 0], from: [0, 70, 0] }; } },
        lid(/^(lid|lidTrim|lidEmblem|emblem|window.*)$/)
      ]
    };
  };
  function baseMagnets(n) { return function (p, h) {
    var on = p.magnet || p.magnets;
    if (!on) return null;
    var count = near(h.openings('under'), p.magDia / 2, 0.9).length || n;
    return { need: [count + (count > 1 ? ' round magnets, ' : ' round magnet, ') + mm(p.magDia) + ' × ' + mm(p.magDepth), 'Super glue', 'A marker for the poles'], warn: [SAFE.magnet, SAFE.glue], steps: pockets(p.magDia / 2, { depth: p.magDepth, title: count > 1 ? 'Press the magnets in' : 'Press the magnet in', text: count > 1 ? 'Mark the same side of every magnet, so that neighbouring tiles attract each other. Press them in flush and let the glue dry for an hour.' : 'Press it in flush and let the glue dry for an hour. Check the pole first if it has to match a tray.' }) };
  }; }
  G['miniature-base'] = baseMagnets(1);
  G['hex-terrain-tile'] = baseMagnets(6);
  function weighted(p, h) {
    if (!p.weight) return null;
    var n = near(h.openings('under'), p.pocketDia / 2, 1).length || 1;
    return {
      need: [n + ' × steel washer or slug, up to ' + mm(p.pocketDia - 0.4) + ' wide and ' + mm(p.pocketDepth) + ' thick', 'Super glue', 'Felt to cover the underside'], warn: [SAFE.glue, SAFE.small, 'Do not use lead weights. Lead is poisonous.'],
      steps: pockets(p.pocketDia / 2, { depth: p.pocketDepth, h: p.pocketDepth - 0.6, title: n > 1 ? 'Press the weights in' : 'Press the weight in', text: 'Push a washer or slug into each pocket, flush or a little deeper.' }).concat([{ title: 'Cover it with felt', text: 'Cut a round of felt a little smaller than the base and glue it on. The piece then slides quietly.', turn: OVER, view: 'iso', props: function (g) { return near(g.openings('under'), p.pocketDia / 2, 1).map(function (o) { return { kind: 'can', r: p.pocketDia * 0.66, h: 0.8, color: '#3f9a56', at: [o.at[0], -0.8, o.at[2]], from: [0, -28, 0] }; }); } }])
    };
  }
  G['game-pawn'] = weighted;
  G['chess-set'] = weighted;
  G['spinner-dial'] = function () {
    return {
      need: ['Super glue'], warn: [SAFE.glue, SAFE.small],
      steps: [
        { title: 'Drop the pointer onto the pin', text: 'It must lie flat and turn freely. If it sticks, smooth the hole and the pin with fine sandpaper.', wide: true, put: { m: /^arrow/, from: [0, 45, 0] } },
        { title: 'Glue the cap on', text: 'Put a tiny drop of glue on the very top of the pin, press the cap on and give the pointer a spin, so that no glue reaches it.', props: { kind: 'glue', r: 1.2, dots: [[0, 14, 0]], brief: true }, put: { m: /^cap/, from: [0, 36, 0], delay: 1.2 } }
      ]
    };
  };
  G['character-standee'] = function (p) {
    return {
      need: ['Optional: a drop of glue'], warn: [SAFE.small],
      steps: [{ title: 'Push the figure into the base', text: 'Slide the tab of the figure straight down into the slot. Sand the tab if it is tight; add a drop of glue if it is loose.', put: function (h) { return { m: function (n, e) { return !/^base/.test(n) && h.sizeOf(e)[2] < 9; }, from: [0, 60, 0] }; } }]
    };
  };
  G['marble-run'] = function (p) {
    return {
      need: ['Marbles, ' + mm(p.ball) + ' wide'], warn: ['Marbles are a choking hazard. Not for children under 3.', 'Loose marbles on the floor make people slip.'],
      steps: [{ title: 'Drop a marble in at the top', text: 'Let it roll down the tracks into the tray. If it gets stuck, smooth the track with sandpaper.', wide: true, view: 'front', props: function (h) { var L = h.box('level1'), r = p.ball / 2; return range(3).map(function (i) { return { kind: 'ball', r: r, color: ['#5ab0ff', '#ff5d73', '#5fd08a'][i], at: [L.min[0] + 12 + i * p.ball * 1.15, L.max[1] - p.ball * 0.45 - r * 0.4 - i * p.ball * 0.1, (L.min[2] + L.max[2]) / 2 + 0.5], from: [0, 60, 0], delay: i * 0.5 }; }); } }]
    };
  };

  // ================================================================ toys and things to wear
  G['burger-stacker'] = function (p, h) {
    if (p.way !== 1) return null;
    var K = range(12).filter(function (k) { return h.has(new RegExp('^\\D+' + k + '$')); });
    return {
      need: ['Nothing extra'], warn: [SAFE.small, 'The burger is a toy. Do not eat it or put it in the mouth.'],
      steps: K.map(function (k) { return { title: 'Stack layer ' + (k + 1), text: 'Slide it over the peg. The order is up to you.', put: { m: new RegExp('^\\D+' + k + '$'), from: [0, 50, 0] } }; }).concat([{ title: 'Top bun on', text: 'Press the top bun onto the end of the peg.', put: { m: not(/^(bunBottom|peg|rod)/), from: [0, 55, 0] } }])
    };
  };
  G['ice-cream-parlor'] = function (p, h) {
    if (p.way !== 0) return null;
    var S = range(8).filter(function (k) { return h.has('ice' + k); }), last = S.length - 1;
    return {
      need: ['Optional: glue, if it should stay together'], warn: [SAFE.small, 'The ice cream is a toy. Do not lick or eat it.'],
      steps: [h.has('stand') ? { title: 'Set the cone in the stand', text: 'Drop the cone into the ring. It keeps it upright while you stack.', put: { m: /^(cone|cup|waffle|sleeve)/, from: [0, 60, 0] }, wide: true } : null].concat(S.map(function (k) {
        return { title: (k ? 'Add scoop ' + (k + 1) : 'Add the first scoop'), text: 'Push the small peg halfway in, then press the scoop onto it.', wide: true, put: [{ m: 'peg' + k, from: [0, 45, 0] }, { m: function (n) { return new RegExp('^(?!peg)\\D+' + k + '$').test(n) || (k === last && !/\d$/.test(n) && !/^(cone|cup|waffle|sleeve|stand)/.test(n)); }, from: [0, 60, 0], delay: 0.6 }] };
      }))
    };
  };
  G['giraffe-zebra-stacker'] = function (p, h) {
    var K = range(16).filter(function (k) { return h.has('ring' + k); });
    if (!K.length || !h.has('rod')) return null;
    return {
      need: ['Nothing extra'], warn: ['Not for children under 3. The rod is stiff: let children play with it sitting down.'],
      steps: [
        { title: 'Stack the rings', text: 'Slide the rings over the rod, the biggest one first.', wide: true, put: K.map(function (k, i) { return { m: new RegExp('^\\D+' + k + '$'), from: [0, 95, 0], delay: i * 0.35 }; }) },
        { title: 'Put the head on', text: 'Set the head on the end of the rod.', wide: true, put: { m: /^h_/, from: [0, 55, 0] } }
      ]
    };
  };
  G['gravity-walker'] = function (p, h) {
    if (p.part === 2) return null; // the ramp alone
    return {
      need: [p.part === 0 ? 'A smooth board, tilted about ' + p.slope + '° (3 cm higher at one end for every 20 cm)' : null, 'Fine sandpaper for the soles'], warn: [SAFE.snap, SAFE.small],
      steps: [
        h.has('stand') ? { title: 'Take the print stand off', text: 'Lift the walker out of the rocking stand and trim any strings from the soles.', out: { m: 'stand', to: [0, -28, 0] }, lift: 34, wide: true } : null,
        { title: 'Free the legs', text: 'Swing the two outer legs back and forth until they hang loose. They have to swing by their own weight.', wide: true, rock: function (g) { return { m: /^[lr]_(leg|sole|badge)$/, about: g.box('l_pins').c, axis: [0, 0, 1], deg: 10 }; } },
        p.part === 0 ? { title: 'Let it walk down a ramp', text: 'Set it on the top of the ramp, rock it a little to one side and let go. Change the slope until it neither stops nor falls.', wide: true, turn: [0, 0, -p.slope], lift: 32, view: 'iso', props: function (g) { var B = g.box('body'); return { kind: 'box', w: 190, d: 95, h: 5, color: '#7fae62', at: [B.c[0] + 55, -5, 0], from: [0, -40, 0] }; } } : { title: 'Let it walk down the ramp', text: 'Set it on the top of the ramp, rock it a little to one side and let go.', wide: true, put: { m: not(/^(ramp|rails|stripes|stand|flags?|props?.*)$/), from: [0, 40, 0], keep: true, again: 1 } }
      ]
    };
  };
  G.zoetrope = function (p, h) {
    if (!h.has('strip')) return null;
    var D = h.box('drum');
    return {
      need: ['A bright lamp', 'Optional: tape, to hold the strip'], warn: ['Flickering pictures can trigger seizures in people with photosensitive epilepsy.'],
      steps: [
        { title: 'Free the drum', text: 'Turn the drum back and forth until it spins on its pin.', wide: true, rock: { m: /^(drum|rims|pattern\d*)$/, about: D.c, axis: [0, 1, 0], deg: 25 } },
        { title: 'Bend the picture strip into the drum', text: 'Curl the strip slowly, with the pictures to the inside, and let it spring against the wall below the slots.', warn: 'Bend it slowly: a brittle strip can snap.', wide: true, out: { m: /^(strip|picture\d*)$/, to: [0, 60, -45], vanish: true }, props: { kind: 'band', r: D.size[0] / 2 - 4, h: p.pictureH, at: [D.c[0], D.min[1] + 4, D.c[2]], from: [0, 80, 0], delay: 1.3 } },
        { title: 'Spin and look through the slots', text: 'Look through the slots at the pictures on the far side while the drum turns.', wide: true, view: 'low', out: { m: /^(strip|picture\d*)$/, to: [0, 0, 0], vanish: true }, rock: { m: /^(drum|rims|pattern\d*)$/, about: D.c, axis: [0, 1, 0], deg: 60 } }
      ].map(function (s, i) { if (i === 2) delete s.out; return s; })
    };
  };
  G['bird-house'] = function (p, h) {
    var P = h.pieces().filter(function (q) { return q.name; });
    if (P.length < 2) return null;
    return {
      need: ['Outdoors: weatherproof filament (ASA or PETG) and waterproof glue', 'A post, a hook or a strong branch', 'Bird seed or nesting material, if you like'],
      warn: ['PLA softens in the sun and turns brittle. For real birds use ASA or PETG without glitter or strong scent, sand sharp edges and leave the inside unpainted.', SAFE.small],
      steps: P.slice(1).map(function (q, i) {
        var roof = /roof/.test(q.name);
        return { title: roof ? 'Click the roof on' : 'Click the next piece on', text: roof ? 'Line up its groove with the tabs on the walls and press down until it clicks. Do not glue it if you want to clean the house.' : 'Line up the tabs with the grooves of the piece below and press down until it clicks.', wide: true, put: { m: function (n, e) { return h.pieces().some(function (o) { return o.name === q.name && o.own(n, e); }) || q.own(n, e); }, from: [0, 70, 0] } };
      })
    };
  };
  G['fancy-ring'] = function (p) {
    if (p.printAs !== 0) return null;
    return {
      need: ['Super glue, or two-part epoxy', 'A clamp or a rubber band', 'Optional: a real glass stone of the same size'], warn: [SAFE.glue, SAFE.small, p.scale > 1.01 ? 'At this size it is a display piece, not a ring to wear.' : 'Smooth every edge before you wear it, and take it off if it pinches.'],
      split: { band: 2, head: 2 },
      steps: [
        { title: 'Spread glue on one half', text: 'Lay one half on its back and put a thin line of glue on the flat side. Keep it away from the edge.', view: 'left', brief: true, props: function (h) { var B = h.box(/^band/), r = B.size[0] / 2 - p.bandThick * p.scale / 2; return { kind: 'glue', r: Math.max(0.5, p.bandThick * p.scale * 0.2), dots: range(12).map(function (i) { var a = i / 12 * 6.283 + 0.26; return [B.c[0] + Math.cos(a) * r, B.min[1] + B.size[0] / 2 + Math.sin(a) * r, 0.2]; }) }; } },
        { title: 'Seat the stone', text: 'Set the stone in the notches of the prongs with a tiny drop of glue.', view: 'left', put: { m: 'gem', from: [0, 30, 14] } },
        { title: 'Close the ring', text: 'Press the second half on so that the edges line up. Hold it with a rubber band until the glue is dry, then sand the seam.', view: 'left', put: { m: /^(band|head)\.1$/, from: [0, 0, 34] } }
      ]
    };
  };
  G['pin-maker'] = function (p, h) {
    var glue = function (h2, dots) { return { kind: 'glue', r: 1.1, dots: dots }; };
    var bar = p.back === 1 || p.back === 0, len = p.back === 1 ? p.bar : Math.min(25, h.box('plate').size[0] * 0.6);
    function seat(g) { var o = p.back === 0 ? null : g.openings('under', 'plate')[0]; return o || { at: [g.box('plate').c[0], 0, g.box('plate').c[2]], depth: 0 }; }
    if (p.back === 4) return { need: ['One split key ring, 20 to 25 mm wide'], warn: [SAFE.small], steps: [keyring('plate')] };
    if (p.back === 3) return {
      need: ['Super glue'], warn: [SAFE.glue, SAFE.small, 'Do not wear the pin while sleeping or doing sports.'],
      steps: [{ title: 'Glue the clip into the pocket', text: 'Turn the pin over, put glue in the pocket and press the flat side of the clip in. Let it dry for an hour.', turn: OVER, put: { m: 'clip', rot: [0, 90, 90], at: function (g, c, s) { var o = seat(g); return [o.at[0], o.at[1] - s[0] / 2 + Math.min(1.5, o.depth), o.at[2]]; }, from: [0, -40, 0] } }]
    };
    if (p.back === 2) return { need: ['Two round magnets, ' + mm(p.magnet) + ' × 2 mm: one for the pin, one behind the cloth', 'Super glue'], warn: [SAFE.magnet, 'Do not wear magnets if you or anyone close to you has a pacemaker or another medical implant.', SAFE.glue], steps: pockets(p.magnet / 2, { sel: 'plate', depth: 2.1, title: 'Press the magnet in', text: 'Push the first magnet flush into the pocket. Check that the second one attracts it through cloth before the glue dries.' }) };
    return {
      need: ['One bar pin (brooch back), ' + mm(len) + ' long', 'Super glue'], warn: ['The needle is sharp. Not for small children, and close the pin when you do not wear it.', SAFE.glue],
      steps: [
        { title: 'Put glue on the back', text: p.back === 1 ? 'Turn the pin over and put a few small drops in the long pocket.' : 'Turn the pin over and put a few small drops on the back, a little above the middle.', turn: OVER, brief: true, props: function (g) { var o = seat(g), y = o.at[1] + Math.min(o.depth, 1.2); return glue(g, [-0.35, 0, 0.35].map(function (k) { return [o.at[0] + k * len, y, o.at[2]]; })); } },
        { title: 'Press the bar pin on', text: 'Set the flat side of the bar pin in the glue, with the needle on the outside. Keep the clasp free of glue and let it dry for an hour.', turn: OVER, props: function (g) { var o = seat(g); return { kind: 'pin', len: len - 1, at: [o.at[0], o.at[1] + Math.min(o.depth, 1.2), o.at[2]], dir: [0, 1, 0], travel: 34 }; } }
      ]
    };
  };
  G['sunglasses-maker'] = function () {
    return {
      need: ['Optional: tinted film for the lenses'], warn: ['These are not real sunglasses: they do not block UV light and do not protect the eyes. Never look at the sun or drive with them.', 'Thin parts can break into sharp pieces near the eyes. Take them off for sports, and do not give them to small children.'], split: { arms: 0 },
      steps: [
        { title: 'Click the first arm on', text: 'Hold the arm half folded, push its end between the two prongs until it clicks and open it slowly.', warn: 'Wear eye protection for the first try.', wide: true, put: { m: 'arms.0', from: [-35, 0, -25], keep: true } },
        { title: 'Click the second arm on', text: 'Do the same on the other side. If an arm is stiff, open and close it a few times.', wide: true, put: { m: 'arms.1', from: [35, 0, -25], keep: true } }
      ]
    };
  };
  G['shoe-faceplate-maker'] = function (p, h) { return shoe(p, h, true); };
  G['shoe-charm-maker'] = function (p, h) { return shoe(p, h, false); };
  function shoe(p, h, face) {
    var fit = p.make === 1, buttons = /^button/;
    return {
      need: ['A shoe with vent holes about ' + mm(p.hole) + ' wide', 'Print the fit test first, if you have not done so'], warn: [SAFE.small, 'A loose charm can make you trip. Do not wear charms on stairs, on wheels or on escalators, and stop if a button presses on the foot.'],
      steps: fit ? [{ title: 'Try the test buttons in the shoe', text: 'Push each button through a vent hole from inside the shoe and click the puck on. Keep the size of the one that sits firmly without force.', wide: true, view: 'iso', rock: { m: /^test puck/, axis: [0, 1, 0], deg: 12 } }] : [
        { title: face ? 'Push the buttons through the shoe' : 'Push the button through the shoe', text: 'From inside the shoe, push the button through the vent hole until its flat disc touches the shoe. The split peg now stands out at the front.', view: 'left', wide: true,
          put: { m: buttons, keep: true, from: [0, 0, -45], at: function (g, c) { return buttonAt(g, c, p, face); } },
          props: function (g) { var B = g.box(), S = buttonPlace(g, p, face), y = B.c[1]; return { kind: 'slab', color: '#6fcf97', w: Math.max(60, B.size[0] * 1.35), h: Math.max(60, B.size[1] * 1.5), t: p.shoe, holes: S.holes.map(function (q) { return [q[0] - S.x, q[1] - y, p.hole / 2]; }), at: [S.x, y, S.z], from: [0, 0, 0], delay: 0 }; } },
        { title: face ? 'Click the face and the eyes on' : 'Click the charm on', text: face ? 'Hold the faceplate against the shoe with the pegs in its eye holes, then press an eye onto each peg until it clicks.' : 'Press the charm onto the peg with your thumb until it clicks. Push from inside the shoe with a finger at the same time.', view: 'iso', wide: true,
          put: face ? [{ m: not(/^(button|left |right )/), keep: true, from: [0, 0, 55], at: function (g, c) { return [c[0], c[1], c[2]]; } }, { m: /^(left|right) /, keep: true, from: [0, 0, 80], delay: 0.8, at: function (g, c) { return [c[0], c[1], c[2] + (p.show ? -24 : 0)]; } }] : { m: not(buttons), keep: true, from: [0, 0, 55], at: function (g, c) { var S = buttonPlace(g, p, face); return [c[0], c[1], c[2]].map(function (v, i) { return v + S.body[i]; }); } } }
      ]
    };
  }
  // Where the snap buttons sit once they are through the shoe. The page can also show them pulled out (faceplate) or lying beside the charm.
  function buttonPlace(g, p, face) {
    var b = g.box(/^button/), body = g.box('body'), apart = face ? !!p.show : !p.show, x = body.c[0], holes, z;
    if (face) { holes = [1, 2].map(function (k) { return g.box('button ' + k); }).filter(function (q) { return !q.empty; }).map(function (q) { return [q.c[0], q.c[1]]; }); z = b.min[2] + (apart ? 22 : 0) + 2 + p.shoe / 2; } else { holes = [[body.c[0], 9]]; z = -9 + 2 + p.shoe / 2; }
    return { x: x, z: z, holes: holes, body: [0, 0, face || !apart ? 0 : 5 - body.max[2]] };
  }
  function buttonAt(g, c, p, face) {
    var apart = face ? !!p.show : !p.show;
    if (!apart) return c;
    return face ? [c[0], c[1], c[2] + 22] : [g.box('body').c[0], 9, -4.5];
  }
  G['cookie-cutter'] = function (p, h) {
    var knob = p.kit === 1 && p.grip > 0;
    return {
      need: [knob ? 'Food-safe glue' : null, 'Cold cookie dough and flour'], warn: ['Use food-safe filament and a clean nozzle, wash the cutter by hand in lukewarm water before and after use, and do not keep it for years: dough hides in the layers.', 'The cutting edge is thin. Do not press with a bare palm on a cutter without a wide rim.', knob ? SAFE.glue : null],
      steps: [
        knob ? { title: 'Glue the grip into the stamp', text: 'Turn the stamp over, put glue in the round hole and press the peg of the grip in. Let it dry for a day.', turn: OVER, put: { m: 'grip', at: function (g, c, s) { var o = near(g.openings('under', 'stamp'), 4.5, 1)[0] || { at: g.box('stamp').c }; return [o.at[0], -s[1] / 2 + 4, o.at[2]]; }, rot: [0, 0, 0], from: [0, -40, 0] } } : null,
        { title: 'Cut the cookie', text: 'Flour the cutter, set the thin edge on dough about 5 mm thick, press straight down and wiggle it a little.', wide: true, turn: OVER, lift: 1, brief: true, put: { m: /^(cutter|handle)$/, again: 0, keep: true, from: [0, -45, 0] }, props: function (g) { var C = g.box('cutter'); return { kind: 'box', color: '#e9c48a', w: C.size[0] * 1.15, d: C.size[2] * 1.1, h: 5, at: [C.c[0], C.max[1] - 4, C.c[2]], from: [0, 0, 0], delay: 0 }; } },
        p.kit === 1 ? { title: 'Press the picture in', text: 'Leave the dough in the cutter, lower the stamp into it and press lightly and evenly. Lift the stamp out first.', wide: true, turn: OVER, lift: 4, brief: true, put: { m: /^(stamp|lines|grip)$/, again: 1, keep: true, from: [0, -45, 0] }, props: function (g) { var S = g.box('lines'); return { kind: 'box', color: '#e9c48a', w: S.size[0] * 1.15, d: S.size[2] * 1.4, h: 5, at: [S.c[0], S.max[1] - 1, S.c[2]], from: [0, 0, 0], delay: 0 }; } } : null
      ]
    };
  };
  G['racetrack-builder'] = function (p) {
    var L = 150, D = 76, off = L + 0.4;
    function piece(i, extra) { return Object.assign({ kind: 'track', w: L, d: D, at: [(i - 1) * off, 0, 0] }, extra); }
    function post(x, z, y, n) { return { kind: 'can', r: 6, h: 38, color: '#19a7c9', at: [x, y, z], from: [0, 70, 0], delay: n * 0.25 }; }
    return {
      need: ['Toy cars about as wide as one lane', 'Masking tape for a floor that is not flat', 'Optional: a tape strip or a weight under tall towers'], warn: [SAFE.small, 'Do not step on the track: broken pieces are sharp.', 'Keep faces away from the jump and the loop.'],
      steps: [
        { title: 'Click the pieces together', text: 'Lay two pieces flat, hold one end a little higher and press its puzzle tab down into the slot of the next one. Follow the parts list below.', only: true, wide: true, brief: true, props: [piece(0, { from: [0, 0, 0], delay: 0 }), piece(1, { from: [30, 45, 0], delay: 0.2 }), piece(2, { from: [40, 45, 0], delay: 1 })] },
        { title: 'Stack the towers', text: 'Plug the posts into each other, two for each level, and clip the feet on where there is room. Stand a tower under every joint that is off the floor.', warn: 'Tall towers can tip over: keep small children and pets away.', only: true, wide: true, brief: true, props: [post(0, -24, 0, 0), post(0, 24, 0, 1), post(0, -24, 38, 2), post(0, 24, 38, 3), { kind: 'box', w: 26, d: 70, h: 4, color: '#ff6b2c', at: [0, 76, 0], from: [0, 60, 0], delay: 1.4 }] },
        { title: 'Lay the track on the towers', text: 'Set the joint on top of the tower and press until the clip holds. Push a car slowly along the whole track before you race.', only: true, wide: true, brief: true, props: [[-24, 0], [24, 0], [-24, 38], [24, 38]].map(function (q) { return Object.assign(post(0, q[0], q[1], 0), { from: [0, 0, 0] }); }).concat([{ kind: 'box', w: 26, d: 70, h: 4, color: '#ff6b2c', at: [0, 76, 0], from: [0, 0, 0], delay: 0 }, piece(0.5, { at: [-L / 2, 80, 0], delay: 0.2, from: [0, 60, 0] }), piece(1.5, { at: [L / 2 + 0.4, 80, 0], delay: 0.8, from: [0, 60, 0] })]) }
      ]
    };
  };

  // ================================================================ articulated animals with pieces that click in
  function clickIn(name, extra) {
    return function (p, h) {
      var bone = function (b) { return function (n, e) { return e.bone === b; }; };
      return {
        need: ['Optional: fine sandpaper for tight joints'], warn: [SAFE.small, 'Press the joints together on a table, not toward your hand. A ball that breaks leaves a sharp edge.'],
        steps: [{ title: 'Free the printed joints', text: 'Bend every joint gently in all directions until it moves.', wide: true, rock: function () { return { m: function (n, e) { return e.bone === 'chest'; }, axis: [0, 1, 0], deg: 5 }; } }].concat(extra.map(function (x) {
          return { title: x.title, text: x.text, wide: true, put: x.put.map(function (q, i) { return { m: bone(q[0]), from: q[1], delay: i * 0.7 }; }).concat(x.also ? x.also.map(function (q) { return { m: bone(q[0]), from: q[1], delay: q[2] }; }) : []) };
        }))
      };
    };
  }
  var HEAD = { title: 'Click the head on', text: 'Push the split ball at the neck straight into its socket until it clicks. Squeeze the ball a little if it is stiff.', put: [['head', [0, 55, 0]]] };
  var FEET = { title: 'Click both feet in', text: 'Push the split ball of each foot into its socket under the body until it clicks.', put: [['footL', [0, -4, 55]], ['footR', [0, -4, 55]]] };
  G['flexi-baby-chick'] = clickIn('chick', [FEET, HEAD]);
  G['flexi-baby-penguin'] = clickIn('penguin', [FEET, HEAD]);
  G['flexi-baby-cat'] = clickIn('cat', [HEAD]);
  G['flexi-baby-dragon'] = clickIn('dragon', [HEAD, { title: 'Click the wings in', text: 'Push the ball of each wing into the socket on the shoulder until it clicks. The wing then folds on its rivet.', put: [['wingL', [-45, 25, 0]], ['wingR', [45, 25, 0]]], also: [['fanL', [-45, 25, 0], 0], ['fanR', [45, 25, 0], 0.7]] }]);
})();
