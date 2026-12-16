#!/usr/bin/env python3
"""Blender 2.5D build driver (one engine for every story).

Commands run from the project folder:
    python -I tools/make.py check    # strict style, lighting, cast bible, canon likeness, and script checks
    python -I tools/make.py export   # run Blender rig.py + export.py -> web/assets/scene.glb & camera.json
    python -I tools/make.py cast     # G1: export + build/cast_turnaround.png + build/bodycheck.jpg
    python -I tools/make.py stills   # G2: render shot stills + build/stills.jpg contact sheet
    python -I tools/make.py audio    # synth audio/audio.py + mix VO (if present) -> -14 LUFS / -1 dBTP
    python -I tools/make.py render   # full frame render + audio mix -> out/<project>.mp4
    python -I tools/make.py qa       # G3: qa_pops.py + video_qc.py + audio_qc.py
    python -I tools/make.py all      # check -> cast -> stills -> render -> qa
"""
import glob, json, os, re, shutil, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
REPO = os.path.dirname(os.path.dirname(ROOT))
BLENDER_SCRIPTS = os.path.join(ROOT, 'blender')
WEB = os.path.join(ROOT, 'web')
ASSETS = os.path.join(WEB, 'assets')
BUILD = os.path.join(ROOT, 'build')
OUT = os.path.join(ROOT, 'out')

IMG_EXT = ('.png', '.jpg', '.jpeg', '.webp', '.gif', '.bmp', '.tga', '.psd')
PAUSE_RE = re.compile(r'\[PAUSE(?:\s+[^\]]*)?\]', re.I)
ASIDE_RE = re.compile(r'\[ASIDE(?:\s*:[^\]]*)?\]', re.I)


def die(msg):
    sys.exit(f'FAIL: {msg}')


def run(cmd, cwd=ROOT, check=True):
    r = subprocess.run(cmd, cwd=cwd)
    if check and r.returncode != 0:
        sys.exit(r.returncode)
    return r.returncode


def find_blender():
    b = shutil.which('blender')
    if b:
        return b
    for pat in (
        r'C:\Program Files\Blender Foundation\Blender*\blender.exe',
        r'C:\Program Files (x86)\Blender Foundation\Blender*\blender.exe',
        '/Applications/Blender.app/Contents/MacOS/Blender',
    ):
        matches = sorted(glob.glob(pat), reverse=True)
        if matches:
            return matches[0]
    die('Blender executable not found on PATH or standard install locations')


def find_beats_path():
    for rel in ('beats.json', os.path.join('src', 'beats.json')):
        p = os.path.join(ROOT, rel)
        if os.path.exists(p):
            return p
    die('beats.json not found in project root')


def load_beats():
    with open(find_beats_path(), encoding='utf-8') as f:
        return json.load(f)


def check_cast_bible():
    cb_path = os.path.join(ROOT, 'cast', 'CAST_BIBLE.md')
    if not os.path.exists(cb_path):
        return ['missing cast/CAST_BIBLE.md']
    txt = open(cb_path, encoding='utf-8').read()
    entries, cur = {}, None
    for line in txt.splitlines():
        if line.startswith('## '):
            cur = entries.setdefault(line[3:].strip(), {})
        elif cur is not None and line.startswith('|') and not line.startswith(('| Field', '|---')):
            cells = [c.strip() for c in re.split(r'(?<!\\)\|', line.strip().strip('|'))]
            if len(cells) >= 2:
                cur[cells[0].lower()] = cells[1]
    entries = {k: v for k, v in entries.items() if v}
    if not entries:
        return ['cast/CAST_BIBLE.md has no character tables']

    probs = []
    row = lambda e, k: next((v for kk, v in e.items() if kk.startswith(k)), '')
    refs_dir = os.path.join(ROOT, 'cast', 'refs')
    refs = [f for f in os.listdir(refs_dir) if f.lower().endswith(IMG_EXT)] if os.path.isdir(refs_dir) else []
    canon_names = []
    for name, e in entries.items():
        if 'TODO' in ' '.join(e.values()):
            probs.append(f'{name}: TODO left in cast/CAST_BIBLE.md')
        src = row(e, 'source').lower()
        if not src:
            probs.append(f'{name}: missing Source (original or canon: ...)')
        elif src.startswith('canon'):
            canon_names.append(name)
            traits = [t.strip() for t in row(e, 'distinguishing').split(',') if t.strip() and t.strip().upper() != 'N/A']
            if len(traits) < 5:
                probs.append(f'{name}: canon entry needs >= 5 distinguishing traits ({len(traits)} found)')
        if len(row(e, 'looks')) < 20:
            probs.append(f'{name}: Looks description too short')
    if canon_names and not refs:
        probs.append(f'canon cast ({", ".join(canon_names)}) requires >= 1 reference image in cast/refs/')

    for sub in ('blender', 'web'):
        sdir = os.path.join(ROOT, sub)
        if not os.path.isdir(sdir):
            continue
        for dp, dns, fns in os.walk(sdir):
            dns[:] = [d for d in dns if d != 'node_modules']
            for fn in fns:
                if fn.lower().endswith(IMG_EXT):
                    probs.append(f'banned raster texture/image in code directory: {os.path.relpath(os.path.join(dp, fn), ROOT)}')
    return probs


