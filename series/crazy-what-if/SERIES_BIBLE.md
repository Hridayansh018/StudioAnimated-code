# Series Bible: crazy-what-if

> The full series rules live in `projects/crazy-what-if/AGENTS.md`, `projects/crazy-what-if/STYLE_REFERENCE.md` and the skill `projects/crazy-what-if/.claude/skills/crazy-what-if-script/SKILL.md`. This file is the short summary the pipeline reads.

## 1. Series Identity & Audience
- **Format:** 16:9 (1920x1080), 8–12 min | **Language:** en (hi optional) | Optional 9:16 Shorts cut per episode.
- **Audience:** Gen Z and young millennial gamers and pop-culture fans (about 14–28).
- **Premise:** "What if you were born as {iconic character}?" The viewer lives the whole canon life in the second person, present tense, chapter by chapter, driven by the things the character **does**.
- **Tone & Pacing:** Prologue plus 9 Roman-numeral chapters. Short punchy sentences, deadpan irony over spectacle, tragedy played straight. A light beat about every 60–90 words outside dark beats.
- **Narrator Voice & Humour:** a funny, slightly chaotic older-sibling narrator who knows all the lore and is roasting *you* (the character) affectionately. Never joke over death or grief beats (`docs/stages/S03_SCRIPT.md`).
- **Hook Formula:** a 10–20 s cold open listing the 3 most extreme things **you will do** in this life, plus a twist about who or what finally ends you. Then a hard cut to the cradle: you are a baby and **none of your iconic things exist yet** (no mask, no blades, no hat).

## 2. Visual & Character Continuity Rules
- **Limb & Movement Philosophy:** follow `visuals.md` (`ArticulatedArm`, `ArticulatedLeg`, sculpted hands, 6-layer eyes, cel+gradient shading, rim light).
- **Series look tuning (`STYLE_REFERENCE.md` §6):** thick near-black outlines, flat 2-tone cel shading; **kids drawn chibi** (head about 1:2.5–3), **adults semi-realistic adult-cartoon** with small narrow eyes; medium bust framing in the lower-left or centre; paper-prop overlays (newspapers, lists, stamps, polaroids, maps) carry exposition, muted desaturated backgrounds with one hot accent colour per scene.
- **Canonical Fidelity (hard gate):** exact canon face, scars (correct side), masks, outfits, weapons and relative `heightScale`, across every age stage shown. It is locked per stage in each episode's `CANON_LOOK.md` and must pass `projects/crazy-what-if/tools/canon_check.py` before still-QA approval. Canon identity beats style; iconic items never appear before canon gives them.
- **Series devices:** white callout labels with arrows, paper-prop overlays, maps, an age/year counter, timelapse growth and the "Inventory" HUD. **No titles on screen**: no chapter cards, channel name or watermark (`STYLE_REFERENCE.md` §11).

## 3. Audio & Mix Profile
- **Voice ID:** set in each episode's `vo_config.json`. A young-sounding, dry, expressive storyteller, not a movie-trailer voice.
- **Pace:** about 165 wpm (`video.json` `"wpm": 165`, `"section_words": minutes × 16.5`).
- **Music direction (owner decision):** **medium beats, not too strong, not too calm.** A steady 90–110 BPM groove (soft kick, light snare/claps, hats, bass, one era-flavoured lead) about 12–14 dB under the voice. Dark beats are filtered, never silent; chapter changes ride a short whoosh into the next cue. No EDM drops, 808 slams or beatless ambient.
- **SFX & Music Policy:** real recorded SFX aligned to impact frames, plus paper, stamp and marker SFX on overlays. Original or licensed music only (never the game's soundtrack), one groove per chapter via `section_music`, `duck_db -12` (-14 LUFS master). Chapter-change whoosh SFX go in `series/crazy-what-if/sfx/` (still to be sourced).
- **Captions:** long-form uses uploaded SRT tracks (en, hi and more), not burned in. Shorts are burned in.
