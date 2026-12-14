// Transitions derived from each shot's `tr` (INTO that shot). Hard cuts are real cuts: no overlay.
import type { Transition } from '../../episode';
import { ALL_SHOTS } from './scenes';

export const TRANSITIONS: Transition[] = ALL_SHOTS.flatMap((sh) => {
  const tr = sh.tr;
  if (!tr || tr.kind === 'cut') return [];
  return [{ t: sh.s, kind: tr.kind, dir: tr.dir, half: tr.half, color: tr.color } as Transition];
});
