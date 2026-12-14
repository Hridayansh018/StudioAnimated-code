#!/usr/bin/env python3
"""Picture QC for rendered MP4s, ffmpeg only, no third-party deps (no audio checks: tools/audio_qc.py owns loudness/silence).

Checks, measured by ffmpeg signalstats on a 192 px wide greyscale copy of every frame:
  * frame 0        FAIL if the opening frame is black / flat (mean < 8 or 10-90% luma spread < 16)
  * flashes        FAIL on an isolated single-frame flash/glitch that is NOT a planned flash/hit/transition
  * frozen holds   WARN when the picture barely changes for >= freeze_warn_s, FAIL at >= freeze_fail_s
  * pops           WARN on small single-frame spikes (seams, flicker)
  * cuts vs plan   WARN when a planned hard cut (ShotDef.s with no `tr` / tr.kind 'cut') is missing or
                   lands > 1 frame off, or when an unplanned hard cut shows up inside a shot
  * flat frames    WARN on runs >= 0.5 s with almost no contrast
  * sheets         hook_sheet.jpg (0-3 s every 0.5 s) + phone_sheet.jpg (whole clip) for owner review

Detector logic adapted from win4r/video-director scripts/qa_video.py (MIT); rewritten for this pipeline.

Usage:
  python -I tools/video_qc.py <mp4> [--episode <project dir>] [--t0 S --t1 S] [--out DIR]
"""
import argparse
import json
import math
import re
import subprocess
import sys
from pathlib import Path

import statistics
import tempfile

ROOT = Path(__file__).resolve().parents[1]
TEMPLATE = ROOT / "template"
W = 192

DEFAULTS = {
    "freeze_eps": 0.25,       # mean abs diff (0-255) below which two frames count as "same"
    "freeze_warn_s": 1.5,
    "freeze_fail_s": 5.0,
    "flat_spread": 16.0,     # 10-90% luma spread below this = flat/low-contrast frame
    "flat_min_s": 0.5,
    "open_min_mean": 8.0,
    "open_min_spread": 16.0,
    "allow_dark_open": False,  # set true for deliberate fade-from-black cold opens
    "cut_tol_frames": 1,
    "flash_window_s": [-0.25, 1.2],  # allowed window around a planned flash/hit/strike time
    "transition_window_s": 0.6,      # +/- around whip/dip/shatter/flash transitions
}


# ───────────────────────────── plan from shots_sNN.tsx ─────────────────────────────
SHOT_RE = re.compile(r"\{\s*s:\s*([\d.]+)\s*,\s*e:\s*([\d.]+)")


def load_plan(src: Path) -> dict:
    """Parse ShotDef[] files: hard-cut times, soft transitions, planned flash windows (global seconds)."""
    shots = []
    for f in sorted(src.glob("shots_s*.tsx")):
        txt = f.read_text(encoding="utf-8")
        starts = list(SHOT_RE.finditer(txt))
        for i, m in enumerate(starts):
            body = txt[m.start(): starts[i + 1].start() if i + 1 < len(starts) else len(txt)]
            s, e = float(m.group(1)), float(m.group(2))
            tr = re.search(r"tr:\s*\{\s*kind:\s*'(\w+)'", body)
            flashes = [s + float(t) for t in re.findall(r"\{\s*t:\s*([\d.]+)\s*,\s*kind:\s*'(?:flash|negative|hit|crack)'", body)]
            flashes += [s + float(t) for t in re.findall(r"c\.strike\(\s*'[^']*'\s*,\s*(?:'[^']*'|null)\s*,\s*([\d.]+)", body)]
            shots.append({"s": s, "e": e, "tr": tr.group(1) if tr else "cut", "flashes": flashes})
    shots.sort(key=lambda x: x["s"])
    return {
        "hard_cuts": [sh["s"] for sh in shots if sh["tr"] == "cut" and sh["s"] > 0],
        "soft": [(sh["s"], sh["tr"]) for sh in shots if sh["tr"] != "cut" and sh["s"] > 0],
        "flashes": sorted(t for sh in shots for t in sh["flashes"]),
        "n_shots": len(shots),
    }


