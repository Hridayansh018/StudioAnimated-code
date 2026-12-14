# S07 · Code-Based Visual Assets (Rigs, Props & 2.5D Sets)

> **MUST (read every time)**
> - **No AI image generation (no Muse/Hark).** All characters, props, and layered parallax sets are built directly as reusable Remotion SVG/React components.
> - Follow [visuals.md](file:///D:/StudioAnimated-code/visuals.md) strictly:
>   - Multi-segment `ArticulatedArm` & `ArticulatedLeg` chains using **2-Pass Silhouette Merge** (zero stick limbs, **zero highlighted joint circles** inside elbows/knees/wrists, continuous outer stroke).
>   - **Mandatory 2.5D Head Turning (`headTurnX`, `headTurnY`: left, right, up, down) AND Body Turning (`bodyTurnX`: left/right torso/hip rotation + arm z-sorting)** on every character rig — never lock characters to a flat front-facing plate.
>   - **Real-World Objects (`template/src/objects.tsx`):** Ships, cars, planes, guns, knives, fruits, foods, and animals built with real-world proportions, silhouettes, and multi-tone cel shading.
>   - **Transformation VFX (`GlassShatterTransition` in `template/src/vfx.tsx`):** Use glass-breaking shatter transitions whenever a character undergoes a major personality/identity shift.
>   - Distinct `heightScale`, face contours, scars, masks/headgear, and costumes from `cast_bible.md`.
>   - Explicit `<defs>` gradients inside SVG (`linearGradient` / `radialGradient`), 3-value cel+gradient shading, and directional rim light.
>   - 4-plane Z-depth environments (`Sky/Horizon 0.25x`, `Midground 0.65x`, `Subject 1.0x`, `Foreground 1.25x`).

## Deliverables
**Code layout:** shared kit in `template/src/` (`figures.tsx` limbs + hands, `objects.tsx`, `kit.tsx`, `vfx.tsx`, `live.tsx`, `look.tsx`, `chrome.tsx`, `theme.ts`); everything specific to one video in `template/src/episodes/<episode>/` (`index.ts` exporting `episode`, cast figures, sets, `sheets.tsx`, `scenes.tsx`, `data.ts`, `cues.json`, `rms.json`, `helpers.ts`). New episode = copy an existing folder, rename to the `video.json` `episode`, register it in `src/episodes/index.ts`, pick a `look` (`storybook` house style; `classic` = legacy thick-ink).

1. **`template/src/theme.ts`** — Episode/series mood palette, rim colors, skin tones, and language font family.
2. **Episode cast file (e.g. `episodes/<episode>/gow_figures.tsx`) on top of the shared `figures.tsx` limbs & `objects.tsx`** — Canonical character rigs (`<HeroRig ... />`, `<AntagonistRig ... />`) + real-world objects/props (`AxeModel`, `RealCar`, `RealShip`, etc.) with `heightScale`, 2.5D turns, and seamless 2-pass limbs enforced.
3. **Episode sets file + `episodes/<episode>/sheets.tsx`** — Layered 2.5D parallax backdrops + `<CharacterSheet />` & `<ContactSheet />` verification compositions ready for Stage 08 image export.
4. Run `npx tsc --noEmit` in `template/` and `python -I tools/gate.py assets projects/<series>/<episode>`.
