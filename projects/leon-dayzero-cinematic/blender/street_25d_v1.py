# 2.5D test of shot 6 (the empty main street, 28-35 s): a real 3D street, camera and lights,
# with the 2D rig's characters on flat planes. Everything is built from this script; nothing is hand-modelled.
#   blender -b --factory-startup -P blender/street_25d.py -- --out blender/out --pct 100 --samples 32
#   options: --stills 1,100,200 (render only these frames)  --frames 1-210  --save blender/street_25d.blend
import bpy, bmesh, json, math, os, sys

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(k, d=None):
    return argv[argv.index('--' + k) + 1] if '--' + k in argv else d
HERE = os.path.dirname(os.path.abspath(__file__))
LAY = os.path.join(HERE, 'layers')
META = json.load(open(os.path.join(LAY, 'meta.json')))
N, FPS = META['frames'], META['fps']

# ---------------- helpers ----------------
def lin(h, a=1.0):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c) + (a,)
def hsh(i, k):  # deterministic 0..1
    x = math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - math.floor(x)
def setp(obj, name, val):
    try: setattr(obj, name, val); return True
    except Exception: return False
def io2(t): t = min(1, max(0, t)); return 2 * t * t if t < 0.5 else 1 - (-2 * t + 2) ** 2 / 2
def seg(t, a, b): return min(1, max(0, (t - a) / (b - a)))

def collection(name):
    c = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(c); return c
SET, SPR = collection('set'), collection('sprites')

def mat_flat(name, col, ambient=0.35, rough=0.8, emit=None, emit_strength=1.0):
    """Flat 2D-style fill (emission at a fraction of the colour) plus real diffuse light on top."""
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled'); bsdf.inputs['Base Color'].default_value = lin(col); bsdf.inputs['Roughness'].default_value = rough
    em = nt.nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = lin(emit or col); em.inputs['Strength'].default_value = emit_strength if emit else ambient
    add = nt.nodes.new('ShaderNodeAddShader')
    nt.links.new(bsdf.outputs[0], add.inputs[0]); nt.links.new(em.outputs[0], add.inputs[1]); nt.links.new(add.outputs[0], out.inputs['Surface'])
    return m

OUTLINE = bpy.data.materials.new('outline'); OUTLINE.use_nodes = True
_n = OUTLINE.node_tree.nodes; _n.clear(); _o = _n.new('ShaderNodeOutputMaterial'); _e = _n.new('ShaderNodeEmission')
_e.inputs['Color'].default_value = lin('#0c0a0c'); OUTLINE.node_tree.links.new(_e.outputs[0], _o.inputs['Surface']); OUTLINE.use_backface_culling = True

def mesh_obj(name, verts, faces, mats, mat_idx=None, col=SET, outline=0.0):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    for m in mats: me.materials.append(m)
    if mat_idx:
        for p, i in zip(me.polygons, mat_idx): p.material_index = i
    ob = bpy.data.objects.new(name, me); col.objects.link(ob)
    if outline > 0:  # inverted-hull outline: the cartoon ink line around every set piece
        me.materials.append(OUTLINE)
        md = ob.modifiers.new('ink', 'SOLIDIFY'); md.thickness = outline; md.offset = 1; md.use_flip_normals = True
        md.material_offset = len(me.materials) - 1; setp(md, 'use_rim', False)
    return ob

def box_geo(x0, x1, y0, y1, z0, z1, base=0):
    v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    return v, [tuple(i + base for i in q) for q in f]
def box(name, x0, x1, y0, y1, z0, z1, mat, outline=0.03):
    v, f = box_geo(x0, x1, y0, y1, z0, z1); return mesh_obj(name, v, f, [mat], outline=outline)

def quads(name, rects, mats, idx, y):
    """Many flat rectangles on the plane y (window grids) as one mesh."""
    v, f = [], []
    for (x0, x1, z0, z1) in rects:
        b = len(v); v += [(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)]; f.append((b, b + 1, b + 2, b + 3))
    return mesh_obj(name, v, f, mats, idx)

def text(body, x, y, z, size, mat):
    cu = bpy.data.curves.new('t_' + body, 'FONT'); cu.body = body; cu.size = size; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = 0.01
    ob = bpy.data.objects.new('t_' + body, cu); ob.location = (x, y, z); ob.rotation_euler = (math.radians(90), 0, 0)
    cu.materials.append(mat); SET.objects.link(ob); return ob

