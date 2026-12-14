"""Full voiceover generation via ai33.pro for an episode folder.

Usage:
    python -I tools/make_vo.py projects/<series>/<episode> --dry     # free word + credit estimate
    python -I tools/make_vo.py projects/<series>/<episode>           # generate missing parts (cached task IDs)
    python -I tools/make_vo.py projects/<series>/<episode> --post    # ffmpeg atempo + silence trim -> audio/parts_post/
    python -I tools/make_vo.py projects/<series>/<episode> --join    # join -> audio/vo.mp3 + template/public/voice.mp3
A Loreline 2.5D project folder (has src/beats.json) works the same way; --join then writes audio/vo.mp3 and
src/15_vo.js (timed narration captions) instead of touching the Remotion template/.
"""
import json
import re
import shutil
import subprocess
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
import audio_qc  # noqa: E402
import tts_ai33  # noqa: E402

GAP = 0.35
PAUSE_DEFAULT = 0.8  # [PAUSE] with no number; keep < mix.json min_gap_s (1.0) so the music bed does not swell on every joke
PAUSE_RE = re.compile(r"\[PAUSE(?:\s+([\d.]+)\s*s?)?\]", re.I)
PER_WORD = 6.2


def load_cfg(vdir: Path) -> dict:
    cf = vdir / "vo_config.json"
    return json.loads(cf.read_text(encoding="utf-8")) if cf.exists() else {}


def spoken_text(text: str, spell_map: dict) -> str:
    # Remove non-spoken [VFX: ...] / [SFX: ...] / [CAM: ...] cues
    text = re.sub(r"\[[^\]]*\]", " ", text)
    # Strip optional "SPEAKER:" labels when rendering single-narrator lines
    text = re.sub(r"^[A-Z][A-Z0-9 _.'-]*:\s+", "", text, flags=re.M)
    for pat, say in spell_map.items():
        text = re.sub(pat, say, text)
    return re.sub(r"\s+", " ", text).strip()


def parse_parts(vdir: Path):
    scripts = list(vdir.glob("script_v*.md"))
    if not scripts:
        sys.exit(f"No script_v*.md found in {vdir}")
    script = max(scripts, key=lambda f: int(re.search(r"v(\d+)", f.name).group(1)))
    out, cur = [], None
    for line in script.read_text(encoding="utf-8").splitlines():
        m = re.match(r"## (\d+)\.\s*(.*)", line)
        if m:
            cur = [int(m.group(1)), m.group(2), []]
            out.append(cur)
        elif cur and not line.lstrip().startswith("#"):
            cur[2].append(line)
    return [(f"{n:02d}", title, "\n".join(lines).strip()) for n, title, lines in out if "\n".join(lines).strip()]


def dur_s(path: Path) -> float:
    res = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        capture_output=True,
        text=True,
    )
    return float(res.stdout.strip() or 0.0)


def run_part(pdir: Path, name: str, text: str, cfg: dict):
    mp3 = pdir / f"{name}.mp3"
    tj = pdir / f"{name}_task.json"
    if mp3.exists():
        return name, "cached"
    voice_id = cfg.get("voice") or tts_ai33.env("NARRATOR_VOICE", "elevenlabs_8z82LG47qQ2qjeeQB8lk")
    speed = str(cfg.get("speed", "1.0"))
    clean = spoken_text(text, cfg.get("spell", {}))
    if tj.exists():
        tid = json.loads(tj.read_text(encoding="utf-8"))["task_id"]
    else:
        body, h = tts_ai33.multipart({
            "text": clean,
            "voice_id": voice_id,
            "speed": speed,
            "with_transcript": "false",
            "file_name": f"{pdir.parents[1].name}_{name}",
        })
        tid = tts_ai33.req("POST", "/v3/text-to-speech", body, h)["task_id"]
        tj.write_text(json.dumps({"task_id": tid}), encoding="utf-8")
    t0 = time.time()
    while True:
        t = tts_ai33.req("GET", f"/v1/task/{tid}")
        url = (t.get("metadata") or {}).get("audio_url")
        if t.get("status") == "error":
            return name, "ERROR " + str(t.get("error_message"))
        if t.get("status") == "done" or (url and time.time() - t0 > 90):
            break
        time.sleep(4)
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": tts_ai33.UA}), timeout=180) as r:
        mp3.write_bytes(r.read())
    tj.write_text(json.dumps(t, indent=2), encoding="utf-8")
    return name, f"ok ({t.get('credit_cost', '?')} credits)"


