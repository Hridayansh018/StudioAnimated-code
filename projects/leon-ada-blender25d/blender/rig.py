# rig.py: Leon S. Kennedy (1.80 m) & Ada Wong (1.71 m) on a vibrant daytime tropical beach (30 s silent 2.5D).
# Anatomy matched to cast/refs/male_anatomy_3view.jpg, male_muscles_2view.jpg, and female_anatomy_3view.jpg:
#   - Broad, flat-across-clavicle shoulders (lower & wider, zero round ball caps)
#   - Moderate flat-ribcage chest & natural back taper
#   - Slender forward-angled neck integrated continuously into the torso mesh (zero seam)
#   - Proportional slender hands reaching mid-thigh
#   - Smooth 30 fps foot-placed IK walking (no frame stepping)
import bpy, bmesh, math, sys, os, random
from mathutils import Vector, Matrix, Quaternion
from mathutils.bvhtree import BVHTree

A = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def opt(k, d): return A[A.index(k) + 1] if k in A else d
OUT = os.path.abspath(opt('--out', 'build/blender'))
PCT = int(opt('--pct', '100'))
SAMPLES = int(opt('--samples', '16'))
STILLS = [int(x) for x in opt('--stills', '').split(',') if x]
RANGE = opt('--range', 'none')
FPS = 30
DUR = 30.0
NF = int(DUR * FPS)
os.makedirs(OUT, exist_ok=True)

def rgb(h):
    h = h.lstrip('#')
    return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]

def lin(h, a=1.0):
    return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in rgb(h)) + (a,)

def clamp(v, a=0.0, b=1.0):
    return a if v < a else b if v > b else v

def lerp(a, b, k):
    return a + (b - a) * k

def sstep(e0, e1, x):
    t = clamp((x - e0) / (e1 - e0))
    return t * t * (3 - 2 * t)

def io2(t):
    t = clamp(t)
    return 2 * t * t if t < 0.5 else 1 - (-2 * t + 2) ** 2 / 2

def V(*a):
    return Vector(a)

X, Y, Z = V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)
FWD = V(0, -1, 0)
TAU = 2 * math.pi

def Rq(axis, a):
    return Quaternion(axis, a)

def setp(o, k, v):
    try:
        setattr(o, k, v)
        return True
    except Exception:
        return False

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

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
sc.render.engine = 'BLENDER_EEVEE'
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1920, 1080, PCT
sc.render.fps = FPS
sc.frame_start, sc.frame_end = 1, NF
sc.view_settings.view_transform = 'Standard'
setp(sc.view_settings, 'look', 'None')
for k, v in [('taa_render_samples', SAMPLES), ('use_raytracing', False), ('use_shadows', True), ('shadow_resolution_scale', 1.0)]:
    setp(sc.eevee, k, v)
sc.render.image_settings.file_format = 'PNG'
sc.render.image_settings.color_mode = 'RGB'
W = bpy.data.worlds.new('world')
sc.world = W
W.use_nodes = True
wn = W.node_tree.nodes
wn.clear()
wo = wn.new('ShaderNodeOutputWorld')
wbg = wn.new('ShaderNodeBackground')
wbg.inputs['Color'].default_value = lin('#8ad8ff')
wbg.inputs['Strength'].default_value = 1.0
W.node_tree.links.new(wbg.outputs[0], wo.inputs['Surface'])

def new_mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    return m, nt, nt.nodes.new('ShaderNodeOutputMaterial')

def sock(coll, name, typ):
    return next(s for s in coll if s.name == name and s.type == typ)

T_SH = 0.28
def toon(name, base, sh):
    m, nt, out = new_mat(name)
    N_, L_ = nt.nodes, nt.links
    d = N_.new('ShaderNodeBsdfDiffuse')
    s2r = N_.new('ShaderNodeShaderToRGB')
    bw = N_.new('ShaderNodeRGBToBW')
    L_.new(d.outputs[0], s2r.inputs[0])
    L_.new(s2r.outputs['Color'], bw.inputs[0])
    ramp = N_.new('ShaderNodeValToRGB')
    cr = ramp.color_ramp
    cr.interpolation = 'CONSTANT'
    cr.elements[0].position = 0.0
    cr.elements[0].color = lin(sh)
    cr.elements[1].position = T_SH
    cr.elements[1].color = lin(base)
    L_.new(bw.outputs[0], ramp.inputs['Fac'])
    em = N_.new('ShaderNodeEmission')
    L_.new(ramp.outputs['Color'], em.inputs['Color'])
    L_.new(em.outputs[0], out.inputs['Surface'])
    return m

def flat(name, col):
    m, nt, out = new_mat(name)
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = lin(col)
    nt.links.new(em.outputs[0], out.inputs['Surface'])
    return m

INK = flat('ink', '#181416')
INK.use_backface_culling = True
setp(INK, 'use_backface_culling_shadow', True)

M = {
    'ink': flat('inkline', '#181416'),
    'leon_skin': toon('leon_skin', '#e8bfa2', '#b9896d'),
    'leon_skin_sh': toon('leon_skin_sh', '#cf9c7e', '#a17156'),
    'leon_hair': toon('leon_hair', '#8a6d4e', '#58422d'),
    'leon_tee': toon('leon_tee', '#252c36', '#151a22'),
    'leon_leather': toon('leon_leather', '#5c3f2e', '#38251a'),
    'leon_pants': toon('leon_pants', '#2b2e36', '#191b22'),
    'leon_pantsdk': toon('leon_pantsdk', '#1e2128', '#111318'),
    'leon_boot': toon('leon_boot', '#1c1e24', '#0e1014'),
    'leon_sole': toon('leon_sole', '#141519', '#09090c'),
    'leon_glove': toon('leon_glove', '#202228', '#111216'),
    'ada_skin': toon('ada_skin', '#efd0be', '#bf927e'),
    'ada_hair': toon('ada_hair', '#1b1921', '#0e0c12'),
    'ada_dress': toon('ada_dress', '#a62234', '#66111e'),
    'ada_tights': toon('ada_tights', '#2a2830', '#19171e'),
    'ada_boot': toon('ada_boot', '#191920', '#0c0c10'),
    'ada_sole': toon('ada_sole', '#121216', '#070709'),
    'ada_leather': toon('ada_leather', '#202028', '#101016'),
    'ada_glove': toon('ada_glove', '#1c1c22', '#0d0d12'),
    'palm_trunk': toon('palm_trunk', '#9a6842', '#644026'),
    'palm_leaf': toon('palm_leaf', '#32b846', '#1c7c32'),
    'palm_leaf_lt': toon('palm_leaf_lt', '#56d658', '#2a963e'),
    'wood': toon('wood', '#b88352', '#7d5432'),
    'rock': toon('rock', '#a89a88', '#6f655a'),
    'umb_red': toon('umb_red', '#ef4f44', '#a82c26'),
    'umb_white': toon('umb_white', '#faf6ec', '#ccd6e0'),
    'umb_under': toon('umb_under', '#f4ebd9', '#dfd1b8'),
    'surf_teal': toon('surf_teal', '#24bfb2', '#13827d'),
}

CHAR = bpy.data.collections.new('CHAR')
sc.collection.children.link(CHAR)
SETC = bpy.data.collections.new('SET')
sc.collection.children.link(SETC)

def mk(name, verts, faces, mats, mat_of_face=None, smooth=True, col=None, recalc=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], [tuple(f) for f in faces])
    for m_ in mats:
        me.materials.append(m_)
    if mat_of_face is not None:
        me.polygons.foreach_set('material_index', mat_of_face)
    if recalc:
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me)
        bm.free()
    me.update()
    if smooth:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    ob = bpy.data.objects.new(name, me)
    (col or CHAR).objects.link(ob)
    return ob

def ring(c, ax, bx, rx, ry, n, pe=2.0):
    out = []
    for i in range(n):
        a = TAU * i / n
        ca, sa = math.cos(a), math.sin(a)
        out.append(c + ax * (math.copysign(abs(ca) ** (2 / pe), ca) * rx) + bx * (math.copysign(abs(sa) ** (2 / pe), sa) * ry))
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

OUTLINED = []
def outline(ob, px=2.6, anchor=None):
    ob.data.materials.append(INK)
    s = ob.modifiers.new('ink', 'SOLIDIFY')
    s.thickness = 0.004
    s.offset = 1.0
    s.use_flip_normals = True
    s.use_rim = False
    s.material_offset = 64
    setp(s, 'use_even_offset', True)
    OUTLINED.append((ob, s, px, anchor))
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

HAND_SHAPES = {
    'relaxed': ([0.22, 0.26, 0.30, 0.34], 0.12, 0.04),
    'fist': ([1.55, 1.6, 1.6, 1.6], 1.0, 0.0),
    'open': ([0.04, 0.03, 0.03, 0.05], -0.1, 0.12),
}

