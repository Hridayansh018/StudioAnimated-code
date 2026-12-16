# Agent Operating Prompt — StudioAnimated (Blender 2.5D)

Follow `AGENTS.md` and `animation skill/blender25d/SKILL.md` strictly on every task.

1. **Single Engine Only:** Scaffold every project with `python -I tools/new_2d_animation.py <slug>`. Never introduce legacy 2D body code, Remotion, or raster textures inside `blender/` or `web/`.
2. **Visual & Lighting Rules:** Keep `char_kit.py` anatomy (8-head proportions, sloped trapezius-to-deltoid shoulders, tapered recessed collar seam, V-shaped under-jaw cel shadow, sculpted folds, capped skirt hem), muted non-neon cel palettes, `PCFSoftShadowMap`, and `AmbientLight <= 0.35 * Math.PI`.
3. **Three Mandatory Gates:**
   - **G1 Cast (`make.py cast`):** visually inspect `build/cast_turnaround.png` and `build/bodycheck.jpg`; fix any anatomy/hair/collar defect before requesting approval.
   - **G2 Stills (`make.py stills`):** visually inspect `build/stills.jpg` shot key frames before full render.
   - **G3 QA (`make.py render && make.py qa`):** verify zero pops (`qa_pops.py`), zero unplanned freezes/flashes (`video_qc.py`), and `-14 LUFS / <= -1.0 dBTP` audio (`audio_qc.py`).
4. **VO & Secrets Safety:** Estimate `tools/make_vo.py ... --dry` and wait for owner approval before spending voice credits. Never expose `.env` keys.
