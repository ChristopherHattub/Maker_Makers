// Data for the printing guides page (js/guides.js draws it). Plain text only: it is escaped on render.
// Before adding a link, open it and check that it loads.

// Buttons under "What went wrong?": [label, words put in the search box].
var GUIDE_PROBLEMS = [
  ['Not sticking', 'sticking'], ['Stringing', 'stringing'], ['Warping', 'warping'], ['Clogged nozzle', 'clog'],
  ['Spaghetti', 'spaghetti'], ['Layer shift', 'layer shift'], ['Rough layers', 'layer lines'], ['Thin or missing plastic', 'under-extrusion'],
  ['AMS jam', 'ams jam'], ['Blob on the nozzle', 'blob'], ['Parts don\'t fit', 'fit']
];

// The picture tips, in the order of a print: [picture in assets/guides/tips/, title, text, guide (path after BAMBU_WIKI)].
// The pictures are Blender scenes: tools/tile-art/tips.py.
var GUIDE_TIPS = [
  ['wash', 'Wash the plate', 'Use dish soap, warm water and a sponge. Grease from your fingers keeps prints from sticking, so hold the plate by its edges.', 'filament-acc/acc/pei-plate-clean-guide'],
  ['dry', 'Keep filament dry', 'Damp filament leaves strings and rough surfaces. Store spools in a sealed box with drying beads, and dry them if they pop or hiss.', 'filament/beginner'],
  ['preset', 'Match the settings to the spool', 'In your slicer, pick the filament and the plate that are really in your printer. That sets the right heat for both.', 'general/filament-guide-material-table'],
  ['flat', 'Put the flat side down', 'A big flat bottom holds on to the plate and needs fewer supports. Turn the model until it sits like that.', 'software/bambu-studio/auto-orientation'],
  ['supports', 'Hold up what hangs in the air', 'Plastic cannot print on nothing. Turn on supports for arms, ledges and anything else that starts in mid-air.', 'software/bambu-studio/support'],
  ['brim', 'Give tall, thin prints a brim', 'A brim is a flat rim round the bottom that keeps a print from tipping or curling up. It peels off afterwards.', 'software/bambu-studio/auto-brim'],
  ['first-layer', 'Watch the first layer', 'Stay for the first few minutes. The lines should lie flat and touch each other. If they do not, stop and wash the plate.', 'knowledge-sharing/identify-and-fix-first-layer-issues-with-a-test-print'],
  ['cool', 'Let it cool, then bend the plate', 'Wait until the plate is at room temperature. Then take it out and flex it, and the print lets go.', 'filament-acc/acc/print-finish-adv']
];

// Ranges from Bambu Lab's filament guide (wiki.bambulab.com/en/general/filament-guide-material-table), read 26 Dec 2026.
// Drying covers dryers and ovens (not the heatbed method): the lowest and highest values of Bambu Lab's drying table
// (wiki.bambulab.com/en/filament-acc/filament/dry-filament, without its "may not fully dry" entries) and Prusa's
// (help.prusa3d.com/article/drying-filament_332086; no ABS there, PC is its PC Blend).
// name, good for, nozzle, textured PEI bed, enclosure, AMS, drying
var GUIDE_FILAMENTS = [
  ['PLA', 'Toys, decor, first prints', '190-240 °C', '45-65 °C', 'Not needed', 'Yes', '45-55 °C, 6-12 h'],
  ['PETG', 'Tougher parts, outdoor pots', '240-270 °C', '60-80 °C', 'Helps', 'Yes', '55-65 °C, 6-12 h'],
  ['TPU', 'Bendy, rubbery parts', '200-250 °C', '35-45 °C', 'Not needed', 'No', '60-75 °C, 4-18 h'],
  ['ABS', 'Heat and knocks', '240-280 °C', '90-100 °C', 'Recommended', 'Yes', '75-85 °C, 8-12 h'],
  ['ASA', 'Sun and weather', '240-280 °C', '90-100 °C', 'Recommended', 'Yes', '75-85 °C, 4-12 h'],
  ['PC', 'Very strong parts', '260-290 °C', '100-120 °C', 'Recommended', 'Yes', '75-85 °C, 5-12 h']
];

