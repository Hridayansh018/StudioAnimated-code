# Character, Body & Clothing Rules (Blender 2.5D — Hard Gate G1)

**C1 — Bible First.** Every character must have a complete entry in `cast/CAST_BIBLE.md` (`no TODOs`) before rig code runs. `make.py check` enforces this.

**C2 — Canon Likeness, Drawn in Code (`docs/CANON_LIKENESS.md`).** Declare `Source` (`original` or `canon: <franchise> (<title + year>)`). Canon entries lock one era, list `>= 5` signature traits (`;`-separated), state `LEFT`/`RIGHT` for every mark/asymmetry, and store reference images strictly inside `cast/refs/`. Zero raster textures, image planes, or model rips are allowed in `blender/` or `web/`.

**C3 — Palette Sync Across 3D & 2D.** Character colours in `web/cast.js` (`CAST[id].pal`) and `web/index.html` (`MAT`) must share identical grounded hexes so 2D face skin/hair matches 3D neck/hair seamlessly under cel lighting.

**C4 — Face Integration (`06_face.js` + `09_cel3d.js`).**
- Project 2D faces at exact head center `HC` (`0.0` vertical offset — never offset downward into the neck/collar).
- `head_<tag>` uses depth-only `HEAD_MASK` (`colorWrite: false, depthWrite: true, castShadow: false`).
- Cut off 2D face drawing behind `Math.cos(yaw) < -0.08` so back-turned chins never poke out past 3D hair.
- Mask upper-scalp `headPath()` outline (`jawEdge` from `yy >= -16`) when `hairFront` is present, and extend `HL` sideburn/temple fill (`±2.35 rad`) behind the ear so side profiles never show a bare skin gap or black line bisecting the hair.

**C5 — Acting Faces.** Update expression keys at least every 2–4 s (`faceTrack`), add natural blinks + turn blinks (`blinkTrack`), eye darts (`dartTrack`), and text-driven `talkTrack` only while speaking.

**C6 — 8-Head Anatomy Standard (`blender/char_kit.py`).**
- Use `make_human_armature` scaled by `height_m` (chin ~1/8, chest ~2/8, navel ~3/8, crotch ~4/8, knee ~6/8, ankle ~7.6/8).
- Knees bend strictly backward; elbows bend strictly forward. Feet stay planted on `z >= 0` with heel-to-ball roll.

**C7 — Neck, Jaw Shadow & Collar Seam Construction (Mandatory):**
- **Tapered Upper Neck:** Neck half-width tapers smoothly inside the jawline (~55–65% of jaw width at join) and throat front tucks cleanly behind the chin tip.
- **Under-Jaw Cel Shadow (`SHAD_IDX`):** Every bare-neck character uses a dedicated V-shaped shadow ring (`jaw_shad_z`) assigned `<tag>_skin_sh`, dipping under the front chin/jaw and sloping upward under the back hairline (`>= 1.56 * scale`) so Front/3-4/Side show a crisp jaw cast shadow while Back stays clean.
- **Closed Collar & Hidden Seam (`SEAM_IDX`):** Never switch skin/shirt materials along an arbitrary height cut. Align `COLLAR_IDX` to a smooth `collar_z(x, y)` curve, generate a **closed-loop** collar rib (`collar_torus` with zero end-cap pinch), and place `SEAM_IDX = COLLAR_IDX + 1` nested inside the collar rib so skin starts inside the collar tube (`zero pale gap sliver`).

**C8 — Trapezius-to-Deltoid Shoulder Slope (Mandatory):**
- Shoulders follow a downward diagonal trapezius slope from the collar sides outward to the acromion, never a flat horizontal bar and never inflated corner ear-muff bumps above the clavicle line.
- Seat `SHZ` flush at the outer end of the trap slope so `arm` deltoid caps never create a double-outline crease against the torso.

**C9 — Sculpted Limbs, Hands & Pelvis/Straps (Mandatory):**
- **Arms:** Lateral deltoid sweep -> optional sleeve cuff step (`+1.5 mm`) -> bicep/tricep belly -> crisp elbow pinch -> brachioradialis upper-forearm bulge -> slim wrist flowing into articulated multi-finger `hand_geo` (`relaxed`, `fist`, `open`). Never build straight uniform-tube arms.
- **Pelvis & Thighs:** Taper pelvis cleanly below belts (`no boxy hip shelves`), sweep outer quads naturally, keep stance separation `STX` strictly wider than limb-centered straps (`tr = r * 1.02` centered on `(STX + dx, dy)` so straps never bridge across the inner-thigh gap).
- **Skirts / Coats / Dresses:** Tuck upper thighs cleanly inside the garment above the hem AND cap the garment bottom (`cap0`) so walking strides never clip thighs through cloth or leak background behind the hem.

**C10 — Anime Clothing Creation Pattern (Mandatory — Never Paper):**
- Smooth untextured garment tubes are **forbidden**. Every garment uses `sculpt_garment_folds` (`2–4 mm` normal-bending creases with `SUBSURF`) to catch cel shadows:
  - Shirts/jackets: diagonal pectoral/armpit tension folds, waist-tuck belt blousing + vertical tuck creases, sleeve cuff rims.
  - Fitted dresses/tunics: turtleneck/collar rib folds, under-bust tension creases, waist-cinch gathers above/below belts, vertical hem drape pleats.
  - Trousers: groin/hip tension creases, knee gathers, boot-top pant cuff bunching.

**C11 — Close-Fitting Sculpted 3D Hair:** Hair caps wrap snugly around `head_point`, and `add_lock` rear nape strands tuck close to the back skull (`no floating ponytail flaps unless designed as a ponytail`, zero sky pinholes behind the ear).

**C12 — No Pops & Side Integrity:** Never mirror heads or swap side-specific marks/scars/holsters. `qa_pops.py` must report 0 unplanned pops across motion sweeps and renders.

**C13 — Build Through `char_kit.py`:** All projects import `blender/char_kit.py` instead of re-implementing ad-hoc mesh primitives. `make.py check` enforces this.

**C14 — Turnaround & Bodycheck Gate (G1):** Before any shot animation or full render, run `make.py cast` and inspect the full-size 6-view 8-head turnaround (`Front`, `Back`, `Side` per character) and 4-pose `bodycheck.jpg`. Owner approves G1 before proceeding.
