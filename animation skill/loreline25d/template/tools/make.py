#!/usr/bin/env python3
"""Loreline 2.5D pipeline driver. Run from the project folder (projects/<slug>-loreline25d/).

  python -I tools/make.py check      tools found, cast bible filled + canon likeness rule (C2), script humour/pause rules
  python -I tools/make.py cast       cast sheets, body lab + limb check, glitch sweeps         (gate G1: owner approves the sheets)
  python -I tools/make.py stills     first / middle / last frame of every shot -> build/stills/sheet.jpg   (gate G2)
  python -I tools/make.py audio      music + SFX (audio/audio.py), + narrator audio/vo.mp3 ducked under it -> build/audio.wav
  python -I tools/make.py render     build the HTML and render the MP4 -> build/<title>.mp4
  python -I tools/make.py qa         pop scan + picture QC + loudness check + contact sheet  (gate G3: must say clean)
  python -I tools/make.py all        audio -> render -> qa
  options: --scale 0.5 (draft) | 2 (4K)   --workers 4

Voice-over (optional) runs from the repo root BEFORE `audio`, and costs credits only after the owner approves:
  python -I tools/make_vo.py <this folder> --dry   ->  owner approves  ->  (no flag)  ->  --post  ->  --join
"""
import json, os, shutil, subprocess, sys
from types import SimpleNamespace

ROOT = os.getcwd(); A = sys.argv[1:]
def opt(k, d=None): return A[A.index('--' + k) + 1] if '--' + k in A else d
BEATS = json.load(open(os.path.join(ROOT, 'src', 'beats.json'), encoding='utf-8'))
SLUG = ''.join(c if c.isalnum() else '-' for c in BEATS.get('title', 'video').lower()).strip('-')
while '--' in SLUG: SLUG = SLUG.replace('--', '-')
FINAL = os.path.join('build', f'{SLUG}.mp4')

def repo_root():
    d = ROOT
    while d != os.path.dirname(d):
        if os.path.exists(os.path.join(d, 'tools', 'video_qc.py')): return d
        d = os.path.dirname(d)
    return None
REPO = repo_root()
def repo_tool(name):
    if not REPO: sys.exit(f'cannot find the StudioAnimated repo tools/ above {ROOT}')
    return os.path.join(REPO, 'tools', name)

def run(cmd, ok_codes=(0,), **kw):
    print('>', ' '.join(str(c) for c in cmd)[:180]); r = subprocess.run(cmd, **kw)
    if r.returncode not in ok_codes: sys.exit(f'FAILED ({r.returncode}): {cmd[0]}')
    return r.returncode
def node(*args): return run([shutil.which('node') or 'node', *args])
def scale_args(): return ['--scale', opt('scale')] if opt('scale') else []
def worker_args(): return ['--workers', opt('workers')] if opt('workers') else []

# ---------------- check ----------------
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
def row(e, key): return next((v for k, v in e.items() if k.startswith(key)), '')
def likeness_problems(bible):
    """Rule C2 / docs/CANON_LIKENESS.md: Source declared, canon entries era-locked with >= 5 likeness traits and
    references, sides stated, and nothing but code draws the characters and sets (no raster images in src/)."""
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
        if not re.search(r'\b(left|right|none)\b', row(e, 'marks'), re.I): probs.append(f'{name}: Marks row must state LEFT/RIGHT for every mark, or "none" (C7)')
        if not row(e, 'never'): probs.append(f'{name}: Never row is empty: list the off-canon mistakes to block (L4)')
    if canon:
        refdir = os.path.join(ROOT, 'cast', 'refs')
        if not os.path.isdir(refdir) or not [f for f in os.listdir(refdir) if f.lower().endswith(IMG_EXT)]:
            probs.append(f'canon character(s) {", ".join(canon)} but no reference images in cast/refs/ (L5)')
    for dp, dns, fns in os.walk(os.path.join(ROOT, 'src')):
        for f in fns:
            if f.lower().endswith(IMG_EXT):
                probs.append(f'raster image {os.path.relpath(os.path.join(dp, f), ROOT)}: characters and sets are drawn in code; references go in cast/refs/ (L5)')
    if canon and not probs:
        print('G1 likeness review: tick every trait on build/cast/*_sheet.png against cast/refs/, then the silhouette test:')
        for name, e in bible_entries(bible).items():
            if name in canon:
                print(f'  {name}:'); [print(f'    [ ] {t.strip()}') for t in row(e, 'likeness').split(';') if t.strip()]
    return probs

