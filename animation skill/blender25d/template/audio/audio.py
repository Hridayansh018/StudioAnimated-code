# Example music + SFX synth using audiolib (no voiceover baked in; make.py audio mixes audio/vo.mp3 if present).
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from audiolib import *

B = beats()
D = float(B['duration'])
mx = Mix(D)

bar = 60 / 92 * 4
A_, F_, C_, G_ = 57, 53, 60, 55
prog = [
    (0.2, bar, A_, 'm7'),
    (0.2 + bar, bar, F_, 'M7'),
    (0.2 + 2 * bar, bar, C_, 'add9'),
    (0.2 + 3 * bar, max(0.5, D - 0.2 - 3 * bar), G_, 'sus4'),
]
mx.pads(prog, 0.24, cut=1200, att=1.4, rel=2.0)
mx.bed(0, D, wind, 0.14, fi=1.0, fo=1.5)
mx.steps(0.3, min(4.2, D - 0.4), 0.56, 'sand', 0.25)

mx.write(sys.argv[1] if len(sys.argv) > 1 else 'build/music.wav', fade_out=1.0)