def make_armature(tag, dims):
    H = dims['H']
    HIPZ, KNEEZ, ANKZ = dims['HIPZ'], dims['KNEEZ'], dims['ANKZ']
    SHZ, SHX = dims['SHZ'], dims['SHX']
    UA, FA, HAND = dims['UA'], dims['FA'], dims['HAND']
    STX = dims['STX']
    ARM_OUT = math.radians(dims['arm_out'])
    def arm_dir(s):
        return V(s * math.sin(ARM_OUT), 0, -math.cos(ARM_OUT))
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
    CHAR.objects.link(ARM)
    bpy.context.view_layer.objects.active = ARM
    bpy.ops.object.mode_set(mode='EDIT')
    for nm, (h_, t_, up, par) in BONES.items():
        eb = arm_data.edit_bones.new(nm)
        eb.head = h_
        eb.tail = t_
        eb.align_roll(up)
        if par:
            eb.parent = arm_data.edit_bones[par]
            eb.use_connect = False
    bpy.ops.object.mode_set(mode='OBJECT')
    REST = {}
    for nm in BONES:
        b = arm_data.bones[nm]
        ml = b.matrix_local
        REST[nm] = dict(R=ml.to_quaternion(), head=b.head_local.copy(), y=ml.col[1].xyz.normalized(),
                        z=ml.col[2].xyz.normalized(), parent=BONES[nm][3], length=b.length,
                        tailM=ml @ Matrix.Translation((0, b.length, 0)))
    return ARM, BONES, REST, arm_dir

def build_head_proxy(tag, ARM, REST, HC, HRX, HRY, HRZ, skin_mat, hair_mat, bob=False):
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
    hv = [v.co.copy() for v in bm.verts]
    hf = [[v.index for v in f.verts] for f in bm.faces]
    bm.free()
    head = mk(f'head_{tag}', hv, hf, [skin_mat])
    bone_parent(head, ARM, REST, 'head')
    outline(head, 2.4, tag)

    # Smooth sculpted 3D hair geometry (subdivided rounded crown + feathered locks / chin-length bob + nape)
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
            sx = ear_flare * crown_h
            sy = back_taper * (1.04 if c.y < 0 else 1.05)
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
        else:
            if c.y < -0.40 and c.z < 0.16:
                return False
            return c.z > lerp(0.10, -0.52, (c.y + 1) / 2)

    bmesh.ops.delete(bm, geom=[f for f in bm.faces if not keep(f)], context='FACES')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')

    def add_lock(pts, widths, thick=0.009):
        # Smooth tapered 3D hair lock hugging skull curvature with pointed feather tip
        n_ring = 8
        prev_ring = None
        n_pts = len(pts)
        for i, p in enumerate(pts):
            t_dir = (pts[min(n_pts - 1, i + 1)] - pts[max(0, i - 1)]).normalized()
            out_n = (p - HC)
            out_n.z *= 0.65
            out_n = (out_n - t_dir * out_n.dot(t_dir)).normalized() if out_n.length > 1e-4 else V(0, -1, 0)
            lat = t_dir.cross(out_n).normalized()
            w = widths[i]
            th = thick * (0.25 + 0.75 * math.sin(math.pi * clamp(i / max(1, n_pts - 1), 0.06, 0.96)))
            cur = []
            for j in range(n_ring):
                a = TAU * j / n_ring
                co = p + lat * (math.cos(a) * w) + out_n * (math.sin(a) * th)
                cur.append(bm.verts.new(co))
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
        # Ada Wong: sleek cheek-framing bob curves tucked cleanly toward chin
        add_lock([
            HC + V(-HRX * 0.20, -HRY * 0.42, HRZ * 0.96),
            HC + V(HRX * 0.40, -HRY * 0.66, HRZ * 0.70),
            HC + V(HRX * 0.90, -HRY * 0.50, HRZ * 0.22),
            HC + V(HRX * 0.96, -HRY * 0.14, -HRZ * 0.36),
            HC + V(HRX * 0.72, -HRY * 0.02, -HRZ * 0.78),
        ], [0.016, 0.022, 0.020, 0.014, 0.002], thick=0.008)
        add_lock([
            HC + V(-HRX * 0.50, -HRY * 0.38, HRZ * 0.84),
            HC + V(-HRX * 0.94, -HRY * 0.40, HRZ * 0.24),
            HC + V(-HRX * 0.94, -HRY * 0.12, -HRZ * 0.36),
            HC + V(-HRX * 0.70, 0.0, -HRZ * 0.76),
        ], [0.016, 0.020, 0.014, 0.002], thick=0.008)
    else:
        # Leon S. Kennedy: feathered curtain bangs & close-hugging layered nape locks
        for sd in (-1, 1):
            add_lock([
                HC + V(sd * HRX * 0.10, -HRY * 0.46, HRZ * 0.96),
                HC + V(sd * HRX * 0.52, -HRY * 0.72, HRZ * 0.68),
                HC + V(sd * HRX * 0.88, -HRY * 0.56, HRZ * 0.18),
                HC + V(sd * HRX * 0.92, -HRY * 0.30, -HRZ * 0.22),
            ], [0.016, 0.022, 0.015, 0.002], thick=0.008)
            add_lock([
                HC + V(sd * HRX * 0.84, -HRY * 0.04, HRZ * 0.18),
                HC + V(sd * HRX * 0.88, -HRY * 0.10, -HRZ * 0.18),
                HC + V(sd * HRX * 0.80, -HRY * 0.06, -HRZ * 0.46),
            ], [0.014, 0.010, 0.002], thick=0.007)
        for bx in (-0.48, -0.22, 0.0, 0.22, 0.48):
            add_lock([
                HC + V(bx * HRX, HRY * 0.78, -HRZ * 0.22),
                HC + V(bx * HRX * 0.82, HRY * 0.76, -HRZ * 0.42),
                HC + V(bx * HRX * 0.68, HRY * 0.66, -HRZ * 0.54),
            ], [0.016, 0.011, 0.002], thick=0.006)

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    cv = [v.co.copy() for v in bm.verts]
    cfs = [[v.index for v in f.verts] for f in bm.faces]
    bm.free()
    hair = mk(f'hair_{tag}', cv, cfs, [hair_mat])
    bone_parent(hair, ARM, REST, 'head')
    subsurf(hair, 1, 1)
    outline(hair, 2.2, tag)

# ================================================================ 1. LEON S. KENNEDY (1.80 m — pixel-matched to male_anatomy_3view.jpg & male_muscles_2view.jpg)
LEON_DIMS = dict(
    H=1.80, HIPZ=0.945, KNEEZ=0.495, ANKZ=0.080,
    SPINEZ=1.125, CHESTZ=1.280, NECKZ=1.525, HEADZ=1.557,
    SHZ=1.422, SHX=0.182, UA=0.330, FA=0.262, HAND=0.108,
    STX=0.090, arm_out=8.5,
)
ARM_L, BONES_L, REST_L, arm_dir_L = make_armature('leon', LEON_DIMS)
HC_L = V(0, -0.016, 1.623)

def l_collar_z(x, y):
    yf = clamp((-y + 0.020) / 0.075)
    f_val = lerp(1.504, 1.462, yf)
    xk = clamp((abs(x) / 0.078) ** 2.0)
    return lerp(f_val, lerp(1.504, 1.490, clamp((-y + 0.02) / 0.06)), xk)

def l_jaw_shad_z(x, y):
    yf = clamp((-y + 0.015) / 0.052)
    front_v = lerp(1.515, 1.538, clamp((abs(x) / 0.034) ** 1.25))
    return lerp(1.568, front_v, yf)

LEON_TORSO = [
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
    (1.464, 0.071, 0.052, 0.053, -0.006, 2.2, 0.90, 0.0),  # inner collar seam hidden inside collar tube
    (1.480, 0.056, 0.044, 0.045, -0.006, 2.2, 0.60, 0.0),
    (1.500, 0.042, 0.037, 0.039, -0.006, 2.0, 0.20, 0.0),
    (1.520, 0.036, 0.034, 0.036, -0.006, 2.0, 0.05, 0.0),
    (1.542, 0.034, 0.032, 0.034, -0.006, 2.0, 0.00, 0.0),
    (1.576, 0.031, 0.029, 0.031, -0.007, 2.0, 0.00, 0.0),
]
rings = []
COLLAR_IDX = 14
SEAM_IDX = 15
SHAD_IDX = 18
for ri, (z, hw, hf, hb, yo, pe, dip_k, pop_k) in enumerate(LEON_TORSO):
    r_pts = ring_fb(V(0, yo, z), hw, hf, hb, 56, pe=pe)
    new_r = []
    for p in r_pts:
        x, y, pz = p.x, p.y, p.z
        if pop_k > 0:
            sh_drop = clamp((abs(x) - 0.068) / 0.115) ** 1.15
            pz += (0.012 * (1.0 - sh_drop) - 0.016 * sh_drop) * pop_k
        if ri == COLLAR_IDX - 1:
            pz = lerp(pz, l_collar_z(x, y) - 0.006, 0.88)
        elif ri == COLLAR_IDX:
            pz = l_collar_z(x, y)
        elif ri == SEAM_IDX:
            pz = l_collar_z(x, y) + 0.0035
        elif ri == SEAM_IDX + 1:
            pz = max(l_collar_z(x, y) + 0.010, pz - 0.010 * math.exp(-(x / 0.058) ** 2))
        elif ri == SHAD_IDX:
            pz = l_jaw_shad_z(x, y)
        elif ri == SHAD_IDX + 1:
            pz = max(pz, l_jaw_shad_z(x, y) + 0.007)
        elif dip_k > 0:
            pz -= 0.010 * dip_k * math.exp(-(x / 0.080) ** 2)
        new_r.append(V(x, y, pz))
    rings.append(new_r)

