#!/usr/bin/env python3
"""12-Stage Production Gate Runner for Code-Rendered Animated Videos.

Stages:
  topic -> research -> script -> vo -> cast -> shots -> assets -> still_qa -> scenes -> render -> srt -> package

Usage:
  python -I tools/gate.py plan <episode_dir>
  python -I tools/gate.py status <episode_dir>
  python -I tools/gate.py approve <episode_dir> <what> --note "<owner words>"
  python -I tools/gate.py can <episode_dir> vo|render
  python -I tools/gate.py check-section <episode_dir> NN
  python -I tools/gate.py check-plan <episode_dir> NN
  python -I tools/gate.py <stage> <episode_dir>
"""
import argparse
import hashlib
import json
import re
import subprocess
import sys
import time
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
ROOT = Path(__file__).resolve().parents[1]
TEMPLATE = ROOT / "template"
STAGES = [
    "topic", "research", "script", "vo", "cast", "shots",
    "assets", "still_qa", "scenes", "render", "srt", "package",
]
APPROVALS = ["title", "script", "vo_credits", "sheets", "still_qa", "section01", "final"]
NEEDS_OK = {
    "topic": ["title"],
    "script": ["script"],
    "cast": ["sheets"],
    "still_qa": ["still_qa"],
    "scenes": ["section01"],
    "package": ["final"],
}


class Ctx:
    def __init__(self, vdir: str):
        self.dir = Path(vdir).resolve()
        vp = self.dir / "video.json"
        if not vp.exists():
            sys.exit(f"REFUSED: {vp} not found. Run tools/new_project.py first.")
        self.cfg = json.loads(vp.read_text(encoding="utf-8"))
        self.gates = self.dir / "gates"
        self.gates.mkdir(exist_ok=True)

    def target_words(self) -> int:
        return max(40, int(round(self.cfg.get("minutes", 1.0) * self.cfg.get("wpm", 185))))

    def n_sections(self) -> int:
        return max(1, int(round(self.target_words() / max(50, self.cfg.get("section_words", 180)))))


def sha(path: Path) -> str:
    if not path.exists():
        return "missing"
    if path.is_dir():
        h = hashlib.sha1()
        for f in sorted(x for x in path.rglob("*") if x.is_file()):
            st = f.stat()
            h.update(f"{f.relative_to(path)}|{st.st_size}|{int(st.st_mtime)}".encode())
        return h.hexdigest()[:16]
    return hashlib.sha1(path.read_bytes()).hexdigest()[:16]


PAUSE_RE = re.compile(r"\[PAUSE(?:\s+[\d.]+\s*s?)?\]", re.I)
ASIDE_RE = re.compile(r"\[ASIDE(?:\s*:[^\]]*)?\]", re.I)


