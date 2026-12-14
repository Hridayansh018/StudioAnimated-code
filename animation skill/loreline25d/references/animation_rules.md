# Animation and shot rules (gates G2 stills, G3 QA)

## Story and staging
**A1 — Beats, not tableaux.** Break the script into shots of 3–8 s (never more than 12 s). Each shot carries one story beat and changes something: who moves, what they see, what they feel.

**A2 — Every shot moves.** Each shot has at least two of these:
- a camera move (push, track, pan, crane)
- character travel across the set
- a head turn or expression change
- light change (flicker, a torch switching on, headlights passing)

A locked camera on a static pose is never acceptable.

**A3 — Real depth.** Every set has a foreground, a midground, a background and far layers, each a `defineSet` layer at its own depth `d` (sky ≈ 0.05, far ≈ 0.25, buildings ≈ 0.6, ground = 1, foreground > 1), and the camera moves so they parallax. Close-ups use `drawScene(..., { dof: { focus, amt } })` so the set goes soft behind the face.

**A4 — Shot vocabulary.**
- Wides establish the place and show travel.
- Mediums show what characters do.
- Close-ups show what characters feel.
- Every emotional beat gets a close-up or medium close-up.

**A5 — Framing.**
- In wides, figures fill 25–35% of the frame height.
- Close-ups are chest-up, with the eyes on the upper third line.
- Heads never touch the frame edge.
- Feet stay above the caption band (bottom 18%) unless cropped on purpose by a close-up.
- Keep important action out of the bottom 18%.

## Motion quality
**A6 — Key poses and easing.** All motion goes through keyed values with easing (`kf`, `faceTrack`, eased world paths). Never drive limbs or heads with free-running sine waves. The only allowed periodic motion is breathing (≤ 2 px at 1080p) and lamp flicker.

**A7 — Anticipation and overshoot.**
- Fast moves (head snap, a start, a stop) get a small counter-move first (anticipation).
- They then overshoot and settle; `faceTrack` overshoots by itself.
- A head snap takes 0.25–0.4 s, a calm head turn 0.6–1.2 s.

**A8 — Walks are foot-placed.** `walkPose(phase)` places each foot on the ground for 60% of the cycle (the measured human duty factor) and swings it forward on a curve whose ends match the ground speed. The rest follows from the feet: heel strike → flat → heel-off → toe-off, knees by IK, and the hips dip at contact. Arms swing opposite the legs and the shoulders counter-rotate. To start or stop, blend the walk in or out over about 0.4 s with `mixPose(stand, walk, amp)`; never jump between cycle and stand.

**A9 — Feet never slide.** The step phase comes from the distance travelled (`phase = distance / (STRIDE * PX_PER_M)`, STRIDE in metres per step). Speed changes come from easing the distance, never from changing the cycle rate on its own. The body lab measures the planted foot against the body speed.

**A10 — Holds read.** After a strong expression, hold for at least 0.5 s with only blinks, darts and breathing. Hold a story-critical reaction for 1 s or more.

**A11 — Screen direction.** Keep each character's facing and the 180° line consistent across cuts. If someone exits screen right, they enter the next shot from screen left.

**A12 — The camera has weight.**
- Tracking cameras lag the subject by 4–10 frames.
- Pushes and dollies use ease-in and ease-out.
- A scare can kick the camera with a small jolt (≤ 1.5% of the frame).
- No instant camera teleports inside a shot.

**A13 — Transitions.** Cuts are the default. A fade is for the opening and closing. A dip to black is for time skips. No wipes or spins.

## Lighting and look (see look.md)
**A14 — One key light per scene**, motivated by something visible in the set (lamp, window, headlight, fire, moon). Characters are lit to match (C11).

**A15 — Visible light.** Every visible light source has a glow, and a beam or cone when it is aimed (street lamps, flashlights, headlights). Beams fade along their length and at their edges.

## Verification (do not skip)
**A16 — No pops.** `make.py qa` scans the final picture for one-frame spikes and sudden jumps (planned cuts excepted) and runs picture QC (`tools/video_qc.py`: black opening, unplanned flashes, freezes ≥ 1.5 s). Captions and bubbles fade in and out: one that snaps on is a pop. It must say `clean` before anything is shown to the owner. Also review a frame strip of every head turn and every start or stop of a walk by eye.

**A17 — Sound.** When there is audio, it is mixed per shot, at −14 LUFS with a true peak ≤ −1 dBTP. Voiceover credits are only spent after a `--dry` estimate and the owner's approval (AGENTS.md).

**A18 — Gates.**
- **G1:** cast sheets approved.
- **G2:** stills approved (first, middle and last frame of every shot via `make.py stills`).
- **G3:** QA clean.

Then deliver the final MP4, its contact sheet and an honest list of what still falls short. If rigs, sets or shots change after a gate, that gate is redone.
