# Dramatic 60s Kratos History Recap score + cue-synced SFX (Greek war drums -> Olympus thunder -> Nordic warmth)
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from audiolib import *

B = beats(); cue = B['cues']; D = B['duration']
mx = Mix(D)

# ---------------- Score: D minor (0..30s) -> cold transition (30..40s) -> hopeful Nordic Dm->F->C->D (40..60s)
D_, Bb, Gm, A, F, C = 50, 46, 55, 57, 53, 48
greek_prog = [
    (0.2, 4.4, D_, 'm7'), (4.6, 4.4, Bb, 'M7'),
    (9.0, 5.0, Gm, 'm7'), (14.0, 5.0, A, 'sus4'),
    (19.0, 4.5, D_, 'm'), (23.5, 4.5, Bb, 'M7'),
]
mx.pads(greek_prog, 0.36, cut=1300, att=1.2, rel=1.8)
mx.bassline(greek_prog, 0.55, every=1.1, dec=3.5)

# War drums during Sparta & Olympus
for t_hit in np.arange(0.6, 27.6, 1.0):
    if 8.5 < t_hit < 9.5:
        continue
    mx.music(float(t_hit), timp(52 if int(t_hit) % 2 == 0 else 48, 0.9, 1.8), 0.55)
    if t_hit > 19.0:
        mx.music(float(t_hit) + 0.5, kick(0.7), 0.45)

# Nordic transition & Father/Son theme (30..60s)
norse_prog = [
    (30.5, 4.5, D_, 'sus2'), (35.0, 5.0, Bb, 'M7'),
    (40.0, 5.0, F, 'add9'), (45.0, 5.0, C, 'sus4'),
    (50.0, 5.0, Bb, 'M7'), (55.0, 4.8, D_ + 12, 'add9'),
]
mx.pads(norse_prog, 0.34, cut=1500, att=1.8, rel=2.4)
mx.arp(norse_prog[2:], 0.625, 0.20, pluck, 62, 81, (0, 2, 4, 1, 3, 5))
mx.music(cue['title'], bell(mf(74), 4.0), 0.42)
mx.music(cue['title'] + 0.14, bell(mf(81), 4.0), 0.30)

# ---------------- Ambience beds
mx.bed(0, 29.8, wind, 0.45, fi=0.6, fo=1.0)
mx.bed(29.8, D, wind, 0.60, fi=0.8, fo=1.4)

# ---------------- Cue-synced Sound Effects
# S1: Spartan Oath
mx.sfx(cue['oath-kneel'], thud(0.8, 60, 0.5), 0.9, 0.0)
mx.sfx(cue['chains-bind'], clunk(0.9), 0.9, -0.3)
mx.sfx(cue['chains-bind'] + 0.18, clunk(0.9), 0.9, 0.3)
mx.sfx(cue['blades-ignite'], powerup(1.4, 0.85), 0.95, 0.0)

# S2: Ghost of Sparta
mx.sfx(cue['ash-curse'], shimmer(1.8, 0.45, 72, 88, 10), 0.7, 0.0)
mx.sfx(cue['blade-swing'] - 0.1, whoosh(0.65, True, 0.8), 1.0, 0.2)
mx.sfx(cue['blade-swing'] + 0.15, whoosh(0.55, False, 0.7), 0.9, -0.2)
mx.sfx(cue['rage-roar'], roar(1.4, 0.9, 88), 1.0, 0.0)

# S3: Fall of Olympus
mx.sfx(cue['olympus-thunder'], rumble(2.4, 0.95), 0.95, -0.2)
mx.sfx(cue['zeus-bolt'], whoosh(0.7, False, 0.9), 1.0, 0.4)
mx.sfx(cue['zeus-bolt'] + 0.1, crackle if 'crackle' in globals() else click(0.8), 0.6, 0.4)
mx.sfx(cue['clash-impact'], timp(45, 1.0, 2.5), 1.0, 0.0)
mx.sfx(cue['clash-impact'], rumble(1.8, 0.9), 0.9, 0.0)
mx.sfx(cue['clash-impact'] + 0.05, shimmer(2.0, 0.65, 80, 96, 14), 0.8, 0.0)

# S4: Exile in Midgard
for t_step in np.arange(30.8, cue['axe-plant'], 0.72):
    mx.sfx(float(t_step), step('grass', 0.42), 0.8, -0.1)
mx.sfx(cue['axe-plant'], thud(0.85, 58, 0.55), 0.95, 0.1)
mx.sfx(cue['axe-plant'] + 0.04, clunk(0.6), 0.8, 0.1)

# S5: Father & Son
mx.sfx(cue['son-step'], step('grass', 0.35), 0.7, 0.35)
mx.sfx(cue['son-step'] + 0.45, step('grass', 0.35), 0.7, 0.25)
mx.sfx(cue['hand-shoulder'], rustle(0.45, 0.35), 0.7, 0.0)
mx.sfx(cue['frost-gleam'], shimmer(1.8, 0.55, 84, 100, 12), 0.85, -0.2)

mx.write(sys.argv[1] if len(sys.argv) > 1 else 'build/audio.wav', fade_out=1.2)
