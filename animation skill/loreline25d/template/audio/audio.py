# Score + sound effects for the example "Night Watch". Replace the cue section for a new story.
# Music and SFX only: the narrator's voice (audio/vo.mp3 from tools/make_vo.py) is mixed in by tools/make.py audio,
# with the music ducked under it and the whole mix levelled to -14 LUFS / -1 dBTP (rule A17).
# usage: python audio/audio.py build/music.wav      (needs numpy + scipy; plain `python`, not `python -I`)
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from audiolib import *

B = beats(); cue = B['cues']; D = B['duration']
mx = Mix(D)

# ---------------- music: a quiet, slightly comic night theme in A minor, 84 bpm ----------------
bar = 60 / 84 * 4
A_, F_, C_, E_ = 57, 53, 60, 52
prog = [(0.2, bar, A_, 'm7'), (0.2 + bar, bar, F_, 'M7'), (0.2 + 2 * bar, bar, C_, 'add9'), (0.2 + 3 * bar, D - 0.2 - 3 * bar, E_, 'sus4')]
mx.pads(prog, 0.26, cut=1100, att=2.0, rel=2.5)
mx.arp([p for p in prog if p[0] < cue['noise']], bar / 8, 0.12, pluck, 64, 81, (0, 2, 1, 3))   # tiptoe pluck while he patrols
mx.music(cue['scare'], bell(mf(70), 3.0), 0.35)                                                  # the sting
mx.music(cue['cat'] + 0.2, bell(mf(84), 2.0), 0.25); mx.music(cue['cat'] + 0.45, bell(mf(88), 2.0), 0.2)  # the comic reveal

# ---------------- street ambience and spot effects ----------------
mx.bed(0, D, night, 0.45, fi=1.0, fo=1.5)
mx.bed(0, D, wind, 0.18, fi=2.0, fo=2.0)
mx.steps(0.75, cue['stop'] - 0.2, 0.62, 'stone', 0.3)                                            # footsteps: one per stride (131 px at 211 px/s)
mx.sfx(cue['noise'], clunk(0.8), 1, -0.6, 0.3)                                                   # something behind him (screen left)
mx.sfx(cue['scare'] - 0.05, whoosh(0.6, True, 0.35), 1, 0.0)
mx.sfx(cue['cat'], paw(0.6), 1, 0.5); mx.sfx(cue['cat'] + 0.4, paw(0.5), 1, 0.45)

mx.write(sys.argv[1] if len(sys.argv) > 1 else 'build/music.wav', fade_out=1.0)
