"""Stage 10 audio: VO + real SFX on cue frames + ducked music bed -> mastered mix -> muxed MP4.

Usage:
    python -I tools/mix_audio.py projects/<series>/<episode> --dry            # print the plan, check files
    python -I tools/mix_audio.py projects/<series>/<episode>                  # final/mix.wav (+ report)
    python -I tools/mix_audio.py projects/<series>/<episode> --video template/out/<episode>.mp4
                                                                              # ... and mux final/<episode>_final.mp4
    --allow-synth   permit placeholder sounds from template/public/sfx_preview (previews only; never for release)

Timing sources:
    template/src/episodes/<episode>/cues.json   impact cues shared with the scenes (same seconds -> same frame)
    mix.json                 sfx_map (cue sfx key -> recorded file), music bed, gains, VO offset

Rules (docs/stages/S10_RENDER_MIX.md):
    * real recorded SFX only, placed on the exact cue time
    * music ducked duck_db (default -16 dB) under narration; it swells back only in VO gaps >= min_gap_s (1.0 s)
    * master to target_lufs (-14 ± 1 LUFS), true peak <= -1 dBTP (two-pass loudnorm)
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TEMPLATE = ROOT / "template"
sys.path.insert(0, str(ROOT / "tools"))
import audio_qc  # noqa: E402

SR = 48000
PREVIEW_DIR = "sfx_preview"


def load_json(p: Path, default=None):
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else default


def episode_src(cfg: dict, ep: Path) -> Path:
    """template/src/episodes/<video.json episode>/ — holds data.ts, cues.json, rms.json for that episode."""
    return TEMPLATE / "src" / "episodes" / (cfg.get("episode") or ep.name)


def total_from_data_ts(src: Path) -> float:
    if not (src / "data.ts").exists():
        sys.exit(f"Episode folder {src} has no data.ts; create the episode folder or pass --video")
    txt = (src / "data.ts").read_text(encoding="utf-8")
    m = re.search(r"export const TOTAL\s*=\s*([\d.]+)", txt)
    if not m:
        sys.exit(f"Could not read TOTAL from {src / 'data.ts'}; pass --video")
    return float(m.group(1))


def expand_cues(cues: list[dict], total: float) -> list[dict]:
    out = []
    for c in cues:
        if not c.get("sfx"):
            continue
        t, every, until = float(c["t"]), c.get("every"), float(c.get("until", total))
        while t < min(until, total) - 1e-6:
            out.append({**c, "t": round(t, 4)})
            if not every:
                break
            t += float(every)
    return sorted(out, key=lambda x: x["t"])


def resolve(ep: Path, cfg: dict, rel: str) -> Path:
    p = Path(rel)
    if p.is_absolute():
        return p
    series = ROOT / "series" / cfg.get("series", "")
    for base in (ep, series, ROOT):
        cand = (base / p).resolve()
        if cand.exists():
            return cand
    return (ep / p).resolve()


def is_synthetic(p: Path) -> bool:
    return PREVIEW_DIR in p.parts or p.name.startswith("synth_")


def music_open_windows(vo_gaps, vo_start, vo_end, total, min_gap):
    """Intervals where music may swell: VO gaps >= min_gap plus before/after the narration."""
    wins = []
    if vo_start >= min_gap:
        wins.append((0.0, vo_start))
    for a, b in vo_gaps:
        a, b = a + vo_start, b + vo_start
        if b - a >= min_gap:
            wins.append((max(0.0, a), min(total, b)))
    if total - vo_end >= min_gap:
        wins.append((vo_end, total))
    # merge overlaps
    wins.sort()
    merged = []
    for a, b in wins:
        if merged and a <= merged[-1][1]:
            merged[-1] = (merged[-1][0], max(merged[-1][1], b))
        else:
            merged.append((a, b))
    return merged


def duck_expr(wins, duck_db, ramp):
    """ffmpeg volume expression: duck level everywhere, 0 dB inside open windows with linear ramps."""
    duck = 10 ** (duck_db / 20.0)
    if not wins:
        return f"{duck:.5f}"
    terms = "+".join(f"clip(min((t-{a:.3f})/{ramp:.3f},({b:.3f}-t)/{ramp:.3f}),0,1)" for a, b in wins)
    return f"{duck:.5f}+{1 - duck:.5f}*min(1,{terms})"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("episode")
    ap.add_argument("--video", help="rendered picture-only MP4 to mux the mix into")
    ap.add_argument("--dry", action="store_true")
    ap.add_argument("--allow-synth", action="store_true")
    args = ap.parse_args()

    ep = Path(args.episode).resolve()
    cfg = load_json(ep / "video.json")
    if cfg is None:
        sys.exit(f"{ep / 'video.json'} not found")
    if cfg.get("video_only"):
        print("video_only: true -> no audio mix; export the Remotion render as-is.")
        return
    mix = load_json(ep / "mix.json", {})
    name = cfg.get("episode") or ep.name
    final = ep / "final"
    final.mkdir(exist_ok=True)

    video = Path(args.video).resolve() if args.video else None
    src = episode_src(cfg, ep)
    total = audio_qc.duration_s(video) if video else total_from_data_ts(src)

    errors, warnings = [], []

    # ── VO ──────────────────────────────────────────────────────────────────
    vo = resolve(ep, cfg, mix.get("vo_file", "audio/vo.mp3"))
    vo_offset = float(mix.get("vo_offset_s", 0.0))
    vo_gain = float(mix.get("vo_trim_db", 0.0))
    if not vo.exists():
        errors.append(f"VO missing: {vo} (run tools/make_vo.py --join)")

    # ── SFX on cues ────────────────────────────────────────────────────────
    cue_doc = load_json(src / "cues.json", {"cues": []})
    cues = expand_cues(cue_doc.get("cues", []), total) + [
        {**c, "id": c.get("id", "extra")} for c in mix.get("extra_sfx", [])
    ]
    sfx_map = mix.get("sfx_map", {})
    sfx_trim = float(mix.get("sfx_trim_db", -4.5))
    placed = []
    for c in cues:
        key = c["sfx"]
        ent = sfx_map.get(key)
        if ent is None:
            errors.append(f"cue '{c['id']}' @ {c['t']:.3f}s needs sfx_map['{key}'] -> recorded file")
            continue
        if ent.get("skip"):
            continue
        f = resolve(ep, cfg, ent["file"])
        if not f.exists():
            errors.append(f"sfx '{key}' file not found: {f}")
            continue
        if is_synthetic(f) and not args.allow_synth:
            errors.append(f"sfx '{key}' is a synthesized placeholder ({f.name}); use a real recording or --allow-synth for previews")
            continue
        start = c["t"] - float(ent.get("pre_s", 0.0))  # pre_s: sound's own lead-in before its transient
        gain = sfx_trim + float(ent.get("gain_db", 0.0)) + float(c.get("gain_db", 0.0))
        placed.append({"id": c["id"], "t": round(max(0.0, start), 4), "file": f, "gain_db": round(gain, 2)})

    # ── Music bed + ducking ────────────────────────────────────────────────
    music_cfg = mix.get("music") or {}
    music = resolve(ep, cfg, music_cfg["file"]) if music_cfg.get("file") else None
    if music and not music.exists():
        errors.append(f"music file not found: {music}")
    if music and is_synthetic(music) and not args.allow_synth:
        errors.append(f"music '{music.name}' is a synthesized placeholder; use a licensed bed or --allow-synth")
    duck_db = float(mix.get("duck_db", -16.0))
    min_gap = float(mix.get("min_gap_s", 1.0))
    ramp = float(mix.get("duck_ramp_s", 0.35))
    music_gain = float(mix.get("music_trim_db", -10.5))
    wins = []
    if vo.exists():
        vo_dur = audio_qc.duration_s(vo)
        gaps = audio_qc.silences(vo, float(mix.get("vo_silence_db", -40.0)), min_gap)
        wins = music_open_windows(gaps, vo_offset, vo_offset + vo_dur, total, min_gap)

    target = float(mix.get("target_lufs", -14.0))
    max_tp = float(mix.get("true_peak_db", -1.0))

    plan = {
        "duration_s": round(total, 3),
        "vo": {"file": str(vo), "offset_s": vo_offset, "trim_db": vo_gain},
        "music": {"file": str(music) if music else None, "trim_db": music_gain, "duck_db": duck_db,
                  "swell_windows": [(round(a, 2), round(b, 2)) for a, b in wins]},
        "sfx": [{"id": p["id"], "t": p["t"], "frame": round(p["t"] * 30), "file": p["file"].name, "gain_db": p["gain_db"]} for p in placed],
        "master": {"target_lufs": target, "true_peak_db": max_tp},
    }
    if not music:
        warnings.append("no music bed configured (mix.json music.file) - VO + SFX only")

    print(json.dumps(plan, indent=2))
    for w in warnings:
        print("WARN:", w)
    if errors:
        print("\nMIX BLOCKED:")
        for e in errors:
            print("  -", e)
        sys.exit(1)
    if args.dry:
        print("\n--dry: plan OK, nothing written.")
        return

    # ── Build filter graph ─────────────────────────────────────────────────
    inputs, chains, labels = [], [], []
    fmt = f"aresample={SR},aformat=sample_fmts=fltp:channel_layouts=stereo"

    inputs += ["-i", str(vo)]
    ms = int(round(vo_offset * 1000))
    chains.append(f"[0:a]{fmt},volume={vo_gain}dB,adelay={ms}|{ms},apad[vo]")
    labels.append("[vo]")
    idx = 1
    if music:
        inputs += ["-stream_loop", "-1", "-i", str(music)]
        fi = float(music_cfg.get("fade_in_s", 1.5))
        fo = float(music_cfg.get("fade_out_s", 2.5))
        chains.append(
            f"[{idx}:a]{fmt},atrim=0:{total:.3f},asetpts=N/SR/TB,volume={music_gain}dB,"
            f"volume='{duck_expr(wins, duck_db, ramp)}':eval=frame,"
            f"afade=t=in:d={fi},afade=t=out:st={max(0.0, total - fo):.3f}:d={fo}[mu]"
        )
        labels.append("[mu]")
        idx += 1
    for k, p in enumerate(placed):
        inputs += ["-i", str(p["file"])]
        ms = int(round(p["t"] * 1000))
        chains.append(f"[{idx}:a]{fmt},volume={p['gain_db']}dB,adelay={ms}|{ms}[s{k}]")
        labels.append(f"[s{k}]")
        idx += 1
    chains.append(
        f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0:duration=longest,"
        f"atrim=0:{total:.3f},asetpts=N/SR/TB[pre]"
    )
    graph = final / "_mix_graph.txt"
    graph.write_text(";\n".join(chains), encoding="utf-8")

    premix = final / "premix.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "error", *inputs, "-/filter_complex", str(graph), "-map", "[pre]",
                    "-ar", str(SR), "-c:a", "pcm_f32le", str(premix)], check=True)

    # ── Two-pass loudnorm master ───────────────────────────────────────────
    tp_aim = max_tp - 0.5  # headroom so inter-sample peaks stay under the limit after encoding
    m1 = audio_qc.measure(premix, target, tp_aim)
    ln = (f"loudnorm=I={target}:TP={tp_aim}:LRA=11:measured_I={m1['lufs']}:measured_TP={m1['true_peak_db']}:"
          f"measured_LRA={m1['lra']}:measured_thresh={m1['thresh']}:offset={m1['offset']}:linear=true")
    mix_wav = final / "mix.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(premix), "-af", ln, "-ar", str(SR),
                    "-c:a", "pcm_s24le", str(mix_wav)], check=True)
    m2 = audio_qc.measure(mix_wav, target, max_tp)
    errs = audio_qc.in_spec(m2, target, 1.0, max_tp)

    report = {"plan": plan, "premix": m1, "master": m2, "errors": errs}
    out_mp4 = None
    if video and not errs:
        out_mp4 = final / f"{name}_final.mp4"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(video), "-i", str(mix_wav),
                        "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                        "-ar", str(SR), "-movflags", "+faststart", "-shortest", str(out_mp4)], check=True)
        m3 = audio_qc.measure(out_mp4, target, max_tp)
        report["muxed"] = {"file": str(out_mp4), **m3}
        errs += [f"after AAC encode: {e}" for e in audio_qc.in_spec(m3, target, 1.0, max_tp)]
        report["errors"] = errs

    (final / "mix_report.json").write_text(json.dumps(report, indent=2, default=str), encoding="utf-8")
    premix.unlink(missing_ok=True)
    print(f"\nmaster: {m2['lufs']:.2f} LUFS, TP {m2['true_peak_db']:.2f} dBTP, LRA {m2['lra']:.1f} -> {mix_wav}")
    if out_mp4:
        print(f"muxed: {out_mp4}")
    if errs:
        print("OUT OF SPEC:")
        for e in errs:
            print("  -", e)
        sys.exit(1)


if __name__ == "__main__":
    main()
