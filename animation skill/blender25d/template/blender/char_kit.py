"""Shared Blender 2.5D Anime Cel Character, Garment, Hair, Motion & Lighting Kit.

Implements the strict Blender 2.5D pipeline rules (references/character_rules.md):
- 8-head realistic anime/human stature scaled by height_m
- Tapered upper neck + V-shaped under-jaw cel shadow ring (SHAD_IDX)
- Closed-loop collar rib + hidden inner seam ring (SEAM_IDX, zero skin sliver gap)
- Downward diagonal trapezius-to-deltoid slope flush into sculpted arm cap
- Sculpted arms (deltoid -> sleeve cuff -> bicep -> elbow pinch -> brachioradialis -> slim wrist)
- Sculpted garment tension folds & hem gathers (shirt, dress, jacket, tunic) + capped skirts
- Tight limb-centered straps (1.02x radius on (STX+dx, dy), never bridging thigh gap)
- Close-fitting 3D hair + tucked nape locks paired with HEAD_MASK for the 2D face kit
"""
import math
import bmesh
import bpy
from mathutils import Euler, Matrix, Quaternion, Vector
from mathutils.bvhtree import BVHTree

def V(x, y=None, z=None):
    return Vector(x) if y is None else Vector((x, y, 0.0 if z is None else z))

X, Y, Z = V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)
FWD = V(0, -1, 0)
TAU = math.tau

clamp = lambda v, a=0.0, b=1.0: a if v < a else (b if v > b else v)
lerp = lambda a, b, t: a + (b - a) * t
sstep = lambda a, b, x: (lambda u: u * u * (3 - 2 * u))(clamp((x - a) / (b - a))) if b != a else (0.0 if x < a else 1.0)
io2 = lambda t: 2 * t * t if t < 0.5 else 1 - (-2 * t + 2) ** 2 / 2
Rq = lambda ax, ang: Quaternion(ax, ang)

def setp(o, k, v):
    if hasattr(o, k):
        setattr(o, k, v)

def lin(h):
    h = h.lstrip('#')
    r, g, b = (int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))
    c = lambda x: x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4
    return (c(r), c(g), c(b), 1.0)

def ang_lerp(a, b, k):
    d = (b - a + math.pi) % TAU - math.pi
    return a + d * k

def track(keys, t, ease=io2):
    if t <= keys[0][0]:
        return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t <= b:
            u = ease((t - a) / (b - a)) if b > a else 1.0
            if isinstance(va, dict):
                ks = set(va) | set(vb)
                return {k: lerp(va.get(k, 0.0), vb.get(k, 0.0), u) for k in ks}
            return lerp(va, vb, u)
    return keys[-1][1]

def frame_q(y_rest, z_rest, y_new, z_new):
    def B(y, z):
        y = y.normalized()
        z = (z - y * z.dot(y)).normalized()
        x = y.cross(z)
        return Matrix((x, y, z)).transposed()
    return (B(y_new, z_new) @ B(y_rest, z_rest).transposed()).to_quaternion()

def orth(v, axis):
    w = v - axis * v.dot(axis)
    return w.normalized() if w.length > 1e-6 else None

# ---------------- Scene & Material Setup ----------------
def init_scene(fps=30, dur=14.0, pct=100, samples=16, world_col='#7eb6db'):
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o, do_unlink=True)
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_EEVEE'
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1920, 1080, pct
    sc.render.fps = fps
    nf = int(dur * fps)
    sc.frame_start, sc.frame_end = 1, nf
    sc.view_settings.view_transform = 'Standard'
    setp(sc.view_settings, 'look', 'None')
    for k, v in [('taa_render_samples', samples), ('use_raytracing', False), ('use_shadows', True), ('shadow_resolution_scale', 1.0)]:
        setp(sc.eevee, k, v)
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGB'

    w = bpy.data.worlds.new('world')
    sc.world = w
    w.use_nodes = True
    wn = w.node_tree.nodes
    wn.clear()
    wo = wn.new('ShaderNodeOutputWorld')
    wbg = wn.new('ShaderNodeBackground')
    wbg.inputs['Color'].default_value = lin(world_col)
    wbg.inputs['Strength'].default_value = 1.0
    w.node_tree.links.new(wbg.outputs[0], wo.inputs['Surface'])

    char_col = bpy.data.collections.new('chars')
    set_col = bpy.data.collections.new('set')
    sc.collection.children.link(char_col)
    sc.collection.children.link(set_col)
    return sc, char_col, set_col, nf

def new_mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    return m, nt, nt.nodes.new('ShaderNodeOutputMaterial')

def toon(name, lit_col, sh_col, thresh=0.35):
    m, nt, out = new_mat(name)
    N, L = nt.nodes, nt.links
    d = N.new('ShaderNodeBsdfDiffuse')
    s2r = N.new('ShaderNodeShaderToRGB')
    bw = N.new('ShaderNodeRGBToBW')
    gt = N.new('ShaderNodeMath')
    gt.operation = 'GREATER_THAN'
    gt.inputs[1].default_value = thresh
    mix = N.new('ShaderNodeMixRGB')
    mix.inputs[1].default_value = lin(sh_col)
    mix.inputs[2].default_value = lin(lit_col)
    em = N.new('ShaderNodeEmission')
    L.new(d.outputs[0], s2r.inputs[0])
    L.new(s2r.outputs['Color'], bw.inputs[0])
    L.new(bw.outputs[0], gt.inputs[0])
    L.new(gt.outputs[0], mix.inputs['Fac'])
    L.new(mix.outputs[0], em.inputs['Color'])
    L.new(em.outputs[0], out.inputs['Surface'])
    return m

def flat(name, col):
    m, nt, out = new_mat(name)
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = lin(col)
    nt.links.new(em.outputs[0], out.inputs['Surface'])
    return m

def make_ink_mat():
    ink = flat('ink', '#181416')
    ink.use_backface_culling = True
    setp(ink, 'use_backface_culling_shadow', True)
    return ink