tv, tf = loft(rings, V(0, 0.004, 0.870), V(0, -0.007, 1.583))
def leon_sculpt(v):
    x, y, z = v.x, v.y, v.z
    out = V(0, 0, 0)
    if y < 0 and 1.30 < z < 1.46:
        for sd in (1, -1):
            dx, dz = (x - sd * 0.072) / 0.068, z - 1.375
            k = math.exp(-dx * dx) * (math.exp(-(dz / 0.050) ** 2) if dz > 0 else math.exp(-(dz / 0.018) ** 2))
            out.y -= 0.006 * k
            # Diagonal armpit-to-chest fabric tension folds (catch anime cel shadows)
            ax = abs(x) - 0.075
            fold_p = (ax * 0.72 + (z - 1.36) * 0.69)
            fk = math.exp(-((abs(x) - 0.115) / 0.045) ** 2) * math.exp(-((z - 1.38) / 0.055) ** 2)
            out.y += 0.0028 * math.sin(fold_p * 165.0) * fk
    elif y > 0 and 1.32 < z < 1.48:
        for sd in (1, -1):
            out.y += 0.005 * math.exp(-((x - sd * 0.070) / 0.058) ** 2) * math.exp(-((z - 1.41) / 0.055) ** 2)
            fk_b = math.exp(-((abs(x) - 0.105) / 0.050) ** 2) * math.exp(-((z - 1.39) / 0.050) ** 2)
            out.y += 0.0024 * math.sin((abs(x) - (z - 1.35)) * 145.0) * fk_b
    # Subtle shirt-tuck blouse & vertical waist creases right above tactical belt
    if 1.032 < z < 1.115:
        ang = math.atan2(y, x)
        blouse = math.exp(-((z - 1.055) / 0.022) ** 2)
        wrinkle = 0.0032 * math.sin(ang * 5.0 + 0.4) * math.exp(-((z - 1.062) / 0.028) ** 2)
        n_rad = V(x, y, 0).normalized() if (x * x + y * y) > 1e-6 else V(0, 0, 0)
        out += n_rad * (0.0035 * blouse + wrinkle)
    if y < 0 and 1.40 < z < 1.54:
        notch_z = 1.462 + 0.018
        nk = math.exp(-(x / 0.025) ** 2) * math.exp(-((z - notch_z) / 0.022) ** 2)
        out.y += 0.011 * nk
        for sd in (1, -1):
            ck = math.exp(-((x - sd * 0.054) / 0.036) ** 2) * math.exp(-((z - (notch_z - 0.013)) / 0.014) ** 2)
            out.y -= 0.005 * ck
    return v + out
tv = [leon_sculpt(v) for v in tv]
N_RING = 56
SEAM_V_START = 1 + SEAM_IDX * N_RING
SHAD_V_START = 1 + SHAD_IDX * N_RING
mi = []
for f in tf:
    c = sum((tv[i] for i in f), Vector()) / len(f)
    if c.z < 1.005:
        mi.append(1)
    elif min(f) >= SHAD_V_START:
        mi.append(3)
    elif min(f) >= SEAM_V_START:
        mi.append(2)
    else:
        mi.append(0)
lt_ob = mk('leon_torso', tv, tf, [M['leon_tee'], M['leon_pants'], M['leon_skin'], M['leon_skin_sh']], mi)
leon_tw = lambda co: bands(co.z, [('pelvis', 0, 1.125), ('spine', 1.125, 1.280), ('chest', 1.280, 1.505), ('neck', 1.505, 1.557), ('head', 1.557, 9)], 0.028)
skin(lt_ob, ARM_L, leon_tw)
subsurf(lt_ob)
outline(lt_ob, 2.5, 'leon')

TBVH_L = BVHTree.FromPolygons(tv, tf)
collar_ring_vs = [tv[1 + COLLAR_IDX * 56 + k] for k in range(56)]
cv_r, cf_r, c_rings = [], [], []
for k, p in enumerate(collar_ring_vs):
    pn = collar_ring_vs[(k + 1) % 56]
    pp = collar_ring_vs[(k - 1) % 56]
    t_dir = (pn - pp).normalized()
    rad = V(p.x, p.y, 0)
    rn = (rad - t_dir * rad.dot(t_dir)).normalized() if rad.length > 1e-4 else V(0, -1, 0)
    up_n = t_dir.cross(rn).normalized()
    center = p + rn * 0.0005 + up_n * 0.0012
    ring_i = []
    for j in range(8):
        a = TAU * j / 8.0
        cv_r.append(center + rn * (math.cos(a) * 0.0052) + up_n * (math.sin(a) * 0.0052))
        ring_i.append(len(cv_r) - 1)
    c_rings.append(ring_i)
for k in range(56):
    r0, r1 = c_rings[k], c_rings[(k + 1) % 56]
    for j in range(8):
        jn = (j + 1) % 8
        cf_r.append((r0[j], r1[j], r1[jn], r0[jn]))
cob_r = mk('leon_collar', cv_r, cf_r, [M['leon_tee']])
skin(cob_r, ARM_L, leon_tw)
outline(cob_r, 1.4, 'leon')
def on_l_front(x, z, out=0.004):
    hit = TBVH_L.ray_cast(V(x, -0.6, z), V(0, 1, 0))
    return (hit[0] + V(0, -out, 0)) if hit[0] else V(x, -0.1, z)
belt_rings = [ring_fb(V(0, 0.007, z), 0.142, 0.090, 0.100, 40, pe=2.8) for z in (0.995, 1.038)]
bv, bf = loft(belt_rings)
belt_ob = mk('leon_belt', bv, bf, [M['leon_leather']])
skin(belt_ob, ARM_L, leon_tw)
outline(belt_ob, 1.5, 'leon')

