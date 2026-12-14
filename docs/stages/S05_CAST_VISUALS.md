# S05 · Cast Bible & Canonical Character Design ★ (NO AI IMAGE GENERATORS)

> **MUST (read every time)**
> - **We render characters in code (Remotion SVG/Canvas in `src/figures.tsx`), NOT via Muse or AI image generators.**
> - **Canonical Fidelity + Born in Lore Structure (MANDATORY):**
>   1. **Limb & Body Structure (`visuals.md`):** Every character uses multi-segment tapered limbs (`ArticulatedArm`, `ArticulatedLeg`), **2-Pass Silhouette Merge** (continuous outer body ink stroke with ZERO internal elbow/knee/wrist joint circles), sculpted hands (`open`, `grip`, `relaxed`), **mandatory 2.5D head turns (`headTurnX`, `headTurnY`) & body turns (`bodyTurnX`)**, 6-layer expressive eyes, and 3-value cel+gradient shading with rim light.
>   2. **Real-World Object Philosophy:** Use `template/src/objects.tsx` conventions for **ships, cars, planes, guns, knives, fruits, foods, and animals** with authentic proportions, realistic mechanical/organic materiality, and cel shading.
>   2. **Exact Story/Context Character Identity:** Never copy a previous video's generic face or body. Every character MUST look exactly as they appear in the provided story/game/lore (`VISUAL_FACTS.md`):
>      - **Exact Face & Facial Hair:** Jawline, cheekbones, nose, skin tone, stubble/mustache/beard, scars (exact side).
>      - **Exact Height & Build (`heightScale`):** Towering armored figure (`1.28x`), muscular hero (`1.06x`), lean agile assassin (`0.96x`), child (`0.68x`) — rendered at true relative scale when standing together.
>      - **Exact Iconic Headgear, Mask, Outfit & Gear:** E.g., CJ's tank-top/denim & fade, John Marston's weathered hat/vest & cheek scars, Ghost's skull balaclava & tactical headset, Master Chief's Mjolnir armor & amber visor, Ezio's white/crimson hooded robes & hidden blade.

## Canon Likeness Rule (hard gate)
Follow `docs/CANON_LIKENESS.md` (L1–L7). Each character entry needs `Source`, `Era / version`, `Likeness checklist` (at least 5 `;`-separated traits), `References` (files in `projects/<series>/<ep>/refs/`, never read by the build), `Marks` with LEFT/RIGHT or `none`, and `Never`. `gate.py cast` checks these. It also fails on any raster image under `template/src/episodes/<ep>/`, because characters are drawn in code. At sheets approval, tick every likeness trait on the character sheet against the references and run the silhouette test.

## `cast_bible.md` Format (One Entry Per Character + Per Location)
For each character in `projects/<series>/<episode>/cast_bible.md`:
- `## <NAME>` section with a `| Field | Value |` table: `Source`, `Era / version`, `Likeness checklist`, `References`, `id`, `heightScale` (number, `1.0` = standard adult), `build`, `skinPalette` (`light`, `base`, `shadow`), `faceAndEyes`, `hairOrHeadgear`, `Marks (side matters)`, `outfitByChapter`, `signatureProps`, `Never`.
For each environment:
- `setId`, `timeOfDay`, `moodPalette`, `zPlanes` (Sky, Distant Horizon, Midground, Foreground).

Run `python -I tools/gate.py cast projects/<series>/<episode>` after owner approves `cast_bible.md` (`approve ... sheets`).

## Universal Character Kit (all projects)
- Build every character rig **inside this episode's folder** (`template/src/episodes/<episode>/`), true to canon.
- Every rig must accept `faceRender?: FaceRenderHook` (`src/acting.tsx`) and pass its face geometry. Record each character's canon eye, brow and lip colours as a `FaceStyle` in `cast_bible.md`.
- Pick each set's light `tone` and key-light `side` for `charLight` (`src/lighting.tsx`).
