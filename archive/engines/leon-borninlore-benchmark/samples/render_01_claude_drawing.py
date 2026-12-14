import os, sys, math, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont

SKILLS_LIB = r"C:\Users\hrida\.gemini\antigravity\brain\b1b8ea2c-9dee-422a-9f8f-0b498a497c37\scratch\skills_cache\claude-drawing-skill\lib"
sys.path.insert(0, SKILLS_LIB)

from core import spline, blur, fbm1d, noise2d, smoothstep, polygon_mask, blob_pts
from anime import Anime, hexc

BASE = r"d:\StudioAnimated-code\animation skill\leon-borninlore-benchmark"
OUT_DIR = os.path.join(BASE, "samples")
os.makedirs(OUT_DIR, exist_ok=True)

W, H = 1280, 720
a = Anime(W, H, seed=202)

def fill_poly(pts, fill_hex, alpha=1.0, ss=2):
    m = a.poly(np.asarray(pts, dtype=np.float32), ss=ss)
    a.fill(m, fill_hex, alpha=alpha)

def poly_ink(pts, fill_hex, edge_hex="#1b1918", edge_w=1.8, fill_alpha=1.0, edge_alpha=0.95):
    pts_np = np.asarray(pts, dtype=np.float32)
    fill_poly(pts_np, fill_hex, alpha=fill_alpha, ss=2)
    if edge_w > 0 and edge_hex is not None:
        a.lines(pts_np, edge_w, edge_hex, alpha=edge_alpha, closed=True)

def smooth_poly(ctrl_pts, n_per_seg=10):
    arr = np.asarray(ctrl_pts, dtype=np.float32)
    closed_arr = np.vstack([arr, arr[:1]])
    return spline(closed_arr, per=n_per_seg)

def smooth_curve(ctrl_pts, n_per_seg=8):
    arr = np.asarray(ctrl_pts, dtype=np.float32)
    return spline(arr, per=n_per_seg)

# 1. SKY GRADIENT + VIGNETTE (Borninlore exact hues)
sky_mask = np.ones((H, W), dtype=np.float32)
a.gradient(sky_mask, "#518dcf", "#63a2e2", y0=0, y1=115, alpha=1.0)
sky_low_mask = (a.YY >= 115).astype(np.float32)
a.gradient(sky_low_mask, "#63a2e2", "#80b2e8", y0=115, y1=260, alpha=1.0)

# Subtle top-right & top-left atmospheric vignette matching Borninlore sky framing
vig = np.clip(((a.XX - 640.0) / 720.0) ** 2 + ((a.YY - 360.0) / 620.0) ** 2 - 0.55, 0.0, 1.0)
vig *= np.clip(1.0 - a.YY / 340.0, 0.0, 1.0) * 0.42
a.fill(vig, "#1d2d3e", alpha=1.0)

# 2. CLOUDS (3 flat stylized Borninlore clouds)
def draw_cloud(pts_top, pts_bot):
    fill_poly(smooth_poly(pts_top, 10), "#f4f7f9", alpha=0.98, ss=2)
    fill_poly(smooth_poly(pts_bot, 8), "#d9e6f3", alpha=0.85, ss=2)

draw_cloud(
    [(580, 128), (602, 114), (625, 110), (650, 96), (692, 95), (718, 110), (748, 118), (760, 134), (722, 146), (628, 146), (584, 138)],
    [(594, 134), (746, 134), (722, 146), (628, 146)]
)
draw_cloud(
    [(270, 148), (298, 120), (336, 114), (370, 130), (395, 145), (408, 162), (372, 178), (305, 178)],
    [(292, 162), (398, 162), (372, 178), (308, 178)]
)
draw_cloud(
    [(888, 176), (918, 152), (960, 142), (1006, 144), (1035, 158), (1065, 168), (1076, 186), (1035, 198), (922, 198)],
    [(902, 184), (1062, 184), (1035, 198), (922, 198)]
)