for px, pw in ((-0.092, 0.032), (0.092, 0.032), (0.132, 0.025)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = V(px + v.co.x * pw, -0.088 + v.co.y * 0.024, 1.002 + v.co.z * 0.054)
    pob = mk('leon_pouch', [v.co.copy() for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces], [M['leon_leather']])
    bm.free()
    bone_parent(pob, ARM_L, REST_L, 'pelvis')
    outline(pob, 1.3, 'leon')

sh_strap_pts = []
for k in range(18):
    u = k / 17.0
    z = 1.20 + 0.245 * math.sin(u * math.pi)
    if u < 0.5:
        x = lerp(0.134, 0.122, u * 2)
        hit = TBVH_L.ray_cast(V(x, -0.5, clamp(z, 1.10, 1.445)), V(0, 1, 0))
        p = hit[0] + V(0, -0.005, 0) if hit[0] else V(x, -0.10, z)
    else:
        x = lerp(0.122, 0.134, (u - 0.5) * 2)
        hit = TBVH_L.ray_cast(V(x, 0.5, clamp(z, 1.10, 1.445)), V(0, -1, 0))
        p = hit[0] + V(0, 0.005, 0) if hit[0] else V(x, 0.10, z)
    sh_strap_pts.append(p)
sv_, sf_ = tube(sh_strap_pts, [0.014] * len(sh_strap_pts), 8, FWD)
strap_ob = mk('leon_harness', sv_, sf_, [M['leon_leather']])
skin(strap_ob, ARM_L, leon_tw)
outline(strap_ob, 1.3, 'leon')

kn_pts = [on_l_front(0.104, 1.32, 0.011), on_l_front(0.116, 1.38, 0.011), on_l_front(0.124, 1.43, 0.011)]
kv_, kf_ = tube(kn_pts, [0.013, 0.014, 0.010], 10, FWD)
knife_ob = mk('leon_knife', kv_, kf_, [M['leon_leather']])
bone_parent(knife_ob, ARM_L, REST_L, 'chest')
outline(knife_ob, 1.4, 'leon')

LEON_LEG = [
    (0.990, 0.080, -0.006, 0.002), (0.945, 0.084, 0.000, 0.002), (0.870, 0.084, 0.005, 0.000),
    (0.795, 0.079, 0.006, -0.002), (0.700, 0.071, 0.004, -0.004), (0.605, 0.061, 0.000, -0.004),
    (0.538, 0.055, -0.003, -0.002), (0.495, 0.052, -0.004, 0.000), (0.438, 0.059, -0.002, 0.006),
    (0.375, 0.065, 0.004, 0.012), (0.312, 0.061, 0.004, 0.012), (0.242, 0.050, 0.002, 0.007),
    (0.196, 0.046, 0.001, 0.005), (0.172, 0.045, 0.000, 0.004), (0.150, 0.039, 0.000, 0.003), (0.115, 0.040, -0.001, 0.002), (0.080, 0.044, -0.001, 0.002),
]
# Sculpted lateral deltoid -> sleeve cuff hem -> bicep swell -> elbow pinch -> brachioradialis forearm -> slim wrist
LEON_ARM = [
    (-0.024, 0.024, 0.000), (0.004, 0.041, -0.003), (0.044, 0.050, 0.001), (0.104, 0.046, 0.001),
    (0.156, 0.042, 0.000), (0.168, 0.0435, 0.000), (0.173, 0.039, 0.000), (0.218, 0.042, 0.002), (0.278, 0.036, 0.000),
    (0.312, 0.030, -0.002), (0.330, 0.030, -0.002), (0.356, 0.035, 0.002), (0.402, 0.040, 0.006),
    (0.464, 0.032, 0.002), (0.532, 0.024, 0.001), (0.592, 0.020, 0.000),
]
LEON_HANDS = {}
for s, sd in ((1, 'L'), (-1, 'R')):
    pts = [V(s * (LEON_DIMS['STX'] + dx), dy, z) for z, _, dx, dy in LEON_LEG]
    lv, lf = tube(pts, [(r * 1.03, r) for _, r, _, _ in LEON_LEG], 20, FWD)
    lob = mk(f'leon_leg.{sd}', lv, lf, [M['leon_pants']])
    skin(lob, ARM_L, lambda co, sd=sd: bands(co.z, [('pelvis', 0.952, 9), ('thigh.' + sd, 0.495, 0.952), ('shin.' + sd, -9, 0.495)], 0.035))
    subsurf(lob)
    outline(lob, 2.4, 'leon')

    for tz in (0.75, 0.67):
        q_row = min(LEON_LEG, key=lambda q: abs(q[0] - tz))
        tr = q_row[1] * 1.02
        sr = [ring(V(s * (LEON_DIMS['STX'] + q_row[2]), q_row[3], z), X, Y, tr, tr, 18) for z in (tz - 0.012, tz + 0.012)]
        stv, stf = loft(sr)
        stob = mk(f'leon_tstrap.{sd}', stv, stf, [M['leon_pantsdk']])
        bone_parent(stob, ARM_L, REST_L, 'thigh.' + sd)
        outline(stob, 1.2, 'leon')
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    hw_h = 0.024 if sd == 'R' else 0.022
    for v in bm.verts:
        v.co = V(s * (LEON_DIMS['STX'] + 0.086) + v.co.x * hw_h, -0.01 + v.co.y * 0.050, 0.72 + v.co.z * (0.145 if sd == 'R' else 0.105))
    hob = mk(f'leon_holster.{sd}', [v.co.copy() for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces],
             [M['leon_leather'] if sd == 'R' else M['leon_pantsdk']])
    bm.free()
    bone_parent(hob, ARM_L, REST_L, 'thigh.' + sd)
    outline(hob, 1.4, 'leon')

    sh = V(s * LEON_DIMS['SHX'], 0.006, LEON_DIMS['SHZ'])
    d = arm_dir_L(s)
    ov = V(s * math.cos(math.radians(LEON_DIMS['arm_out'])), 0, math.sin(math.radians(LEON_DIMS['arm_out'])))
    apts = [sh + d * a + ov * o for a, _, o in LEON_ARM]
    av, af = tube(apts, [(r * 1.04, r) for _, r, _ in LEON_ARM], 18, FWD, cap0=True, cap1=True)
    ami = [0 if ((sum((av[i] for i in f), Vector()) / len(f)) - sh).dot(d) < 0.172 else 1 for f in af]
    aob = mk(f'leon_arm.{sd}', av, af, [M['leon_tee'], M['leon_skin']], ami)
    skin(aob, ARM_L, lambda co, sd=sd, sh=sh, d=d: bands((co - sh).dot(d), [('chest', -9, -0.005), ('upper_arm.' + sd, -0.005, LEON_DIMS['UA']), ('forearm.' + sd, LEON_DIMS['UA'], 9)], 0.035))
    subsurf(aob)
    outline(aob, 2.3, 'leon')

    r_ = REST_L['hand.' + sd]
    wr = r_['head']
    by, bz = r_['y'], r_['z']
    bx = by.cross(bz)
    def place_l(vs, s=s, wr=wr, bx=bx, by=by, bz=bz):
        return [wr + (bx * (v.x * s) + by * v.y + bz * v.z) * 0.94 for v in vs]
    hv_, hf_ = hand_geo(*HAND_SHAPES['relaxed'])
    hob_ = mk(f'leon_hand.{sd}', place_l(hv_), hf_, [M['leon_glove']])
    hob_.shape_key_add(name='Basis')
    for nm in ('fist', 'open'):
        k = hob_.shape_key_add(name=nm)
        vs = place_l(hand_geo(*HAND_SHAPES[nm])[0])
        for i, v in enumerate(vs):
            k.data[i].co = v
    bone_parent(hob_, ARM_L, REST_L, 'hand.' + sd)
    subsurf(hob_, 1, 1)
    outline(hob_, 1.6, 'leon')
    LEON_HANDS[sd] = hob_

    L_BOOT = [(-0.066, 0.034, 0.060), (-0.054, 0.045, 0.125), (-0.016, 0.050, 0.138), (0.025, 0.054, 0.114),
              (0.066, 0.057, 0.080), (0.107, 0.057, 0.064), (0.139, 0.052, 0.058), (0.164, 0.042, 0.052), (0.182, 0.022, 0.034)]
    rs = [ring(V(s * LEON_DIMS['STX'], -f, h / 2), X, Z, hw, h / 2, 20, 3.2) for f, hw, h in L_BOOT]
    bv, bf = loft(rs, V(s * LEON_DIMS['STX'], 0.068, 0.025), V(s * LEON_DIMS['STX'], -0.183, 0.011))
    bmi = [1 if (sum((bv[i] for i in f), Vector()) / len(f)).z < 0.024 else 0 for f in bf]
    bob = mk(f'leon_boot.{sd}', bv, bf, [M['leon_boot'], M['leon_sole']], bmi)
    bone_parent(bob, ARM_L, REST_L, 'foot.' + sd)
    subsurf(bob, 1, 2)
    outline(bob, 2.3, 'leon')

build_head_proxy('leon', ARM_L, REST_L, HC_L, 0.076, 0.094, 0.112, M['leon_skin'], M['leon_hair'], bob=False)

# ================================================================ 2. ADA WONG (1.71 m — pixel-matched to female_anatomy_3view.jpg)
ADA_DIMS = dict(
    H=1.71, HIPZ=0.915, KNEEZ=0.475, ANKZ=0.118,
    SPINEZ=1.095, CHESTZ=1.245, NECKZ=1.452, HEADZ=1.490,
    SHZ=1.368, SHX=0.152, UA=0.302, FA=0.236, HAND=0.098,
    STX=0.078, arm_out=5.8,
)
ARM_A, BONES_A, REST_A, arm_dir_A = make_armature('ada', ADA_DIMS)
HC_A = V(0, -0.006, 1.570)

ADA_TORSO = [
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
    (1.305, 0.134, 0.106, 0.084, -0.005, 2.9),  # sculpted feminine bust matching ref side
    (1.345, 0.138, 0.098, 0.084, -0.004, 3.0),
    (1.388, 0.150, 0.082, 0.082, -0.002, 3.1),
    (1.410, 0.144, 0.070, 0.074, 0.000, 3.0),   # crisp flat female clavicle flush into deltoid
    (1.425, 0.102, 0.056, 0.062, 0.002, 2.5),
    (1.448, 0.044, 0.042, 0.046, 0.002, 2.1),
    (1.482, 0.039, 0.038, 0.040, 0.000, 2.0),   # Sample 3 compact turtleneck neck
    (1.504, 0.036, 0.035, 0.037, -0.005, 2.0),
]
arings = [ring_fb(V(0, yo, z), hw, hf, hb, 48, pe=pe) for z, hw, hf, hb, yo, pe in ADA_TORSO]
av_, af_ = loft(arings, V(0, 0.005, 0.772), V(0, -0.006, 1.510))
def ada_sculpt(v):
    x, y, z = v.x, v.y, v.z
    out = V(0, 0, 0)
    if y < 0 and 1.24 < z < 1.38:
        for sd in (1, -1):
            dx, dz = (x - sd * 0.052) / 0.048, z - 1.315
            k = math.exp(-dx * dx) * (math.exp(-(dz / 0.050) ** 2) if dz > 0 else math.exp(-(dz / 0.024) ** 2))
            out.y -= 0.013 * k
            # Subtle under-bust knit tension crease
            fk = math.exp(-((abs(x) - 0.068) / 0.042) ** 2) * math.exp(-((z - 1.265) / 0.022) ** 2)
            out.y += 0.0024 * math.sin((z - 1.265) * 210.0) * fk
        out.y += 0.003 * math.exp(-(x / 0.015) ** 2) * math.exp(-((z - 1.315) / 0.036) ** 2)
    elif y > 0:
        out.y += 0.008 * math.exp(-(x / 0.04) ** 2) * math.exp(-((z - 1.11) / 0.065) ** 2)
        for sd in (1, -1):
            out.y += 0.008 * math.exp(-((x - sd * 0.064) / 0.058) ** 2) * math.exp(-((z - 0.89) / 0.07) ** 2)
    # Waist cinch fabric gathers above/below belt + gentle vertical sweater-skirt pleats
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
    return v + out
av_ = [ada_sculpt(v) for v in av_]
ami_t = [1 if (sum((av_[i] for i in f), Vector()) / len(f)).z > 1.502 else 0 for f in af_]
ada_ob = mk('ada_torso', av_, af_, [M['ada_dress'], M['ada_skin']], ami_t)
def ada_torso_w(co):
    if co.z < 0.92:
        w_pel = 0.28 + 0.62 * math.exp(-(co.x / 0.042) ** 2)
        sd = 'L' if co.x > 0 else 'R'
        w_th = (1.0 - w_pel) * (1.0 - sstep(0.87, 0.93, co.z))
        return {'pelvis': 1.0 - w_th, 'thigh.' + sd: w_th}
    return bands(co.z, [('pelvis', 0.915, 1.095), ('spine', 1.095, 1.245), ('chest', 1.245, 1.452), ('neck', 1.452, 1.490), ('head', 1.490, 9)], 0.026)
skin(ada_ob, ARM_A, ada_torso_w)
subsurf(ada_ob)
outline(ada_ob, 2.3, 'ada')

ABVH = BVHTree.FromPolygons(av_, af_)
def on_a(x, ydir, z, out=0.004):
    hit = ABVH.ray_cast(V(x, ydir * -0.6, z), V(0, ydir, 0))
    return (hit[0] + V(0, ydir * -out, 0)) if hit[0] else V(x, ydir * -0.1, z)
ch_ring = [on_a(x, 1, 1.385, 0.005) for x in (-0.090, -0.045, 0.0, 0.045, 0.090)]
cv_, cf_ = tube(ch_ring, [0.008] * len(ch_ring), 8, FWD)
ah_ob = mk('ada_chstrap', cv_, cf_, [M['ada_leather']])
bone_parent(ah_ob, ARM_A, REST_A, 'chest')
outline(ah_ob, 1.2, 'ada')
for sd in (1, -1):
    sh_pts = [on_a(sd * 0.082, 1, 1.28, 0.005), on_a(sd * 0.086, 1, 1.36, 0.005), on_a(sd * 0.072, 1, 1.415, 0.006),
              on_a(sd * 0.072, -1, 1.410, 0.006), on_a(sd * 0.084, -1, 1.34, 0.005), on_a(sd * 0.086, -1, 1.25, 0.005)]
    sv_, sf_ = tube(sh_pts, [0.009] * len(sh_pts), 8, FWD)
    sob = mk(f'ada_shstrap.{sd}', sv_, sf_, [M['ada_leather']])
    bone_parent(sob, ARM_A, REST_A, 'chest')
    outline(sob, 1.2, 'ada')
bm = bmesh.new()
bmesh.ops.create_cube(bm, size=1.0)
for v in bm.verts:
    v.co = V(0.142 + v.co.x * 0.020, 0.010 + v.co.y * 0.040, 1.24 + v.co.z * 0.110)
uhob = mk('ada_armholster', [v.co.copy() for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces], [M['ada_leather']])
bm.free()
bone_parent(uhob, ARM_A, REST_A, 'chest')
outline(uhob, 1.3, 'ada')

wb_rings = []
for zz in (-0.009, 0.009):
    wb_rings.append([V(math.sin(a) * 0.122, math.cos(a) * 0.084 + 0.008, 1.078 - 0.024 * math.sin(a) + zz) for a in [TAU * i / 36 for i in range(36)]])
wbv, wbf = loft(wb_rings)
wbob = mk('ada_belt', wbv, wbf, [M['ada_leather']])
skin(wbob, ARM_A, lambda co: bands(co.z, [('pelvis', 0, 1.095), ('spine', 1.095, 9)], 0.04))
outline(wbob, 1.3, 'ada')

ADA_LEG = [
    (0.935, 0.070, -0.006, 0.004), (0.885, 0.074, -0.002, 0.004), (0.815, 0.076, 0.003, 0.002),
    (0.745, 0.075, 0.004, 0.000), (0.660, 0.066, 0.002, -0.001), (0.575, 0.056, -0.002, -0.002),
    (0.515, 0.051, -0.003, -0.001), (0.475, 0.047, -0.003, 0.000), (0.415, 0.052, -0.001, 0.006),
    (0.345, 0.055, 0.003, 0.011), (0.275, 0.048, 0.002, 0.009), (0.205, 0.038, 0.000, 0.005),
    (0.150, 0.033, -0.001, 0.003), (0.118, 0.034, -0.001, 0.002),
]
ADA_ARM = [
    (-0.022, 0.017, 0.000), (0.006, 0.026, 0.001), (0.036, 0.033, 0.002), (0.118, 0.028, 0.000),
    (0.222, 0.026, 0.000), (0.280, 0.023, -0.001), (0.302, 0.022, -0.001),
    (0.370, 0.026, 0.000), (0.448, 0.023, 0.001), (0.512, 0.019, 0.001), (0.538, 0.018, 0.001),
]
ADA_HANDS = {}
for s, sd in ((1, 'L'), (-1, 'R')):
    pts = [V(s * (ADA_DIMS['STX'] + dx), dy, z) for z, _, dx, dy in ADA_LEG]
    alv, alf = tube(pts, [(r * 1.02, r) for _, r, _, _ in ADA_LEG], 20, FWD)
    ami = [1 if (sum((alv[i] for i in f), Vector()) / len(f)).z < 0.525 else 0 for f in alf]
    alob = mk(f'ada_leg.{sd}', alv, alf, [M['ada_tights'], M['ada_boot']], ami)
    skin(alob, ARM_A, lambda co, sd=sd: bands(co.z, [('pelvis', 0.922, 9), ('thigh.' + sd, 0.475, 0.922), ('shin.' + sd, -9, 0.475)], 0.032))
    subsurf(alob)
    outline(alob, 2.2, 'ada')

    if sd == 'L':
        for tz in (0.71, 0.65):
            q_row = min(ADA_LEG, key=lambda q: abs(q[0] - tz))
            tr = q_row[1] * 1.02
            sr = [ring(V(ADA_DIMS['STX'] + q_row[2], q_row[3], z), X, Y, tr, tr, 18) for z in (tz - 0.010, tz + 0.010)]
            stv, stf = loft(sr)
            stob = mk('ada_thighstrap', stv, stf, [M['ada_leather']])
            bone_parent(stob, ARM_A, REST_A, 'thigh.L')
            outline(stob, 1.1, 'ada')
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1.0)
        for v in bm.verts:
            v.co = V(ADA_DIMS['STX'] + 0.076 + v.co.x * 0.022, -0.005 + v.co.y * 0.048, 0.66 + v.co.z * 0.140)
        hob = mk('ada_thighholster', [v.co.copy() for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces], [M['ada_leather']])
        bm.free()
        bone_parent(hob, ARM_A, REST_A, 'thigh.L')
        outline(hob, 1.3, 'ada')

    sh = V(s * ADA_DIMS['SHX'], 0.004, ADA_DIMS['SHZ'])
    d = arm_dir_A(s)
    ov = V(s * math.cos(math.radians(ADA_DIMS['arm_out'])), 0, math.sin(math.radians(ADA_DIMS['arm_out'])))
    apts = [sh + d * a + ov * o for a, _, o in ADA_ARM]
    av, af = tube(apts, [(r * 1.04, r) for _, r, _ in ADA_ARM], 16, FWD, cap0=True, cap1=True)
    aob = mk(f'ada_arm.{sd}', av, af, [M['ada_dress']])
    skin(aob, ARM_A, lambda co, sd=sd, sh=sh, d=d: bands((co - sh).dot(d), [('chest', -9, -0.005), ('upper_arm.' + sd, -0.005, ADA_DIMS['UA']), ('forearm.' + sd, ADA_DIMS['UA'], 9)], 0.032))
    subsurf(aob)
    outline(aob, 2.0, 'ada')

    r_ = REST_A['hand.' + sd]
    wr = r_['head']
    by, bz = r_['y'], r_['z']
    bx = by.cross(bz)
    def place_a(vs, s=s, wr=wr, bx=bx, by=by, bz=bz):
        return [wr + (bx * (v.x * s) + by * v.y + bz * v.z) * 0.84 for v in vs]
    hv_, hf_ = hand_geo(*HAND_SHAPES['relaxed'])
    hob_ = mk(f'ada_hand.{sd}', place_a(hv_), hf_, [M['ada_glove']])
    hob_.shape_key_add(name='Basis')
    for nm in ('fist', 'open'):
        k = hob_.shape_key_add(name=nm)
        vs = place_a(hand_geo(*HAND_SHAPES[nm])[0])
        for i, v in enumerate(vs):
            k.data[i].co = v
    bone_parent(hob_, ARM_A, REST_A, 'hand.' + sd)
    subsurf(hob_, 1, 1)
    outline(hob_, 1.5, 'ada')
    ADA_HANDS[sd] = hob_

    A_BOOT = [(-0.048, 0.025, 0.068), (-0.032, 0.032, 0.132), (0.015, 0.036, 0.115),
              (0.066, 0.039, 0.070), (0.106, 0.037, 0.042), (0.138, 0.028, 0.030), (0.160, 0.015, 0.018)]
    rs = [ring(V(s * ADA_DIMS['STX'], -f, 0.012 + (0.056 if f < 0.02 else 0.015 * max(0, 1 - f / 0.1)) + h * 0.35), X, Z, hw, h * 0.42, 18, 2.6) for f, hw, h in A_BOOT]
    bv, bf = loft(rs, V(s * ADA_DIMS['STX'], 0.052, 0.070), V(s * ADA_DIMS['STX'], -0.164, 0.010))
    bob = mk(f'ada_boot.{sd}', bv, bf, [M['ada_boot']])
    bone_parent(bob, ARM_A, REST_A, 'foot.' + sd)
    subsurf(bob, 1, 2)
    outline(bob, 2.0, 'ada')
    hlv, hlf = tube([V(s * ADA_DIMS['STX'], 0.032, 0.072), V(s * ADA_DIMS['STX'], 0.036, 0.002)], [(0.012, 0.014), (0.007, 0.008)], 10, Z)
    hlob = mk(f'ada_heel.{sd}', hlv, hlf, [M['ada_sole']])
    bone_parent(hlob, ARM_A, REST_A, 'foot.' + sd)
    outline(hlob, 1.5, 'ada')

