# lib25d: the shared Blender toolkit for Loreline 2.5D shots (Blender 4.2+ / 5.x, EEVEE).
# A shot = a real 3D set (simple meshes, cel materials, ink lines, haze, real lights and camera) + characters on flat cards
# (PNG sequences exported from the canvas rig). Everything is built in code; no external assets.
import bpy, json, math, os
from mathutils import Vector

# ---------------- small helpers ----------------
def rgb(h): h = h.lstrip('#'); return [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
def hexmix(a, b, k): A, B = rgb(a), rgb(b); return '#' + ''.join(f'{round((x + (y - x) * k) * 255):02x}' for x, y in zip(A, B))
def lin(h, a=1.0): return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in rgb(h)) + (a,)
def hsh(i, k): x = math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - math.floor(x)
def setp(obj, name, val):
    try: setattr(obj, name, val); return True
    except Exception: return False
def clamp(v, a=0.0, b=1.0): return a if v < a else b if v > b else v
def io2(t): t = clamp(t); return 2 * t * t if t < 0.5 else 1 - (-2 * t + 2) ** 2 / 2
def seg(t, a, b): return clamp((t - a) / (b - a))
def kf(t, keys, ease=io2):
    """keys [[t0, v0], [t1, v1], ...] -> eased value (numbers or tuples)"""
    if t <= keys[0][0]: return keys[0][1]
    for (a, va), (b, vb) in zip(keys, keys[1:]):
        if t <= b:
            u = ease((t - a) / (b - a))
            return tuple(x + (y - x) * u for x, y in zip(va, vb)) if isinstance(va, (tuple, list)) else va + (vb - va) * u
    return keys[-1][1]

class Ctx:
    """What a shot's build() gets: the scene, collections, timing, the exported layer metadata and helpers."""
    def __init__(self, root, shot, fps, pct, samples):
        self.root, self.shot, self.fps, self.pct, self.samples = root, shot, fps, pct, samples
        self.layers = os.path.join(root, 'layers', shot['id'])
        self.meta = json.load(open(os.path.join(self.layers, 'meta.json')))
        self.N = self.meta['frames']
        self.sc = bpy.context.scene
        self.cols = {}
    def col(self, name):
        if name not in self.cols:
            c = bpy.data.collections.new(name); self.sc.collection.children.link(c); self.cols[name] = c
        return self.cols[name]
    def t(self, f): return (f - 1) / self.fps
    def char(self, cid): return next(c for c in self.meta['chars'] if c['id'] == cid)

# ---------------- scene / render / world ----------------
def setup(ctx, world='#0a0e17', haze=0.008, haze_col='#8ea0c4', ink=True):
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    sc = ctx.sc; sc.render.engine = 'BLENDER_EEVEE'
    sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 1920, 1080, ctx.pct
    sc.render.fps = ctx.fps; sc.frame_start, sc.frame_end = 1, ctx.N
    sc.view_settings.view_transform = 'Standard'; setp(sc.view_settings, 'look', 'None')
    for k, v in [('taa_render_samples', ctx.samples), ('use_raytracing', True), ('ray_tracing_method', 'SCREEN'), ('use_shadows', True),
                 ('volumetric_start', 0.3), ('volumetric_end', 80.0), ('volumetric_tile_size', '4'), ('volumetric_samples', 64), ('use_volumetric_shadows', True)]:
        setp(sc.eevee, k, v)
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'
    w = bpy.data.worlds.new('world'); sc.world = w; w.use_nodes = True; wn = w.node_tree.nodes; wn.clear()
    wo = wn.new('ShaderNodeOutputWorld'); bg = wn.new('ShaderNodeBackground'); bg.inputs['Color'].default_value = lin(world)
    w.node_tree.links.new(bg.outputs[0], wo.inputs['Surface'])
    if haze > 0:
        vol = wn.new('ShaderNodeVolumePrincipled'); vol.inputs['Color'].default_value = lin(haze_col); vol.inputs['Density'].default_value = haze; vol.inputs['Anisotropy'].default_value = 0.4
        w.node_tree.links.new(vol.outputs[0], wo.inputs['Volume'])
    for n in ('SET', 'FAR', 'BG', 'FX', 'CARDS'): ctx.col(n)
    if ink: ink_lines(ctx)

