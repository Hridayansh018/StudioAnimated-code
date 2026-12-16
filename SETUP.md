# Setup

## Required Tools
1. **Blender 4.2+ or 5.x** (`blender` on PATH, or installed under `C:\Program Files\Blender Foundation\Blender*\blender.exe` / `/Applications/Blender.app`).
2. **Python 3.10+** with `numpy` and `scipy` (used by `audio/audio.py` synth).
3. **Node.js 18+** (`npm install` inside each project's `web/` installs `three` and `playwright`; `npx playwright install chromium` provisions headless Chromium).
4. **FFmpeg / FFprobe** on `PATH` (frame encoding, contact sheets, audio ducking & `-14 LUFS` normalization, video QC).

## Optional Voice-Over (`ai33.pro`)
Create `.env` in repo root with `AI33_API_KEY=...` (gitignored, never printed or committed). Always estimate credits first with:
```bash
python -I tools/make_vo.py projects/<slug>-blender25d --dry
```
Wait for explicit owner approval before generating audio, then run `--post` and `--join` to write `audio/vo.mp3` and `web/assets/vo_captions.json`.
