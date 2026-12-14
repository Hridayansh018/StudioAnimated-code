import os
from collections import deque
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, binary_dilation, label

PROJ = r"D:\StudioAnimated-code\projects\leon-borninlore-sample5-cinematic"
ART = r"C:\Users\hrida\.gemini\antigravity\brain\b1b8ea2c-9dee-422a-9f8f-0b498a497c37"
ASSETS = os.path.join(PROJ, "assets")
RIG_DIR = os.path.join(ASSETS, "rig")
BG_DIR = os.path.join(ASSETS, "bgs")
os.makedirs(RIG_DIR, exist_ok=True)
os.makedirs(BG_DIR, exist_ok=True)

from key_and_slice_rig import tight_crop

def key_all_green(im_rgb, green_thresh=35):
    arr = np.asarray(im_rgb, dtype=np.float32)
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    g_dom = g - np.maximum(r, b)
    is_g = (g_dom > green_thresh) & (g > 85)
    alpha = (~is_g).astype(np.float32)
    rim = binary_dilation(is_g, iterations=2) & (~is_g)
    spill = rim & (g > np.maximum(r, b))
    arr[spill, 1] = np.minimum(arr[spill, 1], np.maximum(r[spill], b[spill]) + 3.0)
    alpha = np.where(rim, np.clip(1.0 - (g_dom / 100.0), 0.0, 1.0), alpha)
    alpha = np.clip(gaussian_filter(alpha, 0.4), 0.0, 1.0)
    return Image.fromarray(np.dstack([np.clip(arr, 0, 255), np.clip(alpha * 255, 0, 255)]).astype(np.uint8), "RGBA")

# 1. KEY PUPPET TORSO + PISTOL/FLASHLIGHT ARMS (including interior trigger-guard & collar holes!)
torso = tight_crop(key_all_green(Image.open(os.path.join(ART, "leon_torso_socket_cutout_1797155720528.jpg")).convert("RGB")), pad=6)
# Cleanly trim outer dangling short-sleeve stubs + floating back collar arch so articulated arms & head attach seamlessly!
t_arr = np.asarray(torso).copy()
th, tw = t_arr.shape[:2]
tyy, txx = np.mgrid[0:th, 0:tw]
# Trim left sleeve flare (x < 68, y < 235) and right sleeve flare (x > 392, y < 265) + top back collar rim (x 158..290, y < 44)
cut_left = (txx < 64) & (tyy < 235)
cut_right = (txx > 388 + 0.04 * (tyy - 120)) & (tyy < 265)
cut_back_collar = (txx > 162) & (txx < 288) & (tyy < 42)
t_arr[cut_left | cut_right | cut_back_collar, 3] = 0
torso = Image.fromarray(t_arr, "RGBA")
torso.save(os.path.join(RIG_DIR, "torso.png"))

for src_name, out_top, out_bot in [
    ("leon_puppet_arm_parts_1797155719716.jpg", "upper_pistol.png", "forearm_pistol.png"),
    ("leon_arm_flashlight_puppet_parts_1797155715105.jpg", "upper_flash.png", "forearm_flash.png"),
]:
    rgba = key_all_green(Image.open(os.path.join(ART, src_name)).convert("RGB"))
    arr = np.asarray(rgba)
    row_sum = (arr[..., 3] > 25).sum(axis=1)
    h = arr.shape[0]
    split_y = int(h * 0.25) + int(np.argmin(row_sum[int(h * 0.25):int(h * 0.75)]))
    tight_crop(rgba.crop((0, 0, arr.shape[1], split_y)), pad=6).save(os.path.join(RIG_DIR, out_top))
    tight_crop(rgba.crop((0, split_y, arr.shape[1], h)), pad=6).save(os.path.join(RIG_DIR, out_bot))