build_head_proxy('ada', ARM_A, REST_A, HC_A, 0.071, 0.086, 0.105, M['ada_skin'], M['ada_hair'], bob=True)

# ================================================================ 3. DAYTIME TROPICAL BEACH SET
fl = bpy.data.materials.new('floor')
fl.use_nodes = True
nt = fl.node_tree
nt.nodes.clear()
N_, L_ = nt.nodes, nt.links
fo = N_.new('ShaderNodeOutputMaterial')
ck = N_.new('ShaderNodeTexChecker')
ck.inputs['Scale'].default_value = 32.0
ck.inputs['Color1'].default_value = lin('#f2cf94')
ck.inputs['Color2'].default_value = lin('#ebc484')
d = N_.new('ShaderNodeBsdfDiffuse')
s2r = N_.new('ShaderNodeShaderToRGB')
bw = N_.new('ShaderNodeRGBToBW')
L_.new(d.outputs[0], s2r.inputs[0])
L_.new(s2r.outputs['Color'], bw.inputs[0])
gt = N_.new('ShaderNodeMath')
gt.operation = 'GREATER_THAN'
gt.inputs[1].default_value = T_SH
L_.new(bw.outputs[0], gt.inputs[0])
sh_ = N_.new('ShaderNodeMath')
sh_.operation = 'MULTIPLY_ADD'
sh_.inputs[1].default_value = 0.25
sh_.inputs[2].default_value = 0.75
L_.new(gt.outputs[0], sh_.inputs[0])
mul = N_.new('ShaderNodeVectorMath')
mul.operation = 'SCALE'
L_.new(ck.outputs['Color'], mul.inputs[0])
L_.new(sh_.outputs[0], sock(mul.inputs, 'Scale', 'VALUE'))
em = N_.new('ShaderNodeEmission')
L_.new(mul.outputs[0], em.inputs['Color'])
L_.new(em.outputs[0], fo.inputs['Surface'])
mk('floor', [V(-26, -26, -0.001), V(26, -26, -0.001), V(26, 26, -0.001), V(-26, 26, -0.001)], [(0, 1, 2, 3)], [fl], col=SETC, smooth=False)

