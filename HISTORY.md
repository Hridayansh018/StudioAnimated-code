# Project History & Modification Log

This document tracks all user requests, architectural analysis, implementation details, and file modifications within `D:\StudioAnimated-code`.

---

## 1. Request 1: Codebase Analysis
**User Prompt:**
> *analyze the "D:\StudioAnimated-code" directory then tell me*

### Actions Taken & Analysis:
- Analyzed the directory structure, configuration files, and source code.
- Identified that the repository is an automated video generation pipeline built on **Remotion (React 19 + TypeScript)** called `bhul-bill-video-builder`.
- Documented its original design purpose:
  - Creating 9:16 vertical animated videos (1080×1920 @ 30 FPS) for social media (Shorts, Reels).
  - Minimalist corporate-vector aesthetic: flat colored shapes, pill-box characters, basic line art.
  - Inputs: Bengali voiceover (`voice.mp3`) + subtitles (`.srt`).
  - Auxiliary tools: `tools/make_rms.py` (RMS volume extraction for lip-syncing) and `gen-sfx.mjs` (procedural audio synthesizer).

---

## 2. Request 2: Recreate Video on "The Honest Woodcutter" & Anime/Stylized Upgrade
**User Prompt:**
> *recreate sample animated video on topic "The Honest Woodcutter", max length for sample is 2 minutes, no audio video only*  
> *analyze the difference in art style in the video you created and "https://youtu.be/vZ2eX-tIBDI?si=606cL3ahFiF_6Ma7" also analyze the animations, popups, flash, hits, dops, and othe animation types in the video*  
> *recreate our generated video in same style as that youtube one, each and every thing implement character style not exact character, keep the character as original story and remake and make the characters more appealing, remove sharp edges as much as you can, faces should more like human and anime mix style, not just flat vector, bit shiny and shadow effect on characters, eye movements and expressions like real and all, overall make video characters and drawings more appealing till i say ok*

### Comparative Art Style & Animation Analysis:
1. **Art Style Comparison:**
   - **Original Template Style (`bhul-bill-video-builder`):** Flat primitive vector/corporate Memphis art style; uniform thick dark outlines (`#2A1A12`); zero gradients, specular highlights, or ambient shadows; flat circle/pill heads with dot eyes.
   - **Reference YouTube Style (*Born in Lore* - "What If You Were Born as CJ?"):** Stylized anime/manhwa and digital motion-comic hybrid; rich multi-tone cel shading with soft gradient light transitions; organic curved silhouettes (no blocky sharp boxes); expressive facial anatomy with defined jawlines, soft noses, contoured lips, and layered anime eyes featuring multi-stop iris gradients, pupils, double eyelids, and dual specular catchlights.
2. **Animation & VFX Mechanics:**
   - **Hits & Impact Frames:** Single-frame pure white flash overlay (`ImpactFlash`) combined with high-frequency decaying camera trauma (`getShake`) on dramatic beats.
   - **Drops & Physics:** Parabolic gravity acceleration on falling objects, motion blur rotation, dynamic water geysers and concentric shockwave ripples on river entry (`WaterSplash`).
   - **Popups & Accents:** Manga action speed lines (`SpeedLines`), manga sweat drops, and spring-damped bouncing UI elements (`bounce`).
   - **Flashes & Divine Bloom:** Radial sunburst god rays, floating ascending light particles, and cross-star lens flares (`Sparkle`, `DivineBloom`, `FloatingAxeTrio`).

### File Modifications & Implementations:
- **`src/theme.ts`:**
  - Expanded color system with rich multi-stop gradient palettes for enchanted forest greens, river water depths, multi-tone anime skin shading (highlight, base, shadow, cheek blush), and metallic blade gradients (gold, silver, iron).
  - Added spring and bounce physics configurations (`SPRING`, `BOUNCE`).
- **`src/brand.ts`:**
  - Updated channel branding watermark to `'LORE & FABLES'`.
- **`src/data.ts`:**
  - Created a 54.0-second storyboard for "The Honest Woodcutter" across 6 narrative sequences.
  - Formatted timed subtitles with glowing highlighted keywords (`{honest woodcutter}`, `{Golden Axe}`, etc.) and speaker badges (`Woodcutter`, `Goddess`).
  - Added scene tag metadata for glassmorphism HUD chips.