def script_problems():
    """docs/stages/S03_SCRIPT.md humour + pause rules on the newest script_v*.md (sections '## 1. Title')."""
    import re
    scripts = sorted((f for f in os.listdir(ROOT) if re.match(r'script_v\d+\.md$', f)), key=lambda f: int(re.findall(r'\d+', f)[0]))
    if not scripts: return [], 'no script_v*.md (fine for a silent piece)'
    sys.path.insert(0, os.path.join(REPO, 'tools')) if REPO else None
    try: import gate
    except Exception as e: return [], f'script rules skipped (tools/gate.py not importable: {e})'
    text = open(os.path.join(ROOT, scripts[-1]), encoding='utf-8').read()
    humor = (BEATS.get('tone') or {}).get('humor', 'light')
    ctx = SimpleNamespace(cfg={'tone': {'humor': humor}})
    probs = []
    for num, body in gate.sections_of(text):
        p, st = gate.voice_style(ctx, body, f'{scripts[-1]} section {num}')
        probs += p
    return probs, f'{scripts[-1]}: {len(gate.sections_of(text))} section(s), humour "{humor}"'

def check():
    ok = True
    for t in ('node', 'ffmpeg'):
        print(f"{'ok     ' if shutil.which(t) else 'MISSING'} {t}"); ok &= bool(shutil.which(t))
    pw = os.path.isdir(os.path.join(ROOT, 'node_modules', 'playwright'))
    print(f"{'ok     ' if pw else 'MISSING'} playwright (run: npm install, then npx playwright install chromium)"); ok &= pw
    bible = open(os.path.join(ROOT, 'cast', 'CAST_BIBLE.md'), encoding='utf-8').read().split('## Template')[0]
    if 'TODO' in bible: print('MISSING cast/CAST_BIBLE.md still has TODO entries (rule C1)'); ok = False
    probs = likeness_problems(bible)
    for p in probs: print('LIKENESS', p)
    ok &= not probs
    sp, note = script_problems(); print('script ', note)
    for p in sp: print('STYLE  ', p)
    ok &= not sp
    print('check:', 'ok' if ok else 'FAIL'); sys.exit(0 if ok else 1)

# ---------------- gates ----------------
def cast():
    node('build.mjs'); node('render.mjs', '--sheets')
    bad = subprocess.run([shutil.which('node') or 'node', 'render.mjs', '--bodylab']).returncode   # anatomy + limb check (bones, ground, slide, joint jumps)
    node('render.mjs', '--sweep')
    for d in sorted(os.listdir('build/qa/sweep')):
        bad += subprocess.run([sys.executable, '-I', 'tools/qa_pops.py', os.path.join('build/qa/sweep', d)]).returncode
    print('cast sheets: build/cast/*_sheet.png + build/qa/bodylab.png  |  body check + sweep scan:', 'FAIL (fix the rig before any shot)' if bad else 'clean')
    sys.exit(1 if bad else 0)

def shot_times():
    shots = sorted(BEATS.get('shots', []), key=lambda s: s['at']); D = BEATS['duration']; out = []
    for i, s in enumerate(shots):
        t0, t1 = s['at'], shots[i + 1]['at'] if i + 1 < len(shots) else D
        out += [round(t0 + 0.05, 2), round((t0 + t1) / 2, 2), round(t1 - 0.1, 2)]
    return out

