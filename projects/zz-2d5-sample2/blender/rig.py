# rig.py: DEV CALDER (original courier-agent) as a 3D motion rig for the flat 2.5D pipeline, built entirely in code (Blender 5.x, EEVEE). No external assets.
# Body: lofted meshes on a real skeleton (Drillis & Contini proportions), skinned with dual-quaternion deformation,
# toon-banded shading and inverted-hull ink outlines whose width stays constant on screen.
# Face: expressive eyes (blink / squint / wide, gaze), brows (raise / inner tilt), shape-keyed mouth (talk, smile, O...).
# Motion: foot-placed walk and stepping turns (feet planted, heel-to-ball roll, analytic knee IK), head turns, gestures.
#   blender -b --factory-startup --python eli3d.py -- --out DIR [--stills 1,90,300] [--range 1-750] [--pct 100] [--samples 16]
import bpy, bmesh, math, sys, os, random
from mathutils import Vector, Matrix, Quaternion
from mathutils.bvhtree import BVHTree

A = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def opt(k, d): return A[A.index(k) + 1] if k in A else d
OUT = os.path.abspath(opt('--out', 'build/blender')); PCT = int(opt('--pct', '100')); SAMPLES = int(opt('--samples', '16'))
STILLS = [int(x) for x in opt('--stills', '').split(',') if x]; RANGE = opt('--range', '')
FPS = 30; DUR = 20.0; NF = int(DUR * FPS)
os.makedirs(OUT, exist_ok=True)

# ---------------------------------------------------------------- helpers
def rgb(h): h = h.lstrip('#'); return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
def lin(h, a=1.0): return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in rgb(h)) + (a,)
def hmix(a, b, k): A_, B_ = rgb(a), rgb(b); return '#' + ''.join(f'{round((x + (y - x) * k) * 255):02x}' for x, y in zip(A_, B_))
def clamp(v, a=0.0, b=1.0): return a if v < a else b if v > b else v
def lerp(a, b, k): return a + (b - a) * k
def sstep(e0, e1, x): t = clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t)
def io2(t): t = clamp(t); return 2 * t * t if t < 0.5 else 1 - (-2 * t + 2) ** 2 / 2
def V(*a): return Vector(a)
X, Y, Z = V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)
def Rq(axis, a): return Quaternion(axis, a)
def setp(o, k, v):
    try: setattr(o, k, v); return True
    except Exception: return False

def track(keys, t, ease=io2):
    """keys [(t, value)] -> eased value; value may be a number or a dict of numbers (missing keys = 0)."""
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t <= b:
            u = ease((t - a) / (b - a)) if b > a else 1.0
            if isinstance(va, dict):
                ks = set(va) | set(vb); return {k: lerp(va.get(k, 0.0), vb.get(k, 0.0), u) for k in ks}
            return lerp(va, vb, u)
    return keys[-1][1]

def frame_q(y_rest, z_rest, y_new, z_new):
    """rotation taking the frame (y_rest, z_rest) onto (y_new, z_new); z vectors are orthogonalised against y."""
    def B(y, z):
        y = y.normalized(); z = (z - y * z.dot(y)).normalized(); x = y.cross(z)
        return Matrix((x, y, z)).transposed()
    return (B(y_new, z_new) @ B(y_rest, z_rest).transposed()).to_quaternion()

def orth(v, axis):
    w = v - axis * v.dot(axis); return w.normalized() if w.length > 1e-6 else None

# ---------------------------------------------------------------- scene
for o in list(bpy.data.objects): bpy.data.objects.remove(o, do_unlink=True)
sc = bpy.context.scene
sc.render.engine = 'BLENDER_EEVEE'
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1920, 1080, PCT
sc.render.fps = FPS; sc.frame_start, sc.frame_end = 1, NF
sc.view_settings.view_transform = 'Standard'; setp(sc.view_settings, 'look', 'None')
for k, v in [('taa_render_samples', SAMPLES), ('use_raytracing', False), ('use_shadows', True), ('shadow_resolution_scale', 1.0)]: setp(sc.eevee, k, v)
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'
W = bpy.data.worlds.new('world'); sc.world = W; W.use_nodes = True; wn = W.node_tree.nodes; wn.clear()
wo = wn.new('ShaderNodeOutputWorld'); wbg = wn.new('ShaderNodeBackground'); wbg.inputs['Color'].default_value = lin('#1b2236'); wbg.inputs['Strength'].default_value = 1.0
W.node_tree.links.new(wbg.outputs[0], wo.inputs['Surface'])

# ---------------------------------------------------------------- materials
def new_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    return m, nt, nt.nodes.new('ShaderNodeOutputMaterial')
def sock(coll, name, typ):
    return next(s for s in coll if s.name == name and s.type == typ)
T_SH, T_HI = 0.30, 0.92
def toon(name, base, sh, hi=None, rim=None):
    """three flat bands picked by the light that lands (shadow / base / lit) + a thin rim on the shadow-side silhouette"""
    m, nt, out = new_mat(name); N_ = nt.nodes; L_ = nt.links
    d = N_.new('ShaderNodeBsdfDiffuse'); s2r = N_.new('ShaderNodeShaderToRGB'); bw = N_.new('ShaderNodeRGBToBW')
    L_.new(d.outputs[0], s2r.inputs[0]); L_.new(s2r.outputs['Color'], bw.inputs[0])
    ramp = N_.new('ShaderNodeValToRGB'); cr = ramp.color_ramp; cr.interpolation = 'CONSTANT'
    cr.elements[0].position = 0.0; cr.elements[0].color = lin(sh)
    cr.elements[1].position = T_SH; cr.elements[1].color = lin(base)
    if hi: cr.elements.new(T_HI).color = lin(hi)
    L_.new(bw.outputs[0], ramp.inputs['Fac']); col = ramp.outputs['Color']
    if rim:
        lw = N_.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.3
        gt = N_.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = 0.74; L_.new(lw.outputs['Facing'], gt.inputs[0])
        lt = N_.new('ShaderNodeMath'); lt.operation = 'LESS_THAN'; lt.inputs[1].default_value = T_SH; L_.new(bw.outputs[0], lt.inputs[0])
        mm = N_.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; L_.new(gt.outputs[0], mm.inputs[0]); L_.new(lt.outputs[0], mm.inputs[1])
        mx = N_.new('ShaderNodeMix'); mx.data_type = 'RGBA'
        L_.new(mm.outputs[0], sock(mx.inputs, 'Factor', 'VALUE')); L_.new(col, sock(mx.inputs, 'A', 'RGBA')); sock(mx.inputs, 'B', 'RGBA').default_value = lin(rim)
        col = sock(mx.outputs, 'Result', 'RGBA')
    em = N_.new('ShaderNodeEmission'); L_.new(col, em.inputs['Color']); L_.new(em.outputs[0], out.inputs['Surface'])
    return m
TORSO_BOX = [V(-0.2, -0.14, 0.875), V(0.2, 0.14, 1.51)]   # set again once the torso exists
def toon_tee(name):
    m, nt, out = new_mat(name); N_ = nt.nodes; L_ = nt.links
    d = N_.new('ShaderNodeBsdfDiffuse'); s2r = N_.new('ShaderNodeShaderToRGB'); bw = N_.new('ShaderNodeRGBToBW')
    L_.new(d.outputs[0], s2r.inputs[0]); L_.new(s2r.outputs['Color'], bw.inputs[0])
    lit = N_.new('ShaderNodeMath'); lit.operation = 'GREATER_THAN'; lit.inputs[1].default_value = T_SH; L_.new(bw.outputs[0], lit.inputs[0])
    tcn = N_.new('ShaderNodeTexCoord'); mp = N_.new('ShaderNodeMapping'); mp.vector_type = 'POINT'
    lo, hi = TORSO_BOX; mp.inputs['Scale'].default_value = tuple(hi - lo); mp.inputs['Location'].default_value = tuple(lo)
    L_.new(tcn.outputs['Generated'], mp.inputs['Vector']); sp = N_.new('ShaderNodeSeparateXYZ'); L_.new(mp.outputs[0], sp.inputs[0])
    def mth(op, a, b=None, c=None):
        n = N_.new('ShaderNodeMath'); n.operation = op
        for i, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: L_.new(v, n.inputs[i])
        return n.outputs[0]
    ax = mth('ABSOLUTE', sp.outputs['X'])
    vw = mth('MULTIPLY_ADD', mth('SUBTRACT', sp.outputs['Z'], 1.345), 0.40, 0.010)          # half-width of the V at this height
    tee = mth('MULTIPLY', mth('MULTIPLY', mth('LESS_THAN', ax, vw), mth('GREATER_THAN', sp.outputs['Z'], 1.345)), mth('LESS_THAN', sp.outputs['Y'], -0.03))
    zipm = mth('MULTIPLY', mth('MULTIPLY', mth('LESS_THAN', ax, 0.0022), mth('LESS_THAN', sp.outputs['Z'], 1.35)), mth('MULTIPLY', mth('LESS_THAN', sp.outputs['Y'], -0.03), mth('GREATER_THAN', sp.outputs['Z'], 0.99)))
    def col2(a, b):
        mx = N_.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L_.new(lit.outputs[0], sock(mx.inputs, 'Factor', 'VALUE'))
        sock(mx.inputs, 'A', 'RGBA').default_value = lin(b); sock(mx.inputs, 'B', 'RGBA').default_value = lin(a); return sock(mx.outputs, 'Result', 'RGBA')
    def mixc(f, a, b):
        mx = N_.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L_.new(f, sock(mx.inputs, 'Factor', 'VALUE'))
        L_.new(a, sock(mx.inputs, 'A', 'RGBA')); L_.new(b, sock(mx.inputs, 'B', 'RGBA')); return sock(mx.outputs, 'Result', 'RGBA')
    c = mixc(tee, col2(*PAL['jacket'][:2]), col2(*PAL['tee'][:2]))
    c = mixc(zipm, c, col2('#1c211a', '#121510'))
    em = N_.new('ShaderNodeEmission'); L_.new(c, em.inputs['Color']); L_.new(em.outputs[0], out.inputs['Surface'])
    return m
