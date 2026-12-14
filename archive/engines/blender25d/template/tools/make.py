#!/usr/bin/env python3
"""Loreline 2.5D pipeline driver. Run from the project folder.

  python -I tools/make.py check          tools found (node, ffmpeg, Blender), cast bible filled + canon likeness rule (C2)
  python -I tools/make.py cast           cast sheets + glitch sweep of every character   (gate G1: owner approves the sheets)
  python -I tools/make.py layers [id]    character + overlay layers for every shot (or one)
  python -I tools/make.py stills [id]    layers + Blender stills (first / middle / last frame) + build/stills/sheet.jpg   (gate G2)
  python -I tools/make.py shots [id]     full Blender render of every shot (or one)
  python -I tools/make.py comp           grade + overlay each shot, join, add sound -> build/<title>.mp4
  python -I tools/make.py qa             glitch scan of every layer and shot, contact sheet          (gate G3: must pass)
  python -I tools/make.py all            layers -> shots -> comp -> qa
  options: --pct 50 (draft size)  --samples 16  --blender <path>
"""
import json, os, shutil, subprocess, sys
ROOT = os.getcwd(); A = sys.argv[1:]
def opt(k, d=None): return A[A.index('--' + k) + 1] if '--' + k in A else d
EPI = json.load(open(os.path.join(ROOT, 'episode.json'))); FPS = EPI['fps']
SLUG = ''.join(c if c.isalnum() else '-' for c in EPI['title'].lower()).strip('-')
SHOTS = [s for s in EPI['shots'] if len(A) < 2 or A[1].startswith('--') or s['id'] == A[1]]
def run(cmd, **kw):
    print('>', ' '.join(str(c) for c in cmd)[:160]); r = subprocess.run(cmd, **kw)
    if r.returncode: sys.exit(f'FAILED ({r.returncode}): {cmd[0]}')
def blender():
    for c in (opt('blender'), os.environ.get('BLENDER'), shutil.which('blender'),
              r'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe', r'C:\Program Files\Blender Foundation\Blender 4.2\blender.exe',
              '/Applications/Blender.app/Contents/MacOS/Blender'):
        if c and os.path.exists(c): return c
    sys.exit('Blender not found: pass --blender <path> or set BLENDER')
def bl_shot(sid, *extra):
    run([blender(), '-b', '--factory-startup', '-P', os.path.join('blender', 'run_shot.py'), '--', '--shot', sid,
         '--pct', opt('pct', '100'), '--samples', opt('samples', '32'), *extra], stdout=subprocess.DEVNULL)

def check():
    ok = True
    for t in ('node', 'ffmpeg'):
        print(f"{'ok ' if shutil.which(t) else 'MISSING'} {t}"); ok &= bool(shutil.which(t))
    print('ok  blender', blender())
    bible = open(os.path.join(ROOT, 'cast', 'CAST_BIBLE.md'), encoding='utf-8').read().split('## Template')[0]  # the blank template at the end may keep its TODOs
    if 'TODO' in bible: print('MISSING cast/CAST_BIBLE.md still has TODO entries (rule C1)'); ok = False
    probs = likeness_problems(bible)
    for p in probs: print('LIKENESS', p)
    ok &= not probs
    sys.exit(0 if ok else 1)

IMG_EXT = ('.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.tga', '.psd')
def bible_entries(bible):
    """{NAME: {field: value}} from the '## NAME' sections and their | Field | Value | tables."""
    out, cur = {}, None
    for line in bible.splitlines():
        if line.startswith('## '): cur = out.setdefault(line[3:].strip(), {}); continue
        if cur is not None and line.startswith('|') and not line.startswith(('| Field', '|---')):
            cells = [c.strip() for c in line.strip().strip('|').split('|')]
            if len(cells) >= 2: cur[cells[0].lower()] = '|'.join(cells[1:]).strip()
    return {k: v for k, v in out.items() if v}
def row(e, key):
    return next((v for k, v in e.items() if k.startswith(key)), '')