def ink_lines(ctx, set_px=2.4, far_px=1.2, col='#0b0c10'):
    """Freestyle ink: bold on the SET collection, thin on FAR. Cards, FX and BG get none (rule L4)."""
    sc = ctx.sc; sc.render.use_freestyle = True; setp(sc.render, 'line_thickness_mode', 'ABSOLUTE')
    fs = bpy.context.view_layer.freestyle_settings; fs.crease_angle = math.radians(140)
    for ls in list(fs.linesets): fs.linesets.remove(ls)
    for nm, c, th in (('ink_set', ctx.col('SET'), set_px), ('ink_far', ctx.col('FAR'), far_px)):
        ls = fs.linesets.new(nm); ls.select_by_collection = True; ls.collection = c; ls.select_by_visibility = True; ls.visibility = 'VISIBLE'
        for et in ('select_silhouette', 'select_border', 'select_crease', 'select_external_contour'): setattr(ls, et, True)
        ls.linestyle.color = lin(col)[:3]; ls.linestyle.thickness = th * ctx.pct / 100; setp(ls.linestyle, 'caps', 'ROUND')

# ---------------- materials ----------------
def _mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); return m, nt, nt.nodes.new('ShaderNodeOutputMaterial')

_TOON = {}
def toon(col, sheen=None, sheen_rough=0.3, gain=1.0):
    """Cel material: three flat bands (shadow / base / lit) picked by how much light lands on the surface (rule L2).
    sheen adds soft wet reflections on top (roads, puddles)."""
    key = (col, sheen, sheen_rough, gain)
    if key in _TOON: return _TOON[key]
    m, nt, out = _mat('toon_' + col.lstrip('#')); N_ = nt.nodes; L = nt.links
    d = N_.new('ShaderNodeBsdfDiffuse'); d.inputs['Color'].default_value = (1, 1, 1, 1)
    s2r = N_.new('ShaderNodeShaderToRGB'); bw = N_.new('ShaderNodeRGBToBW'); g = N_.new('ShaderNodeMath'); g.operation = 'MULTIPLY'; g.inputs[1].default_value = gain
    ramp = N_.new('ShaderNodeValToRGB'); cr = ramp.color_ramp; cr.interpolation = 'CONSTANT'
    cr.elements[0].position = 0.0; cr.elements[0].color = lin(hexmix(col, '#0a0d16', 0.42))
    cr.elements[1].position = 0.05; cr.elements[1].color = lin(col)
    cr.elements.new(0.42).color = lin(hexmix(col, '#ffe6bd', 0.3))
    em = N_.new('ShaderNodeEmission')
    L.new(d.outputs[0], s2r.inputs[0]); L.new(s2r.outputs['Color'], bw.inputs[0]); L.new(bw.outputs[0], g.inputs[0]); L.new(g.outputs[0], ramp.inputs['Fac']); L.new(ramp.outputs['Color'], em.inputs['Color'])
    if sheen:
        gl = N_.new('ShaderNodeBsdfGlossy'); gl.inputs['Color'].default_value = lin(sheen); gl.inputs['Roughness'].default_value = sheen_rough
        add = N_.new('ShaderNodeAddShader'); L.new(em.outputs[0], add.inputs[0]); L.new(gl.outputs[0], add.inputs[1]); L.new(add.outputs[0], out.inputs['Surface'])
    else: L.new(em.outputs[0], out.inputs['Surface'])
    _TOON[key] = m; return m

def glow(col, strength=1.5):
    m, nt, out = _mat('glow_' + col.lstrip('#')); em = nt.nodes.new('ShaderNodeEmission'); em.inputs['Color'].default_value = lin(col); em.inputs['Strength'].default_value = strength
    nt.links.new(em.outputs[0], out.inputs['Surface']); return m

def glass(tint='#9fb4d6', alpha=0.12):
    m, nt, out = _mat('glass'); p = nt.nodes.new('ShaderNodeBsdfPrincipled'); p.inputs['Base Color'].default_value = lin(tint); p.inputs['Roughness'].default_value = 0.05
    p.inputs['Alpha'].default_value = alpha; nt.links.new(p.outputs[0], out.inputs['Surface']); setp(m, 'surface_render_method', 'BLENDED'); return m