def flat(name, col):
    m, nt, out = new_mat(name); em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = lin(col)
    nt.links.new(em.outputs[0], out.inputs['Surface']); return m
def ink_mat():
    m = flat('ink', '#120c0d'); m.use_backface_culling = True; setp(m, 'use_backface_culling_shadow', True); return m

PAL = dict(skin=('#e0a982', '#b77a5c', None), hair=('#4a2f22', '#2a1912', '#a37a5e'), jacket=('#c2a77a', '#8e7350', None),
           tee=('#5a4a3e', '#3a2e26', None), pants=('#3e4a44', '#262e2a', None), boots=('#5b3a26', '#38231a', '#7a5238'),
           sole=('#2a1d14', '#160f0a', None), patch=('#a88f64', '#77603f', None))
RIM = '#ffcf9a'
M = {k: toon(k, *v) for k, v in PAL.items()}
M['jacket_torso'] = toon_tee('jacket_tee')
M['neck'] = toon('neck', '#c99070', '#a46a52')
M['piping'] = toon('piping', '#b5532c', '#7d3519'); M['zip'] = toon('zip', '#3a2e22', '#241b13'); M['jacketdk'] = toon('jacketdk', '#a88f64', '#77603f')
M['ink'] = flat('inkline', '#150e0f')
M['lace'] = toon('lace', '#2a1d14', '#18100b'); M['pantsdk'] = toon('pantsdk', '#323c37', '#1d2421')
M['white'] = flat('eyewhite', '#ece4d8'); M['iris'] = flat('iris', '#4c2f1f'); M['pupil'] = flat('pupil', '#120a07'); M['spec'] = flat('spec', '#ffffff')
M['lash'] = flat('lash', '#150e0f'); M['brow'] = flat('brow', '#1f1819'); M['mouth'] = flat('mouth', '#3a1614'); M['scar'] = flat('scar', '#dcae8c')
M['mark'] = flat('mark', '#2a3a2c'); INK = ink_mat()

# ---------------------------------------------------------------- mesh helpers
CHAR = bpy.data.collections.new('CHAR'); sc.collection.children.link(CHAR)
SETC = bpy.data.collections.new('SET'); sc.collection.children.link(SETC)
def mk(name, verts, faces, mats, mat_of_face=None, smooth=True, col=None, recalc=True):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in verts], [], [tuple(f) for f in faces])
    for m_ in mats: me.materials.append(m_)
    if mat_of_face is not None: me.polygons.foreach_set('material_index', mat_of_face)
    if recalc:
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    me.update()
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    ob = bpy.data.objects.new(name, me); (col or CHAR).objects.link(ob); return ob

def ring(c, ax, bx, rx, ry, n, pe=2.0):
    out = []
    for i in range(n):
        a = 2 * math.pi * i / n; ca, sa = math.cos(a), math.sin(a)
        out.append(c + ax * (math.copysign(abs(ca) ** (2 / pe), ca) * rx) + bx * (math.copysign(abs(sa) ** (2 / pe), sa) * ry))
    return out
def loft(rings, cap0=None, cap1=None):
    n = len(rings[0]); verts = [v for r in rings for v in r]; faces = []
    for j in range(len(rings) - 1):
        for i in range(n): faces.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    if cap0 is not None:
        ci = len(verts); verts.append(cap0); faces += [(ci, (i + 1) % n, i) for i in range(n)]
    if cap1 is not None:
        ci = len(verts); verts.append(cap1); b = (len(rings) - 1) * n; faces += [(ci, b + i, b + (i + 1) % n) for i in range(n)]
    return verts, faces
def tube(pts, radii, n, up, pe=2.0, caps=True):
    rings = []; u = up
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        u = orth(u, t) or orth(X, t); b = t.cross(u); r = radii[i]
        rx, ry = (r, r) if isinstance(r, (int, float)) else r
        rings.append(ring(p, u, b, rx, ry, n, pe))
    d0 = (pts[0] - pts[1]).normalized(); d1 = (pts[-1] - pts[-2]).normalized()
    r0 = radii[0] if isinstance(radii[0], (int, float)) else min(radii[0]); r1 = radii[-1] if isinstance(radii[-1], (int, float)) else min(radii[-1])
    return loft(rings, pts[0] + d0 * r0 * 0.5 if caps else None, pts[-1] + d1 * r1 * 0.5 if caps else None)

OUTLINED = []   # (object, solidify modifier, px width)
def outline(ob, px=3.4):
    ob.data.materials.append(INK)
    s = ob.modifiers.new('ink', 'SOLIDIFY'); s.thickness = 0.004; s.offset = 1.0; s.use_flip_normals = True; s.use_rim = False
    s.material_offset = 64; setp(s, 'use_even_offset', True); OUTLINED.append((ob, s, px)); return s
def subsurf(ob, lv=1, rlv=2):
    s = ob.modifiers.new('subd', 'SUBSURF'); s.levels = lv; s.render_levels = rlv; return s

# ---------------------------------------------------------------- skeleton (rest pose; character faces -Y, his left = +X)
H = 1.80
HIPZ, KNEEZ, ANKZ = 0.91, 0.47, 0.075           # 8-head standard: crotch 0.90 (4/8), knee 0.48, thigh 0.47, shin 0.405
SHZ, SHX = 1.428, 0.168                          # shoulder joint centre (acromion 0.818H = 1.472)
UA, FA, HAND = 0.33, 0.23, 0.10                  # elbow 1.12 (navel line), wrist 0.89 (crotch line)                # upper arm 0.186H, forearm 0.146H
ARM_OUT0 = math.radians(10)
def arm_dir(s): return V(s * math.sin(ARM_OUT0), 0, -math.cos(ARM_OUT0))
FWD = V(0, -1, 0)
BONES = {}
def bone(name, head, tail, up, parent=None): BONES[name] = (V(*head), V(*tail), up, parent)
bone('pelvis', (0, 0, HIPZ), (0, 0, 1.08), FWD)
bone('spine', (0, 0, 1.08), (0, 0, 1.22), FWD, 'pelvis')
bone('chest', (0, 0, 1.22), (0, 0, 1.51), FWD, 'spine')
bone('neck', (0, 0.012, 1.52), (0, 0.008, 1.61), FWD, 'chest')
bone('head', (0, 0.008, 1.61), (0, 0.008, 1.80), FWD, 'neck')
for s, sd in ((1, 'L'), (-1, 'R')):
    sh = V(s * SHX, 0.012, SHZ); el = sh + arm_dir(s) * UA; wr = el + arm_dir(s) * FA
    bone('upper_arm.' + sd, sh, el, FWD, 'chest'); bone('forearm.' + sd, el, wr, FWD, 'upper_arm.' + sd); bone('hand.' + sd, wr, wr + arm_dir(s) * HAND, FWD, 'forearm.' + sd)
    bone('thigh.' + sd, (s * 0.09, 0, HIPZ), (s * 0.09, 0, KNEEZ), FWD, 'pelvis'); bone('shin.' + sd, (s * 0.09, 0, KNEEZ), (s * 0.09, 0, ANKZ), FWD, 'thigh.' + sd)
    bone('foot.' + sd, (s * 0.09, 0, ANKZ), (s * 0.09, -0.11, 0.02), Z, 'shin.' + sd)

arm_data = bpy.data.armatures.new('rig'); ARM = bpy.data.objects.new('rig', arm_data); CHAR.objects.link(ARM)
bpy.context.view_layer.objects.active = ARM; bpy.ops.object.mode_set(mode='EDIT')
for nm, (h_, t_, up, par) in BONES.items():
    eb = arm_data.edit_bones.new(nm); eb.head = h_; eb.tail = t_; eb.align_roll(up)
    if par: eb.parent = arm_data.edit_bones[par]; eb.use_connect = False
bpy.ops.object.mode_set(mode='OBJECT')
REST = {}
for nm in BONES:
    b = arm_data.bones[nm]; ml = b.matrix_local
    REST[nm] = dict(R=ml.to_quaternion(), head=b.head_local.copy(), y=ml.col[1].xyz.normalized(), z=ml.col[2].xyz.normalized(),
                    parent=BONES[nm][3], length=b.length, tailM=ml @ Matrix.Translation((0, b.length, 0)))

def skin(ob, weights_fn):
    """vertex groups from a function of the rest position -> {bone: weight}; dual-quaternion armature, then subdivision"""
    groups = {}
    for v in ob.data.vertices:
        w = weights_fn(v.co); tot = sum(w.values()) or 1.0
        for bn, wv in w.items():
            if wv > 1e-4:
                if bn not in groups: groups[bn] = ob.vertex_groups.new(name=bn)
                groups[bn].add([v.index], wv / tot, 'REPLACE')
    md = ob.modifiers.new('arm', 'ARMATURE'); md.object = ARM; md.use_deform_preserve_volume = True
    ob.parent = ARM
def bands(c, spec, w=0.03):
    out = {}
    for bn, lo, hi in spec: out[bn] = out.get(bn, 0) + sstep(lo - w, lo + w, c) * (1 - sstep(hi - w, hi + w, c))
    return out
def bone_parent(ob, bn):
    ob.parent = ARM; ob.parent_type = 'BONE'; ob.parent_bone = bn; ob.matrix_parent_inverse = REST[bn]['tailM'].inverted()

# ---------------------------------------------------------------- torso (jacket over pants, open collar shows the tee)
TORSO = [  # z, half-width, front depth, back depth, y-offset; -y = front. Athletic: full pecs ending in a crease, wide lats, tight waist
    (0.850, 0.118, 0.080, 0.094, 0.004), (0.880, 0.150, 0.090, 0.114, 0.006), (0.915, 0.158, 0.093, 0.122, 0.008), (0.963, 0.144, 0.090, 0.110, 0.010),
    (1.005, 0.128, 0.092, 0.096, 0.010), (1.052, 0.117, 0.096, 0.084, 0.008), (1.095, 0.114, 0.100, 0.082, 0.006), (1.135, 0.119, 0.104, 0.084, 0.003),
    (1.185, 0.138, 0.108, 0.094, 0.000), (1.235, 0.162, 0.112, 0.106, -0.004), (1.270, 0.178, 0.116, 0.114, -0.006), (1.300, 0.186, 0.130, 0.118, -0.008),
    (1.345, 0.190, 0.134, 0.122, -0.010), (1.395, 0.190, 0.128, 0.124, -0.007), (1.440, 0.174, 0.108, 0.114, -0.002), (1.468, 0.158, 0.096, 0.100, 0.000),
    (1.492, 0.134, 0.084, 0.086, 0.004), (1.515, 0.094, 0.068, 0.070, 0.008), (1.535, 0.066, 0.058, 0.060, 0.010)]
