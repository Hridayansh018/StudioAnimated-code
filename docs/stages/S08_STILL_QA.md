# S08 · Character Sheet & Contact Sheet Verification ★ (Render Images & Wait for Approval BEFORE Animating)

> **MUST (read every time)**
> - **Hard Blocker:** NEVER proceed to Stage 09 (`scenes`) or Stage 10 (`render` full MP4) until BOTH verification images are generated via `remotion still`, visually inspected, and **explicitly approved by the owner (`approve <ep> still_qa`)**.
> - **Required Verification Images (rendered in code from `template/src/episodes/<episode>/sheets.tsx` (compositions `CharacterSheet` / `ContactSheet` = active episode), NO AI image generators):**
>   1. **Character Sheet (`character_sheet.png` via `CharacterSheet`):**
>      - Side-by-side cast lineup verifying true relative `heightScale`.
>      - Canonical facial structure, scars, headgear/masks, and outfits matching `cast_bible.md`.
>      - 2.5D head turns (`headTurnX`, `headTurnY`: left, right, up, down) and body turns (`bodyTurnX`), zero joint circles on elbows/knees/shoulders/wrists, and signature props/`objects.tsx` items.
>   2. **Contact Sheet (`contact_sheet.png` via `ContactSheet`):**
>      - Multi-panel storyboard grid previewing all key scenes/beats, camera framing, lighting, backgrounds, and VFX placement before full scene animation/export.
> - **Caption & Typography Spot-Check:** Verify English and Hindi Devanagari matras/conjuncts render crisply with non-intrusive outlined subtitles.

## Commands
```bash
cd template
npx tsc --noEmit
npx remotion still src/index.ts CharacterSheet out/character_sheet.png --browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"
npx remotion still src/index.ts ContactSheet out/contact_sheet.png --browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"
```
Show **both** `character_sheet.png` and `contact_sheet.png` to the owner, fix any geometry/shading/framing issues first, wait for explicit owner approval (`python -I tools/gate.py approve projects/<series>/<episode> still_qa --note "..."`), and then run `python -I tools/gate.py still_qa projects/<series>/<episode>` before moving to Stage 09.

## Emotion Sheet (mandatory, all projects)
Render an `EmotionSheet` (`src/acting.tsx`) for every main character: all 19 emotions on the real canon head, lit with `charLight`. Check that each emotion reads at a glance, that anger never hides the eyes, that canon marks stay on the correct side, and that there is no dark smudge or vignette on the face. Show it to the owner with the character and contact sheets.
