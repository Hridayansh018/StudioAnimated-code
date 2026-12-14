#!/usr/bin/env python3
"""Scaffold a new 2D/WebGL animation project from `animation skill/` on Windows/macOS/Linux.

Usage:
    python -I tools/new_2d_animation.py <slug> [--skill cinematic|animation|blender25d] [--out <dir>] [--no-install] [--dry]
"""
import argparse
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKILL_ROOT = ROOT / "animation skill"


def check_tool(cmd: list[str]) -> bool:
    try:
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        return True
    except Exception:
        return False


def main():
    ap = argparse.ArgumentParser(description="Scaffold a 2D animation project from animation skill/")
    ap.add_argument("slug", help="Project folder slug (e.g. my-story)")
    ap.add_argument(
        "--skill",
        choices=["cinematic", "animation", "blender25d"],
        default="cinematic",
        help="Which animation skill template to use (default: cinematic for 2D animations)",
    )
    ap.add_argument("--out", help="Custom destination folder (default: projects/<slug>-<skill>)")
    ap.add_argument("--no-install", action="store_true", help="Skip npm/playwright installation")
    ap.add_argument("--dry", action="store_true", help="Print actions without creating files")
    args = ap.parse_args()

    src = SKILL_ROOT / args.skill / "template"
    if not src.exists():
        sys.exit(f"ERROR: Template not found at {src}")

    dest = Path(args.out).resolve() if args.out else (ROOT / "projects" / f"{args.slug}-{args.skill}")
    # Refuse ANY existing non-empty folder: blender25d projects have no src/beats.json, so a file-specific
    # check let a re-run copy the template over rig/, cast/ and episode.json.
    if dest.exists() and any(dest.iterdir()):
        sys.exit(f"REFUSED: {dest} already exists and is not empty; will not overwrite. Pick a new slug or --out.")

    print(f"skill : {args.skill}")
    print(f"source: {src}")
    print(f"target: {dest}")

    if args.dry:
        return

    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copytree(src, dest, dirs_exist_ok=True)

    # Verify required tools
    for tool_name, cmd in [("node", ["node", "--version"]), ("ffmpeg", ["ffmpeg", "-version"])]:
        if not check_tool(cmd):
            print(f"WARNING: {tool_name} not found on PATH.")

    if not args.no_install:
        npm_cmd = "npm.cmd" if sys.platform == "win32" else "npm"
        npx_cmd = "npx.cmd" if sys.platform == "win32" else "npx"
        subprocess.run([npm_cmd, "install", "--silent", "--no-audit", "--no-fund"], cwd=dest, check=True)
        has_pw = subprocess.run(
            ["node", "-e", "require('playwright')"],
            cwd=dest,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        ).returncode == 0
        if not has_pw:
            print("Installing playwright + chromium...")
            subprocess.run([npm_cmd, "install", "--silent", "--no-audit", "--no-fund", "-D", "playwright"], cwd=dest, check=True)
            subprocess.run([npx_cmd, "playwright", "install", "chromium"], cwd=dest, check=True)

    has_audio_deps = check_tool([sys.executable, "-I", "-c", "import numpy, scipy"])
    if not has_audio_deps:
        print("NOTE: Python numpy/scipy not found; install them if using audio/audio.py.")

    print(f"\nReady: {dest}")
    if args.skill == "blender25d":
        print("Next: fill cast/CAST_BIBLE.md, then edit episode.json, rig/08_cast.js, rig/20_episode.js, blender/shots/*.py")
        print(f"  cd \"{dest}\"")
        print("  python -I tools/make.py check      # tools + Blender found")
        print("  python -I tools/make.py cast       # cast sheets + glitch sweep (approve before shots)")
        print("  python -I tools/make.py stills     # layers + 3 Blender stills per shot")
        print("  python -I tools/make.py all        # full render, composite, QA, final MP4")
        return
    if args.skill == "cinematic":
        print("Next: edit src/beats.json, src/10_example.js (or 05_*.js/10_*.js), audio/audio.py")
    else:
        print("Next: edit src/beats.json, src/story.js, audio/audio.py")
    print("Build & preview:")
    print(f"  cd \"{dest}\"")
    print("  python -I audio/audio.py build/audio.wav   # optional synthesized score/SFX")
    print("  node build.mjs")
    print("  node render.mjs --design                  # optional design sheet")
    print("  node render.mjs --stills 1,4.5,9          # quick PNG stills + sheet.jpg")
    print("  node render.mjs                           # full MP4 + build/review/contact-*.jpg")


if __name__ == "__main__":
    main()