// Printer families for the filter. A guide with no `for` suits every printer.
var BAMBU_PRINTERS = [['A1', 'A1 / A1 mini'], ['A2L', 'A2L'], ['P1', 'P1P / P1S'], ['P2S', 'P2S'], ['X1', 'X1 series'], ['X2D', 'X2D'], ['H2', 'H2 series'], ['H3C', 'H3C / P3C']];

var BAMBU_WIKI = 'https://wiki.bambulab.com/en/';

// The wiki by topic (`words`: extra search words for all of its guides). Each guide: [title, path after BAMBU_WIKI, extra search words, printers it is for].
var BAMBU_GUIDES = [
  { topic: 'Most useful', guides: [
    ['First layer not sticking', 'knowledge-sharing/first-layer-not-sticking', 'bed adhesion plate spaghetti'],
    ['Common print problems and fixes', 'knowledge-sharing/common-print-quality-problem', 'troubleshooting quality defects'],
    ['Filament table: temperatures, plates, AMS, glue', 'general/filament-guide-material-table', 'pla petg abs asa tpu nozzle settings'],
    ['Import an OBJ file with colors', 'software/bambu-studio/import_obj', 'mtl maker makers download multicolor'],
    ['How to avoid nozzle clogs', 'knowledge-sharing/how_to_avoid_nozzle_clogs', 'clog jam'],
    ['Clean a textured PEI plate', 'filament-acc/acc/pei-plate-clean-guide', 'sticking adhesion wash soap build plate'],
    ['Supports in Bambu Studio', 'software/bambu-studio/support', 'tree support overhang spaghetti'],
    ['Waste less filament on color changes', 'software/bambu-studio/reduce-wasting-during-filament-change', 'purge poop flush prime tower multicolor']
  ] },
  { topic: 'Set up and first print', guides: [
    ['Unboxing guides for every printer', 'general/unboxing-guide', 'setup start'],
    ['Printer calibration', 'general/printer-calibration', 'leveling vibration noise'],
    ['Glossary of printing words', 'glossary', 'terms beginner meaning'],
    ['A1 unboxing (Combo)', 'a1/manual/unboxing-a1-combo', 'setup ams lite', ['A1']],
    ['A1 mini unboxing', 'a1-mini/manual/unboxing-a1-mini', 'setup', ['A1']],
    ['A1 mini unboxing (Combo)', 'a1-mini/manual/unboxing-a1-mini-combo', 'setup ams lite', ['A1']],
    ['A1 mini: first print with an external spool', 'a1-mini/manual/first-print-with-external-spool', 'start', ['A1']],
    ['A1 mini: first print with AMS lite', 'a1-mini/manual/first-print-with-ams-lite', 'start', ['A1']],
    ['A2L first print', 'a2l/manual/first-print', 'start setup', ['A2L']],
    ['P1S unboxing', 'p1/manual/unboxing-p1s', 'setup', ['P1']],
    ['P1S unboxing (Combo)', 'p1/manual/unboxing-p1s_combo', 'setup ams', ['P1']],
    ['P1P quick start', 'p1/manual/quick-start-guide', 'setup', ['P1']],
    ['P2S first print', 'p2s/manual/first-print', 'start setup', ['P2S']],
    ['X2D first print', 'x2d/manual/first-print', 'start setup', ['X2D']],
    ['H2D unboxing', 'h2/manual/unboxing-h2d', 'setup', ['H2']]
  ] },
  { topic: 'Fix a bad print', guides: [
    ['Bad print quality: causes and solutions', 'knowledge-sharing/troubleshooting-printing-issues', 'troubleshooting'],
    ['Test print that shows first layer problems', 'knowledge-sharing/identify-and-fix-first-layer-issues-with-a-test-print', 'sticking'],
    ['Stringing and oozing', 'filament-acc/filament/print-quality/stringing-oozing', 'hairs wisps'],
    ['Warping, falling off or collapsing', 'filament-acc/filament/print-quality/warping-falling-off-collapsing', 'curling corners sticking'],
    ['Spaghetti', 'filament-acc/filament/print-quality/spaghetti', 'failed mess'],
    ['Layer shift', 'knowledge-sharing/layer-shifts', 'offset steps'],
    ['Visible layer lines', 'filament-acc/filament/print-quality/severe-layer-artifacts', 'rough banding surface'],
    ['Under-extrusion', 'filament-acc/filament/print-quality/under-extrusion', 'gaps thin missing weak'],
    ['Seams', 'filament-acc/filament/print-quality/seam', 'line zits blobs'],
    ['Filament sticks to the nozzle', 'filament-acc/filament/print-quality/filament-sticks-to-nozzle', 'blob'],
    ['Prints that shrink', 'knowledge-sharing/3d-prints-shrinkage', 'fit size accuracy'],
    ['After the print: removing, cleaning, gluing', 'filament-acc/acc/print-finish-adv', 'bonding plate stuck'],
    ['A2L first layer', 'a2l/maintenance/first-layer-quality-calibration', 'sticking', ['A2L']],
    ['P2S first layer', 'p2s/troubleshooting/first-layer-printing-optimization-guide', 'sticking', ['P2S']],
    ['P2S and X2D warping', 'x2d/troubleshooting/preventing-warping-p2s-x2d', 'curling', ['P2S', 'X2D']],
    ['H3C and P3C first layer', 'h3c/troubleshooting/first-layer-quality-calibration', 'sticking', ['H3C']]
  ] },
  { topic: 'Clogs, blobs and jams', guides: [
    ['Clogs explained', 'filament-acc/filament/print-quality/clog', 'nozzle jam'],
    ['Heat creep', 'filament-acc/filament/heat-creep', 'clog jam'],
    ['A1 nozzle and hotend unclogging', 'a1-mini/troubleshooting/nozzle-clog', 'jam', ['A1']],
    ['A1 extruder cleaning', 'a1-mini/troubleshooting/extruder-clog', 'jam', ['A1']],
    ['A1 blob on the hotend', 'a1-mini/maintenance/hotend_blob', 'clump', ['A1']],
    ['X1 and P1 nozzle and hotend unclogging', 'x1/troubleshooting/nozzle-clog', 'jam', ['X1', 'P1']],
    ['Cold pull', 'p1/manual/p1s-cold-pull', 'clog nozzle clean', ['P1', 'X1']],
    ['X and P series blob on the hotend', 'x1/troubleshooting/maintenance', 'clump', ['X1', 'P1']],
    ['Filament not extruding', 'x1/troubleshooting/filament-not-extruding', 'clog under-extrusion', ['X1', 'P1']],
    ['Filament broken in the tube', 'x1/troubleshooting/filament-breaks-in-path', 'ams jam stuck ptfe', ['X1', 'P1']],
    ['P2S clogs', 'p2s/troubleshooting/clogging', 'nozzle jam', ['P2S']],
    ['P2S extruder cleaning', 'p2s/maintenance/extruder-cleaning-guide', 'clog jam', ['P2S']],
    ['P2S blob on the hotend', 'p2s/troubleshooting/hotend_blob', 'clump', ['P2S']],
    ['X2D extruder cleaning', 'x2d/maintenance/extruder-cleaning-guide', 'clog jam', ['X2D']],
    ['H2D: find which part is clogged', 'h2/troubleshooting/clogging', 'nozzle jam', ['H2']],
    ['H2C clog inspection', 'h2c/troubleshooting/clogging', 'nozzle jam', ['H2']],
    ['H3C tangled filament', 'h3c/troubleshooting/tangle-stuck-filament', 'jam stuck', ['H3C']]
  ] },
  { topic: 'AMS', guides: [
    ['AMS loading and unloading failures', 'ams/troubleshooting/ams-loading-unloading-failure', 'jam stuck'],
    ['AMS 2 Pro loading and unloading failures', 'ams-2-pro/troubleshooting/loading-unloading-failure', 'jam stuck'],
    ['AMS 2 Pro: remove broken filament', 'ams-2-pro/remove-broken-stuck-material', 'jam stuck'],
    ['AMS 2 Pro maintenance', 'ams-2-pro/maintenance/basic-maintenance', 'care clean'],
    ['AMS lite loading and unloading failures', 'ams-lite/troubleshooting/amslite-loading-unloading-failure', 'jam stuck', ['A1']],
    ['AMS lite FAQ', 'ams-lite/manual/faq', 'questions', ['A1']],
    ['Connect an AMS to an A1', 'a1/manual/ams-connection-guide', 'setup', ['A1']],
    ['AMS setup and loading', 'x1/manual/ams-setup-and-filament-loading', '', ['X1', 'P1']],
    ['Connect several AMS units', 'ams/manual/multi-model-AMS-compatibility-guide', 'hub multiple setup'],
    ['Dry filament in an AMS 2 Pro with an X1 or P1', 'ams-2-pro/ams-2-pro-for-drying-in-x1-p1-series', 'drying moisture', ['X1', 'P1']],
    ['When to change the AMS desiccant', 'knowledge-sharing/desiccant-status', 'drying moisture humidity']
  ] },
  { topic: 'Bambu Studio', words: 'studio slicer software settings', guides: [
    ['Quick start', 'software/bambu-studio/studio-quick-start', 'slicer beginner'],
    ['Top toolbar tour', 'bambu-studio/Top-Toolbar-Features', 'tools buttons'],
    ['Keyboard shortcuts and moving the view', 'software/bambu-studio/3d-scene-operations', 'mouse camera'],
    ['Choosing slicing settings', 'software/bambu-studio/how-to-set-slicing-parameters', 'parameters'],
    ['Table of every setting', 'software/bambu-studio/parameter-table', 'parameters'],
    ['Layer height', 'software/bambu-studio/layer-height', 'variable adaptive quality layer lines'],
    ['Strength settings', 'software/bambu-studio/parameter/strength-advance-settings', 'walls infill'],
    ['Modifiers: settings for part of a model', 'software/bambu-studio/modifier', 'infill'],
    ['Seam settings', 'software/bambu-studio/Seam', 'line scarf'],
    ['Ironing for smooth tops', 'software/bambu-studio/parameter/ironing', 'surface flat'],
    ['Fuzzy skin', 'software/bambu-studio/parameter/fuzzy-skin', 'texture'],
    ['Brim', 'software/bambu-studio/auto-brim', 'sticking warping adhesion'],
    ['Brim ears', 'software/bambu-studio/brim-ears', 'sticking warping corners'],
    ['Auto orientation', 'software/bambu-studio/auto-orientation', 'rotate lay flat'],
    ['Arrange models on the plate', 'software/bambu-studio/auto-arranging', 'layout'],
    ['Work with several plates', 'studio-handy/multi-plate-printing', 'multi plate'],
    ['Cut tool', 'software/bambu-studio/cut-tool', 'split connectors'],
    ['Split a model into objects or parts', 'software/bambu-studio/split-to-objects-parts', ''],
    ['Print something bigger than the plate', 'bambu-studio/manual/3d-print-large-files', 'large split cut'],
    ['Holes too tight: XY compensation', 'software/bambu-studio/xy-hole-contour-compensation', 'fit tolerance size accuracy'],
    ['Elephant foot compensation', 'software/bambu-studio/parameter/elephant-foot', 'first layer bulge fit'],
    ['Flow dynamics calibration', 'software/bambu-studio/calibration_pa', 'pressure advance k'],
    ['Flow rate calibration', 'software/bambu-studio/calibration_flow_rate', 'under-extrusion'],
    ['Make your own filament preset', 'bambu-studio/create-filament', 'custom third party']
  ] },
  { topic: 'Printing in color', guides: [
    ['Multi-color printing', 'software/bambu-studio/multi-color-printing', 'multicolor paint painting ams'],
    ['Use the AMS in Bambu Studio', 'software/bambu-studio/use-ams-on-bambu-studio', 'multicolor sync'],
    ['Turn a texture into painted colors', 'software/bambu-studio/texture-to-color', 'multicolor obj'],
    ['Color mixing', 'bambu-studio/color-mixing', 'multicolor blend'],
    ['CMYK lithophanes', 'knowledge-sharing/cmyk-color-lithophane-printing-instructions', 'multicolor photo'],
    ['P1 multi-color printing without the cloud', 'p1/manual/connect-AMS-multi-color-printing', 'multicolor ams local', ['P1']],
    ['Filament grouping for two nozzles', 'software/bambu-studio/manual/dual-nozzles-slicing-filament-grouping', 'multicolor dual', ['H2', 'X2D']],
    ['H2C prime tower purge mode', 'software/bambu-studio/h2c-purge-mode', 'multicolor waste', ['H2']],
    ['A2L purge mode', 'a2l/manual/purge-mode', 'multicolor waste', ['A2L']]
  ] },
  { topic: 'Filament and build plates', guides: [
    ['Beginner\'s guide to filament', 'filament/beginner', 'drying choose'],
    ['PLA', 'filament/pla', 'drying'],
    ['PLA Silk', 'x1/manual/printing-with-silk-filaments', 'shiny'],
    ['PETG', 'filament/petg', 'drying stringing'],
    ['ABS, ASA and PC', 'filament/abs_asa_pc', 'drying warping'],
    ['TPU', 'knowledge-sharing/tpu-printing-guide', 'flexible soft drying stringing'],
    ['TPU on the A1', 'filament-acc/filament/tpu-85a-90a-printing-guide-for-a-series', 'flexible soft', ['A1']],
    ['TPU on the P1 and P2S', 'filament-acc/filament/tpu-85a-90a-printing-guide-for-p-series', 'flexible soft', ['P1', 'P2S']],
    ['Support filament', 'filament/support', 'interface'],
    ['PLA and PETG as supports for each other', 'filament-acc/filament/h2d-pla-and-petg-mutual-support', 'interface'],
    ['Carbon fiber filaments', 'filament/petcf_ppacf', 'cf strong abrasive'],
    ['Using Bambu glue', 'general/how-to-use-bbl-liquid-glue', 'sticking adhesion plate'],
    ['Printing on the Cool Plate', 'x1/manual/printing-on-cool-plate', 'sticking adhesion build plate']
  ] },
  { topic: 'Care and repairs', guides: [
    ['Grease or oil: which goes where', 'filament-acc/acc/lubricant-grease-oil', 'lubricate maintenance'],
    ['Clean the carbon rods', 'general/carbon-rods-clearance', 'maintenance'],
    ['A1 maintenance', 'a1/maintenance/basic-maintenance', 'clean lubricate', ['A1']],
    ['A1 mini maintenance', 'a1-mini/maintenance/period-maintenance', 'clean lubricate', ['A1']],
    ['A1: grease the Y-axis rail', 'a1/maintenance/lubricate-y-axis', 'maintenance lubricate', ['A1']],
    ['A1 hotend replacement', 'a1/maintenance/replace-hotend', 'nozzle swap', ['A1']],
    ['P1 maintenance', 'p1/maintenance/p1p-maintenance', 'clean lubricate', ['P1']],
    ['X1 maintenance', 'x1/maintenance/basic-maintenance', 'clean lubricate', ['X1']],
    ['X1 and P1 belt tension', 'x1/maintenance/belt-tension', 'layer shift noise', ['X1', 'P1']],
    ['X1 hotend replacement', 'x1/maintenance/replace-hotend', 'nozzle swap fan', ['X1']],
    ['P2S maintenance', 'p2s/maintenance/period-maintenance', 'clean lubricate', ['P2S']],
    ['P2S belt tension', 'p2s/maintenance/belt-tension', 'layer shift noise', ['P2S']],
    ['H2D maintenance', 'h2/maintenance/period-maintenance', 'clean lubricate', ['H2']],
    ['H2C maintenance', 'h2c/maintenance/period-maintenance', 'clean lubricate', ['H2']],
    ['H2D belt tension', 'h2/maintenance/belt-tension', 'layer shift noise', ['H2']],
    ['H2D hotend replacement', 'h2/maintenance/replace-hotend', 'nozzle swap', ['H2']]
  ] },
  { topic: 'Errors, network and updates', guides: [
    ['Look up an HMS message', 'hms/home', 'error code warning'],
    ['Look up an error code', 'hms/error-code', 'hms warning'],
    ['Recover after a power cut', 'knowledge-sharing/power-loss-recovery', 'resume'],
    ['Homing or leveling fails', 'x1/troubleshooting/homing-and-leveling-failure', 'bed error', ['X1', 'P1']],
    ['Watch and control the printer from a computer', 'software/bambu-studio/remote-control', 'camera wifi'],
    ['Bambu Handy quick start', 'studio-handy/handy/bambu-handy-quick-start', 'phone app'],
    ['Wi-Fi setup by microSD card', 'p1/manual/p1-sd-card-network-configuration-guide', 'network offline', ['P1', 'A1']],
    ['A1: print from a microSD card', 'a1/manual/how-to-print-from-sd-card', 'offline', ['A1']],
    ['P1: print from a microSD card', 'p1/manual/how-to-print-from-sd-card', 'offline', ['P1']],
    ['A1 and A2L firmware by microSD', 'a1/manual/a1-firmware-update-from-SD-card', 'update offline', ['A1', 'A2L']],
    ['A1 mini firmware by microSD', 'a1-mini/manual/a1-mini-firmware-update-from-SD-card', 'update offline', ['A1']],
    ['P1 firmware by microSD', 'p1/manual/P1-firmware-update-from-SD-card', 'update offline', ['P1']],
    ['X1 firmware by microSD', 'x1/manual/X1-firmware-update-from-SD-card', 'update offline', ['X1']],
    ['P2S and X2D offline firmware', 'p2s/manual/offline-firmware-update', 'update', ['P2S', 'X2D']],
    ['H2, H3C and P3C offline firmware', 'h2d/manual/offline-firmware-update', 'update', ['H2', 'H3C']]
  ] }
];

