# Master Visual & Animation Style Guide (`visuals.md`)

**Scope:** Visual Creation Only (Art Direction, Character Anatomy, Limb Rigging & Puppet Mechanics, Body Movement, Color & Lighting, Camera, and Motion VFX).  
**Style Reference:** *Born in Lore* (`@Borninlore`) — High-Retention Stylized 2D/2.5D Motion-Comic, Puppet-Rigged & Cel-Shaded Digital Illustration.  
**Rule:** This guide is **100% story- and character-agnostic**. Apply these universal visual, anatomical, and motion rules to *any* original character or narrative.

---

## 1. Core Visual Identity

The aesthetic fuses **modern graphic novel / comic art** with **semi-anime digital illustration**, driven by **2.5D Z-depth parallax** and **modular 2D cutout + puppet-pin animation** (characteristic of After Effects / Spine / SVG motion-comic pipelines).

- **Medium:** Clean digital ink / tapered vector linework layered with hard-edged cel shadows, soft airbrush gradients, and crisp rim lighting.
- **Silhouette Philosophy:** Smooth, organic, anatomically tapered contours. Zero sharp/boxy corners on flesh or draped cloth; high silhouette readability even at small mobile thumbnail sizes.
- **Depth Separation:** Characters and foreground props are always decoupled from backgrounds onto distinct Z-planes using atmospheric haze, background desaturation, directional rim lighting, and soft cast shadows.

---

## 2. Character Anatomy & Limb Structure (Deep Specification)

Characters must read as **solid, weighty, articulated beings**—never stick figures, wireframes, or uniform-width noodle tubes.

### 2.1 Proportions & Age Scaling
- **Adults:** Stylized semi-anime / graphic-novel (`1 : 6.5` to `1 : 7.5` head-to-body ratio), broad upper frame tapering to the waist.
- **Youth / Children:** Softer, slightly rounder proportions (`1 : 4.5` to `1 : 5.5`), larger relative eyes, softer jawline.
- **Organic Torso Construction:** Built from curved ribcage + tapered waist + pelvis/hip block (`S`-curve spine posture), never a plain pill or straight rectangle.

### 2.2 Multi-Segment Limb Architecture & 2-Pass Seamless Outlines (NO Joint Circles)
Every limb is built from **overlapping, tapered anatomical segments** rendered via a **2-Pass Silhouette Merge** so rotations never expose circular joint rings or internal strokes while preserving one clean continuous outer body stroke:

1. **2-Pass Silhouette Merge Rule (MANDATORY):**
   - **Pass 1 (Ink Silhouette):** Render upper segment + lower segment + joint bridge circle + hand/boot base filled with the outline ink color and thick outer stroke (`~5px`, `strokeLinejoin="round"`).
   - **Pass 2 (Seamless Interior Fills):** Re-render the interior fills with **`stroke="none"`** and a matching joint-fill blend circle (plus only a subtle single-arc outer cuff hem or `1.5px` shadow crease — **never** a full closed dark circle around the elbow, knee, or wrist).
2. **Arm Chain (Shoulder -> Upper Arm -> Elbow -> Forearm -> Wrist -> Hand):**
   - **Shoulder / Deltoid Cap:** Rounded muscle mass overlapping the torso socket seamlessly.
   - **Upper Arm:** Fuller near the deltoid, tapering slightly toward the elbow.
   - **Elbow Joint:** Seamless fill blend hidden inside the sleeve or skin fold so bending from `0°` to `140°` remains completely continuous without visible circular outlines.
   - **Forearm:** Muscular swell below the elbow tapering smoothly to a narrow wrist (`~60%` of bicep width).
   - **Hand:** Sculpted palm wedge (`HandPass`) merged seamlessly into the wrist (`open`, `grip`, and `relaxed` poses—never a floating circle or wrist ring).
3. **Leg Chain (Hip -> Thigh -> Knee -> Shin/Calf -> Ankle -> Foot):**
   - **Hip / Thigh:** Full volume curving outward on the quadriceps and tapering to the knee, anchored at pelvis-tracked `leftHipX`/`rightHipX` so legs never X-cross abnormally.
   - **Knee:** Seamless cloth blend with a single subtle crease line (no circular ring).
   - **Shin / Calf & Boot:** Distinct posterior calf curve tapering cleanly into a grounded boot collar (`M -11 -6 Q 0 -3 11 -6`).

