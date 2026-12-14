# The Loreline 2.5D look

These rules come from our style study of flat motion-comic channels (`projects/leon-borninlore-ref/STYLE_STUDY.md`). They are rebuilt in our own code, and no artwork is traced or reused.

**L1 — Flat vector night (or day) worlds.** Use clean shapes and muted, slightly desaturated slate palettes: walls in dusty blues, greens and plums, and accents in dulled reds and yellows. Avoid pure black: the darkest set colour is about `#0a0e17`.

**L2 — Cel shading on sets.** Set surfaces are flat fills with one hard shadow band on the side away from the key light (`block()`, `shopfront()` in `src/10_sets.js`), plus soft gradients for sky, ground and glows. No photo textures, no glossy rendering.

**L3 — Characters are 2D.** Characters come from the canvas rig: cel faces, ink lines and a rim light. They are drawn on the ground plane of the set (depth 1) and tinted by the set's light with `litLayer` + `actorLight`.

**L4 — Ink.** Near set shapes get a 2.4 px ink line at 1080p, far shapes 1.2 px or none. Characters keep their own lines. Beams, glass, text, sky and decals get no ink.

**L5 — Detail density.** Sets have story-specific detail at three scales:
- **Big:** buildings, vehicles, terrain.
- **Medium:** doors, awnings, signs, windows with interiors behind glass, lamps.
- **Small:** bollards, hydrants, bins, drains, manholes, puddles, paving joints, litter.

Lit windows show rooms (back wall, shelves, goods), never flat colour blocks.

**L6 — Light pools.** Every lamp makes a hard-ish pool on the ground, plus a cone in haze. Shop windows spill warm light onto the pavement.

**L7 — Haze and depth.** Set `haze: { col, amt }` (amt 0.25–0.4) so far layers sink into the air colour. Far layers are lower in contrast and bluer, and there is a sky gradient behind the far silhouettes.

**L8 — Grade.** `finish()` in `src/99_main.js` adds the fixed paper tooth, a lens vignette and the fades; scenes may add `vignette()` for mood. Captions and the Loreline mark go on top, ungraded.

**L9 — Text in the world.** Signs, labels and posters use our own names and words, never real brands, and never another channel's mark. Canon costume emblems follow `docs/CANON_LIKENESS.md` L7: simplified shapes with no lettering, and never a franchise or studio logo.
