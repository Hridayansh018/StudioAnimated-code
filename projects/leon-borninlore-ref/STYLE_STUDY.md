# Born in Lore — Style Study

**Source studied:** "What If You Were Born as Leon S. Kennedy? | Resident Evil" (@Borninlore, uploaded 2026-12-12, 12:48, 16:9).
**Method:** 6 contact sheets (1 frame / 4 s), 8 full-resolution frames, two 8-second motion strips at 4 fps, ffmpeg scene-cut detection, EBU R128 loudness, and the English caption track for narration pace. All files are in `analysis/`.

This file describes the *style*: how it looks, moves, sounds and is paced. Their script, character drawings and shot compositions belong to the channel. Loreline videos borrow the grammar, never the artwork, wording or specific shots.

---

## 1. Format and structure

| Item | Measured / observed |
|---|---|
| Aspect | 16:9, 1280×720 delivered (authored at 1920×1080), 30 fps |
| Length | 12:48 for a whole life story |
| Structure | ~95 s cold-open **Prologue**, then 9 numbered chapters (`I · First Day` … `IX · Reporting for Duty`), each 30–155 s |
| Chapter card | Near-black screen, small red wax-seal logo, letter-spaced small caps "CHAPTER I", chapter name in a serif blackletter-ish display face, `@borninlore` underneath. Holds ~2 s. |
| Watermark | Small red seal + `@borninlore` in italic serif, bottom-left or top-centre, ~60% opacity |
| Subscribe nudge | Once, around 1:30: a small cream card with logo, "subscribe for the next life", red SUBSCRIBE button and a bell, sliding in at top-right |

**Hook formula (first 15 s):** list the extremes the viewer will survive → tease the thing that "almost kills you" → hard reset to "But right now? You're a baby." The whole video is second person ("you").

## 2. Narration

| Item | Measured |
|---|---|
| Pace | **~167 words per minute**, 2,096 words in 12:48 |
| Sentence length | Captions average **6.4 words per cue**: short, punchy fragments ("No badge." "No gun.") |
| Voice | One calm, dry, slightly wry male narrator; no character voice acting; dialogue is shown in speech bubbles, not voiced |
| Devices | Second person throughout; dates and times as anchors; short repeated phrases that pay off at the end (callbacks to the first day); ironic understatement after big events |

## 3. Pacing and editing

- **Scene-cut detector:** 122 hard changes; mean 6.3 s, median 4.2 s. In the opening minute cuts land every **2–20 s**. Detection misses dissolves and in-shot camera moves, so the *visual* change rate is closer to one new composition every **3–5 s**.
- **Every image moves.** There is no static hold: a slow push-in, lateral pan, or parallax drift (foreground railing / trees / pumps move faster than the background) runs under every shot.
- **Cut vocabulary:** hard cut on a narration beat (most common), soft cross-dissolve between times or places, dip-to-black into chapter cards, occasional quick flash on gunshots and explosions.
- **Shot pattern per beat:** establishing wide (place + time label) → character walks or drives in → two-shot close-up with a line of dialogue in a bubble → insert of a prop (letter, calendar, badge, photo) carrying a date or a joke → next place.

## 4. Visual language

### 4.1 Rendering
- **Flat-vector motion comic, not painterly.** Shapes are clean filled polygons with soft linear/radial gradients. There is **little or no outline** on backgrounds; characters have thin dark line work only on features (eyes, brows, nose ridge, lips, hair strands, clothing folds).
- **Two-tone cel shading on characters:** base + one shadow shape, plus a light rim on the side facing the key light. Faces are semi-realistic and long, with narrow eyes, defined jaw and a straight nose drawn as one side-shadow plane.
- **Lighting does the mood.** Each scene is lit by one dominant source: moonlight blue, sodium-orange fire, fluorescent cyan-white, dusk magenta-gold. Heavy vignette, soft bloom on lamps and headlights, light volumetric cones under ceiling lamps.
- **Depth:** 3–5 layers (sky, far silhouettes, mid set, characters, near foreground); far layers are desaturated and lower contrast; a soft blur on the deepest layer in close-ups (fake depth of field).
- **Texture:** almost none, apart from a faint paper grain on documents and light film grain in dark scenes.

### 4.2 Palette by mood

