#!/usr/bin/env python3
"""Screen-rule checker for the crazy-what-if series (series-only tool).

Usage:
    python -I projects/crazy-what-if/tools/screen_check.py projects/crazy-what-if/<episode>

Series rule: NO titles on screen. No full-frame chapter cards, no chapter tag pills, no channel name / handle /
watermark, no end-screen title page, no subscribe buttons. Text may appear ONLY inside the in-world motion-graphics
overlays (labels, newspapers, lists, stamps, maps, counters, ...), and those overlays are mandatory.
Long-form 16:9 also ships captions as an uploaded YouTube track, not burned in.

Exit 1 on any violation; writes <episode>/gates/screen_rules.json.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]

BANNED_CODE = [
    (r"\bChapterCard\b", "full-frame chapter card"),
    (r"\bEndCard\b", "end-screen title page"),
    (r"\bWatermark\b", "channel watermark"),
    (r"\bPAGE_NAME\b", "root brand pill"),
    (r"(?i)['\"`>][^'\"`<\n]*\bCHAPTER\s+(?:[IVXLC]+|\d+)\b", "'CHAPTER N' title text"),
    (r"(?i)['\"`>][^'\"`<\n]*\bPROLOGUE\b", "'PROLOGUE' title text"),
    (r"(?i)['\"`>][^'\"`<\n]*\bsubscribe\b", "subscribe button/text"),
    (r"['\"`]@[A-Za-z0-9_.]{3,}['\"`]", "channel handle"),
    (r"(?i)LIFE COMPLETE", "end-screen title"),
]
BANNED_CUES = [(r"\[CARD\]", "[CARD] chapter card cue"), (r"\[END\]", "[END] end card cue"), (r"\[TITLE[:\]]", "[TITLE] cue")]
OVERLAY_CUE = re.compile(
    r"\[(KEY|SOURCE|COUNT|HUD|PORTRAITS|LABEL|NEWS|POSTER|LIST|RECEIPT|STAMP|PHOTO|PHOTO-SEPIA|ROSTER|TAG|BUBBLE|TALLY|SPLIT|MAP-[A-Z]+|AGE|YEAR|INV\+|TIMELAPSE)\b",
    re.I,
)


def main() -> int:
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    ep = Path(sys.argv[1]).resolve()
    errors: list[str] = []
    warns: list[str] = []
    cfg = json.loads((ep / "video.json").read_text(encoding="utf-8")) if (ep / "video.json").exists() else {}
    fmt = cfg.get("format", "16:9")

    # 1. root brand pill must stay empty
    brand = (ROOT / "template" / "src" / "brand.ts").read_text(encoding="utf-8")
    if not re.search(r"PAGE_NAME\s*=\s*['\"]{2}", brand):
        errors.append("template/src/brand.ts PAGE_NAME must be '' (it draws a channel-name pill on every frame)")

    # 2. episode code: no title components / text, no chapter tags, no burned captions on 16:9
    code_dir = ROOT / "template" / "src" / "episodes" / ep.name
    if code_dir.exists():
        for f in sorted(code_dir.rglob("*.ts*")):
            txt = f.read_text(encoding="utf-8", errors="ignore")
            rel = f.relative_to(ROOT)
            for pat, what in BANNED_CODE:
                for m in re.finditer(pat, txt):
                    line = txt.count("\n", 0, m.start()) + 1
                    errors.append(f"{rel}:{line}: {what} is forbidden on screen")
        idx = code_dir / "index.ts"
        if idx.exists():
            it = idx.read_text(encoding="utf-8")
            m = re.search(r"\btags\s*:\s*([^,\n}]+)", it)
            if not m or m.group(1).strip() != "[]":
                errors.append(f"{idx.relative_to(ROOT)}: episode must export `tags: []` (the root Overlay draws chapter tag pills from it)")
            if fmt == "16:9":
                m = re.search(r"\bcaps\s*:\s*([^,\n}]+)", it)
                if not m or m.group(1).strip() != "[]":
                    errors.append(f"{idx.relative_to(ROOT)}: 16:9 long-form must export `caps: []` (captions ship as a YouTube track)")
        else:
            warns.append(f"{code_dir.relative_to(ROOT)}/index.ts not written yet")
    else:
        warns.append(f"template/src/episodes/{ep.name} not created yet")

    # 3. script: no title cues; overlays are mandatory (>= 2 per section)
    scripts = sorted(ep.glob("script_v*.md"))
    if scripts:
        txt = scripts[-1].read_text(encoding="utf-8")
        for pat, what in BANNED_CUES:
            if re.search(pat, txt):
                errors.append(f"{scripts[-1].name}: {what} is forbidden (no on-screen titles)")
        for m in re.finditer(r"^## (\d+)\.\s+.*?(?=^## \d+\.|\Z)", txt, flags=re.M | re.S):
            n = len(OVERLAY_CUE.findall(m.group(0)))
            if n < 2:
                errors.append(f"{scripts[-1].name} section {m.group(1)}: {n} overlay cue(s); every section needs >= 2")
    else:
        warns.append("no script_v*.md yet")

    ok = not errors
    (ep / "gates").mkdir(exist_ok=True)
    (ep / "gates" / "screen_rules.json").write_text(json.dumps({"ok": ok, "errors": errors, "warnings": warns}, indent=2), encoding="utf-8")
    print(("PASS" if ok else "FAIL") + "  screen rules (no titles, overlays only)")
    for e in errors:
        print("  ERROR  " + e)
    for w in warns:
        print("  warn   " + w)
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
