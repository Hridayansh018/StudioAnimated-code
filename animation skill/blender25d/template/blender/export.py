"""Export rig.py actors, baked poses, camera tracks, and 2D head anchors to web/assets/scene.glb + camera.json."""
import bpy, os, sys, json
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUTDIR = os.path.abspath(args[args.index('--out') + 1] if '--out' in args else os.path.join(HERE, '..', 'web', 'assets'))
BUILDDIR = os.path.abspath(os.path.join(HERE, '..', 'build'))
os.makedirs(OUTDIR, exist_ok=True)
os.makedirs(BUILDDIR, exist_ok=True)
sys.argv = [sys.argv[0], '--', '--out', BUILDDIR, '--range', 'none']
exec(compile(open(os.path.join(HERE, 'rig.py'), encoding='utf-8').read(), os.path.join(HERE, 'rig.py'), 'exec'))

sc = bpy.context.scene
cam_frames = []
actor_heads = {tag: [] for tag in EXPORT_ACTORS}

for fr in range(1, NF + 1):
    sc.frame_set(fr)
    cam_frames.append([round(v, 5) for v in (*cam.matrix_world.translation, *tgt.matrix_world.translation, cam_d.dof.aperture_fstop)])
    for tag, meta in EXPORT_ACTORS.items():
        ARM, HC = meta['arm'], meta['hc']
        hb = ARM.pose.bones['head']
        Dm = ARM.matrix_world @ hb.matrix @ hb.bone.matrix_local.inverted()
        D3 = Dm.to_3x3()
        anc = Dm @ HC
        actor_heads[tag].append([round(v, 5) for v in (*anc, *(D3 @ Vector((0, -1, 0))).normalized(), *(D3 @ Vector((0, 0, 1))).normalized())])

actors_out = {}
for tag, meta in EXPORT_ACTORS.items():
    spec = meta['spec']
    actors_out[tag] = dict(
        head=actor_heads[tag],
        gaze=GAZE[tag],
        face_keys=spec['face'],
        blinks=spec['blinks'],
        talk=spec.get('talk', []),
        units_per_m=meta.get('units_per_m', 1180),
    )

data = dict(
    fps=FPS,
    frames=NF,
    lens=cam_d.lens,
    sensor_h=20.25,
    sun=list(sun.matrix_world.to_quaternion() @ Vector((0, 0, -1))),
    cam=cam_frames,
    actors=actors_out,
)
with open(os.path.join(OUTDIR, 'camera.json'), 'w', encoding='utf-8') as f:
    json.dump(data, f)

for ob in list(bpy.data.objects):
    if ob.type != 'MESH':
        continue
    for m in list(ob.modifiers):
        if m.name == 'ink':
            ob.modifiers.remove(m)
    if ob.data.shape_keys:
        for m in list(ob.modifiers):
            if m.type == 'SUBSURF':
                ob.modifiers.remove(m)
    mats = ob.data.materials
    if len(mats) and mats[len(mats) - 1] and mats[len(mats) - 1].name == 'ink':
        mats.pop(index=len(mats) - 1)

props = bpy.ops.export_scene.gltf.get_rna_type().properties.keys()
want = dict(
    filepath=os.path.join(OUTDIR, 'scene.glb'),
    export_format='GLB',
    export_apply=True,
    export_animations=True,
    export_animation_mode='SCENE',
    export_force_sampling=True,
    export_cameras=False,
    export_lights=False,
    export_morph=True,
    export_skins=True,
    export_yup=True,
    export_def_bones=False,
    export_frame_step=1,
)
bpy.ops.export_scene.gltf(**{k: v for k, v in want.items() if k in props})
print('EXPORTED', want['filepath'])
