---
name: crazy-what-if-script
description: Script generator for the crazy-what-if series ("What if you were born as {character}?"). Use for any topic pitch, Action Ledger, outline, script_v1.md, rewrite, Shorts cut or packaging text for an episode under projects/crazy-what-if/. It builds a second-person, whole-life script driven by every major action the character does in canon, with a funny Gen Z retention layer, in the format of the Born in Lore channel, recreated rather than copied.
---

# Crazy What If · Script Generator

**Before writing:** read `projects/crazy-what-if/AGENTS.md`, `projects/crazy-what-if/STYLE_REFERENCE.md` and root `docs/stages/S03_SCRIPT.md`. This skill sits on top of the 12-stage pipeline. It never skips `tools/gate.py`.

The script is built in **two layers**, always in this order:

| Layer | Question it answers | Output |
|---|---|---|
| **1 · The Action Spine** | *"If you ARE this character, what do you actually do with your life?"* Every major canon action, in order. | `ACTION_LEDGER.md` → `OUTLINE.md` → first draft |
| **2 · The Fun Layer** | *"Why would a 19-year-old not scroll away?"* Comedy, curiosity and relatability for Gen Z. | Punched-up `script_v1.md` |

Never write the jokes first. A funny script with a thin spine is a skit. A spine without the fun layer is a wiki page.

---

## Step 0 · Episode settings

- Scaffold: `python -I tools/new_project.py crazy-what-if <slug> "<Working Title>" --format 16:9 --lang en --minutes 10`
- In `video.json` set **`"wpm": 165`** (the reference narrates at about 160–170 wpm, slower than our 205 default) and **`"section_words": 165`** for 10 sections (Prologue plus I–IX). For other lengths use `section_words = minutes × 16.5`. In `vo_config.json` set `post.target_wpm` to `165` and `post.max_pause` to `0.8`.
- Run `python -I tools/gate.py plan projects/crazy-what-if/<slug>` and note `words_per_section` (about 165 at 10 min, about 1,650 words in total).

## Step 1 · Layer 1: the Action Ledger (Stage 02)

Research the character's **entire canon** (every game, comic, novel, show and reboot), then fill `ACTION_LEDGER.md` from `templates/ACTION_LEDGER.md`.

**What counts as a "major action":** something the character **does** (not something they just witness) that a fan would remember:
- **Defining choices:** joins, betrays, refuses, makes a deal, walks away, sacrifices.
- **Signature feats:** iconic fights, kills, heists, escapes, rescues, boss battles, record-breaking stunts.
- **Origin moments:** how they got the mask, scar, name, weapon or power.
- **Routine of their life:** *what they normally do on an ordinary day in this era* (patrols, contracts, training, running the gang, hunting monsters). This is the "normal" that makes the crazy parts land.
- **Relationships in action:** the mentor they obey or defy, the friend they trust, the kid they raise.
- **The ending:** death, retirement, ascension, reboot.

**Rules**
1. List **15 to 30 rows**. Tag each `MUST` (the video fails without it) or `NICE`. Aim for at least 12 `MUST` rows.
2. Every row has: era or age, a verb-first action ("Steals…", "Refuses…"), the source (game, comic or novel, with year), a **visual** (what we animate), and a **comedy angle** (or `PLAY STRAIGHT`).
3. Mark the **one "wait, WHAT?" fact**, the most surprising true thing. It becomes the hook tease and the thumbnail idea.
4. Mark **dark beats** (`PLAY STRAIGHT`): death, grief, torture, abuse. No comedy angle on those.
5. Mark canon conflicts (reboots, retcons). These become narrator jokes about timelines.

## Step 2 · Map the ledger to 10 chapters (OUTLINE.md)

Use `templates/OUTLINE.md`. Every `MUST` row is assigned to exactly one chapter.

| Section | Header in `script_v1.md` | Job | Share of words |
|---|---|---|---|
| 1 | `## 1. Prologue: {Title}` | **Cold open** (below), then birth, family, childhood "normal", the first wound or trait | ~12–14% |
| 2–9 | `## 2. I · {Title}` … `## 9. VIII · {Title}` | One major action or arc per chapter, in chronological order, each bigger than the last. The **mid-roll CTA** sits at the end of chapter IV or V (about 55–60% in) | ~9–10% each |
| 10 | `## 10. IX · {Title}` | The ending: death, legacy, reboot or newest appearance, then the **finale** (below) | ~10–12% |

