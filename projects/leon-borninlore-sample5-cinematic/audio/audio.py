# 30s Resident Evil 2 Remake Leon S. Kennedy — Sample 5 Survival Horror Score & Cue-Synced SFX
import sys, os
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from audiolib import *

B = beats()
cue = B['cues']
D = B['duration']
mx = Mix(D)

def gunshot(g=1.0):
    d = 0.8
    t = tt(d)
    crack = bp(noise(d), 900, 7500) * np.exp(-t * 38) * 1.15
    punch = np.sin(2 * np.pi * np.cumsum(55 + 170 * np.exp(-t * 55)) / SR) * np.exp(-t * 16) * 0.9
    tail = lp(noise(d), 1400) * np.exp(-t * 6.5) * 0.45
    return (crack + punch + tail) * g

def shell_clink(g=0.6):
    d = 0.25
    t = tt(d)
    out = (np.sin(2 * np.pi * 3850 * t) * np.exp(-t * 45) + np.sin(2 * np.pi * 6200 * t) * np.exp(-t * 65) * 0.6) * 0.45
    i2 = int(0.095 * SR)
    b2 = (np.sin(2 * np.pi * 4100 * tt(0.14)) * np.exp(-tt(0.14) * 55)) * 0.28
    out[i2:i2 + len(b2)] += b2
    return out * g

def rain_bed(d):
    return bp(noise(d), 1100, 6800) * 0.24 + lp(brown(d), 380, 2) * 0.22

def heartbeat_hit(g=0.8):
    t = tt(0.45)
    lub = np.sin(2 * np.pi * 52 * t) * np.exp(-t * 18) * 0.85
    dub_t = tt(0.35)
    dub = np.sin(2 * np.pi * 46 * dub_t) * np.exp(-dub_t * 20) * 0.65
    out = np.zeros(int(0.65 * SR))
    out[:len(lub)] += lub
    out[int(0.24 * SR):int(0.24 * SR) + len(dub)] += dub
    return out * g

# Score (Am -> Dm -> F -> Em climax -> Fmaj7 dawn)
A_, Dm, F_, G_, E_ = 45, 50, 53, 55, 52
mx.pads([(0.1, 4.9, A_, 'm7')], 0.26, cut=1200, att=0.6, rel=1.0)
mx.arp([(0.1, 4.9, A_, 'm7')], 0.55, 0.16, kalimba, 64, 84, (0, 2, 1, 3))

dark_prog = [(5.0, 5.0, A_, 'm'), (10.0, 5.0, Dm, 'm7'), (15.0, 5.0, E_, 'sus4')]
mx.pads(dark_prog, 0.34, cut=1150, att=0.9, rel=1.4)
mx.bassline(dark_prog, 0.50, every=1.25, dec=3.0)
for tp in [6.0, 11.0, 16.0]:
    mx.music(tp, bell(mf(69 if int(tp) % 2 else 64), 2.8), 0.22, pan=0.2)

climax_prog = [(20.0, 2.7, A_, 'm'), (22.7, 2.8, F_, 'M')]
mx.pads(climax_prog, 0.38, cut=1650, att=0.3, rel=0.8)
for th in np.arange(20.1, 25.3, 0.6):
    mx.music(float(th), timp(48 if int(th * 2) % 2 == 0 else 45, 0.75, 1.0), 0.48)
    mx.music(float(th) + 0.3, kick(0.55), 0.38)

dawn_prog = [(25.5, 4.4, F_, 'M7')]
mx.pads(dawn_prog, 0.34, cut=1800, att=0.8, rel=1.6)
mx.arp(dawn_prog, 0.50, 0.20, pluck, 64, 84, (0, 1, 2, 3))
mx.music(cue['title_card'], bell(mf(76), 3.0), 0.34, pan=-0.15)
mx.music(cue['title_card'] + 0.14, bell(mf(81), 3.0), 0.26, pan=0.15)

# Ambience beds
mx.bed(0.0, 5.0, room, 0.35, fi=0.3, fo=0.5)
mx.bed(5.0, 10.2, rain_bed, 0.58, fi=0.5, fo=0.8)
mx.bed(10.0, 20.0, room, 0.44, fi=0.5, fo=0.8)
mx.bed(25.5, 30.0, wind, 0.42, fi=0.6, fo=1.0)

# Cue-Synced SFX
for st in [cue['range_shot1'], cue['range_shot2']]:
    mx.sfx(st, gunshot(0.95), 0.95, 0.1, wet=0.35)
    mx.sfx(st + 0.36, shell_clink(0.65), 0.7, -0.22)
mx.sfx(cue['range_bubble'], pop(0.6), 0.65, 0.2)

mx.sfx(cue['thunder1'], rumble(2.4, 0.9), 0.9, -0.2)
mx.sfx(cue['lightning1'], thud(0.85, 48, 0.8), 0.9, 0.15)
mx.sfx(cue['city_bubble'], pop(0.6), 0.65, -0.2)

mx.sfx(cue['hall_door'], thud(0.9, 58, 0.6), 0.95, 0.0, wet=0.35)
mx.steps(10.8, 12.2, 0.60, 'stone', g=0.45, pan=0.1, wet=0.3)
mx.sfx(cue['hall_bubble'], pop(0.6), 0.65, 0.2)

for hb in [15.5, 16.2, 18.0, 18.8]:
    mx.sfx(hb, heartbeat_hit(0.85), 0.85, 0.0)
mx.sfx(cue['licker_screech'], roar(1.1, 0.85, 165), 0.85, 0.45, wet=0.5)
mx.sfx(cue['corridor_bubble'], pop(0.6), 0.65, -0.2)

for st in [cue['climax_shot1'], cue['climax_shot2'], cue['climax_shot3']]:
    mx.sfx(st, gunshot(1.0), 1.0, 0.25, wet=0.4)
    mx.sfx(st + 0.34, shell_clink(0.7), 0.7, 0.35)
mx.sfx(21.4, roar(1.0, 0.7, 82), 0.65, -0.5, wet=0.3)
mx.sfx(cue['climax_bubble'], pop(0.6), 0.65, 0.25)

mx.sfx(cue['dawn_cut'], whoosh(0.9, True, 0.45), 0.55, 0.0, wet=0.4)

out_wav = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'build', 'audio.wav')
mx.write(out_wav, fade_out=0.9)
