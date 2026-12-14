# StudioAnimated

**Turn a story into a finished 2.5D animated video, drawn entirely in code.**

StudioAnimated is a production studio in a folder. You (or an AI coding agent) give it a story from a game, an anime, a film, a book, or your own head, such as *"You are born as Leon Kennedy…"*. It produces a narrated, scored, captioned 2.5D animated video, ready for YouTube.

No AI image or video generators are used. Every character, background, prop and effect is drawn by code, so the look stays consistent from the first frame to the last, and you can fix any detail by editing a number.

> New here? Read this page, then **[SETUP.md](SETUP.md)** to install everything. If you are an AI coding agent, start with **[AGENT_PROMPT.md](AGENT_PROMPT.md)**.

---

## What it makes

| Output | Detail |
|---|---|
| Story videos | Loreline motion-comic look: flat cel characters acting inside painted sets with depth |
| Picture | 1920×1080, 30 fps (set in `src/beats.json`), MP4 plus a self-contained HTML that plays with sound |
| Narration (optional) | AI voice via ai33.pro, funny and epic, with real comic pauses; captions are timed to it automatically |
| Sound | Music and sound effects synthesized in code, the music ducked under the voice, mastered to −14 LUFS |
| QA | Contact sheets, a pop / glitch scan, picture QC (black open, glitch frames, freezes) and a loudness check |

---

## What "2.5D" means here

Everything is **drawn flat** (2D shapes, ink lines, cel shading), but every set is a **stack of layers at different depths**: sky, far skyline, buildings, the ground the characters stand on, and things in front of the camera. When the camera moves, near layers slide more than far ones (parallax), far layers sink into haze, and close-ups blur the set behind the face (depth of field). Characters have a 3D-projected head that turns smoothly and a body built on real human proportions.

![Body lab: every library pose both ways and the walk cycle](docs/img/body_lab.jpg)

**Backgrounds are made for each story.** A Resident Evil street, a One Piece ship deck and a medieval throne room are each built in code from layers (`defineSet` in `src/20_shots.js`). Nothing is downloaded or traced.

---

## One engine

| Engine | Folder | Use |
|---|---|---|
| **Loreline 2.5D** | `animation skill/loreline25d/` | **Every new video** |

Older engines (hand-drawn cinematic, storybook, Blender 2.5D) are archived in `archive/engines/` for reference only. The Remotion kit in `template/` is kept only to maintain episodes that were already made with it. See [AGENTS.md](AGENTS.md).

---

## How a video gets made

```
 Story idea
    │
    ▼
 1. Script .................. funny + epic narration with [PAUSE] and [ASIDE] beats (script_v1.md)
    │                          ★ owner approves
    ▼
 2. Cast bible .............. exact look of every character (Canon Likeness Rule)
    │
    ▼
 3. Cast sheets ............. turnaround, 19 expressions, body lab, walk cycle   (make.py cast)
    │                          ★ owner approves (gate G1)
    ▼
 4. Sets & shots ............ layered sets, camera moves, acting                 (src/20_shots.js)
    │
    ▼
 5. Stills .................. first / middle / last frame of every shot          (make.py stills)
    │                          ★ owner approves (gate G2)
    ▼
 6. Voice-over (optional) ... make_vo.py --dry → ★ owner approves the credits → generate → --post → --join
    │
    ▼
 7. Render + QA ............. sound, MP4, pop scan, picture QC, loudness          (make.py all)
                               ✔ must report clean (gate G3)
```

★ = a human approval gate. Nothing that costs money (voice credits) or takes long (full renders) happens before the owner says yes.

---

## Folder map

