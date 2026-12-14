import type { Episode } from '../../episode';
import { CAPS, SCENE_TAGS, TOTAL } from './data';
import { SCENES } from './scenes';
import { TRANSITIONS } from './transitions';
import { CharacterSheet, ContactSheet } from './sheets';
import { TimeSkipDemo, TIMESKIP_DEMO_FRAMES } from './demos';
import { MoveLab } from './movelab';

export const episode: Episode = {
  id: 'ep01_kratos',
  title: 'What Surviving as Kratos Actually Feels Like',
  width: 1920,
  height: 1080,
  total: TOTAL,
  look: 'storybook',
  scenes: SCENES,
  caps: CAPS,
  tags: SCENE_TAGS,
  transitions: TRANSITIONS,
  CharacterSheet,
  ContactSheet,
  extras: [
    { id: 'TimeSkipDemo', component: TimeSkipDemo, frames: TIMESKIP_DEMO_FRAMES, width: 1920, height: 1080 },
    { id: 'MoveLab', component: MoveLab, frames: 1, width: 1920, height: 760 },
  ],
};