// Guides that are not about Bambu Lab printers.
var GUIDES = [
  { title: 'Safe 3D printing (NIOSH)', url: 'https://www.cdc.gov/niosh/bulletin/2024/safe-3d-printing.html', topic: 'Safety', source: 'CDC / NIOSH',
    desc: 'Fumes, ventilation and safer habits for makerspaces, schools, libraries and small shops.', tags: 'safety ventilation fumes particles enclosure health kids' },
  { title: 'Prusa Knowledge Base', url: 'https://help.prusa3d.com/', topic: 'Printer manuals', source: 'Prusa Research',
    desc: 'Official guides for Prusa printers, PrusaSlicer, materials, assembly and print problems.', tags: 'prusa mk4 mk3 mini core one prusaslicer troubleshooting official' },
  { title: 'Creality Wiki', url: 'https://wiki.creality.com/', topic: 'Printer manuals', source: 'Creality',
    desc: 'Official Creality wiki: manuals and setup for Ender, K1 and other Creality printers.', tags: 'creality ender k1 cr-10 official manual' },
  { title: 'ELEGOO Wiki', url: 'https://wiki.elegoo.com/', topic: 'Printer manuals', source: 'ELEGOO',
    desc: 'Official ELEGOO wiki: manuals and setup for Neptune, Centauri and resin printers.', tags: 'elegoo neptune centauri saturn mars resin official manual' },
  { title: 'OrcaSlicer Wiki', url: 'https://www.orcaslicer.com/wiki/', topic: 'Slicers', source: 'OrcaSlicer',
    desc: 'Official OrcaSlicer wiki: print settings explained, calibration tools and release notes.', tags: 'orca orcaslicer slicer settings calibration bambu' },
  { title: 'OrcaSlicer Wiki (GitHub)', url: 'https://github.com/SoftFever/OrcaSlicer/wiki', topic: 'Slicers', source: 'GitHub',
    desc: 'The same wiki on GitHub, handy if the main site is slow.', tags: 'orca orcaslicer slicer github' },
  { title: 'Ellis\' Print Tuning Guide', url: 'https://ellis3dp.com/Print-Tuning-Guide/', topic: 'Calibration', source: 'Ellis',
    desc: 'Step-by-step tuning: extruder calibration, pressure advance, retraction, first layer and print defects.', tags: 'calibration tuning pressure advance retraction flow extruder troubleshooting klipper' },
  { title: 'Teaching Tech Calibration Guide', url: 'https://teachingtechyt.github.io/calibration.html', topic: 'Calibration', source: 'Teaching Tech',
    desc: 'A browser calibration tool and guide: frame check, e-steps, flow, temperature, retraction, speed and acceleration.', tags: 'calibration temperature tower e-steps flow retraction acceleration beginner' },
  { title: 'Simplify3D Print Quality Guide', url: 'https://www.simplify3d.com/resources/print-quality-troubleshooting/', topic: 'Troubleshooting', source: 'Simplify3D',
    desc: 'Photos of about 30 common print defects (stringing, warping, under-extrusion, layer shifts) with fixes.', tags: 'troubleshooting stringing warping under-extrusion layer shift defects quality any printer' },
  { title: 'Prusa Print Quality Troubleshooting', url: 'https://help.prusa3d.com/category/print-quality-troubleshooting_225', topic: 'Troubleshooting', source: 'Prusa Research',
    desc: 'One article per print problem. Most of the advice works on any printer.', tags: 'troubleshooting warping stringing layer shift first layer sticking defects any printer' },
  { title: 'Fix warping', url: 'https://help.prusa3d.com/article/warping_2011', topic: 'Troubleshooting', source: 'Prusa Research',
    desc: 'Why corners lift off the plate and what to do about it.', tags: 'warping corners sticking adhesion' },
  { title: 'Fix stringing', url: 'https://help.prusa3d.com/article/stringing-and-oozing_1805', topic: 'Troubleshooting', source: 'Prusa Research',
    desc: 'Why thin hairs appear between parts of a print and how to stop them.', tags: 'stringing oozing retraction' },
  { title: 'Filament Material Guide', url: 'https://help.prusa3d.com/filament-material-guide', topic: 'Filament', source: 'Prusa Research',
    desc: 'Compare filament materials side by side.', tags: 'filament pla petg asa abs tpu temperature material' },
  { title: 'Klipper Documentation', url: 'https://www.klipper3d.org/', topic: 'Firmware & control', source: 'Klipper',
    desc: 'Install, configure and tune Klipper: bed leveling, pressure advance, resonance compensation.', tags: 'klipper firmware config pressure advance input shaper bed leveling' },
  { title: 'Mainsail Docs', url: 'https://docs.mainsail.xyz/', topic: 'Firmware & control', source: 'Mainsail',
    desc: 'Set up and use the Mainsail web interface for Klipper printers.', tags: 'mainsail klipper web interface setup' },
  { title: 'OctoPrint Documentation', url: 'https://docs.octoprint.org/', topic: 'Firmware & control', source: 'OctoPrint',
    desc: 'Docs for the OctoPrint web interface: features, plugins and events.', tags: 'octoprint raspberry pi remote monitoring plugins' },
  { title: 'Voron Documentation', url: 'https://docs.vorondesign.com/', topic: 'Build your own', source: 'Voron Design',
    desc: 'Build, wiring, software and tuning docs for Voron printers, plus community guides.', tags: 'voron diy build corexy enclosed wiring' }
];
