import os, io, base64, json
from PIL import Image

PROJ = r"D:\StudioAnimated-code\projects\leon-borninlore-sample5-cinematic"
ART = r"C:\Users\hrida\.gemini\antigravity\brain\b1b8ea2c-9dee-422a-9f8f-0b498a497c37"

SOURCES = [
    r"d:\StudioAnimated-code\animation skill\leon-borninlore-benchmark\samples\05_ai_design_leon.png",
    os.path.join(ART, "shot_02_rpd_gates_rainy_night_1797155201279.jpg"),
    os.path.join(ART, "leon_rpd_main_hall_discovery_v2_1797155220514.jpg"),
    os.path.join(ART, "shot4_west_corridor_licker_ambush_v3_1797155302196.jpg"),
    os.path.join(ART, "shot5_leon_undead_horde_stand_v2_1797155265989.jpg"),
    os.path.join(ART, "shot6_leon_dawn_outro_1797155220735.jpg"),
]

# Also save copies in project assets/ folder for easy reference
ASSETS_DIR = os.path.join(PROJ, "assets")
os.makedirs(ASSETS_DIR, exist_ok=True)

data_uris = []
for idx, src in enumerate(SOURCES, 1):
    im = Image.open(src).convert("RGB").resize((1920, 1080), Image.LANCZOS)
    im.save(os.path.join(ASSETS_DIR, f"plate_0{idx}.jpg"), quality=93)
    buf = io.BytesIO()
    im.save(buf, format="JPEG", quality=90, optimize=True)
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    data_uris.append("data:image/jpeg;base64," + b64)
    print(f"Packed plate 0{idx}: {len(b64)//1024} KB from {os.path.basename(src)}")

js = (
    "// Embedded @Borninlore Sample 5 plates (1920x1080)\n"
    f"window.PLATE_URIS = {json.dumps(data_uris)};\n"
    "window.PLATES = window.PLATE_URIS.map(u => { const i = new Image(); i.src = u; return i; });\n"
    "window.__ASSETS_PROMISE = Promise.all(window.PLATES.map(i => i.decode ? i.decode().catch(() => {}) : new Promise(r => { i.onload = r; i.onerror = r; })));\n"
)
out_js = os.path.join(PROJ, "src", "05_assets_data.js")
with open(out_js, "w", encoding="utf-8") as f:
    f.write(js)
print("Wrote", out_js)