- **`src/figures.tsx`:**
  - **The Woodcutter:** Replaced flat geometric boxes with an anime-human hybrid protagonist. Added multi-layer skin shading, soft cheek blush, double eyelids, iris depth, pupil dilation, specular catchlights, eye gaze tracking (`gazeX`, `gazeY`), blinking, streaming teardrops, manga sweat drops, and solid layered anime hair.
  - **The River Goddess (Jala Devi):** Designed an ethereal celestial deity with flowing aquatic cyan hair, golden tiara with sapphire, radiant glowing cyan eyes, draped Greek/Vedic gown with pleated folds, golden waist sash, floating silk ribbons, and a pulsating divine halo.
  - **The Three Axes:** Hand-forged rustic Iron Axe with wood-grain handle; sleek polished Silver Axe with mirror highlights; opulent 24k double-crescent Golden Axe with Nordic filigree, central glowing cyan gem, and star glints.
- **`src/kit.tsx`:**
  - Built camera shake generator (`getShake`) with exponential decay.
  - Built comic/manga speed lines (`SpeedLines`) and white strobe flash (`ImpactFlash`).
  - Created layered scenic backdrops: `ForestBackdrop` (sunbeams, fluttering leaves) and `RiverBackdrop` (animated sine-wave water surface, riverbed rocks).
  - Implemented `WaterSplash` (physics geyser droplets and expanding concentric ripples).
  - Implemented `DivineBloom` (rotating sunburst god rays and floating light orbs).
  - Implemented `FloatingAxeTrio` (Golden, Silver, and Iron axes floating in a golden mandala halo).
- **`src/chrome.tsx`:**
  - Replaced legacy Bengali fonts and layout with modern glassmorphism subtitle cards, glowing text highlights, floating scene tag chips, and cinematic vignette.
- **`src/scenes.tsx`:**
  - Implemented 6 core scenes:
    - `S1_Forest` (0.0s – 8.0s): Woodcutter chopping wood in the enchanted forest.
    - `S2_FatalSlip` (8.0s – 16.0s): The axe slips, triggers white impact flash, screen shake, speed lines, and splashes into the river.
    - `S3_Despair` (16.0s – 25.0s): Close-up of woodcutter weeping by the riverbank with streaming anime tears.
    - `S4_GoddessEmerges` (25.0s – 37.0s): River glows turquoise, River Goddess rises with the Golden Axe.
    - `S5_Temptation` (37.0s – 46.0s): Woodcutter humbly shakes head in prayer pose; Goddess presents the Silver Axe.
    - `S6_Reward` (46.0s – 54.0s): Goddess rewards him with all three axes floating in a majestic golden halo.
- **`src/Video.tsx`:**
  - Streamlined composition to be strictly **video-only** with zero missing audio dependencies.

### Visual Quality Assurance & Render Status:
- Rendered high-resolution still frames via Remotion CLI and headless Google Chrome:
  - `out/frame_60.png` (Scene 1: Forest & Chopping)
  - `out/frame_300.png` (Scene 2: Slip & River Plunge)
  - `out/frame_850.png` (Scene 4: Goddess & Golden Axe)
  - `out/frame_1500.png` (Scene 6: Grand Reward Halo)
- Inspected all frames visually via image analysis to verify facial expressions, hair silhouettes, lighting, and absence of visual artifacts.
- Master video rendering completed successfully:
  - **Output File**: `template/out/woodcutter.mp4`
  - **Size**: 26.5 MB
  - **Specs**: 1080×1920 (9:16 Vertical), 30 FPS, 54.0s (1,620 frames), H.264 video-only.

---

## 3. Request 3: Generate HISTORY.md
**User Prompt:**
> *create a file HISTORY.md in the root directory i asked you to analyze and mention each request and your response in it, even the changes you made in files*

### Actions Taken:
- Created `D:\StudioAnimated-code\HISTORY.md` documenting all user interactions, architectural comparisons, code adjustments, and visual QA results.

---

## 4. Request 4: Master Prompt Execution — Cinematic 2D Indian Mythological Style (Video Only)
**User Prompt:**
> *recreate in the style as mentioned in this master prompt - video only no audio*  
> *(Accompanied by the complete "MASTER PROMPT — AUTONOMOUS CINEMATIC 2D MYTHOLOGICAL VIDEO PRODUCTION ENGINE")*

