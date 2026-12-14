# S04 · Voiceover Generation (`ai33.pro` TTS) ★ credits

> **MUST (read every time)**
> - If `video_only: true` in `video.json`, run `python -I tools/gate.py vo projects/<series>/<episode>` (it records an explicit video-only pass) and skip TTS spending.
> - **Never spend `ai33.pro` credits before the owner approves the dry estimate.** Run `--dry`, show the word/credit estimate, record `gate.py approve <video> vo_credits --note "<words, date>"`.
> - The API key lives in `.env` (`AI33_API_KEY=...`) or the OS environment variable `AI33_API_KEY`. **Never print, copy, or commit keys.**
> - Test tricky character/lore names in a short sample before the full run. Save phonetic spellings in `vo_config.json` → `"spell"` (sent to TTS only; `script_v1.md` and captions keep real spellings).
> - Never delete `audio/parts/NN_task.json` — task IDs ensure re-runs never double-charge.

## Commands
```bash
python -I tools/make_vo.py projects/<series>/<episode> --dry          # free word & credit estimate
python -I tools/make_vo.py projects/<series>/<episode>                # ★ after OK: generate parts via api.ai33.pro
python -I tools/make_vo.py projects/<series>/<episode> --post         # ffmpeg atempo + pause trim
python -I tools/make_vo.py projects/<series>/<episode> --join         # joins -> audio/vo.mp3 + template/public/voice.mp3
python -I tools/gate.py vo projects/<series>/<episode>
```
- **Multi-language support:** Pick an `ai33.pro` / ElevenLabs voice matching `lang` (`en`, `hi`) in `vo_config.json` (`"voice": "..."`, `"speed": "1.1"`, `"post": {"target_wpm": 190, "max_pause": 0.55, "keep_pause": 0.30}`).

## Comic & Dramatic Pauses
`--post` trims every long TTS pause down to `keep_pause`, then puts back each script `[PAUSE]` / `[PAUSE 1.2]`: it finds the TTS breath nearest that marker and stretches it to the requested length (`0.8 s` default). Check the `[PAUSE ...] after word N` lines in its output. A *no breath* warning means the line before the marker needs to end with `.` `!` `?` or `...`. Captions (`vo_timing.py`) and music ducking read the post-processed parts, so they follow the new timing automatically.