def sky(stops, strength=2.2):
    """vertical gradient emission (stops: [(pos, '#hex'), ...] bottom->top)"""
    m, nt, out = _mat('sky'); tc = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); ramp = nt.nodes.new('ShaderNodeValToRGB'); se = nt.nodes.new('ShaderNodeEmission')
    el = ramp.color_ramp.elements; el[0].position, el[0].color = stops[0][0], lin(stops[0][1]); el[1].position, el[1].color = stops[-1][0], lin(stops[-1][1])
    for pos, c in stops[1:-1]: el.new(pos).color = lin(c)
    nt.links.new(tc.outputs['Generated'], sx.inputs[0]); nt.links.new(sx.outputs['Z'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], se.inputs['Color']); se.inputs['Strength'].default_value = strength
    nt.links.new(se.outputs[0], out.inputs['Surface']); return m

# ---------------- geometry ----------------
def mesh(ctx, name, verts, faces, mats, idx=None, col='SET'):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    for m in mats: me.materials.append(m)
    if idx:
        for p, i in zip(me.polygons, idx): p.material_index = i
    ob = bpy.data.objects.new(name, me); ctx.col(col).objects.link(ob); return ob

def box(ctx, name, x0, x1, y0, y1, z0, z1, mat, col='SET'):
    v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    return mesh(ctx, name, v, [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], [mat], col=col)

def cyl(ctx, name, x, y, z0, z1, r, mat, k=16, col='SET'):
    v = [(x + r * math.cos(a / k * 2 * math.pi), y + r * math.sin(a / k * 2 * math.pi), z) for z in (z0, z1) for a in range(k)]
    f = [tuple(range(k - 1, -1, -1)), tuple(range(k, 2 * k))] + [(a, (a + 1) % k, k + (a + 1) % k, k + a) for a in range(k)]
    return mesh(ctx, name, v, f, [mat], col=col)

def quads(ctx, name, rects, mats, idx, y, col='SET'):
    v, f = [], []
    for (x0, x1, z0, z1) in rects:
        b = len(v); v += [(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)]; f.append((b, b + 1, b + 2, b + 3))
    return mesh(ctx, name, v, f, mats, idx, col=col)

def disc(ctx, name, cx, cy, rx, ry, z, mat, k=24, wobble=0.0, seed=0, col='BG'):
    v = [(cx + rx * math.cos(a / k * 2 * math.pi) * (1 + wobble * hsh(seed, a)), cy + ry * math.sin(a / k * 2 * math.pi), z) for a in range(k)]
    return mesh(ctx, name, v, [tuple(range(k))], [mat], col=col)

def text(ctx, body, x, y, z, size, mat):
    cu = bpy.data.curves.new('t_' + body, 'FONT'); cu.body = body; cu.size = size; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = 0.005
    ob = bpy.data.objects.new('t_' + body, cu); ob.location = (x, y, z); ob.rotation_euler = (math.radians(90), 0, 0)
    cu.materials.append(mat); ctx.col('FX').objects.link(ob); return ob

# ---------------- lights ----------------
def light(ctx, name, kind, loc, rot_deg, energy, col, size_deg=None, blend=0.3, radius=0.1, volume=1.0, spec=1.0):
    ld = bpy.data.lights.new(name, kind); ld.energy = energy; ld.color = lin(col)[:3]; setp(ld, 'shadow_soft_size', radius)
    setp(ld, 'volume_factor', volume); setp(ld, 'specular_factor', spec)
    if size_deg: ld.spot_size = math.radians(size_deg); ld.spot_blend = blend
    ob = bpy.data.objects.new(name, ld); ob.location = loc; ob.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    ctx.sc.collection.objects.link(ob); return ob