def voice_style(ctx: "Ctx", body: str, label: str) -> tuple[list[str], dict]:
    """Humour/pause rules from docs/stages/S03_SCRIPT.md for one section body. Returns (problems, stats)."""
    humor = ((ctx.cfg.get("tone") or {}).get("humor") or "light").lower()
    words = len([w for w in re.sub(r"\[[^\]]*\]", " ", body).split() if not w.startswith("#")])
    n_p, n_a = len(PAUSE_RE.findall(body)), len(ASIDE_RE.findall(body))
    stats = {"words": words, "pauses": n_p, "asides": n_a, "humor": humor}
    if humor == "none":
        return [], stats
    probs = []
    if n_a < 1:
        probs.append(f"{label}: no [ASIDE] light beat (funny/cute comment); add one (S03 Voice, Humour & Pauses)")
    elif words > 220 and n_a < words // 180:
        probs.append(f"{label}: {n_a} [ASIDE] for {words} words; aim for ~1 per 100-140 words")
    if n_p < 1:
        probs.append(f"{label}: no [PAUSE] beat; hold at least one setup -> punchline or dramatic beat")
    elif n_p > max(2, words // 25):
        probs.append(f"{label}: {n_p} [PAUSE] in {words} words drags; max ~1 per 25 words")
    return probs, stats


def sections_of(text: str) -> list[tuple[str, str]]:
    return [(m.group(1), m.group(0)) for m in re.finditer(r"^## (\d+)\.\s+.*?(?=^## \d+\.|\Z)", text, re.M | re.S)]


IMG_EXT = (".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp", ".tga", ".psd")


def likeness_problems(ctx: "Ctx", bible: str) -> tuple[list[str], list[str]]:
    """Canon Likeness Rule (docs/CANON_LIKENESS.md) for a Remotion cast_bible.md: '## NAME' sections with
    | Field | Value | tables. Same checks as blender25d tools/make.py check."""
    entries, cur = {}, None
    for line in bible.split("## Environment Sets")[0].splitlines():
        if line.startswith("## "):
            cur = entries.setdefault(line[3:].strip(), {})
        elif cur is not None and line.startswith("|") and not line.startswith(("| Field", "|---")):
            cells = [c.strip() for c in re.split(r"(?<!\\)\|", line.strip().strip("|"))]
            if len(cells) >= 2:
                cur[cells[0].lower()] = cells[1]
    row = lambda e, k: next((v for kk, v in e.items() if kk.startswith(k)), "")  # noqa: E731
    probs, canon = [], []
    entries = {k: v for k, v in entries.items() if v}
    if not entries:
        probs.append("cast_bible.md has no '## NAME' character tables (docs/CANON_LIKENESS.md format)")
    for name, e in entries.items():
        if "TODO" in " ".join(e.values()):
            probs.append(f"{name}: TODO fields left in cast_bible.md")
        src = row(e, "source").strip("` ")
        if src.lower() == "original":
            continue
        if not re.match(r"canon:\s*\S.*\(\D*\d{4}\D*\)", src, re.I):
            probs.append(f'{name}: Source must be "original" or "canon: <franchise> (<title + year>)"')
            continue
        canon.append(name)
        era = row(e, "era")
        if not era or era.lower().startswith("n/a"):
            probs.append(f"{name}: canon entry needs one locked Era / version (L2)")
        traits = [t for t in row(e, "likeness").split(";") if len(t.strip().split()) >= 2]
        if len(traits) < 5:
            probs.append(f"{name}: Likeness checklist has {len(traits)} concrete trait(s); need >= 5, separated by ; (L3)")
        if not row(e, "references") or row(e, "references").lower().startswith("n/a"):
            probs.append(f"{name}: canon entry needs a References row (files in refs/) (L5)")
        if not re.search(r"\b(left|right|none)\b", row(e, "marks"), re.I):
            probs.append(f'{name}: Marks row must state LEFT/RIGHT for every mark, or "none" (L4)')
        if not row(e, "never"):
            probs.append(f"{name}: Never row is empty (L4)")
    if canon and not any(f.suffix.lower() in IMG_EXT for f in (ctx.dir / "refs").glob("*")):
        probs.append(f"canon character(s) {', '.join(canon)} but no reference images in {ctx.dir / 'refs'} (L5)")
    ep_src = TEMPLATE / "src" / "episodes" / (ctx.cfg.get("episode") or ctx.dir.name)
    for f in ep_src.rglob("*"):
        if f.suffix.lower() in IMG_EXT:
            probs.append(f"raster image {f.relative_to(ROOT)} in the episode code: characters are drawn in code; references go in refs/ (L5)")
    return probs, canon


def approvals(ctx: Ctx) -> dict:
    p = ctx.gates / "approvals.json"
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}


def gate_file(ctx: Ctx, stage: str) -> Path:
    idx = STAGES.index(stage) + 1
    return ctx.gates / f"{idx:02d}_{stage}.json"


def save_gate(ctx: Ctx, stage: str, ok: bool, details: dict, errors: list[str]):
    data = {
        "stage": stage,
        "status": "PASS" if ok else "FAIL",
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S"),
        "details": details,
        "errors": errors,
    }
    gate_file(ctx, stage).write_text(json.dumps(data, indent=2), encoding="utf-8")
    print(f"GATE {stage.upper()} {'PASS' if ok else 'FAIL'}")
    for e in errors:
        print(f"  - {e}")
    sys.exit(0 if ok else 1)