### 2.3 Forced Perspective & Elastic Limbs
- **Forced Perspective Scaling:** Limbs reaching or striking toward the camera scale up smoothly (`1.15x` to `1.45x` on the forearm/hand or forward foot) to create dramatic 3D depth inside a 2D canvas.
- **Elastic Stretch & Smear Frames:** During ultra-fast swings, lunges, or transformations, limbs briefly elongate (`10%–25%` along the motion vector) or swap for a 1–2 frame painted/vector **motion smear** along the arc trajectory before snapping back to normal proportions on impact.

### 2.4 2D Cutout Rigging & Layer Hierarchy (Z-Index)
Maintain strict anatomical pivot sockets (`shoulder`, `elbow`, `wrist`, `hip`, `knee`, `ankle`, `neck_base`, `waist`) and back-to-front layer ordering:

```text
Layer Order (Back to Front):
1. Ground Cast Shadow (soft dark ellipse anchored to feet)
2. Back Hair / Cape / Flowing Drapery
3. Back Arm (Deltoid -> Upper Arm -> Elbow Cap -> Forearm -> Hand)
4. Back Leg (Hip -> Thigh -> Knee -> Calf -> Foot)
5. Torso (Pelvis -> Waist -> Ribcage/Chest -> Collar/Neck)
6. Front Leg (Hip -> Thigh -> Knee -> Calf -> Foot)
7. Head (Jaw/Skull -> Ears -> Facial Rig -> Front Hair / Headgear)
8. Front Arm (Deltoid -> Upper Arm -> Elbow Cap -> Forearm -> Hand)
9. Held Props & Foreground Rim-Light Overlays
```

### 2.5 Canonical Story Fidelity, Per-Character Height & Traits (MANDATORY)
While **limb rigging, joint caps, and cel-shading always follow this guide**, you MUST **never** reuse generic character faces, heights, or outfits across different stories:
- **Exact Story/Context Appearance:** Every character must be drawn in `src/figures.tsx` to match their canonical identity from the provided story, game, or lore (`cast_bible.md` + `VISUAL_FACTS.md`)—matching their exact facial bone structure, skin tone, hair/beard/stubble, scars (side-accurate!), masks/helmets/hoods, age stage, and iconic costume. *(Reference principle: just as *Born in Lore* translates CJ, John Marston, Ghost, Master Chief, or Ezio Auditore into stylized 2D while keeping every canonical trait immediately recognizable.)*
- **Explicit Per-Character Height & Build:** Define each character's relative `heightScale` (e.g., child `0.68`, average adult `1.00`, towering armored giant `1.28`) and shoulder/torso width (`build`: `slim | athletic | heavy | armored`) in `cast_bible.md` and render them at true relative scale whenever multiple characters share a frame.
- **Lineup Verification:** Before animating scenes, render a full-cast height & appearance lineup still (`Stage 8`) to verify faces, heights, scars, and outfits against `cast_bible.md`.

---

## 3. Facial Rig, Eyes & Expressions (Human + Anime Hybrid)

Faces carry the emotional retention of every shot. Never use flat circle eyes or static single-line mouths.

### 3.1 Facial Anatomy
- **Jaw & Cheek Contour:** Tapered chin and softly curved cheekbones using continuous Bézier curves (never a geometric circle).
- **Nose:** Angled bridge shadow + subtle tip/nostril highlight (no oversized cartoon triangles).
- **Mouth & Lips:** Defined upper lip shadow + subtle lower lip specular sheen. Required expression presets:
  - *Stoic / Neutral:* Calm horizontal curve with subtle corner dimple shadows.
  - *Gasp / Shock:* Vertical oval cavity with upper teeth edge.
  - *Grief / Anguish:* Downward curved corners with subtle chin tension.
  - *Triumph / Warm Smile:* Curved open mouth revealing upper teeth and lifted cheeks.
  - *Speaking:* Dynamic vertical/horizontal aperture synced to cadence.