def ring_fb(c, hw, hf, hb, n, pe=2.4):
    out = []
    for i in range(n):
        a = 2 * math.pi * i / n; ca, sa = math.cos(a), math.sin(a)
        x = math.copysign(abs(ca) ** (2 / pe), ca) * hw; yv = math.copysign(abs(sa) ** (2 / pe), sa)
        out.append(c + V(x, yv * (hb if yv > 0 else hf), 0))
    return out
rings = [ring_fb(V(0, yo, z), hw, hf, hb, 48) for z, hw, hf, hb, yo in TORSO]
tv, tf = loft(rings, V(0, 0.004, 0.84), V(0, 0.011, 1.542))
def torso_mat(c):
    return 1 if c.z < 0.987 else 0                                       # pants below the jacket hem; tee + zip come from the shader
mi = []
for f in tf: c = sum((tv[i] for i in f), Vector()) / len(f); mi.append(torso_mat(c))
def sculpt(v):
    x, y, z = v.x, v.y, v.z; out = V(0, 0, 0)
    if y < 0:                                                           # front
        for sd in (1, -1):
            dx, dz = (x - sd * 0.072) / 0.07, z - 1.318
            k = math.exp(-dx * dx) * (math.exp(-(dz / 0.055) ** 2) if dz > 0 else math.exp(-(dz / 0.022) ** 2))   # pec: soft top, sharp lower edge
            out.y -= 0.012 * k
        out.y -= 0.004 * math.exp(-(x / 0.06) ** 2) * math.exp(-((z - 1.16) / 0.07) ** 2)          # ab plane stands proud of the waist
        out.y += 0.002 * math.exp(-(x / 0.006) ** 2) * (1.0 if 1.08 < z < 1.26 else 0.0)           # centre line groove
    else:                                                               # back: shoulder blades, spine groove
        for sd in (1, -1): out.y += 0.008 * math.exp(-((x - sd * 0.07) / 0.06) ** 2) * math.exp(-((z - 1.37) / 0.06) ** 2)
        out.y -= 0.006 * math.exp(-(x / 0.012) ** 2) * (1.0 if 1.05 < z < 1.45 else 0.0)
    for sd in (1, -1):                                                  # lats flare under the armpit
        out.x += sd * 0.006 * math.exp(-((x - sd * 0.17) / 0.03) ** 2) * math.exp(-((z - 1.30) / 0.06) ** 2)
    return v + out
tv = [sculpt(v) for v in tv]
torso = mk('torso', tv, tf, [M['jacket_torso'], M['pants']], mi)
torso.data.use_auto_texspace = False; torso.data.texspace_location = (TORSO_BOX[0] + TORSO_BOX[1]) / 2; torso.data.texspace_size = (TORSO_BOX[1] - TORSO_BOX[0]) / 2
skin(torso, lambda co: bands(co.z, [('pelvis', 0, 1.08), ('spine', 1.08, 1.22), ('chest', 1.22, 9)], 0.05))
subsurf(torso); outline(torso)

# ---------------------------------------------------------------- legs (pants), arms (sleeves), neck
LEG_R = [  # z, radius, lateral offset (+ = outward), front/back offset (+ = back)
    (0.955, 0.094, 0.000, 0.004), (0.910, 0.094, 0.005, 0.004), (0.844, 0.090, 0.009, 0.002), (0.770, 0.082, 0.009, 0.000), (0.676, 0.071, 0.005, -0.002),
    (0.582, 0.060, 0.000, -0.003), (0.517, 0.052, -0.003, -0.002), (0.470, 0.050, -0.004, 0.000), (0.421, 0.054, -0.002, 0.007), (0.363, 0.060, 0.004, 0.014),
    (0.304, 0.058, 0.005, 0.014), (0.236, 0.048, 0.002, 0.008), (0.168, 0.039, 0.000, 0.004), (0.109, 0.037, -0.001, 0.002), (0.075, 0.045, -0.001, 0.002)]
ARM_R = [  # distance from the shoulder joint, radius, outward offset
    (0.028, 0.032, 0.000), (0.047, 0.046, 0.000), (0.076, 0.056, 0.002), (0.114, 0.052, 0.004), (0.190, 0.046, 0.001), (0.265, 0.042, 0.000),
    (0.318, 0.038, -0.001), (0.351, 0.042, -0.001), (0.398, 0.045, 0.000), (0.455, 0.040, 0.001), (0.512, 0.034, 0.001), (0.550, 0.036, 0.001), (0.557, 0.036, 0.001)]
for s, sd in ((1, 'L'), (-1, 'R')):
    pts = [V(s * (0.09 + dx), dy, z) for z, _, dx, dy in LEG_R]; v_, f_ = tube(pts, [(r * 1.02, r) for _, r, _, _ in LEG_R], 20, FWD)
    leg = mk('leg.' + sd, v_, f_, [M['pants']])
    skin(leg, lambda co, sd=sd: bands(co.z, [('pelvis', HIPZ + 0.006, 9), ('thigh.' + sd, KNEEZ, HIPZ + 0.006), ('shin.' + sd, -9, KNEEZ)], 0.035))
    subsurf(leg); outline(leg)
    sh = V(s * SHX, 0.012, SHZ); d = arm_dir(s)
    ov = V(s * math.cos(ARM_OUT0), 0, math.sin(ARM_OUT0))
    pts = [sh + d * a + ov * o for a, _, o in ARM_R]; v_, f_ = tube(pts, [(r * 1.05, r) for _, r, _ in ARM_R], 18, FWD)
    arm = mk('arm.' + sd, v_, f_, [M['jacket']])
    skin(arm, lambda co, sd=sd, sh=sh, d=d: bands((co - sh).dot(d), [('chest', -9, -0.005), ('upper_arm.' + sd, -0.005, UA), ('forearm.' + sd, UA, 9)], 0.035))
    subsurf(arm); outline(arm)
v_, f_ = tube([V(0, 0.020, 1.495), V(0, 0.016, 1.530), V(0, 0.010, 1.560), V(0, 0.010, 1.590), V(0, 0.016, 1.615)], [(0.060, 0.074), (0.054, 0.060), (0.050, 0.054), (0.047, 0.050), (0.040, 0.042)], 20, FWD)
neck = mk('neck', v_, f_, [M['neck']])
skin(neck, lambda co: bands(co.z, [('chest', -9, 1.535), ('neck', 1.535, 1.62), ('head', 1.62, 9)], 0.02)); subsurf(neck); outline(neck, 1.8)

# turned-up collar: an open band around the neck base (rides on the chest)
cv, cf = [], []; nseg = 20
for i in range(nseg + 1):
    a = math.radians(-150 + 300 * i / nseg)        # 0 = back of the neck; the opening is at the front
    for z, r, k in ((1.497, 0.066, 0), (1.522, 0.062, 1)):
        cv.append(V(math.sin(a) * r, 0.014 + math.cos(a) * r * 0.9, z - 0.010 * abs(math.sin(a))))
for i in range(nseg): cf.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
collar = mk('collar', cv, cf, [M['jacket']]); sol = collar.modifiers.new('thick', 'SOLIDIFY'); sol.thickness = 0.008; sol.offset = 0
bone_parent(collar, 'chest'); subsurf(collar); outline(collar, 1.8)

# ---------------------------------------------------------------- clothing detail as geometry (inked strips, panels, cuffs)
TBVH = BVHTree.FromPolygons(tv, tf)   # sculpted surface, so seams and pockets sit on the muscles
def on_front(x, z, out=0.004):
    hit = TBVH.ray_cast(V(x, -0.6, z), V(0, 1, 0)); return (hit[0] + V(0, -out, 0)) if hit[0] else V(x, -0.1, z)
def on_side(s_, y, z, out=0.004):
    hit = TBVH.ray_cast(V(s_ * 0.6, y, z), V(-s_, 0, 0)); return (hit[0] + V(s_ * out, 0, 0)) if hit[0] else V(s_ * 0.2, y, z)
def torso_w(co): return bands(co.z, [('pelvis', 0, 1.08), ('spine', 1.08, 1.22), ('chest', 1.22, 9)], 0.05)
def seam(name, pts, r, mat, wfn=None, bone=None, px=1.5, n=6):
    v_, f_ = tube(pts, [r] * len(pts), n, FWD)
    ob = mk(name, v_, f_, [mat])
    if bone: bone_parent(ob, bone)
    else: skin(ob, wfn)
    if px: outline(ob, px)
    return ob
def patch(name, grid, mat, wfn=None, bone=None, thick=0.003, px=1.5):
    rows, cols = len(grid), len(grid[0]); vs = [p_ for row in grid for p_ in row]
    fs = [(r_ * cols + c_, r_ * cols + c_ + 1, (r_ + 1) * cols + c_ + 1, (r_ + 1) * cols + c_) for r_ in range(rows - 1) for c_ in range(cols - 1)]
    ob = mk(name, vs, fs, [mat])
    if thick: sm = ob.modifiers.new('t', 'SOLIDIFY'); sm.thickness = thick; sm.offset = 0
    if bone: bone_parent(ob, bone)
    else: skin(ob, wfn)
    if px: outline(ob, px)
    return ob
VW = lambda z: 0.010 + 0.42 * max(0.0, z - 1.40)                     # half-width of the open V at height z
ZS = [0.995 + k * 0.0255 for k in range(17)] + [1.42, 1.455, 1.49, 1.52]
for sd in (1, -1):                                                     # accent piping along both front edges (one accent colour: ochre)
    seam('piping', [on_front(sd * VW(z), z, 0.004) for z in ZS], 0.0036, M['piping'], torso_w, px=1.2)
