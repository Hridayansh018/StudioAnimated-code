# Set kit: a small-town main street at night (original). Muted slate shopfronts with lit interiors, a wet road,
# sidewalk props, distant towers and a mountain ridge, one streetlamp with a visible cone. Units: metres; road along X,
# camera looks +Y (the far sidewalk and shops are at y 3.25 .. 12).
import math

SHOPS = [('DINER', '#4a3236', '#8c3b34'), ('HARDWARE', '#2f3d38', '#4f6b55'), ('PHARMACY', '#2b3a4f', '#3f6a96'), ('BOOKS', '#3e3a34', '#8a6d3b'),
         ('TAILOR', '#36324a', '#5d4f7c'), ('FEED & SEED', '#3a3a30', '#7a6e3a'), ('LAUNDRY', '#2b3c40', '#3f7777'), ('BAKERY', '#463a36', '#8a5a44')]
LIT = ('DINER', 'PHARMACY', 'FEED & SEED', 'BAKERY')

def build(ctx, L, lamp_x=4.0, x_start=-19.0):
    T, box, cyl = L.toon, L.box, L.cyl
    out = {}
    # ground
    box(ctx, 'road', -40, 40, -14, 3.0, -0.1, 0.0, T('#1f242d', sheen='#2c3340', sheen_rough=0.32), col='BG')
    box(ctx, 'curb', -40, 40, 3.0, 3.25, 0, 0.15, T('#3a4150'))
    box(ctx, 'sidewalk', -40, 40, 3.25, 7.0, 0, 0.14, T('#2a303b'), col='BG')
    for i in range(-14, 15): box(ctx, f'slab{i}', i * 2.4 - 0.01, i * 2.4 + 0.01, 3.25, 7.0, 0.14, 0.141, T('#20252e'), col='BG')
    for i in range(-12, 13): box(ctx, f'dash{i}', i * 3.2, i * 3.2 + 1.7, -2.6, -2.45, 0.0, 0.004, T('#8a7a46'), col='BG')
    pud = T('#161a22', sheen='#3a4458', sheen_rough=0.04)
    for i, (px, py, rx, ry) in enumerate([(-1.5, -1.0, 1.6, 0.5), (2.8, 1.2, 1.2, 0.35), (-6.0, -3.5, 2.2, 0.7), (6.5, -0.4, 1.4, 0.45)]):
        L.disc(ctx, f'puddle{i}', px, py, rx, ry, 0.003, pud, k=20, wobble=0.15, seed=i)
    L.disc(ctx, 'manhole', 0.8, -1.4, 0.5, 0.5, 0.01, T('#2c313b'), k=32, col='SET')
    # shopfronts
    signtxt, lit_win, dark_win = L.glow('#efe3c8', 1.2), L.glow('#e0a85a', 1.5), T('#141a26')
    trim, door_m, shelf, glass_m = T('#1a1f2a'), T('#151922'), T('#2a2622'), L.glass()
    x = x_start; up_rects, up_idx = [], []
    for i, (name, wall, awn) in enumerate(SHOPS):
        x0, x1 = x, x + 4.6; h = 4.6 + L.hsh(i, 1) * 2.2; wm = T(wall)
        wx0, wx1, wz0, wz1 = x0 + 0.35, x1 - 1.55, 0.55, 2.6; dx0, dx1 = x1 - 1.3, x1 - 0.4
        box(ctx, f'pierL{i}', x0, wx0, 7.0, 12.0, 0, wz1, wm); box(ctx, f'pierM{i}', wx1, dx0, 7.0, 12.0, 0, wz1, wm); box(ctx, f'pierR{i}', dx1, x1, 7.0, 12.0, 0, wz1, wm)
        box(ctx, f'above{i}', x0, x1, 7.0, 12.0, wz1, h, wm); box(ctx, f'sill{i}', wx0, wx1, 7.0, 12.0, 0, wz0, wm); box(ctx, f'overdoor{i}', dx0, dx1, 7.0, 12.0, 2.4, wz1, wm)
        box(ctx, f'cornice{i}', x0 - 0.06, x1 + 0.06, 6.85, 7.0, h - 0.35, h, trim); box(ctx, f'sillcap{i}', wx0 - 0.05, wx1 + 0.05, 6.88, 7.0, wz0 - 0.06, wz0, trim)
        box(ctx, f'door{i}', dx0, dx1, 7.08, 7.14, 0, 2.4, door_m); box(ctx, f'doorglass{i}', dx0 + 0.15, dx1 - 0.15, 7.07, 7.08, 1.2, 2.2, dark_win)
        lit = name in LIT
        box(ctx, f'room{i}', wx0, wx1, 9.4, 9.5, wz0, wz1, L.glow(L.hexmix('#e0b070', wall, 0.25), 0.9) if lit else T('#11151d'))
        box(ctx, f'roomL{i}', wx0, wx0 + 0.05, 7.0, 9.4, wz0, wz1, T(L.hexmix(wall, '#000000', 0.4)))
        for s, sz in enumerate((0.95, 1.5, 2.05)):
            box(ctx, f'shelf{i}_{s}', wx0 + 0.2, wx1 - 0.2, 8.9, 9.3, sz, sz + 0.04, shelf)
            for g_ in range(int((wx1 - wx0 - 0.5) / 0.32)):
                if L.hsh(i * 31 + s * 7 + g_, 9) > 0.35:
                    gx = wx0 + 0.3 + g_ * 0.32; gh = 0.12 + L.hsh(i + s + g_, 10) * 0.22
                    box(ctx, f'good{i}_{s}_{g_}', gx, gx + 0.2, 9.0, 9.2, sz + 0.04, sz + 0.04 + gh, T(L.hexmix(['#6a4a3a', '#3d5266', '#6b6a4a', '#5a3a4a'][g_ % 4], '#1a1a1a', 0.35)))
        box(ctx, f'counter{i}', wx0 + 0.3, wx0 + 1.4, 7.7, 8.2, 0, 1.0, T(L.hexmix(wall, '#000000', 0.25)))
        if lit:
            L.light(ctx, f'spill{i}', 'AREA', ((wx0 + wx1) / 2, 6.7, 1.6), (-90, 0, 0), 70, '#ffc27a', volume=0.2, spec=0.0).data.size = 2.4
        box(ctx, f'mullion{i}', (wx0 + wx1) / 2 - 0.03, (wx0 + wx1) / 2 + 0.03, 6.98, 7.02, wz0, wz1, trim)
        L.mesh(ctx, f'glass{i}', [(wx0, 7.0, wz0), (wx1, 7.0, wz0), (wx1, 7.0, wz1), (wx0, 7.0, wz1)], [(0, 1, 2, 3)], [glass_m], col='FX')
        am = T(awn); v = [(x0 + 0.1, 7.0, 3.55), (x1 - 0.1, 7.0, 3.55), (x1 - 0.1, 6.15, 3.0), (x0 + 0.1, 6.15, 3.0), (x0 + 0.1, 6.15, 2.7), (x1 - 0.1, 6.15, 2.7)]
        L.mesh(ctx, f'awning{i}', v, [(0, 1, 2, 3), (3, 2, 5, 4)], [am])
        L.text(ctx, name, (x0 + x1) / 2, 6.13, 2.86, 0.3 if len(name) > 8 else 0.34, signtxt)
        for r in range(int((h - 4.2) / 1.6) + 1):
            for c in range(3):
                ux = x0 + 0.7 + c * 1.35; uz = 4.1 + r * 1.6
                if uz + 0.85 < h - 0.45: up_rects.append((ux, ux + 0.6, uz, uz + 0.85)); up_idx.append(1 if L.hsh(i * 13 + r * 3 + c, 3) > 0.72 else 0)
        x = x1 + 0.25
    L.quads(ctx, 'upper_windows', up_rects, [dark_win, lit_win], up_idx, 6.98)
    # sidewalk props
    yel, red = T('#c9a227'), T('#9a3a2c')
    for bx in (6.3, 7.6, -10.5, -9.2): cyl(ctx, f'bollard{bx}', bx, 3.55, 0.14, 1.0, 0.11, yel); cyl(ctx, f'bcap{bx}', bx, 3.55, 1.0, 1.06, 0.12, trim)
    cyl(ctx, 'hyd_base', 2.4, 3.7, 0.14, 0.24, 0.17, red); cyl(ctx, 'hyd_body', 2.4, 3.7, 0.24, 0.78, 0.12, red); cyl(ctx, 'hyd_cap', 2.4, 3.7, 0.78, 0.88, 0.09, red)
    cyl(ctx, 'bin', -1.4, 6.3, 0.14, 1.05, 0.3, T('#2f3d36')); cyl(ctx, 'bin_lid', -1.4, 6.3, 1.05, 1.12, 0.33, trim)
    box(ctx, 'newsbox', -7.6, -7.1, 6.2, 6.65, 0.14, 1.25, T('#2f4f7a'))
    box(ctx, 'mailbox', 3.2, 3.75, 6.1, 6.6, 0.6, 1.35, T('#2a3d6a')); box(ctx, 'mailbox_leg', 3.4, 3.55, 6.28, 6.42, 0.14, 0.6, trim)
    # far: towers (thin ink), ridge, sky
    tower = T('#161d2b')
    for i in range(16):
        tx0 = -48 + i * 6.2 + L.hsh(i, 4) * 1.5; tw = 4.5 + L.hsh(i, 5) * 1.5; th = 12 + L.hsh(i, 6) * 18; ty = 26 + L.hsh(i, 7) * 8
        box(ctx, f'tower{i}', tx0, tx0 + tw, ty, ty + 6, 0, th, tower, col='FAR')
        rects = [(tx0 + 0.4 + c * 1.4, tx0 + 1.0 + c * 1.4, 1.5 + r * 2.2, 2.4 + r * 2.2) for r in range(int(th / 2.2)) for c in range(int(tw / 1.4)) if L.hsh(i * 97 + r * 7 + c, 8) > 0.8]
        if rects: L.quads(ctx, f'tower_windows{i}', rects, [lit_win], [0] * len(rects), ty - 0.02, col='BG')
    pts = [(-130 + j * 6, 70, 14 + 10 * math.sin(j * 0.55) + 6 * L.hsh(j, 11)) for j in range(45)]
    L.mesh(ctx, 'ridge', [(-130, 70, -5)] + pts + [(134, 70, -5)], [tuple(range(len(pts) + 2))], [L.glow('#1b2234', 1.0)], col='BG')
    L.mesh(ctx, 'sky', [(-140, 85, -5), (140, 85, -5), (140, 85, 70), (-140, 85, 70)], [(0, 1, 2, 3)], [L.sky([(0, '#33405e'), (0.45, '#1d2640'), (0.8, '#0a0e17')])], col='BG')
    # the streetlamp (the key light of the street)
    pole = T('#2a303b')
    cyl(ctx, 'pole', lamp_x, 3.4, 0, 5.2, 0.07, pole); box(ctx, 'arm', lamp_x - 0.04, lamp_x + 0.04, 3.35, 4.05, 5.08, 5.16, pole)
    box(ctx, 'lamphead', lamp_x - 0.22, lamp_x + 0.22, 3.7, 4.22, 4.92, 5.1, pole); box(ctx, 'lampglass', lamp_x - 0.18, lamp_x + 0.18, 3.74, 4.18, 4.9, 4.92, L.glow('#fff0cf', 8), col='FX')
    out['lamp'] = L.light(ctx, 'streetlamp', 'SPOT', (lamp_x, 3.96, 4.88), (0, 0, 0), 3600, '#ffd9a0', size_deg=66, blend=0.12, radius=0.1, volume=2.0)
    out['lamp_beam'] = L.beam(ctx, 'lampbeam', out['lamp'], 4.8, 2.9, '#ffe2b0', 0.2)
    L.light(ctx, 'farlamp', 'SPOT', (-12.0, 4.25, 4.9), (0, 0, 0), 900, '#cfe0ff', size_deg=70, blend=0.15)
    L.light(ctx, 'moon', 'SUN', (0, 0, 10), (60, 0, -150), 0.35, '#9fb6d8')
    return out

def flicker(t):
    """deterministic sodium-lamp flicker: mostly steady, two short dips"""
    d = 0.0
    for t0, w, a in ((1.7, 0.12, 0.55), (1.95, 0.06, 0.35), (4.9, 0.1, 0.4)):
        if abs(t - t0) < w: d = max(d, a * (1 - abs(t - t0) / w))
    return 1 - d
