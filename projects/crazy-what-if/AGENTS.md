# Crazy What If: Agent Instructions (this series only)

> **Scope:** These rules apply **only** to work inside `projects/crazy-what-if/` (and its series context, `series/crazy-what-if/`). They **add to** the root `AGENTS.md`, `SKILL.md` and `visuals.md` and never relax them. When something conflicts, the root non-negotiables win (gates, code-rendered visuals, credit safety, still-QA approval, action-engine scenes).

## What this series makes

Long-form (default **16:9, English, 8 to 12 minutes**) code-animated videos in which **the viewer lives the whole life of one iconic character**, told in the second person: *"What if you were born as {character}?"* We recreate the format of the *Born in Lore* channel without copying any of its content. Read `STYLE_REFERENCE.md` for the channel analysis, the art-style tuning and the "do not copy" list.

## Read order (every session)

1. Root: `AGENTS.md` → `SKILL.md` → `visuals.md`
2. Series: `projects/crazy-what-if/AGENTS.md` (this file) → `STYLE_REFERENCE.md` → `series/crazy-what-if/SERIES_BIBLE.md`
3. Script work: the series skill `.claude/skills/crazy-what-if-script/SKILL.md` (in this folder)
4. Any character research, design, rigging, ageing or review: `.claude/skills/crazy-what-if-canon-look/SKILL.md`
5. Episode: `projects/crazy-what-if/<episode>/NEXT_STEPS.md`

## Series rules

1. **Scaffold through the pipeline only.** Series name is exactly `crazy-what-if`:
   ```bash
   python -I tools/new_project.py crazy-what-if <episode_slug> "<Working Title>" --format 16:9 --lang en --minutes 10
   ```
   Then edit `video.json` and set `"wpm": 165` and `"section_words": 165` (the reference narrates at about 160–170 wpm, so a 10-minute target is about 1,650 words across **10 sections**: Prologue plus Chapters I to IX). For other lengths, set `section_words = minutes × 16.5`. In `vo_config.json`, set `post.target_wpm: 165` and `post.max_pause: 0.8`.
2. **One character per episode, and the whole life.** Birth or childhood → every major canon action → death, legacy or latest appearance. No "top 10 facts", no partial arcs.
3. **The Action Ledger comes before the script.** In Stage 02, write `ACTION_LEDGER.md` in the episode folder: every major thing the character *does* in canon (see the skill). The script must cover every row marked `MUST`. `CANON_FACTS.md` holds the facts; the ledger holds the actions.
4. **The script follows the series skill exactly:** a "you normally do…" action-driven structure plus a Gen Z comedy layer. It must still pass `gate.py check-section` and `gate.py script` (the `[ASIDE]` and `[PAUSE]` markers, and `tts_lint`).
5. **Canon accuracy is sacred.** Names, years, places and the order of events come from the games, comics, novels or show. When sources disagree (reboots, retcons), say so in the script ("depending on which timeline you ask…"). That is a joke opportunity, not a problem.
6. **Characters must look exactly as they do in their own story (hard gate).** Every on-screen character, leads and supporting cast alike, at every age the video shows, matches canon: face, skin, eyes, hair, facial hair, scars and tattoos **on the correct side**, masks and helmets, outfit cut and colours, signature gear, relative height. Follow the canon-look skill:
   - Stage 02: write `CANON_LOOK.md` (per character, per life stage, with dated sources, a hex palette, "never changes" traits, item gates, and a "must NOT appear" list). Stages with no canon depiction are `INFERRED from <source>` and invent nothing.
   - Stage 05–07: one canon rig per character with `stage` and `age` props driven by the lock. No generic faces and no stand-ins (`DemoPerson`, demo `Bust`).
   - Stage 08: the character sheet shows every stage with its key traits; compare it against official references in the browser; `python -I projects/crazy-what-if/tools/canon_check.py projects/crazy-what-if/<slug>` must **PASS** before asking for `still_qa`. Any later change to a rig or the lock means re-running the check and re-asking.
   - **Precedence:** canon identity wins over style. The series look tuning (`STYLE_REFERENCE.md` §6: thick outlines, flat cel shading, chibi kids, small adult eyes) only changes *how* a trait is drawn, never *what* it is. Iconic items (mask, hat, tattoo, scar) never appear before the stage the lock gates them to.
