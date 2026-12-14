# s01_street: wide shot (7 s). Eli walks the far sidewalk with his flashlight, passes behind the hydrant, stops under the lamp, looks back.
# Camera: low (1.25 m), slight upward tilt, tracks him with lag, slow push. Figure ~30% of frame height (rule A5).
from sets import street

def build(ctx, L):
    L.setup(ctx, world='#0a0e17', haze=0.008)
    st = street.build(ctx, L, lamp_x=6.0)
    eli = L.card(ctx, 'eli')
    L.hand_light(ctx, 'eli', eli, 700, beam_len=5.0, beam_r=0.8, beam_amt=0.2)
    cam = L.camera(ctx, lens=32, fstop=2.8, focus=eli, tilt_deg=93.0)
    ex = [p[0] for p in ctx.char('eli')['world']]
    def keys(f, t):
        lag = ex[max(0, f - 1 - 8)]                       # camera follows 8 frames behind him: weight, not a locked rig
        cam.location = (lag * 0.75 + 0.9, -4.6 + 0.4 * L.io2(t / 7), 1.25); cam.keyframe_insert('location', frame=f)
        st['lamp'].data.energy = 3600 * street.flicker(t); st['lamp'].data.keyframe_insert('energy', frame=f)
        st['lamp_beam'].default_value = 0.2 * street.flicker(t); st['lamp_beam'].keyframe_insert('default_value', frame=f)
    L.key_each_frame(ctx, keys)
