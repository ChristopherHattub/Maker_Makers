# Sunglasses Maker (slot 154)

`programs/sunglasses-maker.html`. Second version, see [wearables-v2.md](wearables-v2.md) for the shared files and checks.

**Status:** unprinted. For fun only: tinted plastic does not block UV.

- **Styles:** 20 looks, then rows for colours, lens shape (12), frame (5), lens filling (8), topper (15, including your own word), and arms (8).
- **Pieces:** three flat prints, no supports: the front on its back and the two arms on their outer sides. The page shows them assembled; `printMeshes` lays them flat.
- **Hinge:** the front has two springy prongs with cone bumps on each side. The arm ends in a block with a teardrop hole. Push the block between the prongs until it clicks. This replaces the print-in-place pin of version one, which made the frame print upside down on its brow.
- **`fit.mjs`:** at every tested thickness and gap the arm swings from folded to open without touching, with at least 0.2 mm of room, and stops about 9 degrees past straight. The room between the arms is about 147 mm at the default sizes.

Unproven: the snap (stiff or loose: change "Hinge gap" and "Snap"), how long the prongs last in PLA, and the comfort of the nose gap.
