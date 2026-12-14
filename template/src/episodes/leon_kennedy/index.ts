import type { Episode } from '../../episode';
import { CAPS, SCENE_TAGS, TOTAL } from './data';
import { SCENES } from './scenes';
import { TRANSITIONS } from './transitions';
import { CharacterSheet, ContactSheet, EMOTION_SHEETS, FaceShapeSheet, LeonCanonFacesSheet } from './sheets';
import { CTR_THUMBS } from './ctr_thumbs';
import { CTR_THUMBS_PACK2 } from './ctr_thumbs_pack2';
import { MoveLab } from './movelab';

export const episode: Episode = {
  id: 'leon_kennedy',
  title: 'What If You Woke Up as Leon Kennedy? | Resident Evil',
  width: 1920,
  height: 1080,
  total: TOTAL,
  look: 'storybook',
  scenes: SCENES,
  caps: [],
  tags: [],
  transitions: TRANSITIONS,
  CharacterSheet,
  ContactSheet,
  extras: [
    { id: 'MoveLab', component: MoveLab, frames: 1, width: 1920, height: 760 },
    { id: 'FaceShapeSheet', component: FaceShapeSheet, frames: 1, width: 1920, height: 1080 },
    { id: 'LeonCanonFacesSheet', component: LeonCanonFacesSheet, frames: 1, width: 1920, height: 1080 },
    ...EMOTION_SHEETS.map((e) => ({ ...e, frames: 1, width: 1920, height: 1080 })),
    ...CTR_THUMBS.map((t) => ({ ...t, frames: 1, width: 1280, height: 720 })),
    ...CTR_THUMBS_PACK2.map((t) => ({ ...t, frames: 1, width: 1280, height: 720 })),
  ],
};

// CAPS / SCENE_TAGS stay empty on purpose (16:9 long-form, no burned captions or chapter tags).
export { CAPS, SCENE_TAGS };