for sd in (1, -1):                                                     # sterno-mastoid lines: from behind the jaw down to the collarbone notch
    nw = lambda co: bands(co.z, [('chest', -9, 1.535), ('neck', 1.535, 1.62), ('head', 1.62, 9)], 0.02)
    seam('neckline', [V(sd * x, y - 0.002, z) for x, y, z in ((0.040, -0.014, 1.588), (0.033, -0.034, 1.564), (0.021, -0.046, 1.541), (0.009, -0.051, 1.523))], 0.0015, M['ink'], nw, px=0)
tee_rows = [[on_front(VW(z) * (2 * c_ / 4 - 1) * 0.96, z, 0.0025) for c_ in range(5)] for z in (1.40, 1.425, 1.45, 1.475, 1.50, 1.525)]
patch('tee', tee_rows, M['tee'], torso_w, thick=0, px=0)
seam('zip', [on_front(0, z, 0.004) for z in ZS[:17]], 0.0026, M['zip'], torso_w, px=0)
hem = [[on_side(1, 0.0, 0.0)]]
for z0, z1 in ((0.986, 1.019),):                                       # hem band
    rb = [ring_fb(V(0, 0.010, z), 0.142 * 1.03, 0.090 * 1.05, 0.100 * 1.04, 48) for z in (z0, z1)]
    v_, f_ = loft(rb); ob = mk('hem', v_, f_, [M['jacketdk']]); skin(ob, torso_w); outline(ob, 1.6)
for sd in (1, -1):
    seam('sideseam', [on_side(sd, 0.0, z, 0.003) for z in (1.03, 1.11, 1.20, 1.29, 1.37)], 0.0022, M['jacketdk'], torso_w, px=1.0)
    rows = [[on_front(sd * (0.05 + 0.07 * c_ / 4), z, 0.0045) for c_ in range(5)] for z in (1.395, 1.372, 1.352)]
    patch('pocket', rows, M['jacket'], bone='chest', thick=0.004, px=1.4)                         # chest pocket flaps
    # sleeve: outer seam + cuff
    d = arm_dir(sd); sh = V(sd * SHX, 0.012, SHZ); outv = V(sd * math.cos(ARM_OUT0), 0, math.sin(ARM_OUT0))
    rad = lambda a_: next(r_ for a2, r_, _ in ARM_R if a2 >= a_) if a_ < ARM_R[-1][0] else ARM_R[-1][1]
    seam('sleeveseam', [sh + d * a_ + outv * (rad(a_) * 1.05 + 0.003) for a_ in (0.06, 0.14, 0.24, 0.32, 0.38, 0.46, 0.54)], 0.002, M['jacketdk'],
         lambda co, sd=sd, sh=sh, d=d: bands((co - sh).dot(d), [('chest', -9, -0.005), ('upper_arm.' + ('L' if sd > 0 else 'R'), -0.005, UA), ('forearm.' + ('L' if sd > 0 else 'R'), UA, 9)], 0.035), px=0.9)
    up_ = outv.cross(d).normalized()
    cr = [ring(sh + d * a_, outv, up_, 0.039, 0.037, 18) for a_ in (FA + UA - 0.035, FA + UA - 0.0)]
    v_, f_ = loft(cr); ob = mk('cuff', v_, f_, [M['jacketdk']]); bone_parent(ob, 'forearm.' + ('L' if sd > 0 else 'R')); outline(ob, 1.4)
    # pants: outer side seam + cargo pocket with flap on the thigh
    lr = lambda z: min(LEG_R, key=lambda q: abs(q[0] - z))[1] * 1.05
    seam('legseam', [V(sd * (0.09 + lr(z) + 0.003), 0, z) for z in (0.92, 0.82, 0.72, 0.62, 0.52, 0.42, 0.30, 0.18, 0.10)], 0.002, M['pantsdk'],
         lambda co, sd=sd: bands(co.z, [('pelvis', HIPZ + 0.006, 9), ('thigh.' + ('L' if sd > 0 else 'R'), KNEEZ, HIPZ + 0.006), ('shin.' + ('L' if sd > 0 else 'R'), -9, KNEEZ)], 0.035), px=0.9)
    pk = [[V(sd * (0.09 + math.cos(ph) * (lr(z) + 0.005)), -math.sin(ph) * (lr(z) + 0.005), z) for ph in (-0.55, -0.27, 0.0, 0.27, 0.55)] for z in (0.77, 0.72, 0.67, 0.63)]
    patch('cargo', pk, M['pants'], bone='thigh.' + ('L' if sd > 0 else 'R'), thick=0.006, px=1.4)
    fl = [[V(sd * (0.09 + math.cos(ph) * (lr(z) + 0.011)), -math.sin(ph) * (lr(z) + 0.011), z) for ph in (-0.6, -0.3, 0.0, 0.3, 0.6)] for z in (0.785, 0.76)]
    patch('cargoflap', fl, M['pantsdk'], bone='thigh.' + ('L' if sd > 0 else 'R'), thick=0.004, px=1.4)
    # ink fold lines (skinned, so they bend with the limb): inner elbow, armpit, waist, back of knee, ankle bunching
    SD = 'L' if sd > 0 else 'R'; fwd = V(0, -1, 0)
    aw = lambda co, sh=sh, d=d, SD=SD: bands((co - sh).dot(d), [('chest', -9, -0.005), ('upper_arm.' + SD, -0.005, UA), ('forearm.' + SD, UA, 9)], 0.035)
    for k, (a0, da, sp) in enumerate(((UA - 0.035, 0.05, 0.55), (UA + 0.01, 0.04, 0.4))):
        pts = [sh + d * (a0 + da * u) + (fwd * math.cos(sp * (u - 0.5)) + outv * math.sin(sp * (u - 0.5)) * 0.6) * (rad(a0) * 1.04 + 0.002) for u in (0, 0.33, 0.66, 1)]
        seam('fold', pts, 0.0017, M['ink'], aw, px=0)
    for k, z in enumerate((1.375, 1.345)):
        seam('fold', [on_side(sd, y, z - 0.012 * abs(y) / 0.05, 0.003) for y in (-0.05, -0.02, 0.01)], 0.0017, M['ink'], torso_w, px=0)
    for x0 in (0.10, 0.125):
        seam('fold', [on_front(sd * x, 1.09 + 0.25 * (x - x0), 0.003) for x in (x0 - 0.02, x0, x0 + 0.02)], 0.0016, M['ink'], torso_w, px=0)
    lw = lambda co, SD=SD: bands(co.z, [('pelvis', HIPZ + 0.006, 9), ('thigh.' + SD, KNEEZ, HIPZ + 0.006), ('shin.' + SD, -9, KNEEZ)], 0.035)
    for z0 in (KNEEZ + 0.02, KNEEZ - 0.015):
        seam('fold', [V(sd * 0.09 + math.sin(ph) * (lr(z0) + 0.003), math.cos(ph) * (lr(z0) + 0.003), z0 + 0.012 * math.cos(ph * 2)) for ph in (-0.8, -0.3, 0.2, 0.7)], 0.0016, M['ink'], lw, px=0)
    for z0 in (0.13, 0.16):
        seam('fold', [V(sd * 0.09 + math.sin(ph) * (lr(z0) + 0.003), -math.cos(ph) * (lr(z0) + 0.003), z0 + 0.01 * math.sin(ph * 3)) for ph in (-0.9, -0.3, 0.3, 0.9)], 0.0016, M['ink'], lw, px=0)


# ---------------------------------------------------------------- hands (rigid on the hand bone; shape keys relaxed -> fist / open)
def hand_geo(curl, thumb, spread):
    """canonical LEFT hand: wrist at origin, +y toward the fingers, +x = palm normal, +z = thumb side"""
    verts, faces = [], []
    def add(vf):
        o = len(verts); verts.extend(vf[0]); faces.extend(tuple(i + o for i in f) for f in vf[1])
    rs = [ring(V(0, y, 0), X, Z, rx, rz, 16, 3.0) for y, rx, rz in ((-0.03, 0.017, 0.022), (0.0, 0.016, 0.028), (0.03, 0.016, 0.033), (0.065, 0.015, 0.037), (0.088, 0.012, 0.037))]
    add(loft(rs, V(0, -0.034, 0), V(0, 0.094, 0)))
    for k, (zo, ln, r) in enumerate(((0.027, 0.081, 0.0075), (0.009, 0.089, 0.0077), (-0.009, 0.084, 0.0073), (-0.026, 0.068, 0.0065))):
        c = curl[k] if isinstance(curl, (list, tuple)) else curl
        a = c * 0.85; p = V(0, 0.086, zo); pts = [p.copy()]; sp = (k - 1.5) * spread
        for seg, frac in ((0, 0.45), (1, 0.30), (2, 0.25)):
            dirv = V(math.sin(a), math.cos(a) * math.cos(sp), math.cos(a) * math.sin(sp)); L_ = ln * frac
            pts.append(pts[-1] + dirv * (L_ * 0.5)); pts.append(pts[-1] + dirv * (L_ * 0.5)); a += c * (1.05 if seg == 0 else 0.8)
        add(tube(pts, [r] * len(pts), 10, X))
    b = V(0.006, 0.022, 0.032); d0 = V(0.30 + thumb * 0.5, 0.62, 0.72 - thumb * 0.55).normalized()
    d1 = (d0 + V(thumb * 0.7, 0.15, -thumb * 0.45)).normalized()
    pts = [b, b + d0 * 0.02, b + d0 * 0.04, b + d0 * 0.04 + d1 * 0.016, b + d0 * 0.04 + d1 * 0.032]
    add(tube(pts, [0.0115, 0.011, 0.0102, 0.0096, 0.0092], 10, X))
    return verts, faces