def pause_marks(text: str) -> list[tuple[int, float]]:
    """[(spoken words before the marker, seconds)] for every [PAUSE] / [PAUSE 1.2] in a section."""
    out = []
    for m in PAUSE_RE.finditer(text):
        before = len(spoken_text(text[:m.start()], {}).split())
        out.append((before, max(0.2, min(3.0, float(m.group(1)) if m.group(1) else PAUSE_DEFAULT))))
    return out


def stretch_pauses(path: Path, text: str) -> list[str]:
    """Hold each [PAUSE] beat: find the TTS breath nearest the marker's word position (on the speech-time
    axis) and lengthen that silence to the requested seconds. Runs AFTER silence-trim + atempo, so the
    comic timing survives post-processing. Returns human-readable notes."""
    marks = pause_marks(text)
    if not marks:
        return []
    total_words = max(1, len(spoken_text(text, {}).split()))
    dur = dur_s(path)
    sil = [(a, b) for a, b in audio_qc.silences(path, -38.0, 0.12) if 0.05 < a and b < dur - 0.05]
    # speech-time axis: wall time minus silences
    def wall_from_speech(ts: float) -> float:
        t, acc = 0.0, 0.0
        for a, b in sil:
            if acc + (a - t) >= ts:
                return t + (ts - acc)
            acc += a - t
            t = b
        return t + (ts - acc)
    speech_total = dur - sum(b - a for a, b in sil)
    inserts, notes, used = [], [], -1
    for wi, secs in marks:
        if wi <= 0 or wi >= total_words:
            notes.append(f"[PAUSE] at word {wi} is at the section edge: section_gap already covers it")
            continue
        target = wall_from_speech(speech_total * wi / total_words)
        cands = [(abs((a + b) / 2 - target), k) for k, (a, b) in enumerate(sil) if k > used and abs((a + b) / 2 - target) < 1.5]
        if not cands:
            notes.append(f"[PAUSE] after word {wi}: no breath in the TTS near {target:.2f}s; end the line with . ! ? or ... before [PAUSE]")
            continue
        _, k = min(cands)
        used = k
        a, b = sil[k]
        extra = secs - (b - a)
        if extra > 0.02:
            inserts.append(((a + b) / 2, extra))
        notes.append(f"[PAUSE {secs:.1f}s] after word {wi}: gap at {a:.2f}s {b - a:.2f}s -> {max(secs, b - a):.2f}s")
    if inserts:
        chains, labels, t0 = [], [], 0.0
        fmt = "aresample=44100,aformat=sample_fmts=fltp:channel_layouts=stereo"
        for i, (at, extra) in enumerate(inserts):
            chains.append(f"[0:a]{fmt},atrim={t0:.4f}:{at:.4f},asetpts=PTS-STARTPTS[a{i}]")
            chains.append(f"anullsrc=r=44100:cl=stereo,atrim=0:{extra:.4f},{fmt}[z{i}]")
            labels += [f"[a{i}]", f"[z{i}]"]
            t0 = at
        chains.append(f"[0:a]{fmt},atrim={t0:.4f},asetpts=PTS-STARTPTS[tail]")
        labels.append("[tail]")
        graph = ";".join(chains) + f";{''.join(labels)}concat=n={len(labels)}:v=0:a=1[out]"
        tmp = path.with_name(f"_{path.stem}_pause.mp3")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(path), "-filter_complex", graph, "-map", "[out]",
                        "-c:a", "libmp3lame", "-b:a", "192k", str(tmp)], check=True)
        tmp.replace(path)
    return notes


