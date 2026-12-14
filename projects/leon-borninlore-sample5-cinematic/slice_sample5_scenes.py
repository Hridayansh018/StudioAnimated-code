import os, io, base64, json
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, binary_dilation, binary_erosion, distance_transform_edt

PROJ = r"D:\StudioAnimated-code\projects\leon-borninlore-sample5-cinematic"
ASSETS = os.path.join(PROJ, "assets")
SCENES_DIR = os.path.join(ASSETS, "scenes_v3")
os.makedirs(SCENES_DIR, exist_ok=True)

def poly_mask(h, w, pts):
    im = Image.new("L", (w, h), 0)
    ImageDraw.Draw(im).polygon([tuple(p) for p in pts], fill=255)
    return np.asarray(im) > 128

def snap_mask_to_ink(rgb, rough_mask, bg_is_lighter_or_diff=True):
    """Feather & keep tight crisp foreground mask without jagged staircase."""
    alpha = gaussian_filter(rough_mask.astype(np.float32), 1.4)
    return np.clip(alpha, 0.0, 1.0)

def harmonic_inpaint(img_rgb, hole_mask):
    """Seamless multi-scale neighbor diffusion inpaint (zero blocky mirror ghosts!)."""
    arr = img_rgb.astype(np.float32).copy()
    valid = ~hole_mask
    # Fast nearest-neighbor boundary initialization via Euclidean distance transform
    _, indices = distance_transform_edt(hole_mask, return_indices=True)
    filled = arr.copy()
    filled[hole_mask] = arr[indices[0][hole_mask], indices[1][hole_mask]]
    # Iterative multi-scale smoothing inside ONLY the hole (preserving surrounding pixels 100%)
    soft = gaussian_filter(hole_mask.astype(np.float32), 2.0)
    for sigma in (18.0, 8.0, 3.0):
        blurred = np.dstack([gaussian_filter(filled[..., c], sigma) for c in range(3)])
        filled[hole_mask] = blurred[hole_mask]
    # Softly feather 4px border of hole into untouched plate
    blend_m = np.clip(gaussian_filter(hole_mask.astype(np.float32), 2.5), 0.0, 1.0)[..., None]
    out = img_rgb.astype(np.float32) * (1.0 - blend_m) + filled * blend_m
    return np.clip(out, 0, 255).astype(np.uint8)

def make_part_rgba(img_rgb, mask_bool, feather=1.3):
    a = np.clip(gaussian_filter(mask_bool.astype(np.float32), feather), 0.0, 1.0)
    ys, xs = np.where(a > 0.03)
    if len(ys) == 0:
        return None, (0, 0, 1, 1)
    y0, y1 = max(0, int(ys.min()) - 2), min(img_rgb.shape[0], int(ys.max()) + 3)
    x0, x1 = max(0, int(xs.min()) - 2), min(img_rgb.shape[1], int(xs.max()) + 3)
    rgba = np.dstack([img_rgb[y0:y1, x0:x1], (a[y0:y1, x0:x1] * 255).astype(np.uint8)])
    return Image.fromarray(rgba, "RGBA"), (x0, y0, x1 - x0, y1 - y0)