HAND_SHAPES = {'relaxed': ([0.32, 0.36, 0.40, 0.44], 0.15, 0.04), 'fist': ([1.55, 1.6, 1.6, 1.6], 1.0, 0.0), 'open': ([0.04, 0.03, 0.03, 0.05], -0.1, 0.12)}
HANDS = {}
for s, sd in ((1, 'L'), (-1, 'R')):
    r_ = REST['hand.' + sd]; wr = r_['head']; by = r_['y']; bz = r_['z']; bx = by.cross(bz)
    def place(vs, s=s, wr=wr, bx=bx, by=by, bz=bz): return [wr + (bx * (v.x * s) + by * v.y + bz * v.z) * 0.9 for v in vs]
    hv, hf = hand_geo(*HAND_SHAPES['relaxed']); ob = mk('hand.' + sd, place(hv), hf, [M['skin']])
    ob.shape_key_add(name='Basis')
    for nm in ('fist', 'open'):
        k = ob.shape_key_add(name=nm); vs = place(hand_geo(*HAND_SHAPES[nm])[0])
        for i, v in enumerate(vs): k.data[i].co = v
    bone_parent(ob, 'hand.' + sd); subsurf(ob, 1, 1); outline(ob, 1.8); HANDS[sd] = ob
    fw = REST['forearm.' + sd]; wv, wf = tube([fw['head'] + fw['y'] * a_ for a_ in (FA - 0.05, FA - 0.02, FA + 0.004)], [0.021, 0.0205, 0.019], 14, FWD)
    wo = mk('wrist.' + sd, wv, wf, [M['skin']]); bone_parent(wo, 'forearm.' + sd); outline(wo, 1.6)

# ---------------------------------------------------------------- boots (rigid on the foot bone)
BOOT = [(-0.066, 0.034, 0.060), (-0.054, 0.045, 0.118), (-0.016, 0.050, 0.132), (0.025, 0.054, 0.112), (0.066, 0.057, 0.080),
        (0.107, 0.057, 0.064), (0.139, 0.052, 0.058), (0.164, 0.042, 0.052), (0.182, 0.022, 0.034)]
for s, sd in ((1, 'L'), (-1, 'R')):
    rs = [ring(V(s * 0.09, -f, h / 2), X, Z, hw, h / 2, 20, 3.2) for f, hw, h in BOOT]
    bv, bf = loft(rs, V(s * 0.09, 0.068, 0.025), V(s * 0.09, -0.183, 0.011))
    mi = [1 if (sum((bv[i] for i in f), Vector()) / len(f)).z < 0.022 else 0 for f in bf]
    ob = mk('boot.' + sd, bv, bf, [M['boots'], M['sole']], mi); bone_parent(ob, 'foot.' + sd); subsurf(ob, 1, 2); outline(ob)
    bh = lambda f: min(BOOT, key=lambda q: abs(q[0] - f))[2]
    for k, f in enumerate((0.008, 0.037, 0.066)):
        lv, lf = tube([V(s * 0.09 + x, -f, bh(f) - 0.001 + 0.004 * (1 - (x / 0.026) ** 2)) for x in (-0.026, -0.013, 0.0, 0.013, 0.026)], [0.0026] * 5, 6, Z)
        lo = mk('lace', lv, lf, [M['lace']]); bone_parent(lo, 'foot.' + sd)
    tv_, tf_ = tube([V(s * 0.09 + 0.05 * math.sin(a), -0.127, 0.006 + bh(0.127) * 0.98 * math.cos(a) ** 0.5) for a in (-1.2, -0.6, 0.0, 0.6, 1.2)], [0.0022] * 5, 6, Z)
    to = mk('toecap', tv_, tf_, [M['sole']]); bone_parent(to, 'foot.' + sd)
    cv_, cf_ = loft([ring(V(s * 0.09, 0.012, z), X, Y, 0.052, 0.058, 18) for z in (0.112, 0.128)])
    co_ = mk('bootcollar', cv_, cf_, [M['boots']]); bone_parent(co_, 'foot.' + sd); outline(co_, 1.4)

# ---------------------------------------------------------------- head (rigid on the head bone)
HC = V(0, 0.012, 1.690); HRX, HRY, HRZ = 0.076, 0.096, 0.113
def head_point(ux, uy, uz):
    x, y, z = ux * HRX, uy * HRY, uz * HRZ
    if uz < 0:
        k = (-uz) ** 1.6; x *= 1 - 0.27 * k
        y *= (1 - 0.40 * k) if uy > 0 else (1 - 0.10 * k)
    if uy < 0: y *= 0.90
    elif uz > -0.2: y *= 1.05
    if uz > 0.55: z *= 1.0 + 0.04 * (uz - 0.55)
    return HC + V(x, y, z)
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=56, v_segments=36, radius=1.0)
UNIT = [v.co.copy() for v in bm.verts]
for v in bm.verts: c = v.co.normalized(); v.co = head_point(c.x, c.y, c.z)
hv = [v.co.copy() for v in bm.verts]; hf = [[v.index for v in f.verts] for f in bm.faces]; bm.free()
def head_mat(f):
    c = sum((hv[i] for i in f), Vector()) / len(f)
    return 0
head = mk('head', hv, hf, [M['skin']]); bone_parent(head, 'head'); outline(head, 2.8)
BVH = BVHTree.FromPolygons(hv, hf)
def surf(x, z, out=0.0):
    hit = BVH.ray_cast(V(x, -0.6, z), V(0, 1, 0))
    return hit[0] + hit[1] * out if hit[0] else V(x, HC.y - 0.09, z)
def side_surf(s, y, z):
    hit = BVH.ray_cast(V(s * 0.6, y, z), V(-s, 0, 0)); return hit[0]

def head_child(ob): bone_parent(ob, 'head'); return ob
def ellipsoid(name, c, r, mat, segs=(16, 10), px=None):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=segs[0], v_segments=segs[1], radius=1.0)
    vs = [c + V(v.co.x * r[0], v.co.y * r[1], v.co.z * r[2]) for v in bm.verts]; fs = [[v.index for v in f.verts] for f in bm.faces]; bm.free()
    ob = mk(name, vs, fs, [mat])
    if px: outline(ob, px)
    return ob
np_ = surf(0, 1.652); head_child(ellipsoid('nose', np_ + V(0, 0.004, 0.003), (0.0085, 0.0105, 0.017), M['skin'], px=1.2))
for s in (1, -1):
    ep = side_surf(s, 0.016, 1.676); head_child(ellipsoid('ear', ep + V(-s * 0.004, 0, 0), (0.009, 0.016, 0.027), M['skin'], px=1.4))

# hair: a cap over the skull with a raised top + spikes pushed up and to his right (-X)
CAP_SCALE = 1.075
cv, cfs = [], []
bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=56, v_segments=36, radius=1.0)
for v in bm.verts:
    c = v.co.normalized(); p = head_point(c.x, c.y, c.z); d = p - HC
    lift = 1.0 + 0.07 * clamp((c.z - 0.3) / 0.7)
    v.co = HC + V(d.x * CAP_SCALE, d.y * CAP_SCALE, d.z * CAP_SCALE * lift) + V(0, 0.004, 0)
def keep(f):
    c = sum((UNIT[v.index].normalized() for v in f.verts), Vector()) / len(f.verts)
    th = lerp(0.36, -0.42, (c.y + 1) / 2) if c.y < 0.6 else -0.42
    th = th if abs(c.x) < 0.75 or c.y > 0 else max(th, 0.05)
    return c.z > th
bmesh.ops.delete(bm, geom=[f for f in bm.faces if not keep(f)], context='FACES')
bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS')
cv = [v.co.copy() for v in bm.verts]; cfs = [[v.index for v in f.verts] for f in bm.faces]
cap_bvh = BVHTree.FromPolygons(cv, cfs); bm.free()
rnd = random.Random(7)
def cone(base, dirv, r, ln, n=7):
    u = orth(X, dirv) or orth(Y, dirv); b = dirv.cross(u)
    vs = [base + (u * math.cos(2 * math.pi * i / n) + b * math.sin(2 * math.pi * i / n)) * r for i in range(n)] + [base + dirv * ln]
    fs = [(i, (i + 1) % n, n) for i in range(n)] + [tuple(reversed(range(n)))]
    return vs, fs
for i in range(20):
    th = rnd.uniform(0, 2 * math.pi); zc = rnd.uniform(0.25, 1.0); rr_ = math.sqrt(max(0, 1 - zc * zc))
    ux, uy = rr_ * math.cos(th), rr_ * math.sin(th)
    if uy < -0.55 and zc < 0.55: continue
    dirn = V(ux, uy, zc).normalized(); src = HC + V(ux * 0.2, uy * 0.2, zc * 0.2)
    hit = cap_bvh.ray_cast(HC, dirn)
    if not hit[0]: continue
    d = (dirn * 0.45 + Z * 0.55 + V(-0.28, 0.12, 0)).normalized() if zc > 0.5 else (dirn * 0.7 + Z * 0.15 + V(-0.15, 0.25, 0)).normalized()
    vs, fs = cone(hit[0] - dirn * 0.016, d, rnd.uniform(0.03, 0.038), rnd.uniform(0.032, 0.046), 9)
    o = len(cv); cv += vs; cfs += [tuple(j + o for j in f) for f in fs]
for xo, zo, dx in ((-0.03, 0.0, -0.4), (0.0, 0.01, -0.15), (0.03, 0.004, 0.1), (0.052, -0.012, 0.3)):   # front fringe tufts
    hit = cap_bvh.ray_cast(V(xo, -0.6, 1.745 + zo), V(0, 1, 0))
    if hit[0]:
        vs, fs = cone(hit[0] + V(0, 0.004, 0), V(dx, -0.55, 0.75).normalized(), 0.016, 0.034)
        o = len(cv); cv += vs; cfs += [tuple(j + o for j in f) for f in fs]
hair = mk('hair', cv, cfs, [M['hair']]); head_child(hair); outline(hair, 3.0)

# ---- face rig: pivots (empties on the head bone) carry eyes / brows; the mouth is one shape-keyed mesh
def pivot(name, at):
    e = bpy.data.objects.new(name, None); e.empty_display_size = 0.01; CHAR.objects.link(e)
    e.matrix_basis = Matrix.Translation(at); bone_parent(e, 'head'); return e
