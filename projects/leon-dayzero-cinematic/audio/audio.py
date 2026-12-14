# Score + sound effects for "Leon · Day Zero" (60 s). Cue times come from src/beats.json.
# Dark minor ambient bed (D minor), heartbeat into the reveal, a hit on the turn, percussion under the run,
# rain / engine / stamps / steps / radio static / gunshots / fire on their cues.
# usage: python -I audio/audio.py build/audio.wav
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from audiolib import *

B = beats(); c = B['cues']; D = B['duration']
mx = Mix(D)

# ---------------- extra sounds ----------------
def rainbed(d): return 0.22 * hp(noise(d), 2500) + 0.25 * bp(noise(d), 500, 2000) * (0.8 + 0.2 * lp(noise(d), 3))
def engine(d, f=38): t = tt(d); return (np.sin(2 * np.pi * f * t + 2 * np.sin(2 * np.pi * 7 * t)) * 0.5 + lp(brown(d), 160)) * 0.5
def static(d): t = tt(d); return bp(noise(d), 1500, 6000) * (0.5 + 0.5 * (np.sin(2 * np.pi * 9 * t) > 0)) * 0.5
def gunshot(g=1.0):
    t = tt(1.2)
    crack = hp(noise(1.2), 1200) * np.exp(-t * 60)
    body = lp(noise(1.2), 900) * np.exp(-t * 14)
    boom = np.sin(2 * np.pi * np.cumsum(60 * (1 + 2 * np.exp(-t * 30))) / SR) * np.exp(-t * 9)
    return (crack * 1.2 + body * 0.9 + boom) * g
def crackle(d):
    out = 0.12 * lp(brown(d), 300); n = int(d * 40)
    for _ in range(n):
        i = int(rng.uniform(0, d) * SR); s = click(rng.uniform(0.15, 0.5)); out[i:i + len(s)] += s[:len(out) - i]
    return out
def heartbeat(g=1.0):
    a = thud(g, 48, 0.4); b = np.concatenate([np.zeros(int(0.22 * SR)), thud(g * 0.7, 44, 0.4)]); a = np.pad(a, (0, len(b) - len(a))); return a + b
def stampfx(g=1.0):
    a, b = thud(g * 0.9, 70, 0.5), clunk(g * 0.5); return a + b[:len(a)]
def groan(d=1.4, g=1.0): return roar(d, g, 70)

# ---------------- music: D minor ----------------
Dm, Bb, Gm, A_ = 62, 58, 55, 57
bar = 60 / 64 * 4
prog = [(0.2, 2 * bar, Dm, 'madd9'), (0.2 + 2 * bar, 2 * bar, Bb, 'M7'), (0.2 + 4 * bar, 2 * bar, Gm, 'm7'), (0.2 + 6 * bar, c['s7'] - 0.2 - 6 * bar, A_, 'sus4')]
mx.pads(prog, 0.3, cut=1100, lo=45, hi=66, att=2.5, rel=2.5)
mx.bassline(prog, 0.22, dec=1.2)
# sparse piano-like motif in the first half
for i, (dt, n) in enumerate([(1.0, 74), (2.5, 72), (3.2, 69), (6.0, 74), (7.4, 77), (8.1, 76), (12.0, 74), (13.5, 72), (14.2, 69), (18.0, 70), (19.6, 69), (24.0, 74), (25.5, 73)]):
    mx.music(dt, pluck(mf(n), 2.4, 0.6), 0.18, 0.2 * (-1) ** i)