def likeness_problems(bible):
    """Rule C2 / docs/CANON_LIKENESS.md: Source declared, canon entries era-locked with >=5 likeness traits and
    references, sides stated, and nothing but code draws the characters (no raster images in rig/ or blender/)."""
    import re
    probs, canon = [], []
    for name, e in bible_entries(bible).items():
        src = row(e, 'source').strip('` ')
        if not src: probs.append(f'{name}: no Source row (original | canon: <franchise> (<title + year>))'); continue
        if src.lower() == 'original': continue
        if not re.match(r'canon:\s*\S.*\(\D*\d{4}\D*\)', src, re.I):
            probs.append(f'{name}: Source must be "original" or "canon: <franchise> (<title + year>)", got "{src}"'); continue
        canon.append(name)
        era = row(e, 'era')
        if not era or era.lower().startswith('n/a'): probs.append(f'{name}: canon entry needs one locked Era / version (L2)')
        traits = [t.strip() for t in row(e, 'likeness').split(';') if len(t.strip().split()) >= 2]
        if len(traits) < 5: probs.append(f'{name}: Likeness checklist has {len(traits)} concrete trait(s); need >= 5, separated by ; (L3)')
        refs = row(e, 'references')
        if not refs or refs.lower().startswith('n/a'): probs.append(f'{name}: canon entry needs a References row (files in cast/refs/) (L5)')
        marks = row(e, 'marks')
        if not re.search(r'\b(left|right|none)\b', marks, re.I): probs.append(f'{name}: Marks row must state LEFT/RIGHT for every mark, or "none" (C7)')
        if not row(e, 'never'): probs.append(f'{name}: Never row is empty: list the off-canon mistakes to block (L4)')
    if canon:
        refdir = os.path.join(ROOT, 'cast', 'refs')
        if not os.path.isdir(refdir) or not [f for f in os.listdir(refdir) if f.lower().endswith(IMG_EXT)]:
            probs.append(f'canon character(s) {", ".join(canon)} but no reference images in cast/refs/ (L5)')
    for top in ('rig', 'blender'):
        for dp, dns, fns in os.walk(os.path.join(ROOT, top)):
            dns[:] = [d for d in dns if d not in ('out', '__pycache__', 'node_modules')]
            for f in fns:
                if f.lower().endswith(IMG_EXT):
                    probs.append(f'raster image {os.path.relpath(os.path.join(dp, f), ROOT)}: characters and sets are drawn in code; references go in cast/refs/ (L5)')
    if canon and not probs:
        print('G1 likeness review: tick every trait on build/cast/*_sheet.png against cast/refs/, then the silhouette test:')
        for name, e in bible_entries(bible).items():
            if name in canon:
                print(f'  {name}:'); [print(f'    [ ] {t.strip()}') for t in row(e, 'likeness').split(';') if t.strip()]
    return probs

def cast():
    run(['node', 'tools/export_layers.mjs', '--sheets']); run(['node', 'tools/export_layers.mjs', '--sweep'])
    bad = 0
    for d in sorted(os.listdir('build/qa/sweep')):
        bad += subprocess.run([sys.executable, '-I', 'tools/qa_pops.py', os.path.join('build/qa/sweep', d)]).returncode
    print('cast sheets: build/cast/*_sheet.png  |  sweep scan:', 'FAIL (fix the rig before any shot)' if bad else 'clean')
    sys.exit(1 if bad else 0)

def layers():
    for s in SHOTS: run(['node', 'tools/export_layers.mjs', '--shot', s['id']])

