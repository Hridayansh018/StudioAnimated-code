"""Example Blender 2.5D Anime Cel rig & choreography (original starter cast: Kai & Mira).

Replace characters, props, and shot tracks per story while keeping char_kit patterns intact.
"""
import math, os, sys
import bmesh, bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)
import char_kit as K
from char_kit import V, X, Y, Z, FWD, clamp, lerp, sstep, track, ring, ring_fb, loft, tube, mk, skin, bone_parent, outline, setp

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(k, d): return args[args.index(k) + 1] if k in args else d
OUT = os.path.abspath(arg('--out', os.path.join(HERE, '..', 'build')))
os.makedirs(OUT, exist_ok=True)
RANGE = arg('--range', 'none')
FPS, DUR, PCT, SAMPLES = 30, 14.0, 100, 16

sc, CHAR, SETC, NF = K.init_scene(FPS, DUR, PCT, SAMPLES, world_col='#7eb6db')
INK = K.make_ink_mat()
OUTLINED = []
PROP_C = {}

M = {
    'kai_skin': K.toon('kai_skin', '#dcb092', '#b38268'),
    'kai_skin_sh': K.toon('kai_skin_sh', '#b38268', '#93654e'),
    'kai_hair': K.toon('kai_hair', '#3a322d', '#211c19'),
    'kai_shirt': K.toon('kai_shirt', '#2b4252', '#182733'),
    'kai_pants': K.toon('kai_pants', '#2d313b', '#1a1d25'),
    'kai_leather': K.toon('kai_leather', '#5e402e', '#3b261a'),
    'kai_boot': K.toon('kai_boot', '#1d1f26', '#0f1015'),
    'kai_glove': K.toon('kai_glove', '#202229', '#111217'),
    'mira_skin': K.toon('mira_skin', '#e5c3b0', '#ba8e7c'),
    'mira_hair': K.toon('mira_hair', '#26202c', '#131018'),
    'mira_dress': K.toon('mira_dress', '#386b64', '#20423e'),
    'mira_tights': K.toon('mira_tights', '#282630', '#16151c'),
    'mira_boot': K.toon('mira_boot', '#1d1d24', '#0e0e13'),
    'mira_leather': K.toon('mira_leather', '#24222b', '#121117'),
    'mira_glove': K.toon('mira_glove', '#1c1c23', '#0d0d12'),
    'wood': K.toon('wood', '#a6784c', '#734f2e'),
    'palm_trunk': K.toon('palm_trunk', '#875c3a', '#593a22'),
    'palm_leaf': K.toon('palm_leaf', '#2d8f44', '#1b5e2e'),
    'rock': K.toon('rock', '#9c8e7c', '#6b6054'),
}

# ---- 1. KAI (original 1.80 m male, crew collar + cloth folds + under-jaw cel shadow) ----
kai_spec = K.male_defaults(1.80)
KD = kai_spec['dims']
ARM_K, BONES_K, REST_K, arm_dir_K = K.make_human_armature('kai', KD, CHAR)
HC_K = kai_spec['hc']

_, TBVH_K, kai_tw = K.build_torso_garment(
    'kai', ARM_K, KD, kai_spec,
    top_mat=M['kai_shirt'], lower_mat=M['kai_pants'],
    skin_mat=M['kai_skin'], skin_sh_mat=M['kai_skin_sh'],
    ink_mat=INK, outlined=OUTLINED, col_ref=CHAR,
    collar_style='crew', fold_style='shirt',
)
belt_rings = [ring_fb(V(0, 0.007, z), 0.142, 0.090, 0.100, 40, pe=2.8) for z in (0.995, 1.038)]
bv, bf = loft(belt_rings)
belt_ob = mk('kai_belt', bv, bf, [M['kai_leather']], col=CHAR)
skin(belt_ob, ARM_K, kai_tw)
outline(belt_ob, INK, OUTLINED, 1.5, 'kai')