# 3. TREELINE SILHOUETTE + RANGE BERM + GREEN TURF
# Forest covers across full width behind berm & stall edges (y=210..325, no blue sky below y=260!)
tree_pts = [
    (0, 326), (0, 232), (45, 224), (110, 222), (185, 228), (275, 232),
    (360, 234), (440, 230), (520, 225), (600, 228), (685, 226), (765, 222),
    (835, 214), (910, 208), (995, 206), (1075, 202), (1150, 206), (1280, 215), (1280, 326)
]
fill_poly(tree_pts, "#3e5c2f", alpha=1.0, ss=2)

# Flagpole silhouette above right berm
a.lines([[788, 226], [788, 182]], 2.4, "#2d4322", alpha=0.95)
fill_poly([[788, 182], [818, 188], [788, 196]], "#9c3026", alpha=0.9, ss=2)

# Brown dirt berm trapezoid (0..1028 behind left wall too, y=252..324)
fill_poly([[0, 252], [992, 252], [1028, 324], [0, 324]], "#99744b", alpha=1.0, ss=2)
fill_poly([[0, 252], [992, 252], [996, 261], [0, 261]], "#83623d", alpha=0.85, ss=2)

# Green grass turf (y=324..605)
turf_mask = ((a.YY >= 324) & (a.YY <= 605)).astype(np.float32)
a.gradient(turf_mask, "#84994f", "#73863f", y0=324, y1=605, alpha=1.0)

# Perspective yard lines converging toward center horizon (635, 255)
vp_x, vp_y = 635.0, 255.0
for gx in [-180, 70, 270, 445, 635, 825, 1005, 1210, 1460]:
    x_top = vp_x + (gx - vp_x) * ((324 - vp_y) / (510 - vp_y))
    a.lines([[x_top, 324], [gx, 510]], 1.5, "#ced9b2", alpha=0.72)
for ly in [346, 382, 434]:
    a.lines([[340, ly], [1120, ly]], 1.4, "#ced9b2", alpha=0.68)

# 6 Distant small silhouette targets on range berm
th = np.linspace(0, 2*math.pi, 28)
for tx in [458, 524, 590, 726, 792, 858]:
    a.lines([[tx - 7, 314], [tx - 7, 344]], 1.6, "#3a2e22", alpha=0.9)
    a.lines([[tx + 7, 314], [tx + 7, 344]], 1.6, "#3a2e22", alpha=0.9)
    fill_poly([[tx - 10, 297], [tx + 10, 297], [tx + 10, 321], [tx - 10, 321]], "#f4eee2", alpha=1.0, ss=2)
    fill_poly([[tx - 4, 305], [tx + 4, 305], [tx + 6, 321], [tx - 6, 321]], "#242322", alpha=0.95, ss=2)
    fill_poly(np.column_stack([tx + 2.5*np.cos(th), 302 + 2.8*np.sin(th)]), "#242322", alpha=0.95, ss=2)

# 4. HANGING FOREGROUND SILHOUETTE TARGET (x=549..712, y=191..430)
a.lines([[600, 0], [680, 191]], 2.2, "#1f2329", alpha=0.9)
a.lines([[630, 58], [630, 191]], 2.2, "#1f2329", alpha=0.9)
poly_ink([(549, 191), (712, 191), (712, 430), (549, 430)], "#f5efe3", edge_hex="#686054", edge_w=1.4)

head_pts = np.column_stack([630 + 21*np.cos(th), 237 + 26*np.sin(th)])
fill_poly(head_pts, "#262524", alpha=1.0, ss=2)
torso_sil = smooth_poly([(564, 430), (566, 336), (586, 290), (612, 272), (648, 272), (674, 290), (694, 336), (696, 430)], 8)
fill_poly(torso_sil, "#262524", alpha=1.0, ss=2)
for rad, w in [(48, 1.4), (36, 1.4), (24, 1.4), (12, 1.4)]:
    ring = np.column_stack([630 + rad*np.cos(th), 340 + rad*np.sin(th)])
    a.lines(ring, w, "#e4dfd4", alpha=0.9, closed=True)
for bx, by in [(626, 336), (632, 342), (629, 345), (635, 337), (624, 342), (631, 334)]:
    dot = np.column_stack([bx + 1.8*np.cos(th), by + 1.8*np.sin(th)])
    fill_poly(dot, "#f2eee6", alpha=0.95, ss=2)

