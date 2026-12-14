---
name: studio-animated-12stage
description: 12-stage autonomous Remotion 2D/2.5D animated video production pipeline supporting English and Hindi (Devanagari) in 9:16 or 16:9, using code-rendered canonical character rigs, Born-in-Lore limb kinematics, rich VFX overlays, and optional ai33.pro voiceover + SFX/music mixing.
---

# StudioAnimated · Dual-Engine Video Production Workspace

Supports two cleanly separated code-rendered animation engines (no external AI image generators):

1. **Primary 2D Animation Engine (`animation skill/`) — Default for 2D Animations:**
   - **2D Cel-Shaded / Hand-Drawn Canvas (`animation skill/cinematic/`):** See [animation skill/cinematic/SKILL.md](animation%20skill/cinematic/SKILL.md) (tapered ink lines, cel shading, painted backgrounds, Playwright + FFmpeg, self-contained HTML + MP4).
   - **WebGL Storybook & Explainers (`animation skill/animation/`):** See [animation skill/animation/SKILL.md](animation%20skill/animation/SKILL.md).
   - **Scaffold on Windows/macOS/Linux:** `python -I tools/new_2d_animation.py <slug> --skill cinematic|animation` (writes to `projects/<slug>-<skill>/`).
2. **12-Stage Remotion Engine (`template/` + `tools/gate.py`):**
   - Turns a **topic, series context, script, or voiceover+SRT** into a finished animated MP4 (`9:16` `1080×1920` or `16:9` `1920×1080`, `30 FPS`) rendered via **Remotion + React + SVG/Canvas** (`template/`) with `ai33.pro` voiceover + SFX/music mixing (`tools/make_vo.py`, `tools/mix_audio.py`, `tools/render_sections.py`).

---

## Core Visual & Character Law (READ EVERY TIME)

1. **Limb & Movement Philosophy (`visuals.md`):**
   - All characters use **multi-segment tapered anatomical limbs** (`ArticulatedArm`, `ArticulatedLeg`), seamless elbow/knee caps, sculpted hands (`open`, `grip`, `relaxed`), **6-layer expressive eyes** (double lid, lash, shaded sclera, gradient iris, dilating/contracting pupil, dual catchlights, gaze tracking, blinks), and **3-value cel+gradient shading** with directional rim light.
   - **Never** draw stick figures, wireframes, uniform-width tube arms, or unshaded flat boxes.
2. **Canonical Story Fidelity (CRITICAL):**
   - **Never reuse a previous video's generic face, height, or outfit.** Every character MUST be drawn in the episode's cast file under `template/src/episodes/<episode>/` (built on the shared limbs in `template/src/figures.tsx`) to match their **exact canonical appearance in the provided story/context** (`VISUAL_FACTS.md` + `cast_bible.md`):
     - Exact facial bone structure, skin tone, hair, facial hair/stubble, scars (exact side!), masks/helmets/hoods, and iconic clothing/weapons. *(Like how CJ, John Marston, Ghost, Master Chief, or Ezio Auditore look unmistakably faithful to their games/stories while sharing the Born-in-Lore limb and shading philosophy.)*
   - **Per-Character Height & Build:** Define `heightScale` and `build` in `cast_bible.md` and render characters at true relative heights whenever they share a frame.
3. **Visual Effects Toolkit (`template/src/vfx.tsx` + `src/kit.tsx`):**
   - Use story-driven VFX overlays intentionally: `FlashPop`, `NegativeImpactFrame`, `getShake`, `ChromaticSplit`, `ShockwaveRing`, `ScreenCrack`, `VhsGlitch`, `RewindOverlay`, `GlitchRewind`, `ObjectPopup`, `EmotionBadge`, `HudStatusCard`, `SplitPanelDivider`, `LetterboxBars`, `WhipWipe`, `getHeartbeatScale`, `SpeedLines`, `WaterSplash`, `DivineBloom`.

4. **Universal Character Kit (every project):**
   - Characters are built **inside each project** (`template/src/episodes/<episode>/`) and expose the face hook `faceRender` (`src/acting.tsx`).
   - Faces act from expression tracks (`acting(...)`), fed by the script's `[FACE: emotion]` cues, with 19 strong, blendable emotions and automatic blinks, eye darts and brow flicks.
   - Characters are lit with `charLight(tone, side)` (`src/lighting.tsx`).
   - Each main character gets an `EmotionSheet` at Stage 08. See `AGENTS.md` rule 11.

---

## Context Hierarchy (Where Series & Story Context Live)

1. **Global Engine Rules:** `AGENTS.md` + `SKILL.md` + `visuals.md` + `docs/stages/S01..S12`.
2. **Series Context (`series/<series>/`):**
   - `SERIES_BIBLE.md` (tone, pacing, hook formula, target language, format, recurring visual/audio rules)
   - `cast_shared/`, `sfx/`, `music/`
3. **Episode Context (`projects/<series>/<episode>/`, created by `tools/new_project.py`):**
   - `video.json`, `topic.json`, `CANON_FACTS.md`, `VISUAL_FACTS.md`, `source_notes.md`, `OUTLINE.md`, `cast_bible.md`, `script_v1.md`, `vo_config.json`, `mix.json`, `plan/sNN.md`, `NEXT_STEPS.md`.

---

## Environment & `ai33.pro` Voice Setup

- `AI33_API_KEY` is read from **OS environment variables** OR `D:\StudioAnimated-code\.env` (template in `.env.example`).
- Never print, commit, or share `.env` / API keys.
- Never spend `ai33.pro` credits without running `--dry` first and recording owner approval (`gate.py approve <episode> vo_credits`).
- If `video_only: true` (or user requests silent video), skip S04 voice generation and export a pure video-only MP4.