def window_plan(plan: dict, t0: float, t1: float) -> dict:
    """Shift a global plan into a section clip's local time [0, t1 - t0)."""
    inside = lambda t: t0 + 1e-3 < t < t1 - 1e-3  # noqa: E731
    return {
        "hard_cuts": [t - t0 for t in plan["hard_cuts"] if inside(t)],
        "soft": [(t - t0, k) for t, k in plan["soft"] if inside(t)],
        "flashes": [t - t0 for t in plan["flashes"] if t0 - 2 < t < t1],
        "n_shots": plan["n_shots"],
    }


# ───────────────────────────── decode + per-frame stats ─────────────────────────────
def probe(mp4: Path) -> tuple[int, int, float]:
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                        "stream=width,height,r_frame_rate", "-of", "json", str(mp4)],
                       capture_output=True, text=True, check=True)
    st = json.loads(r.stdout)["streams"][0]
    num, den = st["r_frame_rate"].split("/")
    return int(st["width"]), int(st["height"]), float(num) / float(den)


def _ffmeta(path: Path, key: str) -> list[float]:
    vals = []
    for line in path.read_text(encoding="utf-8", errors="replace").splitlines():
        if line.startswith(key + "="):
            vals.append(float(line.split("=", 1)[1]))
    return vals


def frame_stats(mp4: Path, w: int, h: int) -> dict:
    """One ffmpeg pass (no numpy): per-frame mean + 10-90% luma spread, d[i]=|f_i - f_{i-1}|,
    skip[i]=|f_{i+1} - f_{i-1}| (i = middle frame). Differences come from blend=difference + signalstats."""
    H = max(2, int(round(W * h / w / 2)) * 2)
    with tempfile.TemporaryDirectory(prefix="vqc_") as td:
        g = (f"[0:v]scale={W}:{H}:flags=area,format=gray,split=3[a][b][c];"
             "[b]trim=start_frame=1,setpts=PTS-STARTPTS[b1];[c]trim=start_frame=2,setpts=PTS-STARTPTS[c2];"
             "[a]split=3[a0][a1][a2];"
             "[a0]signalstats,metadata=print:file=f.txt[o0];"
             "[a1][b1]blend=all_mode=difference:shortest=1,signalstats,metadata=print:file=d1.txt[o1];"
             "[a2][c2]blend=all_mode=difference:shortest=1,signalstats,metadata=print:file=d2.txt[o2]")
        subprocess.run(["ffmpeg", "-v", "error", "-i", str(Path(mp4).resolve()), "-filter_complex", g,
                        "-map", "[o0]", "-f", "null", "-", "-map", "[o1]", "-f", "null", "-",
                        "-map", "[o2]", "-f", "null", "-"], cwd=td, check=True)
        t = Path(td)
        mean = _ffmeta(t / "f.txt", "lavfi.signalstats.YAVG")
        lo = _ffmeta(t / "f.txt", "lavfi.signalstats.YLOW")
        hi = _ffmeta(t / "f.txt", "lavfi.signalstats.YHIGH")
        d1 = _ffmeta(t / "d1.txt", "lavfi.signalstats.YAVG")
        d2 = _ffmeta(t / "d2.txt", "lavfi.signalstats.YAVG")
    n = len(mean)
    d = ([0.0] + d1 + [0.0] * n)[:n]
    skip = ([math.inf] + d2 + [math.inf] * n)[:n]
    return {"n": n, "mean": mean, "spread": [b - a for a, b in zip(lo, hi)], "d": d, "skip": skip}


def runs(mask: list[bool]) -> list[tuple[int, int]]:
    """[(start, end_exclusive)] of True runs."""
    out, i, n = [], 0, len(mask)
    while i < n:
        if mask[i]:
            j = i
            while j < n and mask[j]:
                j += 1
            out.append((i, j))
            i = j
        else:
            i += 1
    return out