def require_prev(ctx: Ctx, stage: str):
    idx = STAGES.index(stage)
    if idx == 0:
        return
    prev = STAGES[idx - 1]
    pf = gate_file(ctx, prev)
    if not pf.exists() or json.loads(pf.read_text(encoding="utf-8")).get("status") != "PASS":
        print(f"REFUSED: previous stage '{prev}' has not PASSED yet.")
        sys.exit(3)


def check_approvals(ctx: Ctx, stage: str, errors: list[str]):
    app = approvals(ctx)
    for k in NEEDS_OK.get(stage, []):
        if k not in app:
            errors.append(f"Missing owner approval '{k}'. Run: python -I tools/gate.py approve {ctx.dir} {k} --note \"...\"")


def cmd_plan(ctx: Ctx):
    tw = ctx.target_words()
    ns = ctx.n_sections()
    print(json.dumps({
        "series": ctx.cfg.get("series"),
        "episode": ctx.cfg.get("episode"),
        "format": ctx.cfg.get("format"),
        "lang": ctx.cfg.get("lang"),
        "video_only": ctx.cfg.get("video_only", False),
        "minutes": ctx.cfg.get("minutes"),
        "target_words": tw,
        "sections": ns,
        "words_per_section": round(tw / ns),
    }, indent=2))


def cmd_status(ctx: Ctx):
    app = approvals(ctx)
    print(f"Status for {ctx.dir.name} ({ctx.cfg.get('format')} | lang={ctx.cfg.get('lang')} | video_only={ctx.cfg.get('video_only')})")
    for i, s in enumerate(STAGES, 1):
        gf = gate_file(ctx, s)
        st = json.loads(gf.read_text(encoding="utf-8")).get("status") if gf.exists() else "not run"
        print(f"  {i:02d}. {s:<10} : {st}")
    print("Approvals:", ", ".join(f"{k}={'OK' if k in app else 'NO'}" for k in APPROVALS))


def cmd_approve(ctx: Ctx, what: str, note: str):
    if what not in APPROVALS:
        sys.exit(f"Approval must be one of {APPROVALS}")
    p = ctx.gates / "approvals.json"
    data = approvals(ctx)
    data[what] = {"note": note, "at": time.strftime("%Y-%m-%d %H:%M:%S")}
    p.write_text(json.dumps(data, indent=2), encoding="utf-8")
    print(f"Recorded approval '{what}': {note}")


def cmd_check_section(ctx: Ctx, nn: str):
    sp = ctx.dir / "script_v1.md"
    if not sp.exists():
        sys.exit("script_v1.md missing")
    text = sp.read_text(encoding="utf-8")
    pat = re.compile(rf"^## {int(nn)}\.\s+.*?(?=^## \d+\.|\Z)", re.M | re.S)
    m = pat.search(text)
    if not m:
        sys.exit(f"Section {nn} not found in script_v1.md")
    body = re.sub(r"\[[^\]]*\]", " ", m.group(0))
    words = len([w for w in body.split() if not w.startswith("#")])
    res = subprocess.run([sys.executable, "-I", str(ROOT / "tools" / "tts_lint.py"), "--prose", str(sp)], capture_output=True, text=True)
    probs, st = voice_style(ctx, m.group(0), f"Section {nn}")
    print(f"Section {nn}: {words} words | {st['asides']} aside(s), {st['pauses']} pause(s) (humor={st['humor']}) | tts_lint exit={res.returncode}")
    for pr in probs:
        print("  STYLE", pr)
    if res.returncode != 0:
        print(res.stdout)
    if res.returncode != 0 or probs:
        sys.exit(1)


def cmd_check_plan(ctx: Ctx, nn: str):
    pp = ctx.dir / "plan" / f"s{int(nn):02d}.md"
    if not pp.exists():
        sys.exit(f"Missing {pp}")
    rows = [ln for ln in pp.read_text(encoding="utf-8").splitlines() if ln.startswith("|") and not ln.startswith(("| #", "|---"))]
    if not rows:
        sys.exit(f"No shot rows in {pp}")
    print(f"Plan s{int(nn):02d}: {len(rows)} shot row(s) OK")