def child(ob, piv, at): ob.parent = piv; ob.matrix_parent_inverse = Matrix.Translation(at).inverted(); return ob
def disc(name, c, rx, rz, mat, n=20):
    vs = [c] + [c + V(math.cos(2 * math.pi * i / n) * rx, 0, math.sin(2 * math.pi * i / n) * rz) for i in range(n)]
    return mk(name, vs, [(0, (i + 1) % n + 1, i + 1) for i in range(n)], [mat], recalc=False, smooth=False)
def strip(name, pts, widths, mat, nrm=V(0, -1, 0)):
    vs, fs = [], []
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized(); up = nrm.cross(t).normalized()
        vs += [p + up * widths[i] / 2, p - up * widths[i] / 2]
    for i in range(len(pts) - 1): fs.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
    return mk(name, vs, fs, [mat], recalc=False, smooth=False)
EYE = {}; BROW = {}; BROW_BASE = {}
for s, sd in ((1, 'L'), (-1, 'R')):
    sp_ = surf(s * 0.031, 1.686); E = sp_ + V(0, 0.0075, 0); ep = pivot('eye.' + sd, E)
    child(ellipsoid('white.' + sd, E, (0.0148, 0.0102, 0.0188), M['white'], segs=(20, 12)), ep, E)
    ip = bpy.data.objects.new('iris.' + sd, None); CHAR.objects.link(ip); ip.matrix_basis = Matrix.Translation(E); child(ip, ep, E)
    fz = E.y - 0.0104
    child(disc('irisd.' + sd, V(E.x, fz, E.z - 0.001), 0.0088, 0.0105, M['iris']), ip, E)
    child(disc('pupil.' + sd, V(E.x, fz - 0.0003, E.z - 0.001), 0.0046, 0.0055, M['pupil']), ip, E)
    child(disc('spec.' + sd, V(E.x + 0.003, fz - 0.0006, E.z + 0.0042), 0.0024, 0.0024, M['spec'], 10), ip, E)
    lash = [V(E.x + math.cos(a) * 0.0156, E.y - 0.0094 * math.sin(a) - 0.0016, E.z + math.sin(a) * 0.0196)
            for a in (math.radians(d) for d in range(8, 176, 12))]
    child(strip('lash.' + sd, lash, [0.0016 + 0.0024 * math.sin(math.pi * i / (len(lash) - 1)) for i in range(len(lash))], M['lash']), ep, E)
    EYE[sd] = (ep, ip)
    bc = surf(s * 0.033, 1.716, 0.0018); bp = pivot('brow.' + sd, bc)
    bpts = [surf(s * x, 1.709 + 0.009 * math.sin(math.pi * (x - 0.012) / 0.044), 0.0022) for x in (0.012, 0.022, 0.033, 0.044, 0.056)]
    child(strip('browm.' + sd, bpts, [0.0062, 0.0062, 0.0055, 0.0045, 0.0032], M['brow']), bp, bc)
    BROW[sd] = bp; BROW_BASE[sd] = bc.copy()
# scar through his LEFT brow (+X): a pale nick that breaks the brow
sc_pts = [surf(0.040, z, 0.0026) for z in (1.700, 1.709, 1.718, 1.727)]
head_child(strip('scar', sc_pts, [0.0018, 0.0024, 0.0024, 0.0016], M['scar']))
# mouth
MC = surf(0, 1.621)
def mouth_pts(w, top, bot, c=lambda u: 0.0):
    pts = [(-w + 2 * w * i / 12, top((-1 + 2 * i / 12)) + c(-1 + 2 * i / 12)) for i in range(13)]
    pts += [(-w + 2 * w * i / 12, bot((-1 + 2 * i / 12)) + c(-1 + 2 * i / 12)) for i in range(11, 0, -1)]
    out = [surf(MC.x + x * 1.25, MC.z + y * 1.15, 0.0014) for x, y in pts]
    return [sum(out, Vector()) / len(out)] + out
q = lambda u: max(0.0, 1 - u * u)
MOUTH = {
    'neutral': mouth_pts(0.019, lambda u: 0.0009 * q(u), lambda u: -0.0009 * q(u), lambda u: 0.0009 * u * u),
    'smile': mouth_pts(0.025, lambda u: 0.0008 * q(u), lambda u: -0.0028 * q(u), lambda u: 0.0072 * u * u - 0.001),
    'frown': mouth_pts(0.018, lambda u: 0.0009 * q(u), lambda u: -0.0009 * q(u), lambda u: -0.0055 * u * u + 0.0012),
    'open': mouth_pts(0.018, lambda u: 0.0042 * q(u) ** 0.6, lambda u: -0.017 * q(u) ** 0.6),
    'O': mouth_pts(0.0105, lambda u: 0.0082 * q(u) ** 0.5, lambda u: -0.0115 * q(u) ** 0.5),
    'grin': mouth_pts(0.027, lambda u: 0.0022 * q(u), lambda u: -0.0145 * q(u) ** 0.8, lambda u: 0.0062 * u * u),
}
mv = MOUTH['neutral']; mouth = mk('mouth', mv, [(0, (i + 1) % 24 + 1, i + 1) for i in range(24)], [M['mouth']], recalc=False, smooth=False)
mouth.shape_key_add(name='Basis')
for nm, pts in MOUTH.items():
    if nm == 'neutral': continue
    k = mouth.shape_key_add(name=nm)
    for i, p in enumerate(pts): k.data[i].co = p
head_child(mouth)

# ---------------------------------------------------------------- set: a test stage (checker floor shows planted feet), crates, posts
fl = bpy.data.materials.new('floor'); fl.use_nodes = True; nt = fl.node_tree; nt.nodes.clear(); N_ = nt.nodes; L_ = nt.links
fo = N_.new('ShaderNodeOutputMaterial'); ck = N_.new('ShaderNodeTexChecker'); ck.inputs['Scale'].default_value = 20.0
ck.inputs['Color1'].default_value = lin('#3a4560'); ck.inputs['Color2'].default_value = lin('#434f6c')
d = N_.new('ShaderNodeBsdfDiffuse'); s2r = N_.new('ShaderNodeShaderToRGB'); bw = N_.new('ShaderNodeRGBToBW')
L_.new(d.outputs[0], s2r.inputs[0]); L_.new(s2r.outputs['Color'], bw.inputs[0])
gt = N_.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = T_SH; L_.new(bw.outputs[0], gt.inputs[0])
sh_ = N_.new('ShaderNodeMath'); sh_.operation = 'MULTIPLY_ADD'; sh_.inputs[1].default_value = 0.45; sh_.inputs[2].default_value = 0.55; L_.new(gt.outputs[0], sh_.inputs[0])
mul = N_.new('ShaderNodeVectorMath'); mul.operation = 'SCALE'; L_.new(ck.outputs['Color'], mul.inputs[0]); L_.new(sh_.outputs[0], sock(mul.inputs, 'Scale', 'VALUE'))
em = N_.new('ShaderNodeEmission'); L_.new(mul.outputs[0], em.inputs['Color']); L_.new(em.outputs[0], fo.inputs['Surface'])
gv = [V(-20, -20, -0.001), V(20, -20, -0.001), V(20, 20, -0.001), V(-20, 20, -0.001)]
floor = mk('floor', gv, [(0, 1, 2, 3)], [fl], col=SETC, smooth=False)
ROCKS = [(-6.5, 3.2, 0.9, '#b0704a'), (-3.2, 4.5, 1.3, '#9c6040'), (-1.2, 2.6, 0.45, '#b0704a'), (2.6, 3.4, 0.7, '#a86846'), (4.4, 5.6, 1.6, '#9c6040'),
         (7.2, 3.0, 0.8, '#b0704a'), (9.6, 4.6, 1.2, '#9c6040'), (1.2, -3.0, 0.35, '#a86846'), (-4.6, -2.6, 0.5, '#9c6040'), (6.0, -2.4, 0.4, '#b0704a')]
PROP_C = {}; rr = random.Random(11)
for i, (px, py, sz, col) in enumerate(ROCKS):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1.0)
    for v in bm.verts: v.co = V(v.co.x * sz * rr.uniform(0.85, 1.25), v.co.y * sz * rr.uniform(0.8, 1.2), max(-0.15, v.co.z) * sz * rr.uniform(0.55, 0.8))
    vs = [V(px, py, 0) + v.co for v in bm.verts]; fs = [[v.index for v in f.verts] for f in bm.faces]; bm.free()
    ob = mk(f'prop{i}', vs, fs, [toon(f'propm{i}', col, hmix(col, '#3a1e2a', 0.45))], col=SETC, smooth=False)
    PROP_C[ob.name] = V(px, py, sz * 0.3); outline(ob, 2.0)
sun_d = bpy.data.lights.new('sun', 'SUN'); sun_d.energy = 4.2; sun_d.angle = math.radians(1.0); setp(sun_d, 'use_shadow', True)
sun = bpy.data.objects.new('sun', sun_d); sc.collection.objects.link(sun); sun.rotation_euler = (math.radians(58), 0, math.radians(38))

cam_d = bpy.data.cameras.new('cam'); cam_d.lens = 50; cam_d.clip_start = 0.05; cam_d.clip_end = 200; cam_d.dof.use_dof = True
cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam
tgt = bpy.data.objects.new('cam_target', None); sc.collection.objects.link(tgt)
tc = cam.constraints.new('TRACK_TO'); tc.target = tgt; tc.track_axis = 'TRACK_NEGATIVE_Z'; tc.up_axis = 'UP_Y'
cam_d.dof.focus_object = tgt

