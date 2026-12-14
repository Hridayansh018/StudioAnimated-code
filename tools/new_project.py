#!/usr/bin/env python3
"""Scaffold a series context folder and a 12-stage animated video episode folder.

Usage:
    python -I tools/new_project.py <series> <episode> "<Working Title>" [--format 9:16|16:9] [--lang en|hi] [--minutes 1.0] [--video-only]
"""
import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

SERIES_BIBLE = """# Series Bible: {series}

## 1. Series Identity & Audience
- **Format:** {fmt} ({res}) | **Language:** {lang}
- **Tone & Pacing:** (e.g. second-person Born-in-Lore immersion / dramatic mythological chronicle / recap)
- **Narrator Voice & Humour:** warm, witty storyteller: epic stakes played straight, with light, cute or deadpan asides about once every 30–45 s and held `[PAUSE]` beats before punchlines. Never joke over death or grief beats (`docs/stages/S03_SCRIPT.md`).
- **Hook Formula:** First 5 seconds establish conflict or transformation.

## 2. Visual & Character Continuity Rules
- **Limb & Movement Philosophy:** Follow `visuals.md` (`ArticulatedArm`, `ArticulatedLeg`, seamless joint caps, sculpted hands, 6-layer expressive eyes, 3-value cel+gradient shading, rim light).
- **Canonical Fidelity:** Characters must match their exact appearance, facial traits, scars, masks/helmets, outfits, and relative `heightScale` from the story/game/lore.

## 3. Audio & Mix Profile
- **Voice ID:** (set in each episode's `vo_config.json` or `.env`)
- **SFX & Music Policy:** Real recorded SFX aligned to impact frames; music ducked -16 dB under voice (-14 LUFS master), or `video_only`.
"""

CAST_BIBLE = """# Cast Bible & Location Sets: {title}

> Follow `visuals.md` for limb rigging, 6-layer eyes, and 3-value cel+gradient shading.
> **Canon Likeness Rule (`docs/CANON_LIKENESS.md`):** every character declares `Source`. A canon character locks one era, lists at least 5 likeness traits
> (ticked on the character sheet before approval), keeps references in `refs/` only, and is drawn 100% in code (no tracing, no official art, no logos).
> `python -I tools/gate.py cast <ep>` checks every field below. Copy the table once per character.

## <CHARACTER NAME (era)>

| Field | Value |
|---|---|
| Source | TODO original \\| canon: <franchise> (<title + year>) |
| Era / version | TODO one era only (canon) or n/a (original) |
| Likeness checklist (>=5, `;`-separated) | TODO signature traits a fan names first; with sides and hex |
| References (refs/ only) | TODO refs/<file> + what it shows, or n/a (original) |
| id | `char_1` |
| heightScale | `1.00` |
| Build | TODO |
| Face / eyes (FaceStyle: eye, brow, lip hex) | TODO |
| Hair / headgear / mask | TODO |
| Marks (side matters) | TODO scars/tattoos with the character's LEFT/RIGHT, or none |
| Outfit by chapter | TODO every garment with hex |
| Signature props | TODO with hand/side |
| Never | TODO off-canon mistakes to block |

## Environment Sets (4 Z-Planes)
| Set ID | Location & Time | Sky / Horizon (`0.25x`) | Midground (`0.65x`) | Foreground (`1.25x`) & Rim Light | Light tone + key side |
|---|---|---|---|---|---|
| `set_1` | <Place, dusk/night/dawn> | <Sky gradient + distant ridges> | <Buildings/trees/water> | <Framing pillars/foliage + rim light color> | <ember/dusk/night/day/divine, L or R> |
"""

PLAN_S01 = """# Section 01 Shot & VFX Plan

| # | cue | cast_and_pose | camera | vfx_overlays | sfx | why |
|---|---|---|---|---|---|---|
| 1 | <first 3-6 words or beat> | <char_1 pose + gaze> | <PushIn / CrashZoom / Wide> | <FlashPop / SpeedLines / ObjectPopup> | <real sfx or none> | <story reason> |
"""