PROP_C = {}
def add_box(name, cx, cy, cz, sx, sy, sz, mat, px=1.8):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    vs = [V(cx + v.co.x * sx, cy + v.co.y * sy, cz + v.co.z * sz) for v in bm.verts]
    fs = [[v.index for v in f.verts] for f in bm.faces]
    bm.free()
    ob = mk(name, vs, fs, [mat], col=SETC, smooth=False)
    PROP_C[ob.name] = V(cx, cy, cz)
    if px:
        outline(ob, px)
    return ob

def add_palm(idx, bx, by, h=4.2, lean_x=0.6, lean_y=0.2, seed=1):
    rr = random.Random(seed)
    pts, rads = [], []
    for k in range(10):
        u = k / 9.0
        pts.append(V(bx + lean_x * (u ** 1.5), by + lean_y * (u ** 1.5), h * u))
        rads.append(lerp(0.16, 0.065, u))
    tv_, tf_ = tube(pts, rads, 10, FWD)
    tob = mk(f'palm_trunk_{idx}', tv_, tf_, [M['palm_trunk']], col=SETC)
    PROP_C[tob.name] = pts[4]
    outline(tob, 2.0)
    top = pts[-1]
    for f_i in range(7):
        ang = f_i * TAU / 7.0 + rr.uniform(-0.15, 0.15)
        fpts, frads = [], []
        for s_i in range(6):
            su = s_i / 5.0
            dist = su * 1.45
            drop = 0.28 * su - 0.65 * (su ** 2.2)
            fpts.append(top + V(math.cos(ang) * dist, math.sin(ang) * dist, drop))
            frads.append((0.18 * math.sin(math.pi * clamp(su * 0.85 + 0.12)), 0.025))
        fv_, ff_ = tube(fpts, frads, 6, Z)
        fob = mk(f'palm_frond_{idx}_{f_i}', fv_, ff_, [M['palm_leaf'] if f_i % 2 == 0 else M['palm_leaf_lt']], col=SETC)
        PROP_C[fob.name] = top
        outline(fob, 1.5)

add_palm(0, -4.6, 2.8, 3.0, 0.7, -0.3, 11)
add_palm(1, -2.2, 4.8, 3.4, -0.5, 0.2, 22)
add_palm(2,  2.3, 4.6, 3.3, 0.6, -0.2, 33)
add_palm(3,  4.8, 2.9, 2.9, -0.8, -0.3, 44)
add_palm(4, -5.0, -2.6, 3.2, 0.5, 0.2, 55)
add_palm(5,  5.0, -2.8, 3.2, -0.6, 0.2, 66)

for i, px in enumerate((2.9, 4.2, 5.5)):
    add_box(f'pier_post_{i}', px, 3.2, 0.65, 0.16, 0.16, 1.3, M['wood'], 1.8)
add_box('pier_rail', 4.2, 3.2, 1.15, 2.8, 0.08, 0.08, M['wood'], 1.6)
add_box('pier_deck', 4.2, 3.6, 0.18, 3.0, 0.9, 0.12, M['wood'], 1.8)

add_box('umb_pole', -3.3, 2.6, 1.05, 0.05, 0.05, 2.1, M['wood'], 1.4)
uvs = [V(-3.3, 2.6, 2.22)] + [V(-3.3 + math.cos(k * TAU / 8) * 1.1, 2.6 + math.sin(k * TAU / 8) * 1.1, 1.82) for k in range(8)]
ufs = [(0, k + 1, (k + 1) % 8 + 1) for k in range(8)]
umi = [k % 2 for k in range(8)]
uob = mk('umb_top', uvs, ufs, [M['umb_red'], M['umb_white']], umi, col=SETC, smooth=False)
PROP_C[uob.name] = V(-3.3, 2.6, 2.0)
outline(uob, 1.8)
uuvs = [V(-3.3, 2.6, 2.20)] + [V(-3.3 + math.cos(k * TAU / 8) * 1.08, 2.6 + math.sin(k * TAU / 8) * 1.08, 1.80) for k in range(8)]
uufs = [(0, (k + 1) % 8 + 1, k + 1) for k in range(8)]
uuob = mk('umb_under', uuvs, uufs, [M['umb_under']], col=SETC, smooth=False)
PROP_C[uuob.name] = V(-3.3, 2.6, 2.0)

