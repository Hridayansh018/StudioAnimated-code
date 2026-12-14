"""Universal Stage 10 pipeline: section-by-section Remotion render + per-section audio mix + seamless merge.

Why section-by-section:
  * Prevents Chrome/Remotion timeouts on long 10-25+ minute videos by rendering one story section at a time
    from a single shared bundle.
  * Mixes VO + cue-aligned SFX + per-section mood music bed cleanly for each section (ducked under voice,
    two-pass loudnorm to -14 LUFS / <= -1.0 dBTP), then concatenates all sections losslessly.
  * Cleans up intermediate chunks, bundles, and preview stills once final/<episode>_final.mp4 is verified.

Usage:
    python -I tools/render_sections.py projects/<series>/<episode> --dry
    python -I tools/render_sections.py projects/<series>/<episode> --clean
    python -I tools/render_sections.py projects/<series>/<episode> --only s01 s02
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TEMPLATE = ROOT / "template"
sys.path.insert(0, str(ROOT / "tools"))
import audio_qc  # noqa: E402
import mix_audio  # noqa: E402
import video_qc  # noqa: E402

FPS = 30
SR = 48000
CHROME_WIN = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")


def load_json(p: Path, default=None):
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else default


def discover_sections(ep: Path, src: Path, total_s: float) -> list[dict]:
    """Discover ordered story sections from audio/timing_sNN.json, else SCENE_TAGS, else fixed 120s blocks."""
    timing_files = sorted((ep / "audio").glob("timing_s*.json"))
    raw = []
    if timing_files:
        for tf in timing_files:
            d = load_json(tf, {})
            num = int(d.get("section") or re.search(r"(\d+)", tf.stem).group(1))
            raw.append({
                "key": f"s{num:02d}",
                "title": d.get("title", f"Section {num}"),
                "start": float(d.get("start", 0.0)),
            })
        raw.sort(key=lambda r: r["start"])
    else:
        data_ts = (src / "data.ts").read_text(encoding="utf-8") if (src / "data.ts").exists() else ""
        tags = re.findall(r"\{\s*s:\s*([\d.]+),\s*e:\s*([\d.]+),\s*tag:\s*'([^']+)'", data_ts)
        if tags:
            for idx, (s, _, tag) in enumerate(tags, 1):
                raw.append({"key": f"s{idx:02d}", "title": tag, "start": float(s)})
        else:
            step = 120.0
            t, idx = 0.0, 1
            while t < total_s - 0.1:
                raw.append({"key": f"s{idx:02d}", "title": f"Part {idx}", "start": t})
                t += step
                idx += 1

    total_frames = max(1, round(total_s * FPS))
    starts = [0] + [min(total_frames - 1, max(0, round(r["start"] * FPS))) for r in raw[1:]]
    out = []
    for i, r in enumerate(raw):
        sf = starts[i]
        ef = (starts[i + 1] - 1) if i + 1 < len(raw) else (total_frames - 1)
        if ef < sf:
            continue
        out.append({
            "key": r["key"],
            "title": r["title"],
            "start_frame": sf,
            "end_frame": ef,
            "frames": ef - sf + 1,
            "t0": sf / FPS,
            "t1": (ef + 1) / FPS,
        })
    return out


def ensure_bundle(bundle_dir: Path, force: bool = False) -> None:
    if bundle_dir.exists() and (bundle_dir / "index.html").exists() and not force:
        return
    if bundle_dir.exists():
        shutil.rmtree(bundle_dir, ignore_errors=True)
    bundle_dir.parent.mkdir(parents=True, exist_ok=True)
    cmd = "npx remotion bundle src/index.ts --out-dir " + f'"{bundle_dir}"'
    subprocess.run(cmd, cwd=str(TEMPLATE), shell=True, check=True)


def render_section_video(bundle_dir: Path, comp_id: str, out_mp4: Path, start_f: int, end_f: int, concurrency: int) -> None:
    browser = str(CHROME_WIN) if CHROME_WIN.exists() else ""
    extra = f'--browser-executable="{browser}"' if browser else ""
    cmd = (
        f'npx remotion render "{bundle_dir}" {comp_id} "{out_mp4}" '
        f'--codec h264 --crf 20 --frames={start_f}-{end_f} --concurrency={concurrency} --muted {extra}'
    )
    subprocess.run(cmd, cwd=str(TEMPLATE), shell=True, check=True)


def mix_section(
    sec: dict,
    vid_mp4: Path,
    work_dir: Path,
    ep: Path,
    cfg: dict,
    mix: dict,
    cues: list[dict],
    vo: Path,
    allow_synth: bool,
) -> tuple[Path, dict]:
    """Slice VO + section SFX + section music bed -> 2-pass loudnorm -> muxed secNN_mixed.mp4."""
    key = sec["key"]
    vid_dur = audio_qc.duration_s(vid_mp4)
    t0 = sec["t0"]
    t1 = t0 + vid_dur

    vo_offset = float(mix.get("vo_offset_s", 0.0))
    vo_gain = float(mix.get("vo_trim_db", 0.0))
    sfx_map = mix.get("sfx_map", {})
    sfx_trim = float(mix.get("sfx_trim_db", -4.5))
    duck_db = float(mix.get("duck_db", -16.0))
    min_gap = float(mix.get("min_gap_s", 1.0))
    ramp = float(mix.get("duck_ramp_s", 0.35))
    music_gain = float(mix.get("music_trim_db", -10.5))
    target = float(mix.get("target_lufs", -14.0))
    max_tp = float(mix.get("true_peak_db", -1.0))

    fmt = f"aresample={SR},aformat=sample_fmts=fltp:channel_layouts=stereo"

    # 1. Exact frame-aligned VO slice for [t0, t1]
    vo_slice = work_dir / f"{key}_vo.wav"
    vo_start_in_src = t0 - vo_offset
    vo_src_dur = audio_qc.duration_s(vo) if vo.exists() else 0.0
    if not vo.exists() or vo_start_in_src >= vo_src_dur:
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=stereo",
             "-t", f"{vid_dur:.6f}", "-c:a", "pcm_f32le", str(vo_slice)],
            check=True,
        )
    else:
        lead_pad = max(0.0, -vo_start_in_src)
        trim_s = max(0.0, vo_start_in_src)
        trim_d = max(0.01, vid_dur - lead_pad)
        pad_ms = int(round(lead_pad * 1000))
        af = (
            f"[0:a]{fmt},atrim=start={trim_s:.6f}:duration={trim_d:.6f},"
            f"asetpts=PTS-STARTPTS,volume={vo_gain}dB,adelay={pad_ms}|{pad_ms},apad,atrim=0:{vid_dur:.6f}[vo]"
        )
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", str(vo), "-filter_complex", af, "-map", "[vo]",
             "-ar", str(SR), "-c:a", "pcm_f32le", str(vo_slice)],
            check=True,
        )

    # 2. VO silence detection inside this section for music swell/duck
    gaps = audio_qc.silences(vo_slice, float(mix.get("vo_silence_db", -40.0)), min_gap)
    wins = [(max(0.0, a), min(vid_dur, b)) for a, b in gaps if (min(vid_dur, b) - max(0.0, a)) >= min_gap]

    # 3. Music bed (section_music override -> default mix.music)
    sec_music = (mix.get("section_music") or {}).get(key)
    music_cfg = sec_music if sec_music is not None else (mix.get("music") or {})
    music_rel = music_cfg.get("file") if isinstance(music_cfg, dict) else music_cfg
    music = mix_audio.resolve(ep, cfg, music_rel) if music_rel else None
    if music and not music.exists():
        sys.exit(f"Section {key}: music file not found: {music}")
    if music and mix_audio.is_synthetic(music) and not allow_synth:
        sys.exit(f"Section {key}: music '{music.name}' is synthetic placeholder")

    # 4. SFX belonging to [t0, t1)
    placed = []
    for c in cues:
        sfx_key = c["sfx"]
        ent = sfx_map.get(sfx_key)
        if ent is None:
            sys.exit(f"cue '{c['id']}' @ {c['t']:.3f}s needs sfx_map['{sfx_key}']")
        if ent.get("skip"):
            continue
        f = mix_audio.resolve(ep, cfg, ent["file"])
        if not f.exists():
            sys.exit(f"sfx '{sfx_key}' file missing: {f}")
        if mix_audio.is_synthetic(f) and not allow_synth:
            sys.exit(f"sfx '{sfx_key}' is synthetic placeholder ({f.name})")
        t_global = float(c["t"]) - float(ent.get("pre_s", 0.0))
        if t0 - 0.05 <= t_global < t1 - 0.02:
            t_local = max(0.0, t_global - t0)
            gain = sfx_trim + float(ent.get("gain_db", 0.0)) + float(c.get("gain_db", 0.0))
            placed.append({"id": c["id"], "t": round(t_local, 4), "file": f, "gain_db": round(gain, 2)})

    # 5. Build section premix filter graph
    inputs, chains, labels = ["-i", str(vo_slice)], [f"[0:a]{fmt}[vo]"], ["[vo]"]
    idx = 1
    if music:
        inputs += ["-stream_loop", "-1", "-i", str(music)]
        fi = float(music_cfg.get("fade_in_s", 1.2)) if isinstance(music_cfg, dict) else 1.2
        fo = float(music_cfg.get("fade_out_s", 1.5)) if isinstance(music_cfg, dict) else 1.5
        st_out = max(0.0, vid_dur - fo)
        chains.append(
            f"[{idx}:a]{fmt},atrim=0:{vid_dur:.6f},asetpts=N/SR/TB,volume={music_gain}dB,"
            f"volume='{mix_audio.duck_expr(wins, duck_db, ramp)}':eval=frame,"
            f"afade=t=in:d={fi},afade=t=out:st={st_out:.6f}:d={fo}[mu]"
        )
        labels.append("[mu]")
        idx += 1

    for k, p in enumerate(placed):
        inputs += ["-i", str(p["file"])]
        ms = int(round(p["t"] * 1000))
        chains.append(f"[{idx}:a]{fmt},volume={p['gain_db']}dB,adelay={ms}|{ms}[s{k}]")
        labels.append(f"[s{k}]")
        idx += 1

    chains.append(
        f"{''.join(labels)}amix=inputs={len(labels)}:normalize=0:duration=longest,"
        f"atrim=0:{vid_dur:.6f},asetpts=N/SR/TB[pre]"
    )
    graph = work_dir / f"{key}_graph.txt"
    graph.write_text(";\n".join(chains), encoding="utf-8")

    premix = work_dir / f"{key}_premix.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", *inputs, "-/filter_complex", str(graph), "-map", "[pre]",
         "-ar", str(SR), "-c:a", "pcm_f32le", str(premix)],
        check=True,
    )

    # 6. Two-pass loudnorm per section + mux with secNN_vid.mp4
    tp_aim = max_tp - 0.6
    m1 = audio_qc.measure(premix, target, tp_aim)
    ln = (
        f"loudnorm=I={target}:TP={tp_aim}:LRA=11:measured_I={m1['lufs']}:measured_TP={m1['true_peak_db']}:"
        f"measured_LRA={m1['lra']}:measured_thresh={m1['thresh']}:offset={m1['offset']}:linear=true"
    )
    sec_wav = work_dir / f"{key}_mix.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(premix), "-af", ln, "-ar", str(SR), "-c:a", "pcm_s24le", str(sec_wav)],
        check=True,
    )
    premix.unlink(missing_ok=True)
    vo_slice.unlink(missing_ok=True)

    sec_mixed = work_dir / f"{key}_mixed.mp4"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(vid_mp4), "-i", str(sec_wav),
         "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
         "-ar", str(SR), "-movflags", "+faststart", "-shortest", str(sec_mixed)],
        check=True,
    )
    m2 = audio_qc.measure(sec_mixed, target, max_tp)
    return sec_mixed, {
        "section": key,
        "frames": f"{sec['start_frame']}-{sec['end_frame']}",
        "duration_s": round(vid_dur, 3),
        "music": music.name if music else None,
        "sfx_count": len(placed),
        "loudness": m2,
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("episode", help="projects/<series>/<episode>")
    ap.add_argument("--dry", action="store_true", help="Print section plan only")
    ap.add_argument("--force", action="store_true", help="Re-bundle and re-render all sections even if cached")
    ap.add_argument("--only", nargs="*", help="Only render/mix specified sections (e.g. s01 s02); still merges all if complete")
    ap.add_argument("--concurrency", type=int, default=8)
    ap.add_argument("--allow-synth", action="store_true")
    ap.add_argument("--clean", action="store_true", help="Delete intermediate section/stills/bundle files after verified merge")
    args = ap.parse_args()

    ep = Path(args.episode).resolve()
    cfg = load_json(ep / "video.json")
    if not cfg:
        sys.exit(f"Missing {ep / 'video.json'}")
    name = cfg.get("episode") or ep.name
    src = mix_audio.episode_src(cfg, ep)
    total_s = mix_audio.total_from_data_ts(src)
    sections = discover_sections(ep, src, total_s)

    mix = load_json(ep / "mix.json", {})
    video_only = bool(cfg.get("video_only", False))
    vo = mix_audio.resolve(ep, cfg, mix.get("vo_file", "audio/vo.mp3"))
    cue_doc = load_json(src / "cues.json", {"cues": []})
    cues = mix_audio.expand_cues(cue_doc.get("cues", []), total_s) + [
        {**c, "id": c.get("id", "extra")} for c in mix.get("extra_sfx", [])
    ]

    print(f"Episode: {name} | total={total_s:.2f}s ({round(total_s * FPS)} frames) | sections={len(sections)} | video_only={video_only}")
    for s in sections:
        sec_m = ((mix.get("section_music") or {}).get(s["key"]) or mix.get("music") or {})
        mfile = sec_m.get("file") if isinstance(sec_m, dict) else sec_m
        cnt = sum(1 for c in cues if s["t0"] <= c["t"] < s["t1"])
        print(f"  {s['key']}: frames {s['start_frame']}-{s['end_frame']} ({s['t0']:.2f}-{s['t1']:.2f}s, {s['t1']-s['t0']:.2f}s) | sfx={cnt} | music={mfile or 'none'} | {s['title']}")

    if args.dry:
        print("\n--dry: section plan OK.")
        return

    work_dir = TEMPLATE / "out" / "_sections" / name
    work_dir.mkdir(parents=True, exist_ok=True)
    bundle_dir = work_dir / "bundle"
    ensure_bundle(bundle_dir, force=args.force)

    want = set(args.only) if args.only else {s["key"] for s in sections}
    reports = []
    mixed_files = []
    qc_plan, qc_cfg = video_qc.episode_plan(ep)
    qc_errors = []
    qc_root = ep / "final" / "qc"

    for s in sections:
        key = s["key"]
        vid_mp4 = work_dir / f"{key}_vid.mp4"
        mixed_mp4 = work_dir / f"{key}_mixed.mp4" if not video_only else vid_mp4

        if key in want or not mixed_mp4.exists():
            if args.force or not vid_mp4.exists():
                print(f"\n=== Rendering {key} ({s['start_frame']}-{s['end_frame']}) ===")
                render_section_video(bundle_dir, "StoryVideo", vid_mp4, s["start_frame"], s["end_frame"], args.concurrency)
            else:
                print(f"\n=== Reusing {key}_vid.mp4 ===")

            print(f"=== Picture QC {key} ===")
            sec_plan = video_qc.window_plan(qc_plan, s["t0"], s["t1"]) if qc_plan else None
            vq = video_qc.analyze(vid_mp4, sec_plan, qc_cfg, qc_root / key, check_open=s["start_frame"] == 0, label=key)
            (qc_root / key / "report.json").write_text(json.dumps(vq, indent=2), encoding="utf-8")
            print("  " + video_qc.summary_line(vq))
            for e in vq["errors"]:
                print("    FAIL", e)
            for wmsg in vq["warnings"]:
                print("    WARN", wmsg)
            qc_errors += [f"video_qc {e}" for e in vq["errors"]]
            vq_brief = {k: vq[k] for k in ("pass", "errors", "warnings", "cuts", "freezes", "sheets")}

            if video_only:
                reports.append({"section": key, "frames": f"{s['start_frame']}-{s['end_frame']}", "video_only": True, "video_qc": vq_brief})
            else:
                print(f"=== Mixing {key} (VO + SFX + BG music) ===")
                mixed_mp4, rep = mix_section(s, vid_mp4, work_dir, ep, cfg, mix, cues, vo, args.allow_synth)
                rep["video_qc"] = vq_brief
                reports.append(rep)
                print(f"  {key} mixed: {rep['loudness']['lufs']:.2f} LUFS, TP {rep['loudness']['true_peak_db']:.2f} dBTP, sfx={rep['sfx_count']}, music={rep['music']}")
        mixed_files.append(mixed_mp4)

    if any(not p.exists() for p in mixed_files):
        print("\nPartial render done (--only); skipping full merge until all sections exist.")
        return

    final_dir = ep / "final"
    final_dir.mkdir(exist_ok=True)
    out_mp4 = final_dir / (f"{name}.mp4" if video_only else f"{name}_final.mp4")

    concat_txt = work_dir / "concat.txt"
    concat_txt.write_text("\n".join(f"file '{p.as_posix()}'" for p in mixed_files) + "\n", encoding="utf-8")

    print(f"\n=== Merging {len(mixed_files)} sections -> {out_mp4} ===")
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(concat_txt),
         "-c", "copy", "-movflags", "+faststart", str(out_mp4)],
        check=True,
    )

    errs = []
    master_qc = {}
    if not video_only:
        target = float(mix.get("target_lufs", -14.0))
        max_tp = float(mix.get("true_peak_db", -1.0))
        master_qc = audio_qc.measure(out_mp4, target, max_tp)
        errs = audio_qc.in_spec(master_qc, target, 1.0, max_tp)
        print(f"Final merged audio: {master_qc['lufs']:.2f} LUFS, TP {master_qc['true_peak_db']:.2f} dBTP")
    errs += qc_errors

    report = {
        "mode": "section_by_section_merge",
        "episode": name,
        "sections": reports,
        "muxed": {"file": str(out_mp4), **master_qc} if master_qc else {"file": str(out_mp4)},
        "errors": errs,
    }
    (final_dir / "mix_report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")

    if errs:
        print("OUT OF SPEC:")
        for e in errs:
            print("  -", e)
        sys.exit(1)

    if args.clean:
        print("\n=== Cleaning temporary section artifacts ===")
        shutil.rmtree(work_dir, ignore_errors=True)
        shutil.rmtree(ep / "stills_qa", ignore_errors=True)
        print(f"Cleaned {work_dir} and temporary stills.")


if __name__ == "__main__":
    main()