7. **Motion-graphics overlays are mandatory, and they come from the series library.** `template/src/series/crazy_what_if/overlays.tsx` provides the reference typography set (`KeyPhrase`, `SourceTag`, `CounterBadge`, `HudBar`, `PortraitRow`, all in `typography.tsx`; see `STYLE_REFERENCE.md` §12), `Callout`, `Newspaper`, `Poster`, `ListDrop`, `ReceiptStrip`, `Stamp`, `Polaroid`, `Roster`, `CaptionTag`, `SpeechBubble`, `Tally`, `SplitCompare`, `AgeCounter`, `InventoryHud`, plus the animated map system in `maps.tsx` (`makeMap`, `MapView` camera, `Route` with plane/car/boat/foot, `PinDrop`, `Territory`, `RegionFocus`, `MapCircle`, `Ticker`, `Meter`). Every component mounts its own filter defs and uses per-instance ids. Import them **only** from `crazy-what-if` episodes, and place them in a scene's `overlay` slot (screen space, above camera shake). Script cues map 1:1 to components (see the skill). **Any journey, heist, war or turf change in the script gets a map beat**, not just narration.
   - **Timelapse and living backgrounds:** every "Years pass" time skip is a timelapse shot (`timelapse.tsx`) driving the canon rig's `age`, so outfits, hair and marks switch exactly at the `CANON_LOOK.md` stage boundaries. Every background has at least one ambient layer from `ambient.tsx` (sky, clouds, weather, smoke, lights, traffic, seasons); no frozen plates. Keep the layer order from `STYLE_REFERENCE.md`; characters go inside `<Lit>` above the window/neon glow passes.
   - **Density:** at least 2 paper or text overlays per chapter, about one every 20–30 s, **plus a `KeyPhrase` about every 1–2 narration sentences** (pop in on the spoken word, gone by the next sentence). Art polish from `polish.tsx` (`Embers`, `Bokeh`, `Flame`, `GlowLight`, `SceneGrade`) on every scene, and **every character lit with `charLight(tone, side)`** (no flat characters; `STYLE_REFERENCE.md` §12).
   - **Faces must act (no blank faces).** Every on-screen character gets an expression track from the universal kit `template/src/acting.tsx` (root AGENTS.md rule 11), passed to the rig as `faceRender`: `acting([...keys], style)`. The keys come from the script's `[FACE: …]` cues (`faceKeysFromCues`) plus the shot's action beats: anticipation leads to determined or furious, a hit to shocked then pain, a joke to smug or skeptical, grief to grief with tears. Change expression at least every 2–4 s while a character is on screen; use `talk` only when that character speaks (lip-sync uses the voice RMS when available). The style passes canon eye colour and brow and lip colours; the rig keeps every canon trait (scars, tattoos, beards, masks). Masked or helmeted characters act with head tilt, posture and gaze instead. `Callout` on every first appearance; `AgeCounter` in the Prologue and on time skips; `InventoryHud` each time an iconic item is earned.
   - **Shot rate:** a visual change (cut, overlay or camera move) at least every ~6 s, inside scenes that still respect root rules 7–9.
   - Preview or QA: `npx remotion still src/index.ts CWI-OverlaySheet out/cwi_overlay_sheet.png` (in `template/`). Add any new overlay to the library and the demo sheet rather than one-off code in an episode.
   - **Captions:** for 16:9 long-form, do **not** burn in subtitles. Export the S11 SRT and upload it as a YouTube caption track (plus `hi` and other translations). Burn captions in only for 9:16 Shorts cuts.
   - **Music and sound** follow `STYLE_REFERENCE.md` §8: **medium beats, not too strong, not too calm**. A steady 90–110 BPM groove with light percussion about 12–14 dB under the voice; dark beats are filtered, never silent; chapter changes ride a short whoosh into the next cue; real paper/stamp/marker SFX on overlays. Original or licensed music only.
8. **Comedy stays inside the rules** of root `docs/stages/S03_SCRIPT.md`: punch up, never down, no jokes on or right after death, grief or abuse beats, and no copied catchphrases. The Gen Z register is defined in the skill.
9. **IP hygiene.** All art, animation and music are original. No game footage, ripped audio, logos or official artwork. The packaging description must include the unofficial-fan-work disclaimer and a sources line (`STYLE_REFERENCE.md` §3).
10. **No titles on screen; overlays only (hard gate, `STYLE_REFERENCE.md` §11).** No chapter cards or chapter tag pills, no video title, no channel name, handle or watermark, no end-screen title page, no subscribe button. Text appears only inside the series overlays, which are mandatory (≥ 2 per chapter). Episodes export `tags: []` (and `caps: []` on 16:9). `python -I projects/crazy-what-if/tools/screen_check.py projects/crazy-what-if/<slug>` must PASS before `still_qa` and again before `render`.
11. **Packaging (S12):** a title from `STYLE_REFERENCE.md` §2, a description using the §3 structure in fresh words, chapters matching the rendered section starts, three hashtags, and one engagement question. Optional: a 45 to 60 s 9:16 Shorts cut of the craziest chapter, scaffolded as its own episode (`<slug>_short`).

## Topic selection checklist (Stage 01)

Score each candidate 1 to 5 on each line, and pitch the top three to the owner with scores:
- **Recognition:** would a casual 16 to 24-year-old know the face?
- **Backstory gap:** do fans know the character but *not* the full life story (the mask, the betrayal, the origin)?
- **Action density:** at least 9 big, visual, *doable* moments (fights, heists, escapes, betrayals, transformations)?
- **Absurd potential:** built-in irony or chaos the narrator can deadpan (a god killer with dad issues; a hitman who won't name names)?
- **Drawability:** can our rigs sell the silhouette (mask, armour, signature weapon)?

## Episode files this series adds

| File | Stage | Purpose |
|---|---|---|
| `ACTION_LEDGER.md` | 02 | Every major canon action, tagged MUST / NICE, with source and comedy angle |
| `CANON_LOOK.md` | 02 → 08 | Canon Look Lock: every character × life stage, dated sources, palette, item gates, "must NOT appear"; checked by `tools/canon_check.py` |
| `OUTLINE.md` | 02–03 | The 10-chapter map (Prologue plus I–IX) with ledger rows assigned and a Plant → Payoff ledger |
| `script_v1.md` | 03 | Script in the skill's format |
| `final/PACKAGING.md` | 12 | Title, description, chapters, hashtags, Shorts cut notes |
