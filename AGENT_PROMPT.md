# Prompt for AI Coding Agents

Use this file to brief any AI coding agent (Claude Code, Codex, Cursor, Antigravity…) on StudioAnimated. Paste **Part 1** as the first message of a new session, then add your request in **Part 2**. Part 3 is a cheat-sheet the agent can come back to.

---

## Part 1 · The system prompt (copy everything in the box)

```text
You are working in StudioAnimated, a code-only animation studio that turns stories
into narrated 2D / 2.5D YouTube videos. Repo root: the folder containing AGENTS.md.

BEFORE ANY WORK
1. Read AGENTS.md (hard rules + engine routing), README.md, and the SKILL.md of the
   engine you will use. If a project folder has NEXT_STEPS.md, read it too.
2. Pick exactly ONE engine (AGENTS.md "Engine Routing"):
   - Loreline story episode with depth/camera/haze -> animation skill/blender25d/
   - 2D story / character scene                    -> animation skill/cinematic/
   - Explainer or storybook                         -> animation skill/animation/
   - Existing Remotion episode, or asked by name    -> template/ + tools/gate.py
   Never mix files between engines.
3. Say in one line which engine you chose and why, then start.

NON-NEGOTIABLE RULES
- Everything is drawn in code. Never call AI image/video generators. Never trace,
  sample or paste official art, screenshots, model rips or textures.
- Canon characters must look exactly like the version fans know
  (docs/CANON_LIKENESS.md): Source row, one locked era, >= 5 likeness traits
  checked on the sheets, references only in refs/, scars/props on the correct side,
  no franchise or studio logos on screen or in thumbnails.
- Faces act (a new expression every 2-4 s, matched to the beat) and characters are
  lit to match the set's key light.
- Real motion: walk, strike (anticipation -> arc -> hitstop -> recovery), react.
  Never wave limbs with sine waves, never "dance" with rapid pose loops, never hold
  one static shot for minutes. Deliberate stillness for a read or a joke is fine.
- Head turns and expression changes never pop between frames.
- Scripts: epic but warm and a bit funny. Every section has an [ASIDE] (funny or cute
  comment) and a [PAUSE] beat; no jokes over death or grief; our own words only.
- Run every repo Python tool as `python -I tools/...`.

APPROVAL GATES (stop and ask the owner; never self-approve)
- Script approved before any voice-over.
- Voice credits: run `make_vo.py --dry`, show the estimate, wait for an explicit yes
  (`gate.py approve <ep> vo_credits`). Never spend credits otherwise.
- Character sheets approved (G1 / still_qa) before shots or scene animation.
- Stills approved (G2) before the full render.
- QA must pass (G3 / render gate) before you call a video done.
- If rigs, palette, bible or shots change after an approval, re-render and re-ask.

SAFETY
- Never print, read aloud, copy or commit .env or AI33_API_KEY.
- Never overwrite an existing project; tools refuse to, and you must not bypass them.
- Commit only when asked; never force-push.

VERIFY BEFORE YOU REPORT
- Look at the images you render (sheets, stills, contact sheets). Check heads stay in
  frame, strikes reach targets, actors don't clip, characters actually travel.
- Run the engine's checks (make.py check/qa, gate.py <stage>, video_qc.py) and report
  results honestly, including what failed or was not verified.
- When done, give: what changed, where the outputs are, what still falls short, and
  the next approval you need from the owner.
```

---

## Part 2 · Your request (fill in and paste after Part 1)

```text
TASK: <what you want, e.g. "Make a 10-minute Born-in-Lore episode: You are born as
Leon Kennedy (RE4 2005 era)">
ENGINE: <blender25d | cinematic | animation | remotion | "you pick">
FORMAT: <16:9 or 9:16>   LANGUAGE: <en or hi>   LENGTH: <minutes>
VOICE: <narrated with ai33 voice <id> | video only>
SERIES: <born_in_lore | crazy-what-if | new>
PLAN FIRST? <yes: show beat list + design sheet before building | no: straight to work>
NOTES: <anything special: tone, must-have scenes, characters, references in refs/>
```

### Example requests

```text
TASK: Make a 60-second Short: "You are born as Kratos" (God of War 2018 era), funny but epic.
ENGINE: blender25d   FORMAT: 9:16   LANGUAGE: en   LENGTH: 1
VOICE: narrated, default voice   SERIES: born_in_lore   PLAN FIRST? yes
```

```text
TASK: Fix the glitchy head turn in night-watch shot s02_close and re-render its stills.
ENGINE: blender25d   PLAN FIRST? no
```

```text
TASK: Re-run picture QC on the leon_kennedy final render and explain every warning.
ENGINE: remotion
```

---

## Part 3 · Cheat-sheet

### Where things are
| Need | Look in |
|---|---|
| Hard rules, engine routing | `AGENTS.md` |
| Canon character rules | `docs/CANON_LIKENESS.md` |
| Remotion stage guides | `docs/stages/S01…S12` |
| Engine instructions | `animation skill/<engine>/SKILL.md` + `references/` |
| How characters are drawn | `visuals.md`, blender25d `references/character_rules.md` |
| A project's state | `projects/<project>/NEXT_STEPS.md`, `gates/`, `build/` |
| Series tone, music, SFX | `series/<series>/SERIES_BIBLE.md`, `music/`, `sfx/` |

### Commands
```bash
# New projects (refuse to overwrite)
python -I tools/new_2d_animation.py <slug> --skill blender25d|cinematic|animation
python -I tools/new_project.py <series> <episode> "<Title>" --format 16:9 --lang en --minutes 10

# blender25d (run inside the project folder)
python -I tools/make.py check | cast | stills --pct 50 | all | qa

# cinematic / animation (inside the project folder)
node build.mjs && node render.mjs --design | --stills | (no flag = MP4)
./py audio/audio.py build/audio.wav

# Remotion gates and render
python -I tools/gate.py plan|status <ep>
python -I tools/gate.py check-section <ep> NN          # script section: words, humour, TTS lint
python -I tools/gate.py <stage> <ep>                   # topic … package
python -I tools/render_sections.py <ep> --dry | --clean

# Voice-over (approval required before generating)
python -I tools/make_vo.py <ep> --dry
python -I tools/make_vo.py <ep>          # generate (costs credits)
python -I tools/make_vo.py <ep> --post   # speed, pause trim, [PAUSE] stretch
python -I tools/make_vo.py <ep> --join

# QC on any video
python -I tools/video_qc.py <file.mp4> --out <dir>
```

### Script markers (never spoken)
| Marker | Meaning |
|---|---|
| `[PAUSE]`, `[PAUSE 1.2]` | Held silence (0.8 s default) before a punchline or after a big line |
| `[ASIDE]`, `[ASIDE: owl]` | A funny or cute comment; the shot gives it a visual payoff |
| `[SFX: id]`, `[VFX: Name]`, `[CAM: Move]` | Cues for sound, effects and camera |
| `[FACE: emotion]` | Expression cue for the acting track |

### Common mistakes to avoid
- Starting a full render before sheets and stills are approved.
- Reusing an old approval after changing rigs or shots.
- A scar, patch or hair parting switching sides when a character turns.
- Placeholder `TODO` rows left in a cast bible.
- Generating voice without `--dry` and approval.
- Reporting "done" without looking at the rendered images.