# ───────────────────────────── analysis ─────────────────────────────
def analyze(mp4: Path, plan: dict | None = None, cfg: dict | None = None, out_dir: Path | None = None,
            check_open: bool = True, label: str = "") -> dict:
    c = {**DEFAULTS, **(cfg or {})}
    w, h, fps = probe(mp4)
    st = frame_stats(mp4, w, h)
    n, d, sk = st["n"], st["d"], st["skip"]
    errors, warnings = [], []
    ts = lambda i: round(i / fps, 2)  # noqa: E731
    tag = f"{label}: " if label else ""

    if n < 3:
        return {"pass": False, "errors": [f"{tag}only {n} frames decoded"], "warnings": [], "frames": n}

    planned_flash = list((plan or {}).get("flashes", []))
    soft = list((plan or {}).get("soft", []))
    fw0, fw1 = c["flash_window_s"]
    tw = c["transition_window_s"]

    def is_planned_fx(t: float) -> bool:
        return any(p + fw0 <= t <= p + fw1 for p in planned_flash) or any(abs(t - s) <= tw for s, _ in soft)

    # frame 0
    if check_open and not c["allow_dark_open"]:
        m0, s0 = st["mean"][0], st["spread"][0]
        if m0 < c["open_min_mean"] or s0 < c["open_min_spread"]:
            errors.append(f"{tag}frame 0 is black/flat (mean {m0:.1f}, spread {s0:.1f}); open on a readable hook frame "
                          "or set video_qc.allow_dark_open for a deliberate fade-in")

    med = float(statistics.median(d[1:])) if n > 1 else 0.0
    t_flash = max(2.0, 4.0 * med)

    # isolated single-frame flashes: frame i differs from both neighbours, neighbours match each other
    flash_idx = [i for i in range(1, n - 1)
                 if d[i] > t_flash and d[i + 1] > t_flash and sk[i] < 0.35 * min(d[i], d[i + 1])]
    unplanned = [i for i in flash_idx if not is_planned_fx(i / fps)]
    for i in unplanned[:12]:
        errors.append(f"{tag}unplanned single-frame flash/glitch at {ts(i)}s (frame {i}, diff {d[i]:.1f} vs median {med:.2f})")
    if len(unplanned) > 12:
        errors.append(f"{tag}... {len(unplanned) - 12} more unplanned single-frame flashes")
    flash_set = set(flash_idx) | {i + 1 for i in flash_idx}

    # small pops
    pops = []
    for i in range(1, n - 1):
        if i in flash_set:
            continue
        nb = max(d[i - 1] if i > 1 else 0.0, d[i + 1])
        if d[i] > 2.0 and d[i] > 3.0 * max(nb, 0.05) and not is_planned_fx(i / fps):
            pops.append(i)
    # a pop that is actually a hard cut is handled below
    # cuts: spike over local median (+-15 frames)
    cuts = []
    for i in range(1, n):
        if i in flash_set:
            continue
        lo, hi = max(1, i - 15), min(n, i + 16)
        loc = float(statistics.median(d[lo:hi]))
        if d[i] > max(6.0, 3.5 * (loc + 0.5)):
            cuts.append(i)
    cut_set = set(cuts)
    pops = [i for i in pops if i not in cut_set]
    if pops:
        warnings.append(f"{tag}{len(pops)} single-frame pop(s) at " + ", ".join(f"{ts(i)}s" for i in pops[:10])
                        + (" ..." if len(pops) > 10 else ""))

    # cuts vs plan
    cut_report = {"detected": len(cuts)}
    if plan is not None:
        tol = c["cut_tol_frames"]
        hard = plan.get("hard_cuts", [])
        errs_f, missing = [], []
        for t in hard:
            pf = round(t * fps)
            near = [k for k in cuts if abs(k - pf) <= round(0.5 * fps)]
            if not near:
                missing.append(t)
            else:
                errs_f.append(min(abs(k - pf) for k in near))
        matched = {k for t in hard for k in cuts if abs(k - round(t * fps)) <= round(0.5 * fps)}
        extra = [k for k in cuts if k not in matched and not is_planned_fx(k / fps)]
        cut_report.update({"planned": len(hard), "missing": [round(t, 2) for t in missing],
                           "max_error_frames": max(errs_f) if errs_f else None,
                           "unplanned": [ts(k) for k in extra]})
        if missing:
            warnings.append(f"{tag}{len(missing)}/{len(hard)} planned hard cut(s) not visible: "
                            + ", ".join(f"{t:.2f}s" for t in missing[:10]) + (" ..." if len(missing) > 10 else "")
                            + " (similar framing either side, or shot timing drifted)")
        if errs_f and max(errs_f) > tol:
            off = [(t, e) for t, e in zip([t for t in hard if t not in missing], errs_f) if e > tol]
            warnings.append(f"{tag}{len(off)} cut(s) land >{tol} frame off plan, worst {max(errs_f)} frames")
        if extra:
            warnings.append(f"{tag}{len(extra)} unplanned hard cut(s) inside shots at "
                            + ", ".join(f"{ts(k)}s" for k in extra[:10]) + (" ..." if len(extra) > 10 else ""))

    # frozen holds
    still = [i > 0 and x < c["freeze_eps"] for i, x in enumerate(d)]
    freezes = [(a - 1, b) for a, b in runs(still) if (b - a + 1) / fps >= c["freeze_warn_s"]]
    for a, b in freezes:
        dur = (b - a) / fps
        msg = f"{tag}frozen picture {ts(a)}-{ts(b)}s ({dur:.1f}s): nothing moves"
        if dur >= c["freeze_fail_s"]:
            errors.append(msg + f" (>= {c['freeze_fail_s']}s; rule 7: drive locomotion/camera)")
        else:
            warnings.append(msg + " (fine only if it is a deliberate still beat)")

    # flat frames
    flat = [(a, b) for a, b in runs([x < c["flat_spread"] for x in st["spread"]]) if (b - a) / fps >= c["flat_min_s"]]
    if flat:
        warnings.append(f"{tag}{len(flat)} low-contrast stretch(es): "
                        + ", ".join(f"{ts(a)}-{ts(b)}s" for a, b in flat[:6]) + (" ..." if len(flat) > 6 else ""))

    sheets = {}
    if out_dir:
        sheets = make_sheets(mp4, out_dir, n / fps, w, h)

    return {
        "file": str(mp4), "label": label, "pass": not errors, "errors": errors, "warnings": warnings,
        "frames": n, "fps": fps, "duration_s": round(n / fps, 3),
        "median_step": round(med, 3), "flash_threshold": round(t_flash, 2),
        "flashes": {"total": len(flash_idx), "unplanned": [ts(i) for i in unplanned]},
        "cuts": cut_report,
        "freezes": [[ts(a), ts(b)] for a, b in freezes],
        "frame0": {"mean": round(st["mean"][0], 1), "spread": round(st["spread"][0], 1)},
        "sheets": sheets,
    }


