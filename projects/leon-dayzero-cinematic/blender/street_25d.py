# 2.5D test of shot 6 (the empty main street, 28-35 s), v2: styled after the reference channel's night sets
# (muted slate palette, two-tone cel shading, ink lines, hard light pools, beams, lit interiors behind glass).
# A real 3D street, camera and lights, with the 2D rig's characters on flat cards. Everything is built here in code.
#   blender -b --factory-startup -P blender/street_25d.py -- --out blender/out --pct 100 --samples 32
#   options: --stills 1,100,200   --frames 1-210   --save blender/street_25d.blend   --gain 1.0
import bpy, json, math, os, sys

argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(k, d=None):
    return argv[argv.index('--' + k) + 1] if '--' + k in argv else d
HERE = os.path.dirname(os.path.abspath(__file__))
LAY = os.path.join(HERE, 'layers')
META = json.load(open(os.path.join(LAY, 'meta.json')))
N, FPS = META['frames'], META['fps']
PCT = int(arg('pct', 100)); GAIN = float(arg('gain', 1.0))

# ---------------- helpers ----------------
def rgb(h): h = h.lstrip('#'); return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
def hexmix(a, b, k): A, B = rgb(a), rgb(b); return '#' + ''.join(f'{round((x + (y - x) * k) * 255):02x}' for x, y in zip(A, B))
def lin(h, a=1.0): return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in rgb(h)) + (a,)
def hsh(i, k): x = math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - math.floor(x)
def setp(obj, name, val):
    try: setattr(obj, name, val); return True
    except Exception: return False
def io2(t): t = min(1, max(0, t)); return 2 * t * t if t < 0.5 else 1 - (-2 * t + 2) ** 2 / 2
def seg(t, a, b): return min(1, max(0, (t - a) / (b - a)))
def collection(name):
    c = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(c); return c
SET, FAR, SPR, FX, BG = collection('set'), collection('far'), collection('sprites'), collection('fx'), collection('bg')  # ink lines on SET (bold) and FAR (thin) only

def new_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); return m, nt, nt.nodes.new('ShaderNodeOutputMaterial')

def toon(name, col, sheen=None, sheen_rough=0.3):
    """Two-tone cel shading like the reference: shadow / base / lit bands picked by how much light lands on the surface."""
    m, nt, out = new_mat(name); N_ = nt.nodes; L = nt.links
    d = N_.new('ShaderNodeBsdfDiffuse'); d.inputs['Color'].default_value = (1, 1, 1, 1)
    s2r = N_.new('ShaderNodeShaderToRGB'); bw = N_.new('ShaderNodeRGBToBW'); g = N_.new('ShaderNodeMath'); g.operation = 'MULTIPLY'; g.inputs[1].default_value = GAIN
    ramp = N_.new('ShaderNodeValToRGB'); cr = ramp.color_ramp; cr.interpolation = 'CONSTANT'
    cr.elements[0].position = 0.0; cr.elements[0].color = lin(hexmix(col, '#0a0d16', 0.42))
    cr.elements[1].position = 0.05; cr.elements[1].color = lin(col)
    e = cr.elements.new(0.42); e.color = lin(hexmix(col, '#ffe6bd', 0.3))
    em = N_.new('ShaderNodeEmission')
    L.new(d.outputs[0], s2r.inputs[0]); L.new(s2r.outputs['Color'], bw.inputs[0]); L.new(bw.outputs[0], g.inputs[0]); L.new(g.outputs[0], ramp.inputs['Fac'])
    L.new(ramp.outputs['Color'], em.inputs['Color'])
    if sheen:  # wet sheen: soft reflections on top of the flat fill
        gl = N_.new('ShaderNodeBsdfGlossy'); gl.inputs['Color'].default_value = lin(sheen); gl.inputs['Roughness'].default_value = sheen_rough
        add = N_.new('ShaderNodeAddShader'); L.new(em.outputs[0], add.inputs[0]); L.new(gl.outputs[0], add.inputs[1]); L.new(add.outputs[0], out.inputs['Surface'])
    else:
        L.new(em.outputs[0], out.inputs['Surface'])
    return m

