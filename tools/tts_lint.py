"""TTS lint: find spoken lines a listener can mishear BEFORE spending ai33.pro credits.

Usage:
    python -I tools/tts_lint.py <script.md>
    python -I tools/tts_lint.py --prose <script.md>
"""
import re
import sys

NUM = (
    r"(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|"
    r"seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|\d+)"
)
RULES = [
    (r"\b(for|to|too|won|ate)\b[ ,]+" + NUM + r"\b", "homophone of a number right before a number"),
    (r"\b" + NUM + r"\b[ ,]+\b(too|to|for|won)\b", "number right before a homophone of a number"),
    (r"\b(has|have|had|got|get|gets|want|wants|need|needs|pick) one\b", "'one' used as a pronoun: heard as a number"),
    (r"\b(only|just|every) one\b(?! (of|percent|hundred|thousand|day|night|time|year|week|minute|second))", "bare 'one' can read as a number"),
    (r"\btoo\b", "'too' can be heard as 'two'"),
    (r"\b(won|ate)\b", "homophone of a number (won/one, ate/eight)"),
    (r"\b\d+(\.\d+)?\s*%|\b\d{2,}\b", "digits in a spoken line: write numbers as words"),
]


def lint(path, prose=False):
    text = open(path, encoding="utf-8").read()
    for stop in ("## CAST LIST", "## CAST\n"):
        if stop in text and text.index(stop) > len(text) // 3:
            text = text.split(stop)[0]
    hits = 0
    for ln, line in enumerate(text.split("\n"), 1):
        if prose and line.strip() and not line.lstrip().startswith("#"):
            line = "NARRATOR: " + line.strip()
        m = re.match(r"^([A-Z][A-Z .'()a-z-]*?):\s+(.*)$", line)
        if not m or m.group(1).startswith(("Channel", "Target", "Format")):
            continue
        spoken = re.sub(r"\[[^\]]*\]", " ", m.group(2))
        for pat, why in RULES:
            if re.search(pat, spoken, re.I):
                print(f"{path}:{ln}  [{why}]  {m.group(1)}: {m.group(2)}")
                hits += 1
                break
        else:
            if re.search(r"\b[A-Z]{2,3}\b", spoken):
                print(
                    f"{path}:{ln}  [short ALL-CAPS word may be spelled out by TTS: write in lowercase]  "
                    f"{m.group(1)}: {m.group(2)}"
                )
                hits += 1
    print(f"{hits} risky line(s)")
    return hits


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    args = [a for a in sys.argv[1:] if a != "--prose"]
    if not args:
        sys.exit("Usage: python -I tools/tts_lint.py [--prose] <script.md>")
    sys.exit(1 if lint(args[0], prose="--prose" in sys.argv) else 0)