KAI_HANDS = K.build_arms_and_hands(
    'kai', ARM_K, REST_K, KD, arm_dir_K, kai_spec['arm'],
    sleeve_mat=M['kai_shirt'], skin_mat=M['kai_skin'], glove_mat=M['kai_glove'],
    ink_mat=INK, outlined=OUTLINED, col_ref=CHAR, sleeve_cut=0.172,
)
K.build_legs_and_straps(
    'kai', ARM_K, REST_K, KD, kai_spec['leg'],
    main_mat=M['kai_pants'], strap_mat=M['kai_leather'],
    ink_mat=INK, outlined=OUTLINED, col_ref=CHAR, strap_zs=(0.75,), strap_sides=('R',),
)
for s, sd in ((1, 'L'), (-1, 'R')):
    L_BOOT = [(-0.066, 0.034, 0.060), (-0.054, 0.045, 0.125), (-0.016, 0.050, 0.138), (0.025, 0.054, 0.114),
              (0.066, 0.057, 0.080), (0.107, 0.057, 0.064), (0.139, 0.052, 0.058), (0.164, 0.042, 0.052), (0.182, 0.022, 0.034)]
    rs = [ring(V(s * KD['STX'], -f, h / 2), X, Z, hw, h / 2, 20, 3.2) for f, hw, h in L_BOOT]
    bv, bf = loft(rs, V(s * KD['STX'], 0.068, 0.025), V(s * KD['STX'], -0.183, 0.011))
    bob = mk(f'kai_boot.{sd}', bv, bf, [M['kai_boot']], col=CHAR)
    bone_parent(bob, ARM_K, REST_K, 'foot.' + sd)
    outline(bob, INK, OUTLINED, 2.2, 'kai')
K.build_head_and_hair('kai', ARM_K, REST_K, HC_K, *kai_spec['head_r'], M['kai_skin'], M['kai_hair'], INK, OUTLINED, CHAR, bob=False)

# ---- 2. MIRA (original 1.71 m female, turtleneck tunic + belt + thigh-high boots) ----
mira_spec = K.female_defaults(1.71)
MD = mira_spec['dims']
ARM_M, BONES_M, REST_M, arm_dir_M = K.make_human_armature('mira', MD, CHAR)
HC_M = mira_spec['hc']

_, TBVH_M, mira_tw = K.build_torso_garment(
    'mira', ARM_M, MD, mira_spec,
    top_mat=M['mira_dress'], lower_mat=M['mira_dress'],
    skin_mat=M['mira_skin'],
    ink_mat=INK, outlined=OUTLINED, col_ref=CHAR,
    collar_style='turtleneck', fold_style='dress', skirt_hem_z=0.772,
)
wb_rings = [[V(math.sin(a) * 0.132, math.cos(a) * 0.096 + 0.008, 1.078 - 0.024 * math.sin(a) + zz)
             for a in [K.TAU * i / 36 for i in range(36)]] for zz in (-0.009, 0.009)]
wbv, wbf = loft(wb_rings)
wbob = mk('mira_belt', wbv, wbf, [M['mira_leather']], col=CHAR)
skin(wbob, ARM_M, lambda co: K.bands(co.z, [('pelvis', 0, 1.095), ('spine', 1.095, 9)], 0.04))
outline(wbob, INK, OUTLINED, 1.3, 'mira')

MIRA_HANDS = K.build_arms_and_hands(
    'mira', ARM_M, REST_M, MD, arm_dir_M, mira_spec['arm'],
    sleeve_mat=M['mira_dress'], skin_mat=M['mira_skin'], glove_mat=M['mira_glove'],
    ink_mat=INK, outlined=OUTLINED, col_ref=CHAR, full_sleeve=True, hand_scale=0.84,
)
K.build_legs_and_straps(
    'mira', ARM_M, REST_M, MD, mira_spec['leg'],
    main_mat=M['mira_tights'], boot_mat=M['mira_boot'], boot_split_z=0.525,
    ink_mat=INK, outlined=OUTLINED, col_ref=CHAR,
)
for s, sd in ((1, 'L'), (-1, 'R')):
    A_BOOT = [(-0.048, 0.025, 0.068), (-0.032, 0.032, 0.132), (0.015, 0.036, 0.115),
              (0.066, 0.039, 0.070), (0.106, 0.037, 0.042), (0.138, 0.028, 0.030), (0.160, 0.015, 0.018)]
    rs = [ring(V(s * MD['STX'], -f, 0.012 + (0.056 if f < 0.02 else 0.015 * max(0, 1 - f / 0.1)) + h * 0.35), X, Z, hw, h * 0.42, 18, 2.6)
          for f, hw, h in A_BOOT]
    bv, bf = loft(rs, V(s * MD['STX'], 0.052, 0.070), V(s * MD['STX'], -0.164, 0.010))
    bob = mk(f'mira_boot.{sd}', bv, bf, [M['mira_boot']], col=CHAR)
    bone_parent(bob, ARM_M, REST_M, 'foot.' + sd)
    outline(bob, INK, OUTLINED, 2.0, 'mira')
