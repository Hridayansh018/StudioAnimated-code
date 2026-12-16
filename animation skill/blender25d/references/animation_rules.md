# Animation, Camera & Gate Rules (Blender 2.5D — Gates G1, G2, G3)

## Story & Staging
**A1 — Beats, Not Tableaux.** Structure stories in 3–8 s shots (max 12 s). Every shot serves one dramatic beat and changes character travel, framing, action, or expression.

**A2 — Continuous Motion & Intent.** Every shot combines at least two of: camera push/pan/orbit/crane, character locomotion, head turn/expression beat, or motivated prop/pose action.

**A3 — Framing & Caption Safe Zones.**
- Wides frame full figures cleanly inside safe margins (`25–55%` frame height); close-ups frame chest-up with eyes near upper third (`never clipping the crown of hair or chin`).
- Keep feet and critical action clear of the bottom `16%` caption zone when VO/captions are active.

**A4 — Real 3D Camera Depth & Weight.** Use camera lens (`35–50 mm` default, `~50 mm` cinematic dialogue, narrow FOV `6.8°` orthographic-like strictly for G1 turnaround sheets), smooth eased tracking (`io2`/`sstep`), slight tracking lag, and subtle recoil on impacts (`<= 1.5%` frame). Zero instant camera teleports mid-shot.

## Motion Quality
**A5 — Smooth Keyed Curves (No Sine-Wave Limbs).** Drive arms, torso, head, and camera via keyframed tracks and eased `track()` interpolation. Never flap limbs with raw free-running sine waves or jitter loops. Only subtle breathing (`<= 2 mm`) may cycle softly at rest.

**A6 — Anticipation, Strike Arc & Recovery.** Fast strikes, turns, or starts get brief anticipation, clean arc, impact hold, and settle. Calm head turns take `0.6–1.2 s`; quick turns `0.25–0.4 s`.

**A7 — Planted Walks From Distance.** Foot stride phases match world travel speed so planted feet never skate or slide across `FLOOR`. Knees flex smoothly via IK/pole logic and hips dip gently at contact.

**A8 — Holds Read.** Hold key reactions for `>= 0.5–1.0 s` with natural blinks, micro-darts, and breathing.

**A9 — Screen Direction.** Respect the 180° axis across cuts.

**A10 — Smooth Rendering Frame Rate.** Render at native `30 fps` (`1920x1080`) with smooth per-frame animation (`never step/hold frame updates to 12 fps unless explicitly asked for a stylized impact beat`).

## Gates & Verification
**A11 — Never Render Full Video Before Approval.** Never run full multi-hundred-frame video renders when iterating on anatomy, clothes, or look: export + verify G1 turnaround + targeted stills first.

**A12 — Gate G1 (`make.py cast`).** Run Blender export + 6-view 8-head turnaround sheet + 4-pose `bodycheck.jpg` + pop scan. Inspect every view and obtain owner approval before animating full shots.

**A13 — Gate G2 (`make.py stills`).** Render first/mid/last frames of every shot into `build/stills/sheet.jpg`. Verify zero clipping (thighs/straps/skirts/hair seams/collar), clean cel shadows, and accurate expressions. Owner approves before full video render.

**A14 — Voice-Over Credits Gate.** Run `python -I tools/make_vo.py <project> --dry` and get explicit owner approval before spending any `ai33.pro` credits.

**A15 — Audio Mix (`make.py audio`).** When audio exists, mix per-scene beds/SFX ducked under `audio/vo.mp3` and verify `-14 LUFS ±1` and true peak `<= -1 dBTP`.

**A16 — Gate G3 (`make.py qa`).** Run `qa_pops.py` (0 unplanned pops, planned shot cuts skipped), `tools/video_qc.py` (0 errors, no black opening, no unplanned flashes or freezes), and `tools/audio_qc.py`. Deliver `build/<title>.mp4` and `build/review/contact-*.jpg` only when QA reports `clean`.

**A17 — Supersede Approvals on Change.** Any edit to `char_kit.py`, `rig.py`, `cast.js`, or `09_cel3d.js` invalidates prior G1/G2 approvals; re-render sheets/stills and confirm before full render.

**A18 — Strict Engine Isolation.** Only `animation skill/blender25d/` is permitted. Legacy Remotion, canvas-2D rig, or unshadowed flat renders are blocked by `make.py check`.
