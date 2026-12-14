# StudioAnimated

**Turn a story into a finished animated video, drawn entirely in code.**

StudioAnimated is a production studio in a folder. You (or an AI coding agent) give it a story, such as *"You are born as Leon Kennedy…"*. It produces a narrated, scored, captioned 2D / 2.5D animated video, ready for YouTube.

No AI image or video generators are used. Every character, background, prop and effect is drawn by code, so the look stays consistent from the first frame to the last, and you can fix any detail by editing a number.

> New here? Read this page, then **[SETUP.md](SETUP.md)** to install everything. If you are an AI coding agent, start with **[AGENT_PROMPT.md](AGENT_PROMPT.md)**.

---

## What it makes

| Output | Example |
|---|---|
| Story episodes (2–25 min) | "Born in Lore" life stories of game characters, told to the viewer as "you" |
| Shorts (9:16) and long videos (16:9) | 1080×1920 or 1920×1080 |
| English or Hindi narration | AI voice via ai33.pro, or no voice (`video_only`) |
| Finished delivery | `final.mp4` mastered to −14 LUFS, `.srt` captions, thumbnails, title/description pack |

---

## The four engines (pick one per project)

Every project uses exactly **one** engine. They never share files.

| Engine | Folder | Look | Use it for |
|---|---|---|---|
| **Blender 2.5D** | `animation skill/blender25d/` | Flat cel characters on cards inside real 3D Blender sets: depth, haze, light beams, moving camera | **Default for Loreline story episodes** |
| **Cinematic 2D** | `animation skill/cinematic/` | Hand-drawn ink lines, cel shading, painted watercolour backgrounds | **Default for 2D stories** and character scenes |
| **Storybook / Explainer** | `animation skill/animation/` | Bright, rounded toy-like shapes; 3D-in-2D | Explainers and light stories |
| **Remotion 12-stage** | `template/` + `tools/gate.py` | SVG/React characters with articulated limbs, combat engine | Only when you are working on an existing Remotion episode, or ask for it by name |

The rules for choosing are in [AGENTS.md → Engine Routing](AGENTS.md).

---

## How a video gets made (the big picture)

```
 Story idea
    │
    ▼
 1. Topic & research ........ what happens, what everyone looks like (VISUAL_FACTS.md)
    │
    ▼
 2. Script .................. funny + epic narration with [PAUSE] and [ASIDE] beats
    │                          ★ owner approves
    ▼
 3. Voice-over .............. ai33.pro TTS (dry-run cost estimate first)
    │                          ★ owner approves the credit spend
    ▼
 4. Cast bible .............. exact look of every character (Canon Likeness Rule)
    │
    ▼
 5. Character sheets ........ turnarounds, all 19 expressions, walk cycle
    │                          ★ owner approves (gate G1 / still_qa)
    ▼
 6. Shots & stills .......... sets, camera, acting; preview stills of every shot
    │                          ★ owner approves (gate G2)
    ▼
 7. Render .................. section by section, with automatic picture + audio QC
    │                          ✔ must pass QA (gate G3 / render gate)
    ▼
 8. Captions & packaging .... .srt, thumbnails, title, description
```

★ = a human approval gate. Nothing that costs money (voice credits) or takes hours (full renders) happens before the owner says yes.

---

## Folder map

