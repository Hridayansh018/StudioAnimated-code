# Canon Likeness Rule (hard gate, all engines)

We make 2.5D fan animations that retell stories fans know. A canon character must be **recognisable at a glance**, as the look the community knows and loves. Every pixel must also be **drawn by our own code**. This rule covers the Remotion kit (AGENTS rule 3, Stage 05) and blender25d (rule C2). Checks: `python -I tools/make.py check` (blender25d) and `python -I tools/gate.py cast <ep>` (Remotion).

## L1 · Every character declares its source
Each cast bible entry has a `Source` row:
- `original`: a Loreline design. It must **not** resemble any existing franchise character (no accidental knock-offs).
- `canon: <franchise> (<game/film + year>)`, for example `canon: Resident Evil 4 (2005)`. The character must match that canon look exactly.

## L2 · One locked era per entry
A canon entry names **one** `Era / version` (e.g. *RE4 2005 agent look*, not *RE2 rookie*). Never mix hair, outfit or gear from different eras. If the story spans eras, write one entry per era (`LEON (RE2 1998)`, `LEON (RE4 2005)`) and switch rigs at the story beat.

## L3 · Likeness checklist (the fan test)
A canon entry lists **at least 5 signature traits**, separated by `;`: the things a fan names first. Each trait must be concrete and checkable. Give a side where one applies, and hex colours where colour matters:
> `centre-parted curtain fringe falling past the brows; brown bomber jacket #6b4a32 with fleece collar; shoulder holster strap across the chest; light stubble; blue-grey eyes #6f8796`

Every trait must also appear in the matching bible row (Hair, Outfit, Marks…). At gate G1 / sheets approval, each trait is ticked against the sheets with the reference next to them, and **every** trait must pass. Then the silhouette test: a fan must be able to name the character from the turnaround silhouette alone.

## L4 · Exact, not approximate
- Correct face structure, hair cut and parting, facial hair, skin tone, eye colour.
- Scars, tattoos, patches and holsters on the **character's own** left or right, as in canon (see C7: sides never swap).
- Outfit, weapons and colours from the locked era. Relative `heightScale` true to canon when characters share a frame.
- A `Never` row lists the off-canon mistakes to block (wrong-side scar, wrong-era jacket, missing signature prop).

## L5 · References are for looking, never for building
- Reference images live only in `cast/refs/` (blender25d) or `projects/<series>/<ep>/refs/` (Remotion), and the bible's `References` row lists what was used. No build step ever reads them.
- **No raster images** (`png jpg jpeg webp gif bmp tga psd`) anywhere in `rig/` or `blender/` (blender25d) or in `template/src/episodes/<ep>/` (Remotion). Characters, props and emblems are drawn in code.
- Never trace outlines from screenshots, and never sample or paste official art, renders, model rips or textures. Matching proportions and colours by eye from references is the job; copying pixels is forbidden.

## L6 · Our house style, their character
Likeness comes from proportions, hair, marks, outfit, props and palette, drawn with our construction: blender25d C4 (face, two-tone shading, rim, line weights) or Remotion `visuals.md` (articulated limbs, 6-layer eyes, cel shading). A canon character must look like *them, drawn by Loreline*.

## L7 · Logos and endorsement
- **Never** use franchise title logos, studio logos or official key art on screen, in thumbnails or in channel art.
- In-world emblems that are part of the costume (a unit patch, a corporate symbol on a uniform) may be redrawn in code as **simplified shapes**: no lettering, no exact trademark reproduction.
- Titles name the character and story (*"You are Leon Kennedy"*), never in a way that implies an official release. Every description includes: *Fan animation. Characters belong to their respective owners. Original script, voice and animation.*
- Scripts are always our own words: no lines copied from game dialogue beyond a short, iconic quote.