### 3.2 6-Layer Eye Rig
1. **Double Eyelid Crease:** Thin curved line (`1px–1.5px`) tracking just above the upper lash.
2. **Upper Eyelash:** Thick, tapered dark lash line (`2.5px–3.5px`) defining the almond eye curve.
3. **Sclera:** Soft off-white (`#F8FAFC`) with a subtle upper-lid cast shadow gradient.
4. **Iris:** Multi-stop vertical gradient (rich midtone -> deep upper shadow -> bright bottom bounce reflection).
5. **Pupil:** Deep core (`#0B090A`) that **contracts tightly (`0.65x`) on sudden shock/terror** and **dilates (`1.25x`) on awe/wonder/grief**.
6. **Dual Specular Catchlights:** One crisp upper-left primary gleam + one small lower-right secondary twinkle.

### 3.3 Eye & Brow Motion
- **Gaze Tracking (`gazeX`, `gazeY`):** Shift iris + pupil smoothly inside the sclera bounds (`±3.5px` X, `±2.5px` Y) to track props, off-screen threats, or other characters.
- **Natural Blinking:** Periodic 3–4 frame closure every `90–120 frames` (`3–4s`), snapping the upper lash down into a relaxed arc.
- **Expressive Brows:** Independent vertical offset and angle (`neutral`, `furrowed/intense`, `worried/slanted`, `arched/shocked`).

### 3.4 Mandatory 2.5D Head Turn & Body Turn Animation (`headTurnX`, `headTurnY`, `bodyTurnX`)
Characters must **never stay locked to a static front-facing plate**. Every character rig MUST support cylindrical 2.5D turning and animate it continuously across scenes:
- **Head Yaw (`headTurnX`: `-1` screen-left .. `0` front .. `+1` screen-right) & Pitch (`headTurnY`: `-1` up .. `0` level .. `+1` down):**
  - Foreshorten the skull contour asymmetrically on the turned cheek (`skullL`/`skullR`) and shift the chin apex toward `headTurnX`.
  - Apply **opposite vertical ear parallax** (`earY = -pitchShift * 0.45`) and **far-ear occlusion** behind the turned cheek while bringing the near-side ear forward.
  - Scale & shift eyes (`cos(yaw)` spacing, far-eye `scaleX` compression), protrude the nose bridge farther than the eyes (`noseX = yawShift * 1.18`), and offset **back hair opposite** while **front bangs/circlets follow the forehead**.
  - Never fake head-shakes by sliding an entire rigid character body sideways—drive `headTurnX` smoothly (e.g., `Math.sin(...) * 0.56`).
- **Body Turn (`bodyTurnX`: `-1` screen-left .. `0` front .. `+1` screen-right):**
  - Rotate shoulders (`rightShoulderX`, `leftShoulderX`), pelvis hips (`rightHipX`, `leftHipX`), chest placket, vest/armor overlap, and belt buckle on a cylindrical Y-axis (`cos(theta)` width compression + `sin(theta)` center shift).
  - Auto Z-sort near arm/leg in front of torso and far arm/leg behind torso (`rightSideFront = bodyTurnX >= -0.05`).

---

### 3.5 Universal Facial Acting & Character Lighting (`src/acting.tsx`, `src/lighting.tsx`)
- **Rig contract:** every character rig (built in its own project folder) accepts `faceRender?: FaceRenderHook` and, when it is set, draws it instead of its own eyes, brows and mouth. Canon head, skin, scars, tattoos, beards and masks stay in the rig.
- **Continuous features:**
  - Brows: raise, angle, and one-brow skepticism.
  - Eyelids: wide, squint and glare (slanted heavy upper lid), plus a cheek push for real smiles.
  - Pupils and gaze.
  - Mouth: curve, width, open, smirk, snarl (nose wrinkle with the upper lip pulled off the teeth), teeth and talk.
  - Extras: blush, sweat, anger vein, tears, and knit or forehead lines.
- **19 emotions:** neutral, calm, determined, angry, furious, roar, shocked, scared, sad, grief, happy, laugh, smug, skeptical, tired, disgust, embarrassed, tender and pain. They blend in about 0.2 s (snaps for shock, pain, roar and fury) and are pushed by `ACTING_STRENGTH` so they read strongly at video size.
- **Micro-acting (automatic):** blinks paced by emotion with occasional double blinks, eye darts, brow flicks on beats, a slight tremble in fury, and breathing in open mouths. Lip-flap only for the speaker (voice RMS when available).
- **Lighting:** `charLight(tone, side)` adds a form shadow away from the key light, gentle ink-driven interior shading, a volume highlight and a coloured rim, without changing canon colours. Keep it subtle on faces; no dark vignette on the face.

