import type { Cap, SceneTag } from '../../episode';
import s01 from './timing_s01.json';
import s02 from './timing_s02.json';
import s03 from './timing_s03.json';
import s04 from './timing_s04.json';
import s05 from './timing_s05.json';
import s06 from './timing_s06.json';
import s07 from './timing_s07.json';
import s08 from './timing_s08.json';
import s09 from './timing_s09.json';

export const TOTAL = 1175.0;

const ACCENT: Record<string, string[]> = {
  s01: ['ash', 'chains', 'curse', 'Sparta', 'Zeus', 'Callisto', 'Deimos', 'crimson birthmark', 'oracle', 'Ares', 'Athena', 'right eye', 'left eye', 'two vows', 'mercy'],
  s02: ['Sparta', 'Lysandra', 'Calliope', 'Barbarian', 'Ares', 'Blades of Chaos', 'chains', 'temple', 'oracle', 'ash-white'],
  s03: ['nightmares', 'Olympus', 'Hydra', 'Athena', 'Cronos', 'Pandora', 'Hades', 'Ares', 'forgiven', 'God of War'],
  s04: ['Spartan', 'Rhodes', 'Zeus', 'Blade of Olympus', 'Gaia', 'Sisters of Fate', 'Threads of Time', 'Athena', 'father', 'Titans'],
  s05: ['Olympus', 'River Styx', 'Athena', 'Blades of Exile', 'Poseidon', 'Hades', 'Helios', 'Cronos', 'Pandora', 'Hope', 'Zeus'],
  s06: ['Midgard', 'Blades of Chaos', 'Faye', 'Leviathan Axe', 'Atreus', 'ashes', 'Baldur', 'Spartan rage'],
  s07: ['Mimir', 'Atreus', 'Freya', 'Helheim', 'Athena', 'Blades of Chaos', 'god', 'Baldur', 'Jötunheim', 'Loki'],
  s08: ['Fimbulwinter', 'Thor', 'Mjölnir', 'Odin', 'Heimdall', 'Draupnir Spear', 'Brok', 'Gjallarhorn', 'Asgard'],
  s09: ['Valhalla', 'Mimir', 'Spartan', 'Athens', 'Ghost of Sparta', 'Ares', 'Hope', 'God of Hope'],
};

const accent = (t: string, words: string[]) =>
  words.reduce((acc, w) => acc.replace(new RegExp(`\\b(${w.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')})\\b`), '{$1}'), t);

const wrap = (t: string) => {
  const words = t.split(' ');
  if (words.length < 8) return t;
  const mid = Math.ceil(words.length / 2);
  return `${words.slice(0, mid).join(' ')}\n${words.slice(mid).join(' ')}`;
};

const fromTiming = (doc: { chunks: { s: number; e: number; t: string }[] }, key: string): Cap[] =>
  doc.chunks.map((c) => ({
    s: c.s,
    e: Math.max(c.s + 0.6, c.e - 0.05),
    t: wrap(c.t)
      .split('\n')
      .map((line) => accent(line, ACCENT[key] ?? []))
      .join('\n'),
  }));

export const CAPS: Cap[] = [
  ...fromTiming(s01, 's01'),
  ...fromTiming(s02, 's02'),
  ...fromTiming(s03, 's03'),
  ...fromTiming(s04, 's04'),
  ...fromTiming(s05, 's05'),
  ...fromTiming(s06, 's06'),
  ...fromTiming(s07, 's07'),
  ...fromTiming(s08, 's08'),
  ...fromTiming(s09, 's09'),
];

export const SCENE_TAGS: SceneTag[] = [
  { s: 0, e: 138.7, tag: 'I · The Ashes and the Cradle' },
  { s: 138.7, e: 272.2, tag: 'II · The Oath of Blood' },
  { s: 272.2, e: 406.0, tag: 'III · Ten Years a Slave, One Night a God' },
  { s: 406.0, e: 535.1, tag: 'IV · Betrayal on Olympus' },
  { s: 535.1, e: 664.6, tag: 'V · The Fall of Olympus & Hope' },
  { s: 664.6, e: 785.8, tag: 'VI · Ghosts in the Snow' },
  { s: 785.8, e: 918.7, tag: 'VII · The Truth and the Ashes' },
  { s: 918.7, e: 1051.1, tag: 'VIII · Fimbulwinter, Draupnir & Ragnarök' },
  { s: 1051.1, e: 1175.0, tag: 'IX · Valhalla — The God of Hope' },
];
