# S09 · Scene Assembly & VFX Choreography ★ (Section 01 preview first)

> **MUST (read every time)**
> - Work in the episode folder `template/src/episodes/<episode>/` (name == `video.json` `episode`): scenes in `scenes.tsx`, timeline/captions/transitions in `data.ts`, cast in its own figures file; set `ACTIVE_EPISODE` in `template/src/episodes/index.ts`. Shared kit code (`chrome.tsx`, `vfx.tsx`, `live.tsx`, `look.tsx`, `figures.tsx` limbs/hands) changes only when every episode should get it.
> - Set `width`/`height` in the episode's `index.ts` to match `video.json` (`1080×1920` for `9:16`, `1920×1080` for `16:9`); `Root.tsx` registers it automatically. All FX in `vfx.tsx`/`kit.tsx` size themselves from the composition (`useVideoConfig`), so only the scene artwork needs re-laying out for 16:9.
> - **Impact timing lives in `template/src/episodes/<episode>/cues.json`.** Build `cueFrame` / `voiceMouth` in the episode's `helpers.ts` (`makeCues`, `makeVoice`). Scenes read trigger frames with `cueFrame('<id>', t0)`; `tools/mix_audio.py` places the SFX at the same seconds. Never hard-code an impact frame that also has a sound.
> - Apply the motion & VFX toolkit (`src/vfx.tsx` + `src/kit.tsx`) according to `plan/sNN.md`:
>   - **Action & Combat:** 4-stage arcs (`Anticipation -> Arc + Smear -> Hitstop -> Spring Recovery`). Hitstop = `applyHitstop(f, [{at, hold}])` on the *motion* clock only (FX stay on raw `f`). `FlashPop`, `NegativeImpactFrame` (last child of the artwork; peak turning points only), `ShockwaveRing` (`squash` for ground/water planes), `ScreenCrack`, `getShake`.
>   - **RGB split:** `Stage chroma={chromaPulse(f, HIT)}` — a real channel split of the artwork, not a tint. `ChromaticSplit` also works as a wrapper.
>   - **Flashbacks & Twists:** `RewindOverlay`, `VhsGlitch`, `GlitchRewind` (pass the artwork as children for the split), `WhipWipe`, `SplitPanelDivider`, `GlassShatterTransition`.
>   - **Story Emphasis:** `ObjectPopup` / `HudStatusCard` (give an `exitFrame`), `EmotionBadge`, `LetterboxBars` (`releaseFrame`), `getHeartbeatScale` (→ `Stage scale`), `SpeedLines` (`cx/cy` on the focal point), `WaterSplash`.
>   - **Screen-space vs artwork:** flashes, HUD cards and letterbox go in `Stage overlay={...}` (unaffected by camera shake/zoom); rings, badges, splashes go in the artwork.
>   - **Cuts & Shatter Transitions:** list every scene cut in `data.ts TRANSITIONS` / `ShotDef.tr` (`whip` | `dip` | `flash` | `shatter` | `cut`). `tr: { kind: 'shatter' }` (paired with `glass_shatter` SFX at `t: 0`) fractures the outgoing scene into flying shards over the incoming scene (`SceneShatter` in `chrome.tsx`). `Stage fadeIn` defaults to 0 because the transition layer hides the cut.
>   - **Scenery & Architecture:** `Mountain` (`scenery.tsx`) draws craggy ridges; whenever a temple or structure sits atop a mountain, set `plateau={0.34}` (or `0.2..0.5`) so it rests flush on a flat rock summit at `y - h`.
>   - **Lip-sync:** `mouthState={voiceMouth(t, isSpeaking('<who>', t), '<rest>')}` — RMS-driven when the episode's `rms.json` has data (written by `make_vo.py --join`), whole caption window otherwise.
>   - **Time skips & living worlds (`src/live.tsx`, demo: `TimeSkipDemo` composition in `src/demos.tsx`):**
>     - Day/night: `hour = hourAt(f, startHour, hoursPerSecond)` → `SkyCycle` (sky gradient, stars, sun & moon arcs that set behind `horizonY`; draw land after it) + `DaylightGrade` over land/characters. `nightness(hour)` drives window lights, fire glow, headlights; `dayAt()` for "DAY n" counters.
>     - Growing up: `KratosRig era="youth" age={ageAt(f, start, end)}` blends boy → captain proportions and height continuously (kit swaps at 0.5). `TimeSkipCard` for "YEARS LATER" + fast-forward streaks. Personality/era jumps still use `GlassShatterTransition` or a flash.
>     - Background life: `BackgroundCrowd` (walk/run lanes, depth haze), `Skirmish` (duel with sparks), `Walker` (single silhouette). NPC rigs take `pose="stride"` (walk) and `pose="swing"` (fight). Keep crowds as silhouettes — full rigs in crowds slow a 20+ min render.
>     - Set dressing: `BurningHouse` (`greek`|`norse`, `burn` 0..1: flames, smoke, embers, glow, charring), `CityBlock` (windows light with `night`), `RoadTraffic` (rolling `RealCar`s, `wheelRot`).
> - **Timing per section:** `python -I tools/vo_timing.py projects/<series>/<episode> NN` aligns that section's text to the VO (pause-snapped) → `audio/timing_sNN.json`; copy it into the episode folder and build captions from it in `data.ts`. Cut shots on chunk boundaries and aim for one shot every ~3–10 s, not one per plan row.
> - **Batch stills:** `node tools/stills.mjs StoryVideo out/<dir> 0.5 <t1,t2,…>` renders many frames from one bundle.
> - Build & verify **Section 01** still frames + short preview first (`approve ... section01`), then complete all remaining scenes.
> - Run `python -I tools/gate.py scenes projects/<series>/<episode>`.


