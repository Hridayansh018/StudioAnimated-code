# s02_close: close-up by the lamp, same set. Real depth of field turns the lit shop windows and the lamp into bokeh.
# The bust card stands where he stopped in s01, the lit FEED & SEED window glows behind his shoulder (screen direction kept, A11).
from sets import street

def build(ctx, L):
    L.setup(ctx, world='#0a0e17', haze=0.006)
    st = street.build(ctx, L, lamp_x=6.0)
    eli = L.card(ctx, 'eli', z=1.22, shadow=False)      # bust bottom edge at 1.22 m: head centre ~1.63 m
    cam = L.camera(ctx, lens=50, fstop=1.8, focus=eli, tilt_deg=90.5)
    def keys(f, t):
        push = L.io2(t / 6)
        jolt = 0.012 * max(0.0, 1 - abs(t - 1.35) / 0.18)  # small camera jolt when he sees it (A12: camera reacts to story beats)
        cam.location = (5.12 - 0.05 * push, 4.9 - 1.42 + 0.12 * push, 1.6 + jolt); cam.keyframe_insert('location', frame=f)
        st['lamp'].data.energy = 3600 * street.flicker(t); st['lamp'].data.keyframe_insert('energy', frame=f)
        st['lamp_beam'].default_value = 0.2 * street.flicker(t); st['lamp_beam'].keyframe_insert('default_value', frame=f)
    L.key_each_frame(ctx, keys)
