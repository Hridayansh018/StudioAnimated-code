#!/usr/bin/env python3
"""Scaffold a new Loreline 2.5D video project (the one engine: animation skill/loreline25d).

Usage:
    python -I tools/new_2d_animation.py <slug> [--out <dir>] [--no-install] [--dry]

Creates projects/<slug>-loreline25d/ from animation skill/loreline25d/template (never overwrites a folder).
The older engines (cinematic, animation, blender25d) are archived in archive/engines/ and are not scaffolded any more.
"""
import argparse
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ENGINE = "loreline25d"
TEMPLATE = ROOT / "animation skill" / ENGINE / "template"


def check_tool(cmd: list[str]) -> bool:
    try:
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        return True
    except Exception:
        return False


def main():
    ap = argparse.ArgumentParser(description="Scaffold a Loreline 2.5D video project")
    ap.add_argument("slug", help="Project folder slug (e.g. leon-cleaner)")
    ap.add_argument("--skill", choices=[ENGINE], default=ENGINE, help=argparse.SUPPRESS)  # old flag, one choice left
    ap.add_argument("--out", help=f"Custom destination folder (default: projects/<slug>-{ENGINE})")
    ap.add_argument("--no-install", action="store_true", help="Skip npm/playwright installation")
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
    shutil.copytree(TEMPLATE, dest, ignore=shutil.ignore_patterns("node_modules", "build", "__pycache__"))

    for tool_name, cmd in [("node", ["node", "--version"]), ("ffmpeg", ["ffmpeg", "-version"])]:
        if not check_tool(cmd):
            print(f"WARNING: {tool_name} not found on PATH.")

    if not args.no_install:
        npm_cmd = "npm.cmd" if sys.platform == "win32" else "npm"
        npx_cmd = "npx.cmd" if sys.platform == "win32" else "npx"
        subprocess.run([npm_cmd, "install", "--silent", "--no-audit", "--no-fund"], cwd=dest, check=True)
        subprocess.run([npx_cmd, "playwright", "install", "chromium"], cwd=dest, check=True)

    # audio/audio.py runs with plain `python` (numpy + scipy may live in the user site, which -I hides)
    py = shutil.which("python") or shutil.which("python3") or sys.executable
    if not check_tool([py, "-c", "import numpy, scipy"]):
        print("NOTE: numpy/scipy not found; `pip install numpy scipy` before `make.py audio`.")

    print(f"\nReady: {dest}")
    print("The template is a working example (\"Night Watch\", 14 s). Replace it with your story, in this order:")
    print("  1. cast/CAST_BIBLE.md   canon likeness rows (docs/CANON_LIKENESS.md), refs in cast/refs/")
    print("  2. script_v1.md          narration with [PAUSE] and [ASIDE] beats (docs/stages/S03_SCRIPT.md)")
    print("  3. src/08_cast.js        your characters (palette, hair, torso) on the shared face + body rig")
    print("  4. src/20_shots.js       sets (defineSet) and shots; src/beats.json timing; audio/audio.py sound")
    print(f"  cd \"{dest}\"")
    print("  python -I tools/make.py check     # tools, cast bible, likeness, script style")
    print("  python -I tools/make.py cast      # G1: cast sheets + pop sweep -> owner approves")
    print("  python -I tools/make.py stills    # G2: first/middle/last frame per shot -> owner approves")
    print("  python -I tools/make.py all       # audio -> render -> qa (G3 must say clean)")


if __name__ == "__main__":
    main()