## Director workflow (action engine) — required for fights and travel

Scenes are no longer hand-posed snapshots. Each episode writes `ShotDef[]` (`template/src/episodes/<ep>/shots_sNN.tsx`) rendered by `direct.tsx`:

- **Shot length 4–12 s**, one story beat each (rule 7 in `AGENTS.md`). Set, actors (`K`/`N`), camera keys + `follow`, `act(c)` choreography, optional `deco/front/fx/tr/tint`.
- **Choreography** (`template/src/action.ts`, `moves.ts`): `c.stand/pose/walk/run/move/react/strike`. `strike(att, tgt, at, move, react, {power, style, sfx})` plays anticipation -> strike arc -> contact hold -> recovery on the attacker and auto-times the target's reaction + a `hit` FX at the real weapon-tip contact point. `exchange()` (shotlib) chains several strikes.
- **Moves, Stillness & Reach**: attacks `slash slashL slashLow stab punch haymaker smash grabLift throwDown`; reactions `flinch stagger knockback knockdown getUp dropKnees impaled collapseBack`; emotes `rage pleaToSky`. Never flap arms with sine waves and never put `c.pose()` inside rapid `for (...)` loops (`gate.py scenes` fails). `c.pose()` smoothly continues from the prior settled pose (never standing up mid-sit), and `c.stand(..., { still: true })` holds zero-sway calm stillness when viewers need to inspect the character. Always `walk`/`run` into strike reach (`<= 280 px`) before `c.strike()` and keep actors separated cleanly unless grappling.
- **Facing** is first-class (`face: 1 | -1` mirrors joints/weapon hand). Locomotion is grounded (walk phase tied to distance).
- **Safe frame**: the director clamps the camera so the subject's head stays in picture.
- **Check before approval**: `node tools/lab.mjs <dir> '<json>'` (MoveLab strips) and `node tools/stills.mjs StoryVideo <dir> 0.3 <times>`.
- **Cues & transitions are generated**: `node tools/gen_cues.mjs <ep>` writes `cues.json` from every `hit`/`sfx` event; `transitions.ts` derives whip/dip/flash from each shot's `tr`. Re-run `mix_audio.py <project> --dry` afterwards.

## Facial Acting & Lighting (hard gate, all projects)
- Give every on-screen actor an expression track: `faceRender: acting([...keys], style)`. Build the keys from the script's `[FACE: …]` cues (`faceKeysFromCues(cues, shot.s, 'Name')`) plus the action beats: anticipation leads to determined or furious, contact to roar, being hit to shocked then pain, a joke to smug or skeptical, loss to grief. Change expression at least every 2–4 s; use `talk` only for the speaker.
- Light every actor: `filter: charLight(tone, side)`, with `<CharacterLightDefs/>` mounted once.
- `gate.py scenes` fails without `faceRender`, expression tracks or `charLight` in the episode.
