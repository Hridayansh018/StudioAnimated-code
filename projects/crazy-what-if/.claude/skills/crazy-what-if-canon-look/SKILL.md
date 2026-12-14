---
name: crazy-what-if-canon-look
description: Canon Look Lock for the crazy-what-if series. Use whenever a character is researched, designed, drawn, aged, re-dressed or reviewed for an episode under projects/crazy-what-if/ (Stage 02 research, Stage 05 cast, Stage 07 rigs, Stage 08 still QA, any timelapse or flashback). Makes every character look exactly as they do in their own story at every age shown, and blocks approval until tools/canon_check.py passes.
---

# Crazy What If · Canon Look Lock

**The rule:** every character must look **exactly like they do in their own story**, at **every age the video shows**. Viewers know these characters. A wrong scar side, a mask that shows up before the story gives it, the wrong outfit colour or a generic face breaks the video.

**Precedence, when they disagree:**
1. **Canon identity wins:** face shape, skin tone, eye colour, hair (style, colour, line), facial hair, scars and tattoos (**exact side**), masks and helmets, outfit cut and colours, signature gear, relative height and build.
2. **Series style comes second, and only in how it is drawn:** thick ink outline, flat cel shading, chibi proportions for kids, small adult eyes (`STYLE_REFERENCE.md` §6), using the root rig mechanics from `visuals.md`. Style may simplify a detail; it may never change or invent one.

The root rules still apply: code-rendered only, no AI image generators, no tracing or importing official art into the repo.

---

## Step 1 · Research the look (Stage 02)

For every character who appears on screen:
1. **Collect sources** across the character's whole canon: each game, comic, novel or show, and each reboot. Look at official art, in-game models, cutscenes and comic panels in the browser. Note **which source and year** each trait comes from.
2. **Split the life into look stages:** one row per visual era the video shows (for example `kid`, `teen`, `soldier_2004`, `masked_2010`, `reboot_2019`). Timelapses and flashbacks need a row for every age they pass through.
3. **Stages with no canon depiction** (a childhood the story never shows) are marked `INFERRED from <source>`. They keep every constant trait (face structure, eye colour, skin, hair colour), age it believably, and **invent nothing**: no new scars, tattoos, piercings or signature items.
4. **Record exact colours** as hex, sampled by eye from multiple official sources: skin (light/base/shadow), hair, eyes, and each signature outfit colour.
5. **Gate the iconic items:** for each item that defines the character (mask, hat, tattoo, scar, weapon, armour), the first stage it appears in, and that it is **absent before**. These match the `[INV+: item]` cues.
6. **Write a "Must NOT appear" list per stage:** anachronisms and common fan mistakes (the wrong scar side, a later outfit, a reboot design mixed with the original).
7. **Continuity splits:** if a reboot changes the design, it is a **separate stage**, never blended.

Fill `projects/crazy-what-if/<slug>/CANON_LOOK.md` from `templates/CANON_LOOK.md`. Then mirror the key facts into `VISUAL_FACTS.md` (root S02) and the `cast_bible.md` table (root S05). The same `id`s must appear in all three.

## Step 2 · Build the rig to the lock (Stage 05–07)

- One rig per character in `template/src/episodes/<slug>/`. It takes a **`stage`** (an id from the lock) and, for anyone who ages on screen, an **`age`** prop that maps to the right stage row. Proportions grow continuously; outfit, hair and marks switch exactly at the stage boundaries in the lock.
- Every colour comes from the lock's palette constants. No ad-hoc hex values in the rig.
- Scars and marks are drawn on the side the lock states, **including when the character is mirrored** (flip the mark with the body or keep it anchored to the correct side).
- **Never** ship a stand-in: `DemoPerson`, the demo `Bust`, or any generic face from another episode. `tools/canon_check.py` fails if an episode imports them.

## Step 3 · Prove it (Stage 08 still QA)

1. The `CharacterSheet` shows **every stage of every character**, side by side at true relative `heightScale`, each with a small caption of its 3–5 key canon traits from the lock (marks with side, headgear, outfit colours).
2. Run `python -I projects/crazy-what-if/tools/canon_check.py projects/crazy-what-if/<slug>` and fix everything until it passes.
3. Open the official references in the browser next to `character_sheet.png` and check each stage trait by trait: face, hair, facial hair, marks (side), headgear, outfit colours, gear, height. Fix any mismatch before asking.
4. Present the sheet to the owner with the trait checklist and wait for `approve <ep> still_qa`. Any change to a rig or the lock afterwards means re-running the check and asking again (root rule 9).

## Step 4 · Keep it true while animating (Stage 09)

- Timelapses (`timelapse.tsx`) drive the rig's `age`. Each lock boundary must land on screen (outfit or hair change, a mark appearing), never a drift into a look from another era.
- Flashbacks use the stage of **that** moment, not the current one.
- The Inventory HUD and the rig agree: an item appears in the HUD at the same beat it appears on the body.
- Supporting characters get the same treatment. A famous rival, partner or parent drawn generically is a failure.

## Checker summary (`tools/canon_check.py`)
It fails when:
- `CANON_LOOK.md` is missing.
- A `cast_bible.md` character has no lock section.
- A lock section has no dated sources, no `heightScale`, fewer than 3 hex colours, or no "Never changes" line.
- A stage row is empty or a placeholder.
- A source is neither dated nor `INFERRED from …`.
- A scar or mark is listed without a side.
- An age used in the script's `[AGE]` or `[TIMELAPSE]` cues isn't covered by a stage.
- An `[INV+]` item has no gate in the lock.
- Episode code imports a stand-in figure.

It writes `gates/canon_look.json`.
