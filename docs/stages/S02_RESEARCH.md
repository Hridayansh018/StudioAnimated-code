# S02 · Story & Canonical Lore Research

> **MUST (read every time)**
> - Research the source story, game, anime, or folklore in full **before** writing the script or drawing characters.
> - Every character's **exact canonical appearance, height, scars, masks, weapons, and outfits** must be logged in `VISUAL_FACTS.md` so Stage 5 (`src/figures.tsx`) renders them faithfully—never generic look-alikes.
> - Run `python -I tools/gate.py research projects/<series>/<episode>` until PASS.

## Required Files in `projects/<series>/<episode>/`
1. **`CANON_FACTS.md`** — Verified story rules, timeline, locations, powers, and key events (≥ 10 checked facts for short videos, ≥ 25 for long-form).
2. **`VISUAL_FACTS.md`** — Canonical visual notes for every character and location:
   - Exact face shape, skin tone, hair style/color, facial hair (mustache/beard/stubble).
   - **Exact side-accurate scars, tattoos, masks, helmets, hoods, or prosthetics** (e.g., scar over left vs. right eye, skull balaclava, armored visor, hooded cloak).
   - **Relative height & physique** (e.g., `1.28x` towering armored Spartan vs. `1.00x` average soldier vs. `0.70x` child).
   - Iconic outfit colors/layers per story phase.
3. **`source_notes.md`** — Character name glossary, pronunciation notes for TTS, and content guardrails.
4. **`OUTLINE.md`** — Section-by-section beats (`**§N. Title** (~W words)`) and a **PLANT → PAYOFF ledger** (≥ 3 payoffs for Shorts, ≥ 5 for long-form).