# 2. CLEAN HEAD EXTRACTION (head_L from plate_05 + head_R from plate_06)
def extract_head_clean(plate_path, box, bg_hue_fn, out_path, collar_keep_fn):
    im = Image.open(plate_path).convert("RGB").resize((1920, 1080), Image.LANCZOS).crop(box)
    arr = np.asarray(im, dtype=np.float32)
    h, w = arr.shape[:2]
    lum = 0.299*arr[...,0] + 0.587*arr[...,1] + 0.114*arr[...,2]

    # Seed floodfill along full perimeter + explicit color check against dark outline
    visited = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        for y in (0, 2, h-1):
            if lum[y, x] > 42 and bg_hue_fn(arr[y, x], x, y):
                visited[y, x] = True; q.append((y, x))
    for y in range(h):
        for x in (0, 2, w-1):
            if not visited[y, x] and lum[y, x] > 42 and bg_hue_fn(arr[y, x], x, y):
                visited[y, x] = True; q.append((y, x))

    while q:
        cy, cx = q.popleft()
        for dy, dx in ((-1,0),(1,0),(0,-1),(0,1)):
            ny, nx = cy + dy, cx + dx
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx]:
                if lum[ny, nx] > 40 and bg_hue_fn(arr[ny, nx], nx, ny):
                    visited[ny, nx] = True
                    q.append((ny, nx))

    fg = ~visited
    # Keep single largest foreground component (Leon head + neck)
    lbl, nlbl = label(fg)
    if nlbl > 0:
        counts = np.bincount(lbl.ravel()); counts[0] = 0
        fg = (lbl == np.argmax(counts))
    fg = collar_keep_fn(fg, h, w)
    # Feather edge cleanly without leaking BG color
    alpha = gaussian_filter(fg.astype(np.float32), 0.5)
    alpha = np.clip((alpha - 0.18) / 0.72, 0.0, 1.0)
    rgba = np.dstack([arr.astype(np.uint8), (alpha * 255).astype(np.uint8)])
    out_im = tight_crop(Image.fromarray(rgba, "RGBA"), pad=6)
    out_im.save(out_path)
    print("Saved clean head:", out_path, out_im.size)

# In plate_05 (1220, 80, 1650, 510): garage ceiling/wall is cool grey-olive (r < 128, NOT warm tan skin / sandy hair)
def is_garage_bg(c, x, y):
    r, g, b = c
    warm = (r - b)
    if r > 130 and warm > 20: return False
    if r > 98 and g > 68 and warm > 24: return False
    return r < 128 and abs(r - g) < 22

def clean_head_L_collar_and_pipes(fg, h, w):
    yy, xx = np.mgrid[0:h, 0:w]
    # Keep below collar cut AND prune any thin background garage pipe lines to the right of ear/hair (x > 365)
    keep = (yy < (408 + 0.08 * np.abs(xx - 220))) & (xx < 366)
    return fg & keep

extract_head_clean(
    os.path.join(ASSETS, "plate_05.jpg"),
    (1220, 80, 1650, 510),
    is_garage_bg,
    os.path.join(RIG_DIR, "head_L.png"),
    clean_head_L_collar_and_pipes
)

# In plate_06 (520, 60, 860, 395): sky is slate blue (b > r)
def is_sky_bg(c, x, y):
    r, g, b = c
    return (b > r + 4) and r < 135

extract_head_clean(
    os.path.join(ASSETS, "plate_06.jpg"),
    (520, 60, 860, 385),
    is_sky_bg,
    os.path.join(RIG_DIR, "head_R.png"),
    lambda fg, h, w: fg & (np.mgrid[0:h, 0:w][0] < (308 + 0.05 * np.abs(np.mgrid[0:h, 0:w][1] - 165)))
)