def mk(name, verts, faces, mats, mat_idx=None, col=None, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    if mat_idx:
        for p, i in zip(me.polygons, mat_idx):
            p.material_index = i
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    me.update()
    ob = bpy.data.objects.new(name, me)
    (col or bpy.context.scene.collection).objects.link(ob)
    for m in mats:
        ob.data.materials.append(m)
    return ob

def ring(c, u, v, rx, ry, n, pe=2.0):
    out = []
    for i in range(n):
        a = TAU * i / n
        ca, sa = math.cos(a), math.sin(a)
        out.append(c + u * (math.copysign(abs(ca) ** (2 / pe), ca) * rx) + v * (math.copysign(abs(sa) ** (2 / pe), sa) * ry))
    return out

def ring_fb(c, hw, hf, hb, n, pe=2.8):
    out = []
    for i in range(n):
        a = TAU * i / n
        ca, sa = math.cos(a), math.sin(a)
        x = math.copysign(abs(ca) ** (2 / pe), ca) * hw
        yv = math.copysign(abs(sa) ** (2 / pe), sa)
        out.append(c + V(x, yv * (hb if yv > 0 else hf), 0))
    return out

def loft(rings, cap0=None, cap1=None):
    n = len(rings[0])
    verts = [v for r in rings for v in r]
    faces = []
    for j in range(len(rings) - 1):
        for i in range(n):
            faces.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    if cap0 is not None:
        ci = len(verts)
        verts.append(cap0)
        faces += [(ci, (i + 1) % n, i) for i in range(n)]
    if cap1 is not None:
        ci = len(verts)
        verts.append(cap1)
        b = (len(rings) - 1) * n
        faces += [(ci, b + i, b + (i + 1) % n) for i in range(n)]
    return verts, faces

def tube(pts, radii, n, up, pe=2.0, cap0=True, cap1=True):
    rings = []
    u = up
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        u = orth(u, t) or orth(X, t)
        b = t.cross(u)
        r = radii[i]
        rx, ry = (r, r) if isinstance(r, (int, float)) else r
        rings.append(ring(p, u, b, rx, ry, n, pe))
    d0 = (pts[0] - pts[1]).normalized()
    d1 = (pts[-1] - pts[-2]).normalized()
    r0 = radii[0] if isinstance(radii[0], (int, float)) else min(radii[0])
    r1 = radii[-1] if isinstance(radii[-1], (int, float)) else min(radii[-1])
    return loft(rings, pts[0] + d0 * r0 * 0.25 if cap0 else None, pts[-1] + d1 * r1 * 0.25 if cap1 else None)

def outline(ob, ink_mat, outlined_list, px=2.4, anchor=None):
    ob.data.materials.append(ink_mat)
    s = ob.modifiers.new('ink', 'SOLIDIFY')
    s.thickness = 0.004
    s.offset = 1.0
    s.use_flip_normals = True
    s.use_rim = False
    s.material_offset = 64
    setp(s, 'use_even_offset', True)
    outlined_list.append((ob, s, px, anchor))
    return s

def subsurf(ob, lv=1, rlv=2):
    s = ob.modifiers.new('subd', 'SUBSURF')
    s.levels = lv
    s.render_levels = rlv
    return s

def bands(c, spec, w=0.03):
    out = {}
    for bn, lo, hi in spec:
        out[bn] = out.get(bn, 0) + sstep(lo - w, lo + w, c) * (1 - sstep(hi - w, hi + w, c))
    return out

def skin(ob, ARM, weights_fn):
    groups = {}
    for v in ob.data.vertices:
        w = weights_fn(v.co)
        tot = sum(w.values()) or 1.0
        for bn, wv in w.items():
            if wv > 1e-4:
                if bn not in groups:
                    groups[bn] = ob.vertex_groups.new(name=bn)
                groups[bn].add([v.index], wv / tot, 'REPLACE')
    md = ob.modifiers.new('arm', 'ARMATURE')
    md.object = ARM
    md.use_deform_preserve_volume = True
    ob.parent = ARM

def bone_parent(ob, ARM, REST, bn):
    ob.parent = ARM
    ob.parent_type = 'BONE'
    ob.parent_bone = bn
    ob.matrix_parent_inverse = REST[bn]['tailM'].inverted()

# ---------------- Articulated Hands ----------------
HAND_SHAPES = {
    'relaxed': ([0.22, 0.26, 0.30, 0.34], 0.12, 0.04),
    'fist': ([1.55, 1.6, 1.6, 1.6], 1.0, 0.0),
    'open': ([0.04, 0.03, 0.03, 0.05], -0.1, 0.12),
}

def hand_geo(curl, thumb, spread):
    verts, faces = [], []
    def add(vf):
        o = len(verts)
        verts.extend(vf[0])
        faces.extend(tuple(i + o for i in f) for f in vf[1])
    rs = [ring(V(0, y, 0), X, Z, rx, rz, 16, 3.0) for y, rx, rz in
          ((-0.024, 0.014, 0.020), (0.0, 0.013, 0.025), (0.035, 0.013, 0.031), (0.072, 0.012, 0.034), (0.094, 0.009, 0.033))]
    add(loft(rs, V(0, -0.026, 0), V(0, 0.098, 0)))
    for k, (zo, ln, r) in enumerate(((0.024, 0.084, 0.0064), (0.008, 0.093, 0.0066), (-0.008, 0.087, 0.0062), (-0.023, 0.070, 0.0055))):
        c = curl[k] if isinstance(curl, (list, tuple)) else curl
        a = c * 0.85
        p = V(0, 0.090, zo)
        pts = [p.copy()]
        sp = (k - 1.5) * spread
        for seg, frac in ((0, 0.45), (1, 0.30), (2, 0.25)):
            dirv = V(math.sin(a), math.cos(a) * math.cos(sp), math.cos(a) * math.sin(sp))
            L_ = ln * frac
            pts.append(pts[-1] + dirv * (L_ * 0.5))
            pts.append(pts[-1] + dirv * (L_ * 0.5))
            a += c * (1.05 if seg == 0 else 0.8)
        add(tube(pts, [r] * len(pts), 10, X))
    b = V(0.005, 0.022, 0.029)
    d0 = V(0.28 + thumb * 0.5, 0.64, 0.72 - thumb * 0.55).normalized()
    d1 = (d0 + V(thumb * 0.7, 0.16, -thumb * 0.45)).normalized()
    pts = [b, b + d0 * 0.022, b + d0 * 0.044, b + d0 * 0.044 + d1 * 0.018, b + d0 * 0.044 + d1 * 0.035]
    add(tube(pts, [0.0095, 0.0090, 0.0082, 0.0076, 0.0070], 10, X))
    return verts, faces

# ---------------- 8-Head Armature & Profiles ----------------
def male_defaults(height_m=1.80):
    sc = height_m / 1.80
    dims = dict(
        H=height_m, HIPZ=0.945 * sc, KNEEZ=0.495 * sc, ANKZ=0.080 * sc,
        SPINEZ=1.125 * sc, CHESTZ=1.280 * sc, NECKZ=1.525 * sc, HEADZ=1.557 * sc,
        SHZ=1.422 * sc, SHX=0.182 * sc, UA=0.330 * sc, FA=0.262 * sc, HAND=0.108 * sc,
        STX=0.090 * sc, arm_out=8.5,
    )
    hc = V(0, -0.016 * sc, 1.623 * sc)
    # 21-ring male torso + tapered neck + hidden collar seam + under-jaw shadow band
    torso = [
        (0.880, 0.122, 0.078, 0.090, 0.002, 2.5, 0.0, 0.0),
        (0.920, 0.136, 0.082, 0.098, 0.004, 2.5, 0.0, 0.0),
        (0.960, 0.140, 0.084, 0.100, 0.005, 2.6, 0.0, 0.0),
        (1.015, 0.138, 0.084, 0.094, 0.005, 2.7, 0.0, 0.0),
        (1.075, 0.136, 0.086, 0.090, 0.004, 2.8, 0.0, 0.0),
        (1.135, 0.140, 0.090, 0.090, 0.002, 2.9, 0.0, 0.0),
        (1.195, 0.150, 0.092, 0.092, 0.000, 3.0, 0.0, 0.0),
        (1.255, 0.164, 0.096, 0.094, -0.003, 3.1, 0.0, 0.0),
        (1.315, 0.178, 0.100, 0.096, -0.006, 3.2, 0.0, 0.0),
        (1.375, 0.186, 0.104, 0.098, -0.008, 3.3, 0.0, 0.0),
        (1.425, 0.186, 0.100, 0.094, -0.007, 3.4, 0.15, 0.25),
        (1.456, 0.182, 0.082, 0.082, -0.005, 3.0, 0.50, 0.70),
        (1.474, 0.146, 0.068, 0.072, -0.004, 2.7, 0.70, 0.90),
        (1.462, 0.088, 0.060, 0.062, -0.005, 2.4, 1.00, 0.0),
        (1.458, 0.078, 0.056, 0.056, -0.006, 2.2, 1.00, 0.0),
        (1.464, 0.071, 0.052, 0.053, -0.006, 2.2, 0.90, 0.0),
        (1.480, 0.056, 0.044, 0.045, -0.006, 2.2, 0.60, 0.0),
        (1.500, 0.042, 0.037, 0.039, -0.006, 2.0, 0.20, 0.0),
        (1.520, 0.036, 0.034, 0.036, -0.006, 2.0, 0.05, 0.0),
        (1.542, 0.034, 0.032, 0.034, -0.006, 2.0, 0.00, 0.0),
        (1.576, 0.031, 0.029, 0.031, -0.007, 2.0, 0.00, 0.0),
    ]
    torso = [(z * sc, hw * sc, hf * sc, hb * sc, yo * sc, pe, dk, pk) for z, hw, hf, hb, yo, pe, dk, pk in torso]
    arm = [
        (-0.024, 0.024, 0.000), (0.004, 0.041, -0.003), (0.044, 0.050, 0.001), (0.104, 0.046, 0.001),
        (0.156, 0.042, 0.000), (0.168, 0.0435, 0.000), (0.173, 0.039, 0.000), (0.218, 0.042, 0.002),
        (0.278, 0.036, 0.000), (0.312, 0.030, -0.002), (0.330, 0.030, -0.002), (0.356, 0.035, 0.002),
        (0.402, 0.040, 0.006), (0.464, 0.032, 0.002), (0.532, 0.024, 0.001), (0.592, 0.020, 0.000),
    ]
    arm = [(a * sc, r * sc, o * sc) for a, r, o in arm]
    leg = [
        (0.990, 0.080, -0.006, 0.002), (0.945, 0.084, 0.000, 0.002), (0.870, 0.084, 0.005, 0.000),
        (0.795, 0.079, 0.006, -0.002), (0.700, 0.071, 0.004, -0.004), (0.605, 0.061, 0.000, -0.004),
        (0.538, 0.055, -0.003, -0.002), (0.495, 0.052, -0.004, 0.000), (0.438, 0.059, -0.002, 0.006),
        (0.375, 0.065, 0.004, 0.012), (0.312, 0.061, 0.004, 0.012), (0.242, 0.050, 0.002, 0.007),
        (0.196, 0.046, 0.001, 0.005), (0.172, 0.045, 0.000, 0.004), (0.150, 0.039, 0.000, 0.003),
        (0.115, 0.040, -0.001, 0.002), (0.080, 0.044, -0.001, 0.002),
    ]
    leg = [(z * sc, r * sc, dx * sc, dy * sc) for z, r, dx, dy in leg]
    return dict(sc=sc, dims=dims, hc=hc, head_r=(0.076 * sc, 0.094 * sc, 0.112 * sc), torso=torso, arm=arm, leg=leg)

def female_defaults(height_m=1.71):
    sc = height_m / 1.71
    dims = dict(
        H=height_m, HIPZ=0.915 * sc, KNEEZ=0.475 * sc, ANKZ=0.118 * sc,
        SPINEZ=1.095 * sc, CHESTZ=1.245 * sc, NECKZ=1.452 * sc, HEADZ=1.490 * sc,
        SHZ=1.368 * sc, SHX=0.152 * sc, UA=0.302 * sc, FA=0.236 * sc, HAND=0.098 * sc,
        STX=0.078 * sc, arm_out=5.8,
    )
    hc = V(0, -0.006 * sc, 1.570 * sc)
    torso = [
        (0.760, 0.174, 0.112, 0.126, 0.004, 2.7),
        (0.815, 0.176, 0.112, 0.130, 0.005, 2.7),
        (0.875, 0.168, 0.106, 0.128, 0.006, 2.6),
        (0.930, 0.150, 0.094, 0.118, 0.007, 2.6),
        (0.990, 0.132, 0.084, 0.102, 0.009, 2.6),
        (1.055, 0.112, 0.078, 0.084, 0.011, 2.6),
        (1.105, 0.103, 0.075, 0.076, 0.010, 2.6),
        (1.150, 0.108, 0.077, 0.078, 0.007, 2.7),
        (1.200, 0.120, 0.081, 0.080, 0.002, 2.8),
        (1.255, 0.126, 0.088, 0.080, -0.002, 2.9),
        (1.305, 0.134, 0.106, 0.084, -0.005, 2.9),
        (1.345, 0.138, 0.098, 0.084, -0.004, 3.0),
        (1.388, 0.150, 0.082, 0.082, -0.002, 3.1),
        (1.410, 0.144, 0.070, 0.074, 0.000, 3.0),
        (1.425, 0.102, 0.056, 0.062, 0.002, 2.5),
        (1.448, 0.044, 0.042, 0.046, 0.002, 2.1),
        (1.482, 0.039, 0.038, 0.040, 0.000, 2.0),
        (1.504, 0.036, 0.035, 0.037, -0.005, 2.0),
    ]
    torso = [(z * sc, hw * sc, hf * sc, hb * sc, yo * sc, pe) for z, hw, hf, hb, yo, pe in torso]
    arm = [
        (-0.022, 0.017, 0.000), (0.006, 0.026, 0.001), (0.036, 0.033, 0.002), (0.118, 0.028, 0.000),
        (0.222, 0.026, 0.000), (0.280, 0.022, -0.001), (0.302, 0.022, -0.001),
        (0.370, 0.026, 0.002), (0.448, 0.022, 0.001), (0.512, 0.018, 0.000), (0.538, 0.017, 0.000),
    ]
    arm = [(a * sc, r * sc, o * sc) for a, r, o in arm]
    leg = [
        (0.935, 0.070, -0.006, 0.004), (0.885, 0.074, -0.002, 0.004), (0.815, 0.076, 0.003, 0.002),
        (0.745, 0.075, 0.004, 0.000), (0.660, 0.066, 0.002, -0.001), (0.575, 0.056, -0.002, -0.002),
        (0.515, 0.051, -0.003, -0.001), (0.475, 0.047, -0.003, 0.000), (0.415, 0.052, -0.001, 0.006),
        (0.345, 0.055, 0.003, 0.011), (0.275, 0.048, 0.002, 0.009), (0.205, 0.038, 0.000, 0.005),
        (0.150, 0.033, -0.001, 0.003), (0.118, 0.034, -0.001, 0.002),
    ]
    leg = [(z * sc, r * sc, dx * sc, dy * sc) for z, r, dx, dy in leg]
    return dict(sc=sc, dims=dims, hc=hc, head_r=(0.071 * sc, 0.086 * sc, 0.105 * sc), torso=torso, arm=arm, leg=leg)

def make_human_armature(tag, dims, char_col):
    H = dims['H']
    HIPZ, KNEEZ, ANKZ = dims['HIPZ'], dims['KNEEZ'], dims['ANKZ']
    SHZ, SHX = dims['SHZ'], dims['SHX']
    UA, FA, HAND = dims['UA'], dims['FA'], dims['HAND']
    STX = dims['STX']
    ARM_OUT = math.radians(dims['arm_out'])
    arm_dir = lambda s: V(s * math.sin(ARM_OUT), 0, -math.cos(ARM_OUT))

    BONES = {}
    def bone(name, head, tail, up, parent=None):
        BONES[name] = (V(*head), V(*tail), up, parent)
    sp_z, ch_z, nk_z, hd_z = dims['SPINEZ'], dims['CHESTZ'], dims['NECKZ'], dims['HEADZ']
    bone('pelvis', (0, 0, HIPZ), (0, 0, sp_z), FWD)
    bone('spine', (0, 0, sp_z), (0, 0, ch_z), FWD, 'pelvis')
    bone('chest', (0, 0, ch_z), (0, 0, nk_z), FWD, 'spine')
    bone('neck', (0, 0.015, nk_z), (0, 0.004, hd_z), FWD, 'chest')
    bone('head', (0, 0.004, hd_z), (0, 0.004, H), FWD, 'neck')
    for s, sd in ((1, 'L'), (-1, 'R')):
        sh = V(s * SHX, 0.008, SHZ)
        el = sh + arm_dir(s) * UA
        wr = el + arm_dir(s) * FA
        bone('upper_arm.' + sd, sh, el, FWD, 'chest')
        bone('forearm.' + sd, el, wr, FWD, 'upper_arm.' + sd)
        bone('hand.' + sd, wr, wr + arm_dir(s) * HAND, FWD, 'forearm.' + sd)
        bone('thigh.' + sd, (s * STX, 0, HIPZ), (s * STX, 0, KNEEZ), FWD, 'pelvis')
        bone('shin.' + sd, (s * STX, 0, KNEEZ), (s * STX, 0, ANKZ), FWD, 'thigh.' + sd)
        bone('foot.' + sd, (s * STX, 0, ANKZ), (s * STX, -0.11, 0.02), Z, 'shin.' + sd)

    arm_data = bpy.data.armatures.new('rig_' + tag)
    ARM = bpy.data.objects.new('rig_' + tag, arm_data)
    char_col.objects.link(ARM)
    bpy.context.view_layer.objects.active = ARM
    bpy.ops.object.mode_set(mode='EDIT')
    for nm, (h_, t_, up, par) in BONES.items():
        eb = arm_data.edit_bones.new(nm)
        eb.head, eb.tail = h_, t_
        eb.align_roll(up)
        if par:
            eb.parent = arm_data.edit_bones[par]
            eb.use_connect = False
    bpy.ops.object.mode_set(mode='OBJECT')
    REST = {}
    for nm in BONES:
        b = arm_data.bones[nm]
        ml = b.matrix_local
        REST[nm] = dict(
            R=ml.to_quaternion(), head=b.head_local.copy(),
            y=ml.col[1].xyz.normalized(), z=ml.col[2].xyz.normalized(),
            parent=BONES[nm][3], length=b.length,
            tailM=ml @ Matrix.Translation((0, b.length, 0)),
        )
    return ARM, BONES, REST, arm_dir

# ---------------- Torso, Collar, Under-Jaw Shadow & Cloth Folds ----------------
def sculpt_garment_folds(v, sc=1.0, style='shirt'):
    x, y, z = v.x / sc, v.y / sc, v.z / sc
    out = V(0, 0, 0)
    if style in ('shirt', 'jacket', 'tunic'):
        if y < 0 and 1.30 < z < 1.46:
            for sd in (1, -1):
                dx, dz = (x - sd * 0.072) / 0.068, z - 1.375
                k = math.exp(-dx * dx) * (math.exp(-(dz / 0.050) ** 2) if dz > 0 else math.exp(-(dz / 0.018) ** 2))
                out.y -= 0.006 * k
                ax = abs(x) - 0.075
                fold_p = ax * 0.72 + (z - 1.36) * 0.69
                fk = math.exp(-((abs(x) - 0.115) / 0.045) ** 2) * math.exp(-((z - 1.38) / 0.055) ** 2)
                out.y += 0.0028 * math.sin(fold_p * 165.0) * fk
        elif y > 0 and 1.32 < z < 1.48:
            for sd in (1, -1):
                out.y += 0.005 * math.exp(-((x - sd * 0.070) / 0.058) ** 2) * math.exp(-((z - 1.41) / 0.055) ** 2)
                fk_b = math.exp(-((abs(x) - 0.105) / 0.050) ** 2) * math.exp(-((z - 1.39) / 0.050) ** 2)
                out.y += 0.0024 * math.sin((abs(x) - (z - 1.35)) * 145.0) * fk_b
        if 1.032 < z < 1.115:
            ang = math.atan2(y, x)
            blouse = math.exp(-((z - 1.055) / 0.022) ** 2)
            wrinkle = 0.0032 * math.sin(ang * 5.0 + 0.4) * math.exp(-((z - 1.062) / 0.028) ** 2)
            n_rad = V(x, y, 0).normalized() if (x * x + y * y) > 1e-6 else V(0, 0, 0)
            out += n_rad * (0.0035 * blouse + wrinkle)
        if y < 0 and 1.40 < z < 1.54:
            notch_z = 1.480
            nk = math.exp(-(x / 0.025) ** 2) * math.exp(-((z - notch_z) / 0.022) ** 2)
            out.y += 0.011 * nk
            for sd in (1, -1):
                ck = math.exp(-((x - sd * 0.054) / 0.036) ** 2) * math.exp(-((z - (notch_z - 0.013)) / 0.014) ** 2)
                out.y -= 0.005 * ck
    elif style == 'dress':
        if y < 0 and 1.24 < z < 1.38:
            for sd in (1, -1):
                dx, dz = (x - sd * 0.052) / 0.048, z - 1.315
                k = math.exp(-dx * dx) * (math.exp(-(dz / 0.050) ** 2) if dz > 0 else math.exp(-(dz / 0.024) ** 2))
                out.y -= 0.013 * k
                fk = math.exp(-((abs(x) - 0.068) / 0.042) ** 2) * math.exp(-((z - 1.265) / 0.022) ** 2)
                out.y += 0.0024 * math.sin((z - 1.265) * 210.0) * fk
            out.y += 0.003 * math.exp(-(x / 0.015) ** 2) * math.exp(-((z - 1.315) / 0.036) ** 2)
        elif y > 0:
            out.y += 0.008 * math.exp(-(x / 0.04) ** 2) * math.exp(-((z - 1.11) / 0.065) ** 2)
            for sd in (1, -1):
                out.y += 0.008 * math.exp(-((x - sd * 0.064) / 0.058) ** 2) * math.exp(-((z - 0.89) / 0.07) ** 2)
        if 1.04 < z < 1.13:
            ang = math.atan2(y, x)
            gather = 0.0028 * math.sin(ang * 6.0 + 0.6) * math.exp(-((z - 1.082) / 0.028) ** 2)
            n_rad = V(x, y, 0).normalized() if (x * x + y * y) > 1e-6 else V(0, 0, 0)
            out += n_rad * gather
        elif 0.76 <= z < 0.90:
            ang = math.atan2(y, x)
            pleat = 0.0026 * math.cos(ang * 6.0) * clamp((0.90 - z) / 0.14)
            n_rad = V(x, y, 0).normalized() if (x * x + y * y) > 1e-6 else V(0, 0, 0)
            out += n_rad * pleat
    return v + out * sc

def build_torso_garment(tag, ARM, dims, spec, *, top_mat, lower_mat, skin_mat, skin_sh_mat=None,
                        ink_mat, outlined, col_ref, collar_style='crew', fold_style='shirt',
                        skirt_hem_z=None, lower_split_z=1.005):
    """Build torso with downward trap slope, closed collar + SEAM_IDX, under-jaw SHAD_IDX, and sculpted cloth folds."""
    sc = spec['sc']
    H = dims['H']
    rings_def = spec['torso']

    if collar_style == 'crew':
        n_ring = 56
        COLLAR_IDX, SEAM_IDX, SHAD_IDX = 14, 15, 18
        def l_collar_z(x, y):
            yf = clamp((-y + 0.020 * sc) / (0.075 * sc))
            f_val = lerp(1.504 * sc, 1.462 * sc, yf)
            xk = clamp((abs(x) / (0.078 * sc)) ** 2.0)
            return lerp(f_val, lerp(1.504 * sc, 1.490 * sc, clamp((-y + 0.02 * sc) / (0.06 * sc))), xk)
        def l_jaw_shad_z(x, y):
            yf = clamp((-y + 0.015 * sc) / (0.052 * sc))
            front_v = lerp(1.515 * sc, 1.538 * sc, clamp((abs(x) / (0.034 * sc)) ** 1.25))
            return lerp(1.568 * sc, front_v, yf)

        rings = []
        for ri, (z, hw, hf, hb, yo, pe, dip_k, pop_k) in enumerate(rings_def):
            r_pts = ring_fb(V(0, yo, z), hw, hf, hb, n_ring, pe=pe)
            new_r = []
            for p in r_pts:
                x, y, pz = p.x, p.y, p.z
                if pop_k > 0:
                    sh_drop = clamp((abs(x) - 0.068 * sc) / (0.115 * sc)) ** 1.15
                    pz += (0.012 * sc * (1.0 - sh_drop) - 0.016 * sc * sh_drop) * pop_k
                if ri == COLLAR_IDX - 1:
                    pz = lerp(pz, l_collar_z(x, y) - 0.006 * sc, 0.88)
                elif ri == COLLAR_IDX:
                    pz = l_collar_z(x, y)
                elif ri == SEAM_IDX:
                    pz = l_collar_z(x, y) + 0.0035 * sc
                elif ri == SEAM_IDX + 1:
                    pz = max(l_collar_z(x, y) + 0.010 * sc, pz - 0.010 * sc * math.exp(-(x / (0.058 * sc)) ** 2))
                elif ri == SHAD_IDX and skin_sh_mat is not None:
                    pz = l_jaw_shad_z(x, y)
                elif ri == SHAD_IDX + 1 and skin_sh_mat is not None:
                    pz = max(pz, l_jaw_shad_z(x, y) + 0.007 * sc)
                elif dip_k > 0:
                    pz -= 0.010 * sc * dip_k * math.exp(-(x / (0.080 * sc)) ** 2)
                new_r.append(V(x, y, pz))
            rings.append(new_r)

        tv, tf = loft(rings, V(0, 0.004 * sc, 0.870 * sc), V(0, -0.007 * sc, 1.583 * sc))
        tv = [sculpt_garment_folds(v, sc, fold_style) for v in tv]
        SEAM_V_START = 1 + SEAM_IDX * n_ring
        SHAD_V_START = 1 + SHAD_IDX * n_ring
        mats = [top_mat, lower_mat, skin_mat] + ([skin_sh_mat] if skin_sh_mat is not None else [])
        mi = []
        for f in tf:
            c = sum((tv[i] for i in f), Vector()) / len(f)
            if c.z < lower_split_z * sc:
                mi.append(1)
            elif skin_sh_mat is not None and min(f) >= SHAD_V_START:
                mi.append(3)
            elif min(f) >= SEAM_V_START:
                mi.append(2)
            else:
                mi.append(0)
        ob = mk(f'{tag}_torso', tv, tf, mats, mi, col=col_ref)
        tw = lambda co: bands(co.z, [('pelvis', 0, dims['SPINEZ']), ('spine', dims['SPINEZ'], dims['CHESTZ']),
                                     ('chest', dims['CHESTZ'], 1.505 * sc), ('neck', 1.505 * sc, dims['HEADZ']), ('head', dims['HEADZ'], 9)], 0.028 * sc)
        skin(ob, ARM, tw)
        subsurf(ob)
        outline(ob, ink_mat, outlined, 2.5, tag)

        # Closed collar torus tube hiding SEAM_IDX inside
        collar_vs = [tv[1 + COLLAR_IDX * n_ring + k] for k in range(n_ring)]
        cv_r, cf_r, c_rings = [], [], []
        for k, p in enumerate(collar_vs):
            pn, pp = collar_vs[(k + 1) % n_ring], collar_vs[(k - 1) % n_ring]
            t_dir = (pn - pp).normalized()
            rad = V(p.x, p.y, 0)
            rn = (rad - t_dir * rad.dot(t_dir)).normalized() if rad.length > 1e-4 else V(0, -1, 0)
            up_n = t_dir.cross(rn).normalized()
            center = p + rn * (0.0005 * sc) + up_n * (0.0012 * sc)
            ri_ = []
            for j in range(8):
                a = TAU * j / 8.0
                cv_r.append(center + rn * (math.cos(a) * 0.0052 * sc) + up_n * (math.sin(a) * 0.0052 * sc))
                ri_.append(len(cv_r) - 1)
            c_rings.append(ri_)
        for k in range(n_ring):
            r0, r1 = c_rings[k], c_rings[(k + 1) % n_ring]
            for j in range(8):
                jn = (j + 1) % 8
                cf_r.append((r0[j], r1[j], r1[jn], r0[jn]))
        cob = mk(f'{tag}_collar', cv_r, cf_r, [top_mat], col=col_ref)
        skin(cob, ARM, tw)
        outline(cob, ink_mat, outlined, 1.4, tag)
    else:
        # Turtleneck / skirt-dress build with capped skirt bottom (no thigh/background leak)
        arings = [ring_fb(V(0, yo, z), hw, hf, hb, 48, pe=pe) for z, hw, hf, hb, yo, pe in rings_def]
        cap0 = V(0, 0.005 * sc, (skirt_hem_z or 0.772) * sc)
        tv, tf = loft(arings, cap0, V(0, -0.006 * sc, 1.510 * sc))
        tv = [sculpt_garment_folds(v, sc, fold_style) for v in tv]
        mi = [1 if (sum((tv[i] for i in f), Vector()) / len(f)).z > 1.502 * sc else 0 for f in tf]
        ob = mk(f'{tag}_torso', tv, tf, [top_mat, skin_mat], mi, col=col_ref)
        def tw(co):
            if co.z < 0.92 * sc:
                w_pel = 0.28 + 0.62 * math.exp(-(co.x / (0.042 * sc)) ** 2)
                sd = 'L' if co.x > 0 else 'R'
                w_th = (1.0 - w_pel) * (1.0 - sstep(0.87 * sc, 0.93 * sc, co.z))
                return {'pelvis': 1.0 - w_th, 'thigh.' + sd: w_th}
            return bands(co.z, [('pelvis', dims['HIPZ'], dims['SPINEZ']), ('spine', dims['SPINEZ'], dims['CHESTZ']),
                                ('chest', dims['CHESTZ'], dims['NECKZ']), ('neck', dims['NECKZ'], dims['HEADZ']), ('head', dims['HEADZ'], 9)], 0.026 * sc)
        skin(ob, ARM, tw)
        subsurf(ob)
        outline(ob, ink_mat, outlined, 2.3, tag)

    return ob, BVHTree.FromPolygons(tv, tf), tw

# ---------------- Sculpted Limbs, Straps & Hair ----------------
def build_arms_and_hands(tag, ARM, REST, dims, arm_dir, arm_pts_spec, *, sleeve_mat, skin_mat, glove_mat,
                         ink_mat, outlined, col_ref, sleeve_cut=0.172, full_sleeve=False, hand_scale=0.94):
    HANDS = {}
    for s, sd in ((1, 'L'), (-1, 'R')):
        sh = V(s * dims['SHX'], 0.006, dims['SHZ'])
        d = arm_dir(s)
        ov = V(s * math.cos(math.radians(dims['arm_out'])), 0, math.sin(math.radians(dims['arm_out'])))
        apts = [sh + d * a + ov * o for a, _, o in arm_pts_spec]
        av, af = tube(apts, [(r * 1.04, r) for _, r, _ in arm_pts_spec], 18, FWD, cap0=True, cap1=True)
        if full_sleeve:
            aob = mk(f'{tag}_arm.{sd}', av, af, [sleeve_mat], col=col_ref)
        else:
            ami = [0 if ((sum((av[i] for i in f), Vector()) / len(f)) - sh).dot(d) < sleeve_cut else 1 for f in af]
            aob = mk(f'{tag}_arm.{sd}', av, af, [sleeve_mat, skin_mat], ami, col=col_ref)
        skin(aob, ARM, lambda co, sd=sd, sh=sh, d=d: bands((co - sh).dot(d),
             [('chest', -9, -0.005), ('upper_arm.' + sd, -0.005, dims['UA']), ('forearm.' + sd, dims['UA'], 9)], 0.035))
        subsurf(aob)
        outline(aob, ink_mat, outlined, 2.3 if not full_sleeve else 2.0, tag)

        r_ = REST['hand.' + sd]
        wr = r_['head']
        by, bz = r_['y'], r_['z']
        bx = by.cross(bz)
        def place_h(vs, s=s, wr=wr, bx=bx, by=by, bz=bz):
            return [wr + (bx * (v.x * s) + by * v.y + bz * v.z) * hand_scale for v in vs]
        hv_, hf_ = hand_geo(*HAND_SHAPES['relaxed'])
        hob = mk(f'{tag}_hand.{sd}', place_h(hv_), hf_, [glove_mat], col=col_ref)
        hob.shape_key_add(name='Basis')
        for nm in ('fist', 'open'):
            k = hob.shape_key_add(name=nm)
            vs = place_h(hand_geo(*HAND_SHAPES[nm])[0])
            for i, v in enumerate(vs):
                k.data[i].co = v
        bone_parent(hob, ARM, REST, 'hand.' + sd)
        subsurf(hob, 1, 1)
        outline(hob, ink_mat, outlined, 1.5, tag)
        HANDS[sd] = hob
    return HANDS

def build_legs_and_straps(tag, ARM, REST, dims, leg_spec, *, main_mat, boot_mat=None, strap_mat=None,
                          ink_mat, outlined, col_ref, boot_split_z=None, strap_zs=(), strap_sides=('L', 'R')):
    for s, sd in ((1, 'L'), (-1, 'R')):
        pts = [V(s * (dims['STX'] + dx), dy, z) for z, _, dx, dy in leg_spec]
        lv, lf = tube(pts, [(r * 1.03, r) for _, r, _, _ in leg_spec], 20, FWD)
        if boot_mat is not None and boot_split_z is not None:
            lmi = [1 if (sum((lv[i] for i in f), Vector()) / len(f)).z < boot_split_z else 0 for f in lf]
            lob = mk(f'{tag}_leg.{sd}', lv, lf, [main_mat, boot_mat], lmi, col=col_ref)
        else:
            lob = mk(f'{tag}_leg.{sd}', lv, lf, [main_mat], col=col_ref)
        skin(lob, ARM, lambda co, sd=sd: bands(co.z, [('pelvis', dims['HIPZ'], 9),
             ('thigh.' + sd, dims['KNEEZ'], dims['HIPZ']), ('shin.' + sd, -9, dims['KNEEZ'])], 0.035))
        subsurf(lob)
        outline(lob, ink_mat, outlined, 2.3, tag)

        if strap_mat is not None and sd in strap_sides:
            for tz in strap_zs:
                q_row = min(leg_spec, key=lambda q: abs(q[0] - tz))
                tr = q_row[1] * 1.02  # strictly centered on leg center, 1.02x prevents gap bridge
                sr = [ring(V(s * (dims['STX'] + q_row[2]), q_row[3], z), X, Y, tr, tr, 18) for z in (tz - 0.011, tz + 0.011)]
                stv, stf = loft(sr)
                stob = mk(f'{tag}_tstrap.{sd}', stv, stf, [strap_mat], col=col_ref)
                bone_parent(stob, ARM, REST, 'thigh.' + sd)
                outline(stob, ink_mat, outlined, 1.2, tag)

def build_head_and_hair(tag, ARM, REST, HC, HRX, HRY, HRZ, skin_mat, hair_mat, ink_mat, outlined, col_ref, bob=False):
    def head_point(ux, uy, uz):
        x, y, z = ux * HRX, uy * HRY, uz * HRZ
        if uz < 0:
            k = (-uz) ** 1.6
            x *= 1 - (0.32 if bob else 0.27) * k
            y *= (1 - 0.42 * k) if uy > 0 else (1 - 0.12 * k)
        if uy < 0:
            y *= 0.90
        elif uz > -0.2:
            y *= 1.05
        if uz > 0.55:
            z *= 1.0 + 0.04 * (uz - 0.55)
        return HC + V(x, y, z)

    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=44, v_segments=28, radius=1.0)
    for v in bm.verts:
        c = v.co.normalized()
        v.co = head_point(c.x, c.y, c.z)
    head = mk(f'head_{tag}', [v.co.copy() for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces], [skin_mat], col=col_ref)
    bm.free()
    bone_parent(head, ARM, REST, 'head')
    outline(head, ink_mat, outlined, 2.4, tag)

    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=1.0)
    UNIT = [v.co.copy() for v in bm.verts]
    for v in bm.verts:
        c = v.co.normalized()
        p = head_point(c.x, c.y, c.z)
        d = p - HC
        if bob:
            ear_flare = 1.0 + 0.09 * math.exp(-((c.z + 0.08) / 0.42) ** 2) * clamp(abs(c.x) * 1.1)
            crown_h = 1.035 if c.z > 0.25 else 1.04
            back_taper = 1.03 if (c.y > 0.15 and c.z < -0.35) else 1.05
            sx, sy = ear_flare * crown_h, back_taper * (1.04 if c.y < 0 else 1.05)
            sz = 1.10 if (c.y > -0.25 and c.z < 0) else crown_h
            chin_in = 0.84 if (c.z < -0.55 and c.y > -0.25) else 1.0
            v.co = HC + V(d.x * sx * chin_in, d.y * sy, d.z * sz) + V(0, 0.004, 0.001)
        else:
            crown_vol = 1.030 if c.z > 0.15 else 1.032
            side_vol = 1.032 + 0.018 * math.exp(-((c.z - 0.05) / 0.45) ** 2)
            v.co = HC + V(d.x * side_vol, d.y * (1.03 if c.y > 0 else 1.025), d.z * crown_vol) + V(0, 0.002, 0.001)

    def keep(f):
        c = sum((UNIT[v.index].normalized() for v in f.verts), Vector()) / len(f.verts)
        if bob:
            if c.y < -0.46 and c.z < 0.22:
                return False
            return c.z > lerp(-0.62, -0.74, (c.y + 1) / 2)
        if c.y < -0.40 and c.z < 0.16:
            return False
        return c.z > lerp(0.10, -0.52, (c.y + 1) / 2)

    bmesh.ops.delete(bm, geom=[f for f in bm.faces if not keep(f)], context='FACES')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')

    def add_lock(pts, widths, thick=0.008):
        n_ring, prev_ring, n_pts = 8, None, len(pts)
        for i, p in enumerate(pts):
            t_dir = (pts[min(n_pts - 1, i + 1)] - pts[max(0, i - 1)]).normalized()
            out_n = p - HC
            out_n.z *= 0.65
            out_n = (out_n - t_dir * out_n.dot(t_dir)).normalized() if out_n.length > 1e-4 else V(0, -1, 0)
            lat = t_dir.cross(out_n).normalized()
            w = widths[i]
            th = thick * (0.25 + 0.75 * math.sin(math.pi * clamp(i / max(1, n_pts - 1), 0.06, 0.96)))
            cur = [bm.verts.new(p + lat * (math.cos(TAU * j / n_ring) * w) + out_n * (math.sin(TAU * j / n_ring) * th)) for j in range(n_ring)]
            if prev_ring is not None:
                for j in range(n_ring):
                    jn = (j + 1) % n_ring
                    bm.faces.new((prev_ring[j], prev_ring[jn], cur[jn], cur[j]))
            else:
                bm.faces.new(cur[::-1])
            prev_ring = cur
        if prev_ring is not None:
            bm.faces.new(prev_ring)

    if bob:
        add_lock([HC + V(-HRX * 0.20, -HRY * 0.42, HRZ * 0.96), HC + V(HRX * 0.40, -HRY * 0.66, HRZ * 0.70),
                  HC + V(HRX * 0.90, -HRY * 0.50, HRZ * 0.22), HC + V(HRX * 0.96, -HRY * 0.14, -HRZ * 0.36),
                  HC + V(HRX * 0.72, -HRY * 0.02, -HRZ * 0.78)], [0.016, 0.022, 0.020, 0.014, 0.002], 0.008)
        add_lock([HC + V(-HRX * 0.50, -HRY * 0.38, HRZ * 0.84), HC + V(-HRX * 0.94, -HRY * 0.40, HRZ * 0.24),
                  HC + V(-HRX * 0.94, -HRY * 0.12, -HRZ * 0.36), HC + V(-HRX * 0.70, 0.0, -HRZ * 0.76)],
                 [0.016, 0.020, 0.014, 0.002], 0.008)
    else:
        for sd in (-1, 1):
            add_lock([HC + V(sd * HRX * 0.10, -HRY * 0.46, HRZ * 0.96), HC + V(sd * HRX * 0.52, -HRY * 0.72, HRZ * 0.68),
                      HC + V(sd * HRX * 0.88, -HRY * 0.56, HRZ * 0.18), HC + V(sd * HRX * 0.92, -HRY * 0.30, -HRZ * 0.22)],
                     [0.016, 0.022, 0.015, 0.002], 0.008)
            add_lock([HC + V(sd * HRX * 0.84, -HRY * 0.04, HRZ * 0.18), HC + V(sd * HRX * 0.88, -HRY * 0.10, -HRZ * 0.18),
                      HC + V(sd * HRX * 0.80, -HRY * 0.06, -HRZ * 0.46)], [0.014, 0.010, 0.002], 0.007)
        for bx in (-0.48, -0.22, 0.0, 0.22, 0.48):
            add_lock([HC + V(bx * HRX, HRY * 0.78, -HRZ * 0.22), HC + V(bx * HRX * 0.82, HRY * 0.76, -HRZ * 0.42),
                      HC + V(bx * HRX * 0.68, HRY * 0.66, -HRZ * 0.54)], [0.016, 0.011, 0.002], 0.006)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    hair = mk(f'hair_{tag}', [v.co.copy() for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces], [hair_mat], col=col_ref)
    bm.free()
    bone_parent(hair, ARM, REST, 'head')
    subsurf(hair, 1, 1)
    outline(hair, ink_mat, outlined, 2.2, tag)