def post_process(vdir: Path, cfg: dict):
    pdir = vdir / "audio" / "parts"
    odir = vdir / "audio" / "parts_post"
    odir.mkdir(parents=True, exist_ok=True)
    post = cfg.get("post", {"target_wpm": 195, "max_pause": 0.6, "keep_pause": 0.35})
    target_wpm = float(post.get("target_wpm", 195))
    max_p = float(post.get("max_pause", 0.6))
    keep_p = float(post.get("keep_pause", 0.35))

    for num, _, text in parse_parts(vdir):
        src = pdir / f"{num}.mp3"
        dst = odir / f"{num}.mp3"
        if not src.exists():
            continue
        words = len(spoken_text(text, {}).split())
        d = dur_s(src)
        # 1) shorten pauses longer than max_pause down to keep_pause (ffmpeg >= 5: stop_silence, was leave_silence)
        trimmed = odir / f"_{num}_trim.wav"
        trim_af = f"silenceremove=stop_periods=-1:stop_duration={max_p}:stop_threshold=-38dB:stop_silence={keep_p}"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(src), "-af", trim_af, str(trimmed)], check=True)
        # 2) tempo from the trimmed length, so trimming + speed-up together land on target_wpm (no overshoot)
        dt = dur_s(trimmed)
        cur_wpm = (words / max(dt, 0.1)) * 60.0
        tempo = max(0.85, min(1.35, target_wpm / max(cur_wpm, 1.0)))
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", str(trimmed), "-af", f"atempo={tempo:.3f}", "-c:a", "libmp3lame", "-b:a", "192k", str(dst)],
            check=True,
        )
        trimmed.unlink(missing_ok=True)
        for note in stretch_pauses(dst, text):
            print(f"  {num} {note}")
        out_d = dur_s(dst)
        print(f"post {num}: {d:.1f}s -> trim {dt:.1f}s -> {out_d:.1f}s incl. comic pauses (tempo {tempo:.2f}x, {words / max(out_d, 0.1) * 60:.0f} wpm)")


def join_parts(vdir: Path, cfg: dict | None = None):
    # Silence between script sections. >= mix.json min_gap_s (1.0 s) lets the music bed swell there.
    gap = float(((cfg or {}).get("post") or {}).get("section_gap", GAP))
    post_dir = vdir / "audio" / "parts_post"
    src_dir = post_dir if post_dir.exists() and any(post_dir.glob("*.mp3")) else (vdir / "audio" / "parts")
    files = sorted(src_dir.glob("*.mp3"))
    if not files:
        sys.exit(f"No part MP3s found in {src_dir}")
    # Decode every part and insert real `gap`-second silences with the concat *filter* (the concat demuxer
    # cannot mix the MP3 parts with a WAV gap: it drops the gaps and logs decoder errors).
    out_mp3 = vdir / "audio" / "vo.mp3"
    inputs, chains, labels = [], [], []
    norm = "aresample=44100,aformat=sample_fmts=fltp:channel_layouts=stereo"
    for i, f in enumerate(files):
        inputs += ["-i", str(f)]
        chains.append(f"[{i}:a]{norm}[p{i}]")
        labels.append(f"[p{i}]")
        if i < len(files) - 1:
            chains.append(f"anullsrc=r=44100:cl=stereo,atrim=0:{gap},{norm}[g{i}]")
            labels.append(f"[g{i}]")
    graph = ";".join(chains) + f";{''.join(labels)}concat=n={len(labels)}:v=0:a=1[out]"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", graph, "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "192k", str(out_mp3)],
        check=True,
    )
    expected = sum(dur_s(f) for f in files) + gap * (len(files) - 1)
    got = dur_s(out_mp3)
    if abs(got - expected) > 0.5:
        sys.exit(f"join length {got:.2f}s != expected {expected:.2f}s (parts + gaps); check the part files")
    engine = (vdir / "src" / "beats.json").exists()  # a Loreline 2.5D project (animation skill/loreline25d)
    if engine:
        print(f"joined {len(files)} parts -> {out_mp3} ({dur_s(out_mp3):.2f}s)")
    else:
        pub = ROOT / "template" / "public"
        pub.mkdir(parents=True, exist_ok=True)
        shutil.copy2(out_mp3, pub / "voice.mp3")
        print(f"joined {len(files)} parts -> {out_mp3} ({dur_s(out_mp3):.2f}s) & copied to {pub / 'voice.mp3'}")

    # Keep the non-spoken [SFX:/VFX:/CAM:] cues with approximate VO times so template/src/episodes/<episode>/cues.json
    # can be authored from them (snap each to its exact impact frame there).
    mix = load_json_safe(vdir / "mix.json")
    offset = float(mix.get("vo_offset_s", 0.0))
    starts, t = {}, offset
    for i, f in enumerate(files):
        starts[f.stem] = round(t, 3)
        t += dur_s(f) + (gap if i < len(files) - 1 else 0.0)
    cues = []
    for num, title, text in parse_parts(vdir):
        for kind, body in re.findall(r"\[(SFX|VFX|CAM|FACE)\s*:\s*([^\]]+)\]", text, flags=re.I):
            cues.append({"part": num, "section": title, "kind": kind.upper(), "cue": body.strip(),
                         "approx_t": starts.get(num)})
        for m in re.finditer(r"\[ASIDE(?:\s*:\s*([^\]]*))?\]", text, flags=re.I):
            cues.append({"part": num, "section": title, "kind": "ASIDE", "cue": (m.group(1) or "light beat").strip(),
                         "approx_t": starts.get(num)})
    (vdir / "audio" / "script_cues.json").write_text(json.dumps(cues, indent=2), encoding="utf-8")
    print(f"{len(cues)} script cue(s) -> {vdir / 'audio' / 'script_cues.json'}")

    if engine:
        write_engine_captions(vdir, files, starts, cfg)
        return
    # Lip-sync envelope for the scenes (kit.voiceMouth)
    cfg_v = load_json_safe(vdir / "video.json")
    ep_src = ROOT / "template" / "src" / "episodes" / (cfg_v.get("episode") or vdir.name)
    ep_src.mkdir(parents=True, exist_ok=True)
    rms_out = ep_src / "rms.json"
    subprocess.run([sys.executable, "-I", str(ROOT / "template" / "tools" / "make_rms.py"),
                    str(out_mp3), str(rms_out), "--offset", str(offset)], check=True)


