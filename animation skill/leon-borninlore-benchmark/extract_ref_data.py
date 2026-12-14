import os, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont

REF_SRC = r"C:\Users\hrida\.gemini\antigravity\brain\b1b8ea2c-9dee-422a-9f8f-0b498a497c37\browser_evidence\14260912-b7a9-4100-b9e2-8043c0c9ce85\final_step_202.png"
BASE_DIR = r"d:\StudioAnimated-code\animation skill\leon-borninlore-benchmark"
REF_DIR = os.path.join(BASE_DIR, "refs")
os.makedirs(REF_DIR, exist_ok=True)

im = Image.open(REF_SRC).convert("RGB")
# Exact player crop: x=0..1004, y=76..641 -> 1004 x 565 (1.777 = 16:9)
crop = im.crop((0, 76, 1004, 641))
ref_720 = crop.resize((1280, 720), Image.LANCZOS)
ref_path = os.path.join(REF_DIR, "ref_borninlore_054.png")
ref_720.save(ref_path)

# Also save Leon bust region (right ~42% + pistol extend: x=700..1280, y=0..720)
leon_crop = ref_720.crop((700, 0, 1280, 720))
leon_crop.save(os.path.join(REF_DIR, "ref_borninlore_leon_bust.png"))

# Create an annotated grid overlay to measure exact pixel positions on 1280x720!
grid = ref_720.copy()
draw = ImageDraw.Draw(grid)
for x in range(0, 1280, 64):
    col = (255, 255, 0) if x % 128 == 0 else (255, 255, 0)
    draw.line([(x, 0), (x, 720)], fill=(255, 220, 40) if x % 128 == 0 else (180, 180, 80), width=1)
    if x % 128 == 0:
        draw.text((x + 3, 4), str(x), fill=(255, 255, 0))
for y in range(0, 720, 64):
    draw.line([(0, y), (1280, y)], fill=(255, 220, 40) if y % 128 == 0 else (180, 180, 80), width=1)
    if y % 128 == 0:
        draw.text((4, y + 3), str(y), fill=(255, 255, 0))
grid.save(os.path.join(REF_DIR, "ref_grid_1280x720.png"))

# Sample exact RGB / hex colors across key semantic regions (rossark-motion-skill style!)
arr = np.array(ref_720)
def median_hex(x0, y0, x1, y1):
    patch = arr[y0:y1, x0:x1].reshape(-1, 3)
    med = np.median(patch, axis=0).astype(int)
    return "#{:02x}{:02x}{:02x}".format(med[0], med[1], med[2]), med.tolist()

# Wait—first find dark/key pixels and clusters across the Leon side x=850..1280 so we map exact palette!
from collections import Counter
# Print sample stripes in Leon's side so we know exact y,x positions of hair, skin, vest, sleeve, elbow, bench, sky
probes = {}
for y in range(20, 700, 40):
    row_samples = []
    for x in range(740, 1260, 40):
        r, g, b = arr[y, x]
        row_samples.append(f"({x},{y}):#{r:02x}{g:02x}{b:02x}")
    print(" | ".join(row_samples))