# ---------------- Motion Solver ----------------
f_of = lambda yaw: V(math.sin(yaw), -math.cos(yaw), 0)
l_of = lambda yaw: V(math.cos(yaw), math.sin(yaw), 0)

REST_ARM = dict(sw=0.05, out=0.02, el=0.22, tw=0.16, pr=0.0, fist=0.25, open=0.15)
READY_ARM = dict(sw=0.22, out=0.05, el=0.68, tw=0.22, pr=0.2, fist=0.45, open=0.0)

def make_actor_solver(dims, REST, BONES, HANDS, HC, spec, dur):
    HIPZ, KNEEZ, ANKZ, STX = dims['HIPZ'], dims['KNEEZ'], dims['ANKZ'], dims['STX']
    SGN = {'L': 1, 'R': -1}
    TOE_OUT, STANCE_W, TSTEP = spec.get('toe_out', 0.10), STX + 0.015, spec.get('tstep', 0.56)
    LMAX = (KNEEZ - ANKZ + HIPZ - KNEEZ) * 0.996
    segs = spec['path']

    def pos_at(t):
        if t <= segs[0][0]:
            return V(segs[0][2], segs[0][3], 0)
        for t0, t1, x0, y0, x1, y1 in segs:
            if t <= t1:
                u = sstep(t0, t1, t)
                return V(lerp(x0, x1, u), lerp(y0, y1, u), 0)
        return V(segs[-1][4], segs[-1][5], 0)

    vel_at = lambda t: (pos_at(t + 0.02) - pos_at(t - 0.02)) / 0.04
    speed_at = lambda t: vel_at(t).length
    yaw_at = lambda t: track(spec['yaw'], t)
    vmax = max(0.01, max(speed_at(k * 0.05) for k in range(int(dur / 0.05) + 1)))

    EV = []
    for t0, t1, x0, y0, x1, y1 in segs:
        if math.hypot(x1 - x0, y1 - y0) > 0.05:
            t_ = t0 + 0.05
            while t_ < t1 - 0.30:
                EV.append((t_, 0.78 * TSTEP, 'walk'))
                t_ += TSTEP
    for a, b in spec.get('turns', ()):
        t_ = a
        while t_ < b:
            EV.append((t_, 0.28, 'turn'))
            t_ += 0.40
    EV.sort()
    STEPS, side = [], 'R'
    for tl, sw, kind in EV:
        STEPS.append((side, tl, tl + sw, kind))
        side = 'L' if side == 'R' else 'R'

    in_walk = lambda t: any(t0 - 0.15 <= t <= t1 + 0.5 and math.hypot(x1 - x0, y1 - y0) > 0.05 for t0, t1, x0, y0, x1, y1 in segs)

    def land_target(sd, tl):
        yw, v = yaw_at(tl), vel_at(tl)
        lead = 0.42 * v.length * 1.15 * TSTEP
        fwd_v = v.normalized() if v.length > 0.05 else f_of(yw)
        return pos_at(tl) + l_of(yw) * (SGN[sd] * STANCE_W) + fwd_v * lead, yw + SGN[sd] * TOE_OUT

    def roll_pitch(O, yw, t):
        s_ = (pos_at(t) - O).dot(f_of(yw))
        if s_ > 0.10:
            return -math.radians(38) * sstep(0.10, 0.42, s_)
        if s_ < -0.14:
            return math.radians(10) * sstep(-0.14, -0.28, s_)
        return 0.0

    def ankle_from(O, yw, p):
        f = f_of(yw)
        piv, a, b = (O - f * 0.055, 0.055, ANKZ) if p >= 0 else (O + f * 0.11, -0.11, ANKZ)
        return piv + f * (a * math.cos(p) - b * math.sin(p)) + Z * (a * math.sin(p) + b * math.cos(p))

    PLANTS = {}
    for sd in ('L', 'R'):
        y0 = yaw_at(0)
        seq = [(None, None, pos_at(0) + l_of(y0) * (SGN[sd] * STANCE_W) - f_of(y0) * (0.12 if sd == 'R' else -0.06), y0 + SGN[sd] * TOE_OUT)]
        for st in STEPS:
            if st[0] == sd:
                O, yw = land_target(sd, st[2])
                seq.append((st[1], st[2], O, yw))
        PLANTS[sd] = seq

    def foot_at(sd, t):
        seq, cur, prev = PLANTS[sd], PLANTS[sd][0], None
        for e in seq[1:]:
            if e[0] <= t:
                prev, cur = cur, e
        if prev is None or t >= cur[1]:
            p = roll_pitch(cur[2], cur[3], t) if in_walk(t) else 0.0
            return ankle_from(cur[2], cur[3], p), cur[3], p
        tl, ta = cur[0], cur[1]
        u = (t - tl) / (ta - tl)
        p1 = roll_pitch(prev[2], prev[3], tl) if in_walk(tl) else 0.0
        p2 = roll_pitch(cur[2], cur[3], ta) if in_walk(ta) else 0.0
        A1, A2 = ankle_from(prev[2], prev[3], p1), ankle_from(cur[2], cur[3], p2)
        dist = (A2 - A1).length
        arc = min(0.070, 0.02 + 0.11 * dist)
        k = sstep(0, 1, u)
        pos = A1.lerp(A2, k) + Z * (arc * math.sin(math.pi * u))
        p = lerp(p1, p2, sstep(0.0, 0.8, u)) - math.radians(7) * math.sin(math.pi * u) * (1 if dist > 0.18 else 0)
        return pos, ang_lerp(prev[3], cur[3], k), p

    def ik(hip, ank, pole, a=HIPZ - KNEEZ, b=KNEEZ - ANKZ):
        d = ank - hip
        L_ = min(d.length, (a + b) * 0.9995)
        n = d.normalized()
        along = (a * a - b * b + L_ * L_) / (2 * L_)
        h = math.sqrt(max(0.0, a * a - along * along))
        pp = orth(pole, n) or orth(FWD, n)
        return hip + n * along + pp * h

    def look_at(t):
        v = track([(a, dict(y=b[0], p=b[1], r=b[2])) for a, b in spec['look']], t)
        return v['y'], v['p'], v['r']

    def solve(t):
        Q, P = {}, {}
        yw, ww = yaw_at(t), clamp(speed_at(t) / vmax)
        feet = {sd: foot_at(sd, t) for sd in ('L', 'R')}
        dL = (feet['L'][0] - feet['R'][0]).dot(f_of(yw))
        tw = clamp(-0.30 * dL, -0.15, 0.15)
        sway = 0.015 * ww * math.sin(math.pi * t / TSTEP) if ww > 0.02 else 0.0
        pxy = pos_at(t) + l_of(yw) * sway
        Qp = Rq(Z, yw + tw) @ Rq(X, 0.02 * ww)
        hz = HIPZ + 0.001 - 0.010 * ww
        for sd in ('L', 'R'):
            hip_xy = pxy + Qp @ (REST['thigh.' + sd]['head'] - REST['pelvis']['head'])
            A_ = feet[sd][0]
            dxy = (V(hip_xy.x, hip_xy.y, 0) - V(A_.x, A_.y, 0)).length
            hz = min(hz, A_.z + math.sqrt(max(0.0, LMAX * LMAX - dxy * dxy)))
        P['pelvis'] = V(pxy.x, pxy.y, hz)
        breath = 0.008 * math.sin(TAU * t / 3.8)
        Q['pelvis'] = Qp
        Q['spine'] = Rq(Z, yw + 0.2 * tw) @ Rq(X, 0.03 * ww + breath * 0.3)
        Q['chest'] = Rq(Z, yw - 0.55 * tw) @ Rq(X, 0.04 * ww + breath)
        ly, lp, lr = look_at(t)
        Q['neck'] = Rq(Z, yw + 0.38 * ly) @ Rq(X, 0.38 * lp + 0.02) @ Rq(Y, 0.38 * lr)
        Q['head'] = Rq(Z, yw + ly) @ Rq(X, lp) @ Rq(Y, lr)

        def head_of(bn):
            par = REST[bn]['parent']
            return P[bn] if par is None else P[par] + Q[par] @ (REST[bn]['head'] - REST[par]['head'])
        for bn in ('spine', 'chest', 'neck', 'head'):
            P[bn] = head_of(bn)
        for sd in ('L', 'R'):
            th, sh, ft = 'thigh.' + sd, 'shin.' + sd, 'foot.' + sd
            P[th] = head_of(th)
            A_, fyw, fp = feet[sd]
            pole = f_of(fyw) + l_of(yw) * (SGN[sd] * 0.10)
            kn = ik(P[th], A_, pole)
            Q[th] = frame_q(REST[th]['y'], REST[th]['z'], kn - P[th], pole)
            P[sh] = head_of(sh)
            Q[sh] = frame_q(REST[sh]['y'], REST[sh]['z'], A_ - P[sh], pole)
            P[ft] = head_of(ft)
            Q[ft] = Rq(Z, fyw) @ Rq(X, -fp)
        for sd in ('L', 'R'):
            s = SGN[sd]
            a = dict(track(spec['arms'][sd], t))
            sww = -0.50 * dL * s * ww
            a['sw'] += sww
            a['el'] += 0.30 * max(0.0, sww) + 0.06 * ww
            Qa = Rq(X, -a['sw']) @ Rq(Y, -a['out']) @ Rq(V(0, 0, -1), a['tw'])
            u, z = Qa @ V(0, 0, -1), Qa @ V(0, -1, 0)
            v, z2 = u * math.cos(a['el']) + z * math.sin(a['el']), z * math.cos(a['el']) - u * math.sin(a['el'])
            hz_ = Quaternion(v, a['pr']) @ z2
            mir = (lambda w: w) if s > 0 else (lambda w: V(-w.x, w.y, w.z))
            C = Q['chest']
            U, Zu, Vv, Z2, HZ = (C @ mir(w) for w in (u, z, v, z2, hz_))
            ua, fa, hd = 'upper_arm.' + sd, 'forearm.' + sd, 'hand.' + sd
            P[ua] = head_of(ua); Q[ua] = frame_q(REST[ua]['y'], REST[ua]['z'], U, Zu)
            P[fa] = head_of(fa); Q[fa] = frame_q(REST[fa]['y'], REST[fa]['z'], Vv, Z2)
            P[hd] = head_of(hd); Q[hd] = frame_q(REST[hd]['y'], REST[hd]['z'], Vv, HZ)
            P['fist.' + sd] = a['fist']; P['open.' + sd] = a['open']
        P['head_c'] = P['head'] + Q['head'] @ (HC - REST['head']['head'])
        P['chest_c'] = P['chest'] + Q['chest'] @ V(0, 0, 0.12)
        return Q, P, look_at
    return solve

