# S10 · Video Render, SFX & Broadcast Audio Mix

> **MUST (read every time)**
> - Remotion always renders **picture only** (`Video.tsx` has no `<Audio>`). Sound is mixed and muxed by `tools/mix_audio.py`.
> - **Video-Only Mode (`video_only: true`):** export the Remotion H.264 MP4 as the deliverable (`final/<episode>.mp4`); no mix. The render gate fails if it carries an audio stream.
> - **Full Audio Mode (`video_only: false`):**
>   - **Real Recorded SFX Only.** Map every `sfx` key in `template/src/episodes/<episode>/cues.json` to a recording in `mix.json sfx_map` (series library `series/<series>/sfx/`). `template/gen-sfx.mjs` writes *placeholders* to `public/sfx_preview/` for timing previews only; the mixer refuses them without `--allow-synth`.
>   - **Music Beds:** ducked `duck_db` (-16 dB) under narration, swelling only in VO gaps `>= min_gap_s` (1.0 s), detected from `audio/vo.mp3`.
>   - **Final Loudness:** `-14 ± 1 LUFS`, true peak `<= -1 dBTP` (two-pass `loudnorm`), re-measured after AAC encode.

## Universal Section-by-Section Render + Per-Section Audio Mix + Merge (Recommended Default)
```bash
python -I tools/render_sections.py projects/<series>/<episode> --dry
python -I tools/render_sections.py projects/<series>/<episode> --clean
```
`tools/render_sections.py` bundles `template/` once, renders each story section (`timing_sNN.json` / `SCENE_TAGS`) individually with Chrome, mixes **VO + cue-aligned SFX + per-section BG music (`section_music` / `music`)** per section (`-14 LUFS`, `<= -1.0 dBTP`), concatenates all mixed sections into `final/<episode>_final.mp4`, and with `--clean` removes temporary section chunks, bundle, and preview stills. You can also re-render specific sections with `--only s01 s02 --force`.

`mix.json` keys: `vo_file`, `vo_offset_s` (VO start on the video timeline), `vo_trim_db`, `sfx_trim_db`, `sfx_map{key: {file, gain_db, pre_s, skip}}`, `extra_sfx[{t, sfx, gain_db}]`, `music{file, fade_in_s, fade_out_s}`, `section_music{s01: {file, fade_in_s, fade_out_s}, ...}`, `music_trim_db`, `duck_db`, `min_gap_s`, `duck_ramp_s`, `target_lufs`, `true_peak_db`.

## Legacy Single-Pass Render + Mix (short clips only)
```bash
cd template
npx remotion render src/index.ts StoryVideo out/<episode>.mp4 --codec h264 --crf 20 --overwrite --browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"
python -I tools/mix_audio.py projects/<series>/<episode> --video template/out/<episode>.mp4
```

## Picture QC (`tools/video_qc.py`, runs automatically)
`render_sections.py` runs it on every section clip right after rendering, and `gate.py render` runs it again on the merged deliverable. It needs only ffmpeg: `signalstats` reads a 192 px greyscale copy of each frame. The planned cut and flash times come from the `shots_sNN.tsx` files.

| Check | Result |
|---|---|
| Frame 0 black/flat (mean < 8 or 10–90 % luma spread < 16) | **FAIL** (set `video_qc.allow_dark_open` for a deliberate fade-in) |
| Isolated single-frame flash/glitch **not** near a planned `flash`/`negative`/`hit`/`crack` fx, a `c.strike` contact, or a whip/dip/shatter/flash transition | **FAIL** |
| Frozen picture (frame diff < 0.25) for ≥ 1.5 s | WARN; **FAIL** at ≥ 5 s (rule 7) |
| Planned hard cut (shot `s` with no `tr` / `tr.kind: 'cut'`) missing, > 1 frame off, or unplanned hard cut inside a shot | WARN |
| Single-frame pops, low-contrast stretches ≥ 0.5 s | WARN |

Outputs: `final/qc/<sNN|final>/report.json`, `hook_sheet.jpg` (0–3 s, every 0.5 s) and `phone_sheet.jpg` (≤ 60 tiles). These stay after `--clean`, so look at both sheets before asking for `final` approval. A picture QC FAIL makes `render_sections.py` exit 1 **before** `--clean`, so the section chunks are kept for fixing. You can also run it on any clip: `python -I tools/video_qc.py <mp4> --episode projects/<series>/<ep> [--t0 S --t1 S] --out DIR`.

Optional overrides in `video.json` → `"video_qc": {"freeze_warn_s": 1.5, "freeze_fail_s": 5.0, "freeze_eps": 0.25, "allow_dark_open": false, "cut_tol_frames": 1}`.

## Gate
`python -I tools/gate.py render projects/<series>/<episode>` checks resolution vs `format`, 30 fps, audio present/absent per `video_only`, loudness/true peak of the deliverable, and runs the picture QC above on it.
