import type { Episode } from '../episode';
import { episode as woodcutter } from './woodcutter';
import { episode as ep01_kratos } from './ep01_kratos';
import { episode as leon_kennedy } from './leon_kennedy';

export const EPISODES: Episode[] = [woodcutter, ep01_kratos, leon_kennedy];

// The episode rendered by the plain `StoryVideo` / `CharacterSheet` / `ContactSheet` composition ids
// (the ids used in docs and AGENTS.md). Every episode is also registered under `<id>-Story`, `<id>-CharacterSheet`, …
export const ACTIVE_EPISODE = 'leon_kennedy';
export const ACTIVE: Episode = EPISODES.find((e) => e.id === ACTIVE_EPISODE) ?? EPISODES[0];