| Mood | Key colours (approx.) |
|---|---|
| Night city / exterior | `#0d1424` sky, `#1b2740` sets, `#e9b867` window lights, `#9fb6d8` moon rim |
| Fire / chaos | `#2a120c` shadow, `#c2481c` mid, `#ffb347` flame core, `#fff1c4` hot spots |
| Interior office / station | `#3a2a20` wood, `#c9a46b` brass, `#2e3a2f` green shade, `#efe6cf` lamp |
| Fluorescent lab / garage | `#1e2626` base, `#5e7a7a` mid, `#e8fbff` tube light |
| Dusk / dawn | `#2b1d3a` top, `#c0617a` mid, `#f4b66b` horizon |
| Paper props | `#efe3c4` paper, `#3b2a1e` ink, `#c62a2a` stamp red, `#f2c94c` highlighter yellow |

### 4.3 Characters and motion
- **Puppet rigs**, cut-out style: the head, torso, upper arms, forearms and legs are separate pieces. Motion is economical: blinks, eye darts, small head turns, a hand lift, a walk cycle across a wide shot.
- Wide shots use **small full-body figures** (about 25–35% of frame height); emotion is carried by **chest-up close-ups** placed low in frame, often two characters side by side looking slightly off-camera.
- Walk-ins and drive-ins are the main locomotion; action (shots, explosions) is shown with a flash, a pose change and debris rather than long fight choreography.

### 4.4 Graphic overlays (the signature layer)
1. **Rubber-stamp captions**: red, rotated about −8°, double border, distressed ink ("DAY 1 · 1998", "4 DAYS LATE", "TEN MINUTES"). They punch in with a quick scale-down and a tiny shake.
2. **Location tags**: a small cream rounded tag with dark bold sans text (place name) plus a tiny subtitle line (year / region), slightly rotated, top area.
3. **Game/era banner**: a slim dark pill at top-right with letter-spaced small caps ("GAME · PLACE · YEAR").
4. **Name tags**: cream lozenge with bold condensed caps under or beside a character ("SHERRY BIRKIN").
5. **Speech bubbles**: white rounded rectangle, black bold sans, 1–2 short lines, a tail toward the speaker; pop in with an overshoot.
6. **Big year numerals**: white chunky rounded display type with soft shadow ("2006") for time jumps.
7. **Paper props as full-frame inserts**: letters, calendars with red X marks and a circled date, ID badges on lanyards, Polaroids, wanted posters, classified folders, pinboards with red string. A highlighter or red pen often animates on them (strike-through, circle, tick).
8. **Hand-drawn marks**: red check marks, circles and strike-throughs drawn on over ~0.4 s.

### 4.5 Typography
- Display: heavy slab/serif caps for titles and posters (Rockwell / Alfa Slab feel).
- Chapter titles: decorative serif in small size on black.
- UI and bubbles: bold geometric sans (Montserrat / Nunito Black feel).
- Stamps: condensed bold caps inside a double rule.

## 5. Sound
- **Integrated loudness ≈ −14.2 LUFS** (first 2 min), i.e. YouTube-normalised.
- Narration on top, dry and close. A low, slow, minor-key ambient/orchestral bed underneath, ducked under the voice.
- Foley-level SFX on almost every insert: paper slide, stamp thump, pen scratch, phone ring, engine and rain, crackling fire, gunshot with a short reverb tail.
- Music swells only in gaps and on chapter cards.

## 6. Checklist for a Loreline video in this style
- [ ] Second-person narration, ~160–170 wpm, fragments of 4–8 words
- [ ] Cold open hook in ≤15 s, then a dated "you're a baby / day one" reset
- [ ] New composition every 3–5 s; nothing holds still (push, pan or parallax on every shot)
- [ ] One dominant light per scene; vignette and bloom; desaturated far layers
- [ ] Flat gradient shapes with almost no outlines on sets; two-tone faces with a rim light
- [ ] At least one overlay device per 10 s: stamp, location tag, bubble, year numeral or paper insert
- [ ] Chapter cards on black with our own mark (Loreline), never theirs
- [ ] SFX on every insert; master at −14 LUFS, ≤ −1 dBTP
- [ ] Original script, characters drawn by us, shots composed by us; no reuse of their frames, text or layouts