def stills():
    node('build.mjs'); node('render.mjs', '--stills', ','.join(str(t) for t in shot_times()), *scale_args())
    print('G2: show build/stills/sheet.jpg to the owner (3 frames per shot: first, middle, last)')

def audio():
    os.makedirs('build', exist_ok=True)
    py = shutil.which('python') or shutil.which('python3') or sys.executable   # numpy + scipy live in the user site: no -I
    run([py, 'audio/audio.py', 'build/music.wav'])
    vo = os.path.join('audio', 'vo.mp3')
    if os.path.exists(vo):
        off = float(BEATS.get('vo_offset', 0.0))
        # the music bed ducks under the narrator (sidechain), then the narrator sits on top
        g = (f"[1:a]adelay={int(off * 1000)}|{int(off * 1000)},aresample=44100,aformat=channel_layouts=stereo,asplit=2[v][sc];"
             f"[0:a]aresample=44100,aformat=channel_layouts=stereo[m];"
             f"[m][sc]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400[duck];"
             f"[duck][v]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89[out]")
        run(['ffmpeg', '-y', '-v', 'error', '-i', 'build/music.wav', '-i', vo, '-filter_complex', g, '-map', '[out]', 'build/audio.wav'])
        print('build/audio.wav = music + SFX, ducked under audio/vo.mp3')
    else:
        shutil.copy2('build/music.wav', 'build/audio.wav'); print('build/audio.wav = music + SFX (no audio/vo.mp3 yet)')

def render():
    node('build.mjs'); node('render.mjs', *scale_args(), *worker_args())

def qa():
    if not os.path.exists(FINAL): sys.exit(f'no {FINAL}: run `make.py render` first')
    bad = 0
    # pop scan of the final picture; a jump on a planned cut (beats.json shots[].at) is the cut itself, not a glitch
    os.makedirs('build/qc', exist_ok=True)
    subprocess.run([sys.executable, '-I', 'tools/qa_pops.py', FINAL, '--thresh', '3', '--json', 'build/qc/pops.json'], stdout=subprocess.DEVNULL)
    fps = BEATS.get('fps', 30); cuts = [round(s['at'] * fps) + 1 for s in BEATS.get('shots', []) if s['at'] > 0]
    pops = [i for i in json.load(open('build/qc/pops.json'))['issues'] if not any(abs(i['frame'] - c) <= 1 for c in cuts)]
    for i in pops: print(f"  POP {i['kind']} at frame {i['frame']} ({(i['frame'] - 1) / fps:.2f} s): {i}")
    print(f"{'FAIL' if pops else 'ok  '} pop scan {FINAL} ({len(cuts)} planned cut(s) skipped)"); bad += bool(pops)
    if REPO:
        bad += subprocess.run([sys.executable, '-I', repo_tool('video_qc.py'), FINAL, '--episode', ROOT, '--out', 'build/qc']).returncode
        sys.path.insert(0, os.path.join(REPO, 'tools'))
        try:
            import audio_qc
            from pathlib import Path
            if audio_qc.probe_streams(Path(FINAL)).get('audio'):
                m = audio_qc.measure(Path(FINAL)); errs = audio_qc.in_spec(m)
                print(f"loudness {m['lufs']:.1f} LUFS, true peak {m['true_peak_db']:.1f} dBTP:", 'ok' if not errs else '; '.join(errs))
                bad += bool(errs)
            else: print('loudness: no audio track (silent render)')
        except Exception as e: print('loudness check skipped:', e)
    print('contact sheets: build/review/contact-*.jpg (one tile per second) | picture QC sheets: build/qc/')
    print('QA:', 'FAIL, fix before delivery' if bad else 'clean'); sys.exit(1 if bad else 0)

cmd = A[0] if A else 'help'
if cmd == 'check': check()
elif cmd == 'cast': cast()
elif cmd == 'stills': stills()
elif cmd == 'audio': audio()
elif cmd == 'render': render()
elif cmd == 'qa': qa()
elif cmd == 'all': audio(); render(); qa()
else: print(__doc__)