sb_pts = [V(2.65, 2.55, 0.02), V(2.75, 2.58, 0.55), V(2.85, 2.60, 1.15), V(2.92, 2.62, 1.55)]
sbv, sbf = tube(sb_pts, [(0.16, 0.025), (0.24, 0.030), (0.21, 0.028), (0.07, 0.015)], 10, FWD)
sbob = mk('surfboard', sbv, sbf, [M['surf_teal']], col=SETC)
PROP_C[sbob.name] = V(2.8, 2.6, 0.8)
outline(sbob, 1.8)

rr = random.Random(19)
for i, (rx, ry, sz) in enumerate(((-3.8, 3.5, 0.65), (-3.1, 3.9, 0.42), (3.9, 2.0, 0.50), (4.6, 2.2, 0.72))):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1.0)
    for v in bm.verts:
        v.co = V(v.co.x * sz * rr.uniform(0.85, 1.25), v.co.y * sz * rr.uniform(0.8, 1.2), max(-0.1, v.co.z) * sz * 0.65)
    vs = [V(rx, ry, 0) + v.co for v in bm.verts]
    fs = [[v.index for v in f.verts] for f in bm.faces]
    bm.free()
    rob = mk(f'rock_{i}', vs, fs, [M['rock']], col=SETC, smooth=False)
    PROP_C[rob.name] = V(rx, ry, sz * 0.3)
    outline(rob, 1.8)

sun_d = bpy.data.lights.new('sun', 'SUN')
sun_d.energy = 4.8
sun_d.angle = math.radians(1.0)
setp(sun_d, 'use_shadow', True)
sun = bpy.data.objects.new('sun', sun_d)
sc.collection.objects.link(sun)
sun.rotation_euler = (math.radians(46), 0, math.radians(32))

cam_d = bpy.data.cameras.new('cam')
cam_d.lens = 50
cam_d.clip_start = 0.05
cam_d.clip_end = 200
cam_d.dof.use_dof = True
cam = bpy.data.objects.new('cam', cam_d)
sc.collection.objects.link(cam)
sc.camera = cam
tgt = bpy.data.objects.new('cam_target', None)
sc.collection.objects.link(tgt)
tc = cam.constraints.new('TRACK_TO')
tc.target = tgt
tc.track_axis = 'TRACK_NEGATIVE_Z'
tc.up_axis = 'UP_Y'
cam_d.dof.focus_object = tgt

# ================================================================ 4. MOTION ENGINE (smooth 30 fps zero-slide IK)
def f_of(yaw): return V(math.sin(yaw), -math.cos(yaw), 0)
def l_of(yaw): return V(math.cos(yaw), math.sin(yaw), 0)

def make_actor_solver(dims, REST, BONES, HANDS, HC, spec):
    HIPZ, KNEEZ, ANKZ = dims['HIPZ'], dims['KNEEZ'], dims['ANKZ']
    STX = dims['STX']
    SGN = {'L': 1, 'R': -1}
    TOE_OUT = spec.get('toe_out', 0.10)
    STANCE_W = STX + 0.015
    TSTEP = spec.get('tstep', 0.56)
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

    def vel_at(t):
        dt = 0.02
        return (pos_at(t + dt) - pos_at(t - dt)) / (2 * dt)

    def speed_at(t):
        return vel_at(t).length

    def yaw_at(t):
        return track(spec['yaw'], t)

    vmax = max(0.01, max(speed_at(k * 0.05) for k in range(int(DUR / 0.05) + 1)))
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
    STEPS = []
    side = 'R'
    for tl, sw, kind in EV:
        STEPS.append((side, tl, tl + sw, kind))
        side = 'L' if side == 'R' else 'R'

    def in_walk(t):
        return any(t0 - 0.15 <= t <= t1 + 0.5 and math.hypot(x1 - x0, y1 - y0) > 0.05 for t0, t1, x0, y0, x1, y1 in segs)

    def land_target(sd, tl):
        yw = yaw_at(tl)
        v = vel_at(tl)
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
        if p >= 0:
            piv, a, b = O - f * 0.055, 0.055, ANKZ
        else:
            piv, a, b = O + f * 0.11, -0.11, ANKZ
        fa = a * math.cos(p) - b * math.sin(p)
        up = a * math.sin(p) + b * math.cos(p)
        return piv + f * fa + Z * up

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
        seq = PLANTS[sd]
        cur = seq[0]
        prev = None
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
        yw = yaw_at(t)
        ww = clamp(speed_at(t) / vmax)
        feet = {sd: foot_at(sd, t) for sd in ('L', 'R')}
        f = f_of(yw)
        dL = (feet['L'][0] - feet['R'][0]).dot(f)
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
            if par is None:
                return P[bn]
            return P[par] + Q[par] @ (REST[bn]['head'] - REST[par]['head'])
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
            u = Qa @ V(0, 0, -1)
            z = Qa @ V(0, -1, 0)
            v = u * math.cos(a['el']) + z * math.sin(a['el'])
            z2 = z * math.cos(a['el']) - u * math.sin(a['el'])
            hz_ = Quaternion(v, a['pr']) @ z2
            mir = (lambda w: w) if s > 0 else (lambda w: V(-w.x, w.y, w.z))
            C = Q['chest']
            U, Zu, Vv, Z2, HZ = (C @ mir(w) for w in (u, z, v, z2, hz_))
            ua, fa, hd = 'upper_arm.' + sd, 'forearm.' + sd, 'hand.' + sd
            P[ua] = head_of(ua)
            Q[ua] = frame_q(REST[ua]['y'], REST[ua]['z'], U, Zu)
            P[fa] = head_of(fa)
            Q[fa] = frame_q(REST[fa]['y'], REST[fa]['z'], Vv, Z2)
            P[hd] = head_of(hd)
            Q[hd] = frame_q(REST[hd]['y'], REST[hd]['z'], Vv, HZ)
            P['fist.' + sd] = a['fist']
            P['open.' + sd] = a['open']
        P['head_c'] = P['head'] + Q['head'] @ (HC - REST['head']['head'])
        P['chest_c'] = P['chest'] + Q['chest'] @ V(0, 0, 0.12)
        return Q, P, look_at

    return solve

L_REST_ARM = dict(sw=0.05, out=0.02, el=0.22, tw=0.16, pr=0.0, fist=0.25, open=0.15)
L_READY_ARM = dict(sw=0.22, out=0.05, el=0.68, tw=0.22, pr=0.2, fist=0.45, open=0.0)
LEON_SPEC = dict(
    tstep=0.56, toe_out=0.10,
    path=[(0.2, 5.2, -3.8, 0.0, -0.85, 0.0)],
    yaw=[(0, math.pi / 2), (4.8, math.pi / 2), (5.8, 0.34), (11.2, 0.30), (16.0, 0.40), (24.0, 0.32), (27.5, -0.15), (DUR, -0.25)],
    turns=[(4.8, 5.9), (26.8, 28.0)],
    look=[(0, (0, 0.02, 0)), (4.6, (0, 0.02, 0)), (5.4, (-0.38, -0.02, 0)), (6.8, (-0.32, 0.0, 0)),
          (11.3, (-0.28, 0.02, 0)), (12.4, (-0.42, -0.03, 0.02)), (14.2, (-0.25, 0.02, 0)),
          (21.5, (-0.25, 0.0, 0)), (23.5, (0.20, 0.02, -0.02)), (27.0, (0.35, 0.02, 0)), (DUR, (0.28, 0.03, 0))],
    arms={'L': [(0, L_REST_ARM), (DUR, L_REST_ARM)],
          'R': [(0, L_REST_ARM), (5.5, L_REST_ARM), (6.4, L_READY_ARM), (11.0, L_READY_ARM), (15.5, L_REST_ARM), (DUR, L_REST_ARM)]},
    face=[(0, 'determined'), (4.8, 'wary'), (6.2, 'determined'), (11.4, 'wary'), (12.6, 'skeptical'), (14.2, 'determined'), (22.0, 'wary'), (26.5, 'determined')],
    blinks=[1.3, 3.6, 5.5, 7.8, 10.2, 12.1, 14.8, 17.5, 20.4, 23.8, 26.2, 28.5],
    talk=[],
)