```
StudioAnimated-code/
├── README.md              ← you are here
├── SETUP.md               ← install guide (Windows first)
├── AGENT_PROMPT.md        ← copy-paste prompt + rules for AI coding agents
├── AGENTS.md              ← the hard rules every agent must follow
├── SKILL.md               ← Remotion 12-stage pipeline overview
├── visuals.md             ← how characters are drawn (limbs, eyes, shading)
├── EFFECTS_PHILOSOPHY.md  ← when and why to use each visual effect
├── HISTORY.md             ← past decisions and lessons
│
├── docs/
│   ├── CANON_LIKENESS.md  ← how canon characters must look (L1–L7)
│   └── stages/S01…S12     ← step-by-step guide for each Remotion stage
│
├── animation skill/       ← the three default engines (templates + their rules)
│   ├── blender25d/        ←   2.5D Blender (SKILL.md + references/ rules C1–C12, A1–A18, L1–L9)
│   ├── cinematic/         ←   hand-drawn 2D
│   └── animation/         ←   storybook / explainer
│
├── template/              ← the Remotion engine (shared kit + one folder per episode)
│   └── src/episodes/<ep>/ ←   each episode's characters, sets and shots
│
├── tools/                 ← Python command-line tools (all run with `python -I`)
├── projects/              ← your actual videos, one folder each
├── series/                ← per-series bible, music beds and sound effects
├── branding/              ← channel logos and banners
└── voice_samples/         ← narrator voice auditions
```

### The tools in `tools/`

| Tool | What it does |
|---|---|
| `new_2d_animation.py` | Start a new project for the cinematic / animation / blender25d engines. It refuses to overwrite an existing folder. |
| `new_project.py` | Start a new Remotion 12-stage episode |
| `gate.py` | Remotion stage gates: `plan`, `status`, `approve`, and a check per stage |
| `tts_lint.py` | Finds script lines a voice could misread (numbers, homophones, ALL-CAPS) |
| `make_vo.py` | Voice-over: `--dry` cost estimate → generate → `--post` (speed, pauses) → `--join` |
| `tts_ai33.py` | The ai33.pro voice API client |
| `vo_timing.py` | Times captions to the real voice-over |
| `mix_audio.py`, `audio_qc.py` | Mix voice + music + sound effects; loudness checks (−14 LUFS, ≤ −1 dBTP) |
| `render_sections.py` | Render a Remotion episode section by section, mix, merge, clean up |
| `video_qc.py` | Automatic picture QC: black opening, glitch frames, frozen picture, cuts vs plan, contact sheets |

---

## The rules that keep quality high (short version)

The full rules are in [AGENTS.md](AGENTS.md). The important ones:

1. **Everything is drawn in code.** No AI image generators, no traced or pasted official art.
2. **Canon characters look exactly like the version fans know.** One era per character, at least 5 likeness traits checked on the sheets, scars on the correct side ([docs/CANON_LIKENESS.md](docs/CANON_LIKENESS.md)).
3. **Faces act and characters are lit.** A new expression every 2–4 s, lighting that matches the set.
4. **Real motion, no "dancing".** Characters walk, strike, react. Never wave limbs with sine waves; never hold one static shot for minutes.
5. **Scripts are epic and a bit funny.** Every section has an `[ASIDE]` (a funny or cute comment) and a `[PAUSE]` beat, and there are no jokes over death or grief.
6. **Approval before cost.** No voice credits without a dry run plus a yes from the owner; no full render without approved sheets and stills.
7. **Never share secrets.** `.env` holds the API key; it is never printed or committed.

---

## Quick start

```bash
# 1. Check your tools (see SETUP.md if anything is missing)
python --version && node --version && ffmpeg -version

# 2. Start a Blender 2.5D episode
python -I tools/new_2d_animation.py my-story --skill blender25d
cd projects/my-story-blender25d
python -I tools/make.py check      # tools + cast bible + canon likeness rule
python -I tools/make.py cast       # character sheets → get approval (G1)
python -I tools/make.py stills     # preview stills → get approval (G2)
python -I tools/make.py all        # full render + QA (G3)
```

For the other engines and the Remotion pipeline, see [SETUP.md → First project](SETUP.md#6-make-your-first-project).

---

## Version control

The repo tracks code, docs, rigs, configs, approved sheets and small assets. It does **not** track:
- renders and frame dumps
- WAV music beds and voice parts
- `node_modules`
- `.env`

See `.gitignore`. Back up `series/*/music/` and finished videos separately, for example to an external drive or a cloud folder.
