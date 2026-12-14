"""Shared ffmpeg/ffprobe helpers for audio QC (no third-party deps).

Used by tools/mix_audio.py (mastering) and tools/gate.py (render gate).
"""
import json
import re
import subprocess
from pathlib import Path


def probe_streams(path: Path) -> dict:
    """Return {'video': {...} | None, 'audio': {...} | None, 'duration': float}."""
    res = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries",
         "stream=codec_type,codec_name,width,height,r_frame_rate,sample_rate,channels:format=duration",
         "-of", "json", str(path)],
        capture_output=True, text=True,
    )
    data = json.loads(res.stdout or "{}")
    out = {"video": None, "audio": None, "duration": float((data.get("format") or {}).get("duration") or 0.0)}
    for st in data.get("streams", []):
        kind = st.get("codec_type")
        if kind in ("video", "audio") and out[kind] is None:
            out[kind] = st
    return out


def duration_s(path: Path) -> float:
    return probe_streams(path)["duration"]


def _loudnorm_json(stderr: str) -> dict:
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", stderr, re.S)
    if not m:
        raise RuntimeError("could not parse loudnorm output:\n" + stderr[-800:])
    return json.loads(m.group(0))


def measure(path: Path, target_i: float = -14.0, target_tp: float = -1.0) -> dict:
    """Integrated loudness (LUFS), true peak (dBTP) and LRA of the first audio stream."""
    res = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-map", "0:a:0",
         "-af", f"loudnorm=I={target_i}:TP={target_tp}:LRA=11:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    j = _loudnorm_json(res.stderr)
    return {
        "lufs": float(j["input_i"]),
        "true_peak_db": float(j["input_tp"]),
        "lra": float(j["input_lra"]),
        "thresh": float(j["input_thresh"]),
        "offset": float(j.get("target_offset", 0.0)),
    }


def in_spec(m: dict, target_lufs: float = -14.0, tol: float = 1.0, max_tp: float = -1.0) -> list[str]:
    errs = []
    if abs(m["lufs"] - target_lufs) > tol:
        errs.append(f"integrated loudness {m['lufs']:.1f} LUFS outside {target_lufs:g} ± {tol:g}")
    if m["true_peak_db"] > max_tp:
        errs.append(f"true peak {m['true_peak_db']:.1f} dBTP above {max_tp:g}")
    return errs


def silences(path: Path, noise_db: float = -40.0, min_s: float = 1.0) -> list[tuple[float, float]]:
    """Silent stretches >= min_s as (start, end) in seconds, via ffmpeg silencedetect."""
    res = subprocess.run(
        ["ffmpeg", "-hide_banner", "-nostats", "-i", str(path),
         "-af", f"silencedetect=noise={noise_db}dB:d={min_s}", "-f", "null", "-"],
        capture_output=True, text=True,
    )
    starts = [float(x) for x in re.findall(r"silence_start:\s*(-?[\d.]+)", res.stderr)]
    ends = [float(x) for x in re.findall(r"silence_end:\s*([\d.]+)", res.stderr)]
    total = duration_s(path)
    out = []
    for i, s in enumerate(starts):
        e = ends[i] if i < len(ends) else total
        out.append((max(0.0, s), e))
    return out