### Architectural & Directive Alignment:
1. **Aspect Ratio & Composition:** Shifted from 9:16 vertical (1080×1920) to **16:9 cinematic widescreen (1920×1080)** as mandated in Section 15 of the Master Prompt.
2. **Visual Style (Cinematic Stylized 2D/2.5D Indian Mythological Documentary):**
   - Transformed the characters into authentic mythological figures:
     - **Indian Woodcutter (सत्यव्रत):** Solid illustrated anatomy, wheatish/bronze skin, maroon embroidered Indian pagdi (turban) with kalgi crest, Chandana Tilak with red Kumkuma on forehead, pleated ivory cotton dhoti with rich maroon/gold zari borders, rustic angarakha vest, leather wristguards, paduka sandals, and expressive anime-mythological eyes.
     - **River Goddess (माँ जल देवी):** Ethereal Indian Devi on a pink lotus pedestal (कमलासन), peacock-blue silk saree with gold zari borders, translucent celestial chunri, golden Swarna Mukut (crown) with rubies, Kundal earrings, Bajuband armlets, and a radiant Surya-Chakra halo (प्रभामंडल).
     - **Three Sacred Weapons:** Loha Kuthar (weathered iron), Rajat Kuthar (gleaming silver), and Swarna Kuthar (ornate double-crescent golden battleaxe with sunburst filigree).
3. **Environment & Atmosphere:**
   - **Ancient Indian Forest (तपोवन):** Multi-layered parallax with sacred Himalayan peaks, towering ancient Banyan trees with aerial roots, piercing morning sunbeams (सूर्य-किरण), and drifting golden leaves.
   - **Sacred River Ghat (पावन नदी तट):** Ancient stone ghat steps, deep flowing currents, distant riverside temple shikhara, and atmospheric river mist.
4. **Devanagari Hindi Typography (Section 12A Mandate):**
   - 100% Pure Hindi Devanagari subtitles with warm ivory text, subtle shadow, and radiant golden word highlighting (`{...}`) positioned in the lower-third.
   - Top right Devanagari scene chips (`तपोवन — प्रातःकाल`, `दिव्य जल देवी का प्राकट्य`, etc.) and brand badge (`✦ पौराणिक गाथा ✦`).
5. **Strict Audio Rule:**
   - Followed the user's explicit command **"video only no audio"** and Section 12 audio constraints (zero background music, pure clean video export).

### File Modifications:
- **`src/Root.tsx`:** Updated composition dimensions to **1920 × 1080** (16:9 cinematic) at 30 FPS.
- **`src/theme.ts`:** Implemented the locked mythological palette: muted golden yellow, warm orange, earthy brown, dark maroon, olive green, muted blue, deep charcoal shadows, and atmospheric haze.
- **`src/brand.ts`:** Set channel badge to `'पौराणिक गाथा'`.
- **`src/data.ts`:** Authored 100% Hindi Devanagari narrative script across 6 scenes with timed timestamps and golden keyword highlights.
- **`src/figures.tsx`:** Created solid anatomical `IndianWoodcutter` and `JalDevi` character components and high-fidelity mythological axe models (`AxeModel`).
- **`src/kit.tsx`:** Built 16:9 panoramic backdrops (`AncientForestBackdrop`, `SacredRiverBackdrop`), widescreen camera shake (`getShake`), speed lines (`SpeedLines`), white impact flash (`ImpactFlash`), water geyser splash (`WaterSplash`), divine god rays (`DivineBloom`), and floating axe halo (`FloatingAxeTrio`).
- **`src/chrome.tsx`:** Styled lower-third Devanagari caption cards with blur backdrop, golden typography highlights, and cinematic widescreen vignette.
- **`src/scenes.tsx`:** Choreographed 6 cinematic 16:9 widescreen scenes.
- **`src/Video.tsx`:** Verified clean video-only master track.

### Visual QA & Rendering:
- Rendered high-res 16:9 widescreen stills:
  - `out/myth_frame_60.png` (Scene 1: Tapovan & Chopping)
  - `out/myth_frame_300.png` (Scene 2: Axe Slip & River Plunge)
  - `out/myth_frame_850.png` (Scene 4: Jal Devi on Lotus with Swarna Kuthar)
  - `out/myth_frame_1500.png` (Scene 6: Grand Reward & Floating Mandala)