## 4. Body Movement & Frame-Timing Mechanics (30 FPS)

Every pose and transition must follow **arc-based trajectories**—limbs never translate in rigid straight lines.

1. **Continuous Idle Life (Zero Frozen Frames):**
   - Chest/shoulder breathing cycle (`Math.sin(f / 22) * 2px`).
   - Subtle independent head micro-bob (`Math.sin(f / 22 - 0.6) * 1.2px`).
   - Periodic blinking + drifting environmental particles.
2. **Secondary Motion & Puppet-Pin Sway:**
   - Hair strands, capes, scarves, and loose sleeves trail primary torso motion using phase-delayed sine waves (`Math.sin(f / 10 - delay)`).
3. **Snappy Action Timing (Anticipation -> Arc -> Hitstop -> Recovery):**
   - **Anticipation:** `2–5 frames` pulling opposite to the motion vector (compressed wind-up).
   - **Main Arc:** `4–7 frames` rapid curved sweep with slight limb stretch or smear.
   - **Impact / Hitstop:** `1–2 frame` momentary freeze on contact + white strobe flash + camera shake.
   - **Recovery:** Spring-damped settle (`damping: 12–15, stiffness: 150, mass: 0.8`).
4. **Postural Storytelling:**
   - *Dominance / Resolve:* Upright spine, expanded chest, lowered chin, low-angle camera.
   - *Panic / Recoil:* Torso leans back, elbows flare, shoulders hike up, hands reach or shield.
   - *Defeat / Sorrow:* Spine curves forward, shoulders slump, head drops, hands clutch temple/face.

---

## 5. Exact Art, Linework, Shading & Color Style

### 5.1 Linework Hierarchy
- **Outer Contour:** Clean dark ink (`#141110` or `#1E1815`), weighted slightly heavier (`2.5px–3.5px`) to anchor the silhouette.
- **Interior Anatomy & Cloth Folds:** Finer lines (`1.2px–2px`) tinted darker than the local fill (e.g., deep umber on warm skin, dark slate on cool cloth) instead of harsh pure black.

### 5.2 Three-Value Cel + Gradient Shading ("Shiny & Shadow")
1. **Base Fill:** Controlled, grounded local tone.
2. **Cel + Soft Gradient Shadow:** Cast shadows beneath the chin/neck, under hair bangs, along inner arm/leg bends, and inside cloth creases.
3. **Specular Highlights & Rim Light:**
   - **Hair "Angel Ring":** Curved glossy sheen band (`rgba(255,255,255,0.35–0.45)`) across the upper hair crown.
   - **Directional Rim Light:** Crisp `1.5px–2.5px` edge highlight along the silhouette facing the primary light source (amber gold for sunset/fire, crisp cyan/ice-blue for moonlight/magic).
   - **Subsurface Warmth:** Soft radial blush (`rgba(235, 100, 100, 0.22)`) on cheeks, knuckles, and nose bridge.

### 5.3 Moody Color Grading & Contrast Separation
- **Controlled Thematic Palettes:** Never use random oversaturated primary cartoon colors. Grade every scene around a cohesive emotional palette (e.g., warm amber/ochre + deep umber for tension/dusk; cool slate-blue + icy cyan for grief/night; muted olive + golden sunbeams for serene nature).
- **Depth Contrast Rule:** Keep background layers lower contrast and slightly desaturated/misty (`opacity` haze layers), while foreground characters retain richer shadow depth, crisp outlines, and bright rim highlights.
- **Film Unification:** Apply a global edge vignette (`radial-gradient` transparent center to `rgba(10,12,18,0.45)` corners) plus subtle texture grain (`opacity: 0.06–0.08`).