def beam(ctx, name, parent, length, radius, col, strength):
    """Visible light cone (the reference style's flat beams): bright at the source, fading along its length and at its edges.
    Returns the socket that sets its strength, for keyframing (rule L6: every visible light source shows its beam or glow)."""
    k = 32; v = [(0, 0, 0)] + [(radius * math.cos(a / k * 2 * math.pi), radius * math.sin(a / k * 2 * math.pi), -length) for a in range(k)]
    f = [(0, 1 + a, 1 + (a + 1) % k) for a in range(k)]
    m, nt, out = _mat(name); N_ = nt.nodes; L = nt.links
    tc = N_.new('ShaderNodeTexCoord'); sep = N_.new('ShaderNodeSeparateXYZ'); pw = N_.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 1.8
    lw = N_.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.5; inv = N_.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1.0
    m1 = N_.new('ShaderNodeMath'); m1.operation = 'MULTIPLY'; m2 = N_.new('ShaderNodeMath'); m2.operation = 'MULTIPLY'; m2.inputs[1].default_value = strength
    em = N_.new('ShaderNodeEmission'); em.inputs['Color'].default_value = lin(col); tr = N_.new('ShaderNodeBsdfTransparent'); add = N_.new('ShaderNodeAddShader')
    L.new(tc.outputs['Generated'], sep.inputs[0]); L.new(sep.outputs['Z'], pw.inputs[0]); L.new(lw.outputs['Facing'], inv.inputs[1])
    L.new(pw.outputs[0], m1.inputs[0]); L.new(inv.outputs[0], m1.inputs[1]); L.new(m1.outputs[0], m2.inputs[0]); L.new(m2.outputs[0], em.inputs['Strength'])
    L.new(tr.outputs[0], add.inputs[0]); L.new(em.outputs[0], add.inputs[1]); L.new(add.outputs[0], out.inputs['Surface'])
    setp(m, 'surface_render_method', 'BLENDED'); m.use_backface_culling = False
    ob = mesh(ctx, name, v, f, [m], col='FX'); ob.parent = parent; ob.visible_shadow = False
    return m2.inputs[1]

def aim(obj, direction):
    """point a light / camera (their local -Z) along a world direction"""
    obj.rotation_euler = Vector(direction).normalized().to_track_quat('-Z', 'Y').to_euler()

# ---------------- characters on cards ----------------
def _card_mat(name, first_png, frames):
    m, nt, out = _mat(name); tex = nt.nodes.new('ShaderNodeTexImage'); img = bpy.data.images.load(first_png); tex.image = img; tex.extension = 'CLIP'
    if frames > 1:
        img.source = 'SEQUENCE'; tex.image_user.frame_duration = frames; tex.image_user.frame_start = 1; tex.image_user.frame_offset = 0; tex.image_user.use_auto_refresh = True
    em = nt.nodes.new('ShaderNodeEmission'); tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mix = nt.nodes.new('ShaderNodeMixShader')
    nt.links.new(tex.outputs['Color'], em.inputs['Color']); nt.links.new(tex.outputs['Alpha'], mix.inputs[0])
    nt.links.new(tr.outputs[0], mix.inputs[1]); nt.links.new(em.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], out.inputs['Surface'])
    setp(m, 'surface_render_method', 'DITHERED'); setp(m, 'use_transparent_shadow', True); return m

def _blob(ctx, name, parent, rx, ry, alpha):
    k = 24; v = [(0, 0, 0)] + [(math.cos(i / k * 2 * math.pi), math.sin(i / k * 2 * math.pi), 0) for i in range(k)]
    m, nt, out = _mat(name); N_ = nt.nodes
    tc = N_.new('ShaderNodeTexCoord'); gr = N_.new('ShaderNodeTexGradient'); gr.gradient_type = 'SPHERICAL'
    mul = N_.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = alpha
    bk = N_.new('ShaderNodeEmission'); bk.inputs['Color'].default_value = (0, 0, 0, 1); tr = N_.new('ShaderNodeBsdfTransparent'); mix = N_.new('ShaderNodeMixShader')
    nt.links.new(tc.outputs['Object'], gr.inputs['Vector']); nt.links.new(gr.outputs['Fac'], mul.inputs[0]); nt.links.new(mul.outputs[0], mix.inputs[0])
    nt.links.new(tr.outputs[0], mix.inputs[1]); nt.links.new(bk.outputs[0], mix.inputs[2]); nt.links.new(mix.outputs[0], out.inputs['Surface'])
    setp(m, 'surface_render_method', 'BLENDED')
    ob = mesh(ctx, name, v, [(0, 1 + i, 1 + (i + 1) % k) for i in range(k)], [m], col='FX'); ob.parent = parent; ob.location = (0, 0, 0.006); ob.scale = (rx, ry, 1); ob.visible_shadow = False
    return ob

