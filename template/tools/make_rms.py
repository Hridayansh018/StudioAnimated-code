"""Voice loudness envelope for lip-sync: 30 normalised RMS values per second (one per video frame).

usage: python -I tools/make_rms.py public/voice.mp3 src/rms.json [--offset SECONDS]
  --offset  seconds of silence before the VO starts on the video timeline (mix.json vo_offset_s)

Pure standard library + ffmpeg (no numpy). Scenes read the result via kit.voiceLevel / voiceMouth.
"""
import json
import math
import subprocess
import sys
from array import array

FPS = 30
SR = 30000  # 1000 samples per video frame


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    src, out = sys.argv[1], sys.argv[2]
    offset = float(sys.argv[sys.argv.index("--offset") + 1]) if "--offset" in sys.argv else 0.0
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
        capture_output=True, check=True,
    ).stdout
    a = array("h")
    a.frombytes(raw[: len(raw) - len(raw) % 2])
    if sys.byteorder == "big":
        a.byteswap()
    step = SR // FPS
    n = len(a) // step
    r = []
    for i in range(n):
        blk = a[i * step:(i + 1) * step]
        r.append(math.sqrt(sum(x * x for x in blk) / step) / 32768.0)
    peak = max(r) if r else 0.0
    vals = [0.0] * int(round(offset * FPS)) + [round(x / peak, 3) if peak > 1e-9 else 0.0 for x in r]
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(vals, fh)
    print(len(vals), "frames written to", out)


if __name__ == "__main__":
    main()
