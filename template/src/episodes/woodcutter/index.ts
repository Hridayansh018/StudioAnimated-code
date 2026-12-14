import type { Episode } from '../../episode';
import { CAPS, SCENE_TAGS, TOTAL, TRANSITIONS } from './data';
import { SCENES } from './scenes';
import { CharacterSheet, ContactSheet } from './sheets';

export const episode: Episode = {
  id: 'woodcutter',
  title: 'The Honest Woodcutter',
  width: 1080,
  height: 1920,
  total: TOTAL,
  look: 'classic', // keeps the original render's look exactly
  scenes: SCENES,
  caps: CAPS,
  tags: SCENE_TAGS,
  transitions: TRANSITIONS,
  CharacterSheet,
  ContactSheet,
};
