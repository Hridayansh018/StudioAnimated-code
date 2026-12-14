# Setup Guide

This gets a fresh Windows PC (macOS/Linux notes included) ready to make videos with StudioAnimated. It takes about 30–60 minutes, mostly downloads.

> Commands work in **PowerShell** or **Git Bash** on Windows. Every video is made with the one engine, `animation skill/loreline25d/`.

---

## 1. Install the tools

| Tool | Version | Needed for | Get it |
|---|---|---|---|
| **Git** (with Git Bash) | any recent | everything | https://git-scm.com/download/win |
| **Python** | 3.11+ (3.13 tested) | all `tools/*.py`, audio | https://www.python.org/downloads/ (tick *Add python.exe to PATH*) |
| **Node.js** | 20+ (LTS) | the engine (Playwright + Chromium draw the frames) | https://nodejs.org or `winget install Schniz.fnm` then `fnm install --lts` |
| **ffmpeg** | 7+ (9.0 tested) | rendering, mixing, QC | `winget install Gyan.FFmpeg` |

Close and reopen your terminal after installing, then check:

```bash
git --version
python --version
node --version
ffmpeg -version
```

All four must print a version. If `node` says *command not found* and you installed it with fnm, add `eval "$(fnm env --use-on-cd)"` to `~/.bashrc` and reopen Git Bash.

**macOS:** `brew install git python node ffmpeg`. **Linux:** use your package manager.

---

## 2. Get the code

```bash
git clone <your-repo-url> StudioAnimated-code
cd StudioAnimated-code
```

(If you already have the folder, just `cd` into it.)

---

## 3. Python packages

The command-line tools need nothing extra. The engine's music and sound-effect synth needs **numpy** and **scipy**:

```bash
python -m pip install --user numpy scipy
```

> Why `python -I`? Every repo tool is run as `python -I tools/...`. The `-I` (isolated) flag stops stray files in the current folder from being loaded as modules, so they need no third-party packages. `make.py audio` runs `audio/audio.py` **without** `-I` so it can see numpy/scipy.

---

## 4. Node packages

Nothing up front: `tools/new_2d_animation.py` runs `npm install` and installs Playwright + Chromium inside each new project automatically. (Only if you maintain an old Remotion episode: `cd template && npm install`.)

---

## 5. Voice-over key (optional)

Only needed if your videos have narration.

1. Copy the example file: `cp .env.example .env`
2. Open `.env` and paste your **ai33.pro** API key after `AI33_API_KEY=`.
3. Optional: set `NARRATOR_VOICE=` to a default voice ID (auditions are in `voice_samples/`).

**Never** commit `.env`, paste the key into chat, or print it in a terminal. `.env` is already in `.gitignore`.

Every voice run is estimated first and needs the owner's approval:

```bash
python -I tools/make_vo.py projects/<slug>-loreline25d --dry     # free: words + credit estimate
# → show the estimate to the owner and wait for a clear yes, then:
python -I tools/make_vo.py projects/<slug>-loreline25d           # generate
python -I tools/make_vo.py projects/<slug>-loreline25d --post    # speed + [PAUSE] silences
python -I tools/make_vo.py projects/<slug>-loreline25d --join    # audio/vo.mp3 + src/15_vo.js (timed captions)
```

---

## 6. Make your first project

```bash
python -I tools/new_2d_animation.py night-test        # -> projects/night-test-loreline25d/ (a working 14 s example)
cd projects/night-test-loreline25d
python -I tools/make.py check                         # node, ffmpeg, playwright, cast bible, likeness, script style
python -I tools/make.py all                           # render the example once: build/night-watch.mp4 + QA
```

Open `build/night-watch.html` in a browser (it plays with sound; arrow keys step frames) or watch `build/night-watch.mp4`. Then follow `animation skill/loreline25d/SKILL.md` to replace the example with your story:

1. Write `script_v1.md` (the Loreline voice: `docs/stages/S03_SCRIPT.md`). **Get approval.**
2. Fill `cast/CAST_BIBLE.md` (every row; canon characters follow [docs/CANON_LIKENESS.md](docs/CANON_LIKENESS.md)). Put reference images in `cast/refs/`.
3. Build the characters in `src/08_cast.js`, then `python -I tools/make.py cast`: sheets and the body lab in `build/cast/` and `build/qa/`. **Gate G1: get approval.**
4. Build the sets and shots in `src/20_shots.js` (timing in `src/beats.json`), then `python -I tools/make.py stills`. **Gate G2: get approval.**
5. Optional voice-over (section 5), then `python -I tools/make.py all`. **Gate G3: QA must say `clean`.**

Quick previews while you work: `node build.mjs` then `node render.mjs --stills 1,4.5,9` (any times, in seconds). Draft renders: `python -I tools/make.py render --scale 0.5`.

---

## 7. Check that everything works

| Check | Command | Expected |
|---|---|---|
| Python tools compile | `python -I -m py_compile tools/*.py` | no output |
| Picture QC runs | `python -I tools/video_qc.py <any.mp4> --out qc_test` | a PASS/FAIL line plus `qc_test/hook_sheet.jpg` |
| Engine works | `python -I tools/make.py all` (inside a new project) | `QA: clean` and `build/night-watch.mp4` |
| Body rig is sound | `python -I tools/make.py cast` | `0 problem(s)` and `sweep scan: clean` |

---

## 8. Troubleshooting

| Problem | Fix |
|---|---|
| `node: command not found` in Git Bash | Reopen the terminal; with fnm, add `eval "$(fnm env --use-on-cd)"` to `~/.bashrc` |
| `ModuleNotFoundError: numpy` | `python -m pip install --user numpy scipy`. Run sound through `make.py audio` (it calls Python without `-I`). |
| `REFUSED: … already exists` | `new_2d_animation.py` never overwrites a project; pick a new slug |
| `MISSING playwright` | Inside the project: `npm install` then `npx playwright install chromium` |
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
