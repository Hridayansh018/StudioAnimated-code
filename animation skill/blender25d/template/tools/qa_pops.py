#!/usr/bin/env python3
"""Glitch scan (rule A16 / C9): finds one-frame pops and unplanned mid-shot jumps in a frame sequence or MP4.

    python -I tools/qa_pops.py <dir-of-frames | video.mp4> [--thresh 1.5] [--beats beats.json] [--json out.json]
"""
import json, os, subprocess, sys


def planned_cut_frames(beats_path):
    if not beats_path or not os.path.exists(beats_path):
        return set()
    b = json.load(open(beats_path, encoding='utf-8'))
    fps = float(b.get('fps', 30))
    cuts = set()
    for sh in b.get('shots', []):
        at = float(sh.get('at', 0))
        if at > 0 and not sh.get('in'):
            f = int(round(at * fps)) + 1
            cuts.update((f - 1, f, f + 1))
    return cuts


def frames(src, w=120):
    if os.path.isdir(src):
        files = sorted(f for f in os.listdir(src) if f.lower().endswith(('.png', '.jpg', '.jpeg')))
        if not files:
            return [], 0
        first = files[0]
        ext = os.path.splitext(first)[1]
        stem = first[:first.rfind('_') + 1] if '_' in first else ''
        pattern = os.path.join(src, f'{stem}%04d{ext}')
        inp = ['-framerate', '30', '-i', pattern]
    else:
        inp = ['-i', src]
    probe = subprocess.run(
        ['ffmpeg', '-v', 'error', *inp, '-frames:v', '1', '-vf', f'scale={w}:-2', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'],
        capture_output=True,
    ).stdout
    n = len(probe)
    if n == 0:
        return [], 0
    raw = subprocess.run(
        ['ffmpeg', '-v', 'error', *inp, '-vf', f'scale={w}:-2', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'],
        capture_output=True,
    ).stdout
    return [raw[i:i + n] for i in range(0, len(raw) - n + 1, n)], n


def diff(a, b):
    return sum(abs(x - y) for x, y in zip(a, b)) / len(a)


def scan(src, thresh=1.5, planned_cuts=()):
    fr, _ = frames(src)
    if len(fr) < 3:
        return {'src': src, 'frames': len(fr), 'issues': []}
    d = [diff(fr[i], fr[i + 1]) for i in range(len(fr) - 1)]
    issues = []
    for i in range(1, len(fr) - 1):
        a, b = d[i - 1], d[i]
        if a > thresh and b > thresh:
            skip = diff(fr[i - 1], fr[i + 1])
            if skip < 0.5 * min(a, b):
                issues.append({'frame': i + 1, 'kind': 'spike', 'in': round(a, 2), 'out': round(b, 2), 'skip': round(skip, 2)})
    for i in range(len(d)):
        fnum = i + 2
        if fnum in planned_cuts:
            continue
        win = sorted(d[max(0, i - 6):i] + d[i + 1:i + 7])
        med = win[len(win) // 2] if win else 0
        if d[i] > thresh * 2 and d[i] > 3.5 * max(med, 0.2):
            issues.append({'frame': fnum, 'kind': 'jump', 'change': round(d[i], 2), 'around': round(med, 2)})
    return {'src': src, 'frames': len(fr), 'max_change': round(max(d), 2), 'issues': issues}


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a:
        print(__doc__)
        sys.exit(2)
    t = float(a[a.index('--thresh') + 1]) if '--thresh' in a else 1.5
    cuts = planned_cut_frames(a[a.index('--beats') + 1]) if '--beats' in a else set()
    r = scan(a[0], t, cuts)
    if '--json' in a:
        with open(a[a.index('--json') + 1], 'w', encoding='utf-8') as f:
            json.dump(r, f, indent=1)
    for it in r['issues']:
        print(f"  {it['kind']:5s} at frame {it['frame']}: {it}")
    print(f"{'FAIL' if r['issues'] else 'ok  '} {r['src']}  ({r['frames']} frames, {len(r['issues'])} issue(s))")
    sys.exit(1 if r['issues'] else 0)
