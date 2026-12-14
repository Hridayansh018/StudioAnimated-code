---
name: studio-animated
description: StudioAnimated makes Loreline 2.5D story videos (games, anime, films, books, original stories) with one engine, animation skill/loreline25d. Code-drawn cel characters on a human-proportioned rig act in flat layered sets with a parallax camera, plus narration with comic pauses, music and SFX, and picture and loudness QA.
---

# StudioAnimated

There is one engine: **[animation skill/loreline25d/SKILL.md](animation%20skill/loreline25d/SKILL.md)**. Read it, then its hard rules:
- [character_rules.md](animation%20skill/loreline25d/references/character_rules.md) (C1–C12)
- [animation_rules.md](animation%20skill/loreline25d/references/animation_rules.md) (A1–A18)
- [look.md](animation%20skill/loreline25d/references/look.md) (L1–L9)
- [docs/CANON_LIKENESS.md](docs/CANON_LIKENESS.md) (canon characters, drawn by our code)
- [docs/stages/S03_SCRIPT.md](docs/stages/S03_SCRIPT.md) (the Loreline narration voice: funny, with real pauses and asides)

```
python -I tools/new_2d_animation.py <slug>                 # -> projects/<slug>-loreline25d/
cd projects/<slug>-loreline25d
python -I tools/make.py check                              # tools, cast bible, likeness, script style
python -I tools/make.py cast                               # G1: cast sheets + body lab + sweeps  -> owner approves
python -I tools/make.py stills                             # G2: 3 frames per shot                -> owner approves
python -I tools/make.py all                                # audio -> render -> qa (G3: clean)
```

Shared tools at the repo root: `tools/make_vo.py` (voice-over: `--dry` and the owner's approval before any credits), `tools/video_qc.py` (picture QC), `tools/audio_qc.py` (loudness), `tools/new_2d_animation.py` (scaffolder).

Never: external AI image generators, traced or pasted official art, franchise logos, printing or committing `.env`, spending voice credits without approval.

Old engines are archived in `archive/engines/` (cinematic, storybook, blender25d) and `archive/remotion/`. The Remotion kit in `template/` is kept only to maintain existing Remotion episodes (see AGENTS.md).