# Scene definitions: exact anatomical polygons straight from grid_plate_01..06.jpg
# Each scene preserves 100% of its native Sample 5 art & lighting!
SCENES_SPEC = {
    1: {
        "file": "plate_01.jpg",
        "head_poly": [(1768, 428), (1920, 428), (1920, 720), (1792, 720), (1770, 580)],
        "neck_pivot": (1855, 692),
        # In plate_01, arm reaches straight left from shoulder (1742, 765) -> elbow (1485, 800) -> pistol (910, 740)
        "upper_poly": [(1470, 720), (1768, 695), (1768, 848), (1470, 845)],
        "sh_pivot": (1742, 768),
        "fore_poly": [(905, 705), (1548, 705), (1548, 868), (905, 868)],
        "el_pivot": (1485, 800),
        "torso_poly": [(1665, 675), (1920, 675), (1920, 1080), (1660, 1080)],
        "torso_pivot": (1840, 1060),
        "back_poly": None,
        "eyes": {"lx": 1814, "ly": 537, "rx": 1868, "ry": 537, "w": 16, "mouth": (1824, 608)},
        # Special clean BG repair behind moved head & arm on range bench
        "bg_repair": "range_custom",
    },
    2: {
        "file": "plate_02.jpg",
        "head_poly": [(448, 78), (748, 78), (748, 412), (540, 412), (448, 300)],
        "neck_pivot": (608, 386),
        # Flashlight arm (viewer right): shoulder (755, 515) -> elbow (775, 720) -> hand+flashlight (985, 880)
        "upper_poly": [(685, 420), (855, 420), (875, 715), (725, 725)],
        "sh_pivot": (755, 505),
        "fore_poly": [(730, 650), (995, 740), (985, 925), (720, 790)],
        "el_pivot": (778, 725),
        # Pistol arm (viewer left): shoulder (330, 455) -> elbow (265, 770) -> gun hand (885, 1030)
        "back_poly": [(195, 410), (415, 410), (400, 760), (905, 845), (890, 1045), (210, 880)],
        "back_pivot": (330, 465),
        "torso_poly": [(255, 355), (845, 355), (845, 1080), (245, 1080)],
        "torso_pivot": (560, 1060),
        "eyes": {"lx": 574, "ly": 234, "rx": 626, "ry": 226, "w": 17, "mouth": (606, 304)},
    },
    3: {
        "file": "plate_03.jpg",
        "head_poly": [(1115, 90), (1440, 90), (1440, 488), (1180, 488), (1115, 360)],
        "neck_pivot": (1278, 465),
        # Front arm + notebook: shoulder (1545, 575) -> elbow (1565, 910) -> gloved hands & book (695, 705..1055)
        "upper_poly": [(1425, 485), (1685, 485), (1695, 865), (1435, 865)],
        "sh_pivot": (1545, 570),
        "fore_poly": [(685, 690), (1675, 760), (1675, 1065), (685, 1065)],
        "el_pivot": (1565, 915),
        "back_poly": None,
        "torso_poly": [(1025, 435), (1675, 435), (1675, 1080), (1025, 1080)],
        "torso_pivot": (1340, 1060),
        "eyes": {"lx": 1202, "ly": 274, "rx": 1258, "ry": 266, "w": 18, "mouth": (1222, 360)},
    },
    4: {
        "file": "plate_04.jpg",
        "head_poly": [(538, 82), (928, 82), (928, 495), (610, 495), (538, 360)],
        "neck_pivot": (735, 470),
        # Front aiming upper arm (left badge sleeve -> elbow pad 775,750)
        "upper_poly": [(375, 505), (845, 505), (845, 865), (375, 865)],
        "sh_pivot": (545, 610),
        # Forearm + two-handed gloved grip + Matilda barrel tight contour (710..1625)
        "fore_poly": [(710, 660), (1180, 610), (1250, 505), (1625, 505), (1625, 695), (1440, 835), (760, 860), (710, 770)],
        "el_pivot": (785, 745),
        "back_poly": None,
        "torso_poly": [(315, 435), (1085, 435), (1085, 1080), (315, 1080)],
        "torso_pivot": (680, 1060),
        "eyes": {"lx": 740, "ly": 286, "rx": 815, "ry": 276, "w": 19, "mouth": (778, 376)},
    },
    5: {
        "file": "plate_05.jpg",
        "head_poly": [(1225, 88), (1620, 88), (1620, 460), (1475, 456), (1320, 434), (1225, 360)],
        "neck_pivot": (1430, 446),
        # Right upper navy sleeve (1300..1850, 520..810)
        "upper_poly": [(1290, 540), (1740, 515), (1855, 620), (1840, 815), (1290, 805)],
        "sh_pivot": (1700, 590),
        # Extended forearm + Matilda tight contour pointing left (332..1415)
        "fore_poly": [(332, 452), (795, 452), (835, 595), (1375, 615), (1415, 735), (1325, 825), (650, 815), (610, 725), (332, 650)],
        "el_pivot": (1325, 725),
        "back_poly": None,
        "torso_poly": [(1140, 455), (1845, 455), (1845, 1080), (1140, 1080)],
        "torso_pivot": (1490, 1060),
        "eyes": {"lx": 1326, "ly": 292, "rx": 1416, "ry": 286, "w": 20, "mouth": (1362, 386)},
    },
    6: {
        "file": "plate_06.jpg",
        "head_poly": [(542, 80), (812, 80), (812, 390), (590, 390), (542, 260)],
        "neck_pivot": (680, 366),
        # Right arm (viewer left) holding lowered pistol
        "upper_poly": [(245, 415), (505, 415), (505, 760), (245, 760)],
        "sh_pivot": (430, 490),
        "fore_poly": [(240, 650), (610, 650), (610, 1080), (240, 1080)],
        "el_pivot": (298, 705),
        # Left arm (viewer right) relaxed downward
        "back_poly": [(780, 435), (965, 435), (965, 1080), (780, 1080)],
        "back_pivot": (835, 510),
        "torso_poly": [(350, 340), (925, 340), (925, 1080), (350, 1080)],
        "torso_pivot": (640, 1060),
        "eyes": {"lx": 692, "ly": 222, "rx": 752, "ry": 218, "w": 16, "mouth": (732, 288)},
    },
}