### 5.3a House Look & Finish (`src/look.tsx`, set per episode via `episode.look`)
- **`storybook` (house style, default for new episodes):** thin warm-brown ink (`#2a1d17`, widths ×0.62 via `INK()` / `lw()`), muted palette (saturate 0.86, contrast 1.08), highlight-only bloom on lights/skies/fire, soft-light warm tint, vignette, light film grain and floating dust (`FilmFinish`).
- **Depth:** wrap far planes in `<DepthLayer depth={0..1} haze={sky horizon}>` (blur + atmospheric haze); keep the acting plane crisp.
- **Scenery (`src/scenery.tsx`):** build sets from `SoftSky`, `CloudBank` (clustered puffs; `hang` = storm ceiling of outlined puffs with lit undersides), `Mountain` (two-tone soft peak, wavy snowcap), `PineTree` (tiered, snow lips), `GroundPlane`, `WallTexture` (painted plaster), `SeaWaves` (white crests). One dominant hue per location; far planes in `DepthLayer`.
- **Light:** `<LightPool>` for torches, windows, fire and god-ray hits; `<SoftShadow>` (feathered) for every ground/contact shadow — never a flat hard ellipse.
- **Bodies:** V-taper torsos with clavicles, pecs, abs and obliques; teardrop deltoids aligned to the upper arm (never circles); relaxed contrapposto idle (weight on one leg, soft elbows); hands with palm + separate fingers + thumb.
- **Framing:** acting characters fill ~60–70% of frame height in dialogue/medium shots; wide shots are for establishing and crowds only.
- **`classic`:** legacy thick black ink, ungraded — only for episodes that must match an earlier render.

### 5.4 Real-World Object Philosophy (`src/objects.tsx`)
All props, vehicles, weapons, foods, and creatures—including **ships, cars, planes, guns, knives, fruits, foods, and animals**—MUST be drawn with **real-world proportions, structural detail, multi-layer materiality, and 3-value cel lighting** (never simplified cartoon blocks or toy rectangles):
- **Cars, Ships & Planes (`RealCar`, `RealShip`, `RealPlane`):** Realistic cabin/fuselage rake, wheel wells & brake discs, reflective sloped windshields, hull waterlines/superstructure tiers, tapered swept wings, cockpit canopies, and turbofan nacelles.
- **Guns & Knives (`RealPistol`, `RealKnife`):** Authentic mechanical silhouettes—slide serrations, trigger guard, magazine baseplate, anatomical grip panels, beveled clip-point steel blade with spine specular + guard bolster + wooden handle rivets.
- **Fruits, Foods & Animals (`RealFruitFood`, `RealWolfAnimal`):** Botanical stems/leaf veins/seeded cross-sections or layered bun/patty textures; wild animals built with anatomical muzzle, laid-back ears, chest ruff, haunches, tail flow, and rim lighting matching the character aesthetic.

---

## 6. Camera Language, Motion VFX & Transitions

### 6.1 2.5D Camera & Multi-Plane Parallax
Separate every scene into 4 Z-planes moving at distinct parallax ratios during pans/pushes:
- **Sky / Distant Horizon:** `0.2x–0.3x` movement
- **Midground Environment:** `0.6x–0.75x` movement
- **Subject / Character Plane:** `1.0x` movement
- **Foreground Silhouettes / Particles:** `1.25x–1.4x` movement (optional slight blur)

Camera moves:
- **Slow Push-In / Pull-Out:** Continuous `4%–8%` scale drift across the scene.
- **Smash / Crash Zoom:** Rapid `15%–25%` zoom over `4–6 frames` directly into eyes, hands, or impact points.

### 6.2 Hits, Flashes, Glitches, Rewinds, Glass Shatter & Popups (Implemented in `src/vfx.tsx`)
- **Glass-Breaking Transformation (`GlassShatterTransition`):** Mandatory for major story, personality, era, or alignment shifts (e.g., naive victim -> hardened survivor, disguise -> true form). Phase 1 spreads glowing fracture lines across `oldLayer`; Phase 2 blasts 12 beveled flying triangular shards outward with rotation, gravity drop, `ShockwaveRing`, and `FlashPop`, cleanly revealing `newLayer` underneath.
- **Flash Pop (`ImpactFlash`):** Full-frame `#FFFFFF` (or tinted) strobe spiking to `0.85` opacity on frames `0–1` of an impact/reveal and decaying over `6–8 frames`.
- **Negative Impact Frame (`NegativeImpactFrame`):** 1–2 frame high-contrast inverted/monochrome manga impact beat on climax hits.
- **Hitstop & Decaying Screen Shake (`getShake`):** 1–3 frame collision freeze followed by high-frequency sinusoidal camera trauma:
  ```ts
  const decay = Math.exp(-delta * 0.22);
  const shakeX = Math.sin(delta * 1.8) * intensity * decay;
  const shakeY = Math.cos(delta * 2.2) * (intensity * 0.7) * decay;
  ```
