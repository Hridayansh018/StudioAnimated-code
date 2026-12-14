import os, io, base64, json
from PIL import Image

PROJ = r"D:\StudioAnimated-code\projects\leon-borninlore-sample5-cinematic"
ASSETS = os.path.join(PROJ, "assets")
BG_DIR = os.path.join(ASSETS, "bgs")
RIG_DIR = os.path.join(ASSETS, "rig")

bgs = []
for i in range(1, 7):
    im = Image.open(os.path.join(BG_DIR, f"bg_0{i}.jpg")).convert("RGB").resize((1920, 1080), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, format="JPEG", quality=89, optimize=True)
    bgs.append("data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode("ascii"))

rig = {}
for name in ["torso", "head_L", "head_R", "upper_pistol", "forearm_pistol", "upper_flash", "forearm_flash"]:
    im = Image.open(os.path.join(RIG_DIR, f"{name}.png")).convert("RGBA")
    buf = io.BytesIO()
    im.save(buf, format="PNG", optimize=True)
    rig[name] = {
        "src": "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode("ascii"),
        "w": im.width,
        "h": im.height,
    }

js = (
    "// Embedded @Borninlore Sample 5 empty BGs + keyed RGBA puppet limb rig\n"
    f"window.BG_URIS = {json.dumps(bgs)};\n"
    f"window.RIG_DATA = {json.dumps(rig)};\n"
    "window.BGS = window.BG_URIS.map(u => { const i = new Image(); i.src = u; return i; });\n"
    "window.RIG = {};\n"
    "const __dec = window.BGS.map(i => i.decode ? i.decode().catch(() => {}) : Promise.resolve());\n"
    "for (const [k, v] of Object.entries(window.RIG_DATA)) {\n"
    "  const i = new Image(); i.src = v.src; window.RIG[k] = i;\n"
    "  __dec.push(i.decode ? i.decode().catch(() => {}) : Promise.resolve());\n"
    "}\n"
    "window.__ASSETS_PROMISE = Promise.all(__dec);\n"
)
out_js = os.path.join(PROJ, "src", "05_assets_data.js")
with open(out_js, "w", encoding="utf-8") as f:
    f.write(js)
print("Packed 6 BGs + 7 RGBA rig parts ->", out_js, f"({os.path.getsize(out_js)//1024} KB)")
