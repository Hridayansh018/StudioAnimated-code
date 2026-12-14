---
name: loreline25d
description: The one StudioAnimated engine. Makes Loreline 2.5D story videos for any game, anime, film or original story. Flat cel-shaded characters drawn in code (a 3D-projected turning head, 19 expressions, lip sync, a keyed walk) act inside painted flat sets built from layers at different depths, with a camera that parallaxes them, depth of field, haze, glowing lights, narration captions, voice-over with comic pauses, synthesized music and SFX, and picture and loudness QA. Holds the cast bible, the canon-likeness rule, the strict character, animation and look rules, the gates and the one-command build.
---

# Loreline 2.5D

This is the only engine. Every video (a game, an anime, a film, a book or an original story) is made here. The older engines (cinematic, animation, blender25d, Remotion) are in `archive/engines/` for reference and are not used for new work.

**What "2.5D" means here:** everything is drawn flat (2D shapes, ink lines, cel shading), but the set is a stack of layers at different depths. When the camera moves, near layers slide more than far ones (parallax), far layers sink into haze, and close-ups blur the set behind the face (depth of field). Characters have a 3D-projected head that turns smoothly. The picture is drawn by code on a canvas in a browser, and every pixel is a function of time.

**Backgrounds are made per story.** Each story gets its own sets in code (a street, a castle hall, a spaceship corridor, a forest): you describe the place in layers, and `src/10_sets.js` paints and moves them. Nothing is downloaded or traced.

Read before starting (hard rules): [references/character_rules.md](references/character_rules.md) (C1–C12), [references/animation_rules.md](references/animation_rules.md) (A1–A18), [references/look.md](references/look.md) (L1–L9), [docs/CANON_LIKENESS.md](../../docs/CANON_LIKENESS.md) (L1–L7) and [docs/stages/S03_SCRIPT.md](../../docs/stages/S03_SCRIPT.md) (narration voice, humour and pauses).

## Start a project
```
python -I tools/new_2d_animation.py <slug>          # -> projects/<slug>-loreline25d/  (refuses to overwrite)
```
Needs Node 20+ (with Playwright + Chromium, installed by the scaffolder), ffmpeg, and Python with numpy + scipy for the sound. The new project is a working 14 s example ("Night Watch"): render it once to see the engine work, then replace it with your story.

## Project layout
| Path | What |
|---|---|
| `cast/CAST_BIBLE.md` | canon for every character: `Source`, era, likeness checklist, references, colours, marks with sides (fill it first: C1, C2) |
| `cast/refs/` | reference images for canon characters. Only people look at them; no build step reads them |
| `script_v1.md` | narration, one `## N. Title` section per voice part, with `[PAUSE]`, `[ASIDE: ...]`, `[FACE: ...]`, `[SFX: ...]` |
| `vo_config.json` | narrator voice id, speed, pause tidy-up, pronunciations (`spell`) |
| `src/beats.json` | title, duration, fps, fades, `shots[]` (`name`, `at`, optional `in` for a dissolve or dip), `cues{}` for sound, `narration[]` fallback captions, optional `flashes[]` and `video_qc{}` |
| `src/00_core.js` – `04_kit.js` | maths, noise, colour, paths, ink and paint helpers, nature kit (trees, clouds, grass) |
| `src/05_flat.js` | flat motion-comic kit: gradients, `glow`, `cone`, `rain`, captions, stamps, location tags, speech bubbles, chapter card, the Loreline mark |
| `src/06_face.js` | face kit: 3D-projected head, `EXPR` (19 expressions), `faceTrack`, `blinkTrack`, `dartTrack`, `talkTrack`, `litLayer` |
| `src/07_body.js` | full-body rig built on real human proportions: one-piece limbs, IK knees, rolling feet, real hands; foot-placed walk (`walkPose`, `STRIDE`), pose library `POSES`, `standPose`, `mixPose`, `arm()` / `leg()`, side-safe `facing` |
| `src/08_cast.js` | one object per character: `pal`, `hairBack`, `hairFront`, `torso` |
| `src/10_sets.js` | 2.5D sets: `defineSet`, `drawScene` (layers + actors + depth of field + haze), `toScreen`, `camAt`, `camFollow`, `actorLight`, painting helpers (`block`, `roomWindow`, `shopfront`, `streetLamp`, `skyline`) |
| `src/15_vo.js` | written by `tools/make_vo.py --join`: narration captions timed to the voice (do not edit) |
| `src/20_shots.js` | the story: sets, then one `shot(name, t0, t1, prep, draw)` per beat, plus `window.overlay` for captions |
| `src/90_sheets.js` | `CAST` list, cast sheets, the body lab (`renderBodyLab`, `bodyCheck`: bones, ground, slide, joint jumps) and the motion sweeps for the pop scan |
| `src/99_main.js` | timeline, transitions, film finish, the player |
| `audio/audio.py` | music and SFX on the `beats.json` cues (numpy synth, no samples) |
| `tools/make.py` | the driver (below) |
| `tools/qa_pops.py` | the pop / glitch scan |

