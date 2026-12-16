#!/usr/bin/env python3
"""Scaffold a new Blender 2.5D Anime Cel video project (the single engine: animation skill/blender25d).

Usage:
    python -I tools/new_2d_animation.py <slug> [--out <dir>] [--no-install] [--dry]

Creates projects/<slug>-blender25d/ from animation skill/blender25d/template (never overwrites a folder).
"""
import argparse
import glob
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ENGINE = "blender25d"
TEMPLATE = ROOT / "animation skill" / ENGINE / "template"


def check_tool(cmd: list[str]) -> bool:
    try:
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        return True
    except Exception:
        return False


def find_blender() -> str | None:
    b = shutil.which("blender")
    if b:
        return b
    for pat in (
        r"C:\Program Files\Blender Foundation\Blender*\blender.exe",
        r"C:\Program Files (x86)\Blender Foundation\Blender*\blender.exe",
        "/Applications/Blender.app/Contents/MacOS/Blender",
    ):
        matches = sorted(glob.glob(pat), reverse=True)
        if matches:
            return matches[0]
    return None


def main():
    ap = argparse.ArgumentParser(description="Scaffold a Blender 2.5D Anime Cel video project")
    ap.add_argument("slug", help="Project folder slug (e.g. harbor-watch)")
    ap.add_argument("--skill", choices=[ENGINE], default=ENGINE, help=argparse.SUPPRESS)
    ap.add_argument("--out", help=f"Custom destination folder (default: projects/<slug>-{ENGINE})")
    ap.add_argument("--no-install", action="store_true", help="Skip npm/playwright installation in web/")
    ap.add_argument("--dry", action="store_true", help="Print actions without creating files")
    args = ap.parse_args()

    if not TEMPLATE.exists():
        sys.exit(f"ERROR: Template not found at {TEMPLATE}")
    dest = Path(args.out).resolve() if args.out else (ROOT / "projects" / f"{args.slug}-{ENGINE}")
    if dest.exists() and any(dest.iterdir()):
        sys.exit(f"REFUSED: {dest} already exists and is not empty; will not overwrite. Pick a new slug or --out.")

    print(f"engine: {ENGINE}")
    print(f"source: {TEMPLATE}")
    print(f"target: {dest}")
    if args.dry:
        return

    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copytree(TEMPLATE, dest, ignore=shutil.ignore_patterns("node_modules", "build", "out", "__pycache__"))

    for tool_name, cmd in [("node", ["node", "--version"]), ("ffmpeg", ["ffmpeg", "-version"])]:
        if not check_tool(cmd):
            print(f"WARNING: {tool_name} not found on PATH.")
    if not find_blender():
        print("WARNING: Blender (4.2+/5.x) not found on PATH or default install paths.")

    if not args.no_install:
        web_dir = dest / "web"
        npm_cmd = "npm.cmd" if sys.platform == "win32" else "npm"
        npx_cmd = "npx.cmd" if sys.platform == "win32" else "npx"
        subprocess.run([npm_cmd, "install", "--silent", "--no-audit", "--no-fund"], cwd=web_dir, check=True)
        subprocess.run([npx_cmd, "playwright", "install", "chromium"], cwd=web_dir, check=True)

    py = shutil.which("python") or shutil.which("python3") or sys.executable
    if not check_tool([py, "-c", "import numpy, scipy"]):
        print("NOTE: numpy/scipy not found; `pip install numpy scipy` before `make.py audio`.")

    print(f"\nReady: {dest}")
    print("The template is a working example (\"First Step\", Kai & Mira, 14 s). Replace it with your story:")
    print("  1. cast/CAST_BIBLE.md   canon likeness rows (docs/CANON_LIKENESS.md), refs in cast/refs/")
    print("  2. script_v1.md          narration with [PAUSE] and [ASIDE] beats (docs/stages/S03_SCRIPT.md)")
    print("  3. blender/rig.py        custom characters & shots via char_kit.py (K.build_torso_garment, folds, collar, under-jaw shadow)")
    print("  4. web/cast.js & index.html   matching 2D hair/face overlays + muted cel materials (AmbientLight <= 0.35*PI)")
    print("  5. beats.json & audio/audio.py   shot timing and sound")
    print(f"  cd \"{dest}\"")
    print("  python -I tools/make.py check     # strict style, cel lighting, cast bible, canon likeness, and script checks")
    print("  python -I tools/make.py cast      # G1: export GLB + turnaround + bodycheck -> owner approves")
    print("  python -I tools/make.py stills    # G2: shot stills contact sheet -> owner approves")
    print("  python -I tools/make.py all       # export -> audio -> render -> qa (G3 clean)")


if __name__ == "__main__":
    main()