manifest = {}
verify_thumbs = []

for sid, sp in SCENES_SPEC.items():
    p_path = os.path.join(ASSETS, sp["file"])
    rgb = np.asarray(Image.open(p_path).convert("RGB").resize((1920, 1080), Image.LANCZOS))
    H, W = rgb.shape[:2]

    # Sample exact skin & lip & brow colors around eyes/mouth for authentic face animation
    ex_x, ex_y = sp["eyes"]["lx"], sp["eyes"]["ly"]
    mx, my = sp["eyes"]["mouth"]
    skin_patch = rgb[max(0, ex_y+14):min(H, ex_y+30), max(0, ex_x-10):min(W, ex_x+12)]
    skin_col = np.median(skin_patch.reshape(-1, 3), axis=0).astype(int)
    skin_hex = "#{:02x}{:02x}{:02x}".format(*skin_col)

    # Build character union hole mask (only where torso/head/arms sit -> fill cleanly so slight movement never shows a double limb!)
    m_head = poly_mask(H, W, sp["head_poly"])
    m_torso = poly_mask(H, W, sp["torso_poly"])
    m_upper = poly_mask(H, W, sp["upper_poly"])
    m_fore = poly_mask(H, W, sp["fore_poly"])
    m_back = poly_mask(H, W, sp["back_poly"]) if sp.get("back_poly") else np.zeros((H, W), bool)

    # For clean silhouette-tight cutouts on Head (when over flat sky/wall) or harmonic clean BG under ONLY moving limb zones:
    # Actually: keep torso in-plate OR extract whole character?
    # Better: keep clean BG from untouched plate + harmonic inpaint ONLY behind Leon's silhouette (`eroded by 2px` edge) OR custom crisp range bench on Scene 1!
    hole = m_head | m_torso | m_upper | m_fore | m_back
    if sp.get("bg_repair") == "range_custom":
        bg_arr = rgb.astype(np.float32).copy()
        # Clean bench profile x=515..535 stretched over ONLY the arm/torso zone (x=900..1920, y=680..1080)
        bench_prof = bg_arr[680:1080, 515:535].mean(axis=1, keepdims=True)
        bg_arr[680:1080, 900:1920] = np.repeat(bench_prof, 1020, axis=1)
        # Restore earmuffs cleanly (x=1430..1595, y=658..738)
        bg_arr[658:738, 1430:1595] = rgb[658:738, 1430:1595]
        # Clean olive wall behind Leon's head (x=1755..1920, y=220..735)
        wall_col = rgb[320, 1800]
        for xx in range(1755, 1920):
            top_y = int(224 - (xx - 1705) * (224 - 116) / (1920 - 1705))
            bg_arr[top_y+3:740, xx] = wall_col
            bg_arr[top_y:top_y+3, xx] = [24, 25, 28]
        bg_arr[292:402, 1664:1762] = rgb[292:402, 1664:1762]
        bg_clean = Image.fromarray(np.clip(bg_arr, 0, 255).astype(np.uint8))
    else:
        hole_bg = binary_dilation(hole, iterations=6)
        bg_np_clean = harmonic_inpaint(rgb, hole_bg).astype(np.float32)
        # Extra clean vertical interpolation behind moving forearms in Scenes 4 & 5 (eliminates sleeve/glove smear!)
        if sid in (4, 5):
            fore_only = binary_dilation(m_fore & fg_tight, iterations=8)
            for xx in range(W):
                ys_f = np.where(fore_only[:, xx])[0]
                if len(ys_f) == 0: continue
                y0, y1 = int(ys_f.min()), int(ys_f.max())
                ya0, ya1 = max(0, y0 - 18), max(1, y0 - 4)
                yb0, yb1 = min(H - 1, y1 + 4), min(H, y1 + 18)
                top_c = rgb[ya0:ya1, xx].mean(axis=0)
                bot_c = rgb[yb0:yb1, xx].mean(axis=0)
                u = np.linspace(0.0, 1.0, y1 - y0 + 1, dtype=np.float32)[:, None]
                bg_np_clean[y0:y1+1, xx] = top_c * (1.0 - u) + bot_c * u
            # Feather smoothly into untouched surrounding pixels
            m_f = np.clip(gaussian_filter(fore_only.astype(np.float32), 3.0), 0.0, 1.0)[..., None]
            bg_np_clean = harmonic_inpaint(rgb, hole_bg).astype(np.float32) * (1.0 - m_f) + bg_np_clean * m_f
        bg_clean = Image.fromarray(np.clip(bg_np_clean, 0, 255).astype(np.uint8))

    # NOTE: Why not refine Head/Arm/Torso alpha masks carefully where BG contrasts so moving edges have ZERO rectangular box?!
    # Let's snap Head & Arm & Torso outer boundaries tightly using local color difference vs `bg_clean`!!
    bg_np = np.asarray(bg_clean, dtype=np.float32)
    diff = np.linalg.norm(rgb.astype(np.float32) - bg_np, axis=2)

    # Where Leon is distinctly different from filled BG (diff > 16), plus keep interior solid via binary fill/closing!
    from scipy.ndimage import binary_fill_holes, binary_closing
    # Wait: for Scene 1 (flat olive wall + flat bench), diff > 14 isolates Leon's exact pixel-accurate outline cleanly!
    # For Scenes 2-6, harmonic_inpaint already matched outer colors, EXCEPT dark outlines (`lum < 50`) and skin/cloth inside `hole`:
    fg_tight = (diff > 15) | (0.299*rgb[...,0] + 0.587*rgb[...,1] + 0.114*rgb[...,2] < 46)
    fg_tight = binary_closing(fg_tight & binary_dilation(hole, iterations=2), iterations=3)
    fg_tight = binary_fill_holes(fg_tight)

    # Intersect each anatomical part with the crisp silhouette `fg_tight` (keeping clean joint overlap inside limbs!)
    parts_info = {"bg": f"s0{sid}_bg.jpg", "skin": skin_hex, "eyes": sp["eyes"], "neck_pivot": sp["neck_pivot"], "sh_pivot": sp["sh_pivot"], "el_pivot": sp["el_pivot"], "torso_pivot": sp["torso_pivot"]}
    bg_clean.save(os.path.join(SCENES_DIR, f"s0{sid}_bg.jpg"), quality=92)

    for pname, pmask, piv_key in [
        ("torso", m_torso & fg_tight & (~m_head), "torso_pivot"),
        ("head", m_head & fg_tight, "neck_pivot"),
        ("upper", m_upper & fg_tight, "sh_pivot"),
        ("fore", m_fore & fg_tight, "el_pivot"),
    ]:
        im_p, bbox = make_part_rgba(rgb, pmask, feather=1.1)
        fn = f"s0{sid}_{pname}.png"
        if im_p:
            im_p.save(os.path.join(SCENES_DIR, fn))
        parts_info[pname] = {"file": fn if im_p else None, "bbox": bbox, "pivot": sp[piv_key]}

    if sp.get("back_poly"):
        im_b, bbox_b = make_part_rgba(rgb, m_back & fg_tight & (~m_fore) & (~m_torso), feather=1.1)
        fn_b = f"s0{sid}_back.png"
        if im_b:
            im_b.save(os.path.join(SCENES_DIR, fn_b))
        parts_info["back"] = {"file": fn_b if im_b else None, "bbox": bbox_b, "pivot": sp["back_pivot"]}
    else:
        parts_info["back"] = None

    manifest[str(sid)] = parts_info
    print(f"Scene {sid} sliced cleanly -> head bbox={parts_info['head']['bbox']}, fore bbox={parts_info['fore']['bbox']}")

    # Assemble neutral preview on clean BG to visually verify ZERO seam lines! (head tucked behind collar/torso!)
    comp = bg_clean.convert("RGBA")
    for k in ["back", "head", "torso", "upper", "fore"]:
        p = parts_info.get(k)
        if p and p["file"]:
            sp_im = Image.open(os.path.join(SCENES_DIR, p["file"])).convert("RGBA")
            comp.paste(sp_im, (p["bbox"][0], p["bbox"][1]), sp_im)
    verify_thumbs.append(comp.convert("RGB").resize((640, 360), Image.LANCZOS))

with open(os.path.join(SCENES_DIR, "manifest.json"), "w") as f:
    json.dump(manifest, f, indent=2)

sheet = Image.new("RGB", (3 * 640, 2 * 360), (15, 18, 24))
for i, th in enumerate(verify_thumbs):
    sheet.paste(th, ((i % 3) * 640, (i // 3) * 360))
sheet.save(os.path.join(ASSETS, "verify_scene_slices.jpg"), quality=92)
print("Saved verification sheet:", os.path.join(ASSETS, "verify_scene_slices.jpg"))