# 5. SHOOTING STALL SIDE WALLS + VERTICAL STEEL BEAMS + LANE SIGNS 4 & 5
poly_ink([(66, 44), (325, 146), (325, 502), (66, 502)], "#b8b2a2", edge_hex="#18191c", edge_w=2.0)
fill_poly([[66, 44], [325, 146], [325, 152], [66, 50]], "#8b8578", alpha=0.7, ss=2)
poly_ink([(62, 0), (68, 0), (68, 502), (62, 502)], "#4d4d4a", edge_hex="#18191c", edge_w=1.4)
poly_ink([(325, 0), (352, 0), (352, 502), (325, 502)], "#4d4d4a", edge_hex="#18191c", edge_w=1.8)

# Right stall post (x=1110..1136) + pale sun orb + right angled wall (x=1136..1280)
fill_poly(np.column_stack([1158 + 24*np.cos(th), 124 + 24*np.sin(th)]), "#f2ebd4", alpha=0.72, ss=2)
poly_ink([(1110, 0), (1136, 0), (1136, 502), (1110, 502)], "#4d4d4a", edge_hex="#18191c", edge_w=1.8)
poly_ink([(1136, 150), (1280, 78), (1280, 502), (1136, 502)], "#777063", edge_hex="#18191c", edge_w=2.0)

def draw_lane_sign(x0, y0, w, h, label):
    r = 6
    pts = [(x0+r, y0), (x0+w-r, y0), (x0+w, y0+r), (x0+w, y0+h-r), (x0+w-r, y0+h), (x0+r, y0+h), (x0, y0+h-r), (x0, y0+r)]
    fill_poly(pts, "#ebbd28", alpha=1.0, ss=2)
    if label == "4":
        fill_poly([[x0+29, y0+22], [x0+36, y0+22], [x0+36, y0+54], [x0+29, y0+54]], "#181a1f", alpha=1.0, ss=2)
        fill_poly([[x0+15, y0+42], [x0+42, y0+42], [x0+42, y0+48], [x0+15, y0+48]], "#181a1f", alpha=1.0, ss=2)
        fill_poly([[x0+28, y0+22], [x0+34, y0+22], [x0+21, y0+46], [x0+15, y0+46]], "#181a1f", alpha=1.0, ss=2)
    else:
        fill_poly([[x0+18, y0+20], [x0+43, y0+20], [x0+43, y0+26], [x0+18, y0+26]], "#181a1f", alpha=1.0, ss=2)
        fill_poly([[x0+18, y0+20], [x0+25, y0+20], [x0+25, y0+37], [x0+18, y0+37]], "#181a1f", alpha=1.0, ss=2)
        fill_poly([[x0+18, y0+33], [x0+41, y0+33], [x0+44, y0+38], [x0+44, y0+49], [x0+38, y0+55], [x0+18, y0+55], [x0+18, y0+49], [x0+36, y0+49], [x0+36, y0+39], [x0+18, y0+39]], "#181a1f", alpha=1.0, ss=2)

draw_lane_sign(288, 196, 65, 72, "4")
draw_lane_sign(1110, 196, 64, 72, "5")

# 7. FOREGROUND WOODEN BENCH + UNDER-BENCH SLATE + SHELL CASINGS + EARMUFFS (lineless wood matching ref)
slate_mask = (a.YY >= 598).astype(np.float32)
a.gradient(slate_mask, "#46535b", "#384248", y0=598, y1=720, alpha=1.0)
fill_poly([(0, 496), (1280, 496), (1280, 536), (0, 536)], "#aa8555", alpha=1.0, ss=2)
fill_poly([(0, 536), (1280, 536), (1280, 570), (0, 570)], "#7a5b36", alpha=1.0, ss=2)

for cx, cy, ang in [(420, 531, -0.25), (464, 527, -0.18), (478, 519, 0.3), (586, 521, 0.45), (599, 528, 0.2)]:
    ca, sa = math.cos(ang), math.sin(ang)
    pts = np.array([[-9, -3], [9, -3], [9, 3], [-9, 3]], dtype=np.float64)
    rot = np.column_stack([cx + pts[:,0]*ca - pts[:,1]*sa, cy + pts[:,0]*sa + pts[:,1]*ca])
    fill_poly(rot, "#e0ac43", alpha=0.95, ss=2)
    a.lines(rot, 1.0, "#8c6117", alpha=0.85, closed=True)

