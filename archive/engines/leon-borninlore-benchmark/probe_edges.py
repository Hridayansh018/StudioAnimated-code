import os, json
import numpy as np
from PIL import Image

REF_SRC = r"C:\Users\hrida\.gemini\antigravity\brain\b1b8ea2c-9dee-422a-9f8f-0b498a497c37\browser_evidence\14260912-b7a9-4100-b9e2-8043c0c9ce85\final_step_202.png"
OUT_DIR = r"d:\StudioAnimated-code\animation skill\leon-borninlore-benchmark\refs"
os.makedirs(OUT_DIR, exist_ok=True)

im = Image.open(REF_SRC).convert("RGB")
arr = np.array(im)

for y in range(70, 80):
    print("top", y, arr[y, 300].tolist())
for y in range(635, 655):
    print("bot", y, arr[y, 300].tolist())
for x in range(1000, 1024):
    if arr[250, x, 0] < 30 or x > 1004:
        print("right", x, arr[250, x].tolist())
        break

# Let's inspect horizontal edge cleanly around x=1004..1010
print("x 1002..1010 at y=250:", [arr[250, x].tolist() for x in range(1002, 1011)])