def glow_mat(name, col, strength):
    m, nt, out = new_mat(name); em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = lin(col); em.inputs['Strength'].default_value = strength
    nt.links.new(em.outputs[0], out.inputs['Surface']); return m

def mesh_obj(name, verts, faces, mats, mat_idx=None, col=SET):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    for m in mats: me.materials.append(m)
    if mat_idx:
        for p, i in zip(me.polygons, mat_idx): p.material_index = i
    ob = bpy.data.objects.new(name, me); col.objects.link(ob); return ob

def box(name, x0, x1, y0, y1, z0, z1, mat, col=SET):
    v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    return mesh_obj(name, v, f, [mat], col=col)

def cyl(name, x, y, z0, z1, r, mat, k=16, col=SET):
    v = [(x + r * math.cos(a / k * 2 * math.pi), y + r * math.sin(a / k * 2 * math.pi), z) for z in (z0, z1) for a in range(k)]
    f = [tuple(range(k - 1, -1, -1)), tuple(range(k, 2 * k))] + [(a, (a + 1) % k, k + (a + 1) % k, k + a) for a in range(k)]
    return mesh_obj(name, v, f, [mat], col=col)

def quads(name, rects, mats, idx, y, col=SET):
    v, f = [], []
    for (x0, x1, z0, z1) in rects:
        b = len(v); v += [(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)]; f.append((b, b + 1, b + 2, b + 3))
    return mesh_obj(name, v, f, mats, idx, col=col)

def text(body, x, y, z, size, mat):
    cu = bpy.data.curves.new('t_' + body, 'FONT'); cu.body = body; cu.size = size; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = 0.005
    ob = bpy.data.objects.new('t_' + body, cu); ob.location = (x, y, z); ob.rotation_euler = (math.radians(90), 0, 0)
    cu.materials.append(mat); FX.objects.link(ob); return ob