t_arch = np.linspace(math.pi, 2*math.pi, 36)
outer_arch = np.column_stack([1012 + 52*np.cos(t_arch), 500 + 54*np.sin(t_arch)])
inner_arch = np.column_stack([1012 + 41*np.cos(t_arch[::-1]), 500 + 43*np.sin(t_arch[::-1])])
poly_ink(np.vstack([outer_arch, inner_arch]), "#24272d", edge_hex="#141619", edge_w=1.6)
for ex in [978, 1046]:
    cup = np.column_stack([ex + 16*np.cos(th), 503 + 20*np.sin(th)])
    poly_ink(cup, "#e8a820", edge_hex="#181a1f", edge_w=1.8)

# ==============================================================================
# 8. LEON S. KENNEDY — BORN IN LORE STYLE + RE2 REMAKE CANON DETAILS
# ==============================================================================
# Neck flows cleanly inside raised R.P.D. collar wings (no floating neck bottom line)
poly_ink([(1222, 434), (1264, 434), (1270, 502), (1214, 502)], "#d7b191", edge_hex="#1c1714", edge_w=1.8)
fill_poly([[1223, 444], [1258, 444], [1246, 474], [1230, 474]], "#b38262", alpha=0.85, ss=2)
poly_ink([(1218, 468), (1266, 468), (1266, 484), (1218, 484)], "#1f2128", edge_hex="#141619", edge_w=1.4)

poly_ink([(1122, 476), (1280, 468), (1280, 720), (1120, 720)], "#243043", edge_hex="#141619", edge_w=1.8)
poly_ink([(1148, 488), (998, 512), (998, 558), (1146, 558)], "#2a3750", edge_hex="#141619", edge_w=1.8)
fill_poly([[1144, 540], [1004, 544], [1000, 558], [1146, 558]], "#1c2536", alpha=0.9, ss=2)

hex_out = np.array([[1072, 514], [1089, 524], [1089, 545], [1072, 555], [1055, 545], [1055, 524]])
hex_in = np.array([[1072, 519], [1084, 526], [1084, 543], [1072, 550], [1060, 543], [1060, 526]])
poly_ink(hex_out, "#e5b624", edge_hex="#15181d", edge_w=1.5)
fill_poly(hex_in, "#1e2a40", alpha=1.0, ss=2)
badge_dot = np.column_stack([1072 + 4.5*np.cos(th), 534.5 + 4.5*np.sin(th)])
fill_poly(badge_dot, "#e5b624", alpha=1.0, ss=2)

poly_ink([(986, 514), (792, 513), (792, 559), (986, 558)], "#dcd8d0", edge_hex="#1a1c20", edge_w=1.8)
fill_poly([[984, 544], [794, 544], [794, 558], [984, 558]], "#bfbcb4", alpha=0.88, ss=2)
a.lines([[856, 515], [848, 557]], 1.3, "#9b978e", alpha=0.85)
a.lines([[894, 522], [886, 557]], 1.3, "#9b978e", alpha=0.8)
poly_ink([(792, 511), (770, 511), (770, 561), (792, 561)], "#e2dfd8", edge_hex="#1a1c20", edge_w=1.8)
for rx in [775, 780, 785]:
    a.lines([[rx, 514], [rx, 558]], 1.1, "#aba79f", alpha=0.85)

pad_pts = np.column_stack([996 + 31*np.cos(th), 536 + 22*np.sin(th)])
poly_ink(pad_pts, "#21242b", edge_hex="#121417", edge_w=1.8)
rim_t = np.linspace(math.pi*1.12, math.pi*1.88, 16)
rim_pts = np.vstack([
    np.column_stack([996 + 26*np.cos(rim_t), 535 + 17*np.sin(rim_t)]),
    np.column_stack([996 + 20*np.cos(rim_t[::-1]), 537 + 12*np.sin(rim_t[::-1])])
])
fill_poly(rim_pts, "#3b414d", alpha=0.75, ss=2)