- Master video rendering completed successfully:
  - **Output File**: `template/out/mythological_woodcutter.mp4`
  - **Size**: 26.8 MB (26,815,418 bytes)
  - **Specs**: 1920×1080 (16:9 Widescreen), 30 FPS, 54.0s (1,620 frames), H.264 video-only.

---

## 5. Request 5: Update History File
**User Prompt:**
> *also update history file*

### Actions Taken:
- Thoroughly audited the entire conversation history, code revisions, architectural transformations, and generated video artifacts.
- Verified that all five user interactions are comprehensively recorded in chronological order:
  1. **Request 1**: Initial repository analysis of `D:\StudioAnimated-code` (`bhul-bill-video-builder`).
  2. **Request 2**: Comparative style analysis (*Born in Lore* reference vs. flat vector) and 9:16 vertical anime-styled "The Honest Woodcutter" generation.
  3. **Request 3**: Initialization of `HISTORY.md` in the root repository directory.
  4. **Request 4**: Re-engineering of the entire engine to adhere to the *Autonomous Cinematic 2D Mythological Video Production Engine* Master Prompt (16:9 widescreen, Indian mythological documentary art style, solid anatomical characters, traditional attire, and 100% Devanagari Hindi typography).
  5. **Request 5**: Final verification and synchronization of `HISTORY.md` reflecting all rendered video files, specs, and source code updates.
- Confirmed output file integrity:
  - `template/out/woodcutter.mp4` (1080×1920 @ 30 FPS, 26.5 MB)
  - `template/out/mythological_woodcutter.mp4` (1920×1080 @ 30 FPS, 26.8 MB)

---

## 6. Request 6: Born in Lore Visual Style Analysis & `visuals.md`
**User Prompt:**
> *Born in Lore - YouTube - analyze this channel and its art style (specially body movements and limb structure, not character related to story only, exact art and color style, animations and all) and create a master visuals.md file for visual creation only*

### Actions Taken:
- Analyzed the **Born in Lore** (`@Borninlore`) visual language, focusing strictly on story-agnostic visual mechanics:
  - **Limb Structure & Rigging:** Multi-segment tapered limbs with overlapping joint caps, strict 2D cutout z-index hierarchy, and anatomical pivot points.
  - **Body Movement:** Breathing idle cycles, phase-offset secondary motion on hair/cloth, and Anticipation -> Action -> Impact -> Recovery arcs.
  - **Facial & Eye Rig:** Semi-anime/comic hybrid contours, 6-layer eye stack with gradient iris, pupil dilation, dual specular catchlights, gaze tracking, and periodic blinking.
  - **Shading, Color & VFX:** 3-value cel+gradient shading, rim lighting, hair angel-ring highlights, moody atmospheric color grading, impact white flashes, decaying camera shake, 2.5D parallax, speed lines, and elastic spring popups.