def check_blender_style():
    probs = []
    for req in ('char_kit.py', 'rig.py', 'export.py'):
        if not os.path.exists(os.path.join(BLENDER_SCRIPTS, req)):
            probs.append(f'missing blender/{req}')
    if probs:
        return probs

    rig_txt = open(os.path.join(BLENDER_SCRIPTS, 'rig.py'), encoding='utf-8').read()
    kit_txt = open(os.path.join(BLENDER_SCRIPTS, 'char_kit.py'), encoding='utf-8').read()
    if 'import char_kit' not in rig_txt:
        probs.append('blender/rig.py must import char_kit')
    for fn in ('make_human_armature', 'build_torso_garment', 'build_arms_and_hands', 'build_legs_and_straps', 'build_head_and_hair'):
        if fn not in rig_txt:
            probs.append(f'blender/rig.py must call char_kit.{fn}')
    for token in ('SEAM_IDX', 'under-jaw', 'fold_style'):
        if token not in kit_txt:
            probs.append(f'blender/char_kit.py missing perfected style token: {token}')
    return probs


def check_cel_lighting():
    probs = []
    idx_path = os.path.join(WEB, 'index.html')
    cel_path = os.path.join(WEB, 'kit', '09_cel3d.js')
    for p in (idx_path, cel_path, os.path.join(WEB, 'cast.js')):
        if not os.path.exists(p):
            probs.append(f'missing {os.path.relpath(p, ROOT)}')
    if probs:
        return probs

    idx_txt = open(idx_path, encoding='utf-8').read()
    cel_txt = open(cel_path, encoding='utf-8').read()
    combined = idx_txt + '\n' + cel_txt

    if 'shadowMap.enabled = true' not in combined or 'PCFSoftShadowMap' not in combined:
        probs.append('Rule L3: shadowMap.enabled = true and PCFSoftShadowMap required in web/')
    if 'uDeep' not in combined or 'uRim' not in combined:
        probs.append('Rule L4: two-step + deep occlusion + rim cel shader required in web/kit/09_cel3d.js')
    if '07_body.js' in idx_txt or 'loreline25d' in idx_txt:
        probs.append('Rule L1: banned legacy 2D body engine reference in web/index.html')

    for m in re.finditer(r'AmbientLight\([^,]+,\s*([0-9.]+)\s*(?:\*\s*Math\.PI)?', combined):
        val = float(m.group(1))
        has_pi = 'Math.PI' in m.group(0)
        eff = val if has_pi else val / 3.14159265
        if eff > 0.35:
            probs.append(f'Rule L3: AmbientLight intensity factor {eff:.2f}*PI exceeds 0.35*PI ceiling (causes flat paper look)')
    return probs