poly_ink([(1222, 464), (1186, 474), (1180, 504), (1224, 496)], "#30405e", edge_hex="#141619", edge_w=1.6)
poly_ink([(1262, 462), (1280, 460), (1280, 498), (1256, 492)], "#28354e", edge_hex="#141619", edge_w=1.6)
poly_ink([(1180, 504), (1280, 496), (1280, 720), (1142, 720), (1152, 565)], "#1f2228", edge_hex="#121417", edge_w=1.8)
poly_ink([(1188, 492), (1212, 490), (1214, 540), (1184, 540)], "#2c3038", edge_hex="#121417", edge_w=1.6)
poly_ink([(1262, 488), (1280, 486), (1280, 536), (1260, 536)], "#2c3038", edge_hex="#121417", edge_w=1.6)
poly_ink([(1186, 526), (1212, 526), (1212, 538), (1186, 538)], "#4c515b", edge_hex="#121417", edge_w=1.2)
poly_ink([(1158, 594), (1222, 594), (1222, 668), (1154, 668)], "#272a31", edge_hex="#121417", edge_w=1.5)
poly_ink([(1158, 594), (1222, 594), (1222, 614), (1158, 614)], "#4f545e", edge_hex="#121417", edge_w=1.5)
poly_ink([(1240, 592), (1280, 592), (1280, 668), (1240, 668)], "#272a31", edge_hex="#121417", edge_w=1.5)
poly_ink([(1240, 592), (1280, 592), (1280, 612), (1240, 612)], "#4f545e", edge_hex="#121417", edge_w=1.5)

poly_ink([(702, 558), (740, 558), (740, 577), (700, 577)], "#1f2228", edge_hex="#111214", edge_w=1.5)
poly_ink([(620, 504), (734, 504), (734, 524), (664, 520), (620, 514)], "#2b2c30", edge_hex="#111214", edge_w=1.6)
a.lines([[658, 516], [662, 534], [692, 534], [696, 518]], 3.0, "#24262b", alpha=1.0)
a.lines([[676, 519], [674, 528]], 2.2, "#e0ac43", alpha=0.95)
poly_ink([(612, 486), (734, 486), (734, 507), (612, 507)], "#3a3d42", edge_hex="#111214", edge_w=1.6)
fill_poly([[615, 488], [730, 488], [730, 494], [615, 494]], "#555961", alpha=0.85, ss=2)
fill_poly([[616, 480], [623, 480], [623, 486], [616, 486]], "#25272b", alpha=1.0, ss=2)
fill_poly([[717, 480], [728, 480], [728, 486], [717, 486]], "#25272b", alpha=1.0, ss=2)
for sx in [712, 716, 720, 724]:
    a.lines([[sx, 491], [sx, 504]], 1.1, "#18191c", alpha=0.9)

poly_ink([(770, 510), (732, 502), (694, 512), (690, 560), (770, 561)], "#282a2f", edge_hex="#111214", edge_w=1.8)
poly_ink([(705, 514), (674, 518), (672, 527), (705, 526)], "#32343a", edge_hex="#111214", edge_w=1.4)
for fy in [531, 541, 551]:
    a.lines([[694, fy], [722, fy]], 1.3, "#141518", alpha=0.9)

face_ctrl = [
    (1204, 330), (1193, 364), (1195, 386), (1200, 412),
    (1207, 434), (1224, 444), (1252, 432), (1272, 408),
    (1277, 366), (1266, 330)
]
poly_ink(smooth_poly(face_ctrl, 8), "#d7b191", edge_hex="#1c1714", edge_w=1.8)
jaw_shade = [[1207, 432], [1224, 443], [1252, 431], [1272, 407], [1275, 378], [1262, 396], [1245, 422], [1220, 432]]
fill_poly(jaw_shade, "#bf9675", alpha=0.72, ss=2)
# Soft blur brow shadow cast by Leon's curtain bangs (using claude-drawing-skill blur)
brow_sh_mask = a.poly(np.array([[1194, 345], [1274, 345], [1274, 378], [1254, 388], [1232, 355], [1194, 366]], np.float32), ss=1)
a.fill(blur(brow_sh_mask, 2.2), "#b88c6c", alpha=0.45)
fill_poly([[1212, 368], [1218, 398], [1210, 408], [1220, 408], [1225, 370]], "#be9270", alpha=0.65, ss=2)
a.lines([[1212, 366], [1206, 402], [1215, 407]], 1.4, "#3b291e", alpha=0.88)
a.lines([[1207, 421], [1227, 421]], 1.6, "#4d3527", alpha=0.92)
a.lines([[1212, 427], [1222, 427]], 1.2, "#9a6f51", alpha=0.75)

