---
name: studioanimated-animation
description: Route every new story, series, or explainer video through the single Blender 2.5D Anime Cel engine.
---

# StudioAnimated — Engine Routing

**One engine:** every video project uses **`animation skill/blender25d/SKILL.md`**.

Before writing code, read:
- `animation skill/blender25d/SKILL.md`
- `animation skill/blender25d/references/character_rules.md` (C1–C14)
- `animation skill/blender25d/references/animation_rules.md` (A1–A18)
- `animation skill/blender25d/references/look.md` (L1–L9)
- `docs/CANON_LIKENESS.md`
- `docs/stages/S03_SCRIPT.md`

Scaffold every new project with:
```bash
python -I tools/new_2d_animation.py <slug>
```
Run `python -I tools/make.py check | cast | stills | audio | render | qa | all` inside `projects/<slug>-blender25d/`.