```
StudioAnimated-code/
├── README.md              ← you are here
├── SETUP.md               ← install guide (Windows first)
├── AGENT_PROMPT.md        ← copy-paste prompt + rules for AI coding agents
├── AGENTS.md              ← the hard rules every agent must follow
├── SKILL.md               ← one-page entry point → animation skill/loreline25d/SKILL.md
│
├── animation skill/
│   └── loreline25d/       ← THE engine: SKILL.md, references/ (rules C1–C12, A1–A18, L1–L9), template/
│
├── docs/
│   ├── CANON_LIKENESS.md  ← how canon characters must look (L1–L7)
│   └── stages/            ← stage guides; S03_SCRIPT.md = the narration voice, humour and pauses
│
├── tools/                 ← shared Python tools (run with `python -I`)
├── projects/              ← your videos, one folder each (projects/<slug>-loreline25d/)
├── series/                ← per-series bible, music beds and sound effects
├── branding/              ← channel logos and banners
├── archive/               ← old engines and docs (reference only)
└── template/              ← legacy Remotion kit (maintenance of old episodes only)
```

### Inside a project (`projects/<slug>-loreline25d/`)

| Path | What you edit |
|---|---|
| `cast/CAST_BIBLE.md`, `cast/refs/` | who the characters are and exactly how they look |
| `script_v1.md`, `vo_config.json` | narration and voice settings |
| `src/beats.json` | title, length, shot start times, sound cues |
| `src/08_cast.js` | the characters' colours, hair and bust |
| `src/20_shots.js` | the sets and every shot |
| `audio/audio.py` | music and sound effects |
| `tools/make.py` | the one-command driver: `check`, `cast`, `stills`, `audio`, `render`, `qa`, `all` |

### The shared tools in `tools/`

| Tool | What it does |
|---|---|
| `new_2d_animation.py` | Start a new 2.5D project. It refuses to overwrite an existing folder. |
| `make_vo.py` | Voice-over: `--dry` cost estimate → generate → `--post` (speed, pauses) → `--join` (also writes timed captions) |
| `tts_ai33.py`, `tts_lint.py` | The ai33.pro voice client; finds script lines a voice could misread |
| `video_qc.py` | Picture QC: black opening, glitch frames, frozen picture, cuts vs plan, phone and hook sheets |
| `audio_qc.py` | Loudness and silence checks (−14 LUFS, ≤ −1 dBTP) |
| `gate.py`, `new_project.py`, `render_sections.py`, `mix_audio.py` | Legacy Remotion pipeline (old episodes only) |

---

## The rules that keep quality high (short version)

The full rules are in [AGENTS.md](AGENTS.md) and the engine's `references/`. The important ones:

1. **Everything is drawn in code.** No AI image generators, no traced or pasted official art, no franchise logos.
2. **Canon characters look exactly like the version fans know.** One era per character, at least 5 likeness traits checked on the sheets, scars on the correct side ([docs/CANON_LIKENESS.md](docs/CANON_LIKENESS.md)).
3. **Bodies are human and limbs never break.** Real proportions, one-piece limbs, knees and elbows that only bend the right way, feet that stay planted. The body lab checks this over 1,600 poses.
4. **Faces act and characters are lit.** A new expression every 2–4 s, lighting that matches the set, and head turns that never pop.
5. **Every shot moves.** Camera, travel, a head turn or light, at least two of them; no sine-wave limbs, no frozen tableaux.
6. **Scripts are epic and a bit funny.** Every section has an `[ASIDE]` (a funny or cute comment) and a `[PAUSE]`, and there are no jokes over death or grief.
7. **Approval before cost.** No voice credits without a dry run plus a yes from the owner; no full render without approved sheets and stills.
8. **Never share secrets.** `.env` holds the API key; it is never printed or committed.

---

## Quick start

```bash
python -I tools/new_2d_animation.py my-story          # creates projects/my-story-loreline25d/ (a working 14 s example)
cd projects/my-story-loreline25d
python -I tools/make.py all                           # render the example once: build/night-watch.mp4
python -I tools/make.py check                         # then replace the example with your story and check it
python -I tools/make.py cast                          # character sheets + body lab → get approval (G1)
python -I tools/make.py stills                        # preview stills → get approval (G2)
python -I tools/make.py all                           # sound + render + QA (G3)
```

---

## Version control

The repo tracks code, docs, rigs, configs, approved sheets and small assets. It does **not** track:
- renders, frame dumps and `build/` folders
- WAV music beds and voice parts
- `node_modules`
- `.env`

See `.gitignore`. Back up `series/*/music/` and finished videos separately, for example to an external drive or a cloud folder.
