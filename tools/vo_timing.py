"""Approximate caption/shot timing for one script section, aligned to the joined voiceover.

No word timestamps are available from TTS, so this aligns text to audio:
  1. find speech pauses in the section's processed part (audio/parts_post/NN.mp3) with silencedetect;
  2. split the section into caption chunks (sentences, long sentences broken at commas / ~14 words);
  3. place each chunk boundary at the pause nearest to where its cumulative word share falls on the
     speech-time axis (monotonic, one pause per boundary), then shift by the part's start in vo.mp3.

Usage:
    python -I tools/vo_timing.py projects/<series>/<episode> 1            # writes audio/timing_s01.json
Output: [{"i": 0, "s": 0.12, "e": 2.31, "t": "Look down at your hands.", "cues": ["CAM: PushIn"]}, ...]
"""
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
import audio_qc  # noqa: E402

MAX_WORDS = 14


def section_text(vdir: Path, n: int) -> tuple[str, str]:
    scripts = sorted(vdir.glob("script_v*.md"), key=lambda f: int(re.search(r"v(\d+)", f.name).group(1)))
    txt = scripts[-1].read_text(encoding="utf-8")
    m = re.search(rf"^## {n}\.\s*(.*?)$(.*?)(?=^## \d+\.|\Z)", txt, re.M | re.S)
    if not m:
        sys.exit(f"section {n} not found")
    return m.group(1).strip(), m.group(2)


def chunks(body: str) -> list[dict]:
    """Sentences (with their [CUE: ...] tags) split into caption-sized chunks."""
    out = []
    # a sentence = text up to . ! ? (plus closing quotes) followed by any [CUE: …] tags that come right after it
    flat = re.sub(r"\s+", " ", body).strip()
    tokens = [m.group(0).strip() for m in re.finditer(r"[^.!?\[]*(?:\[[^\]]*\][^.!?\[]*)*?[.!?]+[\"”’]?(?:\s*\[[^\]]*\])*", flat)]
    for sent in tokens:
        cues = re.findall(r"\[([^\]]+)\]", sent)
        clean = re.sub(r"\s*\[[^\]]*\]\s*", " ", sent).strip()
        if not clean:
            if out and cues:
                out[-1]["cues"] += cues
            continue
        words = clean.split()
        if len(words) <= MAX_WORDS:
            out.append({"t": clean, "cues": cues, "w": len(words)})
            continue
        # break long sentences at commas/semicolons/dashes, then by length
        parts, cur = [], []
        for wd in words:
            cur.append(wd)
            if (len(cur) >= 6 and re.search(r"[,;:—]$", wd)) or len(cur) >= MAX_WORDS:
                parts.append(cur)
                cur = []
        if cur:
            if parts and len(cur) < 4:
                parts[-1] += cur
            else:
                parts.append(cur)
        for k, p in enumerate(parts):
            out.append({"t": " ".join(p), "cues": cues if k == len(parts) - 1 else [], "w": len(p)})
    return out


def speech_segments(path: Path) -> tuple[list[tuple[float, float]], float]:
    sil = audio_qc.silences(path, -38.0, 0.18)
    total = audio_qc.duration_s(path)
    segs, t = [], 0.0
    for a, b in sil:
        if a > t + 0.05:
            segs.append((t, a))
        t = b
    if total > t + 0.05:
        segs.append((t, total))
    return segs, total


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    vdir = Path(sys.argv[1]).resolve()
    n = int(sys.argv[2])
    cfg = json.loads((vdir / "vo_config.json").read_text(encoding="utf-8")) if (vdir / "vo_config.json").exists() else {}
    gap = float((cfg.get("post") or {}).get("section_gap", 0.35))
    mix = json.loads((vdir / "mix.json").read_text(encoding="utf-8")) if (vdir / "mix.json").exists() else {}
    offset = float(mix.get("vo_offset_s", 0.0))

    pdir = vdir / "audio" / "parts_post"
    if not any(pdir.glob("*.mp3")):
        pdir = vdir / "audio" / "parts"
    files = sorted(pdir.glob("*.mp3"))
    part = pdir / f"{n:02d}.mp3"
    # start of this part inside vo.mp3 (same arithmetic as make_vo.join_parts)
    start = offset
    for f in files:
        if f == part:
            break
        start += audio_qc.duration_s(f) + gap

    title, body = section_text(vdir, n)
    ch = chunks(body)
    segs, total = speech_segments(part)
    speech = sum(b - a for a, b in segs)

    def speech_to_time(x: float) -> float:  # position on the speech-only axis -> real time in the part
        acc = 0.0
        for a, b in segs:
            if acc + (b - a) >= x:
                return a + (x - acc)
            acc += b - a
        return total

    pauses = [(segs[k][1] + segs[k + 1][0]) / 2 for k in range(len(segs) - 1)]
    W = sum(c["w"] for c in ch)
    bounds, used, cum = [], -1, 0
    for c in ch[:-1]:
        cum += c["w"]
        target = speech_to_time(speech * cum / W)
        # nearest unused pause after the previous boundary; fall back to the proportional time
        cands = [(abs(p - target), k) for k, p in enumerate(pauses) if k > used and abs(p - target) < 1.2]
        if cands:
            _, k = min(cands)
            used = k
            bounds.append(pauses[k])
        else:
            bounds.append(target)
    first = segs[0][0] if segs else 0.0
    last = segs[-1][1] if segs else total
    edges = [first] + bounds + [last]
    out = []
    for i, c in enumerate(ch):
        out.append({"i": i, "s": round(start + edges[i], 2), "e": round(start + edges[i + 1], 2), "t": c["t"], "cues": c["cues"]})
    dst = vdir / "audio" / f"timing_s{n:02d}.json"
    dst.write_text(json.dumps({"section": n, "title": title, "start": round(start, 2), "end": round(start + total, 2), "chunks": out}, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"section {n} '{title}': {len(out)} chunks, {start:.2f}-{start + total:.2f}s, {len(segs)} speech segments -> {dst}")


if __name__ == "__main__":
    main()