K.build_head_and_hair('mira', ARM_M, REST_M, HC_M, *mira_spec['head_r'], M['mira_skin'], M['mira_hair'], INK, OUTLINED, CHAR, bob=True)

# ---- 3. 2.5D ENVIRONMENT GROUND + LANDMARKS ----
fl = K.flat('floor', '#d6ba88')
mk('floor', [V(-26, -26, -0.001), V(26, -26, -0.001), V(26, 26, -0.001), V(-26, 26, -0.001)], [(0, 1, 2, 3)], [fl], col=SETC, smooth=False)

for idx, (px, py, rot, sc_t) in enumerate(((-3.0, 2.5, 0.08, 1.0), (3.1, 2.7, -0.10, 0.95))):
    pts = [V(px + k * 0.08 * rot, py, k * 0.85 * sc_t) for k in range(5)]
    tv, tf = tube(pts, [0.15, 0.13, 0.11, 0.09, 0.07], 10, FWD)
    tob = mk(f'palm_trunk_{idx}', tv, tf, [M['palm_trunk']], col=SETC)
    PROP_C[tob.name] = pts[2]
    outline(tob, INK, OUTLINED, 2.0)
    top = pts[-1]
    for f_i in range(6):
        ang = f_i * K.TAU / 6 + idx * 0.4
        f_pts = [top + V(math.cos(ang) * d, math.sin(ang) * d, 0.12 - 0.18 * (d / 1.3) ** 2) for d in (0.05, 0.55, 1.15, 1.65)]
        fv, ff = tube(f_pts, [(0.08, 0.015), (0.20, 0.018), (0.14, 0.012), (0.02, 0.006)], 6, Z)
        fob = mk(f'palm_frond_{idx}_{f_i}', fv, ff, [M['palm_leaf']], col=SETC)
        PROP_C[fob.name] = top
        outline(fob, INK, OUTLINED, 1.3)

sun_d = bpy.data.lights.new('sun', 'SUN')
sun_d.energy = 4.8
setp(sun_d, 'use_shadow', True)
sun = bpy.data.objects.new('sun', sun_d)
sc.collection.objects.link(sun)
sun.rotation_euler = (math.radians(46), 0, math.radians(32))

cam_d = bpy.data.cameras.new('cam')
cam_d.lens = 50
cam_d.clip_start, cam_d.clip_end = 0.05, 200
cam_d.dof.use_dof = True
cam = bpy.data.objects.new('cam', cam_d)
sc.collection.objects.link(cam)
sc.camera = cam
tgt = bpy.data.objects.new('cam_target', None)
sc.collection.objects.link(tgt)
tc = cam.constraints.new('TRACK_TO')
tc.target, tc.track_axis, tc.up_axis = tgt, 'TRACK_NEGATIVE_Z', 'UP_Y'

# ---- 4. CHOREOGRAPHY & CAMERA ----
KAI_SPEC = dict(
    path=[(0.0, 4.5, -2.2, 0.0, -0.5, 0.0), (4.5, 14.0, -0.5, 0.0, -0.5, 0.0)],
    yaw=[(0.0, -1.45), (4.2, -1.45), (5.0, -0.25), (10.5, -0.25), (11.5, -0.55)],
    turns=[(4.2, 5.1)],
    look=[(0.0, (0.05, 0.0, 0.0)), (5.0, (-0.12, 0.02, 0.0)), (10.5, (-0.22, 0.03, 0.0))],
    arms={sd: [(0.0, K.REST_ARM), (14.0, K.REST_ARM)] for sd in ('L', 'R')},
    face=[[0.0, 'wary'], [4.8, 'determined'], [9.5, 'relieved']],
    blinks=[1.4, 4.9, 8.2, 11.6],
    talk=[],
)
MIRA_SPEC = dict(
    path=[(0.0, 5.0, 2.4, 0.25, 0.55, 0.15), (5.0, 14.0, 0.55, 0.15, 0.55, 0.15)],
    yaw=[(0.0, 1.45), (4.6, 1.45), (5.6, 0.35), (14.0, 0.35)],
    turns=[(4.6, 5.7)],
    look=[(0.0, (-0.05, 0.0, 0.0)), (5.5, (0.18, 0.02, 0.0)), (10.5, (0.24, 0.02, 0.0))],
    arms={sd: [(0.0, K.REST_ARM), (14.0, K.REST_ARM)] for sd in ('L', 'R')},
    face=[[0.0, 'determined'], [5.4, 'skeptical'], [10.0, 'smug']],
    blinks=[2.0, 5.5, 8.9, 12.1],
    talk=[],
)

