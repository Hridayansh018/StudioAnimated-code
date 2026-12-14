import os
import json
import numpy as np
from PIL import Image

REF_SRC = r"C:\Users\hrida\.gemini\antigravity\brain\b1b8ea2c-9dee-422a-9f8f-0b498a497c37\browser_evidence\14260912-b7a9-4100-b9e2-8043c0c9ce85\final_step_202.png"
OUT_DIR = r"d:\StudioAnimated-code\animation skill\leon-borninlore-benchmark\refs"
os.makedirs(OUT_DIR, exist_ok=True)

im = Image.open(REF_SRC).convert("RGB")
arr = np.array(im)
H, W = arr.shape[:2]
print(f"Source image: {W}x{H}")

# Detect video frame bounds cleanly (YouTube page has dark/white header & bottom title; video sits left/top)
# Scan rows at x=300..500 to find top/bottom borders of player
mid_x = 300
col_slice = arr[:, mid_x, :]
# Look for top edge (YouTube header is white/near-white ~255 or very dark header? Let's inspect top 120 rows and bottom 150 rows)
for y in range(0, 120, 4):
    print(f"y={y:3d} rgb_at_50={arr[y,50].tolist()} rgb_at_300={arr[y,300].tolist()} rgb_at_700={arr[y,700].tolist()}")
print("---")
for y in range(420, 620, 4):
    print(f"y={y:3d} rgb_at_50={arr[y,50].tolist()} rgb_at_300={arr[y,300].tolist()} rgb_at_700={arr[y,700].tolist()}")
print("---")
for x in range(0, 1024, 16):
    # print horizontal boundary at y=250
    if x < 64 or x > 620:
        print(f"x={x:4d} rgb_at_250={arr[250,x].tolist()}")