def sprite(name, img_path, w_m, h_m, foot_u, foot_v, seq=0):
    x0, x1, z0 = -foot_u * w_m, (1 - foot_u) * w_m, -foot_v * h_m
    me = bpy.data.meshes.new(name); me.from_pydata([(x0, 0, z0), (x1, 0, z0), (x1, 0, z0 + h_m), (x0, 0, z0 + h_m)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', c) for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)])]
    m, nt, out = new_mat(name); tex = nt.nodes.new('ShaderNodeTexImage')
    img = bpy.data.images.load(img_path); tex.image = img; tex.extension = 'CLIP'
    if seq:
        img.source = 'SEQUENCE'; tex.image_user.frame_duration = seq; tex.image_user.frame_start = 1; tex.image_user.frame_offset = 0; tex.image_user.use_auto_refresh = True
    em = nt.nodes.new('ShaderNodeEmission'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(tex.outputs['Color'], em.inputs['Color']); nt.links.new(tex.outputs['Alpha'], mix.inputs[0])
    nt.links.new(tr.outputs[0], mix.inputs[1]); nt.links.new(em.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], out.inputs['Surface'])
    setp(m, 'surface_render_method', 'DITHERED'); setp(m, 'use_transparent_shadow', True)
    me.materials.append(m); ob = bpy.data.objects.new(name, me); SPR.objects.link(ob); return ob

def blob(name, parent, rx, ry, alpha=0.5):
    k = 24; v = [(0, 0, 0)] + [(math.cos(i / k * 2 * math.pi), math.sin(i / k * 2 * math.pi), 0) for i in range(k)]
    f = [(0, 1 + i, 1 + (i + 1) % k) for i in range(k)]
    m, nt, out = new_mat(name); N_ = nt.nodes
    tc = N_.new('ShaderNodeTexCoord'); gr = N_.new('ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'
    mul = N_.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = alpha
    bk = N_.new('ShaderNodeEmission'); bk.inputs['Color'].default_value = (0, 0, 0, 1); tr = N_.new('ShaderNodeBsdfTransparent'); mix = N_.new('ShaderNodeMixShader')
    nt.links.new(tc.outputs['Object'], gr.inputs['Vector']); nt.links.new(gr.outputs['Fac'], mul.inputs[0]); nt.links.new(mul.outputs[0], mix.inputs[0])
    nt.links.new(tr.outputs[0], mix.inputs[1]); nt.links.new(bk.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], out.inputs['Surface'])
    setp(m, 'surface_render_method', 'BLENDED')
    ob = mesh_obj(name, v, f, [m], col=FX); ob.parent = parent; ob.location = (0, 0, 0.006); ob.scale = (rx, ry, 1); ob.visible_shadow = False
    return ob

def light(name, kind, loc, rot_deg, energy, col, size_deg=None, blend=0.3, radius=0.1):
    ld = bpy.data.lights.new(name, kind); ld.energy = energy; ld.color = lin(col)[:3]; setp(ld, 'shadow_soft_size', radius)
    if size_deg: ld.spot_size = math.radians(size_deg); ld.spot_blend = blend
    ob = bpy.data.objects.new(name, ld); ob.location = loc; ob.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    bpy.context.scene.collection.objects.link(ob); return ob

def beam(name, parent, length, radius, col, strength):
    """A visible light cone like the reference's flat beams: bright at the source, fading along its length and at its edges.
    Returns the node socket that sets its strength (for keyframing)."""
    k = 32; v = [(0, 0, 0)] + [(radius * math.cos(a / k * 2 * math.pi), radius * math.sin(a / k * 2 * math.pi), -length) for a in range(k)]
    f = [(0, 1 + a, 1 + (a + 1) % k) for a in range(k)]
    m, nt, out = new_mat(name); N_ = nt.nodes; L = nt.links
    tc = N_.new('ShaderNodeTexCoord'); sep = N_.new('ShaderNodeSeparateXYZ'); pw = N_.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 1.8
    lw = N_.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.5; inv = N_.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1.0
    m1 = N_.new('ShaderNodeMath'); m1.operation = 'MULTIPLY'; m2 = N_.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; m2.inputs[1].default_value = strength
    em = N_.new('ShaderNodeEmission'); em.inputs['Color'].default_value = lin(col); tr = N_.new('ShaderNodeBsdfTransparent'); add = N_.new('ShaderNodeAddShader')
    L.new(tc.outputs['Generated'], sep.inputs[0]); L.new(sep.outputs['Z'], pw.inputs[0])           # 1 at the source, 0 at the far end
    L.new(lw.outputs['Facing'], inv.inputs[1]); L.new(pw.outputs[0], m1.inputs[0]); L.new(inv.outputs[0], m1.inputs[1])
    L.new(m1.outputs[0], m2.inputs[0]); L.new(m2.outputs[0], em.inputs['Strength'])
    L.new(tr.outputs[0], add.inputs[0]); L.new(em.outputs[0], add.inputs[1]); L.new(add.outputs[0], out.inputs['Surface'])
    setp(m, 'surface_render_method', 'BLENDED'); m.use_backface_culling = False
    ob = mesh_obj(name, v, f, [m], col=FX); ob.parent = parent; ob.visible_shadow = False
    return m2.inputs[1]

def X(px): return -3.0 + (px - 620) / 270 * 1.62  # 2D plate x -> world X (m)

# ---------------- scene, render, world ----------------
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
sc = bpy.context.scene; vl = bpy.context.view_layer
sc.render.engine = 'BLENDER_EEVEE'
sc.render.resolution_x, sc.render.resolution_y = 1920, 1080; sc.render.resolution_percentage = PCT
sc.render.fps = FPS; sc.frame_start, sc.frame_end = 1, N
sc.view_settings.view_transform = 'Standard'; setp(sc.view_settings, 'look', 'None')
ee = sc.eevee
for k, v in [('taa_render_samples', int(arg('samples', 32))), ('use_raytracing', True), ('ray_tracing_method', 'SCREEN'), ('use_shadows', True),
             ('volumetric_start', 0.5), ('volumetric_end', 70.0), ('volumetric_tile_size', '4'), ('volumetric_samples', 64), ('use_volumetric_shadows', True)]:
    setp(ee, k, v)
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'

w = bpy.data.worlds.new('night'); sc.world = w; w.use_nodes = True; wn = w.node_tree.nodes; wn.clear()
wo = wn.new('ShaderNodeOutputWorld'); bg = wn.new('ShaderNodeBackground'); bg.inputs['Color'].default_value = lin('#0a0e17'); bg.inputs['Strength'].default_value = 1
vol = wn.new('ShaderNodeVolumePrincipled'); vol.inputs['Color'].default_value = lin('#8ea0c4'); vol.inputs['Density'].default_value = 0.008; vol.inputs['Anisotropy'].default_value = 0.4
w.node_tree.links.new(bg.outputs[0], wo.inputs['Surface']); w.node_tree.links.new(vol.outputs[0], wo.inputs['Volume'])

# ink lines (Freestyle): bold on the set, thinner on far buildings; characters, beams, text and sky get none
sc.render.use_freestyle = True; setp(sc.render, 'line_thickness_mode', 'ABSOLUTE')
fs = vl.freestyle_settings; fs.crease_angle = math.radians(140)
for ls in list(fs.linesets): fs.linesets.remove(ls)
for nm, colc, th in (('ink_set', SET, 2.4), ('ink_far', FAR, 1.2)):
    ls = fs.linesets.new(nm); ls.select_by_collection = True; ls.collection = colc; ls.select_by_visibility = True; ls.visibility = 'VISIBLE'
    for et in ('select_silhouette', 'select_border', 'select_crease', 'select_external_contour'): setattr(ls, et, True)
    ls.linestyle.color = lin('#0b0c10')[:3]; ls.linestyle.thickness = th * PCT / 100; setp(ls.linestyle, 'caps', 'ROUND')

# ---------------- the street ----------------
box('road', -40, 40, -14, 3.0, -0.1, 0.0, toon('road', '#1f242d', sheen='#2c3340', sheen_rough=0.32), col=BG)
box('curb', -40, 40, 3.0, 3.25, 0, 0.15, toon('curb', '#3a4150'))
box('sidewalk', -40, 40, 3.25, 7.0, 0, 0.14, toon('walk', '#2a303b'), col=BG)
for i in range(-14, 15): box(f'slab{i}', i * 2.4 - 0.01, i * 2.4 + 0.01, 3.25, 7.0, 0.14, 0.141, toon('seam', '#20252e'), col=BG)  # paving joints
dash = toon('dash', '#8a7a46')
for i in range(-12, 13): box(f'dash{i}', i * 3.2, i * 3.2 + 1.7, -2.6, -2.45, 0.0, 0.004, dash, col=BG)
pud = toon('puddle', '#161a22', sheen='#3a4458', sheen_rough=0.04)
for i, (px, py, rx, ry) in enumerate([(-1.5, -1.0, 1.6, 0.5), (2.8, 1.2, 1.2, 0.35), (-6.0, -3.5, 2.2, 0.7), (6.5, -0.4, 1.4, 0.45)]):
    k = 20; v = [(px + rx * math.cos(a / k * 2 * math.pi) * (1 + 0.15 * hsh(i, a)), py + ry * math.sin(a / k * 2 * math.pi), 0.003) for a in range(k)]
    mesh_obj(f'puddle{i}', v, [tuple(range(k))], [pud], col=BG)

# manhole cover and a storm drain at the curb (floor detail, like the reference's sets)
cyl('manhole', 0.8, -1.4, 0.0, 0.012, 0.5, toon('manhole', '#2c313b'), k=32); cyl('manhole_in', 0.8, -1.4, 0.012, 0.016, 0.34, toon('manhole2', '#222730'), k=32)
box('drain', -2.2, -1.3, 2.75, 3.0, 0.0, 0.01, toon('drain', '#101318'))
for j in range(6): box(f'drainbar{j}', -2.15 + j * 0.15, -2.1 + j * 0.15, 2.76, 2.99, 0.01, 0.016, toon('drainbar', '#3a4150'))
# storefronts: muted slate walls, dulled awnings, recessed windows with interiors
SHOPS = [('DINER', '#4a3236', '#8c3b34'), ('HARDWARE', '#2f3d38', '#4f6b55'), ('PHARMACY', '#2b3a4f', '#3f6a96'), ('BOOKS', '#3e3a34', '#8a6d3b'),
         ('TAILOR', '#36324a', '#5d4f7c'), ('GUNS', '#3a3a30', '#7a6e3a'), ('LAUNDRY', '#2b3c40', '#3f7777'), ('BAKERY', '#463a36', '#8a5a44')]
LIT = ('DINER', 'PHARMACY', 'GUNS', 'BAKERY')
signtxt = glow_mat('signtxt', '#efe3c8', 1.2)
lit_win = glow_mat('litwin', '#e0a85a', 1.5)
dark_win = toon('darkwin', '#141a26')
trim = toon('trim', '#1a1f2a'); door_m = toon('door', '#151922'); shelf = toon('shelf', '#2a2622')
glass_m, nt, out = new_mat('glass'); gp = nt.nodes.new('ShaderNodeBsdfPrincipled'); gp.inputs['Base Color'].default_value = lin('#9fb4d6'); gp.inputs['Roughness'].default_value = 0.05
gp.inputs['Alpha'].default_value = 0.12; nt.links.new(gp.outputs[0], out.inputs['Surface']); setp(glass_m, 'surface_render_method', 'BLENDED')
x = -19.0; up_rects, up_idx = [], []
for i, (name, wall, awn) in enumerate(SHOPS):
    x0, x1 = x, x + 4.6; h = 4.6 + hsh(i, 1) * 2.2; wm = toon(f'wall{i}', wall)
    wx0, wx1, wz0, wz1 = x0 + 0.35, x1 - 1.55, 0.55, 2.6; dx0, dx1 = x1 - 1.3, x1 - 0.4
    # facade built around the openings
    box(f'pierL{i}', x0, wx0, 7.0, 12.0, 0, wz1, wm); box(f'pierM{i}', wx1, dx0, 7.0, 12.0, 0, wz1, wm); box(f'pierR{i}', dx1, x1, 7.0, 12.0, 0, wz1, wm)
    box(f'above{i}', x0, x1, 7.0, 12.0, wz1, h, wm); box(f'sill{i}', wx0, wx1, 7.0, 12.0, 0, wz0, wm); box(f'overdoor{i}', dx0, dx1, 7.0, 12.0, 2.4, wz1, wm)
    box(f'cornice{i}', x0 - 0.06, x1 + 0.06, 6.85, 7.0, h - 0.35, h, trim)
    box(f'sillcap{i}', wx0 - 0.05, wx1 + 0.05, 6.88, 7.0, wz0 - 0.06, wz0, trim)
    box(f'door{i}', dx0, dx1, 7.08, 7.14, 0, 2.4, door_m); box(f'doorglass{i}', dx0 + 0.15, dx1 - 0.15, 7.07, 7.08, 1.2, 2.2, dark_win)
    # interior behind the glass: back wall (lit or dark), shelves with goods, a counter; lit shops get a light inside
    lit = name in LIT
    back = glow_mat(f'back{i}', hexmix('#e0b070', wall, 0.25), 0.9) if lit else toon(f'back{i}', '#11151d')
    box(f'room{i}', wx0, wx1, 9.4, 9.5, wz0, wz1, back)
    box(f'roomL{i}', wx0, wx0 + 0.05, 7.0, 9.4, wz0, wz1, toon(f'side{i}', hexmix(wall, '#000000', 0.4)))
    for s, sz in enumerate((0.95, 1.5, 2.05)):
        box(f'shelf{i}_{s}', wx0 + 0.2, wx1 - 0.2, 8.9, 9.3, sz, sz + 0.04, shelf)
        for g_ in range(int((wx1 - wx0 - 0.5) / 0.32)):
            if hsh(i * 31 + s * 7 + g_, 9) > 0.35:
                gx = wx0 + 0.3 + g_ * 0.32; gh = 0.12 + hsh(i + s + g_, 10) * 0.22
                box(f'good{i}_{s}_{g_}', gx, gx + 0.2, 9.0, 9.2, sz + 0.04, sz + 0.04 + gh, toon(f'gm{i}{s}{g_}', hexmix(['#6a4a3a', '#3d5266', '#6b6a4a', '#5a3a4a'][g_ % 4], '#1a1a1a', 0.35)))
    box(f'counter{i}', wx0 + 0.3, wx0 + 1.4, 7.7, 8.2, 0, 1.0, toon(f'ctr{i}', hexmix(wall, '#000000', 0.25)))
    if lit:
        sl = light(f'spill{i}', 'AREA', ((wx0 + wx1) / 2, 6.7, 1.6), (-90, 0, 0), 70, '#ffc27a'); sl.data.size = 2.4; setp(sl.data, 'volume_factor', 0.2); setp(sl.data, 'specular_factor', 0.0)
    box(f'mullion{i}', (wx0 + wx1) / 2 - 0.03, (wx0 + wx1) / 2 + 0.03, 6.98, 7.02, wz0, wz1, trim)
    mesh_obj(f'glass{i}', [(wx0, 7.0, wz0), (wx1, 7.0, wz0), (wx1, 7.0, wz1), (wx0, 7.0, wz1)], [(0, 1, 2, 3)], [glass_m], col=FX)
    # awning with its sign
    am = toon(f'awn{i}', awn)
    v = [(x0 + 0.1, 7.0, 3.55), (x1 - 0.1, 7.0, 3.55), (x1 - 0.1, 6.15, 3.0), (x0 + 0.1, 6.15, 3.0), (x0 + 0.1, 6.15, 2.7), (x1 - 0.1, 6.15, 2.7)]
    mesh_obj(f'awning{i}', v, [(0, 1, 2, 3), (3, 2, 5, 4)], [am])
    text(name, (x0 + x1) / 2, 6.13, 2.86, 0.34, signtxt)
    for r in range(int((h - 4.2) / 1.6) + 1):
        for c in range(3):
            ux = x0 + 0.7 + c * 1.35; uz = 4.1 + r * 1.6
            if uz + 0.85 < h - 0.45: up_rects.append((ux, ux + 0.6, uz, uz + 0.85)); up_idx.append(1 if hsh(i * 13 + r * 3 + c, 3) > 0.72 else 0)
    x = x1 + 0.25
quads('upper_windows', up_rects, [dark_win, lit_win], up_idx, 6.98)

# sidewalk props in the reference's palette: yellow bollards, red hydrant, bin, newspaper box, mailbox
yel = toon('bollard', '#c9a227'); red = toon('hydrant', '#9a3a2c'); bin_m = toon('bin', '#2f3d36'); blue = toon('newsbox', '#2f4f7a'); mail = toon('mail', '#2a3d6a')
for bx in (6.3, 7.6, -10.5, -9.2): cyl(f'bollard{bx}', bx, 3.55, 0.14, 1.0, 0.11, yel); cyl(f'bcap{bx}', bx, 3.55, 1.0, 1.06, 0.12, trim)
cyl('hyd_base', 1.7, 3.7, 0.14, 0.24, 0.17, red); cyl('hyd_body', 1.7, 3.7, 0.24, 0.78, 0.12, red); cyl('hyd_cap', 1.7, 3.7, 0.78, 0.88, 0.09, red)
box('hyd_nozzle', 1.55, 1.85, 3.64, 3.76, 0.48, 0.58, red)
cyl('bin', -1.4, 4.0, 0.14, 1.05, 0.3, bin_m); cyl('bin_lid', -1.4, 4.0, 1.05, 1.12, 0.33, trim)
box('newsbox', -7.6, -7.1, 3.7, 4.15, 0.14, 1.25, blue); box('newsbox_win', -7.52, -7.18, 3.69, 3.7, 0.8, 1.1, dark_win)
box('mailbox', -4.6, -4.05, 4.1, 4.6, 0.6, 1.35, mail); box('mailbox_leg', -4.4, -4.25, 4.28, 4.42, 0.14, 0.6, trim)

# distant towers (thin ink) and a mountain ridge silhouette (Raccoon City sits in the mountains)
tower = toon('tower', '#161d2b')
for i in range(16):
    tx0 = -48 + i * 6.2 + hsh(i, 4) * 1.5; tw = 4.5 + hsh(i, 5) * 1.5; th = 12 + hsh(i, 6) * 18; ty = 26 + hsh(i, 7) * 8
    box(f'tower{i}', tx0, tx0 + tw, ty, ty + 6, 0, th, tower, col=FAR)
    rects = [(tx0 + 0.4 + c * 1.4, tx0 + 1.0 + c * 1.4, 1.5 + r * 2.2, 2.4 + r * 2.2) for r in range(int(th / 2.2)) for c in range(int(tw / 1.4)) if hsh(i * 97 + r * 7 + c, 8) > 0.8]
    if rects: quads(f'tower_windows{i}', rects, [lit_win], [0] * len(rects), ty - 0.02, col=BG)
pts = [(-130 + j * 6, 70, 14 + 10 * math.sin(j * 0.55) + 6 * hsh(j, 11)) for j in range(45)]
mesh_obj('ridge', [(-130, 70, -5)] + pts + [(134, 70, -5)], [tuple(range(len(pts) + 2))], [glow_mat('ridge', '#1b2234', 1.0)], col=BG)
sky_m, nt, out = new_mat('sky'); tc = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); ramp = nt.nodes.new('ShaderNodeValToRGB'); se = nt.nodes.new('ShaderNodeEmission')
el = ramp.color_ramp.elements; el[0].position = 0.0; el[0].color = lin('#33405e'); el[1].position = 0.8; el[1].color = lin('#0a0e17'); el.new(0.45).color = lin('#1d2640')
nt.links.new(tc.outputs['Generated'], sx.inputs[0]); nt.links.new(sx.outputs['Z'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], se.inputs['Color']); se.inputs['Strength'].default_value = 2.2
nt.links.new(se.outputs[0], out.inputs['Surface'])
mesh_obj('sky', [(-140, 85, -5), (140, 85, -5), (140, 85, 70), (-140, 85, 70)], [(0, 1, 2, 3)], [sky_m], col=BG)

# streetlight: the infected man stands in its pool
pole = toon('pole', '#2a303b')
cyl('pole', 4.0, 3.4, 0, 5.2, 0.07, pole); box('arm', 3.96, 4.04, 3.35, 4.05, 5.08, 5.16, pole)
box('lamphead', 3.78, 4.22, 3.7, 4.22, 4.92, 5.1, pole); box('lampglass', 3.82, 4.18, 3.74, 4.18, 4.9, 4.92, glow_mat('lampglass', '#fff0cf', 8), col=FX)
street_lamp = light('streetlamp', 'SPOT', (4.0, 3.96, 4.88), (0, 0, 0), 3600, '#ffd9a0', size_deg=66, blend=0.12, radius=0.1)
setp(street_lamp.data, 'volume_factor', 2.0)
lamp_beam = beam('lampbeam', street_lamp, 4.8, 2.9, '#ffe2b0', 0.2)
light('farlamp', 'SPOT', (-12.0, 4.25, 4.9), (0, 0, 0), 900, '#cfe0ff', size_deg=70, blend=0.15)
light('moon', 'SUN', (0, 0, 10), (60, 0, -150), 0.35, '#9fb6d8')

# foreground post close to the lens (fast parallax at the start)
box('fg_post', -3.07, -2.93, -6.3, -6.16, -0.1, 9, toon('fg', '#07090d'), col=BG)

# ---------------- characters on cards ----------------
sp = META['sprite']; lb = META['leonBox']; m_per_px = 1.8 / (lb['y1'] - lb['y0'])
leon_root = bpy.data.objects.new('Leon', None); sc.collection.objects.link(leon_root)
leon = sprite('leon_card', os.path.join(LAY, 'leon', 'leon_0001.png'), sp['w'] * m_per_px, sp['h'] * m_per_px, sp['footX'] / sp['w'], (sp['h'] - lb['y1']) / sp['h'], seq=N)
leon.parent = leon_root; blob('leon_shadow', leon_root, 0.5, 0.17, 0.6)
torch = light('torch', 'SPOT', (0.42, -0.03, 0.88), (0, -84, 0), 0, '#eef3ff', size_deg=24, blend=0.3, radius=0.03); torch.parent = leon_root; setp(torch.data, 'volume_factor', 2.0)
torch_beam = beam('torchbeam', torch, 5.5, 0.85, '#eef3ff', 0.0)

zb = META['zombie']; zs = 1.78 / (zb['h'] - 12)
zomb_root = bpy.data.objects.new('Infected', None); sc.collection.objects.link(zomb_root); zomb_root.location = (X(1860) + 0.2, 3.75, 0.14)
zc = sprite('zombie_card', os.path.join(LAY, 'zombie.png'), zb['w'] * zs, zb['h'] * zs, 0.5, 6 / zb['h']); zc.parent = zomb_root
blob('zombie_shadow', zomb_root, 0.45, 0.16, 0.65)

jb = META['jeep']; js = 4.3 / jb['w']
jeep_root = bpy.data.objects.new('Jeep', None); sc.collection.objects.link(jeep_root); jeep_root.location = (X(420) - 0.6, 2.2, 0)
jc = sprite('jeep_card', os.path.join(LAY, 'jeep.png'), jb['w'] * js, jb['h'] * js, 0.5, (6 + 22.4) / jb['h']); jc.parent = jeep_root
hl = light('headlight', 'SPOT', (2.05, -0.05, 0.62), (0, -87, 0), 300, '#fff1c8', size_deg=34, blend=0.3, radius=0.05); hl.parent = jeep_root; setp(hl.data, 'volume_factor', 2.0)
beam('headbeam', hl, 4.5, 1.0, '#fff1c8', 0.14)
tl = light('taillight', 'POINT', (-2.1, -0.1, 0.7), (0, 0, 0), 12, '#ff2a1a', radius=0.05); tl.parent = jeep_root

# ---------------- camera + animation (every frame keyed: exact match to the 2D timing) ----------------
cam_d = bpy.data.cameras.new('cam'); cam_d.lens = 32; cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam
cam.rotation_euler = (math.radians(93.2), 0, 0)  # low camera, a touch upward: Leon's feet clear the caption band
setp(cam_d.dof, 'use_dof', True); cam_d.dof.focus_object = leon_root; cam_d.dof.aperture_fstop = 2.4
for f in range(1, N + 1):
    lt = (f - 1) / FPS
    leon_root.location = (X(META['leon'][f - 1]), 0.6, 0); leon_root.keyframe_insert('location', frame=f)
    k = io2(lt / 7)
    cam.location = (X(900) + (X(1240) - X(900)) * k, -9.6 + 0.5 * k, 1.2); cam.keyframe_insert('location', frame=f)
    fl = META['flicker'][f - 1]
    street_lamp.data.energy = 3600 * fl; street_lamp.data.keyframe_insert('energy', frame=f)
    lamp_beam.default_value = 0.2 * fl; lamp_beam.keyframe_insert('default_value', frame=f)
    on = seg(lt, 4.0, 4.4)
    torch.data.energy = 700 * on; torch.data.keyframe_insert('energy', frame=f)
    torch_beam.default_value = 0.2 * on; torch_beam.keyframe_insert('default_value', frame=f)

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