**Cold open (first 10–20 s of the Prologue): the "what you'd normally do" list.** This is the owner's structure in miniature: the three most extreme `MUST` actions, fired as a list of things **you'll do** in this life, escalating, then a twist line about who finally comes for you (or what finally ends you), then a hard cut back to the cradle where none of your iconic items exist yet. Rotate the frame each episode, for example:
- "Born as {Name}, here's your to-do list: {act 1}. {act 2}. {act 3}. And the one who finally ends you? {twist}."
- "If you're {Name}, a normal life looks like this: {act 1}. Then {act 2}. Then {act 3}…"
- "Your life as {Name}, in three bullet points: …"

Then: "But right now? You're a baby. No {item}. No {item}. Not even a {item}." (vary the wording each time).

**Mid-roll CTA (10–15 s, written in the narrator's voice):** "Quick pause" energy: ask who should be born next (credit commenters if this character was requested), then one line for memberships, likes and subscriptions. Mark it `[CTA]`. It counts toward word targets but needs no `[ASIDE]`.

**Finale (last 60–90 s):** a recap in parallel structure (three past actions in one breath, or "in one life… in the other…" for reboots); one thematic summary line that callbacks the title or the mask/hat/item; the **unresolved canon mystery** as a question to the viewer; the moral "would you have…?"; "who's next?"; our sign-off. No jokes in the last 20 s; let it land.

- **Chapter titles:** they live in the script headers and the YouTube description chapters only, **never on screen** (`STYLE_REFERENCE.md` §11). 1 to 4 words, from an iconic place, item, mission name, enemy, or a famous line turned into a title. Write our own; never reuse the reference channel's chapter titles.
- **Escalation:** chapter stakes must rise until roughly chapter VII, drop to the emotional low, then resolve.
- **Plant → Payoff (the "remember this" engine):** plant **6 to 8** details (an object, a number, a line, a promise, a habit), each flagged out loud with a short "remember this" style line, worded differently each time. Pay each one off by name later ("Remember the {thing}?"). Keep at least 2 for the finale. Record them in OUTLINE.md.
- **Number motif:** pick the 2 or 3 numbers that define this life (years, bodies, missions, age) and say them as a three-beat chant once early and once at the climax.
- **Canon-gap honesty:** where the source never shows something (birth, how the mask was made), say so plainly, then give what *is* known. Turn the biggest gap into the finale's question.
- **Lore-nerd asides:** plan 2 or 3 verified deep cuts (a developer confirmation, a spin-off, a voice actor irony, a cross-game cameo). Each gets a `[LABEL]` or `[NEWS]`-style visual.
- **Inventory beats:** note the chapter in which each iconic item is **earned** (mask, weapon, hat). These drive the on-screen Inventory HUD.

## Step 3 · Write each chapter with the Action Beat Pattern

Every chapter (Prologue included) follows these six beats. Keep the order; vary the length.

1. **STAMP:** age, year or place in one line. *"Age nine. A mountain full of monkeys."*
2. **THE NORMAL:** what you **normally do** at this point in your life, in 1 to 3 lines. This is the routine that makes the next beat crazy. *"Normally, you eat fruit, scream at clouds and fight your cousins. Standard."*
3. **THE ACTION(S):** the `MUST` ledger rows for this chapter, told as things **you do**: verb-first, present tense, concrete canon detail (names, numbers, places). This is the longest beat.
4. **THE CRAZY PART:** the escalation, consequence or "wait, WHAT?" turn. Land it with a `[PAUSE]` before or after.
5. **THE FUN BEAT:** at least one `[ASIDE]` from the Gen Z toolkit below (skip it if the chapter ends on a dark beat; put it earlier in the chapter instead).
6. **EXIT HOOK:** one line that opens a loop into the next chapter. *"Which is great. Until Heaven sends you a job offer."*

**Voice rules (Layer 1)**
- Second person, **present tense**, always: "you", never "he" (other characters stay third person).
- Sentences of **4 to 14 words**. Fragments are welcome. One idea per sentence (captions and TTS both reward this).
- Concrete over vague: "a 13,500-pound iron staff" beats "a really heavy weapon".
- Respect canon details fans check: names, years, the order of events. If you are unsure, check the ledger source; never invent.
- Characters' own famous lines may be referenced (paraphrased or quoted under 10 words), but never build a section around quoting the game.

## Step 4 · Layer 2: the Fun Layer (Gen Z retention)

The narrator is **a funny, chaotic older sibling who knows all the lore and is affectionately roasting you** for the life choices you're about to make. They take the epic moments seriously and the dumb moments very seriously.

### Comedy toolkit (rotate; never the same trick twice in a row)
1. **Deadpan undercut:** setup, `[PAUSE]`, flat punchline. *"You train for ten years to master the blade. [PAUSE] Your first opponent is a door."*
2. **Normal-life translation:** describe an epic act in mundane modern terms. *"You don't escape the prison. You just… speedrun the exit."* *"Basically a group project where everyone else is a god and you did all the work."*
3. **Rate the decision:** the narrator grades your choice. *"Stealing from the Dragon King. Bold. Illegal. Honestly? A nine out of ten."*
4. **Inventory check:** a running gag listing what you have so far. *"Current inventory: one stick, zero manners."* (This pairs with the Inventory HUD.)
5. **Talking to the viewer:** *"Yes, you. Put the sword down for one second."*
6. **Rule of three, twist on the third:** *"You have rage, a cursed blade, [PAUSE 0.4] and absolutely no plan."*
7. **Understatement after spectacle:** *"Heaven is on fire. [PAUSE 0.6] Minor HR issue."*
8. **Tiny cute detail in a huge scene:** a small creature, prop or face reacting. Every one must be drawable (`[ASIDE: owl]`).
9. **Callback:** bring back a planted line at the payoff ("Remember the door?").
10. **Narrator gets it wrong, then corrects:** *"And everyone lives happily ever after. [PAUSE] No. No, they do not."*

### Gen Z register (how it should *sound*)
- **Ironic, self-aware, fast.** Humour comes from **rhythm and understatement**, not from stuffing in slang.
- **Slang budget:** at most **one** current-internet word per chapter, and only stable ones (e.g. "lowkey", "the audacity", "main character energy", "speedrun", "side quest", "red flag", "plot armour"). Game-native vocabulary (respawn, boss fight, side quest, DLC, patch notes, nerf, NPC) is always welcome; this audience speaks it.
- **Banned:** fast-dating meme templates and brainrot words (skibidi, rizz-based bits, "Ohio", sigma bits, "it's giving" as a crutch), any real-creator catchphrase, and anything that punches down (bodies, real groups, disability, trauma).
- **Relatable anchors:** school, group chats, parents, siblings, jobs, rent, gym, bad Wi-Fi, game mechanics. Use one when a canon moment can be compared to an everyday teen or twenty-something experience.

### Retention devices (place deliberately)
- **Hook (first 5 s, Prologue):** you are a baby and **none of your iconic things exist yet** (name 2 or 3), then one line teasing the insane place this life ends ("In a few centuries, you'll punch your way through Heaven."). Hook first; joke second.
- **Open loop every 30 to 45 s:** a promise answered later ("Remember this staff. It matters.").
- **Pattern interrupt every ~60 s:** a fast list, an inventory check, a decision rating, or a one-word line.
- **Mid-video re-hook** (start of chapter IV or V): tease the darkest or wildest beat still to come.
- **Moral dilemma ending:** the last chapter ends on a "would you have…?" question that becomes the comment prompt.

### Density & markers (gate-compatible)
- `[ASIDE]` or `[ASIDE: prop/face]`: about **1 per 60 to 90 words** outside dark beats; **at least 1 per section** (the gate requires it).
- `[PAUSE]` / `[PAUSE 0.6]`: **at least 1 per section** and **at most 1 per 25 words**. Save `[PAUSE 1.2]` and longer for the 2 or 3 biggest beats of the episode.
- Optional cues (never voiced): `[SFX: …]`, `[VFX: …]`, `[CAM: …]`, plus the **series overlay cues**, each mapping to a component in `template/src/series/crazy_what_if/overlays.tsx`:

| Cue | Component | Use it for |
|---|---|---|
| `[TR: whip]` / `dip` / `flash` / `shatter` | root `TransitionLayer` | every section start (chapter breaks are shown by picture and sound, **never a title card**) |
| `[KEY: YOU CHARGE THE GOD OF WAR (aside)]` | `KeyPhrase` | the narration's key words, popped in beside the action as they are spoken. **About one per 1–2 sentences**, 1–5 words, with an optional (parenthetical joke) |
| `[LABEL: Name / aside]` | `Callout` | the first time a person, place or unit appears: heavy caps name, (joke aside), thin curved arrow |
| `[SOURCE: Game · year]` | `SourceTag` | top-corner citation of the game/comic the scene comes from; switch it when the source changes |
| `[COUNT: Label n / m]` | `CounterBadge` | running tallies that tick up (gods killed, sons returned, years served) |
| `[HUD: Label value]` | `HudBar` | game-style meters (anger, health, wanted level) |
| `[PORTRAITS: A; B; C x]` | `PortraitRow` | lineups of rivals, family or targets; `x` marks the ones struck out |
| `[NEWS: Masthead / HEADLINE]` | `Newspaper` | public events, verdicts, scandals, time skips |
| `[POSTER: kicker / TITLE]` | `Poster` | gigs, wanted posters, propaganda, ads in the world |
| `[LIST: title / item; item; item]` | `ListDrop` | plans, targets, rules, purchases, "things you now own" (tick or strike as the story goes) |
| `[RECEIPT: item; item]` | `ReceiptStrip` | absurdly long orders, tabs, kill or job counts (comedy) |
| `[STAMP: TEXT]` | `Stamp` | TARGET, CLASSIFIED, DECEASED, PAID, BANNED |
| `[PHOTO: caption]` / `[PHOTO-SEPIA: caption]` | `Polaroid` | mugshots, memories, flashbacks |
| `[ROSTER: tab / A; B; C]` | `Roster` | squads, gangs, families, rival lineups |
| `[TAG: EPITHET]` | `CaptionTag` | a dramatic nickname or a deadpan verdict |
| `[BUBBLE: "line"]` | `SpeechBubble` | one short iconic quote |
| `[TALLY: 15 / label]` | `Tally` | years, days, counts |
| `[SPLIT: A / B]` | `SplitCompare` | you vs father, then vs now, game vs reboot |
| `[MAP-TRAVEL: A → B / plane]` | `MapView` + `Route` (+ `Ticker` distance) | any journey: exile, deployment, road trip, flight (plane, car, boat or foot) |
| `[MAP-PIN: place / label]` | `PinDrop` | arriving somewhere new, the scene of a crime, a hideout |
| `[MAP-ROUTE: a; b; c]` | `Route` + `MapCircle` (+ `ListDrop` in the HUD) | heists, missions, multi-stop plans |
| `[MAP-TERRITORY: districts / colour]` | `Territory` + `Meter` | gang wars, conquests, buying up a city |
| `[MAP-FOCUS: district]` | `RegionFocus` | "this is where it happens" |
| `[AGE: 7]` / `[YEAR: 1986]` | `AgeCounter` | Prologue and every time skip |
| `[TIMELAPSE: age 7 → 20 / 1958 → 1971]` | `timeline` + growing rig + `OnionSkin` + `CalendarFlip`/`ClockSpin` + racing sky, seasons and traffic | every "Years pass" line: the character grows on screen |
| `[AMBIENT: rain / night]` | `ambient.tsx` layers (`Rain`, `Snow`, `FallingLeaves`, `NeonSign`, `Smoke`, `DayNightSky`…) | sets the weather and time of day for the scene; one per location change |
| `[INV+: item]` | `InventoryHud` | the moment an iconic item is earned |
| `[FACE: emotion]` / `[FACE: Name emotion talk]` / `[FACE: shocked!]` | `template/src/acting.tsx` (`acting`, `faceKeysFromCues`) | **every beat where an on-screen character's feeling changes**, written in sync with the line. Emotions: neutral, calm, determined, angry, furious, roar, shocked, scared, sad, grief, happy, laugh, smug, skeptical, tired, disgust, embarrassed, tender, pain. `talk` = their lips move (they speak); `!` = a sharp brow-flick beat |
| `[CTA]` | — | the mid-roll ask |

- **Overlay density:** at least **2 paper or text overlays per chapter** and about one every 20–30 s overall. Exposition the eye can read (a list, a headline, a label) beats exposition the ear must hold. Never stack two overlays on the same line.
- **Dark beats:** no `[ASIDE]` in the beat or the line after it. Use `[PAUSE]` purely for weight. Humour returns only when the scene moves on.

## Step 5 · Format of `script_v1.md`

```md
# {Working Title}

## 1. Prologue: {Title}
[TR: dip] [AGE: 0]
{beats 1–6, paragraphs of 1–3 sentences}

## 2. I · {Title}
[TR: whip]
...
```
- Single narrator, no speaker labels (unless the episode uses character voices; then `NARRATOR:` / `{NAME}:`).
- Numbers that TTS could misread go in words, or get added to `vo_config.json` `spell`; `tts_lint` checks this.
- Write **one section at a time** and run `python -I tools/gate.py check-section projects/crazy-what-if/<slug> NN` after each one.

## Step 6 · Self-check before asking for script approval

Every box must be true, or fix it first:
- [ ] Every `MUST` row in `ACTION_LEDGER.md` appears in the script (list the row IDs per section in OUTLINE.md).
- [ ] Every chapter has all six beats, including a **THE NORMAL** line and an **EXIT HOOK**.
- [ ] The cold open lists 3 escalating major actions plus a twist in the first 10–20 s, then cuts to the cradle with 2 or 3 missing iconic items.
- [ ] The "wait, WHAT?" fact is teased early and paid off later.
- [ ] 6 to 8 "remember this" plants; every one pays off by name; at least 2 pay off in the finale.
- [ ] A number motif appears early and returns at the climax.
- [ ] The mid-roll `[CTA]` sits at about 55–60%; the finale has a recap, a thematic line, the canon-mystery question, the dilemma and "who's next?".
- [ ] At least 2 overlay cues per chapter, each one matching a component in the overlay table.
- [ ] No joke sits on or right after a dark beat; no punching down; slang budget respected; no banned words.
- [ ] Nothing copied: no sentence, title, chapter name or description line from the reference channel or any other creator.
- [ ] Every `[ASIDE]` describes something drawable.
- [ ] No `[CARD]`, `[END]` or `[TITLE]` cues; every section opens with a `[TR: …]` and has ≥ 2 overlay cues (`tools/screen_check.py`).
- [ ] Every `[AGE]` / `[TIMELAPSE]` age is covered by a `CANON_LOOK.md` stage, and every `[INV+]` item has an inventory gate there (`tools/canon_check.py`).
- [ ] Word count is within 0.90×–1.15× of target; `python -I tools/gate.py script projects/crazy-what-if/<slug>` passes.
- [ ] Then ask the owner to approve (`python -I tools/gate.py approve … script --note "<owner words, date>"`). Never self-approve.

## Step 7 · Packaging text (Stage 12)

Fill `final/PACKAGING.md` using `STYLE_REFERENCE.md` §2–§3:
- 3 title options (shapes A, B, C, or our own variants), each at or under 60 characters.
- Description: absence hook → escalation ladder → twist line → promise line (fresh wording) → nouns list → dilemma question plus a "who's next?" ask → chapters from the real section start times → sources → unofficial-fan-work disclaimer → 3 hashtags.
- Thumbnail idea: the character's **adult iconic look** next to a **baby or child version**, or the "wait, WHAT?" moment, with at most 3 words of text.
- Shorts cut (optional): choose the craziest chapter, re-hook it in the first 2 s, 45–60 s, and scaffold it as `<slug>_short` in 9:16.

## Worked example (original writing, for voice calibration only)

Character: Sun Wukong (*Journey to the West*). Two excerpted sections; a real section is about 165 words.

```md
## 1. Prologue: Born From a Rock
Born as Sun Wukong, here's your to-do list. Steal a dragon's ocean pillar. [PAUSE 0.3] Cross your own name out of the Book of Death. [PAUSE 0.3] Fight every soldier in Heaven at once. [LIST: Your to-do list / steal pillar; delete name; fight Heaven]
And the one who finally stops you? [PAUSE 0.6] A hand. Just one very large hand. [ASIDE: giant palm]

[TR: dip] [AGE: 0]
But right now? You're a baby. No staff. No golden headband. Not even parents. [PAUSE 0.5] You hatch from a stone egg on top of a mountain. [ASIDE: cracked egg] [SFX: stone_smash]
Remember that egg. Rocks don't come with instructions.

Normally, baby monkeys climb trees and steal fruit. You do that too. You're just very, very loud about it. [ASIDE: screaming monkey]

Then the monkeys find a waterfall nobody dares to cross. You jump straight through it. [CAM: PushIn]
Behind it is a whole cave kingdom. [LABEL: Water Curtain Cave / behind the falls]
The monkeys make you their king on the spot. [PAUSE] Zero experience. Full main character energy. [INV+: crown]

## 3. II · The Staff
[TR: whip]
Your kingdom needs weapons. Normally, a king would buy some. You visit the Dragon King of the Eastern Sea instead. [LABEL: Dragon King / Eastern Sea]

He offers you swords. Too light. Spears. Too light. [PAUSE 0.4] So you take the pillar holding up his ocean. [SFX: heavy_impact] [INV+: staff]
It shrinks to the size of a needle when you ask nicely. You keep it behind your ear. [ASIDE: needle behind ear]

Stealing from a dragon, in his own house. Bold. Illegal. Honestly? A nine out of ten.
```
Notice: the cold-open action list and twist; a "remember this" plant; stamp → normal → action → crazy part → fun beat → exit hook; verb-first canon actions; one slang item; overlay cues; every aside is drawable.