def card(ctx, cid, ground_z=0.0, depth_y=None, shadow=True, z=None):
    """Put character `cid` on a card that follows its exported world path every frame.
    Body cards stand on the ground (z = ground_z) at world [x, y]; bust cards stand at height z (the bust's bottom edge).
    Returns the card's root empty (parent lights / beams to it)."""
    c = ctx.char(cid); w, h, (ax, ay), mpp = c['w'], c['h'], c['anchor'], c['mPerPx']
    W_, H_ = w * mpp, h * mpp,
    x0, x1, z0 = -ax * mpp, (w - ax) * mpp, -(h - ay) * mpp
    me = bpy.data.meshes.new(cid + '_card'); me.from_pydata([(x0, 0, z0), (x1, 0, z0), (x1, 0, z0 + h * mpp), (x0, 0, z0 + h * mpp)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(); [setattr(uv.data[i], 'uv', q) for i, q in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)])]
    me.materials.append(_card_mat(cid + '_mat', os.path.join(ctx.layers, cid, f'{cid}_0001.png'), ctx.N))
    ob = bpy.data.objects.new(cid + '_card', me); ctx.col('CARDS').objects.link(ob)
    root = bpy.data.objects.new(cid, None); ctx.sc.collection.objects.link(root); ob.parent = root
    if shadow and c['kind'] == 'body': _blob(ctx, cid + '_shadow', root, 0.5, 0.17, 0.6)
    for f in range(1, ctx.N + 1):
        wx, wy = c['world'][f - 1]
        root.location = (wx, wy if depth_y is None else depth_y, ground_z if z is None else z); root.keyframe_insert('location', frame=f)
    root['mpp'], root['ax'], root['ay'] = mpp, ax, ay
    return root

def hand_light(ctx, cid, root, energy, col='#eef3ff', size_deg=24, beam_len=5.5, beam_r=0.85, beam_amt=0.2, on=lambda t: 1.0):
    """A flashlight: spot light + visible beam that follow the hand position and direction exported by the rig every frame."""
    c = ctx.char(cid); mpp, ax, ay = c['mPerPx'], c['anchor'][0], c['anchor'][1]
    tl = light(ctx, cid + '_torch', 'SPOT', (0, 0, 0), (0, 0, 0), 0, col, size_deg=size_deg, blend=0.3, radius=0.03, volume=2.0)
    tl.parent = root; amt = beam(ctx, cid + '_torchbeam', tl, beam_len, beam_r, col, 0.0)
    last = None
    for f in range(1, ctx.N + 1):
        hp, hd = c['hand'][f - 1] or last and last[0], c['handDir'][f - 1] or last and last[1]
        if not hp: continue
        last = (hp, hd)
        tl.location = ((hp[0] - ax) * mpp, -0.04, (ay - hp[1]) * mpp); tl.keyframe_insert('location', frame=f)
        aim(tl, (hd[0], 0.18, -hd[1])); tl.keyframe_insert('rotation_euler', frame=f)   # a little toward the set (into +y)
        k = on(ctx.t(f)); tl.data.energy = energy * k; tl.data.keyframe_insert('energy', frame=f)
        amt.default_value = beam_amt * k; amt.keyframe_insert('default_value', frame=f)
    return tl

# ---------------- camera ----------------
def camera(ctx, lens=32, fstop=2.4, focus=None, tilt_deg=93.0):
    cd = bpy.data.cameras.new('cam'); cd.lens = lens; cam = bpy.data.objects.new('cam', cd); ctx.sc.collection.objects.link(cam); ctx.sc.camera = cam
    cam.rotation_euler = (math.radians(tilt_deg), 0, 0)
    if focus is not None: setp(cd.dof, 'use_dof', True); cd.dof.focus_object = focus; cd.dof.aperture_fstop = fstop
    return cam

def key_each_frame(ctx, fn):
    """fn(frame, t) sets values and inserts keyframes; called for every frame (exact, no interpolation surprises)."""
    for f in range(1, ctx.N + 1): fn(f, ctx.t(f))

# ---------------- render ----------------
def render(ctx, out, stills=None, frames=None):
    os.makedirs(out, exist_ok=True); sc = ctx.sc
    if stills:
        for f in stills:
            sc.frame_set(f); sc.render.filepath = os.path.join(out, f'still_{f:04d}.png'); bpy.ops.render.render(write_still=True)
    else:
        a, b = frames or (1, ctx.N); sc.frame_start, sc.frame_end = a, b; sc.render.filepath = os.path.join(out, 'f_'); bpy.ops.render.render(animation=True)