# 3. SEAMLESS EMPTY BACKGROUNDS (bg_01..bg_06)
def blend_patch(dst, src, x0, y0, feather=18):
    sh, sw = src.shape[:2]; dh, dw = dst.shape[:2]
    x1 = min(dw, x0 + sw); y1 = min(dh, y0 + sh)
    sw_c, sh_c = x1 - x0, y1 - y0
    if sw_c <= 0 or sh_c <= 0: return
    mask = np.ones((sh_c, sw_c), dtype=np.float32)
    f = min(feather, sw_c // 3, sh_c // 3)
    if f > 0:
        ramp = np.linspace(0, 1, f, dtype=np.float32)
        mask[:, :f] *= ramp[None, :]; mask[:, -f:] *= ramp[::-1][None, :]
        mask[:f, :] *= ramp[:, None]; mask[-f:, :] *= ramp[::-1][:, None]
    dst[y0:y1, x0:x1] = dst[y0:y1, x0:x1] * (1 - mask[..., None]) + src[:sh_c, :sw_c] * mask[..., None]

# BG 01: Use 1-column spotless bench/turf/slate sample x=515..535 stretched cleanly across x=900..1920 (ZERO duplicate guns!)
p1 = np.asarray(Image.open(os.path.join(ASSETS, "plate_01.jpg")).convert("RGB").resize((1920, 1080), Image.LANCZOS), dtype=np.float32)
bg1 = p1.copy()
bench_profile = p1[680:1080, 515:535].mean(axis=1, keepdims=True)
blend_patch(bg1, np.repeat(bench_profile, 1020, axis=1), 900, 680, feather=18)
bg1[0:740, 1665:1705] = p1[0:740, 1665:1705]
for x in range(1705, 1920):
    top_y = int(224 - (x - 1705) * (224 - 116) / (1920 - 1705))
    bg1[top_y+3:740, x] = p1[320, 1800]
    bg1[top_y:top_y+3, x] = [24, 25, 28]
bg1[292:402, 1664:1762] = p1[292:402, 1664:1762]
blend_patch(bg1, p1[658:744, 1430:1595], 1430, 658, feather=6)
Image.fromarray(np.clip(bg1, 0, 255).astype(np.uint8)).save(os.path.join(BG_DIR, "bg_01.jpg"), quality=93)

# BG 02: Rainy Gates — clone clean facade x=20..230 + dark wet asphalt x=1440..1760 across x=710..1280 (ZERO old flashlight beam!)
p2 = np.asarray(Image.open(os.path.join(ASSETS, "plate_02.jpg")).convert("RGB").resize((1920, 1080), Image.LANCZOS), dtype=np.float32)
bg2 = p2.copy()
for tx in range(195, 760, 180):
    blend_patch(bg2, p2[:, 20:230], tx, 0, feather=22)
blend_patch(bg2, p2[:720, 960:1220], 710, 0, feather=28)
blend_patch(bg2, p2[720:1080, 1440:1760], 710, 720, feather=34)
blend_patch(bg2, p2[720:1080, 1440:1760][:, ::-1], 970, 720, feather=34)
Image.fromarray(np.clip(bg2, 0, 255).astype(np.uint8)).save(os.path.join(BG_DIR, "bg_02.jpg"), quality=93)

# BG 03: R.P.D. Main Hall — mirror left hall x=140..1010 starting at x=1045, restore single center statue, smooth desk wood!
p3 = np.asarray(Image.open(os.path.join(ASSETS, "plate_03.jpg")).convert("RGB").resize((1920, 1080), Image.LANCZOS), dtype=np.float32)
bg3 = p3.copy()
blend_patch(bg3, p3[:, 140:1010][:, ::-1], 1045, 0, feather=30)
blend_patch(bg3, p3[150:560, 920:1115], 920, 150, feather=20)
desk_clean = p3[700:1080, 20:360]
blend_patch(bg3, desk_clean, 620, 700, feather=28)
blend_patch(bg3, desk_clean[:, ::-1], 920, 700, feather=28)
blend_patch(bg3, p3[700:1080, 1620:1920], 1240, 700, feather=26)
blend_patch(bg3, p3[:, 1750:1920], 1750, 0, feather=24)
Image.fromarray(np.clip(bg3, 0, 255).astype(np.uint8)).save(os.path.join(BG_DIR, "bg_03.jpg"), quality=93)

# BG 04: West Corridor — extend boarded window x=60..335 up to x=960, and hallway gradient all the way down y=400..960
p4 = np.asarray(Image.open(os.path.join(ASSETS, "plate_04.jpg")).convert("RGB").resize((1920, 1080), Image.LANCZOS), dtype=np.float32)
bg4 = p4.copy()
win_tile = p4[:, 60:335]
blend_patch(bg4, win_tile, 320, 0, feather=24)
blend_patch(bg4, win_tile[:, ::-1], 550, 0, feather=24)
blend_patch(bg4, win_tile, 740, 0, feather=26)
# Clean hallway over x=860..1620, y=380..960 (removes nose + gun + elbow completely!)
top_band = bg4[320:380, 860:1620].mean(axis=0, keepdims=True)
bot_band = bg4[960:1020, 860:1620].mean(axis=0, keepdims=True)
t_grad = np.linspace(0, 1, 580, dtype=np.float32)[:, None, None]
blend_patch(bg4, top_band * (1 - t_grad) + bot_band * t_grad, 860, 380, feather=30)
blend_patch(bg4, p4[:440, 1140:1920], 1140, 0, feather=18)
Image.fromarray(np.clip(bg4, 0, 255).astype(np.uint8)).save(os.path.join(BG_DIR, "bg_04.jpg"), quality=93)

# BG 05: Garage — replace right wall starting x=1085 + interpolate pistol/elbow band y=420..920!
p5 = np.asarray(Image.open(os.path.join(ASSETS, "plate_05.jpg")).convert("RGB").resize((1920, 1080), Image.LANCZOS), dtype=np.float32)
bg5 = p5.copy()
wall_col_1d = p5[:, 1840:1915].mean(axis=1, keepdims=True)
blend_patch(bg5, np.repeat(wall_col_1d, 835, axis=1), 1085, 0, feather=26)
y_top_band = p5[370:420, 340:1120].mean(axis=0, keepdims=True)
y_bot_band = p5[920:970, 340:1120].mean(axis=0, keepdims=True)
tg5 = np.linspace(0, 1, 500, dtype=np.float32)[:, None, None]
blend_patch(bg5, y_top_band * (1 - tg5) + y_bot_band * tg5, 340, 420, feather=26)
Image.fromarray(np.clip(bg5, 0, 255).astype(np.uint8)).save(os.path.join(BG_DIR, "bg_05.jpg"), quality=93)

# BG 06: Dawn Skyline — stretch SINGLE sky column x=1180..1240 across left half (0..1180) + extend dark city silhouette WITHOUT second sun!
p6 = np.asarray(Image.open(os.path.join(ASSETS, "plate_06.jpg")).convert("RGB").resize((1920, 1080), Image.LANCZOS), dtype=np.float32)
bg6 = p6.copy()
sky_col = p6[:, 1160:1240].mean(axis=1, keepdims=True)
sky_fill = np.repeat(sky_col, 1180, axis=1)
blend_patch(bg6, sky_fill, 0, 0, feather=36)
# Mirror dark building skyline from x=960..1480 (left of the sun!) onto x=0..960
city_left = p6[820:1080, 960:1480][:, ::-1]
blend_patch(bg6, city_left, 440, 820, feather=24)
blend_patch(bg6, city_left[:, ::-1], 0, 820, feather=24)
Image.fromarray(np.clip(bg6, 0, 255).astype(np.uint8)).save(os.path.join(BG_DIR, "bg_06.jpg"), quality=93)

# Re-render verify sheets
TW, TH = 360, 280
rig_files = ["torso.png", "head_L.png", "head_R.png", "upper_pistol.png", "forearm_pistol.png", "upper_flash.png", "forearm_flash.png"]
sheet_r = Image.new("RGB", (4 * TW, 2 * TH), (35, 38, 46))
for i, fn in enumerate(rig_files):
    cx, cy = (i % 4) * TW, (i // 4) * TH
    for yy in range(cy, cy + TH, 20):
        for xx in range(cx, cx + TW, 20):
            col = (52, 56, 66) if ((xx // 20 + yy // 20) % 2 == 0) else (42, 46, 54)
            ImageDraw.Draw(sheet_r).rectangle([xx, yy, xx+19, yy+19], fill=col)
    sp = Image.open(os.path.join(RIG_DIR, fn)).convert("RGBA")
    sp.thumbnail((TW - 20, TH - 36), Image.LANCZOS)
    sheet_r.paste(sp, (cx + (TW - sp.width) // 2, cy + 28 + (TH - 36 - sp.height) // 2), sp)
    ImageDraw.Draw(sheet_r).text((cx + 10, cy + 6), f"{fn} ({Image.open(os.path.join(RIG_DIR, fn)).size})", fill=(240, 220, 120))
sheet_r.save(os.path.join(ASSETS, "verify_rig_sprites.png"))

sheet_b = Image.new("RGB", (3 * 640, 2 * 360), (15, 18, 24))
for i in range(6):
    im = Image.open(os.path.join(BG_DIR, f"bg_0{i+1}.jpg")).resize((640, 360), Image.LANCZOS)
    sheet_b.paste(im, ((i % 3) * 640, (i // 3) * 360))
sheet_b.save(os.path.join(ASSETS, "verify_empty_bgs.jpg"), quality=90)
print("Updated clean sprites and empty BGs!")