def stills():
    layers(); os.makedirs('build/stills', exist_ok=True); tiles = []
    for s in SHOTS:
        n = round(s['dur'] * FPS); fr = [1, n // 2, n]
        bl_shot(s['id'], '--stills', ','.join(map(str, fr)), '--out', os.path.join('build', 'stills', s['id']))
        for f in fr:
            src = os.path.join('build', 'stills', s['id'], f'still_{f:04d}.png'); ov = os.path.join('layers', s['id'], 'overlay', f'ov_{f:04d}.png')
            dst = os.path.join('build', 'stills', f"{s['id']}_{f:04d}.jpg"); tiles.append(dst)
            run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-i', ov, '-filter_complex', '[0]scale=1920:1080[a];[a][1]overlay', '-q:v', '3', dst])
    lst = os.path.join('build', 'stills', 'list.txt'); open(lst, 'w').write(''.join(f"file '{os.path.abspath(t).replace(os.sep, '/')}'\n" for t in tiles))
    run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-vf', 'scale=640:-1,tile=3x%d:padding=6:color=white' % len(SHOTS), '-frames:v', '1', 'build/stills/sheet.jpg'])
    print('stills -> build/stills/sheet.jpg (rows = shots; first / middle / last frame)')

def shots():
    for s in SHOTS: bl_shot(s['id'], '--out', os.path.join('build', 'shots', s['id']))

# grade: soft glow on the brights, vignette, fine grain (rule L8); overlay (captions, mark) on top, ungraded
GRADE = "format=gbrp,split[a][b];[b]curves=all='0/0 0.55/0 1/1',gblur=sigma=14[g];[a][g]blend=all_mode=screen:all_opacity=0.8,vignette=PI/4.5,noise=alls=3:allf=t,format=rgba"
def comp():
    parts = []
    for s in EPI['shots']:
        d = os.path.join('build', 'shots', s['id']); out = os.path.join('build', 'shots', s['id'] + '.mp4'); parts.append(out)
        fade = ',fade=in:st=0:d=0.5' if s.get('in') == 'fade' else ''
        run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', os.path.join(d, 'f_%04d.png'), '-framerate', str(FPS), '-i', os.path.join('layers', s['id'], 'overlay', 'ov_%04d.png'),
             '-filter_complex', f'[0]scale=1920:1080,{GRADE}[v];[v][1]overlay=format=auto{fade},format=yuv420p[o]', '-map', '[o]', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-r', str(FPS), out])
    lst = os.path.join('build', 'shots', 'list.txt'); open(lst, 'w').write(''.join(f"file '{os.path.abspath(p).replace(os.sep, '/')}'\n" for p in parts))
    silent = os.path.join('build', f'{SLUG}_silent.mp4'); final = os.path.join('build', f'{SLUG}.mp4')
    run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', '-movflags', '+faststart', silent])
    mix = (EPI.get('audio') or {}).get('mix')
    if mix and os.path.exists(mix):  # loudness to -14 LUFS, true peak <= -1 dBTP (rule A17)
        run(['ffmpeg', '-v', 'error', '-y', '-i', silent, '-i', mix, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.0:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', final])
    else: shutil.copyfile(silent, final); print('note: no audio.mix in episode.json, final is silent')
    print('final ->', final)

def qa():
    bad = 0
    for s in EPI['shots']:
        for c in sorted(os.listdir(os.path.join('layers', s['id']))):
            p = os.path.join('layers', s['id'], c)
            if os.path.isdir(p) and c != 'overlay': bad += subprocess.run([sys.executable, '-I', 'tools/qa_pops.py', p]).returncode
        mp4 = os.path.join('build', 'shots', s['id'] + '.mp4')
        if os.path.exists(mp4): bad += subprocess.run([sys.executable, '-I', 'tools/qa_pops.py', mp4, '--thresh', '3']).returncode
    final = os.path.join('build', f'{SLUG}.mp4')
    if os.path.exists(final):
        os.makedirs('build/review', exist_ok=True)
        run(['ffmpeg', '-v', 'error', '-y', '-i', final, '-vf', 'fps=1,scale=480:-1,tile=4x4:padding=4:color=white', '-frames:v', '1', 'build/review/contact.jpg'])
        print('contact sheet -> build/review/contact.jpg (one tile per second)')
    print('QA:', 'FAIL, fix before delivery' if bad else 'clean'); sys.exit(1 if bad else 0)

cmd = A[0] if A else 'help'
if cmd == 'check': check()
elif cmd == 'cast': cast()
elif cmd == 'layers': layers()
elif cmd == 'stills': stills()
elif cmd == 'shots': shots()
elif cmd == 'comp': comp()
elif cmd == 'qa': qa()
elif cmd == 'all': layers(); shots(); comp(); qa()
else: print(__doc__)
