# S01 · Topic, Format & Language ★ (owner approves title)

> **MUST (read every time)**
> - Create the episode folder first: `python -I tools/new_project.py <series> <episode> "<working title>" [--format 9:16|16:9] [--lang en|hi] [--minutes N] [--video-only]`
> - Define the **series context** (`series/<series>/SERIES_BIBLE.md`) if it is a new series before creating the episode.
> - Fill `topic.json` and `video.json`; run `python -I tools/gate.py topic projects/<series>/<episode>`.
> - The title promise must be paid off visually on screen.

## Checklist
1. Confirm **Format & Language**:
   - `format`: `9:16` (`1080×1920`, Shorts/Reels) or `16:9` (`1920×1080`, YouTube landscape).
   - `lang`: `en` (English) or `hi` (Hindi Devanagari).
   - `video_only`: `true` (skip S04 voice generation and export silent MP4) or `false` (generate `ai33.pro` voiceover + SFX/music).
2. In `topic.json`, record: `chosen_title`, 3 `candidates`, `premise`, `source` (game/novel/folklore/lore), and `why_this_wins`.
3. Record owner approval: `python -I tools/gate.py approve projects/<series>/<episode> title --note "<words, date>"`.
