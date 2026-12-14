# Leon S. Kennedy — Next Steps

## Status (2026-11-28): final video re-rendered with locked faces, kit polish & punchy music
- **Face & Body Fixes:** Locked in `Leon` (`leon_v12` V1+V2 lean jawline, narrower `25` face width, male almond eyes, lower brows, un-lipsticked mouth, broader neck & athletic V-taper torso) and `Ada` (`ada_v3` sleek V3 jawline) in `leon_figures.tsx`, plus reduced chin length, grounded acting (`ACTING_STRENGTH: 0.88`, removed ape-snout snarl lines in `acting.tsx`), softer face shadows (`lighting.tsx`), and lighter vignette (`look.tsx`, `polish.tsx`, `fx.tsx`).
- **Background Music (`series/crazy-what-if/music/` + `mix.json`):** Regenerated all 6 stereo 48 kHz tracks with tighter sub+click kick, crisp snare crack, sidechain pad pump, driving bass, and `-2 dBFS` peak-controlled ceiling (`music_trim_db: -3.5`, `duck_db: -8.2`).
- **Stage 08 Sheets & `still_qa`:** Re-rendered `character_sheet.png`, `contact_sheet.png`, and all 8 `emotion_*.png` sheets (`2026-11-28`); owner approved **`sheets ok`**, recorded in `gates/approvals.json`.
- **Stage 10–12 (`final/`):** Re-rendered `final/leon_kennedy_final.mp4` (`634.00 s`, `19,020` frames, `347,419,442` bytes, `-14.18 LUFS`, `TP -1.05 dBTP`, `0` Picture QC errors across `s01`–`s10`), refreshed `thumb_1.png`–`thumb_3.png` (`1280×720`), and verified `gate.py render`, `srt`, `package`.
- **Awaiting owner confirmation:** Present the newly rendered [leon_kennedy_final.mp4](file:///d:/StudioAnimated-code/projects/crazy-what-if/leon_kennedy/final/leon_kennedy_final.mp4) and refreshed thumbnails for fresh Stage 12 **`final`** sign-off (`approvals.json` currently holds the fresh `2026-11-28` `still_qa` plus the older `2026-11-27` `section01`/`final` record).

## Done in the replan (no credits spent, VO unchanged)
- **`script_v1.md`:** only bracketed cues were added: 98 `[KEY:]`, 146 `[FACE:]`, 14 `[SOURCE:]`, plus `[COUNT:]`, `[HUD:]` and `[PORTRAITS:]`. The spoken text was verified identical to the voiceover: 1,688 words, and the only differences are how the timing tool splits "F.B.I." and "D.S.O.". All `check-section` runs, `tts_lint`, `screen_check.py` and `canon_check.py` PASS.
- **Cue timings:** `audio/script_cues.json` was rebuilt (180 cues), and `audio/timing_s01–s10.json` regenerated, so every `FACE` and `KEY` cue has a chunk-accurate time.
- **`cast_bible.md`:** new "Face styles" table (`FaceStyle` per character: canon iris, brow, lip and eye width) and a "Set lighting" table (`charLight` tone, key side, light source and polish layers for each of the 10 sets).
- **`plan/s01–s10.md`:** all 87 shots kept (same timing, staging, camera and SFX), each with:
  - a new `face_light` column: an expression track for every on-screen actor (cue keys plus `+gaze` fillers, so no face holds longer than 4 s), the shot's `charLight` tone and side, `SceneGrade` and the polish layers;
  - `vfx_overlays` extended with the timed `KeyPhrase`, `SourceTag`, `CounterBadge`, `HudBar` and `PortraitRow` beats (shot-local times).
  - The pre-kit plans are kept in `plan/_pre_kit_2026-11-27/`. `gate.py shots` PASS.

## Rebuild progress (2026-11-28)
- **S07 done:** `CwiRig` takes `faceRender?: FaceRenderHook`. When it's set, the hook replaces the rig's eyes, brows and mouth; the fringe, stubble, beards, hood, beret and fedora still draw on top. `faceStyleOf(id, stage)` holds the canon face colours from the cast bible (adult `eyeW` 7.5 for narrow adult eyes, kids 10). The mouth anchor moved up (`mouthY` -57) so open mouths stay on the chin. `tsc`, `gate.py assets`, `canon_check.py` and `screen_check.py` PASS.
- **S08 re-rendered** (`sheets/`): `character_sheet.png` and `contact_sheet.png` are now lit with `charLight` (contact sheet uses each set's tone and side from the cast bible, plus `SceneGrade`), with acting faces. New `emotion_*.png` for Leon 1998, 2004 and 2026, Ada, Claire, Krauser, Benford and Grace (all 19 emotions, lit). Registered as `EmotionSheet-*` extras.
- **Lighting rule found while testing:** put `charLight` on a group **outside** any zoom or scale. On the same group as `scale(2.6)` the rim and highlight widths scaled too and washed Ada's black hair to grey. The director must apply the filter on an unscaled wrapper around each actor.
- **Waiting on owner:** re-approve `still_qa` (the old approval is superseded).

## Rebuild steps (in order)
1. **S07 rigs (done):** add `faceRender?: FaceRenderHook` to `CwiRig` (pass `leftEyeX`, `rightEyeX`, `eyeY`, `mouthX`, `mouthY`, foreshortening and `f`; keep the hair fringe, stubble, beards, hood and fedora drawn above or around the hook). Add `FACE_STYLE` from the cast bible. Mount `<CharacterLightDefs/>` and wrap actors in `charLight`.
2. **S08:** re-render the character and contact sheets lit, add an `EmotionSheet` for Leon (each stage head), Ada, Claire, Krauser, Benford and Grace, inspect, then re-ask `still_qa`.
3. **S09:** update `direct.tsx` (`ActorDef.face` keys → `acting(...)`, `filter: charLight(...)`) and the `shots_sNN.tsx` files from the new plan rows. Add `KeyPhrase` and the other typography to each shot's overlay, and `SceneGrade` + polish per set. Re-run `gen_cues.mjs`, render section 1 stills plus a preview, and re-ask `section01`.
4. **S10–S12:** re-render section by section (`render_sections.py --clean`), refresh the SRT if timing changed (it should not: the VO is unchanged), refresh packaging, re-ask `final`.

## Environment note
- Node is not on the default PATH: `export PATH="/c/Users/hrida/AppData/Roaming/fnm/node-versions/v26.13.0/installation:$PATH"`.