- Created **[visuals.md](file:///D:/StudioAnimated-code/visuals.md)** as a standalone master visual creation specification.

---

## 7. Request 7: Recreate Story Using `visuals.md` Style Guide
**User Prompt:**
> *recreate this story with these visual styles*

### Visual & Engineering Upgrades Applied (Per `visuals.md`):
- **Aspect Ratio & Format:** Restored **9:16 Vertical Shorts (1080 × 1920 @ 30 FPS)** matching `@Borninlore` (`StoryVideo` in `src/Root.tsx`).
- **Multi-Segment Kinematic Limb Rigging (`src/figures.tsx`):**
  - Replaced uniform tube/pill limbs with `ArticulatedArm` & `ArticulatedLeg` trigonometric IK/cutout chains (`Shoulder -> Upper Arm -> Seamless Elbow -> Forearm -> Sculpted Hand` and `Hip -> Thigh -> Knee -> Shin/Calf -> Grounded Boot`).
  - Added sculpted hands (`open`, `grip`, `relaxed`) with articulated fingers & thumb, plus forced-perspective scaling (`1.3x`) on reaching limbs and `0.88x` heroic head proportions.
  - Anchored the held Iron Axe directly to exact wrist coordinates (`getWristPos`) so it swings seamlessly with the arm and added directional motion smear arcs during rapid strikes.
- **6-Layer Eye Rig & Facial Acting (`src/figures.tsx`):**
  - Double eyelid crease, tapered upper lash, shaded sclera, gradient iris, dynamic pupil dilation/contraction (`0.62x` on shock, `1.22x` on grief/awe), dual catchlights, gaze tracking, and blinking.
- **Moody 2.5D Parallax & Motion VFX (`src/kit.tsx`, `src/theme.ts`, `src/scenes.tsx`):**
  - Desaturated, misty multi-plane parallax backdrops (`0.25x` distant ridges, `0.65x` midground canopy, `1.0x` subject, `1.25x` foreground framing trunks) with warm amber rim lighting and god rays.
  - 4-stage chopping action arc (`Anticipation -> Fast Strike + Smear -> Hitstop + Wood Splinters -> Spring Recovery`), crash zoom, white strobe impact flashes, decaying camera shake, radial speed lines, parabolic gravity drop + water splash geyser.
- **Visual QA & Final Render:**
  - Verified 5 keyframes (`out/bl_frame_60.png`, `268`, `540`, `850`, `1500`) and refined leg stance, joint blending, eye spacing, and axe alignment before encoding.
  - **Output File:** `template/out/woodcutter_borninlore.mp4`
  - **Verified Specs (`ffprobe`):** `1080×1920`, `30 FPS`, `54.0s` (1,620 frames), `23,957,933 bytes` (~24 MB), H.264 video-only.

---

## 8. Request 8: Engineer 12-Stage Pipeline, Canonical Character Fidelity, VFX Engine & `ai33.pro` Env Setup
**User Prompt:**
> *now copy 12 stage video creation pipline from VideoStudio_mac folder and engineer it to our usecase in this directory, keep in mind all the visula effects we analyzed and used in our most recent video, we will be rendering video instead of generating images with muse or any ai, make sure to instruct this project to use visual styles for the character as they are in the story of the provided context, not only as this latest generation only, keep the limb and character structure philosphy like borninlore story but our pipline must generate characters as in the provided context story - especially face, each character's height and other characteristics - this is a must... also setup env for ai33pro env variable for voice generation and tell me*

### Engineered Pipeline & Changes Applied:
1. **12-Stage Pipeline & Rules (`SKILL.md`, `AGENTS.md`, `docs/stages/S01..S12`):**
   - Ported the 12-stage gated architecture from `D:\VideoStudio_Mac` and replaced all Muse/Hark AI image steps with code-rendered Remotion SVG/Canvas asset & QA stages (`S07_ASSETS.md`, `S08_STILL_QA.md`, `S09_SCENES_VFX.md`).
   - Added strict **Canonical Story Fidelity + Born in Lore Limb Structure** mandates across `SKILL.md`, `AGENTS.md`, `visuals.md` (§2.5), `S02_RESEARCH.md`, `S05_CAST_VISUALS.md`, and `S08_STILL_QA.md` (requiring exact story/game/lore faces, facial hair, scars, masks/helmets, outfits, and true relative `heightScale` rendered in `figures.tsx`).
   - Added multi-language (`en`, `hi` Devanagari, `bn`) and multi-format (`9:16`, `16:9`) support plus `video_only` toggle.
2. **Full Visual Effects Overlay Module (`template/src/vfx.tsx`):**
   - Built reusable Remotion components for `FlashPop`, `NegativeImpactFrame`, `ShockwaveRing`, `ScreenCrack`, `ChromaticSplit`, `VhsGlitch`, `RewindOverlay`, `GlitchRewind`, `ObjectPopup`, `EmotionBadge`, `HudStatusCard`, `SplitPanelDivider`, `LetterboxBars`, `WhipWipe`, and `getHeartbeatScale`.
3. **Python 12-Stage Tooling (`tools/`):**
   - Created `tools/new_project.py` (scaffolds `series/<series>/SERIES_BIBLE.md` + `projects/<series>/<episode>/` with `cast_bible.md`, `VISUAL_FACTS.md`, `CANON_FACTS.md`, `vo_config.json`, `mix.json`, `plan/s01.md`).
   - Created `tools/gate.py` (12-stage quality gates, approval recording, `check-section`, `check-plan`).
   - Created `tools/tts_lint.py`, `tools/tts_ai33.py`, and `tools/make_vo.py` (`--dry`, `--post`, `--join`, task ID caching).
4. **`ai33.pro` Environment Setup:**
   - Created `.env`, `.env.example`, and `.gitignore` supporting `AI33_API_KEY` via OS environment variables or `.env`.
   - Verified with `python -m py_compile` on all Python tools, `.env` resolution test on `tts_ai33.py`, and `npx tsc --noEmit` in `template/` (all passed cleanly).

---

## 9. Request 9: Remove Bengali Support
**User Prompt:**
> *remove bengali*

### Actions Taken:
- Removed all active `bengali` / `bn` language options and typography rules across `SKILL.md`, `AGENTS.md`, `docs/stages/S01_TOPIC.md`, `S04_VOICE.md`, `S08_STILL_QA.md`, `S11_CAPTIONS_SRT.md`, and `tools/new_project.py` (leaving **English (`en`)** and **Hindi (`hi`, Devanagari)** as the supported pipeline languages).
- Verified zero active Bengali/`bn` references remain across all docs, tools, and source files, and re-verified `python -m py_compile tools/new_project.py`.

---

## 10. Request 10 & 11: Non-Intrusive Subtitle Styling & Head/Hair Proportion Refinement
**User Prompts:**
> *also add subtitles in similar style but a style that should not ruin the video look*
> *in this woodcutter story, head (harr part) seems too bit*

### Actions Taken:
- **Non-Intrusive Subtitles (`template/src/chrome.tsx`, `S11_CAPTIONS_SRT.md`, `visuals.md`, `SKILL.md`):**
  - Replaced the bulky opaque subtitle card box with floating bold outlined typography (`fontSize: 38`, 8-way `#070a10` outline shadow + amber-gold keyword highlights) over a feathered bottom gradient scrim (`bottom: 220`), keeping legs, props, and foreground art completely visible.
  - Slimmed top chapter pill & speaker micro-tag into translucent low-profile overlays.
- **Head & Hair Proportion Fix (`template/src/figures.tsx`):**
  - Scaled `WoodcutterRig` head from `0.88x` down to `0.76x` and lowered/fitted the hair crown (`-170` → `-144`) so the head and hair read naturally against shoulders/torso.
  - Slimmed `RiverSpiritRig`'s cascading back hair silhouette (`±88` → `±70`).
- **Verification & Final Render:**
  - Verified updated stills `out/sub_frame_60.png`, `out/sub_frame_540.png`, and `out/sub_frame_850.png`.
  - Rendered final **[woodcutter_borninlore.mp4](file:///D:/StudioAnimated-code/template/out/woodcutter_borninlore.mp4)** (`1080×1920`, `30 FPS`, `54.0s`, `23,565,874` bytes / ~23.6 MB, H.264 video-only).

---

## 11. Request 12 & 13: Glass-Breaking Transition, Seamless Limb Outlines, Real-World Objects & 2.5D Head + Body Turns
**User Prompts:**
> *also add effect like when something major changes in story for example personality of character, glass breaking animation from old character to new chracter, also the limb joints are highlighting a circle while joining, remove that but maintain overall body stroke, also add real world object philosphy like (Ships, Cars, Planes, Guns, Knifes, fruits, foods, animals etc.. like real world) als head should not be fixed to fron facing, add face turing animation as well(left rightm up and down) as well and it is a must*
> *body turn animation too*

### Actions Taken:
1. **Glass-Breaking Transformation VFX (`template/src/vfx.tsx`):**
   - Added `GlassShatterTransition`: Phase 1 cracks across `oldLayer` with glowing stress fractures, followed by Phase 2 blasting 12 beveled rotating triangular glass shards outward with gravity drop, `ShockwaveRing`, and `FlashPop` revealing `newLayer` for major personality, era, or story transformations.
2. **2-Pass Seamless Limb Outlines — Zero Joint Circles (`template/src/figures.tsx`):**
   - Refactored `ArticulatedArm`, `ArticulatedLeg`, and `HandPass` to render via **2-Pass Silhouette Merge** (Pass 1 strokes unified outer ink silhouette with `openStart` open shoulder socket + joint bridge; Pass 2 fills flesh/cloth/boot interiors with `stroke="none"` and subtle open-arc cuff/crease marks). Completely eliminated visible internal elbow, knee, wrist, and shoulder circles while preserving one crisp continuous outer body stroke.
3. **Real-World Object Philosophy (`template/src/objects.tsx`):**
   - Built reusable cel-shaded real-world SVG object library (`RealCar`, `RealShip`, `RealPlane`, `RealPistol`, `RealKnife`, `RealFruitFood`, `RealWolfAnimal`) using authentic mechanical/organic proportions, multi-layer materials, and 3-value cel lighting.
4. **Mandatory 2.5D Head Turning & Body Turning (`template/src/figures.tsx`, `template/src/scenes.tsx`):**
   - Added `headTurnX` (`-1` left to `+1` right), `headTurnY` (`-1` up to `+1` down), and `bodyTurnX` (`-1` left to `+1` right) to both `WoodcutterRig` and `RiverSpiritRig`:
     - **Head Turn (`headTurnX`, `headTurnY`):** Asymmetric jawline foreshortening, opposite vertical ear parallax & far-ear occlusion behind turned cheeks, cosine eye spacing + far-eye horizontal compression, protruding nose bridge shift, and forehead fringe tracking.
     - **Body Turn (`bodyTurnX`):** Cylindrical Y-axis shoulder/hip rotation, torso width foreshortening, chest collar/vest/buckle center shift, and automatic near/far arm & leg Z-sorting.
   - Animated smooth 2.5D head and body turns across all 6 scenes in `scenes.tsx` (chopping turn, slip twist looking right & down at falling axe, grief sway in despair, awe turn toward Spirit, genuine left-right 2.5D head-shake in `S5_Test`, and gratitude turn in `S6_Reward`) and aligned Silver Axe reveal frame (`f > 24`) to voiceover caption timing.
5. **Documentation & Pipeline Enforcement (`visuals.md`, `S05_CAST_VISUALS.md`, `S07_ASSETS.md`):**
   - Mandated 2-Pass Silhouette Merge limbs, mandatory 2.5D `headTurnX`/`headTurnY`/`bodyTurnX`, `GlassShatterTransition` for personality/transformation beats, and `objects.tsx` real-world object philosophy.

---

## 12. Request 14–16: Effects Philosophy Document, Stage Rules & Mandatory Character/Contact Sheet Approval Gate
**User Prompts:**
> *create a separate md file and list them there, dont mention their implemented file location but their philosphy*
> *also list all the stages and approval strictness rules*
> *make sure that it first generated character sheet and contact sheet for verification, (images) the proceeds on approval*

### Actions Taken:
1. **Effects Philosophy Guide (`EFFECTS_PHILOSOPHY.md`):**
   - Created standalone conceptual guide documenting every non-character impact, transition/glitch/rewind, pop-up/HUD, camera/parallax, atmospheric/water/divine, and non-intrusive subtitle effect strictly by creative philosophy, timing, and visual purpose (zero implementation file paths).
2. **Enforced Character Sheet + Contact Sheet Image Gate (`template/src/sheets.tsx`, `Root.tsx`, `tools/gate.py`, `S08_STILL_QA.md`, `SKILL.md`, `AGENTS.md`):**
   - Built `<CharacterSheet />` (relative height lineup, 2.5D left/front-up/right-down/chop turnaround, seamless limbs, signature props) and `<ContactSheet />` (full 6-beat `9:16` storyboard contact grid with shot metadata) in `template/src/sheets.tsx` and registered both compositions in `Root.tsx`.
   - Updated `tools/gate.py` (`still_qa`) to **hard-require both `character_sheet.png` AND `contact_sheet.png`** plus explicit owner approval (`still_qa`) before Stage 09 scene animation (`scenes`) or Stage 10 full MP4 rendering (`render`).
   - Added optional `previewFrame` support to `useT` (`kit.tsx`) and `scenes.tsx` so `ContactSheet` displays peak action keyframes across all 6 scenes, and refined `pose="despair"` arm angles in `figures.tsx` so Woodcutter's eyes and streaming tears stay unobstructed.
   - Verified `python -m py_compile tools/gate.py`, `npx tsc --noEmit`, and rendered/inspected both `out/character_sheet.png` and `out/contact_sheet.png`.