def bake_frame_actors(fr, t, actors, GAZE):
    """Apply solved poses + hand shape keys + gaze velocities for one frame."""
    centers = {}
    for tag, ARM, BONES, REST, HANDS, solve in actors:
        Q, P, look_fn = solve(t)
        centers[tag] = (P['head_c'].copy(), V(P['pelvis'].x, P['pelvis'].y, 0.0))
        for nm, (_, _, _, par) in BONES.items():
            pb = ARM.pose.bones[nm]
            Rb = REST[nm]['R']
            pb.rotation_mode = 'QUATERNION'
            pb.rotation_quaternion = Rb.inverted() @ (Q[par].inverted() if par else Quaternion()) @ Q[nm] @ Rb
            pb.keyframe_insert('rotation_quaternion', frame=fr)
            if par is None:
                pb.location = Rb.inverted() @ (P[nm] - REST[nm]['head'])
                pb.keyframe_insert('location', frame=fr)
        for sd in ('L', 'R'):
            kb = HANDS[sd].data.shape_keys.key_blocks
            kb['fist'].value = clamp(P['fist.' + sd])
            kb['open'].value = clamp(P['open.' + sd])
            kb['fist'].keyframe_insert('value', frame=fr)
            kb['open'].keyframe_insert('value', frame=fr)
        ly, lp, _ = look_fn(t)
        ly2, lp2, _ = look_fn(t + 0.14)
        GAZE[tag].append((round(clamp(1.5 * (ly2 - ly), -0.4, 0.4), 4), round(clamp(1.2 * (lp2 - lp), -0.3, 0.3), 4)))
    return centers