def sprite(name, img_path, w_m, h_m, foot_u, foot_v, seq=0):
    """A flat character card standing on its feet at the object origin, facing the camera (-Y)."""
    x0, x1, z0 = -foot_u * w_m, (1 - foot_u) * w_m, -foot_v * h_m
    me = bpy.data.meshes.new(name); me.from_pydata([(x0, 0, z0), (x1, 0, z0), (x1, 0, z0 + h_m), (x0, 0, z0 + h_m)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', c) for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)])]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial'); tex = nt.nodes.new('ShaderNodeTexImage')
    img = bpy.data.images.load(img_path); tex.image = img; tex.extension = 'CLIP'
    if seq:
        img.source = 'SEQUENCE'; tex.image_user.frame_duration = seq; tex.image_user.frame_start = 1; tex.image_user.frame_offset = 0; tex.image_user.use_auto_refresh = True
    em = nt.nodes.new('ShaderNodeEmission'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(tex.outputs['Color'], em.inputs['Color']); nt.links.new(tex.outputs['Alpha'], mix.inputs[0])
    nt.links.new(tr.outputs[0], mix.inputs[1]); nt.links.new(em.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], out.inputs['Surface'])
    setp(m, 'surface_render_method', 'DITHERED') or setp(m, 'blend_method', 'HASHED')
    setp(m, 'use_transparent_shadow', True)
    me.materials.append(m); ob = bpy.data.objects.new(name, me); SPR.objects.link(ob); return ob

def blob(name, parent, rx, ry, alpha=0.5):
    """Soft contact shadow on the ground under a card."""
    k = 24; v = [(0, 0, 0)] + [(math.cos(i / k * 2 * math.pi), math.sin(i / k * 2 * math.pi), 0) for i in range(k)]
    f = [(0, 1 + i, 1 + (i + 1) % k) for i in range(k)]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial'); tc = nt.nodes.new('ShaderNodeTexCoord'); gr = nt.nodes.new('ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'
    mul = nt.nodes.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = alpha
    bk = nt.nodes.new('ShaderNodeEmission'); bk.inputs['Color'].default_value = (0, 0, 0, 1)
    tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(tc.outputs['Object'], gr.inputs['Vector']); nt.links.new(gr.outputs['Fac'], mul.inputs[0]); nt.links.new(mul.outputs[0], mix.inputs[0])
    nt.links.new(tr.outputs[0], mix.inputs[1]); nt.links.new(bk.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], out.inputs['Surface'])
    setp(m, 'surface_render_method', 'DITHERED') or setp(m, 'blend_method', 'HASHED')
    ob = mesh_obj(name, v, f, [m], col=SPR); ob.parent = parent; ob.location = (0, 0, 0.004); ob.scale = (rx, ry, 1); ob.visible_shadow = False
    return ob

def light(name, kind, loc, rot_deg, energy, col, size_deg=None, blend=0.3, radius=0.1):
    ld = bpy.data.lights.new(name, kind); ld.energy = energy; ld.color = lin(col)[:3]; setp(ld, 'shadow_soft_size', radius)
    if size_deg: ld.spot_size = math.radians(size_deg); ld.spot_blend = blend
    ob = bpy.data.objects.new(name, ld); ob.location = loc; ob.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    bpy.context.scene.collection.objects.link(ob); return ob

# 2D plate x -> world X (metres). Leon's walk in 2D covers 270 px per cycle = 0.9 x his 1.8 m height.
def X(px): return -3.0 + (px - 620) / 270 * 1.62

# ---------------- scene, render, world ----------------
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
sc = bpy.context.scene
for e in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
    if setp(sc.render, 'engine', e): break
sc.render.resolution_x, sc.render.resolution_y = 1920, 1080; sc.render.resolution_percentage = int(arg('pct', 100))
sc.render.fps = FPS; sc.frame_start, sc.frame_end = 1, N
sc.view_settings.view_transform = 'Standard'; setp(sc.view_settings, 'look', 'None')
ee = sc.eevee
for k, v in [('taa_render_samples', int(arg('samples', 32))), ('use_raytracing', True), ('ray_tracing_method', 'SCREEN'), ('use_shadows', True),
             ('volumetric_start', 0.5), ('volumetric_end', 70.0), ('volumetric_tile_size', '4'), ('volumetric_samples', 64),
             ('use_volumetric_shadows', True), ('volumetric_shadow_samples', 16), ('use_gtao', True), ('use_bloom', True), ('bloom_intensity', 0.06)]:
    setp(ee, k, v)
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'