def run_stage(ctx: Ctx, stage: str):
    require_prev(ctx, stage)
    errors = []
    details = {}
    check_approvals(ctx, stage, errors)

    if stage == "topic":
        tp = json.loads((ctx.dir / "topic.json").read_text(encoding="utf-8"))
        if not tp.get("chosen_title"):
            errors.append("topic.json missing chosen_title")
        if not tp.get("premise"):
            errors.append("topic.json missing premise")
        details = {"title": tp.get("chosen_title"), "format": ctx.cfg.get("format"), "lang": ctx.cfg.get("lang")}

    elif stage == "research":
        for fn in ("CANON_FACTS.md", "VISUAL_FACTS.md", "source_notes.md", "OUTLINE.md"):
            p = ctx.dir / fn
            if not p.exists() or len(p.read_text(encoding="utf-8").strip()) < 30:
                errors.append(f"{fn} missing or too short")

    elif stage == "script":
        sp = ctx.dir / "script_v1.md"
        txt = sp.read_text(encoding="utf-8") if sp.exists() else ""
        words = len(re.sub(r"\[[^\]]*\]", " ", txt).split())
        tw = ctx.target_words()
        details = {"words": words, "target_words": tw}
        if not ctx.cfg.get("video_only", False) and words < int(tw * 0.75):
            errors.append(f"Script too short: {words} words (target {tw})")
        if not ctx.cfg.get("video_only", False):
            secs = sections_of(txt)
            style = {}
            for num, body in secs:
                probs, st = voice_style(ctx, body, f"section {num}")
                style[num] = st
                errors += probs
            details["voice_style"] = style

    elif stage == "vo":
        if ctx.cfg.get("video_only", False):
            details = {"mode": "video_only (TTS skipped)"}
        else:
            if "vo_credits" not in approvals(ctx):
                errors.append("Missing 'vo_credits' owner approval before paid TTS")
            vo = ctx.dir / "audio" / "vo.mp3"
            if not vo.exists():
                errors.append("audio/vo.mp3 missing (run tools/make_vo.py)")

    elif stage == "cast":
        cb = ctx.dir / "cast_bible.md"
        if not cb.exists() or "heightScale" not in cb.read_text(encoding="utf-8"):
            errors.append("cast_bible.md must define characters with heightScale and canonical traits")
        else:
            probs, canon = likeness_problems(ctx, cb.read_text(encoding="utf-8"))
            errors += probs
            details["canon_characters"] = canon

    elif stage == "shots":
        plans = sorted((ctx.dir / "plan").glob("s*.md"))
        if not plans:
            errors.append("No plan/sNN.md shot tables found")
        details = {"plan_files": [p.name for p in plans]}

    elif stage == "assets":
        res = subprocess.run(["npx", "tsc", "--noEmit"], cwd=str(TEMPLATE), shell=True, capture_output=True, text=True)
        if res.returncode != 0:
            errors.append(f"TypeScript errors in template/: {res.stdout or res.stderr}")
        figs = (TEMPLATE / "src" / "figures.tsx").read_text(encoding="utf-8")
        if "ArticulatedArm" not in figs or "ArticulatedLeg" not in figs:
            errors.append("figures.tsx must use ArticulatedArm / ArticulatedLeg from visuals.md")

    elif stage == "still_qa":
        sheet_dirs = [ctx.dir / "sheets", TEMPLATE / "out"]
        has_char_sheet = any((d / "character_sheet.png").exists() for d in sheet_dirs)
        has_contact_sheet = any((d / "contact_sheet.png").exists() for d in sheet_dirs)
        if not has_char_sheet:
            errors.append(
                "Missing character_sheet.png in sheets/ or template/out/ "
                "(render CharacterSheet composition via remotion still first)"
            )
        if not has_contact_sheet:
            errors.append(
                "Missing contact_sheet.png in sheets/ or template/out/ "
                "(render ContactSheet composition via remotion still first)"
            )
        pngs = list((ctx.dir / "sheets").glob("*.png")) + list((TEMPLATE / "out").glob("*.png"))
        details = {
            "character_sheet": has_char_sheet,
            "contact_sheet": has_contact_sheet,
            "stills": len(pngs),
        }

    elif stage == "scenes":
        vfx = TEMPLATE / "src" / "vfx.tsx"
        if not vfx.exists():
            errors.append("template/src/vfx.tsx missing")
        ep_dir = TEMPLATE / "src" / "episodes" / (ctx.cfg.get("episode") or ctx.dir.name)
        if not (ep_dir / "index.ts").exists():
            errors.append(f"episode folder missing: {ep_dir} (copy an existing episode folder and register it in src/episodes/index.ts)")
        else:
            scenes_ts = (ep_dir / "scenes.tsx").read_text(encoding="utf-8") if (ep_dir / "scenes.tsx").exists() else ""
            if re.search(r"SCENES: SceneEntry\[\] = \[\s*\]", scenes_ts):
                errors.append(f"No scenes yet in {ep_dir / 'scenes.tsx'}")
            # Story-beat density lint (AGENTS.md rule 7): no long static holds, no sine-wave arm flapping.
            tot = ctx.cfg.get("total") or 0
            n_shots = 0
            for sf in sorted(ep_dir.glob("shots_s*.tsx")):
                src = sf.read_text(encoding="utf-8")
                for m in re.finditer(r"\{\s*s:\s*([\d.]+),\s*e:\s*([\d.]+)", src):
                    n_shots += 1
                    d = float(m.group(2)) - float(m.group(1))
                    if d > 14.5:
                        errors.append(f"{sf.name}: shot {m.group(1)}-{m.group(2)} is {d:.1f}s (>14.5s). Split it into story beats.")
                if re.search(r"(rU|lU|rF|lF)\s*:[^,}]*Math\.sin", src):
                    errors.append(f"{sf.name}: arm joints driven by Math.sin (wing-flapping). Use c.strike()/MOVES with anticipation->strike->recover.")
                if re.search(r"\bfor\s*\([^)]*\)[^{;\n]*(?:\{[^}]*c\.pose\(|c\.pose\()", src):
                    errors.append(f"{sf.name}: rapid for()-loop driving c.pose() causes repetitive dancing/fidgeting. Use single calm pose transitions or MOVES.")
            # Universal character kit (AGENTS.md rule 11): canon rigs built in THIS episode folder expose the
            # faceRender hook, shots drive them with expression tracks, and every character is lit.
            ep_src = " ".join(p.read_text(encoding="utf-8", errors="ignore") for p in ep_dir.rglob("*.ts*"))
            if "faceRender" not in ep_src:
                errors.append("No faceRender hook in this episode's rigs/shots: characters must act with template/src/acting.tsx (AGENTS.md rule 11)")
            if not re.search(r"\bacting\(|faceKeysFromCues\(", ep_src):
                errors.append("No expression tracks (acting(...) / faceKeysFromCues(...)): faces would stay blank (AGENTS.md rule 11)")
            if "charLight(" not in ep_src:
                errors.append("Characters are not lit with charLight(tone, side) from template/src/lighting.tsx (AGENTS.md rule 11)")
            if (ep_dir / "scenes.tsx").exists() and n_shots == 0:
                errors.append("No ShotDef shots found (shots_sNN.tsx). Scenes must be built with direct.tsx/action.ts, not static poses.")
        res = subprocess.run(["npx", "tsc", "--noEmit"], cwd=str(TEMPLATE), shell=True, capture_output=True, text=True)
        if res.returncode != 0:
            errors.append("TypeScript compilation failed")

    elif stage == "render":
        sys.path.insert(0, str(ROOT / "tools"))
        import audio_qc  # noqa: E402

        name = ctx.cfg.get("episode") or ctx.dir.name
        want_w, want_h = (1080, 1920) if ctx.cfg.get("format", "9:16") == "9:16" else (1920, 1080)
        video_only = ctx.cfg.get("video_only", False)
        if video_only:
            cands = [ctx.dir / "final" / f"{name}.mp4", TEMPLATE / "out" / f"{name}.mp4"]
        else:
            cands = [ctx.dir / "final" / f"{name}_final.mp4"]
        mp4 = next((c for c in cands if c.exists()), None)
        details = {"mp4": str(mp4) if mp4 else None, "video_only": video_only}
        if not mp4:
            hint = "render with remotion" if video_only else "run tools/mix_audio.py <ep> --video template/out/<ep>.mp4"
            errors.append(f"No deliverable found ({' or '.join(str(c) for c in cands)}): {hint}")
        else:
            st = audio_qc.probe_streams(mp4)
            v, a = st["video"], st["audio"]
            details.update({"duration_s": round(st["duration"], 3)})
            if not v:
                errors.append("MP4 has no video stream")
            else:
                details.update({"size": f"{v.get('width')}x{v.get('height')}", "fps": v.get("r_frame_rate")})
                if (v.get("width"), v.get("height")) != (want_w, want_h):
                    errors.append(f"resolution {v.get('width')}x{v.get('height')} != {want_w}x{want_h} for format {ctx.cfg.get('format')}")
                if v.get("r_frame_rate") != "30/1":
                    errors.append(f"fps {v.get('r_frame_rate')} != 30/1")
            if video_only:
                if a:
                    errors.append("video_only episode but MP4 carries an audio stream")
            elif not a:
                errors.append("MP4 has no audio stream (full-audio episode)")
            else:
                mix = json.loads((ctx.dir / "mix.json").read_text(encoding="utf-8")) if (ctx.dir / "mix.json").exists() else {}
                target = float(mix.get("target_lufs", -14.0))
                max_tp = float(mix.get("true_peak_db", -1.0))
                m = audio_qc.measure(mp4, target, max_tp)
                details["loudness"] = m
                errors += audio_qc.in_spec(m, target, 1.0, max_tp)
                rep = ctx.dir / "final" / "mix_report.json"
                if rep.exists():
                    for e in json.loads(rep.read_text(encoding="utf-8")).get("errors", []):
                        if not e.startswith("video_qc "):  # picture QC is re-run on the final below
                            errors.append(f"mix_report: {e}")
            # Picture QC on the deliverable: black open, unplanned 1-frame flashes, frozen holds, cuts vs ShotDef plan.
            if v:
                import video_qc  # noqa: E402
                plan, qc_cfg = video_qc.episode_plan(ctx.dir)
                vq = video_qc.analyze(mp4, plan, qc_cfg, ctx.dir / "final" / "qc" / "final", label="final")
                (ctx.dir / "final" / "qc" / "final" / "report.json").write_text(json.dumps(vq, indent=2), encoding="utf-8")
                details["video_qc"] = {k: vq[k] for k in ("pass", "warnings", "cuts", "freezes", "flashes", "frame0", "sheets")}
                errors += [f"video_qc {e}" for e in vq["errors"]]

    elif stage == "srt":
        data_p = TEMPLATE / "src" / "episodes" / (ctx.cfg.get("episode") or ctx.dir.name) / "data.ts"
        data_ts = data_p.read_text(encoding="utf-8") if data_p.exists() else ""
        if "CAPS" not in data_ts:
            errors.append(f"CAPS missing in {data_p}")
        elif re.search(r"CAPS: Cap\[\] = \[\s*\]", data_ts):
            errors.append(f"CAPS is empty in {data_p}")

    elif stage == "package":
        pkg = ctx.dir / "final" / "PACKAGING.md"
        if not pkg.exists() or len(pkg.read_text(encoding="utf-8").strip()) < 40:
            errors.append("final/PACKAGING.md incomplete")

    save_gate(ctx, stage, not errors, details, errors)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("cmd")
    p.add_argument("video")
    p.add_argument("arg", nargs="?")
    p.add_argument("--note", default="")
    args = p.parse_args()
    ctx = Ctx(args.video)

    if args.cmd == "plan":
        cmd_plan(ctx)
    elif args.cmd == "status":
        cmd_status(ctx)
    elif args.cmd == "approve":
        cmd_approve(ctx, args.arg, args.note)
    elif args.cmd == "check-section":
        cmd_check_section(ctx, args.arg)
    elif args.cmd == "check-plan":
        cmd_check_plan(ctx, args.arg)
    elif args.cmd == "can":
        if args.arg == "vo" and not ctx.cfg.get("video_only", False):
            require_prev(ctx, "vo")
            if "vo_credits" not in approvals(ctx):
                sys.exit("REFUSED: missing vo_credits approval")
        print(f"CAN {args.arg.upper()}: YES")
    elif args.cmd in STAGES:
        run_stage(ctx, args.cmd)
    else:
        sys.exit(f"Unknown command: {args.cmd}")


if __name__ == "__main__":
    main()
