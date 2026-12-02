# Infinity cube hinge search

Solver used to find a hinge layout for the Hanukkah infinity cube (slot not yet assigned). No published layout was found, so this derives one.

Model: eight cubes in a 2x2x2 block form a ring (a Hamiltonian cycle of the cube graph). Each ring neighbour pair gets a hinge along one of the four edges of their shared face. Joint angles are multiples of 90 degrees. A state is valid when the ring closes and no two cubes share a cell.

1. `node search.mjs` tries all 6 rings x 4^8 hinge placements (131,316 layouts) and writes `results.json`.
2. `node make-lib.mjs` writes `lib.mjs` from search.mjs; `node rank.mjs` writes `top.json`.
3. `node verify-motion.mjs 408` replays each move with continuous angles (two joints moving together, ring closure solved numerically, box-box collision at 97% size) and writes `cont.json`.
4. `node candidate.mjs` prints the chosen layout and each joint's angle range.

Result: 408 layouts fold at all; 24 reach 33 states with every move continuous and collision-free, including a second compact 2x2x2 state. Chosen: ring 000 100 110 010 011 111 101 001, hinge choice index 40332 of cycle 0 (all hinges on outer seams, none sharing an axis). Joint range is -90 to +180 degrees.

Not yet checked: the printed knuckle geometry (bulges, clearances) against the other cubes.

## Shape check

The layout used in `programs/infinity-cube.html` is cycle 0, index 40332 (`node candidate.mjs` after changing `m0`). `moves.mjs` lists the checked moves (`moves.json`), and `node verify-shapes.mjs run moves.json` folds the real printed shapes through them (about 3 minutes). `lib.mjs` is generated: run `node make-lib.mjs` first.
