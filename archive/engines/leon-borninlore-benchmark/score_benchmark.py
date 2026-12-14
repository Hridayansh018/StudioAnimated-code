import os, json
import numpy as np
from PIL import Image, ImageDraw, ImageFont

BASE = r"d:\StudioAnimated-code\animation skill\leon-borninlore-benchmark"
REF_PATH = os.path.join(BASE, "refs", "ref_borninlore_054.png")
SAMPLES_DIR = os.path.join(BASE, "samples")

def box_blur(img, r=5):
    """Fast 2D separable box mean filter via cumulative sum."""
    w = 2 * r + 1
    out = img.astype(np.float64)
    for ax in (0, 1):
        pad = [(0, 0), (0, 0)]
        pad[ax] = (r + 1, r)
        c = np.cumsum(np.pad(out, pad, mode="edge"), axis=ax)
        hi = np.take(c, np.arange(w, c.shape[ax]), axis=ax)
        lo = np.take(c, np.arange(0, c.shape[ax] - w), axis=ax)
        out = (hi - lo) / w
    return out

def ssim_score(a, b):
    """Luminance SSIM (Wang et al. 2004) in [0, 100]%."""
    C1 = (0.01 * 255) ** 2
    C2 = (0.03 * 255) ** 2
    ya = 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
    yb = 0.299 * b[..., 0] + 0.587 * b[..., 1] + 0.114 * b[..., 2]
    mu_a = box_blur(ya, 5)
    mu_b = box_blur(yb, 5)
    sig_a2 = np.maximum(0.0, box_blur(ya * ya, 5) - mu_a * mu_a)
    sig_b2 = np.maximum(0.0, box_blur(yb * yb, 5) - mu_b * mu_b)
    sig_ab = box_blur(ya * yb, 5) - mu_a * mu_b
    num = (2.0 * mu_a * mu_b + C1) * (2.0 * sig_ab + C2)
    den = (mu_a ** 2 + mu_b ** 2 + C1) * (sig_a2 + sig_b2 + C2)
    return float(np.mean(num / den) * 100.0)

def sobel_edge_cos(a, b):
    """Normalized Sobel gradient magnitude cosine similarity in [0, 100]%."""
    def grad_mag(img):
        g = (0.299 * img[..., 0] + 0.587 * img[..., 1] + 0.114 * img[..., 2]).astype(np.float64)
        p = np.pad(g, 1, mode="edge")
        gx = (p[:-2, 2:] + 2 * p[1:-1, 2:] + p[2:, 2:]) - (p[:-2, :-2] + 2 * p[1:-1, :-2] + p[2:, :-2])
        gy = (p[2:, :-2] + 2 * p[2:, 1:-1] + p[2:, 2:]) - (p[:-2, :-2] + 2 * p[:-2, 1:-1] + p[:-2, 2:])
        mag = np.sqrt(gx * gx + gy * gy)
        # Soft blur by 2px so sub-pixel line shifts match contour cleanly
        return box_blur(mag, 2)
    ea = grad_mag(a).ravel()
    eb = grad_mag(b).ravel()
    denom = np.linalg.norm(ea) * np.linalg.norm(eb) + 1e-8
    return float((np.dot(ea, eb) / denom) * 100.0)

def color_hist_sim(a, b, bins=32):
    """Per-channel Bhattacharyya histogram overlap in [0, 100]%."""
    scores = []
    for ch in range(3):
        ha, _ = np.histogram(a[..., ch], bins=bins, range=(0, 256), density=True)
        hb, _ = np.histogram(b[..., ch], bins=bins, range=(0, 256), density=True)
        ha /= (ha.sum() + 1e-12)
        hb /= (hb.sum() + 1e-12)
        scores.append(float(np.sum(np.sqrt(ha * hb))))
    return float(np.mean(scores) * 100.0)

def pixel_sim(a, b):
    """Direct L1 pixel agreement 1 - MAE/255 in [0, 100]%."""
    mae = np.mean(np.abs(a.astype(np.float64) - b.astype(np.float64)))
    return float((1.0 - mae / 255.0) * 100.0)

def eval_pair(ref_arr, sample_arr):
    s = ssim_score(ref_arr, sample_arr)
    e = sobel_edge_cos(ref_arr, sample_arr)
    c = color_hist_sim(ref_arr, sample_arr)
    p = pixel_sim(ref_arr, sample_arr)
    comp = 0.35 * s + 0.25 * e + 0.20 * c + 0.20 * p
    return {
        "ssim": round(s, 2),
        "edge": round(e, 2),
        "color": round(c, 2),
        "pixel": round(p, 2),
        "composite": round(comp, 2),
    }