- **Chromatic Aberration (`ChromaticSplit`):** Brief red/cyan channel separation offset during heavy impacts, shocks, or glitches.
- **Radial Shockwave & Screen Cracks (`ShockwaveRing`, `ScreenCrack`):** Expanding impact ring and animated fracture lines on devastating hits.
- **Rewind / VHS Glitch / Glitch Rewind (`RewindOverlay`, `VhsGlitch`, `GlitchRewind`):** Scanlines, tracking tear bars, `◄◄ REWIND` HUD indicator, RGB bleed, and frame-skip jitter for flashbacks, time resets, or *"what-if"* hooks.
- **Whip Wipe & Split-Panel (`WhipWipe`, `SplitPanel`):** Directional motion-blur wipe transitions and diagonal/vertical comic-panel splits.
- **Gravity Drops & Impact Bursts:** Accelerating parabolic drop (`t^2`), spin rotation, and radial particle/droplet geysers + expanding elliptical shockwave rings upon contact.
- **Comic / Manga Speed Lines:** High-contrast radial or directional streak lines framing the edges during sudden drops, bursts of speed, or intense shock.
- **Object & Emotion Pop-Ups (`ObjectPopup`, `EmotionBadge`, `HudStatusCard`):** Weapons, items, sweat drops, `!`/`?` alerts, shock bolts, and HUD cards popping in via underdamped spring physics (`damping: 9, stiffness: 180`).
- **Heartbeat Zoom & Letterbox Bars (`getHeartbeatScale`, `LetterboxBars`):** 2-beat tension zoom pulse and cinematic top/bottom bars during dramatic beats.
- **Kinetic Captions (Non-Intrusive Standard):** Floating bold typography (`fontSize ~36–38` at 1080p vertical, max 2 lines, lower safe zone `~82%` height) with a crisp 8-way dark outline shadow (`#070a10`) + feather-soft bottom gradient scrim—**never a bulky opaque box card that covers character legs or foreground art**—using smooth `4–6 frame` spring entry and glowing accent-colored keyword highlights.

---

## 7. Strict Story-Beat Density & Combat Kinematics (Owner-Mandated)
1. **No Static Tableaux:** Every section must be broken into distinct story scenes (`~8–18s` each) that cut across locations, camera angles (wide establishing, close-up, low-angle), and character locomotion (`stride` across frame, parabolic knockbacks, collapses). Never leave characters standing in one fixed spot for 45–60+ seconds.
2. **No Wing-Flapping Combat or Rage:** Never oscillate arms back and forth in place with `Math.sin(f)` during fights or anger. Use **directional combat poses**:
   - `stab`: weapon arm thrusts horizontally straight into the target with deep forward leg lunge.
   - `slash`: weapon arm cleaves decisively forward across the target with torso lean.
   - `punch`: lead fist drives forward/upward while off-hand guards ribs.
   - `hit`: torso snaps backward (`-16°`), arms recoil defensively on impact.
   - `rage`: tucked brawler-guard stance (fists raised, elbows bent inward, wide planted stance—never splayed like wings).

## 7. Technical Implementation Checklist (SVG / Remotion)

- **SVG Gradients:** Always declare `<linearGradient>` and `<radialGradient>` inside `<defs>` with unique IDs per component/variant—never pass CSS `radial-gradient(...)` strings into SVG `fill=""`.
- **Forbidden Anti-Patterns:**
  - No stick figures, uniform-width polyline limbs, or unshaded flat rectangles.
  - No static scenes lacking breathing, blinking, particle drift, or camera movement.
  - No disconnected floating hands/feet or unmasked joint seams when limbs bend.