a.lines([[1195, 362], [1214, 365]], 2.0, "#422d1e", alpha=0.95)
a.lines([[1228, 364], [1247, 362]], 2.0, "#422d1e", alpha=0.95)
poly_ink([(1197, 369), (1205, 367), (1213, 370), (1205, 372)], "#eef1f4", edge_hex="#1c1714", edge_w=1.3)
fill_poly(np.column_stack([1204 + 2.6*np.cos(th), 369.5 + 2.3*np.sin(th)]), "#4c7296", alpha=0.95, ss=2)
a.lines([[1196, 369], [1205, 367], [1214, 370]], 2.0, "#1c1714", alpha=0.98)

poly_ink([(1229, 369), (1237, 367), (1246, 370), (1237, 372)], "#eef1f4", edge_hex="#1c1714", edge_w=1.3)
fill_poly(np.column_stack([1236 + 2.6*np.cos(th), 369.5 + 2.3*np.sin(th)]), "#4c7296", alpha=0.95, ss=2)
a.lines([[1228, 369], [1237, 367], [1247, 370]], 2.0, "#1c1714", alpha=0.98)

hair_crown = [
    (1188, 355), (1186, 330), (1196, 306), (1222, 294), (1254, 296),
    (1278, 314), (1282, 344), (1280, 382), (1270, 362), (1256, 382),
    (1244, 364), (1234, 348), (1224, 366), (1215, 346), (1200, 358)
]
poly_ink(smooth_poly(hair_crown, 6), "#8e6b4a", edge_hex="#261c14", edge_w=1.7)
bang_front = smooth_poly([
    (1214, 310), (1232, 326), (1250, 354), (1258, 384),
    (1246, 368), (1232, 344), (1212, 324)
], 6)
poly_ink(bang_front, "#9b7653", edge_hex="#261c14", edge_w=1.4)
fill_poly([[1260, 330], [1280, 340], [1280, 382], [1268, 368]], "#735438", alpha=0.92, ss=2)
for h_pts in [
    [[1204, 312], [1214, 336], [1222, 360]],
    [[1222, 304], [1240, 334], [1252, 372]],
    [[1236, 304], [1258, 332], [1270, 362]],
    [[1248, 310], [1270, 334], [1278, 356]],
]:
    a.lines(smooth_curve(h_pts, 8), 1.1, "#593f29", alpha=0.82)

# Composite HIGH MARKS stamp onto PIL image
img_out = Image.fromarray(np.clip(a.img * 255.0, 0, 255).astype(np.uint8), "RGB").convert("RGBA")
stamp_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
sd = ImageDraw.Draw(stamp_layer)
sx, sy, sw, sh = 720, 158, 325, 58
sd.rounded_rectangle([sx, sy, sx + sw, sy + sh], radius=9, outline=(212, 58, 44, 235), width=5)
sd.rounded_rectangle([sx + 7, sy + 7, sx + sw - 7, sy + sh - 7], radius=6, outline=(212, 58, 44, 235), width=2)
try:
    font_hm = ImageFont.truetype(r"C:\Windows\Fonts\arialbd.ttf", 35)
except Exception:
    font_hm = ImageFont.load_default()
sd.text((sx + 28, sy + 10), "HIGH MARKS", fill=(212, 58, 44, 240), font=font_hm)
sd.rectangle([sx + 56, sy - 2, sx + 104, sy + 14], fill=(212, 58, 44, 220))
stamp_rot = stamp_layer.rotate(7.2, center=(sx + sw // 2, sy + sh // 2), resample=Image.BICUBIC)
img_out = Image.alpha_composite(img_out, stamp_rot).convert("RGB")

out_path = os.path.join(OUT_DIR, "01_claude_drawing_leon.png")
img_out.save(out_path)
print("Saved Sample 1:", out_path)
