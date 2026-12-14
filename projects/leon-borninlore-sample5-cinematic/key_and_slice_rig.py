import os, json
from collections import deque
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, binary_dilation

def chroma_key_rgba(im_rgb, green_thresh=38):
    arr = np.asarray(im_rgb, dtype=np.float32)
    h, w = arr.shape[:2]
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    # Pure neon green dominance metric
    g_dom = g - np.maximum(r, b)
    is_green = (g_dom > green_thresh) & (g > 90)

    # Border flood-fill so we ONLY key exterior green background
    visited = np.zeros((h, w), dtype=bool)
    q = deque()
    for x in range(w):
        if is_green[0, x]: visited[0, x] = True; q.append((0, x))
        if is_green[h - 1, x]: visited[h - 1, x] = True; q.append((h - 1, x))
    for y in range(h):
        if is_green[y, 0]: visited[y, 0] = True; q.append((y, 0))
        if is_green[y, w - 1]: visited[y, w - 1] = True; q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        for dy, dx in ((-1,0),(1,0),(0,-1),(0,1)):
            ny, nx = cy + dy, cx + dx
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and is_green[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    alpha = (~visited).astype(np.float32)
    # Softly suppress green fringe along border rim
    rim = binary_dilation(visited, iterations=2) & (~visited)
    spill = rim & (g > np.maximum(r, b))
    arr_out = arr.copy()
    arr_out[spill, 1] = np.minimum(arr_out[spill, 1], np.maximum(r[spill], b[spill]) + 4.0)
    # Slight feather on 1px outer transition
    alpha = np.where(rim, np.clip(1.0 - (g_dom / 110.0), 0.0, 1.0), alpha)
    alpha = np.clip(gaussian_filter(alpha, 0.45), 0.0, 1.0)
    rgba = np.dstack([np.clip(arr_out, 0, 255), np.clip(alpha * 255.0, 0, 255)]).astype(np.uint8)
    return Image.fromarray(rgba, "RGBA")

def tight_crop(im_rgba, pad=8):
    arr = np.asarray(im_rgba)
    ys, xs = np.where(arr[..., 3] > 20)
    if len(ys) == 0:
        return im_rgba
    y0 = max(0, int(ys.min()) - pad)
    y1 = min(arr.shape[0], int(ys.max()) + pad + 1)
    x0 = max(0, int(xs.min()) - pad)
    x1 = min(arr.shape[1], int(xs.max()) + pad + 1)
    return im_rgba.crop((x0, y0, x1, y1))

def split_top_bottom_and_key(src_path, out_top, out_bot):
    im = Image.open(src_path).convert("RGB")
    rgba = chroma_key_rgba(im)
    arr = np.asarray(rgba)
    # Find row with minimum foreground pixels around the vertical middle
    row_sum = (arr[..., 3] > 25).sum(axis=1)
    h = arr.shape[0]
    mid_band = row_sum[int(h * 0.25):int(h * 0.75)]
    split_y = int(h * 0.25) + int(np.argmin(mid_band))
    top_part = tight_crop(rgba.crop((0, 0, arr.shape[1], split_y)))
    bot_part = tight_crop(rgba.crop((0, split_y, arr.shape[1], h)))
    top_part.save(out_top)
    bot_part.save(out_bot)
    return split_y, top_part.size, bot_part.size

if __name__ == "__main__":
    print("key_and_slice_rig helper ready.")
