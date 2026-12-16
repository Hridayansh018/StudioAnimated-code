# StudioAnimated

Procedural 2.5D Anime Cel video production studio powered by Blender + Three.js (`animation skill/blender25d/`).

## Stack
- **3D Anatomy, Garment Folds & Motion (Blender 4.2+ / 5.x):** `blender/char_kit.py` builds 8-head rigs, sculpted shirt/dress folds, recessed collar seams, under-jaw cel shadows, capped skirt hems, 3D hair, and FK/IK baked bone animations exported to GLB + camera JSON (`blender/export.py`).
- **2.5D Cel Renderer & 2D Face Engine (Three.js + Canvas2D + Playwright Chromium):** `web/kit/09_cel3d.js` renders crisp OutlineEffect ink + two-step deep cel shading + directional shadows over parallax 2D backdrops (`web/kit/10_sky25d.js`) and dynamic 2D face/bangs overlays (`web/kit/06_face.js` + `web/cast.js`).
- **Voice, Music & QC:** optional narration via `tools/make_vo.py`, procedural score/SFX via `audio/audio.py` + sidechain mix in `tools/make.py audio`, and automated pop/freeze/loudness checks via `tools/qa_pops.py`, `tools/video_qc.py`, and `tools/audio_qc.py`.

## Quick Start
```bash
python -I tools/new_2d_animation.py my-story
cd projects/my-story-blender25d
python -I tools/make.py check
python -I tools/make.py cast      # Gate G1: inspect build/cast_turnaround.png & build/bodycheck.jpg
python -I tools/make.py stills    # Gate G2: inspect build/stills.jpg
python -I tools/make.py all       # Full render + audio + Gate G3 QA -> out/my-story-blender25d.mp4
```

See [AGENTS.md](AGENTS.md) and [SETUP.md](SETUP.md) for prerequisites and strict rules.
