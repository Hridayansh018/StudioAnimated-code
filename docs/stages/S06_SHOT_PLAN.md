# S06 · Shot & VFX Plan (Story/VO → Code Choreography)

> **MUST (read every time)**
> - Create one shot table per section (`plan/s01.md` ...):
>   `| # | cue | cast_and_pose | camera | vfx_overlays | sfx | why |`
> - Every cut must match the exact narration cue (or beat timestamp in `video_only` mode).
> - Plan story beats of 4-12 s (never >14 s). For every action row name the move (slash/stab/punch/smash...), who reacts and how, and where characters travel. No standing-still tableaux.
> - Never repeat the same camera move 3 times in a row; Shake only on real impacts; Rewind/VHS Glitch only on flashbacks, time skips, or "what-if" hooks.
> - Run `python -I tools/gate.py check-plan projects/<series>/<episode> NN` after each section, then `gate.py shots`.

## Allowed Visual & Overlay Vocabulary (`src/vfx.tsx` + `src/kit.tsx`)
- **Camera:** `PushIn`, `PullOut`, `CrashZoom`, `HeartbeatZoom`, `ParallaxPan`, `CloseUp`, `WideEstablishing`, `SplitPanel`.
- **Impacts & Time:** `FlashPop`, `NegativeImpactFrame`, `Hitstop`, `ScreenShake`, `ChromaticSplit`, `ShockwaveRing`, `ScreenCrack`, `RewindOverlay`, `VhsGlitch`, `GlitchRewind`, `WhipWipe`.
- **Pop-Ups & Atmosphere:** `ObjectPopup`, `EmotionBadge` (`alert`/`question`/`sweat`/`anger`), `HudStatusCard`, `SpeedLines`, `WaterSplash`, `DivineBloom`, `LetterboxBars`, `Particles`.

## Light Beats (`[ASIDE]`)
Every `[ASIDE]` in the script (listed with approximate times in `audio/script_cues.json`, kind `ASIDE`) gets a visual payoff in its shot: an `EmotionBadge`, an `ObjectPopup`, a quick glance to camera, or a held reaction close-up. Use deliberate stillness (`c.stand(..., { still: true })`) through a `[PAUSE]` so the joke can land. Don't cover it with flapping or busy motion.
