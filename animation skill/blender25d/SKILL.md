---
name: blender25d
description: The single StudioAnimated engine. Makes Blender 2.5D cel-shaded anime story videos. Blender builds 8-head human-proportioned characters with sculpted clothing folds, IK/motion, hair shells, and 3D props/camera baked to GLB; Three.js renders crisp two-step + deep occlusion + highlight cel shading, real cast shadows, distance-scaled ink outlines, and layered 2.5D sky/terrain parallax with the 2D anime face kit projected seamlessly onto the 3D head. Holds the strict anatomy, cloth-creation, lighting, likeness, and G1/G2/G3 QA gates.
---

# Blender 2.5D Anime Cel Engine

This is the **only** engine in StudioAnimated. All old engines (2D canvas limbs, card-plane Blender, cinematic, storybook, Remotion TSX) are removed.

**Core Principle ("Blender for Motion & Form, 2D Anime Cel for Look"):**
- **Blender (`blender/char_kit.py`, `blender/rig.py`, `blender/export.py`):** Builds 8-head human-proportioned skeletons, sculpted anatomical torsos/limbs/hands, **sculpted fabric tension folds & pleats** (never raw smooth tubes), tapered neck-jaw joins with under-jaw shadow rings and closed seam collars, close-fitting sculpted 3D hair, 3D sets/props, and keyframed motion/camera exported to `web/assets/scene.glb` + `web/assets/camera.json`.
- **Three.js + 2D Canvas (`web/kit/09_cel3d.js`, `10_sky25d.js`, `06_face.js`, `web/cast.js`):** Renders crisp 2-tone + deep-crease + specular cel shading (`AmbientLight <= 0.30 * PI`, `PCFSoftShadowMap` shadows enabled, never bright washed-out flat colors), distance-scaled ink outlines, layered 2.5D atmospheric backdrops synced 1:1 with `FLOOR`, and the 19-expression 2D face kit projected onto the `HEAD_MASK` occluder at exact `0.0` head offset.

Read all hard rules before editing any project:
- [references/character_rules.md](references/character_rules.md) (C1–C14: proportions, neck/collar/shoulders, sculpted limbs, garment folds, hair-face fusion)
- [references/look.md](references/look.md) (L1–L9: grounded anime palettes, mandatory shadows, 2.5D sky/ground sync, ink, zero logos)
- [references/animation_rules.md](references/animation_rules.md) (A1–A18: beats, motion quality, planted walks, G1/G2/G3 approval gates)
- [docs/CANON_LIKENESS.md](../../docs/CANON_LIKENESS.md) (L1–L7: canon likeness drawn in code)
- [docs/stages/S03_SCRIPT.md](../../docs/stages/S03_SCRIPT.md) (narration voice, `[PAUSE]` and `[ASIDE]` density)

## Start a New Project
```bash
python -I tools/new_2d_animation.py <slug>    # -> projects/<slug>-blender25d/
cd projects/<slug>-blender25d
python -I tools/make.py check                  # tools, bible, likeness, no-raster, strict Blender 2.5D style lint, script
python -I tools/make.py cast                   # G1: Blender export + 6-view turnaround + bodycheck + pop sweep -> owner approves
python -I tools/make.py stills                 # G2: shot stills sheet -> owner approves
python -I tools/make.py all                    # audio -> render -> qa (G3: clean)
```

## Project Layout
| Path | Role |
|---|---|
| `cast/CAST_BIBLE.md` | Single source of truth for every character (`Source`, locked `Era`, `>=5` traits, `Marks` with LEFT/RIGHT, `Never`, exact hexes) |
| `cast/refs/` | Visual references for canon characters only (never read by build steps or traced) |
| `blender/char_kit.py` | Reusable 8-head armature, torso/collar/under-jaw shadow, trap-deltoid slope, sculpted arm/leg/strap, cloth fold, hair & hand builders |
| `blender/rig.py` | Episode character definitions (calling `char_kit`), set props, poses/walks, expressions & camera animation |
| `blender/export.py` | Bakes `rig.py` and exports `web/assets/scene.glb` + `web/assets/camera.json` |
| `web/kit/00..06` | Math, ink, shapes, and 2D anime face kit (`cos(yaw) < -0.08` cutoff, `jawEdge` scalp masking) |
| `web/kit/09_cel3d.js` | Shared Three.js cel shader, `PCFSoftShadowMap` sun shadows, `OutlineEffect`, `HEAD_MASK`, `renderFrame` pipeline |
| `web/kit/10_sky25d.js` | Layered 2.5D sky, sun/moon, clouds, far silhouettes, ocean/horizon, and ground color synced to `FLOOR` |
| `web/cast.js` | Character 2D face palettes & hairlines synced 1:1 with `MAT` hexes |
| `web/index.html` | Viewer / frame renderer entry point |
| `web/render.mjs` & `web/bodycheck.mjs` | Headless Chromium frame, still, 6-view turnaround, and 4-pose anatomy check renderers |
| `beats.json` | Title, duration, fps, shot cut timestamps, fades, cue timing |
| `audio/audio.py` & `vo_config.json` | Procedural music/SFX + optional ai33 VO config |
| `tools/make.py` & `tools/qa_pops.py` | Pipeline driver, strict Blender 2.5D style checker, and pop/QC gates |