def main():
    ref_im = Image.open(REF_PATH).convert("RGB").resize((1280, 720), Image.LANCZOS)
    ref_arr = np.asarray(ref_im)
    # Tight Leon Bust + Arm + Gun crop (x=600..1280, y=280..720)
    LEON_BOX = (600, 280, 1280, 720)
    ref_leon = np.asarray(ref_im.crop(LEON_BOX))

    candidates = [
        ("Sample 1: claude-drawing-skill", "01_claude_drawing_leon.png"),
        ("Sample 2: svg-char + char-rigging", "02_svg_rig_leon.png"),
        ("Sample 3: painted-anim + canvas", "03_canvas_painted_leon.png"),
        ("Sample 4: pixelfx (Bayer 2-buf)", "04_pixelfx_leon.png"),
        ("Sample 5: ai-graphic-design", "05_ai_design_leon.png"),
    ]

    results = []
    loaded = []
    for label, fname in candidates:
        fpath = os.path.join(SAMPLES_DIR, fname)
        if not os.path.exists(fpath):
            print(f"[SKIP missing] {fpath}")
            continue
        im = Image.open(fpath).convert("RGB").resize((1280, 720), Image.LANCZOS)
        arr = np.asarray(im)
        arr_leon = np.asarray(im.crop(LEON_BOX))
        full_scores = eval_pair(ref_arr, arr)
        leon_scores = eval_pair(ref_leon, arr_leon)
        results.append({
            "label": label,
            "file": fname,
            "full": full_scores,
            "leon_crop": leon_scores,
        })
        loaded.append((label, im, full_scores, leon_scores))

    out_json = os.path.join(BASE, "benchmark_scores.json")
    with open(out_json, "w") as f:
        json.dump(results, f, indent=2)

    print("\n=== BORN IN LORE PIXEL & CHARACTER SIMILARITY BENCHMARK ===")
    print(f"{'Sample':36s} | {'Full SSIM':9s} {'Full Comp':9s} | {'Leon SSIM':9s} {'Leon Edge':9s} {'Leon Col':8s} {'Leon Comp':9s}")
    print("-" * 108)
    for r in results:
        fs, ls = r["full"], r["leon_crop"]
        print(f"{r['label']:36s} | {fs['ssim']:7.2f}%  {fs['composite']:7.2f}%  | {ls['ssim']:7.2f}%  {ls['edge']:7.2f}%  {ls['color']:6.2f}%  {ls['composite']:7.2f}%")

    # Generate side-by-side comparison contact sheet (2 cols x 3 rows: Ref + 5 samples)
    TW, TH = 640, 360
    HEADER_H = 54
    CELL_HEAD = 44
    COLS, ROWS = 2, 3
    SHEET_W = COLS * TW + 36
    SHEET_H = HEADER_H + ROWS * (TH + CELL_HEAD) + 24
    sheet = Image.new("RGB", (SHEET_W, SHEET_H), (18, 21, 27))
    draw = ImageDraw.Draw(sheet)
    try:
        f_title = ImageFont.truetype(r"C:\Windows\Fonts\arialbd.ttf", 24)
        f_sub = ImageFont.truetype(r"C:\Windows\Fonts\arialbd.ttf", 16)
        f_sm = ImageFont.truetype(r"C:\Windows\Fonts\arial.ttf", 14)
    except Exception:
        f_title = f_sub = f_sm = ImageFont.load_default()

    draw.text((16, 12), "LEON S. KENNEDY — @Borninlore Style Remake & Similarity Benchmark (RE2R)", fill=(245, 247, 250), font=f_title)

    cards = [("REFERENCE: @Borninlore (0:54)", ref_im, None, None)] + loaded
    for idx, (lbl, im, fs, ls) in enumerate(cards):
        col = idx % COLS
        row = idx // COLS
        x0 = 12 + col * (TW + 12)
        y0 = HEADER_H + row * (TH + CELL_HEAD)
        draw.rectangle([x0, y0, x0 + TW, y0 + CELL_HEAD], fill=(28, 33, 42))
        draw.text((x0 + 8, y0 + 5), lbl, fill=(240, 210, 95) if idx == 0 else (235, 240, 248), font=f_sub)
        if fs and ls:
            stat = f"Full Comp: {fs['composite']:.1f}% (SSIM {fs['ssim']:.1f}%) | Leon Crop: {ls['composite']:.1f}% (Edge {ls['edge']:.1f}%, Col {ls['color']:.1f}%)"
        else:
            stat = "Ground-Truth Target Frame (1280x720) — R.P.D. Shooting Range"
        draw.text((x0 + 8, y0 + 25), stat, fill=(168, 212, 178) if idx > 0 else (180, 195, 215), font=f_sm)
        thumb = im.resize((TW, TH), Image.LANCZOS)
        sheet.paste(thumb, (x0, y0 + CELL_HEAD))

    sheet_path = os.path.join(BASE, "benchmark_comparison.png")
    sheet.save(sheet_path)
    print("\nSaved visual comparison sheet:", sheet_path)

if __name__ == "__main__":
    main()
