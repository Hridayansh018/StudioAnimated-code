import os
import numpy as np
from PIL import Image

BASE = r"d:\StudioAnimated-code\animation skill\leon-borninlore-benchmark"
SRC = os.path.join(BASE, "samples", "02_svg_rig_leon.png")
OUT = os.path.join(BASE, "samples", "04_pixelfx_leon.png")

# pixelfx/SKILL.md: Two-buffer architecture (color + additive light) + 4x4 Bayer ordered dithering + crisp palette ramp
PW, PH = 320, 180
im_low = Image.open(SRC).convert("RGB").resize((PW, PH), Image.NEAREST)
color_buf = np.asarray(im_low, dtype=np.float32)

# Build dedicated pixelfx additive light buffer (1-2px bright rim highlights, sky horizon bloom, gold badge & pistol slide speculars)
light_buf = np.zeros((PH, PW, 3), dtype=np.float32)
yy, xx = np.mgrid[0:PH, 0:PW].astype(np.float32)

# Horizon sky bloom
hor_bloom = np.exp(-((yy - 55.0) / 22.0) ** 2) * 26.0
light_buf[:, :, 0] += hor_bloom * 0.65
light_buf[:, :, 1] += hor_bloom * 0.85
light_buf[:, :, 2] += hor_bloom * 1.0

# Leon hair/shoulder warm rim glow + pistol steel specular + R.P.D. gold badge bloom
def add_glow(cx, cy, rx, ry, col_rgb, strength):
    g = np.exp(-(((xx - cx) / rx) ** 2 + ((yy - cy) / ry) ** 2)) * strength
    for c in range(3):
        light_buf[:, :, c] += g * (col_rgb[c] / 255.0)

add_glow(305, 86, 18, 22, (255, 220, 175), 14.0)   # Leon head warm rim
add_glow(268, 134, 8, 8, (255, 225, 110), 22.0)    # R.P.D. gold shield glow
add_glow(168, 123, 18, 5, (190, 220, 255), 18.0)   # Matilda slide glint
add_glow(158, 110, 26, 26, (255, 245, 225), 10.0)  # Hanging target rim

# Combine dual buffers (color + additive light)
lit = np.clip(color_buf + light_buf, 0, 255)

# Borninlore curated pixel palette (24 exact sampled shades -> ordered Bayer ramp)
PALETTE_HEX = [
    "#141619", "#1f2228", "#2b303a", "#48515c",  # Ink, vest armor, steel
    "#1c2536", "#243043", "#324566",             # R.P.D. navy ramp
    "#518dcf", "#63a2e2", "#88bae8", "#d9e6f3", "#f4f7f9",  # Sky + clouds
    "#3e5c2f", "#72853e", "#84994f", "#ced9b2",  # Trees + turf + lines
    "#7a5b36", "#99744b", "#aa8555",             # Wood bench + berm
    "#6b4d32", "#8e6b4a", "#a8815d",             # Leon hair ramp
    "#b38262", "#d7b191", "#e8c8ab",             # Leon skin ramp
    "#d43a2c", "#e8a820", "#f5efe3", "#dcd8d0", "#b8b2a2"   # Stamp, gold, cream, wrap, stall
]
PAL = np.array([[int(h[i:i+2], 16) for i in (1, 3, 5)] for h in PALETTE_HEX], dtype=np.float32)

# 4x4 Bayer matrix normalized to [-0.5, +0.5] * dither_spread
BAYER4 = (np.array([
    [ 0,  8,  2, 10],
    [12,  4, 14,  6],
    [ 3, 11,  1,  9],
    [15,  7, 13,  5]
], dtype=np.float32) / 16.0) - 0.5
bayer_tile = np.tile(BAYER4, (PH // 4 + 1, PW // 4 + 1))[:PH, :PW]
dithered = np.clip(lit + bayer_tile[..., None] * 14.0, 0, 255)

# Quantize every pixel to nearest palette color
flat = dithered.reshape(-1, 1, 3)
dists = np.sum((flat - PAL[None, :, :]) ** 2, axis=2)
idx = np.argmin(dists, axis=1)
quant = PAL[idx].reshape(PH, PW, 3).astype(np.uint8)

# Integer 4x nearest-neighbor upscale to crisp 1280x720
px_img = Image.fromarray(quant, "RGB").resize((1280, 720), Image.NEAREST)
px_img.save(OUT)
print("Saved Sample 4:", OUT)