# ================================================================ motion
def f_of(yaw): return V(math.sin(yaw), -math.cos(yaw), 0)
def l_of(yaw): return V(math.cos(yaw), math.sin(yaw), 0)
TAU = 2 * math.pi
YAW = [(0, math.pi / 2), (4.35, math.pi / 2), (5.3, 0.0), (10.0, 0.0), (11.3, math.pi), (12.3, math.pi), (13.7, math.pi / 2), (DUR, math.pi / 2)]
def yaw_at(t): return track(YAW, t)
VMAX = 1.15; WALKS = [(0.3, 4.2), (13.8, 18.6)]; X0 = -3.95
def speed(t): return VMAX * sum(sstep(a, a + 0.5, t) * (1 - sstep(b - 0.6, b, t)) for a, b in WALKS)
DT = 1 / 600; XS = [X0]
for k in range(int((DUR + 1) / DT)): XS.append(XS[-1] + speed(k * DT) * DT)
def walk_x(t): k = clamp(t / DT, 0, len(XS) - 2); i = int(k); return lerp(XS[i], XS[i + 1], k - i)
def pel_xy(t): return V(walk_x(t), 0, 0)
def in_walk(t): return any(a - 0.2 <= t <= b + 0.6 for a, b in WALKS)
TSTEP = 0.55
EV = []                                            # (t_lift, swing, kind)
for a, b in WALKS:
    t_ = a - 0.05
    while t_ < b - 0.35: EV.append((t_, 0.8 * TSTEP, 'walk')); t_ += TSTEP
for a, b in ((4.35, 5.4), (10.0, 11.35), (12.3, 13.75)):
    t_ = a
    while t_ < b: EV.append((t_, 0.3, 'turn')); t_ += 0.42
EV.sort(); STEPS = []; side = 'R'
for tl, sw, kind in EV: STEPS.append((side, tl, tl + sw, kind)); side = 'L' if side == 'R' else 'R'
SGN = {'L': 1, 'R': -1}; TOE_OUT = 0.12; STANCE_W = 0.11
def land_target(sd, tl):
    yw = yaw_at(tl); lead = 0.42 * speed(tl) * 1.2 * TSTEP
    return pel_xy(tl) + l_of(yw) * (SGN[sd] * STANCE_W) + f_of(yw) * lead, yw + SGN[sd] * TOE_OUT
def roll_pitch(O, yw, t):
    s_ = (pel_xy(t) - O).dot(f_of(yw))
    if s_ > 0.10: return -math.radians(42) * sstep(0.10, 0.44, s_)
    if s_ < -0.14: return math.radians(12) * sstep(-0.14, -0.30, s_)
    return 0.0
def ankle_from(O, yw, p):
    f = f_of(yw)
    if p >= 0: piv, a, b = O - f * 0.055, 0.055, ANKZ
    else: piv, a, b = O + f * 0.11, -0.11, ANKZ
    fa = a * math.cos(p) - b * math.sin(p); up = a * math.sin(p) + b * math.cos(p)
    return piv + f * fa + Z * up
PLANTS = {}
for sd in ('L', 'R'):
    seq = [(None, None, pel_xy(0) + l_of(yaw_at(0)) * (SGN[sd] * STANCE_W) - f_of(yaw_at(0)) * (0.18 if sd == 'R' else -0.08), yaw_at(0) + SGN[sd] * TOE_OUT)]
    for st in STEPS:
        if st[0] == sd: O, yw = land_target(sd, st[2]); seq.append((st[1], st[2], O, yw))
    PLANTS[sd] = seq
def ang_lerp(a, b, k): d = (b - a + math.pi) % TAU - math.pi; return a + d * k
def foot_at(sd, t):
    """-> ankle position, foot yaw, foot pitch"""
    seq = PLANTS[sd]; cur = seq[0]; prev = None
    for e in seq[1:]:
        if e[0] <= t: prev, cur = cur, e
    if prev is None or t >= cur[1]:
        p = roll_pitch(cur[2], cur[3], t) if in_walk(t) else 0.0
        return ankle_from(cur[2], cur[3], p), cur[3], p
    tl, ta = cur[0], cur[1]; u = (t - tl) / (ta - tl)
    p1 = roll_pitch(prev[2], prev[3], tl) if in_walk(tl) else 0.0
    p2 = roll_pitch(cur[2], cur[3], ta) if in_walk(ta) else 0.0
    A1, A2 = ankle_from(prev[2], prev[3], p1), ankle_from(cur[2], cur[3], p2)
    dist = (A2 - A1).length; arc = min(0.075, 0.02 + 0.12 * dist)
    k = sstep(0, 1, u); pos = A1.lerp(A2, k) + Z * (arc * math.sin(math.pi * u))
    p = lerp(p1, p2, sstep(0.0, 0.8, u)) - math.radians(8) * math.sin(math.pi * u) * (1 if dist > 0.2 else 0)
    return pos, ang_lerp(prev[3], cur[3], k), p
def walk_w(t): return speed(t) / VMAX

# ---- arm poses (chest-local LEFT side; the right side is mirrored): sw forward swing, out abduction, el elbow, tw twist, pr palm roll
REST_ARM = dict(sw=0.06, out=0.035, el=0.30, tw=0.22, pr=0.0, fist=0.42, open=0.0)
GEST = dict(sw=0.62, out=0.22, el=1.35, tw=0.5, pr=0.9, fist=0.05, open=0.7)
ARM_KEYS = {'L': [(0, REST_ARM), (DUR, REST_ARM)],
            'R': [(0, REST_ARM), (8.2, REST_ARM), (8.65, GEST), (9.3, dict(GEST, el=1.15, sw=0.7)), (9.65, GEST), (10.05, REST_ARM), (DUR, REST_ARM)]}
# ---- face: expressions, blinks, talking, head look
EXPR = {
    'neutral': {}, 'happy': dict(browY=0.002, browIn=0.05, eye=-0.22, smile=1.0),
    'grin': dict(browY=0.003, eye=-0.30, grin=1.0), 'surprised': dict(browY=0.0075, browIn=0.12, eye=0.24, O=1.0),
    'angry': dict(browY=-0.0032, browIn=-0.42, eye=-0.12, frown=0.9, open=0.12), 'sad': dict(browY=0.001, browIn=0.45, eye=-0.25, frown=0.7),
    'smug': dict(browYL=0.0045, browYR=-0.0012, browIn=-0.08, eyeL=-0.28, eyeR=-0.38, smile=0.55),
    'wink': dict(browYL=-0.002, eyeL=-0.93, eyeR=-0.15, smile=0.9), 'determined': dict(browY=-0.0018, browIn=-0.2, eye=-0.1, frown=0.25),
}
FACE = [(0, 'determined'), (5.3, 'neutral'), (5.8, 'wary'), (7.2, 'worried'), (8.3, 'determined'), (9.3, 'smile'), (10.2, 'neutral'), (11.4, 'thinking'), (12.5, 'determined')]
def expr_at(t):
    cur = EXPR.get(FACE[0][1], {})
    out = dict(cur)
    for (a, na), (b, nb) in zip(FACE, FACE[1:] + [(DUR + 9, FACE[-1][1])]):
        if a <= t:
            k = io2((t - a) / 0.28); prev = out; nxt = EXPR.get(na, {})
            ks = set(prev) | set(nxt); out = {kk: lerp(prev.get(kk, 0.0), nxt.get(kk, 0.0), k) for kk in ks}
    return out
BLINKS = [1.2, 3.4, 5.9, 7.05, 8.6, 10.9, 12.05, 13.6, 15.5, 17.8, 19.4]
def blink_at(t):
    v = 0.0
    for b in BLINKS:
        u = (t - b) / 0.16
        if 0 <= u <= 1: v = max(v, math.sin(math.pi * u) ** 0.7)
    return v
TALK = [(8.3, 9.7)]
def talk_at(t):
    w = 0.0
    for a, b in TALK: w = max(w, sstep(a, a + 0.1, t) * (1 - sstep(b - 0.1, b, t)))
    if w <= 0: return 0.0
    syl = 0.5 + 0.5 * math.sin(t * 2 * math.pi * 4.3 + 1.7 * math.sin(t * 7.1))
    return w * (0.25 + 0.75 * syl) * (0.6 + 0.4 * abs(math.sin(t * 1.9)))
LOOK = [(0, (0, 0, 0)), (5.6, (0, 0, 0)), (6.0, (0.72, -0.05, 0.03)), (6.45, (0.72, -0.05, 0.03)), (6.95, (-0.66, 0.02, -0.03)), (7.35, (-0.66, 0.02, -0.03)),
        (7.75, (0, 0.04, 0)), (11.45, (0, 0, 0)), (11.85, (1.15, 0.06, 0.04)), (12.2, (1.15, 0.06, 0.04)), (12.6, (0, 0, 0)), (DUR, (0, 0, 0))]
def look_at(t):
    v = track([(a, dict(y=b[0], p=b[1], r=b[2])) for a, b in LOOK], t); return v['y'], v['p'], v['r']

# ---- full body solve for one time -> bone world rotations Q (delta from rest) and pelvis position
LMAX = (KNEEZ - ANKZ + HIPZ - KNEEZ) * 0.996
def ik(hip, ank, pole, a=HIPZ - KNEEZ, b=KNEEZ - ANKZ):
    d = ank - hip; L_ = min(d.length, (a + b) * 0.9995); n = d.normalized()
    along = (a * a - b * b + L_ * L_) / (2 * L_); h = math.sqrt(max(0.0, a * a - along * along))
    pp = orth(pole, n) or orth(FWD, n); return hip + n * along + pp * h
