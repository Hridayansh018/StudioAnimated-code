# Build and render one shot:  blender -b --factory-startup -P blender/run_shot.py -- --shot s01_street --out build/shots/s01_street
#   options: --pct 100  --samples 32  --stills 1,90,180  --frames 1-180  --save build/shots/s01_street.blend
import bpy, importlib, json, os, sys
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(k, d=None): return argv[argv.index('--' + k) + 1] if '--' + k in argv else d
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import lib25d as L

epi = json.load(open(os.path.join(ROOT, 'episode.json')))
shot = next(s for s in epi['shots'] if s['id'] == arg('shot'))
ctx = L.Ctx(ROOT, shot, epi['fps'], int(arg('pct', 100)), int(arg('samples', 32)))
importlib.import_module('shots.' + shot['id']).build(ctx, L)
if arg('save'): bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(arg('save')))
stills = [int(s) for s in arg('stills').split(',')] if arg('stills') else None
frames = tuple(int(v) for v in arg('frames').split('-')) if arg('frames') else None
L.render(ctx, os.path.abspath(arg('out', os.path.join(ROOT, 'build', 'shots', shot['id']))), stills, frames)
print('DONE', shot['id'])