# tension: low drone + heartbeat from shot 7 into the reveal
mx.music(c['s7'], pad([38, 45, 50], c['s8'] + 1.2 - c['s7'], 1.5, 1.5, 500), 0.4)
t = c['s7'] + 0.6
while t < c['reveal'] - 0.1: mx.sfx(t, heartbeat(0.55), 1); t += 0.85 if t < c['s8'] else 0.6
# reveal hit
mx.music(c['reveal'], timp(41, 1.0, 3.0), 0.9); mx.sfx(c['reveal'] - 0.35, whoosh(0.4, True, 0.5), 1)
mx.music(c['reveal'], pad([50, 51, 56, 62], 3.0, 0.02, 2.5, 2000), 0.35)
# shots + run: driving low pulse and toms
mx.pads([(c['s9'], c['s10'] - c['s9'], 50, 'm'), (c['s10'], c['s11'] - c['s10'], 46, 'M7')], 0.3, cut=900, lo=40, hi=62, att=0.6, rel=1.5)
t = c['s10']
i = 0
while t < c['s11'] - 0.2:
    mx.music(t, kick(0.9 if i % 4 == 0 else 0.6), 0.55);
    if i % 4 == 2: mx.music(t, timp(55, 0.6, 1.0), 0.4)
    t += 60 / 132; i += 1
# chapter card
mx.music(c['s11'] + 0.2, timp(37, 1.0, 3.5), 0.8)
mx.music(c['s11'] + 0.3, bell(mf(74), 3.5), 0.35); mx.music(c['s11'] + 0.9, bell(mf(69), 3.5), 0.25)

# ---------------- ambience ----------------
mx.bed(0, c['s3'] + 0.4, rainbed, 0.6, fi=0.6, fo=0.8)
mx.bed(c['s4'], c['s6'], wind, 0.4, fi=1.0, fo=1.0)
mx.bed(c['s6'], c['s10'], night, 0.7, fi=0.8, fo=0.6)
mx.bed(c['s10'], c['s11'] + 0.5, crackle, 0.6, fi=0.3, fo=0.8)

# ---------------- effects on cues ----------------
mx.sfx(0.4, engine(5.2) * np.linspace(0.2, 1, int(5.2 * SR)), 0.55, 0.0)
mx.sfx(c['s1'] + 2.2, whoosh(2.0, True, 0.5), 1, 0.4)
mx.bed(c['s2'], c['s3'], lambda d: engine(d, 32), 0.35, fi=0.3, fo=0.5)
for k in ['stamp_date', 'stamp_rookie', 'stamp_not']: mx.sfx(c[k] + 0.05, stampfx(1.0), 0.9, 0.0, 0.2)
mx.sfx(c['s3'] + 0.2, rustle(0.6, 0.5), 1, -0.2)
mx.sfx(c['tag_city'] + 0.05, pop(0.6), 1, 0.3); mx.sfx(c['tag_rpd'] + 0.05, pop(0.6), 1, 0.3)
mx.sfx(c['s5'] + 0.3, whoosh(2.2, True, 0.4), 1, -0.3)
mx.sfx(c['strike'], sweep_noise(0.32, 2500, 3500, 0.5), 1, 0.1); mx.sfx(c['strike'] + 0.55, sweep_noise(0.75, 2200, 3600, 0.45), 1, 0.1)
mx.sfx(c['door'], clunk(0.8), 1, -0.5)
mx.steps(c['s6'] + 0.95, c['s6'] + 6.6, 0.47, 'stone', 0.4, -0.2, 0.15)
mx.sfx(c['static'], static(1.6), 0.35, -0.4)
mx.sfx(c['s6'] + 4.0, click(0.6), 1, -0.1)  # torch on
mx.sfx(c['bubble'], pop(0.5), 1, 0.3)
mx.sfx(c['reveal'] + 0.15, groan(1.3, 0.55), 1, 0.25, 0.3)
for k in ['shot1', 'shot2', 'shot3']: mx.sfx(c[k], gunshot(1.0), 0.95, -0.1, 0.6)
mx.sfx(c['shot3'] + 0.7, groan(1.6, 0.4), 1, 0.4, 0.4); mx.sfx(c['shot3'] + 1.4, groan(1.4, 0.3), 1, 0.7, 0.5)
mx.steps(c['s10'] + 0.1, c['s11'] - 0.1, 0.3, 'stone', 0.5, 0.0, 0.1)
mx.sfx(c['s10'] + 1.0, groan(1.6, 0.35), 1, -0.6, 0.4)

mx.write(sys.argv[1] if len(sys.argv) > 1 else 'build/audio.wav', fade_out=1.5)
