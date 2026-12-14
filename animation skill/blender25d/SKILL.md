---
name: blender25d
description: Make Loreline 2.5D story videos. Flat cel-shaded characters from a canvas rig (turning heads, 19 expressions, lip sync, a keyed walk) act on cards inside real 3D Blender sets with cel materials, ink lines, haze, light beams, a moving camera and depth of field. Use for any Loreline episode or scene that needs sets with depth, camera moves through space, or the motion-comic night look. Holds the cast bible, the strict character and animation rules, the gates and the one-command build.
---

# Loreline 2.5D (Blender)

Characters are 2D and drawn in code: `rig/*.js` on a canvas, using the face kit, the body rig and the cast. Each frame is exported as a transparent PNG and placed on a card in a 3D set that Blender builds in Python (`blender/`). Blender supplies the depth, parallax, real lights, beams, haze and depth of field. ffmpeg grades and joins the shots.

Read before starting: [references/character_rules.md](references/character_rules.md) (C1–C12), [references/animation_rules.md](references/animation_rules.md) (A1–A18), [references/look.md](references/look.md) (L1–L9). They are hard rules.

## Start a project
```
python -I tools/new_2d_animation.py <slug> --skill blender25d      # -> projects/<slug>-blender25d/
```
Needs node (and Playwright), ffmpeg and Blender 4.2+ (5.x tested). Set `BLENDER` or pass `--blender <path>` if Blender is not in the default place.

## Project layout
| Path | What |
|---|---|
| `episode.json` | title, fps, shots (`id`, `dur`, `in`), audio mix path |
| `cast/CAST_BIBLE.md` | canon for every character: `Source`, era, likeness checklist, references (fill it first; C1, C2) |
| `rig/06_face.js` | face kit: 3D-projected head, house face style, `EXPR`, `faceTrack`, `blinkTrack`, `dartTrack`, `talkTrack` |
| `rig/07_body.js` | full-body rig (three-quarter view), keyed walk cycle, `body()`, side-safe mirroring |
| `rig/08_cast.js` | one object per character: `pal`, `hairBack`, `hairFront`, `torso` |
| `rig/20_episode.js` | performance: per shot, each character's card (`kind`, size, anchor, `mPerPx`, `light`) and `frame(t)` returning `draw` and `world` |
| `rig/90_sheets.js` | cast sheets and glitch sweeps |
| `blender/lib25d.py` | toolkit: `setup`, `toon`, `glow`, `glass`, `sky`, `box`/`cyl`/`quads`/`disc`/`text`, `light`, `beam`, `card`, `hand_light`, `camera`, `key_each_frame`, `render` |
| `blender/sets/*.py` | reusable sets (`street.py` example) |
| `blender/shots/<id>.py` | one `build(ctx, L)` per shot: set, cards, lights, camera keys |
| `tools/make.py` | the driver (below) |
| `tools/qa_pops.py` | glitch scan |

## Workflow and gates
1. **Script to shots.** Split the script into 3–8 s beats (A1), with a shot type and camera move for each, and write `episode.json`.
2. **Cast.** Fill `cast/CAST_BIBLE.md`, then build each character in `rig/08_cast.js`. Run `python -I tools/make.py cast`. The sweep scan must be clean (C9). Inspect `build/cast/*_sheet.png` against the bible. **Gate G1:** the owner approves the sheets.
3. **Performance.** In `rig/20_episode.js`, write each shot's character tracks: an expression key every 2–4 s, blinks, darts, talk for spoken lines, walking through `walkPose(distance / STRIDE)`, and the light matched to the set.
4. **Sets and shots.** Build the sets in `blender/sets/` and the shots in `blender/shots/<id>.py`: foreground, mid, back and far depth; one motivated key light; beams and glows; a camera with lag and easing; depth of field on close-ups.
5. **Stills.** Run `python -I tools/make.py stills --pct 50`, then check `build/stills/sheet.jpg`: framing (A5), light (A14, C11), depth (A3) and on-model characters. **Gate G2:** the owner approves the stills.
6. **Render.** Run `python -I tools/make.py all`. It renders the layers, the shots (about 2 s a frame at 1080p on an iGPU, so run it in the background), the composite and the QA. **Gate G3:** QA reports `clean`.
7. **Deliver** `build/<title>.mp4`, `build/review/contact.jpg` and an honest list of what still falls short.

## Rules that are easy to break
- **Never** use a sine wave on limbs (A6), slide feet (A9) or pop a shape on a turn (C9).
- **Never** mirror a head or let a scar or patch change sides (C7).
- **Canon characters look exactly like canon, drawn by our code** (C2, `docs/CANON_LIKENESS.md`): a locked era, at least 5 likeness traits ticked on the G1 sheets, references only in `cast/refs/`, no raster images in `rig/` or `blender/`, and no franchise logos on screen or in thumbnails (L9). Original characters must not resemble a franchise character.
- **After any change** to the rig, palette or bible, run `make.py cast` and get approval again. After any shot change, run `stills` again.
