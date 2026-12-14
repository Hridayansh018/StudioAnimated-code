import type { ActorDef, CamKey } from './direct';
import type { FxEvent, Choreo } from '../../action';
import type { GowNpcId } from './gow_figures';

export type Era = 'youth' | 'captain' | 'greek' | 'norse';
export const K = (id: string, era: Era, x: number, o: Partial<ActorDef> = {}): ActorDef => ({ id, rig: 'kratos', era, x, ...o });
export const N = (id: string, rig: GowNpcId, x: number, o: Partial<ActorDef> = {}): ActorDef => ({ id, rig, x, ...o });

/** slow push (or pull) on a fixed point */
export const push = (x: number, y: number, z0: number, z1: number, dur: number): CamKey[] => [{ t: 0, x, y, z: z0 }, { t: dur, x, y, z: z1, e: 'lin' }];
export const still = (x = 960, y = 540, z = 1): CamKey[] => [{ t: 0, x, y, z }];
/** camera glide from one framing to another between t0 and t1 */
export const glide = (a: [number, number, number], b: [number, number, number], t0: number, t1: number): CamKey[] => [
  { t: 0, x: a[0], y: a[1], z: a[2] },
  { t: t0, x: a[0], y: a[1], z: a[2] },
  { t: t1, x: b[0], y: b[1], z: b[2], e: 'io' },
];
/** a rank of identical soldiers */
export const rank = (prefix: string, rig: GowNpcId, xs: number[], o: Partial<ActorDef> = {}): ActorDef[] => xs.map((x, i) => ({ id: `${prefix}${i}`, rig, x, seed: i + 1, ...o }));
export const GY = 1000;
export const faceY = (ground: number, scale: number, k = 190) => ground - k * scale;
/** camera heartbeat pulses at the given local times */
export const pulses = (times: number[], power = 0.8): FxEvent[] => times.map((t) => ({ t, kind: 'punch' as const, power }));
/** evenly spaced heartbeat pulses */
export const heartbeat = (from: number, to: number, every = 0.83, power = 0.7): FxEvent[] => {
  const out: FxEvent[] = [];
  for (let t = from; t < to; t += every) out.push({ t, kind: 'punch', power });
  return out;
};

/** a chain of strikes: each entry is played `dt` seconds after the previous one started */
export type Ex = { by: string; to: string; move: string; react: string; dt: number; power?: number; style?: 'blade' | 'blunt' | 'magic'; sfx?: string };
export const exchange = (c: Choreo, t0: number, seq: Ex[]): number => {
  let t = t0;
  for (const e of seq) {
    c.strike(e.by, e.to, t, e.move, e.react, { power: e.power ?? 2, style: e.style ?? 'blade', sfx: e.sfx });
    t += e.dt;
  }
  return t;
};