## Workflow and gates
1. **Script.** Write `script_v1.md` in the Loreline voice: a bit funny, with real pauses and cute or wry asides (`docs/stages/S03_SCRIPT.md`). `make.py check` enforces the `[PAUSE]` and `[ASIDE]` density.
2. **Shots.** Split the story into 3–8 s beats (A1), each with a shot type, a camera move and a change (A2). Put the shot start times in `src/beats.json`.
3. **Cast.** Fill `cast/CAST_BIBLE.md` (and `cast/refs/` for canon characters), then build each character in `src/08_cast.js` and list it in `CAST` in `src/90_sheets.js`. Run `python -I tools/make.py cast`: the body check must report 0 problems (C10) and the sweep scan must be clean (C9); look at `build/qa/bodylab.png`. Inspect `build/cast/*_sheet.png` against the bible and tick every likeness trait. **Gate G1:** the owner approves the sheets.
4. **Sets.** In `src/20_shots.js`, build each place with `defineSet`: sky, far, buildings or walls, the ground the actors stand on, and a foreground layer; one motivated key light with glow and a pool (A14, A15, L6); story-specific detail at three scales (L5).
5. **Performance.** Write each shot: walking through `walkPose(distance / (STRIDE * PX_PER_M))` (A9), an expression key every 2–4 s (C5), blinks, eye darts, talk for spoken lines, a camera that lags and eases (A12), depth of field on close-ups.
6. **Stills.** Run `python -I tools/make.py stills` and check `build/stills/sheet.jpg`: framing (A5), light (A14, C11), depth (A3) and on-model characters. **Gate G2:** the owner approves the stills.
7. **Voice (optional).** From the repo root: `python -I tools/make_vo.py <project> --dry`, then **stop and get the owner's approval for the credits**, then run it without a flag, then `--post` and `--join`. Never print or commit `.env`.
8. **Render.** Run `python -I tools/make.py all`: sound (`audio/audio.py`, with the music ducked under `audio/vo.mp3`), the HTML and MP4 build, then QA. **Gate G3:** QA reports `clean` (pop scan, picture QC, −14 LUFS ±1 and true peak ≤ −1 dBTP).
9. **Deliver** `build/<title>.mp4`, `build/<title>.html` (plays with sound in a browser), `build/review/contact-*.jpg`, the QC sheets in `build/qc/`, and an honest list of what still falls short.

## Making a new set (the part that changes with every story)
```js
defineSet('throne_room', {
  w: 2600, h: 1300, home: [W / 2, H / 2],
  haze: { col: '#3a2a20', amt: 0.3 },
  light: { L: -1, key: '#ffb060', keyAmt: 0.18, fill: '#5a6fa8', fillAmt: 0.15 },  // braziers on screen left
  layers: [
    { d: 0.05, paint: g => { /* back wall gradient, high windows */ } },
    { d: 0.4,  paint: g => { /* far pillars, banners (our own emblems, no logos) */ } },
    { d: 1,    paint: g => { /* floor the actors stand on, rug, steps, throne */ }, live: (g, t) => { /* fire flicker */ } },
    { d: 1.5, blur: 4, paint: g => { /* a pillar edge in front of the camera */ } },
  ],
});
// in a shot:
drawScene(g, 'throne_room', cam, t, [{ d: 1, draw: c => body(c, x, GROUND, h, KING, pose, { facing: -1, L: -1, head: {...} }) }], { dof: { focus: 1, amt: 6 } });
```
Static layers are painted once and cached, so a frame costs a few image draws. Put anything that changes over time (flicker, rain, a moving light) in `live`.

## Rules that are easy to break
- **Never** use a sine wave on limbs (A6), slide feet (A9), or pop a shape, caption or light on or off in one frame (C9, A16).
- **Never** mirror a head or let a scar or patch change sides (C7).
- **Canon characters look exactly like canon, drawn by our code** (C2, `docs/CANON_LIKENESS.md`): a locked era, at least 5 likeness traits ticked on the G1 sheets, references only in `cast/refs/`, no raster images in `src/`, and no franchise or studio logos on screen or in thumbnails (L9). Original characters must not resemble a franchise character.
- **After any change** to the rig, palette or bible, run `make.py cast` and get approval again. After any shot change, run `stills` again.
- **Voice credits** are spent only after `--dry` and the owner's yes.
