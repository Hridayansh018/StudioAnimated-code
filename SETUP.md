# Setup Guide

This gets a fresh Windows PC (macOS/Linux notes included) ready to make videos with StudioAnimated. It takes about 30–60 minutes, mostly downloads.

> Every command below is meant for **Git Bash** on Windows (it comes with Git). PowerShell works for most of them too, but the engines' `./py` helper scripts need Bash.

---

## 1. Install the tools

| Tool | Version | Needed for | Get it |
|---|---|---|---|
| **Git** (with Git Bash) | any recent | everything | https://git-scm.com/download/win |
| **Python** | 3.11+ (3.13 tested) | all `tools/*.py`, audio | https://www.python.org/downloads/ (tick *Add python.exe to PATH*) |
| **Node.js** | 20+ (LTS) | all engines, Remotion, Playwright | https://nodejs.org or `winget install Schniz.fnm` then `fnm install --lts` |
| **ffmpeg** | 7+ (9.0 tested) | rendering, mixing, QC | `winget install Gyan.FFmpeg` |
| **Blender** | 4.2+ (5.3 tested) | blender25d engine only | https://www.blender.org/download/ (default install path is detected automatically) |
| **Google Chrome** | any | Remotion rendering | https://www.google.com/chrome/ |

Close and reopen your terminal after installing, then check:

```bash
git --version
python --version
node --version
ffmpeg -version
```

All four must print a version. If `node` says *command not found* and you installed it with fnm, add `eval "$(fnm env --use-on-cd)"` to `~/.bashrc` and reopen Git Bash.

**macOS:** `brew install git python node ffmpeg` plus Blender from blender.org. **Linux:** use your package manager, with Blender from blender.org.

---

## 2. Get the code

```bash
git clone <your-repo-url> StudioAnimated-code
cd StudioAnimated-code
```

(If you already have the folder, just `cd` into it.)

---

## 3. Python packages

The command-line tools need nothing extra. The engines' audio synth needs **numpy** and **scipy**:

```bash
python -m pip install --user numpy scipy
```

> Why `python -I`? Every repo tool is run as `python -I tools/...`. The `-I` (isolated) flag stops stray files in the current folder from being loaded as modules, so they need no third-party packages. The engines' `./py` helper runs **without** `-I` so it can see numpy/scipy.

---

## 4. Node packages

**Remotion engine** (only if you use it):

```bash
cd template
npm install
cd ..
```

**The other engines** need nothing up front: `tools/new_2d_animation.py` runs `npm install` and installs Playwright + Chromium inside each new project automatically.

---

## 5. Voice-over key (optional)

Only needed if your videos have narration.

1. Copy the example file: `cp .env.example .env`
2. Open `.env` and paste your **ai33.pro** API key after `AI33_API_KEY=`.
3. Optional: set `NARRATOR_VOICE=` to a default voice ID (auditions are in `voice_samples/`).

**Never** commit `.env`, paste the key into chat, or print it in a terminal. `.env` is already in `.gitignore`.

Every voice run is estimated first and needs the owner's approval:

```bash
python -I tools/make_vo.py projects/<series>/<episode> --dry     # free: words + credit estimate
python -I tools/gate.py approve projects/<series>/<episode> vo_credits --note "ok to spend"
```

---

## 6. Make your first project

### A. Blender 2.5D (default for Loreline story episodes)

```bash
python -I tools/new_2d_animation.py night-test --skill blender25d
cd projects/night-test-blender25d
python -I tools/make.py check        # finds node, ffmpeg, Blender; checks the cast bible
```

Then follow `animation skill/blender25d/SKILL.md`:

1. Fill `cast/CAST_BIBLE.md` (every row; canon characters follow [docs/CANON_LIKENESS.md](docs/CANON_LIKENESS.md)). Put reference images in `cast/refs/`.
2. `python -I tools/make.py cast`: character sheets in `build/cast/`. **Gate G1: get approval.**
3. Write shots in `rig/20_episode.js` and `blender/shots/`.
4. `python -I tools/make.py stills --pct 50`: preview sheet in `build/stills/sheet.jpg`. **Gate G2: get approval.**
5. `python -I tools/make.py all`: the full render (slow: run it in the background). **Gate G3: QA must say `clean`.**

If Blender isn't found, pass `--blender "C:\path\to\blender.exe"` or set `BLENDER`.

### B. Cinematic 2D or Storybook / Explainer

```bash
python -I tools/new_2d_animation.py straw-hat --skill cinematic     # or --skill animation
cd projects/straw-hat-cinematic
node build.mjs                    # bundles src/ into one self-contained HTML file
node render.mjs --design          # character / element design sheet → get approval
node render.mjs --stills          # preview stills
./py audio/audio.py build/audio.wav   # music + sound effects
node render.mjs                   # the MP4, plus build/review/contact-*.jpg
```

Read the engine's `SKILL.md` first (`animation skill/cinematic/SKILL.md` or `animation skill/animation/SKILL.md`).

### C. Remotion 12-stage (existing Remotion episodes)

```bash
python -I tools/new_project.py born_in_lore ep02_example "Working Title" --format 16:9 --lang en --minutes 10
python -I tools/gate.py plan projects/born_in_lore/ep02_example    # word target, sections
```

Then work through `docs/stages/S01_TOPIC.md` … `S12_PACKAGE.md`. Run `python -I tools/gate.py <stage> <episode>` after each stage. The render is:

```bash
python -I tools/render_sections.py projects/born_in_lore/ep02_example --dry
python -I tools/render_sections.py projects/born_in_lore/ep02_example --clean
python -I tools/gate.py render projects/born_in_lore/ep02_example
```

---

## 7. Check that everything works

| Check | Command | Expected |
|---|---|---|
| Python tools compile | `python -I -m py_compile tools/*.py` | no output |
| Picture QC runs | `python -I tools/video_qc.py <any.mp4> --out qc_test` | a PASS/FAIL line plus `qc_test/hook_sheet.jpg` |
| Remotion compiles | `cd template && npx tsc --noEmit` | no errors |
| Blender found | `python -I tools/make.py check` (inside a blender25d project) | `ok  blender …` |

---

## 8. Troubleshooting

| Problem | Fix |
|---|---|
| `node: command not found` in Git Bash | Reopen the terminal; with fnm, add `eval "$(fnm env --use-on-cd)"` to `~/.bashrc` |
| `ModuleNotFoundError: numpy` | `python -m pip install --user numpy scipy`. Don't run the engines' audio with `-I`; use `./py`. |
| `Blender not found` | `--blender "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe"` or set `BLENDER` |
| `REFUSED: … already exists` | `new_2d_animation.py` never overwrites a project; pick a new slug |
| Remotion render times out | Always use `render_sections.py` (section by section), not one long render |
| `./py: bad interpreter` / `\r` errors | The file has Windows line endings; the repo's `.gitattributes` keeps LF, so re-checkout it with `git checkout -- <file>` |
| Line-ending warnings on `git add` | Harmless: git stores LF internally |

---

## 9. Daily workflow

```bash
git pull                       # if you work from more than one machine
# … make videos …
git add -A
git commit -m "What changed"
git push
```

Renders, music beds and voice files are not in git. Back them up separately.
