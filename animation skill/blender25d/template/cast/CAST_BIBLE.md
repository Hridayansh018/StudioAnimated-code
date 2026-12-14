# Cast bible (canon for this project)

This file is the single source of truth for how every character looks. Rigs (`rig/08_cast.js`), sheets and shots must match it exactly.
Every character here is a Loreline design. When a story is inspired by an outside source, write our own design for the role
(our face, hair, outfit, palette and emblems), never a copy of a studio's character design (rule C2).
Fill every field; `python -I tools/make.py check` fails while any placeholder field is left.

---

## ELI NAVARRO (example, original)

| Field | Value |
|---|---|
| Role / story function | Rookie deputy of a small mountain town; lead |
| Age, build, height | 24; lean, athletic; **1.80 m** (heightScale 1.00 = reference height) |
| Silhouette hook (readable at 30 px tall) | Textured black crop pushed up, turned-up jacket collar, flashlight |
| Face shape | Long, widest at the cheekbones, straight jaw, squared chin |
| Skin | base `#c48d68`, mid `#a9714f`, shadow `#8c5a43`, rim `#f2cfae` |
| Eyes | dark brown `#4c2f1f`, hooded almond, heavy upper lid |
| Brows | thick, low, `#1f1819` |
| Hair | black `#2b2425` / shadow `#171314` / sheen `#6e6872`; short faded sides, volume on top, two short locks fall to **his right** |
| Facial hair | light stubble `#2b2224` on jaw and upper lip |
| Marks (side matters) | old scar through **his LEFT eyebrow** (screen right when he faces camera) |
| Outfit | olive field jacket `#3b4636` (collar up), grey tee `#40444c`, charcoal trousers `#2c3038`, brown boots `#5a3f2c` |
| Emblems / props | round town patch (pine + star) on **his LEFT shoulder**; radio mic clipped to the left collar; flashlight in the left hand |
| Line colour | `#150e0f` |
| Default expression | neutral, a little wary; brows low |
| Expression range / limits | full 19; never cartoon-silly (no tongue-out, no anime sweat drops) |
| Voice / manner | quiet, clipped; speaks in short lines |
| Never | clean-shaven; scar on the right; patch on the right; hair parted on the left |

---

## Template (copy for each character)

| Field | Value |
|---|---|
| Role / story function | TODO |
| Age, build, height | TODO (height in metres; heightScale relative to the lead) |
| Silhouette hook | TODO |
| Face shape | TODO |
| Skin | TODO base / mid / shadow / rim hex |
| Eyes | TODO colour hex, shape |
| Brows | TODO |
| Hair | TODO base / shadow / sheen hex, cut, which side it falls to |
| Facial hair | TODO or none |
| Marks (side matters) | TODO scars, tattoos, moles: state the character's left/right |
| Outfit | TODO every garment with hex |
| Emblems / props | TODO with side |
| Line colour | TODO |
| Default expression | TODO |
| Expression range / limits | TODO |
| Voice / manner | TODO |
| Never | TODO the off-model mistakes to block |
