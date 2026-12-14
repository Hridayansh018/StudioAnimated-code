export const TOTAL = 54.0;

import type { Cap, Transition } from '../../episode';

export const CAPS: Cap[] = [
  { s: 0.6, e: 4.4, t: 'Deep in the mist-covered woods,\nan {honest woodcutter} worked from dawn.' },
  { s: 4.8, e: 7.8, t: 'One worn {iron axe} was all he had\nto keep his family alive.' },
  { s: 8.3, e: 11.4, t: 'Until one wet swing {slipped}—\nand sent it plunging into the abyss!' },
  { s: 11.8, e: 15.6, t: 'Swallowed by dark, rushing currents...\nhis only lifeline was {gone}.' },
  { s: 16.2, e: 19.8, t: 'Crushed by despair, he sank to his knees\nby the cold riverbank.', who: 'Woodcutter' },
  { s: 20.2, e: 24.5, t: '“Without my blade...\nhow will my family survive?”', who: 'Woodcutter' },
  { s: 25.2, e: 28.6, t: 'Then the dark waters {ignited}—\nand the Spirit of the River rose!' },
  { s: 29.0, e: 33.2, t: '“Rise, mortal. Is this gleaming\n{Golden Axe} the one you lost?”', who: 'River Spirit' },
  { s: 33.8, e: 37.0, t: '“No, Great Spirit. That treasure\nis far too rich to be mine.”', who: 'Woodcutter' },
  { s: 37.6, e: 41.5, t: 'She raised a razor-sharp {Silver Axe}.\n“Then surely this blade is yours?”', who: 'River Spirit' },
  { s: 42.0, e: 45.5, t: '“No... mine was only simple,\nweathered {iron}.”', who: 'Woodcutter' },
  { s: 46.2, e: 50.0, t: 'Moved by his unbreakable truth,\nshe bestowed {all three axes}!' },
  { s: 50.4, e: 53.7, t: '{Honesty} shines brighter\nthan gold or silver.' },
];

export const SCENE_TAGS: { s: number; e: number; tag: string }[] = [
  { s: 0.0, e: 8.0, tag: 'Chapter I • The Woods' },
  { s: 8.0, e: 16.0, tag: 'Chapter II • The Slip' },
  { s: 16.0, e: 25.0, tag: 'Chapter III • Despair' },
  { s: 25.0, e: 37.0, tag: 'Chapter IV • The Spirit' },
  { s: 37.0, e: 46.0, tag: 'Chapter V • The Test' },
  { s: 46.0, e: 54.0, tag: 'Finale • The Reward' },
];

// Cut transitions between scenes (drawn by TransitionLayer). Times are the scene cut in seconds.
export const TRANSITIONS: Transition[] = [
  { t: 8.0, kind: 'whip', dir: 1 }, // woods -> the slip: kinetic
  { t: 16.0, kind: 'dip', half: 10 }, // loss -> despair: heavy, slow
  { t: 25.0, kind: 'flash', color: '#e0fbff' }, // despair -> spirit ignites
  { t: 37.0, kind: 'whip', dir: -1 }, // gold offer -> silver test
  { t: 46.0, kind: 'flash', color: '#fff3c4' }, // truth -> golden reward
];
