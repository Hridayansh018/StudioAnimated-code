import json, os
import numpy as np
from PIL import Image

BASE = r"d:\StudioAnimated-code\animation skill\leon-borninlore-benchmark"
im = Image.open(os.path.join(BASE, "refs", "ref_borninlore_054.png")).convert("RGB")
arr = np.array(im)

def pick(x, y, r=2):
    patch = arr[max(0, y-r):min(720, y+r+1), max(0, x-r):min(1280, x+r+1)].reshape(-1, 3)
    med = np.median(patch, axis=0).astype(int)
    return {"hex": "#{:02x}{:02x}{:02x}".format(*med), "rgb": med.tolist(), "xy": [x, y]}

points = {
    "sky_top": (500, 10),
    "sky_mid": (500, 95),
    "sky_horizon": (500, 195),
    "sky_corner_dark": (1260, 20),
    "cloud_white": (660, 120),
    "cloud_shadow": (660, 142),
    "treeline_dark": (480, 250),
    "berm_brown": (500, 290),
    "turf_green": (500, 410),
    "turf_dark": (500, 480),
    "turf_line": (592, 430),
    "stall_wall_light": (160, 280),
    "stall_wall_right": (1220, 250),
    "beam_grey": (340, 120),
    "sign_yellow": (305, 225),
    "sign_yellow_5": (1152, 225),
    "bench_top": (300, 505),
    "bench_front": (300, 540),
    "under_bench_bluegrey": (600, 610),
    "under_floor_dark": (600, 685),
    "target_cream": (555, 225),
    "target_black": (625, 360),
    "stamp_red": (910, 168),
    "hair_mid": (1222, 326),
    "hair_light": (1245, 336),
    "hair_dark": (1268, 355),
    "skin_base": (1226, 392),
    "skin_forehead": (1216, 366),
    "skin_shadow": (1252, 418),
    "neck_shadow": (1234, 462),
    "lip_line": (1216, 424),
    "collar_blue": (1222, 488),
    "shirt_navy": (1110, 515),
    "shirt_navy_dark": (1182, 515),
    "patch_gold": (1065, 520),
    "vest_charcoal": (1225, 585),
    "vest_black": (1218, 532),
    "vest_pocket_flap": (1250, 608),
    "elbow_pad": (990, 536),
    "elbow_rim": (990, 518),
    "sleeve_white": (872, 534),
    "sleeve_shade": (886, 548),
    "cuff_rib": (786, 532),
    "glove_dark": (728, 530),
    "pistol_slide": (668, 492),
    "pistol_frame": (675, 506),
    "earmuff_gold": (980, 488),
    "shell_brass": (422, 526),
}

palette = {k: pick(*v) for k, v in points.items()}
with open(os.path.join(BASE, "refs", "borninlore_palette.json"), "w") as f:
    json.dump(palette, f, indent=2)
print("Saved corrected palette:")
for k in ["treeline_dark", "sign_yellow", "sign_yellow_5", "stamp_red", "patch_gold", "earmuff_gold", "elbow_pad", "vest_pocket_flap", "under_bench_bluegrey"]:
    print(f"  {k:22s}: {palette[k]['hex']} {palette[k]['rgb']}")
