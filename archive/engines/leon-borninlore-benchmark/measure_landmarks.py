import os, json
import numpy as np
from PIL import Image

BASE = r"d:\StudioAnimated-code\animation skill\leon-borninlore-benchmark"
arr = np.array(Image.open(os.path.join(BASE, "refs", "ref_borninlore_054.png")).convert("RGB"))

def scan_h(y, x0, x1, name):
    # print where major brightness/color jumps occur along a horizontal scanline
    row = arr[y, x0:x1].astype(int)
    diff = np.abs(np.diff(row, axis=0)).sum(axis=1)
    peaks = np.where(diff > 45)[0] + x0
    print(f"H {name:20s} y={y:3d}: edges={peaks[:20].tolist()}")

def scan_v(x, y0, y1, name):
    col = arr[y0:y1, x].astype(int)
    diff = np.abs(np.diff(col, axis=0)).sum(axis=1)
    peaks = np.where(diff > 45)[0] + y0
    print(f"V {name:20s} x={x:4d}: edges={peaks[:20].tolist()}")

scan_h(300, 0, 1280, "pillars/target/berm")
scan_h(230, 250, 1200, "signs 4 & 5")
scan_h(370, 1180, 1280, "leon eyes/head")
scan_h(410, 1180, 1280, "leon cheek")
scan_h(530, 620, 1280, "arm/patch/vest")
scan_v(600, 0, 720, "sky/berm/target/bench")
scan_v(1225, 270, 720, "leon head->vest")
scan_v(660, 460, 580, "pistol")
scan_v(990, 440, 580, "earmuff/elbow")
