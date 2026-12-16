# Look, Lighting, Cel Shading & 2.5D Environment Rules (Blender 2.5D)

**L1 — Grounded Anime Daylight / Mood Palettes (No Neon Paper Blowout):**
- Avoid glaring, over-saturated, or washed-out pastel paper colours on skies, water, sand, skin, and outfits.
- Use rich, cinematic anime colour grading with clear value separation between background (`sky`, `far terrain`, `ground`) and foreground characters (`MAT` + `CAST.pal`).

**L2 — Mandatory True Cel Shadows (Anti-Flat-Paper Rule):**
- High ambient light that washes out shadow planes is **strictly forbidden**.
- `AmbientLight` intensity MUST be `<= 0.30 * Math.PI` (recommended `0.24–0.28 * Math.PI` cool sky fill) paired with a strong key `DirectionalLight` (`>= 0.90 * Math.PI`, recommended `1.00–1.05 * Math.PI`).
- `renderer.shadowMap.enabled` MUST be `true` (`THREE.PCFSoftShadowMap`, `>= 2048x2048` shadow map tracking the camera target) with `castShadow = true` on characters/props (`false` only on `FLOOR` and depth-only `HEAD_MASK`) and `receiveShadow = true` on all visible meshes including `FLOOR`.
- `make.py check` fails automatically if ambient light exceeds `0.35 * Math.PI` or `shadowMap.enabled` is disabled.

**L3 — Two-Step + Deep Occlusion + Highlight Cel Shader (`09_cel3d.js`):**
- Every visible character/prop material uses `paintCel(base, sh, { outline, rimK, hiK })`:
  - Primary cel terminator at `smoothstep(0.46, 0.51, lit)` separating `uBase` from `uSh`.
  - Deep crease/self-shadow occlusion band `uDeep = uSh * 0.80` at `smoothstep(0.28, 0.33, lit)`.
  - Crisp anime specular highlight band (`uHi`) on hair, leather, metal, and garment fold crests.
  - Subtle rim highlight (`uRim`) along shadow edges (`rimK` 0.08–0.18).

**L4 — Camera-Distance-Scaled Ink Outlines:**
- Outlines use warm charcoal ink (`#181416`, never pure `#000000`) scaled smoothly by closest actor camera distance: `clamp(0.0024 * minDist, 0.0016, 0.0055)`.
- Ground plane (`FLOOR`), sky, clouds, beams, and depth masks have no outline.

**L5 — Seamless 2.5D Backdrop & Ground Match (`10_sky25d.js`):**
- Every environment renders layered 2D sky gradients, cel sun/moon halo, drifting parallax clouds, distant terrain silhouettes, optional water/surf, and a ground horizon fill whose hex colour matches `FLOOR` base colour 1:1 (so the 3D ground plane blends seamlessly into the 2D horizon with zero grid lines).

**L6 — Grounding Shadows:** Pair real `PCFSoftShadowMap` character shadows on `FLOOR` with a subtle low-opacity contact shadow oval (`opacity ~ 0.28–0.35`) directly beneath each actor's root.

**L7 — Story-Specific Props:** Build environment landmarks (trees, furniture, architecture, props) in 3D with `paintCel` materials and `OutlineEffect` so characters and set props share identical ink weight and shadow direction.

**L8 — Film Polish:** End fades (`fade`) cover only explicit opening/closing transitions. Opening frames (`f_0001`) must never be black unless explicitly configured for a cold fade-in.

**L9 — Zero Franchise/Studio Logos:** Never render official logos, watermarks, or copyrighted textures on screen or in thumbnails; use simplified custom shapes without lettering for in-world insignia.
