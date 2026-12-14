# S03 · Script ★ (owner approves before any voice credits)

> **MUST (read every time)**
> - Hit the word target printed by `python -I tools/gate.py plan projects/<series>/<episode>` (within `0.90x–1.15x` of target).
> - Write ONE section at a time (`## 1. Title` ...), checking each chunk immediately:
>   `python -I tools/gate.py check-section projects/<series>/<episode> NN`
> - Run `python -I tools/tts_lint.py` (automatically invoked by `check-section`) so TTS voices never misread numbers, homophones (`for/four`, `to/two`, `won/one`), or ALL-CAPS words (`ME` read as `M-E`).
> - **Voice & humour (default `video.json` → `"tone": {"humor": "light"}`):** every section carries at least one marked light beat (`[ASIDE]`) and at least one held comic/dramatic beat (`[PAUSE]`). See *Voice, Humour & Pauses* below. The script gate fails without them. Set `"humor": "none"` only for an episode the owner wants played completely straight.
> - Then run `python -I tools/gate.py script projects/<series>/<episode>` + record owner approval (`approve ... script`).

## Formatting Rules (`script_v1.md`)
- Use `## N. Section Title` headers.
- For single-narrator stories: clean paragraphs (no speaker labels).
- For multi-character stories: `NARRATOR: line`, `CHARACTER: line`.
- Optional visual/audio cues in brackets (never voiced): `[VFX: GlitchRewind]`, `[VFX: FlashPop]`, `[SFX: sword_clash]`, `[CAM: CrashZoom]`.
- Keep caption readability in mind: crisp, punchy sentences (`<= 12–16` words per spoken beat for Shorts).

## Voice, Humour & Pauses
The narrator is a warm, sharp friend telling you an epic story. They take the stakes seriously, but they notice the absurd, small and human details and say them out loud. The epic parts make the story; the light beats keep people watching.

### The two markers (never voiced)
| Marker | What it does |
|---|---|
| `[PAUSE]` / `[PAUSE 1.2]` | A held silence, `0.8 s` by default (`0.2–3.0 s`). `make_vo.py --post` lengthens the TTS breath at that spot **after** the pause trim, so the timing survives. Put it right after a sentence end (`.` `!` `?` `...`) so there is a breath to stretch. A pause of `≥ 1.0 s` also lets the music bed swell. Save those for big beats. |
| `[ASIDE]` / `[ASIDE: smug]` | Marks a funny or cute comment. It does nothing to the audio. It goes into `audio/script_cues.json` so Stage 06 can give it a visual payoff: an `EmotionBadge`, an `ObjectPopup`, a character glancing at the camera, a held reaction shot. |

### Comic toolkit (pick per beat, don't repeat the same trick twice in a row)
1. **Setup, `[PAUSE]`, deadpan undercut.** *"You train for ten years to become the deadliest warrior in Sparta. [PAUSE] Your first enemy is a goat."*
2. **Understatement after spectacle.** *"The mountain explodes. [PAUSE 0.6] Mildly inconvenient."*
3. **Cute, tiny detail inside a huge scene.** *"Somewhere under the rubble, a very small owl is having the worst day of its life. [ASIDE: owl]"*
4. **The narrator talking to the viewer.** *"Yes, you. The one with the axe. Put it down for one second."*
5. **Rule of three with a twist on the third.** *"You have rage, a cursed blade, [PAUSE 0.4] and absolutely no plan."*
6. **Callbacks.** Bring an earlier joke back at the payoff ("Remember the goat?"). Write callbacks into `OUTLINE.md`'s Plant → Payoff ledger.
7. **A character's flat one-liner reacting to chaos.** Multi-voice scripts only. Keep it true to how that character speaks in canon.

### Density & placement
- **Roughly 1 light beat every 30–45 s of narration** (about every `100–140` words). Every section needs at least one. Shorts (`≤ 1 min`) need 2–3 in total, including one in the first 15 s after the hook.
- **Pauses:** at least 1 per section, and no more than 1 per ~25 spoken words. More than that and the pacing drags.
- **Hook first, joke second.** The first 5 s still land the curse, scar or impossible choice (SERIES_BIBLE hook formula). A light line can follow the hook, but never replace it.
- **Protect the dark beats.** No jokes during death, grief, abuse or real-world tragedy, or in the line right after one. Use `[PAUSE]` there purely for weight. Lightness can come back once the scene moves on, and that contrast is what makes both land.
- **Punch up, never down.** Laugh at gods, monsters, bad plans, irony, the narrator himself. Never at real groups, bodies, disability or trauma.
- **Stay in canon.** Jokes come from the story's own facts (`CANON_FACTS.md`). Don't use modern memes that date fast, and don't copy any creator's catchphrases or phrasing.
- **Write it so it can be drawn.** Every `[ASIDE]` should suggest a picture: a face, a reaction or a prop that the animation can play for the beat.
- **Hindi (`lang: hi`):** same rules. Write natural conversational Hindi wit, not translated English puns.

### Example section
```md
## 2. The Cradle

You are born screaming. [PAUSE 0.5] Fair, honestly. Sparta is cold, loud, and it smells like wet bronze. [ASIDE: baby frown]

Your mother wraps you in wool. Your father wraps you in expectations. [PAUSE] Only one of those keeps you warm.

By age seven, they hand you a spear taller than you. [CAM: PushIn] You hold it like a very angry broom. [ASIDE: broom]
The instructors do not laugh. Spartans don't. [SFX: wood_knock]
```