w = bpy.data.worlds.new('night'); sc.world = w; w.use_nodes = True; wn = w.node_tree.nodes; wn.clear()
wo = wn.new('ShaderNodeOutputWorld'); bg = wn.new('ShaderNodeBackground'); bg.inputs['Color'].default_value = lin('#070b16'); bg.inputs['Strength'].default_value = 1
vol = wn.new('ShaderNodeVolumePrincipled'); vol.inputs['Color'].default_value = lin('#8ea0c4'); vol.inputs['Density'].default_value = 0.012; vol.inputs['Anisotropy'].default_value = 0.5
w.node_tree.links.new(bg.outputs[0], wo.inputs['Surface']); w.node_tree.links.new(vol.outputs[0], wo.inputs['Volume'])

# ---------------- the street ----------------
road = mat_flat('road', '#13161d', ambient=0.25, rough=0.14)  # wet asphalt: low roughness picks up the lights
box('road', -40, 40, -14, 3.0, -0.1, 0.0, road, outline=0)
box('curb', -40, 40, 3.0, 3.25, 0, 0.15, mat_flat('curb', '#2a303d'), outline=0.015)
box('sidewalk', -40, 40, 3.25, 7.0, 0, 0.14, mat_flat('walk', '#1a1e28', rough=0.5), outline=0)
dash = mat_flat('dash', '#5d5641', ambient=0.5)
for i in range(-12, 13): box(f'dash{i}', i * 3.2, i * 3.2 + 1.7, -2.6, -2.45, 0.0, 0.004, dash, outline=0)
# puddles: mirror-like patches on the road
pud = mat_flat('puddle', '#0b0d12', ambient=0.1, rough=0.02)
for i, (px, py, rx, ry) in enumerate([(-1.5, -1.0, 1.6, 0.5), (2.8, 1.2, 1.2, 0.35), (-6.0, -3.5, 2.2, 0.7), (6.5, -0.4, 1.4, 0.45)]):
    k = 20; v = [(px + rx * math.cos(a / k * 2 * math.pi) * (1 + 0.15 * hsh(i, a)), py + ry * math.sin(a / k * 2 * math.pi), 0.003) for a in range(k)]
    mesh_obj(f'puddle{i}', v, [tuple(range(k))], [pud])

# storefronts along the far sidewalk
SHOPS = [('DINER', '#7a2e2e', '#a3392c'), ('HARDWARE', '#33503c', '#3f7a4a'), ('PHARMACY', '#2c4466', '#3566a8'), ('BOOKS', '#5e4630', '#9a6a2c'),
         ('TAILOR', '#463457', '#7a4a9a'), ('GUNS', '#4f4c2e', '#8a7a2c'), ('LAUNDRY', '#2d4f52', '#2f8a8a'), ('BAKERY', '#5a3a3a', '#a85a3a')]
signtxt = mat_flat('signtxt', '#efe3c8', emit='#efe3c8', emit_strength=1.4)
glass = mat_flat('glass', '#0c1220', ambient=0.3, rough=0.05)
lit_win = mat_flat('litwin', '#e0a85a', emit='#e0a85a', emit_strength=1.6)
shop_in = mat_flat('shopin', '#d9a35a', emit='#d9a35a', emit_strength=0.75)
door = mat_flat('door', '#0a0c11')
x = -19.0
up_rects, up_idx = [], []
for i, (name, wall, awn) in enumerate(SHOPS):
    w_ = 4.6; x0, x1 = x, x + w_; h = 4.6 + hsh(i, 1) * 2.2
    box(f'facade{i}', x0, x1, 7.0, 12.0, 0, h, mat_flat(f'wall{i}', wall, ambient=0.16), outline=0.035)
    box(f'cornice{i}', x0 - 0.05, x1 + 0.05, 6.85, 7.0, h - 0.35, h, mat_flat(f'corn{i}', '#121722'), outline=0.02)
    lit_shop = name in ('PHARMACY', 'GUNS')
    box(f'window{i}', x0 + 0.35, x1 - 1.55, 6.94, 7.0, 0.55, 2.6, shop_in if lit_shop else glass, outline=0.02)
    if lit_shop:  # warm spill from the lit shop window onto the wet sidewalk and road
        sl = light(f'spill{i}', 'AREA', ((x0 + x1 - 1.2) / 2, 6.6, 1.7), (-90, 0, 0), 90, '#ffc27a'); sl.data.size = 2.6; setp(sl.data, 'volume_factor', 0.3); setp(sl.data, 'specular_factor', 0.0)
    box(f'door{i}', x1 - 1.3, x1 - 0.4, 6.94, 7.0, 0.0, 2.4, door, outline=0.02)
    # awning: sloped from the wall out over the sidewalk, sign on its face
    am = mat_flat(f'awn{i}', awn, ambient=0.3)
    v = [(x0 + 0.1, 7.0, 3.55), (x1 - 0.1, 7.0, 3.55), (x1 - 0.1, 6.15, 3.0), (x0 + 0.1, 6.15, 3.0),
         (x0 + 0.1, 6.15, 2.7), (x1 - 0.1, 6.15, 2.7)]
    mesh_obj(f'awning{i}', v, [(0, 1, 2, 3), (3, 2, 5, 4)], [am], outline=0.02)
    text(name, (x0 + x1) / 2, 6.13, 2.86, 0.34, signtxt)
    # upper-floor windows
    for r in range(int((h - 4.2) / 1.6) + 1):
        for c in range(3):
            wx = x0 + 0.7 + c * 1.35; wz = 4.1 + r * 1.6
            if wz + 0.85 < h - 0.45: up_rects.append((wx, wx + 0.6, wz, wz + 0.85)); up_idx.append(1 if hsh(i * 13 + r * 3 + c, 3) > 0.72 else 0)
    x = x1 + 0.25