EXPORT_ACTORS = {
    'kai':  dict(arm=ARM_K, hc=HC_K, spec=KAI_SPEC, units_per_m=1180),
    'mira': dict(arm=ARM_M, hc=HC_M, spec=MIRA_SPEC, units_per_m=1240),
}
solve_kai = K.make_actor_solver(KD, REST_K, BONES_K, KAI_HANDS, HC_K, KAI_SPEC, DUR)
solve_mira = K.make_actor_solver(MD, REST_M, BONES_M, MIRA_HANDS, HC_M, MIRA_SPEC, DUR)
ACTORS = [
    ('kai', ARM_K, BONES_K, REST_K, KAI_HANDS, solve_kai),
    ('mira', ARM_M, BONES_M, REST_M, MIRA_HANDS, solve_mira),
]
GAZE = {tag: [] for tag in EXPORT_ACTORS}

def cam_state(t):
    if t < 5.5:
        return track([(0.0, dict(wl_h=0.0, wl_p=0.55, wm_h=0.0, wm_p=0.45, dx=0.0, dy=0.0, dz=1.05, az=0.05, el=0.10, D=6.2, fs=4.0)),
                      (5.49, dict(wl_h=0.0, wl_p=0.55, wm_h=0.0, wm_p=0.45, dx=0.0, dy=0.0, dz=1.05, az=-0.05, el=0.10, D=5.2, fs=4.0))], t)
    if t < 10.0:
        return track([(5.5, dict(wl_h=1.0, wl_p=0.0, wm_h=0.0, wm_p=0.0, dx=0.0, dy=0.0, dz=-0.02, az=-0.18, el=0.05, D=1.25, fs=2.0)),
                      (9.99, dict(wl_h=1.0, wl_p=0.0, wm_h=0.0, wm_p=0.0, dx=0.0, dy=0.0, dz=-0.02, az=-0.08, el=0.06, D=1.18, fs=2.0))], t)
    return track([(10.0, dict(wl_h=0.0, wl_p=0.5, wm_h=0.0, wm_p=0.5, dx=0.0, dy=0.0, dz=1.05, az=0.08, el=0.10, D=4.4, fs=3.5)),
                  (14.0, dict(wl_h=0.0, wl_p=0.5, wm_h=0.0, wm_p=0.5, dx=0.0, dy=0.0, dz=1.05, az=0.14, el=0.12, D=4.6, fs=3.5))], t)

for fr in range(1, NF + 1):
    t = (fr - 1) / FPS
    ct = K.bake_frame_actors(fr, t, ACTORS, GAZE)
    c = cam_state(t)
    anc = ct['kai'][0] * c['wl_h'] + ct['kai'][1] * c['wl_p'] + ct['mira'][0] * c['wm_h'] + ct['mira'][1] * c['wm_p'] + V(c['dx'], c['dy'], c['dz'])
    d_ = V(math.sin(c['az']) * math.cos(c['el']), -math.cos(c['az']) * math.cos(c['el']), math.sin(c['el']))
    cp = anc + d_ * c['D']
    cam.location = cp; cam.keyframe_insert('location', frame=fr)
    tgt.location = anc; tgt.keyframe_insert('location', frame=fr)
    cam_d.dof.aperture_fstop = c['fs']; cam_d.dof.keyframe_insert('aperture_fstop', frame=fr)
    pxm = 1080 / (2 * 10.125 / cam_d.lens)
    for ob, sm, px, a_tag in OUTLINED:
        dist = max(0.3, (ct[a_tag][1] - cp).length) if a_tag in ct else max(0.3, (PROP_C.get(ob.name, anc) - cp).length)
        sm.thickness = px * dist / pxm
        sm.keyframe_insert('thickness', frame=fr)

print('BAKED', NF, 'frames;', len(OUTLINED), 'outlined objects')
if RANGE == 'none':
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'scene.blend'))
elif RANGE:
    a, b = (int(x) for x in RANGE.split('-'))
    sc.frame_start, sc.frame_end = a, b
    sc.render.filepath = os.path.join(OUT, 'f_')
    bpy.ops.render.render(animation=True)
