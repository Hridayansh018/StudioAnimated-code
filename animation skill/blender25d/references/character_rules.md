# Character rules (hard gate: G1 cast approval before any shot)

**C1 — The bible is canon.** Every character has a complete entry in `cast/CAST_BIBLE.md` before any rig code is written: hex colours for every part, height, silhouette hook, marks with their side, outfit, props, the "never" list. `tools/make.py check` fails on any `TODO`.

**C2 — Our own designs.** Every character is a Loreline design. For a story inspired by an outside game, anime, manga, film or book, design our own character for that role. Do not copy a studio's character design (face, hairstyle, costume, logos) or another channel's artwork. Style can be learned from references; designs are always ours.

**C3 — One palette object per character.** `rig/08_cast.js` holds a single `pal` that the bust, the full body and every sheet read. No colour literals for a character anywhere else.

**C4 — Face construction (the house face).**
- The face is a long shape, widest at the cheekbones, with straight jaw lines into a squared chin. Women and kids get their own width and depth curves, but stay in the same family.
- Shading is two-tone: one hard-edged shadow plane on the far side of the face, fixed to the world light so it slides as the head turns. Add cut shadows on the side of the nose, under the nose, under the lip and under the jaw.
- A cool rim light runs along the shadow edge.
- The outer line is heavy and thicker on the shadow side; lines inside the face are thin and warm brown.
- Eyes are small almonds with a heavy upper lid, a catchlight on the light side and a tear duct. Brows are thick and tapered.

**C5 — Faces act.** Every on-screen character has a `faceTrack` with a new key at least every 2–4 s, matched to the story beat:
- anticipation → wary or determined
- a scare → shocked, then fear
- a hit → shocked, then pain
- a joke → smug or skeptical
- a loss → sad or grief

They also have a `blinkTrack` (natural blinks plus a forced blink on every head turn) and a `dartTrack` (eye darts). Use `talkTrack` only while that character speaks, driven by the line's text.

**C6 — Expression range.** Use the 19 presets as the vocabulary (neutral, determined, wary, worried, fear, shocked, surprised, angry, furious, sad, grief, smug, skeptical, relieved, smile, laugh, pain, disgust, thinking). Add new presets to `EXPR`, not one-off parameter values in a shot.

**C7 — Sides never swap.**
- A scar, tattoo, patch, hair parting or prop belongs to the character's own left or right, written in the bible.
- Bodies may mirror, but pieces keep their identity: the rig maps left and right to near and far.
- Heads are never mirrored; only their yaw flips.
- Never flip a character card with a negative scale in Blender.

**C8 — Heads turn on the head model, not by swapping drawings.** Use `face()` yaw from −0.72 to 0.72, pitch from −0.25 to 0.25, and roll. Beyond 0.72, cut to a new angle; don't stretch the rig.

**C9 — No pops, ever.** Nothing may switch on or off, or jump between consecutive frames:
- Points that rotate past the visible edge are pinned to it (`H.Av`).
- Parts fade or narrow in and out over a band (`sband`), never with `if (x > k)`.
- Two outline routes share a point count and blend.

`make.py cast` runs a dense sweep of turns, nods, blinks and the walk cycle through `qa_pops.py`. It must come back clean before G1.

**C10 — Proportions.**
- Adults are about 6.8 heads tall (the head is ~14.6% of the height: the house style runs slightly heroic-cartoon).
- `heightScale` comes from the bible, and cards use real metres (`mPerPx` = height ÷ figure px).
- Two characters side by side must show the bible's height difference.

**C11 — Lit to the set.** Each card's `light` (key and fill colours, key side `L`) matches the shot's real key light in Blender, in colour and direction. A key light on the right means `L: 1`. A character's light never contradicts the set's.

**C12 — Sheets before shots (gate G1).** For every character, `make.py cast` writes:
- a turnaround (5 yaws)
- all expressions on the real head
- the stand pose facing both ways
- the 8-frame walk cycle

Inspect them against the bible field by field, then get the owner's approval. If the rig, palette or bible changes after approval, render the sheets again and ask again.