quads('upper_windows', up_rects, [glass, lit_win], up_idx, 6.98)

# distant towers: depth and parallax above the shop roofs
tower = mat_flat('tower', '#0c1220', ambient=0.4)
tw_rects, tw_idx = [], []
for i in range(16):
    tx0 = -48 + i * 6.2 + hsh(i, 4) * 1.5; tw = 4.5 + hsh(i, 5) * 1.5; th = 12 + hsh(i, 6) * 18; ty = 26 + hsh(i, 7) * 8
    box(f'tower{i}', tx0, tx0 + tw, ty, ty + 6, 0, th, tower, outline=0.06)
    for r in range(int(th / 2.2)):
        for c in range(int(tw / 1.4)):
            if hsh(i * 97 + r * 7 + c, 8) > 0.78: tw_rects.append((tx0 + 0.4 + c * 1.4, tx0 + 1.0 + c * 1.4, 1.5 + r * 2.2, 2.4 + r * 2.2)); tw_idx.append(0)
    quads(f'tower_windows{i}', [r for r in tw_rects], [lit_win], [0] * len(tw_rects), ty - 0.02); tw_rects = []

# streetlight over the far sidewalk, the infected man stands in its pool
pole = mat_flat('pole', '#151a24', ambient=0.3)
box('pole', 3.93, 4.07, 3.33, 3.47, 0, 5.2, pole, outline=0.02)
box('arm', 3.95, 4.05, 3.35, 4.05, 5.1, 5.2, pole, outline=0.015)
box('lamphead', 3.8, 4.2, 3.7, 4.2, 4.92, 5.1, pole, outline=0.015)
box('lampglass', 3.84, 4.16, 3.74, 4.16, 4.9, 4.92, mat_flat('lampglass', '#ffe2b0', emit='#ffe2b0', emit_strength=6), outline=0)
street_lamp = light('streetlamp', 'SPOT', (4.0, 3.95, 4.88), (0, 0, 0), 4200, '#ffd9a0', size_deg=70, blend=0.3, radius=0.12)
# a second, cooler far light down the street to separate the planes
setp(street_lamp.data, 'volume_factor', 6.0)
light('farlamp', 'SPOT', (-12.0, 4.25, 4.9), (0, 0, 0), 900, '#cfe0ff', size_deg=75, blend=0.4)
light('moon', 'SUN', (0, 0, 10), (60, 0, -150), 0.12, '#9fb6d8')

# foreground pieces close to the lens: they slide fastest and sell the depth
dark = mat_flat('fg', '#05070b', ambient=0.2)
box('fg_post', -3.07, -2.93, -6.3, -6.16, -0.1, 9, dark, outline=0)
# sky: a far backdrop with the 2D sky's gradient (lighter at the horizon) so the towers read as silhouettes
skym = bpy.data.materials.new('sky'); skym.use_nodes = True; nt = skym.node_tree; nt.nodes.clear()
so = nt.nodes.new('ShaderNodeOutputMaterial'); tc = nt.nodes.new('ShaderNodeTexCoord'); sepx = nt.nodes.new('ShaderNodeSeparateXYZ'); ramp = nt.nodes.new('ShaderNodeValToRGB'); sem = nt.nodes.new('ShaderNodeEmission')
el = ramp.color_ramp.elements; el[0].position = 0.0; el[0].color = lin('#2e3b5c'); el[1].position = 0.8; el[1].color = lin('#070b16')
e2 = el.new(0.5); e2.color = lin('#1a2440')
nt.links.new(tc.outputs['Generated'], sepx.inputs[0]); nt.links.new(sepx.outputs['Z'], ramp.inputs['Fac']); sem.inputs['Strength'].default_value = 3.0; nt.links.new(ramp.outputs['Color'], sem.inputs['Color']); nt.links.new(sem.outputs[0], so.inputs['Surface'])
mesh_obj('sky', [(-120, 80, -5), (120, 80, -5), (120, 80, 60), (-120, 80, 60)], [(0, 1, 2, 3)], [skym])

