# export_gltf.py: build + bake Eli with eli3d.py, then export a GLB (skinned body, morph targets, baked scene animation)
# and the per-frame camera for the Three.js renderer. Outlines and toon shading are re-made in Three.js.
#   blender -b --factory-startup --python export_gltf.py -- --out DIR
import bpy, os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__))
args = sys.argv[sys.argv.index('--') + 1:]
OUTDIR = os.path.abspath(args[args.index('--out') + 1])
sys.argv = [sys.argv[0], '--', '--out', OUTDIR, '--range', 'none']
exec(compile(open(os.path.join(HERE, 'eli3d.py'), encoding='utf-8').read(), 'eli3d.py', 'exec'))

sc = bpy.context.scene
cam_frames = []; head_frames = []
for fr in range(1, NF + 1):
    sc.frame_set(fr)
    cam_frames.append([round(v, 5) for v in (*cam.matrix_world.translation, *tgt.matrix_world.translation, cam_d.dof.aperture_fstop)])
    hb = ARM.pose.bones['head']; Dm = ARM.matrix_world @ hb.matrix @ hb.bone.matrix_local.inverted()   # rest -> posed
    D3 = Dm.to_3x3(); anc = Dm @ HC
    head_frames.append([round(v, 5) for v in (*anc, *(D3 @ Vector((0, -1, 0))).normalized(), *(D3 @ Vector((0, 0, 1))).normalized())])
json.dump(dict(fps=FPS, frames=NF, lens=cam_d.lens, sensor_h=20.25, sun=list(sun.matrix_world.to_quaternion() @ Vector((0, 0, -1))),
               cam=cam_frames, head=head_frames, gaze=GAZE, face_keys=FACE, blinks=BLINKS, talk=TALK), open(os.path.join(OUTDIR, 'camera.json'), 'w'))

for ob in list(bpy.data.objects):
    if ob.type != 'MESH': continue
    for m in list(ob.modifiers):
        if m.name == 'ink': ob.modifiers.remove(m)
    if ob.data.shape_keys:                      # glTF keeps morph targets only on meshes without other modifiers
        for m in list(ob.modifiers):
            if m.type == 'SUBSURF': ob.modifiers.remove(m)
    mats = ob.data.materials
    if len(mats) and mats[len(mats) - 1] and mats[len(mats) - 1].name == 'ink': mats.pop(index=len(mats) - 1)

props = bpy.ops.export_scene.gltf.get_rna_type().properties.keys()
want = dict(filepath=os.path.join(OUTDIR, 'eli.glb'), export_format='GLB', export_apply=True, export_animations=True,
            export_animation_mode='SCENE', export_force_sampling=True, export_cameras=False, export_lights=False,
            export_morph=True, export_skins=True, export_yup=True, export_def_bones=False, export_frame_step=1)
bpy.ops.export_scene.gltf(**{k: v for k, v in want.items() if k in props})
print('EXPORTED', want['filepath'])