def main():
    p = argparse.ArgumentParser()
    p.add_argument("series")
    p.add_argument("episode")
    p.add_argument("title")
    p.add_argument("--format", choices=["9:16", "16:9"], default="9:16")
    p.add_argument("--lang", choices=["en", "hi"], default="en")
    p.add_argument("--minutes", type=float, default=1.0)
    p.add_argument("--video-only", action="store_true")
    args = p.parse_args()

    sdir = ROOT / "series" / args.series
    sdir.mkdir(parents=True, exist_ok=True)
    for sub in ("cast_shared", "sfx", "music"):
        (sdir / sub).mkdir(exist_ok=True)
    res = "1080x1920" if args.format == "9:16" else "1920x1080"
    sb = sdir / "SERIES_BIBLE.md"
    if not sb.exists():
        sb.write_text(SERIES_BIBLE.format(series=args.series, fmt=args.format, res=res, lang=args.lang), encoding="utf-8")

    vdir = ROOT / "projects" / args.series / args.episode
    if vdir.exists():
        sys.exit(f"Already exists: {vdir}")
    for sub in ("gates", "plan", "audio/parts", "final", "refs"):
        (vdir / sub).mkdir(parents=True, exist_ok=True)

    wpm = 185 if args.minutes <= 3 else 205
    sec_words = 180 if args.minutes <= 3 else 500
    (vdir / "video.json").write_text(json.dumps({
        "series": args.series,
        "episode": args.episode,
        "title": args.title,
        "format": args.format,
        "lang": args.lang,
        "minutes": args.minutes,
        "wpm": wpm,
        "section_words": sec_words,
        "video_only": args.video_only,
        "tone": {"humor": "light"},
    }, indent=2), encoding="utf-8")

    (vdir / "topic.json").write_text(json.dumps({
        "chosen_title": args.title,
        "candidates": [args.title, "", ""],
        "premise": "",
        "source": {"name": "", "type": "game|novel|folklore|original"},
        "why_this_wins": "",
    }, indent=2), encoding="utf-8")

    (vdir / "CANON_FACTS.md").write_text("# Canon & Story Facts\n\n1. \n", encoding="utf-8")
    (vdir / "VISUAL_FACTS.md").write_text("# Visual Facts (Exact Faces, Heights, Scars, Masks & Outfits)\n\n- \n", encoding="utf-8")
    (vdir / "source_notes.md").write_text("# Source Notes & Pronunciation Glossary\n\n| Name | Pronunciation (TTS) | Notes |\n|---|---|---|\n", encoding="utf-8")
    (vdir / "OUTLINE.md").write_text("# Outline & Plant -> Payoff Ledger\n\n**§1. Opening** (~150 words)\n\n## Plant -> Payoff\n1. \n", encoding="utf-8")
    (vdir / "cast_bible.md").write_text(CAST_BIBLE.format(title=args.title), encoding="utf-8")
    (vdir / "script_v1.md").write_text(f"# {args.title}\n\n## 1. Opening\n\n", encoding="utf-8")
    (vdir / "vo_config.json").write_text(json.dumps({
        "voice": "elevenlabs_8z82LG47qQ2qjeeQB8lk",
        "speed": "1.1",
        "spell": {},
        "post": {"target_wpm": wpm, "max_pause": 0.6, "keep_pause": 0.32, "section_gap": 1.5},
    }, indent=2), encoding="utf-8")
    (vdir / "mix.json").write_text(json.dumps({
        "_doc": "Read by tools/render_sections.py (default) and tools/mix_audio.py. Paths resolve from this episode, "
                "then series/<series>/, then repo root. Every sfx key used in template/src/episodes/<episode>/cues.json "
                "needs an sfx_map entry with a REAL recording (pre_s = seconds of lead-in before transient; skip:true to mute).",
        "vo_file": "audio/vo.mp3",
        "vo_offset_s": 0.0,
        "vo_trim_db": 0.0,
        "sfx_trim_db": -6.0,
        "sfx_map": {},
        "extra_sfx": [],
        "music": {"file": None, "fade_in_s": 1.5, "fade_out_s": 2.5},
        "section_music": {},
        "music_trim_db": -10.5,
        "duck_db": -16.0,
        "min_gap_s": 1.0,
        "duck_ramp_s": 0.35,
        "target_lufs": -14.0,
        "true_peak_db": -1.0,
    }, indent=2), encoding="utf-8")
    (vdir / "plan" / "s01.md").write_text(PLAN_S01, encoding="utf-8")
    (vdir / "final" / "PACKAGING.md").write_text("# Packaging\n\n## Titles\n1. \n2. \n3. \n\n## Description\n\n## Chapters\n0:00 \n", encoding="utf-8")
    (vdir / "NEXT_STEPS.md").write_text(
        f"# {args.title}: NEXT_STEPS\n\nRun: `python -I tools/gate.py plan projects/{args.series}/{args.episode}`\n\n## Log\n- Created project ({args.format}, lang={args.lang}, video_only={args.video_only}).\n",
        encoding="utf-8",
    )
    print(f"Created episode: {vdir}")
    print(f"Series bible:    {sb}")


if __name__ == "__main__":
    main()
