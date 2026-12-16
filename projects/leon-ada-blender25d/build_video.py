#!/usr/bin/env python3
"""Assemble rendered frames into silent 30s MP4, create 1fps contact sheet, and run pop + video QC."""
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(ROOT, '..', '..'))
FRAMES_DIR = os.path.join(ROOT, 'build', 'anim')
OUT_MP4 = os.path.join(ROOT, 'build', 'leon-ada-sample.mp4')
CONTACT_DIR = os.path.join(ROOT, 'build', 'review')
QC_DIR = os.path.join(ROOT, 'build', 'qc')

os.makedirs(CONTACT_DIR, exist_ok=True)
os.makedirs(QC_DIR, exist_ok=True)

# 1. Encode silent 30s MP4 at 30 fps
subprocess.run([
    'ffmpeg', '-y', '-loglevel', 'error',
    '-framerate', '30', '-i', os.path.join(FRAMES_DIR, 'f_%04d.jpg'),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
    '-pix_fmt', 'yuv420p', '-r', '30', '-movflags', '+faststart',
    OUT_MP4,
], check=True)
print('wrote', OUT_MP4)

# 2. 1-fps contact sheet (6 across x 5 rows = 30 tiles)
subprocess.run([
    'ffmpeg', '-y', '-loglevel', 'error',
    '-i', OUT_MP4, '-vf', 'fps=1,scale=480:-1,tile=6x5:padding=4:color=white',
    os.path.join(CONTACT_DIR, 'contact-01.jpg'),
], check=True)
print('wrote', os.path.join(CONTACT_DIR, 'contact-01.jpg'))

# 3. Pop scan (skipping planned shot cuts at 11.2 s, 16.0 s, 21.2 s)
qa_pops = os.path.join(REPO, 'animation skill', 'loreline25d', 'template', 'tools', 'qa_pops.py')
pops_json = os.path.join(QC_DIR, 'pops.json')
subprocess.run([sys.executable, '-I', qa_pops, OUT_MP4, '--thresh', '3', '--json', pops_json], check=False)
cuts = [round(t * 30) + 1 for t in (11.2, 16.0, 21.2)]
bad_pops = 0
if os.path.exists(pops_json):
    data = json.load(open(pops_json, encoding='utf-8'))
    issues = [i for i in data.get('issues', []) if not any(abs(i['frame'] - c) <= 1 for c in cuts)]
    bad_pops = len(issues)
    print(f'qa_pops: {bad_pops} unplanned issue(s) ({len(cuts)} planned cuts skipped)')
    for i in issues[:10]:
        print(' ', i)

# 4. Picture QC (black opening, unplanned flashes, freezes >= 1.5 s)
video_qc = os.path.join(REPO, 'tools', 'video_qc.py')
rc = subprocess.run([sys.executable, '-I', video_qc, OUT_MP4, '--out', QC_DIR]).returncode
print('video_qc returncode:', rc)
sys.exit(1 if (rc or bad_pops) else 0)