---

## Anti-Static & Choreography Law (every video)
Scenes are directed shots, not posed images or fidget loops:
- Facing + grounded locomotion + anticipation->strike->contact->recovery + target reaction + camera follow, `4–12 s` per story beat (`docs/stages/S09_SCENES_VFX.md`, `AGENTS.md` rules 7–10).
- **No "dancing" or stand/sit jitter:** Never write rapid `for (...)` loops driving `c.pose()` (`gate.py scenes` rejects this). `action.ts` preserves prior settled poses smoothly, and `c.stand(..., { still: true })` holds zero-sway calm stillness whenever viewers need to read the character clearly.
- **Clean staging & reach:** Actors must walk/run within weapon reach (`<= 280 px`) before `c.strike()` and avoid overlapping non-grappling actors or clipping heads at frame edges.
- **Natural terrain & scene-break shatter:** `<Mountain>` renders asymmetrical craggy ridges; pass `plateau={0.34}` under any building/temple seated at `y - h`. Use `tr: { kind: 'shatter' }` (+ `glass_shatter` SFX) to shatter an outgoing scene into shards revealing a contrasting new scene.

## The 12 Stages (`★` = owner approval required)

| # | Stage | Guide | Gate Command |
|---|---|---|---|
| 1 | Topic, Format (`9:16`/`16:9`) & Lang (`en`/`hi`) ★ | `docs/stages/S01_TOPIC.md` | `python -I tools/gate.py topic <ep>` |
| 2 | Story & Lore Research (`CANON_FACTS`, `VISUAL_FACTS`) | `docs/stages/S02_RESEARCH.md` | `python -I tools/gate.py research <ep>` |
| 3 | Script + `tts_lint.py` ★ | `docs/stages/S03_SCRIPT.md` | `python -I tools/gate.py script <ep>` |
| 4 | Voiceover (`ai33.pro` or `video_only`) ★ credits | `docs/stages/S04_VOICE.md` | `python -I tools/gate.py vo <ep>` |
| 5 | Cast Bible (`cast_bible.md`: exact face, heightScale, gear) ★ | `docs/stages/S05_CAST_VISUALS.md` | `python -I tools/gate.py cast <ep>` |
| 6 | Shot & VFX Plan (`plan/sNN.md`) | `docs/stages/S06_SHOT_PLAN.md` | `python -I tools/gate.py shots <ep>` |
| 7 | Code Assets (`figures.tsx`, `kit.tsx`, `theme.ts`) | `docs/stages/S07_ASSETS.md` | `python -I tools/gate.py assets <ep>` |
| 8 | Character Sheet & Contact Sheet QA (`remotion still`) ★ | `docs/stages/S08_STILL_QA.md` | `python -I tools/gate.py still_qa <ep>` |
| 9 | Scene Choreography & VFX (`scenes.tsx`, `vfx.tsx`) ★ sec01 | `docs/stages/S09_SCENES_VFX.md` | `python -I tools/gate.py scenes <ep>` |
| 10 | Section Render + Per-Section Audio Mix & Merge (`-14 LUFS`) | `docs/stages/S10_RENDER_MIX.md` | `python -I tools/render_sections.py <ep> --clean` + `python -I tools/gate.py render <ep>` (includes `tools/video_qc.py` picture QC) |
| 11 | Multi-Language Captions & SRT Alignment | `docs/stages/S11_CAPTIONS_SRT.md` | `python -I tools/gate.py srt <ep>` |
| 12 | Titles, Thumbnails & Packaging ★ | `docs/stages/S12_PACKAGE.md` | `python -I tools/gate.py package <ep>` |

### Quick Start Commands
```bash
# 1. Scaffold a new episode (and series bible if new)
python -I tools/new_project.py <series> <episode> "<Working Title>" --format 9:16 --lang en --minutes 1.0

# 2. Check targets & stage status
python -I tools/gate.py plan projects/<series>/<episode>
python -I tools/gate.py status projects/<series>/<episode>

# 3. Voiceover (when video_only is false)
python -I tools/make_vo.py projects/<series>/<episode> --dry
python -I tools/make_vo.py projects/<series>/<episode>
python -I tools/make_vo.py projects/<series>/<episode> --post
python -I tools/make_vo.py projects/<series>/<episode> --join
```

## Multi-Language Caption Standards
- **Non-Intrusive Look:** Never place subtitles inside a heavy opaque rectangular box over the artwork. Use floating bold text (`~38px` at 1080×1920, lower `~82%` safe zone) over a feathered bottom gradient scrim with crisp 8-way dark outline shadows so the scene remains unobstructed.
- **English (`en`):** Bold condensed/sans, `<= 42` chars/line, max 2 lines, glowing accent highlights.
- **Hindi (`hi`):** **Devanagari script only** (never Hinglish unless asked), `Mukta` / `Hind` / `Noto Sans Devanagari`, `lineHeight >= 1.38`, golden highlights.

## Audio Mix & Section Render Rules (When Audio Enabled)
- **Section-by-Section Universal Pipeline (`tools/render_sections.py <ep> --clean`):** Bundle once, render each story section individually, mix VO + cue-aligned SFX + per-section `section_music` (or fallback `music`), loudnorm-master each section, concatenate into `final/<episode>_final.mp4`, and delete intermediate chunks/stills cleanly.
- **Real Recorded SFX Only** (never synthesized tones for serious stories), aligned to exact action/impact frames.
- **Music Beds:** Duck `-16 dB` under voice, swelling only in VO gaps `>= 1.0 s`; configure `section_music` in `mix.json` to match each section's mood.
- **Master Export:** `-14 ± 1 LUFS`, true peak `<= -1 dBTP`.
