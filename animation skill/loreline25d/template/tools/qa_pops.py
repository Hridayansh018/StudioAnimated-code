#!/usr/bin/env python3
"""Glitch scan (rule A16 / C9): finds one-frame pops and sudden jumps in a frame sequence or video.

    python -I tools/qa_pops.py <dir-of-pngs | video.mp4> [--thresh 1.5] [--json out.json]

spike: frame i differs from both neighbours, but the neighbours match each other  -> something flashed for one frame
jump : the change from frame i to i+1 is far bigger than the motion around it       -> something switched instead of moving
Exit code 1 when anything is found. Pure Python + ffmpeg (no numpy needed)."""
import json, os, subprocess, sys

def frames(src, w=120):
    if os.path.isdir(src):
        files = sorted(f for f in os.listdir(src) if f.lower().endswith('.png'))
        if not files: return [], 0
        first = files[0]; stem = first[:first.rfind('_') + 1] if '_' in first else ''
        pattern = os.path.join(src, f'{stem}%04d.png')
        inp = ['-framerate', '30', '-i', pattern]
    else: inp = ['-i', src]
    probe = subprocess.run(['ffmpeg', '-v', 'error', *inp, '-frames:v', '1', '-vf', f'scale={w}:-2', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    n = len(probe)
    raw = subprocess.run(['ffmpeg', '-v', 'error', *inp, '-vf', f'scale={w}:-2', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    return [raw[i:i + n] for i in range(0, len(raw) - n + 1, n)], n

def diff(a, b): return sum(abs(x - y) for x, y in zip(a, b)) / len(a)

def scan(src, thresh=1.5):
    fr, n = frames(src)
    if len(fr) < 3: return {'src': src, 'frames': len(fr), 'issues': []}
    d = [diff(fr[i], fr[i + 1]) for i in range(len(fr) - 1)]
    issues = []
    for i in range(1, len(fr) - 1):
        a, b = d[i - 1], d[i]
        if a > thresh and b > thresh:
            skip = diff(fr[i - 1], fr[i + 1])
            if skip < 0.5 * min(a, b): issues.append({'frame': i + 1, 'kind': 'spike', 'in': round(a, 2), 'out': round(b, 2), 'skip': round(skip, 2)})
    for i in range(len(d)):
        win = sorted(d[max(0, i - 6):i] + d[i + 1:i + 7])
        med = win[len(win) // 2] if win else 0
        if d[i] > thresh * 2 and d[i] > 3.5 * max(med, 0.2): issues.append({'frame': i + 2, 'kind': 'jump', 'change': round(d[i], 2), 'around': round(med, 2)})
    return {'src': src, 'frames': len(fr), 'max_change': round(max(d), 2), 'issues': issues}

if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: print(__doc__); sys.exit(2)
    t = float(a[a.index('--thresh') + 1]) if '--thresh' in a else 1.5
    r = scan(a[0], t)
    if '--json' in a: json.dump(r, open(a[a.index('--json') + 1], 'w'), indent=1)
    for it in r['issues']: print(f"  {it['kind']:5s} at frame {it['frame']}: {it}")
    print(f"{'FAIL' if r['issues'] else 'ok  '} {r['src']}  ({r['frames']} frames, {len(r['issues'])} issue(s))")
    sys.exit(1 if r['issues'] else 0)