def solve(t):
    Q, P = {}, {}
    yw = yaw_at(t); ww = walk_w(t); feet = {sd: foot_at(sd, t) for sd in ('L', 'R')}
    f = f_of(yw); dL = (feet['L'][0] - feet['R'][0]).dot(f)
    tw = clamp(-0.32 * dL, -0.16, 0.16)
    sway = 0.0
    if ww > 0.01: sway = 0.018 * ww * math.sin(math.pi * (t - max(a for a, b in WALKS if a <= t + 0.5)) / TSTEP)
    pxy = pel_xy(t) + l_of(yw) * sway
    Qp = Rq(Z, yw + tw) @ Rq(X, 0.02 * ww)
    base = HIPZ + 0.001 - 0.010 * ww
    hz = base
    for sd in ('L', 'R'):
        hip_xy = pxy + Qp @ (REST['thigh.' + sd]['head'] - REST['pelvis']['head'])
        A_ = feet[sd][0]; dxy = (V(hip_xy.x, hip_xy.y, 0) - V(A_.x, A_.y, 0)).length
        hz = min(hz, A_.z + math.sqrt(max(0.0, LMAX * LMAX - dxy * dxy)) - (hip_xy.z - REST['pelvis']['head'].z) * 0)
    P['pelvis'] = V(pxy.x, pxy.y, hz)
    breath = 0.012 * math.sin(TAU * t / 3.6)
    Q['pelvis'] = Qp
    Q['spine'] = Rq(Z, yw + 0.2 * tw) @ Rq(X, 0.03 * ww + breath * 0.3)
    Q['chest'] = Rq(Z, yw - 0.55 * tw) @ Rq(X, 0.05 * ww + breath)
    ly, lp, lr = look_at(t)
    Q['neck'] = Rq(Z, yw + 0.4 * ly) @ Rq(X, 0.4 * lp + 0.04) @ Rq(Y, 0.4 * lr)
    Q['head'] = Rq(Z, yw + ly) @ Rq(X, lp) @ Rq(Y, lr)
    def head_of(bn):
        par = REST[bn]['parent']
        if par is None: return P[bn]
        return P[par] + Q[par] @ (REST[bn]['head'] - REST[par]['head'])
    for bn in ('spine', 'chest', 'neck', 'head'): P[bn] = head_of(bn)
    # legs: analytic IK toward the planted / swinging ankle, knee toward the foot's forward
    for sd in ('L', 'R'):
        th, sh, ft = 'thigh.' + sd, 'shin.' + sd, 'foot.' + sd
        P[th] = head_of(th); A_, fyw, fp = feet[sd]
        pole = f_of(fyw) + l_of(yw) * (SGN[sd] * 0.12)
        kn = ik(P[th], A_, pole)
        Q[th] = frame_q(REST[th]['y'], REST[th]['z'], kn - P[th], pole)
        P[sh] = head_of(sh); Q[sh] = frame_q(REST[sh]['y'], REST[sh]['z'], A_ - P[sh], pole)
        P[ft] = head_of(ft); Q[ft] = Rq(Z, fyw) @ Rq(X, -fp)
    # arms: FK from pose params (+ walking swing), chest space, mirrored for the right side
    for sd in ('L', 'R'):
        s = SGN[sd]; a = dict(track(ARM_KEYS[sd], t))
        sww = -0.55 * dL * s * ww; a['sw'] += sww; a['el'] += 0.35 * max(0.0, sww) + 0.06 * ww
        Qa = Rq(X, -a['sw']) @ Rq(Y, -a['out']) @ Rq(V(0, 0, -1), a['tw'])
        u = Qa @ V(0, 0, -1); z = Qa @ V(0, -1, 0)
        v = u * math.cos(a['el']) + z * math.sin(a['el']); z2 = z * math.cos(a['el']) - u * math.sin(a['el'])
        hz_ = Quaternion(v, a['pr']) @ z2
        mir = (lambda w: w) if s > 0 else (lambda w: V(-w.x, w.y, w.z))
        C = Q['chest']; U, Zu, Vv, Z2, HZ = (C @ mir(w) for w in (u, z, v, z2, hz_))
        ua, fa, hd = 'upper_arm.' + sd, 'forearm.' + sd, 'hand.' + sd
        P[ua] = head_of(ua); Q[ua] = frame_q(REST[ua]['y'], REST[ua]['z'], U, Zu)
        P[fa] = head_of(fa); Q[fa] = frame_q(REST[fa]['y'], REST[fa]['z'], Vv, Z2)
        P[hd] = head_of(hd); Q[hd] = frame_q(REST[hd]['y'], REST[hd]['z'], Vv, HZ)
        P['fist.' + sd] = a['fist']; P['open.' + sd] = a['open']
    P['head_c'] = P['head'] + Q['head'] @ (HC - REST['head']['head'])
    P['chest_c'] = P['chest'] + Q['chest'] @ V(0, 0, 0.12)
    return Q, P

# ---- camera: anchors on the body, distance, azimuth, elevation, f-stop
CU = dict(wh=1, wc=0, wp=0, D=0.86, az=0.0, el=0.02, fs=2.0)
WS = dict(wh=0, wc=0.2, wp=0.8, D=7.2, az=0.25, el=0.06, fs=8.0)
MS = dict(wh=0.25, wc=0.75, wp=0, D=2.45, az=0.05, el=0.04, fs=3.5)
CAM = [(0, WS), (4.2, dict(WS, D=6.4, az=0.12)), (5.7, MS), (7.1, CU), (9.9, dict(CU, az=-0.06)), (10.7, dict(MS, D=2.7, az=0.32)), (12.4, dict(MS, az=0.18)),
       (13.9, dict(WS, D=6.6, az=-0.08)), (18.6, dict(WS, D=7.6, az=-0.30)), (DUR, dict(WS, D=7.9, az=-0.33))]
def camera_at(t, P):
    c = track(CAM, t)
    anc = P['head_c'] * c['wh'] + P['chest_c'] * c['wc'] + (P['pelvis'] + V(0, 0, 0.0)) * c['wp']
    d = V(math.sin(c['az']) * math.cos(c['el']), -math.cos(c['az']) * math.cos(c['el']), math.sin(c['el']))
    return anc + d * c['D'], anc, c['D'], c['fs']

# ================================================================ bake keyframes
pbs = ARM.pose.bones
for pb in pbs: pb.rotation_mode = 'QUATERNION'
RB = {nm: REST[nm]['R'] for nm in BONES}
GAZE = []
ANC = []
for fr in range(1, NF + 1):
    _, P0 = solve((fr - 1) / FPS); ANC.append((P0['head_c'].copy(), P0['chest_c'].copy(), P0['pelvis'].copy()))
def smooth_anchor(i, k, win=12):
    acc, wt = Vector(), 0.0
    for j in range(max(0, i - win), min(NF, i + win + 1)):
        w = math.exp(-((j - i) / (win * 0.5)) ** 2); acc += ANC[j][k] * w; wt += w
    return acc / wt
SANC = [tuple(smooth_anchor(i, k) for k in range(3)) for i in range(NF)]
for fr in range(1, NF + 1):
    t = (fr - 1) / FPS; Q, P = solve(t)
    for nm in BONES:
        par = REST[nm]['parent']; Rb = RB[nm]
        q = Rb.inverted() @ (Q[par].inverted() if par else Quaternion()) @ Q[nm] @ Rb
        pb = pbs[nm]; pb.rotation_quaternion = q; pb.keyframe_insert('rotation_quaternion', frame=fr)
        if par is None: pb.location = Rb.inverted() @ (P[nm] - REST[nm]['head']); pb.keyframe_insert('location', frame=fr)
    for sd in ('L', 'R'):
        kb = HANDS[sd].data.shape_keys.key_blocks; kb['fist'].value = clamp(P['fist.' + sd]); kb['open'].value = clamp(P['open.' + sd])
        kb['fist'].keyframe_insert('value', frame=fr); kb['open'].keyframe_insert('value', frame=fr)
    # face
    e = expr_at(t); bl = blink_at(t); tk = talk_at(t)
    ly, lp, lr = look_at(t); ly2, lp2, _ = look_at(t + 0.14)
    gz_y = clamp(1.6 * (ly2 - ly), -0.4, 0.4); gz_p = clamp(1.2 * (lp2 - lp), -0.3, 0.3)
    GAZE.append((round(gz_y, 4), round(gz_p, 4)))
    for sd in ('L', 'R'):
        ep, ip = EYE[sd]; op = 1.0 + e.get('eye', 0.0) + e.get('eye' + sd, 0.0)
        op = max(0.07, op * (1 - bl) + 0.07 * bl)
        ep.scale = (1.0, 1.0, op); ep.keyframe_insert('scale', frame=fr)
        ip.rotation_euler = (-gz_p, 0, gz_y); ip.keyframe_insert('rotation_euler', frame=fr)
        bp = BROW[sd]; by_ = e.get('browY', 0.0) + e.get('browY' + sd, 0.0) + 0.0015 * (op - 1)
        bp.location = BROW_BASE[sd] + V(0, 0, by_); bp.keyframe_insert('location', frame=fr)
        bp.rotation_euler = (0, SGN[sd] * e.get('browIn', 0.0), 0); bp.keyframe_insert('rotation_euler', frame=fr)
    kb = mouth.data.shape_keys.key_blocks
    vals = dict(smile=e.get('smile', 0.0), frown=e.get('frown', 0.0), open=clamp(e.get('open', 0.0) + tk), O=e.get('O', 0.0), grin=e.get('grin', 0.0))
    for k_, v_ in vals.items(): kb[k_].value = clamp(v_); kb[k_].keyframe_insert('value', frame=fr)
    # camera + constant-width ink
    cp, anc, D, fs = camera_at(t, dict(head_c=SANC[fr - 1][0], chest_c=SANC[fr - 1][1], pelvis=SANC[fr - 1][2]))
    cam.location = cp; cam.keyframe_insert('location', frame=fr); tgt.location = anc; tgt.keyframe_insert('location', frame=fr)
    cam_d.dof.aperture_fstop = fs; cam_d.dof.keyframe_insert('aperture_fstop', frame=fr)
    pxm = 1080 / (2 * 10.125 / cam_d.lens)                    # px per metre at 1 m (36 mm sensor, 16:9 -> 20.25 mm tall)
    for ob, sm, px in OUTLINED:
        dist = max(0.3, (PROP_C[ob.name] - cp).length if ob.name in PROP_C else (anc - cp).length)
        sm.thickness = px * dist / pxm; sm.keyframe_insert('thickness', frame=fr)
print('BAKED', NF, 'frames;', len(OUTLINED), 'outlined objects')

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'eli3d.blend'))
sc.render.filepath = os.path.join(OUT, 'f_')
if STILLS:
    for fr in STILLS:
        sc.frame_set(fr); sc.render.filepath = os.path.join(OUT, f'still_{fr:04d}.png'); bpy.ops.render.render(write_still=True); print('STILL', fr)
elif RANGE != 'none':
    a, b = (int(x) for x in RANGE.split('-')) if RANGE else (1, NF)
    sc.frame_start, sc.frame_end = a, b; sc.render.filepath = os.path.join(OUT, 'f_'); bpy.ops.render.render(animation=True)
print('DONE')