def write_engine_captions(vdir: Path, files: list, starts: dict, cfg: dict):
    """Loreline 2.5D: narration captions timed to the joined VO -> src/15_vo.js (const VO = [{s, e, t}, ...]).
    Each section's sentences share its speech time by word count, skipping the silences (so [PAUSE] gaps stay empty)."""
    by_num = {num: text for num, _, text in parse_parts(vdir)}
    out = []
    for f in files:
        text = by_num.get(f.stem)
        if text is None:
            continue
        spoken = spoken_text(text, cfg.get("spell", {}))
        sents = [x.strip() for x in re.split(r"(?<=[.!?…])\s+", " ".join(spoken.split())) if x.strip()]
        if not sents:
            continue
        total = dur_s(f)
        sil = audio_qc.silences(f, -38.0, 0.18)
        segs, t = [], 0.0
        for a, b in sil:
            if a > t + 0.05:
                segs.append((t, a))
            t = b
        if total > t + 0.05:
            segs.append((t, total))
        speech = sum(b - a for a, b in segs) or total
        segs = segs or [(0.0, total)]

        def wall(x: float) -> float:  # speech-only time -> time inside the part
            acc = 0.0
            for a, b in segs:
                if acc + (b - a) >= x:
                    return a + (x - acc)
                acc += b - a
            return total
        words = [len(x.split()) for x in sents]
        W, cum = sum(words), 0
        for sent, w in zip(sents, words):
            a, cum = cum, cum + w
            s0, s1 = wall(speech * a / W + 1e-3), wall(speech * cum / W)
            out.append({"s": round(starts[f.stem] + s0, 2), "e": round(starts[f.stem] + s1 + 0.25, 2), "t": sent})
    dst = vdir / "src" / "15_vo.js"
    dst.write_text("'use strict';\n// written by tools/make_vo.py --join: narration captions timed to audio/vo.mp3 (do not edit by hand)\n"
                   f"const VO = {json.dumps(out, ensure_ascii=False, indent=1)};\n", encoding="utf-8")
    print(f"{len(out)} caption line(s) -> {dst}")


def load_json_safe(p: Path) -> dict:
    try:
        return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}
    except json.JSONDecodeError:
        return {}


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    vdir = Path(sys.argv[1]).resolve()
    cfg = load_cfg(vdir)
    parts = parse_parts(vdir)
    if "--dry" in sys.argv:
        total_words = sum(len(spoken_text(t, cfg.get("spell", {})).split()) for _, _, t in parts)
        est = int(round(total_words * PER_WORD))
        print(f"parts={len(parts)}  words={total_words}  est_credits=~{est}")
        return
    if "--post" in sys.argv:
        post_process(vdir, cfg)
        return
    if "--join" in sys.argv:
        join_parts(vdir, cfg)
        return
    pdir = vdir / "audio" / "parts"
    pdir.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(max_workers=4) as ex:
        futs = [ex.submit(run_part, pdir, num, text, cfg) for num, _, text in parts]
        for fut in futs:
            print(*fut.result())


if __name__ == "__main__":
    main()
