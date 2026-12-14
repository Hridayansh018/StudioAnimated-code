import type { ActorDef, CamKey } from './direct';
import type { FxEvent } from '../../action';
import { FPS } from '../../theme';
import { acting, pose, type Emotion, type FaceKey, type FaceStyle } from '../../acting';
import { faceStyleOf, type CwiId } from './leon_figures';

export const L = (stage: string, x: number, o: Partial<ActorDef> = {}): ActorDef => ({ id: 'leon', rig: 'leon', stage, x, ...o });
export const C = (id: string, rig: CwiId, stage: string, x: number, o: Partial<ActorDef> = {}): ActorDef => ({ id, rig, stage, x, ...o });

export const fr = (sec: number): number => Math.round(sec * FPS);

/** Expression track bound to a canon character's FaceStyle (cast_bible.md). */
export const face = (id: CwiId, stage: string | undefined, keys: FaceKey[], seed = 1, style?: FaceStyle) =>
  acting(keys, { ...faceStyleOf(id, stage), ...style }, { seed });

/** Fixed canon expression for inserts, polaroids and SplitCompare panels. */
export const staticFace = (id: CwiId, stage: string | undefined, emo: Emotion, k = 1, seed = 1) =>
  pose(emo, faceStyleOf(id, stage), k, seed);

export const push = (x: number, y: number, z0: number, z1: number, dur: number): CamKey[] => [
  { t: 0, x, y, z: z0 },
  { t: dur, x, y, z: z1, e: 'lin' },
];

export const still = (x = 960, y = 540, z = 1): CamKey[] => [{ t: 0, x, y, z }];

export const glide = (a: [number, number, number], b: [number, number, number], t0: number, t1: number): CamKey[] => [
  { t: 0, x: a[0], y: a[1], z: a[2] },
  { t: t0, x: a[0], y: a[1], z: a[2] },
  { t: t1, x: b[0], y: b[1], z: b[2], e: 'io' },
];

export const heartbeat = (from: number, to: number, every = 0.8, power = 0.85): FxEvent[] => {
  const out: FxEvent[] = [];
  for (let t = from; t < to; t += every) out.push({ t, kind: 'punch', power });
  return out;
};