A_REST_ARM = dict(sw=0.04, out=0.02, el=0.18, tw=0.12, pr=0.0, fist=0.12, open=0.25)
A_POISE_R = dict(sw=0.42, out=0.10, el=1.40, tw=0.42, pr=0.6, fist=0.05, open=0.5)
ADA_SPEC = dict(
    tstep=0.54, toe_out=0.06,
    path=[(0.0, 5.6, 3.2, 0.45, 3.2, 0.45), (5.6, 10.2, 3.2, 0.45, 0.78, 0.12),
          (10.2, 21.4, 0.78, 0.12, 0.78, 0.12), (21.4, 28.4, 0.78, 0.12, -2.7, 1.35)],
    yaw=[(0, -math.pi / 2), (9.8, -math.pi / 2), (10.8, -0.32), (21.2, -0.32), (22.2, -1.78), (DUR, -1.82)],
    turns=[(9.8, 11.0), (21.2, 22.3)],
    look=[(0, (0, 0, 0)), (9.6, (0.25, 0, 0)), (10.8, (0.36, 0.02, -0.02)), (16.2, (0.18, 0.02, 0.02)),
          (18.0, (0.38, 0.0, -0.03)), (21.4, (0.20, 0, 0)), (23.6, (-0.55, 0.02, 0.02)), (25.2, (-0.55, 0.02, 0.02)),
          (26.4, (0.0, 0.02, 0)), (DUR, (0, 0, 0))],
    arms={'L': [(0, A_REST_ARM), (DUR, A_REST_ARM)],
          'R': [(0, A_REST_ARM), (16.4, A_REST_ARM), (17.2, A_POISE_R), (19.6, dict(A_POISE_R, sw=0.52, el=1.25)), (20.8, A_REST_ARM), (DUR, A_REST_ARM)]},
    face=[(0, 'neutral'), (6.2, 'smug'), (10.5, 'smug'), (16.3, 'smug'), (18.2, 'determined'), (20.0, 'smug'), (23.8, 'smug'), (26.5, 'determined')],
    blinks=[1.8, 4.4, 7.1, 9.8, 12.6, 15.1, 16.9, 19.2, 21.8, 24.4, 27.6],
    talk=[],
)

solve_leon = make_actor_solver(LEON_DIMS, REST_L, BONES_L, LEON_HANDS, HC_L, LEON_SPEC)
solve_ada = make_actor_solver(ADA_DIMS, REST_A, BONES_A, ADA_HANDS, HC_A, ADA_SPEC)

def cam_state(t):
    if t < 11.2:
        KEYS = [
            (0.0,  dict(wl_h=0.0, wl_p=1.0, wa_h=0.0, wa_p=0.0, dx=0.55, dy=0.0, dz=0.90, D=5.8, az=0.22, el=0.05, fs=7.0)),
            (5.5,  dict(wl_h=0.0, wl_p=1.0, wa_h=0.0, wa_p=0.0, dx=0.65, dy=0.0, dz=0.90, D=5.0, az=0.14, el=0.04, fs=6.0)),
            (6.8,  dict(wl_h=0.0, wl_p=0.5, wa_h=0.0, wa_p=0.5, dx=0.0,  dy=0.0, dz=0.90, D=5.5, az=0.08, el=0.03, fs=5.5)),
            (11.2, dict(wl_h=0.0, wl_p=0.5, wa_h=0.0, wa_p=0.5, dx=0.0,  dy=0.0, dz=0.90, D=4.9, az=0.02, el=0.03, fs=5.0)),
        ]
    elif t < 16.0:
        KEYS = [
            (11.2, dict(wl_h=1.0, wl_p=0.0, wa_h=0.0, wa_p=0.0, dx=0.02, dy=0.0, dz=-0.06, D=0.98, az=0.08, el=0.02, fs=2.0)),
            (16.0, dict(wl_h=1.0, wl_p=0.0, wa_h=0.0, wa_p=0.0, dx=0.02, dy=0.0, dz=-0.06, D=0.90, az=-0.04, el=0.02, fs=2.0)),
        ]
    elif t < 21.2:
        KEYS = [
            (16.0, dict(wl_h=0.0, wl_p=0.0, wa_h=1.0, wa_p=0.0, dx=-0.02, dy=0.0, dz=-0.06, D=0.95, az=-0.08, el=0.02, fs=2.0)),
            (21.2, dict(wl_h=0.0, wl_p=0.0, wa_h=1.0, wa_p=0.0, dx=-0.02, dy=0.0, dz=-0.06, D=0.88, az=0.06, el=0.02, fs=2.0)),
        ]
    else:
        KEYS = [
            (21.2, dict(wl_h=0.0, wl_p=0.52, wa_h=0.0, wa_p=0.48, dx=0.0, dy=0.0, dz=0.90, D=5.1, az=0.04, el=0.04, fs=5.0)),
            (25.6, dict(wl_h=0.0, wl_p=0.52, wa_h=0.0, wa_p=0.48, dx=0.0, dy=0.0, dz=0.90, D=5.4, az=-0.10, el=0.04, fs=5.2)),
            (26.6, dict(wl_h=0.0, wl_p=0.60, wa_h=0.0, wa_p=0.40, dx=0.0, dy=0.0, dz=0.90, D=6.0, az=-0.16, el=0.05, fs=6.5)),
            (DUR,  dict(wl_h=0.0, wl_p=0.65, wa_h=0.0, wa_p=0.35, dx=0.0, dy=0.0, dz=0.90, D=6.5, az=-0.22, el=0.06, fs=7.0)),
        ]
    return track(KEYS, t)

# ================================================================ 6. BAKE KEYFRAMES
for ARM in (ARM_L, ARM_A):
    for pb in ARM.pose.bones:
        pb.rotation_mode = 'QUATERNION'
RB_L = {nm: REST_L[nm]['R'] for nm in BONES_L}
RB_A = {nm: REST_A[nm]['R'] for nm in BONES_A}

ANC_L, ANC_A = [], []
for fr in range(1, NF + 1):
    t = (fr - 1) / FPS
    _, PL, _ = solve_leon(t)
    _, PA, _ = solve_ada(t)
    ANC_L.append((PL['head_c'].copy(), V(PL['pelvis'].x, PL['pelvis'].y, 0.0)))
    ANC_A.append((PA['head_c'].copy(), V(PA['pelvis'].x, PA['pelvis'].y, 0.0)))

def smooth_anc(arr, i, k, win=8):
    acc, wt = Vector(), 0.0
    for j in range(max(0, i - win), min(NF, i + win + 1)):
        w = math.exp(-((j - i) / (win * 0.5)) ** 2)
        acc += arr[j][k] * w
        wt += w
    return acc / wt

SL = [tuple(smooth_anc(ANC_L, i, k) for k in range(2)) for i in range(NF)]
SA = [tuple(smooth_anc(ANC_A, i, k) for k in range(2)) for i in range(NF)]

GAZE = {'leon': [], 'ada': []}
for fr in range(1, NF + 1):
    t = (fr - 1) / FPS
    for ARM, BONES, REST, RB, HANDS, solve_fn, tag in (
        (ARM_L, BONES_L, REST_L, RB_L, LEON_HANDS, solve_leon, 'leon'),
        (ARM_A, BONES_A, REST_A, RB_A, ADA_HANDS, solve_ada, 'ada'),
    ):
        Q, P, look_fn = solve_fn(t)
        pbs = ARM.pose.bones
        for nm in BONES:
            par = REST[nm]['parent']
            Rb = RB[nm]
            q = Rb.inverted() @ (Q[par].inverted() if par else Quaternion()) @ Q[nm] @ Rb
            pb = pbs[nm]
            pb.rotation_quaternion = q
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

    c = cam_state(t)
    anc = (SL[fr - 1][0] * c['wl_h'] + SL[fr - 1][1] * c['wl_p'] +
           SA[fr - 1][0] * c['wa_h'] + SA[fr - 1][1] * c['wa_p'] +
           V(c['dx'], c['dy'], c['dz']))
    d_ = V(math.sin(c['az']) * math.cos(c['el']), -math.cos(c['az']) * math.cos(c['el']), math.sin(c['el']))
    cp = anc + d_ * c['D']
    cam.location = cp
    cam.keyframe_insert('location', frame=fr)
    tgt.location = anc
    tgt.keyframe_insert('location', frame=fr)
    cam_d.dof.aperture_fstop = c['fs']
    cam_d.dof.keyframe_insert('aperture_fstop', frame=fr)
    pxm = 1080 / (2 * 10.125 / cam_d.lens)
    for ob, sm, px, a_tag in OUTLINED:
        if a_tag == 'leon':
            dist = max(0.3, (SL[fr - 1][1] - cp).length)
        elif a_tag == 'ada':
            dist = max(0.3, (SA[fr - 1][1] - cp).length)
        else:
            dist = max(0.3, (PROP_C[ob.name] - cp).length if ob.name in PROP_C else (anc - cp).length)
        sm.thickness = px * dist / pxm
        sm.keyframe_insert('thickness', frame=fr)

print('BAKED', NF, 'frames;', len(OUTLINED), 'outlined objects')
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'scene.blend'))
if STILLS:
    for fr in STILLS:
        sc.frame_set(fr)
        sc.render.filepath = os.path.join(OUT, f'still_{fr:04d}.png')
        bpy.ops.render.render(write_still=True)
        print('STILL', fr)
elif RANGE != 'none':
    a, b = (int(x) for x in RANGE.split('-')) if RANGE else (1, NF)
    sc.frame_start, sc.frame_end = a, b
    sc.render.filepath = os.path.join(OUT, 'f_')
    bpy.ops.render.render(animation=True)
print('DONE')