def check_script(beats):
    sp = os.path.join(ROOT, 'script_v1.md')
    if not os.path.exists(sp):
        return ['missing script_v1.md']
    txt = open(sp, encoding='utf-8').read()
    humor = ((beats.get('tone') or {}).get('humor') or 'light').lower()
    if humor == 'none':
        return []
    secs = [(m.group(1), m.group(0)) for m in re.finditer(r'^## (\d+)\.\s+.*?(?=^## \d+\.|\Z)', txt, re.M | re.S)]
    if not secs:
        return ['script_v1.md has no "## N. Title" sections']
    probs = []
    for num, body in secs:
        words = len([w for w in re.sub(r'\[[^\]]*\]', ' ', body).split() if not w.startswith('#')])
        n_p, n_a = len(PAUSE_RE.findall(body)), len(ASIDE_RE.findall(body))
        if n_a < 1:
            probs.append(f'script section {num}: missing [ASIDE] light beat')
        elif words > 220 and n_a < words // 180:
            probs.append(f'script section {num}: {n_a} [ASIDE] for {words} words (aim ~1 per 100-140 words)')
        if n_p < 1:
            probs.append(f'script section {num}: missing [PAUSE] beat')
        elif n_p > max(2, words // 25):
            probs.append(f'script section {num}: {n_p} [PAUSE] in {words} words drags')
    return probs


def cmd_check():
    beats = load_beats()
    probs = []
    probs += check_cast_bible()
    probs += check_blender_style()
    probs += check_cel_lighting()
    probs += check_script(beats)
    if probs:
        for p in probs:
            print(' ', p)
        die(f'{len(probs)} check error(s)')
    print('ok  check passed (cast, blender25d style, cel lighting, script)')


def needs_export():
    glb = os.path.join(ASSETS, 'scene.glb')
    cam = os.path.join(ASSETS, 'camera.json')
    if not (os.path.exists(glb) and os.path.exists(cam)):
        return True
    out_t = min(os.path.getmtime(glb), os.path.getmtime(cam))
    for fn in ('char_kit.py', 'rig.py', 'export.py'):
        p = os.path.join(BLENDER_SCRIPTS, fn)
        if os.path.exists(p) and os.path.getmtime(p) > out_t:
            return True
    return False


def ensure_exported(force=False):
    if not force and not needs_export():
        print('ok  scene.glb and camera.json up to date')
        return
    os.makedirs(BUILD, exist_ok=True)
    os.makedirs(ASSETS, exist_ok=True)
    blender = find_blender()
    run([blender, '-b', '--factory-startup', '--python-exit-code', '1', '-P', os.path.join(BLENDER_SCRIPTS, 'export.py'), '--', '--out', ASSETS])


def cmd_cast():
    cmd_check()
    ensure_exported()
    os.makedirs(BUILD, exist_ok=True)
    run(['node', os.path.join(WEB, 'render.mjs'), '--turnaround', '--out', os.path.join(BUILD, 'cast_turnaround.png')])
    run(['node', os.path.join(WEB, 'bodycheck.mjs'), '1'])
    print('ok  G1 sheets ready -> build/cast_turnaround.png & build/bodycheck.jpg (inspect both before owner approval)')


def cmd_stills():
    cmd_check()
    ensure_exported()
    beats = load_beats()
    fps = int(beats.get('fps', 30))
    total = max(1, int(round(float(beats.get('duration', 10)) * fps)))
    picks = []
    for sh in beats.get('shots', []):
        f = max(1, min(total, int(round(float(sh['at']) * fps)) + 10))
        picks.append(f)
    if not picks:
        picks = [1, max(1, total // 2), total]
    picks = sorted(set(picks))[:8]
    stills_dir = os.path.join(BUILD, 'stills')
    os.makedirs(stills_dir, exist_ok=True)
    run(['node', os.path.join(WEB, 'render.mjs'), '--frames', ','.join(str(f) for f in picks), '--ext', 'jpg', '--out', stills_dir])
    sheet = os.path.join(BUILD, 'stills.jpg')
    files = sorted(glob.glob(os.path.join(stills_dir, 'f_*.jpg')))
    if files:
        cols = min(len(files), 3)
        rows = (len(files) + cols - 1) // cols
        inputs = []
        for f in files:
            inputs += ['-i', f]
        fc = 'scale=1280:-2' if len(files) == 1 else f'concat=n={len(files)}:v=1:a=0,tile={cols}x{rows},scale=1920:-2'
        run(['ffmpeg', '-y', '-v', 'error', *inputs, '-filter_complex', fc, sheet])
        print(f'ok  G2 stills ready -> {sheet} ({len(files)} frame(s))')


def cmd_audio():
    os.makedirs(BUILD, exist_ok=True)
    audio_py = os.path.join(ROOT, 'audio', 'audio.py')
    music_wav = os.path.join(BUILD, 'music.wav')
    vo_mp3 = os.path.join(ROOT, 'audio', 'vo.mp3')
    out_wav = os.path.join(BUILD, 'audio.wav')

    has_music = os.path.exists(audio_py)
    if has_music:
        run([sys.executable, audio_py, music_wav])

    has_vo = os.path.exists(vo_mp3)
    if has_music and has_vo:
        mixed = os.path.join(BUILD, 'mixed_raw.wav')
        run([
            'ffmpeg', '-y', '-v', 'error', '-i', music_wav, '-i', vo_mp3,
            '-filter_complex', '[0:a]volume=0.85[m];[1:a]asplit=2[vo1][vo2];[m][vo1]sidechaincompress=threshold=0.03:ratio=4:attack=40:release=300[md];[md][vo2]amix=inputs=2:duration=longest[out]',
            '-map', '[out]', mixed,
        ])
    elif has_vo:
        mixed = vo_mp3
    elif has_music:
        mixed = music_wav
    else:
        print('skip audio (no audio/audio.py and no audio/vo.mp3)')
        return None

    run([
        'ffmpeg', '-y', '-v', 'error', '-i', mixed,
        '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11',
        '-ar', '44100', '-ac', '2', out_wav,
    ])
    print(f'ok  audio mixed (-14 LUFS / <= -1.0 dBTP) -> {out_wav}')
    return out_wav


def cmd_render():
    cmd_check()
    ensure_exported()
    beats = load_beats()
    fps = int(beats.get('fps', 30))
    frames_dir = os.path.join(BUILD, 'frames')
    shutil.rmtree(frames_dir, ignore_errors=True)
    os.makedirs(frames_dir, exist_ok=True)
    run(['node', os.path.join(WEB, 'render.mjs'), '--ext', 'png', '--out', frames_dir])

    wav = cmd_audio()
    os.makedirs(OUT, exist_ok=True)
    slug = os.path.basename(ROOT)
    mp4 = os.path.join(OUT, f'{slug}.mp4')
    cmd = ['ffmpeg', '-y', '-v', 'error', '-framerate', str(fps), '-i', os.path.join(frames_dir, 'f_%04d.png')]
    if wav and os.path.exists(wav):
        cmd += ['-i', wav, '-c:a', 'aac', '-b:a', '192k', '-shortest']
    else:
        cmd += ['-an']
    cmd += ['-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', mp4]
    run(cmd)
    print(f'ok  rendered -> {mp4}')


def cmd_qa():
    slug = os.path.basename(ROOT)
    mp4 = os.path.join(OUT, f'{slug}.mp4')
    if not os.path.exists(mp4):
        die(f'missing rendered video: {mp4}')
    os.makedirs(os.path.join(BUILD, 'qc'), exist_ok=True)
    run([sys.executable, '-I', os.path.join(HERE, 'qa_pops.py'), mp4, '--beats', find_beats_path(), '--json', os.path.join(BUILD, 'qc', 'pops.json')])

    vqc = os.path.join(REPO, 'tools', 'video_qc.py')
    if os.path.exists(vqc):
        run([sys.executable, '-I', vqc, mp4, '--episode', ROOT, '--out', os.path.join(BUILD, 'qc')])

    wav = os.path.join(BUILD, 'audio.wav')
    aqc = os.path.join(REPO, 'tools', 'audio_qc.py')
    if os.path.exists(wav) and os.path.exists(aqc):
        from pathlib import Path as _P
        sys.path.insert(0, os.path.join(REPO, 'tools'))
        import audio_qc as _aqc
        m = _aqc.measure(_P(wav))
        errs = _aqc.in_spec(m)
        print(f"ok  audio_qc: {m['lufs']:.1f} LUFS, {m['true_peak_db']:.1f} dBTP")
        if errs:
            die('; '.join(errs))
    print('ok  G3 QA clean')


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'check'
    force = '--force' in sys.argv
    if cmd == 'check':
        cmd_check()
    elif cmd == 'export':
        cmd_check()
        ensure_exported(force=True if force or len(sys.argv) > 1 else False)
    elif cmd == 'cast':
        cmd_cast()
    elif cmd == 'stills':
        cmd_stills()
    elif cmd == 'audio':
        cmd_audio()
    elif cmd == 'render':
        cmd_render()
    elif cmd == 'qa':
        cmd_qa()
    elif cmd == 'all':
        cmd_cast()
        cmd_stills()
        cmd_render()
        cmd_qa()
    else:
        print(__doc__)
        sys.exit(2)


if __name__ == '__main__':
    main()
