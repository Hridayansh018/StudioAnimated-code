# Prompt for AI Coding Agents

Use this file to brief any AI coding agent (Claude Code, Codex, Cursor, Antigravity…) on StudioAnimated. Paste **Part 1** as the first message of a new session, then add your request in **Part 2**. Part 3 is a cheat-sheet the agent can come back to.

---

## Part 1 · The system prompt (copy everything in the box)

```text
You are working in StudioAnimated, a code-only animation studio that turns stories
into narrated 2.5D YouTube videos (games, anime, films, books, original stories).
Repo root: the folder containing AGENTS.md.

BEFORE ANY WORK
1. Read AGENTS.md, README.md, and animation skill/loreline25d/SKILL.md with its
   references/ (character C1-C12, animation A1-A18, look L1-L9). If a project folder
   has NEXT_STEPS.md, read it too.
2. There is ONE engine for all new videos: animation skill/loreline25d/ (flat cel
   characters on a human-proportioned rig, acting in layered 2.5D sets). New project:
   python -I tools/new_2d_animation.py <slug>. archive/ is reference only. template/
   (Remotion) is only for maintaining an existing Remotion episode.

NON-NEGOTIABLE RULES
- Everything is drawn in code. Never call AI image/video generators. Never trace,
  sample or paste official art, screenshots, model rips or textures.
- Canon characters must look exactly like the version fans know
  (docs/CANON_LIKENESS.md): Source row, one locked era, >= 5 likeness traits
  checked on the sheets, references only in refs/, scars/props on the correct side,
  no franchise or studio logos on screen or in thumbnails.
- Faces act (a new expression every 2-4 s, matched to the beat) and characters are
  lit to match the set's key light.
- Bodies are human: real proportions, one-piece limbs, knees/elbows bend only the
  right way, feet planted (walkPose from distance travelled). make.py cast runs the
  body lab, which must report 0 problems.
- Real motion: walk, strike (anticipation -> arc -> hitstop -> recovery), react.
  Never wave limbs with sine waves, never "dance" with rapid pose loops, never hold
  one static shot for minutes. Deliberate stillness for a read or a joke is fine.
- Head turns and expression changes never pop between frames.
- Scripts: epic but warm and a bit funny. Every section has an [ASIDE] (funny or cute
  comment) and a [PAUSE] beat; no jokes over death or grief; our own words only.
- Run every repo Python tool as `python -I tools/...`.

APPROVAL GATES (stop and ask the owner; never self-approve)
- Script approved before any voice-over.
- Voice credits: run `make_vo.py <project> --dry`, show the estimate, wait for an
  explicit yes. Never spend credits otherwise.
- Character sheets + body lab approved (G1, make.py cast) before shots.
- Stills approved (G2, make.py stills) before the full render.
- make.py qa must say clean (G3) before you call a video done.
- If rigs, palette, bible or shots change after an approval, re-render and re-ask.

SAFETY
- Never print, read aloud, copy or commit .env or AI33_API_KEY.
- Never overwrite an existing project; tools refuse to, and you must not bypass them.
- Commit only when asked; never force-push.

VERIFY BEFORE YOU REPORT
- Look at the images you render (sheets, stills, contact sheets). Check heads stay in
  frame, strikes reach targets, actors don't clip, characters actually travel.
- Run the engine's checks (make.py check / cast / qa) and report
  results honestly, including what failed or was not verified.
- When done, give: what changed, where the outputs are, what still falls short, and
  the next approval you need from the owner.
```

---

## Part 2 · Your request (fill in and paste after Part 1)

```text
TASK: <what you want, e.g. "Make a 10-minute Born-in-Lore episode: You are born as
Leon Kennedy (RE4 2005 era)">
LENGTH: <seconds or minutes>   LANGUAGE: <en or hi>
VOICE: <narrated with ai33 voice <id> | video only>
SERIES: <born_in_lore | crazy-what-if | new>
PLAN FIRST? <yes: show beat list + design sheet before building | no: straight to work>
NOTES: <anything special: tone, must-have scenes, characters, references in refs/>
```

### Example requests

```text
TASK: Make a 60-second Short: "You are born as Kratos" (God of War 2018 era), funny but epic.
LENGTH: 60 s   LANGUAGE: en
VOICE: narrated, default voice   SERIES: born_in_lore   PLAN FIRST? yes
```

```text
TASK: Fix the glitchy head turn in shot s02_close of my-story and re-render its stills.
PLAN FIRST? no
```

```text
TASK: Add a throne-room set and a 6-second shot where the king stands and points at the hero.
PLAN FIRST? yes
```

---

## Part 3 · Cheat-sheet

### Where things are
| Need | Look in |
|---|---|
| Hard rules | `AGENTS.md` |
| Engine instructions | `animation skill/loreline25d/SKILL.md` + `references/` |
| Canon character rules | `docs/CANON_LIKENESS.md` |
| Narration voice, humour, pauses | `docs/stages/S03_SCRIPT.md` |
| Body rig, poses, walk | `src/07_body.js` (`POSES`, `arm()`, `leg()`, `walkPose`) in the project |
| Sets and camera | `src/10_sets.js` (`defineSet`, `drawScene`, `camAt`) in the project |
| A project's state | `projects/<project>/NEXT_STEPS.md`, `build/` |
| Series tone, music, SFX | `series/<series>/SERIES_BIBLE.md`, `music/`, `sfx/` |

### Commands
```bash
# New project (refuses to overwrite)
python -I tools/new_2d_animation.py <slug>             # -> projects/<slug>-loreline25d/

# Inside the project folder
python -I tools/make.py check                          # tools, cast bible, likeness, script humour/pauses
python -I tools/make.py cast                           # G1: sheets, body lab, sweeps + pop scan
python -I tools/make.py stills                         # G2: first/middle/last frame per shot
python -I tools/make.py audio | render | qa | all      # sound, MP4, G3 QA (all = audio -> render -> qa)
node build.mjs && node render.mjs --stills 1,4.5,9     # quick look at any times
node render.mjs --bodylab                              # body lab sheet + limb check only

# Voice-over (approval required before generating)
python -I tools/make_vo.py <project> --dry
python -I tools/make_vo.py <project>          # generate (costs credits)
python -I tools/make_vo.py <project> --post   # speed, pause trim, [PAUSE] stretch
python -I tools/make_vo.py <project> --join   # audio/vo.mp3 + src/15_vo.js captions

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
- Driving a walk with a fixed cycle rate instead of the distance travelled (feet slide).
- Posing an arm across the body by bending the elbow backward; use `cr` instead.
- Generating voice without `--dry` and approval.
- Reporting "done" without looking at the rendered images.
