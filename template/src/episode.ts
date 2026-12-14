import type React from 'react';
import type { LookName } from './look';

// Contract every episode folder (src/episodes/<episode>/index.ts) exports as `episode`.
// The folder name must equal video.json "episode" so the Python tools find cues.json / rms.json / data.ts.
export type Cap = { s: number; e: number; t: string; who?: string };
export type SceneTag = { s: number; e: number; tag: string };
export type Transition = { t: number; kind: 'whip' | 'dip' | 'flash' | 'shatter'; dir?: 1 | -1; half?: number; color?: string };
export type SceneProps = { t0: number; dur: number; previewFrame?: number };
export type SceneEntry = { s: number; e: number; C: React.FC<SceneProps> };

export type Episode = {
  id: string; // folder name == video.json "episode"
  title: string;
  width: number; // 1080x1920 for 9:16, 1920x1080 for 16:9
  height: number;
  total: number; // seconds
  look: LookName; // finish/ink/grade preset (src/look.tsx)
  scenes: SceneEntry[];
  caps: Cap[];
  tags: SceneTag[];
  transitions: Transition[];
  CharacterSheet: React.FC;
  ContactSheet: React.FC;
  extras?: { id: string; component: React.FC; frames: number; width: number; height: number }[];
};