def make_sheets(mp4: Path, out_dir: Path, dur: float, w: int, h: int) -> dict:
    out_dir.mkdir(parents=True, exist_ok=True)
    hook = out_dir / "hook_sheet.jpg"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-t", "3", "-i", str(mp4), "-vf",
                    "fps=2,scale=360:-2,tile=6x1:padding=6:color=0x202020", "-frames:v", "1", str(hook)], check=False)
    step = max(1.0, dur / 60.0)  # <= 60 tiles
    tiles = max(1, math.ceil(dur / step))
    cols = 10 if h > w else 6
    rows = max(1, math.ceil(tiles / cols))
    phone = out_dir / "phone_sheet.jpg"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(mp4), "-vf",
                    f"fps=1/{step:.3f},scale={240 if h > w else 320}:-2,tile={cols}x{rows}:padding=4:color=0x202020",
                    "-frames:v", "1", str(phone)], check=False)
    return {k: str(p) for k, p in (("hook", hook), ("phone", phone)) if p.exists()}


def beats_plan(beats: Path) -> tuple[dict, dict]:
    """(plan, cfg) from a Loreline 2.5D project's src/beats.json: shots[].at (+ optional "in": "dissolve"/"dip"
    for a soft transition), flashes[] (planned flash / hit times), video_qc {} (overrides)."""
    b = json.loads(beats.read_text(encoding="utf-8"))
    shots = sorted(b.get("shots", []), key=lambda s: s.get("at", 0))
    plan = {
        "hard_cuts": [s["at"] for s in shots if s.get("at", 0) > 0 and not s.get("in")],
        "soft": [(s["at"], s["in"]) for s in shots if s.get("at", 0) > 0 and s.get("in")],
        "flashes": sorted(float(t) for t in b.get("flashes", [])),
        "n_shots": len(shots),
    }
    cfg = dict(b.get("video_qc", {}))
    if b.get("fadeIn", 0) > 0:
        cfg.setdefault("allow_dark_open", True)  # the engine fades in from black on purpose
    return (plan if shots else None), cfg


