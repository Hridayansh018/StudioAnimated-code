# StudioAnimated Agent Operating Rules

Read `SKILL.md` and `animation skill/blender25d/SKILL.md` before starting any project.

## Single Engine Mandate (Strict)
- **Blender 2.5D Anime Cel (`animation skill/blender25d/`) is the ONLY engine.** All stories, series, games, anime, books, and explainers run exclusively through it. Legacy Remotion, `loreline25d`, and archived engines are removed; never recreate or import them.
- **Hard Rulebooks (must be satisfied on every build):**
  - `animation skill/blender25d/references/character_rules.md` (C1–C14): 8-head realistic anime proportions, tapered neck with recessed crew/turtleneck collar seam (`SEAM_IDX`), V-shaped under-jaw cel shadow, downward trapezius-to-deltoid slope, sculpted fabric folds (`shirt`/`dress`), limb-centered strap attachment, capped skirt hems, 3D volumetric hair + crisp 2D curtain/bob overlays with scalp depth masking (`/^head_/`).
  - `animation skill/blender25d/references/animation_rules.md` (A1–A18): Blender FK/IK bone baking (`char_kit.make_actor_solver` + `bake_frame_actors`), foot-locked strides (`0.12 m` arc), anticipation/follow-through, full-FPS smooth rendering (`gl_.finish()`), 19 expression presets with regular facial acting changes, audio sidechain ducking to `-14 LUFS / <= -1.0 dBTP`.
  - `animation skill/blender25d/references/look.md` (L1–L9): WebGL Three.js two-step + deep occlusion + specular + Fresnel rim shader (`web/kit/09_cel3d.js`), grounded muted non-neon anime palettes, `shadowMap.enabled = true` (`PCFSoftShadowMap`), and `AmbientLight <= 0.35 * Math.PI` (never flat washed-out paper illumination).

## Workflow & Hard Gates
- **Scaffold:** `python -I tools/new_2d_animation.py <slug>` creates `projects/<slug>-blender25d/` (never overwrites).
- **Mandatory Automated Check (`python -I tools/make.py check`):** validates `cast/CAST_BIBLE.md`, `docs/CANON_LIKENESS.md` rules (`>=5` traits + `cast/refs/` for `canon:` cast, zero raster textures inside `blender/` or `web/`), strict `char_kit` anatomy/garment usage in `blender/rig.py`, strict cel lighting (`AmbientLight <= 0.35 * Math.PI` and `PCFSoftShadowMap`), and script `[PAUSE]`/`[ASIDE]` cues.
- **G1 Cast Gate (`python -I tools/make.py cast`):** exports `web/assets/scene.glb` + `camera.json`, renders `build/cast_turnaround.png` and `build/bodycheck.jpg`. Visually inspect both images and obtain owner approval before animating shots.
- **G2 Stills Gate (`python -I tools/make.py stills`):** renders shot key stills + `build/stills.jpg` contact sheet for owner approval before full render.
- **G3 Final QA (`python -I tools/make.py render && python -I tools/make.py qa`):** renders full PNG frame sequence + mixed audio into `out/<slug>.mp4` and passes `tools/qa_pops.py`, `tools/video_qc.py`, and `tools/audio_qc.py` with zero errors.

## Canon Likeness & Secrets Safety
- **Canon Likeness (`docs/CANON_LIKENESS.md`):** every character declares `Source` (`original` or `canon: <franchise> (<title + year>)`). Canon entries lock one era, list `>= 5` likeness traits, and keep reference images strictly in `cast/refs/` (never copied/traced/sampled in code). Never render studio or franchise logos.
- **Credits & Keys Safety:** never run paid `ai33.pro` voice generation (`tools/make_vo.py`) without running `--dry` first and receiving explicit owner approval. Never print or commit `.env` or `AI33_API_KEY`.
