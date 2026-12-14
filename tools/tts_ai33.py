"""ai33.pro TTS client. Reads AI33_API_KEY from OS environment or root .env / .secrets.env.

Usage:
    python -I tools/tts_ai33.py credits
    python -I tools/tts_ai33.py say <text_file> <out_dir> <name> [--voice ID] [--speed 1.0] [--task ID]
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36"


def env(key: str, default: str | None = None) -> str:
    if os.environ.get(key):
        return os.environ[key].strip()
    for fname in (".env", ".secrets.env"):
        p = ROOT / fname
        if p.exists():
            for line in p.read_text(encoding="utf-8").splitlines():
                s = line.strip()
                if not s or s.startswith("#"):
                    continue
                if s.startswith(key + "="):
                    val = s.split("=", 1)[1].strip().strip('"').strip("'")
                    if val:
                        return val
    if default is not None:
        return default
    sys.exit(f"ERROR: {key} is missing. Set it in OS environment variables or {ROOT / '.env'}")


def api_base() -> str:
    return env("AI33_API_URL", "https://api.ai33.pro").rstrip("/")


def req(method: str, path: str, data=None, headers=None, tries: int = 40):
    api_key = env("AI33_API_KEY")
    for i in range(tries):
        r = urllib.request.Request(
            api_base() + path,
            data=data,
            method=method,
            headers={
                "xi-api-key": api_key,
                "User-Agent": UA,
                "Accept": "application/json",
                **(headers or {}),
            },
        )
        try:
            with urllib.request.urlopen(r, timeout=120) as resp:
                return json.loads(resp.read())
        except urllib.error.HTTPError as e:
            if e.code != 503 or i == tries - 1:
                sys.exit(f"{method} {path} -> {e.code}: {e.read()[:300]!r}")
            time.sleep(5)


def multipart(fields: dict):
    b = "----studioanimated7MA4"
    body = b"".join(
        f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode("utf-8")
        for k, v in fields.items()
    )
    return body + f"--{b}--\r\n".encode("utf-8"), {"Content-Type": f"multipart/form-data; boundary={b}"}


def say(src: str, out_dir: str, name: str, voice_id: str | None = None, speed: str = "1.0", tid: str | None = None):
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    if not tid:
        print("credits before:", req("GET", "/v1/credits").get("credits"))
        text = Path(src).read_text(encoding="utf-8").strip()
        vid = voice_id or env("NARRATOR_VOICE", "elevenlabs_8z82LG47qQ2qjeeQB8lk")
        body, h = multipart({
            "text": text,
            "voice_id": vid,
            "speed": str(speed),
            "with_transcript": "false",
            "file_name": name,
        })
        tid = req("POST", "/v3/text-to-speech", body, h)["task_id"]
        print("task:", tid)
    t0 = time.time()
    while True:
        t = req("GET", f"/v1/task/{tid}")
        if t.get("status") in ("done", "error"):
            break
        if (t.get("metadata") or {}).get("audio_url") and time.time() - t0 > 90:
            break
        time.sleep(3)
    if t.get("status") == "error":
        sys.exit(str(t.get("error_message")))
    (out / f"{name}_task.json").write_text(json.dumps(t, indent=2), encoding="utf-8")
    audio_url = (t.get("metadata") or {}).get("audio_url")
    if audio_url:
        with urllib.request.urlopen(urllib.request.Request(audio_url, headers={"User-Agent": UA}), timeout=180) as r:
            (out / f"{name}.mp3").write_bytes(r.read())
        print("wrote:", out / f"{name}.mp3")
    return t


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "credits":
        print(json.dumps(req("GET", "/v1/credits"), indent=2))
    elif cmd == "say" and len(sys.argv) >= 5:
        say(sys.argv[2], sys.argv[3], sys.argv[4])
    else:
        print(__doc__)