def episode_plan(ep: Path) -> tuple[dict, dict]:
    """(plan, cfg) for an episode dir, or ({...empty}, {}) when no shot files exist.
    A Loreline 2.5D project (src/beats.json) is read from its beats.json instead."""
    if (ep / "src" / "beats.json").exists():
        return beats_plan(ep / "src" / "beats.json")
    vj = ep / "video.json"
    vcfg = json.loads(vj.read_text(encoding="utf-8")) if vj.exists() else {}
    name = vcfg.get("episode") or ep.name
    src = TEMPLATE / "src" / "episodes" / name
    plan = load_plan(src) if src.exists() else None
    if plan and plan["n_shots"] == 0:
        plan = None
    return plan, vcfg.get("video_qc", {})


def summary_line(r: dict) -> str:
    cuts = r.get("cuts", {})
    planned = f"{cuts.get('planned', '?')} planned/" if "planned" in cuts else ""
    return (f"{'PASS' if r['pass'] else 'FAIL'} {r.get('label') or Path(r['file']).name}: {r['frames']} frames, "
            f"cuts {planned}{cuts.get('detected', 0)} seen, flashes {r['flashes']['total']} "
            f"({len(r['flashes']['unplanned'])} unplanned), freezes {len(r['freezes'])}, "
            f"{len(r['errors'])} error(s), {len(r['warnings'])} warning(s)")


def main():
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser()
    ap.add_argument("mp4")
    ap.add_argument("--episode", help="project dir: a Loreline 2.5D project (src/beats.json) or projects/<series>/<ep> (video.json + shots_sNN.tsx)")
    ap.add_argument("--t0", type=float, help="clip start in global episode seconds (section clips)")
    ap.add_argument("--t1", type=float)
    ap.add_argument("--out", help="directory for hook/phone sheets + report.json")
    args = ap.parse_args()

    plan, cfg = (None, {})
    if args.episode:
        plan, cfg = episode_plan(Path(args.episode).resolve())
    if plan and args.t0 is not None:
        plan = window_plan(plan, args.t0, args.t1 if args.t1 is not None else 1e9)
    out = Path(args.out) if args.out else None
    r = analyze(Path(args.mp4), plan, cfg, out, check_open=not args.t0)
    print(summary_line(r))
    for e in r["errors"]:
        print("  FAIL", e)
    for wmsg in r["warnings"]:
        print("  WARN", wmsg)
    if out:
        (out / "report.json").write_text(json.dumps(r, indent=2), encoding="utf-8")
    sys.exit(0 if r["pass"] else 1)


if __name__ == "__main__":
    main()
