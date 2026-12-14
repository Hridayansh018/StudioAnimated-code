# The Loreline 2.5D look

These rules come from our style study of flat motion-comic channels (`projects/leon-borninlore-ref/STYLE_STUDY.md`). They are rebuilt in our own code, and no artwork is traced or reused.

**L1 — Flat vector night (or day) worlds.** Use clean shapes and muted, slightly desaturated slate palettes: walls in dusty blues, greens and plums, and accents in dulled reds and yellows. Avoid pure black: the darkest set colour is about `#0a0e17`.

**L2 — Cel shading on sets.** Every set surface uses `L.toon(col)`: three flat bands (shadow, base, lit) picked by the light. Wet surfaces add `sheen`. Don't use glossy PBR plastics.

**L3 — Characters are 2D.** Characters come from the canvas rig: cel faces, ink lines and a rim light. They sit on cards in the 3D set, and never get a 3D shader.

**L4 — Ink.** Freestyle draws a 2.4 px line on the set at 1080p and a 1.2 px line on far buildings. Characters keep their own lines. Beams, glass, text, sky and decals get no ink.

**L5 — Detail density.** Sets have story-specific detail at three scales:
- **Big:** buildings, vehicles, terrain.
- **Medium:** doors, awnings, signs, windows with interiors behind glass, lamps.
- **Small:** bollards, hydrants, bins, drains, manholes, puddles, paving joints, litter.

Lit windows show rooms (back wall, shelves, goods), never flat colour blocks.

**L6 — Light pools.** Every lamp makes a hard-ish pool on the ground, plus a cone in haze. Shop windows spill warm light onto the pavement.

**L7 — Haze and depth.** Use world volume at density 0.006–0.01. Far layers are lower in contrast and bluer, and there is a sky gradient behind the far silhouettes.

**L8 — Grade.** In `make.py comp`, apply a soft glow on the brights, a vignette (PI/4.5) and fine grain. Captions and the Loreline mark go on top, ungraded.

**L9 — Text in the world.** Signs, labels and posters use our own names and words, never real brands, and never another channel's mark. Canon costume emblems follow `docs/CANON_LIKENESS.md` L7: simplified shapes with no lettering, and never a franchise or studio logo.
