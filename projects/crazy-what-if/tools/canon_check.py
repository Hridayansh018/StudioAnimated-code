#!/usr/bin/env python3
"""Canon Look Lock checker for the crazy-what-if series (series-only tool).

Usage:
    python -I projects/crazy-what-if/tools/canon_check.py projects/crazy-what-if/<episode>

Fails (exit 1) unless every on-screen character is locked to its canon look at every age the script shows.
Writes <episode>/gates/canon_look.json. See .claude/skills/crazy-what-if-canon-look/SKILL.md.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
STAND_INS = ("DemoPerson", "crazy_what_if/demo", "<Bust")  # preview-only figures; timelapse.tsx helpers are fine
PLACEHOLDER = re.compile(r"[{}<>]|#000000|char_id|Full Canon Name|\.\.\.")
YEAR = re.compile(r"\((?:19|20)\d{2}\)")
HEX = re.compile(r"#[0-9a-fA-F]{6}\b")
COLS = ["Stage", "Ages / years", "Source", "Face & hair", "Facial hair", "Scars / marks (side)", "Headgear / mask", "Outfit", "Gear / weapons", "Must NOT appear"]


def cast_ids(cast: str) -> list[str]:
    chars = cast.split("## Environment")[0]
    return re.findall(r"^\|\s*`([A-Za-z0-9_]+)`\s*\|", chars, flags=re.M)


def sections(lock: str) -> dict[str, str]:
    out = {}
    for m in re.finditer(r"^## CHAR:\s*([A-Za-z0-9_]+)(.*?)(?=^## CHAR:|\Z)", lock, flags=re.M | re.S):
        out[m.group(1)] = m.group(2)
    return out


def field(body: str, name: str) -> str:
    m = re.search(rf"\*\*{re.escape(name)}:\*\*\s*(.+)", body)
    return m.group(1).strip() if m else ""


def stage_rows(body: str) -> list[list[str]]:
    rows = []
    for line in body.splitlines():
        if not line.startswith("|") or set(line.replace("|", "").strip()) <= set("-: "):
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if cells and cells[0] == "Stage":
            continue
        rows.append(cells)
    return rows


def age_range(cell: str) -> tuple[float, float] | None:
    m = re.match(r"\s*(\d+(?:\.\d+)?)\s*(?:[–-]\s*(\d+(?:\.\d+)?))?", cell)
    if not m:
        return None
    a = float(m.group(1))
    b = float(m.group(2)) if m.group(2) else a
    return (a, b)


def script_ages(ep: Path) -> list[float]:
    scripts = sorted(ep.glob("script_v*.md"))
    if not scripts:
        return []
    txt = scripts[-1].read_text(encoding="utf-8")
    ages = [float(x) for x in re.findall(r"\[AGE:\s*(\d+(?:\.\d+)?)\]", txt, flags=re.I)]
    for a, b in re.findall(r"\[TIMELAPSE:[^\]]*?age\s*(\d+)\s*(?:→|->|to)\s*(\d+)", txt, flags=re.I):
        lo, hi = sorted((float(a), float(b)))
        ages += [lo, hi, (lo + hi) / 2]
    return ages


def script_items(ep: Path) -> list[str]:
    scripts = sorted(ep.glob("script_v*.md"))
    if not scripts:
        return []
    return [s.strip().lower() for s in re.findall(r"\[INV\+:\s*([^\]]+)\]", scripts[-1].read_text(encoding="utf-8"), flags=re.I)]


def main() -> int:
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    ep = Path(sys.argv[1]).resolve()
    errors: list[str] = []
    warns: list[str] = []
    lock_p = ep / "CANON_LOOK.md"
    cast_p = ep / "cast_bible.md"
    if not lock_p.exists():
        errors.append("CANON_LOOK.md missing (copy .claude/skills/crazy-what-if-canon-look/templates/CANON_LOOK.md)")
        lock = ""
    else:
        lock = lock_p.read_text(encoding="utf-8")
    ids = cast_ids(cast_p.read_text(encoding="utf-8")) if cast_p.exists() else []
    if not ids:
        errors.append("cast_bible.md has no character rows (| `id` | ...)")
    secs = sections(lock)
    for cid in ids:
        if cid not in secs:
            errors.append(f"{cid}: no '## CHAR: {cid}' section in CANON_LOOK.md")
    for cid, body in secs.items():
        if cid not in ids:
            warns.append(f"{cid}: locked but not in cast_bible.md")
        src = field(body, "Sources")
        if not src or PLACEHOLDER.search(src) or not YEAR.search(src):
            errors.append(f"{cid}: Sources must name real titles with years, e.g. 'Game (2009)'")
        hs = field(body, "heightScale")
        if not re.match(r"\d+(\.\d+)?", hs):
            errors.append(f"{cid}: heightScale missing")
        pal = field(body, "Palette")
        if len(set(HEX.findall(pal)) - {"#000000"}) < 3:
            errors.append(f"{cid}: Palette needs >= 3 real hex colours (skin / hair / signature)")
        nc = field(body, "Never changes")
        if not nc or PLACEHOLDER.search(nc):
            errors.append(f"{cid}: 'Never changes' traits missing")
        rows = stage_rows(body)
        if not rows:
            errors.append(f"{cid}: no stage rows")
        for r in rows:
            name = r[0] if r else "?"
            if len(r) < len(COLS):
                errors.append(f"{cid}/{name}: row has {len(r)} cells, needs {len(COLS)}")
                continue
            for col, cell in zip(COLS, r):
                if not cell or PLACEHOLDER.search(cell):
                    errors.append(f"{cid}/{name}: '{col}' is empty or a placeholder")
            source = r[2]
            if not (YEAR.search(source) or re.match(r"INFERRED from \S", source, flags=re.I)):
                errors.append(f"{cid}/{name}: Source must cite 'Title (YEAR)' or 'INFERRED from <source>'")
            marks = r[5].lower()
            if marks not in ("none", "-") and re.search(r"scar|tattoo|burn|wound|mark|patch|missing", marks) and not re.search(r"\b(left|right|both|centre|center|chest|back)\b", marks):
                errors.append(f"{cid}/{name}: scars/marks must state the side (LEFT/RIGHT) - '{r[5]}'")
            if age_range(r[1]) is None:
                errors.append(f"{cid}/{name}: 'Ages / years' must start with an age or range, e.g. '7–12 / 1958–1963'")
    # ages used by the script must be covered by the lead character's stages
    if ids and ids[0] in secs:
        ranges = [age_range(r[1]) for r in stage_rows(secs[ids[0]]) if len(r) >= 2 and age_range(r[1])]
        for a in script_ages(ep):
            if not any(lo - 0.5 <= a <= hi + 0.5 for lo, hi in ranges):
                errors.append(f"{ids[0]}: script shows age {a:g} but no stage covers it")
    # iconic items earned in the script must be gated in the lock
    gates = " ".join(field(b, "Inventory gates").lower() for b in secs.values())
    for item in script_items(ep):
        key = item.split()[0]
        if key not in gates:
            errors.append(f"[INV+: {item}] has no 'Inventory gates' entry (first stage + absent before)")
    # episode code must not ship stand-ins
    code_dir = ROOT / "template" / "src" / "episodes" / ep.name
    if code_dir.exists():
        for f in code_dir.rglob("*.ts*"):
            t = f.read_text(encoding="utf-8", errors="ignore")
            for bad in STAND_INS:
                if bad in t:
                    errors.append(f"{f.relative_to(ROOT)}: uses stand-in '{bad}' - build the canon rig instead")
        all_code = " ".join(p.read_text(encoding="utf-8", errors="ignore") for p in code_dir.rglob("*.ts*"))
        for cid in ids:
            if cid not in all_code:
                warns.append(f"{cid}: id not referenced in template/src/episodes/{ep.name} yet (rig not built?)")
    else:
        warns.append(f"template/src/episodes/{ep.name} not created yet (rigs not built)")

    ok = not errors
    rep = {"ok": ok, "characters": list(secs), "errors": errors, "warnings": warns}
    (ep / "gates").mkdir(exist_ok=True)
    (ep / "gates" / "canon_look.json").write_text(json.dumps(rep, indent=2), encoding="utf-8")
    print(("PASS" if ok else "FAIL") + f"  canon look lock - {len(secs)} character(s)")
    for e in errors:
        print("  ERROR  " + e)
    for w in warns:
        print("  warn   " + w)
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
