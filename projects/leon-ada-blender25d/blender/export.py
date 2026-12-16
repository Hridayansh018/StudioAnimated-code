# export.py: build + bake Leon & Ada with rig.py, then export scene.glb + camera.json for Three.js.
#   blender -b --factory-startup --python export.py -- --out ../web/assets
import bpy, os, sys, json
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
args = sys.argv[sys.argv.index('--') + 1:]
OUTDIR = os.path.abspath(args[args.index('--out') + 1])
sys.argv = [sys.argv[0], '--', '--out', OUTDIR, '--range', 'none']
exec(compile(open(os.path.join(HERE, 'rig.py'), encoding='utf-8').read(), 'rig.py', 'exec'))

sc = bpy.context.scene
cam_frames = []
actor_heads = {'leon': [], 'ada': []}

for fr in range(1, NF + 1):
    sc.frame_set(fr)
    cam_frames.append([round(v, 5) for v in (*cam.matrix_world.translation, *tgt.matrix_world.translation, cam_d.dof.aperture_fstop)])
    for tag, ARM, HC in (('leon', ARM_L, HC_L), ('ada', ARM_A, HC_A)):
        hb = ARM.pose.bones['head']
        Dm = ARM.matrix_world @ hb.matrix @ hb.bone.matrix_local.inverted()
        D3 = Dm.to_3x3()
        anc = Dm @ HC
        actor_heads[tag].append([round(v, 5) for v in (*anc, *(D3 @ Vector((0, -1, 0))).normalized(), *(D3 @ Vector((0, 0, 1))).normalized())])

data = dict(
    fps=FPS,
    frames=NF,
    lens=cam_d.lens,
    sensor_h=20.25,
    sun=list(sun.matrix_world.to_quaternion() @ Vector((0, 0, -1))),
    cam=cam_frames,
    actors={
        'leon': dict(head=actor_heads['leon'], gaze=GAZE['leon'], face_keys=LEON_SPEC['face'], blinks=LEON_SPEC['blinks'], talk=LEON_SPEC['talk'], units_per_m=1180),
        'ada': dict(head=actor_heads['ada'], gaze=GAZE['ada'], face_keys=ADA_SPEC['face'], blinks=ADA_SPEC['blinks'], talk=ADA_SPEC['talk'], units_per_m=1240),
    },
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
