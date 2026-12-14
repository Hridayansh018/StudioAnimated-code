import os, io, base64, json
from PIL import Image

PROJ = r"D:\StudioAnimated-code\projects\leon-borninlore-sample5-cinematic"
V3_DIR = os.path.join(PROJ, "assets", "scenes_v3")
with open(os.path.join(V3_DIR, "manifest.json")) as f:
    man = json.load(f)

packed = {}
uris_to_decode = []

def b64_img(fpath, is_png=True):
    im = Image.open(fpath)
    buf = io.BytesIO()
    if is_png:
        im.convert("RGBA").save(buf, format="PNG", optimize=True)
        mime = "image/png"
    else:
        im.convert("RGB").save(buf, format="JPEG", quality=90, optimize=True)
        mime = "image/jpeg"
    return f"data:{mime};base64," + base64.b64encode(buf.getvalue()).decode("ascii")

for sid, sp in man.items():
    entry = {
        "bgSrc": b64_img(os.path.join(V3_DIR, sp["bg"]), is_png=False),
        "skin": sp["skin"],
        "eyes": sp["eyes"],
        "parts": {},
    }
    for k in ["back", "head", "torso", "upper", "fore"]:
        p = sp.get(k)
        if p and p.get("file"):
            entry["parts"][k] = {
                "src": b64_img(os.path.join(V3_DIR, p["file"]), is_png=True),
                "bbox": p["bbox"],
                "pivot": p["pivot"],
            }
        else:
            entry["parts"][k] = None
    packed[sid] = entry

js = (
    "// Native Sample 5 scenes sliced into articulated limb/body/face layers\n"
    f"window.SCENE_RIGS_DATA = {json.dumps(packed)};\n"
    "window.SCENE_RIGS = {};\n"
    "const __dec = [];\n"
    "for (const [sid, data] of Object.entries(window.SCENE_RIGS_DATA)) {\n"
    "  const r = { skin: data.skin, eyes: data.eyes, parts: {} };\n"
    "  const bg = new Image(); bg.src = data.bgSrc; r.bg = bg;\n"
    "  __dec.push(bg.decode ? bg.decode().catch(() => {}) : Promise.resolve());\n"
    "  for (const [k, p] of Object.entries(data.parts)) {\n"
    "    if (!p) { r.parts[k] = null; continue; }\n"
    "    const im = new Image(); im.src = p.src;\n"
    "    __dec.push(im.decode ? im.decode().catch(() => {}) : Promise.resolve());\n"
    "    r.parts[k] = { img: im, bbox: p.bbox, pivot: p.pivot };\n"
    "  }\n"
    "  window.SCENE_RIGS[sid] = r;\n"
    "}\n"
    "window.__ASSETS_PROMISE = Promise.all(__dec);\n"
)
out_js = os.path.join(PROJ, "src", "05_assets_data.js")
with open(out_js, "w", encoding="utf-8") as f:
    f.write(js)
print("Packed native Sample 5 rigged layers ->", out_js, f"({os.path.getsize(out_js)//1024} KB)")