# ---------------- characters on cards ----------------
sp = META['sprite']; lb = META['leonBox']
m_per_px = 1.8 / (lb['y1'] - lb['y0'])
leon_root = bpy.data.objects.new('Leon', None); sc.collection.objects.link(leon_root)
leon = sprite('leon_card', os.path.join(LAY, 'leon', 'leon_0001.png'), sp['w'] * m_per_px, sp['h'] * m_per_px, sp['footX'] / sp['w'], (sp['h'] - lb['y1']) / sp['h'], seq=N)
leon.parent = leon_root; blob('leon_shadow', leon_root, 0.45, 0.16, 0.55)
torch = light('torch', 'SPOT', (0.42, -0.03, 0.88), (0, -82, 0), 0, '#eef3ff', size_deg=26, blend=0.5, radius=0.03); torch.parent = leon_root; setp(torch.data, 'volume_factor', 6.0)

zb = META['zombie']; zs = 1.78 / (zb['h'] - 12)
zomb_root = bpy.data.objects.new('Infected', None); sc.collection.objects.link(zomb_root); zomb_root.location = (X(1860) + 0.2, 3.75, 0.14)
zc = sprite('zombie_card', os.path.join(LAY, 'zombie.png'), zb['w'] * zs, zb['h'] * zs, 0.5, 6 / zb['h']); zc.parent = zomb_root
blob('zombie_shadow', zomb_root, 0.4, 0.15, 0.6)

jb = META['jeep']; js = 4.3 / jb['w']
jeep_root = bpy.data.objects.new('Jeep', None); sc.collection.objects.link(jeep_root); jeep_root.location = (X(420) - 0.6, 2.2, 0)
jc = sprite('jeep_card', os.path.join(LAY, 'jeep.png'), jb['w'] * js, jb['h'] * js, 0.5, (6 + 22.4) / jb['h']); jc.parent = jeep_root
hl = light('headlight', 'SPOT', (2.05, -0.05, 0.62), (0, -86, 0), 380, '#fff1c8', size_deg=38, blend=0.45, radius=0.05); hl.parent = jeep_root; setp(hl.data, 'volume_factor', 4.0)
tl = light('taillight', 'POINT', (-2.1, -0.1, 0.7), (0, 0, 0), 12, '#ff2a1a', radius=0.05); tl.parent = jeep_root

# ---------------- animation: every frame keyed (exact match to the 2D timing) ----------------
cam_d = bpy.data.cameras.new('cam'); cam_d.lens = 32; cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam
cam.rotation_euler = (math.radians(94), 0, 0)
setp(cam_d.dof, 'use_dof', True); cam_d.dof.focus_object = leon_root; cam_d.dof.aperture_fstop = 2.2
for f in range(1, N + 1):
    lt = (f - 1) / FPS
    leon_root.location = (X(META['leon'][f - 1]), 0.6, 0); leon_root.keyframe_insert('location', frame=f)
    k = io2(lt / 7)
    cam.location = (X(900) + (X(1240) - X(900)) * k, -9.6 + 0.5 * k, 1.6); cam.keyframe_insert('location', frame=f)
    street_lamp.data.energy = 4200 * META['flicker'][f - 1]; street_lamp.data.keyframe_insert('energy', frame=f)
    torch.data.energy = 900 * seg(lt, 4.0, 4.4); torch.data.keyframe_insert('energy', frame=f)

# ---------------- render ----------------
if arg('save'): bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(arg('save')))
out = os.path.abspath(arg('out', os.path.join(HERE, 'out'))); os.makedirs(out, exist_ok=True)
stills = arg('stills')
if stills:
    for f in [int(s) for s in stills.split(',')]:
        sc.frame_set(f); sc.render.filepath = os.path.join(out, f'still_{f:04d}.png'); bpy.ops.render.render(write_still=True)
else:
    a, b = (int(v) for v in arg('frames', f'1-{N}').split('-'))
    sc.frame_start, sc.frame_end = a, b; sc.render.filepath = os.path.join(out, 'f_'); bpy.ops.render.render(animation=True)
print('DONE', out)
