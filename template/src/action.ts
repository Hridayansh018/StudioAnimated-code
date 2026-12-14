// Action engine: keyframed joint poses, facing, grounded locomotion, strikes with wind-up / contact / hold /
// recovery, reactions (stagger, knock-back, fall, get-up), and a small choreography builder.
//
// Everything is a pure function of time, so any frame renders the same way (Remotion-safe).
//
// Conventions (rig units, facing RIGHT, strike hand = the character's right arm):
//   arm / leg angles are ABSOLUTE degrees per segment: 0 = hanging straight down, +90 = pointing toward the
//   facing direction horizontally, +180 = straight up, 200+ = up and back (so a swing from 215 -> 95 passes
//   overhead). Weapon rotation `wr`: blade direction = (sin wr, -cos wr): 0 up, 90 forward, 180 down.
//   Facing LEFT mirrors the pose: arms and legs swap sides and every angle is negated.
import { FPS } from './theme';

export type Ease = 'lin' | 'in' | 'out' | 'io' | 'snap' | 'back';
export const EASE: Record<Ease, (t: number) => number> = {
  lin: (t) => t,
  in: (t) => t * t * t,
  out: (t) => 1 - Math.pow(1 - t, 3),
  io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  snap: (t) => 1 - Math.pow(1 - t, 5),
  back: (t) => 1 + 2.4 * Math.pow(t - 1, 3) + 1.4 * Math.pow(t - 1, 2),
};
export const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type Joints = {
  rU: number; rF: number; lU: number; lF: number; // arms: upper / forearm, right & left
  rT: number; rS: number; lT: number; lS: number; // legs: thigh / shin, right & left
  lean: number; // torso lean about the pelvis (+ = toward facing-right)
  head: number; // extra head tilt
  wr?: number; // weapon rotation in the right hand (undefined = carry angle)
  lwr?: number; // weapon rotation in the left hand
};
export type Pose = Partial<Joints>;
export const REST: Joints = { rU: -11, rF: 4, lU: 13, lF: -2, rT: -3, rS: 1, lT: 13, lS: -3, lean: -1.5, head: 0 };
const NUM = ['rU', 'rF', 'lU', 'lF', 'rT', 'rS', 'lT', 'lS', 'lean', 'head'] as const;

export const lerpJ = (a: Joints, b: Joints, t: number, carry = 0): Joints => {
  const o = {} as Joints;
  for (const k of NUM) o[k] = lerp(a[k], b[k], t);
  o.wr = lerp(a.wr ?? carry, b.wr ?? carry, t);
  o.lwr = lerp(a.lwr ?? carry, b.lwr ?? carry, t);
  return o;
};
/** Mirror image of a pose (character faces the other way): arms/legs swap sides, angles negate. */
export const mirrorJ = (j: Joints): Joints => ({
  rU: -j.lU, rF: -j.lF, lU: -j.rU, lF: -j.rF,
  rT: -j.lT, rS: -j.lS, lT: -j.rT, lS: -j.rS,
  lean: -j.lean, head: -j.head,
  wr: j.lwr === undefined ? undefined : -j.lwr,
  lwr: j.wr === undefined ? undefined : -j.wr,
});

// ── keyframes ───────────────────────────────────────────────────────────────
export type Key = { f: number; p: Pose; e?: Ease };
export type RootKey = { f: number; x?: number; lift?: number; tilt?: number; e?: Ease };
type EKey = { f: number; j: Joints; e: Ease };

export const expandKeys = (keys: Key[], base: Joints = REST): EKey[] => {
  let cur: Joints = base;
  return keys.map((k) => {
    cur = { ...cur, ...k.p } as Joints;
    return { f: k.f, j: cur, e: k.e ?? 'io' };
  });
};
export const sampleKeys = (ek: EKey[], f: number, carry = 0): Joints => {
  if (f <= ek[0].f) return ek[0].j;
  for (let i = 1; i < ek.length; i++) {
    if (f <= ek[i].f) {
      const a = ek[i - 1];
      const b = ek[i];
      return lerpJ(a.j, b.j, EASE[b.e]((f - a.f) / Math.max(1e-6, b.f - a.f)), carry);
    }
  }
  return ek[ek.length - 1].j;
};
type Root = { x: number; lift: number; tilt: number };
export const sampleRoot = (rk: RootKey[] | undefined, f: number): Root => {
  const out: Root = { x: 0, lift: 0, tilt: 0 };
  if (!rk || !rk.length) return out;
  let prev: Root = { x: 0, lift: 0, tilt: 0 };
  let prevF = 0;
  for (const k of rk) {
    const cur: Root = { x: k.x ?? prev.x, lift: k.lift ?? prev.lift, tilt: k.tilt ?? prev.tilt };
    if (f <= k.f) {
      const t = EASE[k.e ?? 'io'](clamp01((f - prevF) / Math.max(1e-6, k.f - prevF)));
      return { x: lerp(prev.x, cur.x, t), lift: lerp(prev.lift, cur.lift, t), tilt: lerp(prev.tilt, cur.tilt, t) };
    }
    prev = cur;
    prevF = k.f;
  }
  return prev;
};

// ── moves ───────────────────────────────────────────────────────────────────
export type Expr = {
  brow?: 'neutral' | 'furrowed' | 'worried' | 'arched';
  mouth?: 'stoic' | 'gasp' | 'frown' | 'smile' | 'snarl' | 'talk';
};
export type Move = {
  id: string;
  kind: 'attack' | 'react' | 'emote';
  dur: number; // frames
  keys: Key[];
  root?: RootKey[]; // reactions: x is px (scale 1) toward BEHIND the actor; lift/tilt in rig units / degrees
  contact?: number; // frame of impact
  lunge?: [number, number, number]; // [fromFrame, toFrame, px (scale 1)] forward travel; ~35% is kept, the rest is stepped back
  expr?: Expr;
  dust?: number; // frame the body hits the ground (spawns dust)
};
let _ek = new WeakMap<Move, EKey[]>();
export const moveKeys = (m: Move) => {
  let e = _ek.get(m);
  if (!e) {
    e = expandKeys(m.keys);
    _ek.set(m, e);
  }
  return e;
};

// ── beats / actors ──────────────────────────────────────────────────────────
export type Stance = 'rest' | 'guard';
export type Beat =
  | { at: number; do: 'stand'; x?: number; face?: 1 | -1; stance?: Stance; pose?: Pose; expr?: Expr; lift?: number; still?: boolean }
  | { at: number; do: 'walk' | 'run'; to: number; dur: number; face?: 1 | -1; expr?: Expr }
  | { at: number; do: 'move'; move: string; face?: 1 | -1; speed?: number; expr?: Expr }
  | { at: number; do: 'react'; move: string; power?: number; expr?: Expr }
  | { at: number; do: 'pose'; pose: Pose; dur?: number; to?: number; x?: number; face?: 1 | -1; expr?: Expr; ease?: Ease; tilt?: number; tiltTo?: number; lift?: number; liftTo?: number };

export type ActorSpec = {
  id: string;
  scale: number;
  x: number;
  face: 1 | -1;
  carry: number; // default weapon rotation while not attacking (deg)
  beats: Beat[];
};
type Seg = {
  start: number; end: number; kind: Beat['do'];
  x0: number; x1: number; face: 1 | -1; dist0: number; dist1: number;
  beat: Beat; move?: Move; power: number;
  fromJ?: Joints; fromLift?: number; fromTilt?: number;
};
export type Compiled = { spec: ActorSpec; segs: Seg[]; moves: Record<string, Move> };
export type ActorState = {
  x: number; lift: number; tilt: number; face: 1 | -1; j: Joints; expr: Expr;
  kind: Beat['do']; moving: number; speed: number; move?: string; moveF: number;
};

export const compileActor = (spec: ActorSpec, moves: Record<string, Move>): Compiled => {
  const beats = [...spec.beats].sort((a, b) => a.at - b.at);
  if (!beats.length || beats[0].at > 0) beats.unshift({ at: 0, do: 'stand' });
  const segs: Seg[] = [];
  let x = spec.x;
  let face = spec.face;
  let dist = 0;
  const tmp: Compiled = { spec, segs, moves };
  beats.forEach((b, i) => {
    const nextAt = i + 1 < beats.length ? beats[i + 1].at : Infinity;
    const start = b.at;
    // a beat that starts before the previous one finished cuts it short: continue from where the body actually is
    const prevSeg = segs[segs.length - 1];
    if (prevSeg && start < prevSeg.end - 1e-6) {
      const px = sampleSeg(tmp, prevSeg, start, spec.carry).x;
      prevSeg.end = start;
      prevSeg.x1 = px;
      prevSeg.dist1 = prevSeg.dist0 + Math.abs(px - prevSeg.x0);
      x = px;
      dist = prevSeg.dist1;
    }
    let end = nextAt;
    let x1 = x;
    let mv: Move | undefined;
    let power = 1;
    const bx = (b as { x?: number }).x;
    const x0 = bx !== undefined && (b.do === 'stand' || b.do === 'pose') ? bx : x;
    if ('face' in b && b.face) face = b.face;
    if (b.do === 'walk' || b.do === 'run') {
      end = start + b.dur;
      x1 = b.to;
      if (!b.face) face = b.to >= x0 ? 1 : -1;
    } else if (b.do === 'move') {
      mv = moves[b.move];
      if (!mv) throw new Error(`unknown move '${b.move}'`);
      end = start + mv.dur / FPS / (b.speed ?? 1);
      if (mv.lunge) x1 = x0 + face * mv.lunge[2] * spec.scale * 0.35;
    } else if (b.do === 'react') {
      mv = moves[b.move];
      if (!mv) throw new Error(`unknown move '${b.move}'`);
      power = b.power ?? 1;
      end = start + mv.dur / FPS;
      const rx = mv.root ? sampleRoot(mv.root, mv.dur).x : 0;
      x1 = x0 - face * rx * spec.scale * power;
    } else if (b.do === 'pose') {
      if (b.dur !== undefined) end = start + b.dur;
      if (b.to !== undefined) x1 = b.to;
    }
    let fromJ: Joints | undefined;
    let fromLift: number | undefined;
    let fromTilt: number | undefined;
    if (prevSeg) {
      const ps = sampleSeg(tmp, prevSeg, Math.min(prevSeg.end, start), spec.carry);
      fromJ = prevSeg.face === face ? ps.j : mirrorJ(ps.j);
      fromLift = ps.lift;
      fromTilt = ps.tilt;
    }
    const d0 = dist;
    dist += Math.abs(x1 - x0);
    segs.push({ start, end, kind: b.do, x0, x1, face, dist0: d0, dist1: dist, beat: b, move: mv, power, fromJ, fromLift, fromTilt });
    x = x1;
  });
  return { spec, segs, moves };
};

const IDLE = (t: number, seed: number): Pose => ({
  lean: Math.sin(t * 1.4 + seed) * 0.9,
  rU: Math.sin(t * 1.7 + seed) * 1.6,
  lU: Math.sin(t * 1.5 + 1 + seed) * 1.6,
  head: Math.sin(t * 0.9 + seed) * 1.2,
});

export const GUARD: Joints = { rU: 35, rF: 105, lU: 20, lF: 130, rT: -18, rS: -26, lT: 22, lS: 6, lean: 4, head: -2, wr: 20, lwr: 30 };

const stance = (s: Stance | undefined): Joints => (s === 'guard' ? GUARD : REST);

export function walkJoints(phase: number, amp: number, run: boolean): Joints {
  const A = (run ? 40 : 24) * amp;
  const F = (run ? 62 : 30) * amp;
  const sw = Math.sin(phase);
  const cw = Math.cos(phase);
  const rT = A * sw - 2;
  const lT = -A * sw + 4;
  const rU = -A * 0.95 * sw - 10;
  const lU = A * 0.95 * sw + 10;
  const bend = run ? 70 * amp : 10 * amp;
  return {
    rT, lT,
    rS: rT - F * Math.max(0, cw) - 2,
    lS: lT - F * Math.max(0, -cw) - 2,
    rU, rF: rU + 12 + bend,
    lU, lF: lU + 12 + bend,
    lean: (run ? 13 : 3.5) * amp,
    head: 0,
  };
}

const SPEED_REF = 260; // px/s at which a walk reaches full amplitude (scale 1)

function sampleSeg(c: Compiled, s: Seg, t: number, carry: number): { x: number; lift: number; tilt: number; j: Joints; moving: number; speed: number; moveF: number } {
  const dur = Math.max(1e-6, s.end - s.start);
  const sc = c.spec.scale;
  if (s.kind === 'walk' || s.kind === 'run') {
    const p = clamp01((t - s.start) / dur);
    const e = EASE.io(p);
    const x = lerp(s.x0, s.x1, e);
    const eps = 0.02;
    const dx = Math.abs(lerp(s.x0, s.x1, EASE.io(clamp01(p + eps))) - lerp(s.x0, s.x1, EASE.io(clamp01(p - eps)))) / (2 * eps * dur);
    const run = s.kind === 'run';
    const amp = clamp01(dx / ((run ? 520 : SPEED_REF) * sc)) ;
    const dist = s.dist0 + Math.abs(x - s.x0);
    const stride = (run ? 430 : 250) * sc; // world px per full gait cycle
    const phase = (dist / stride) * Math.PI * 2;
    const j = walkJoints(phase, Math.max(amp, 0), run);
    const lift = run ? Math.max(0, Math.sin(phase * 2 + 1.2)) * 14 * amp : 0;
    return { x, lift, tilt: 0, j: { ...j, wr: carry, lwr: carry }, moving: amp, speed: dx, moveF: 0 };
  }
  if (s.kind === 'move' && s.move) {
    const spd = (s.beat as { speed?: number }).speed ?? 1;
    const f = (t - s.start) * FPS * spd;
    const j = sampleKeys(moveKeys(s.move), f, carry);
    let x = s.x0;
    if (s.move.lunge) {
      const [a, b, px] = s.move.lunge;
      const peak = s.x0 + s.face * px * sc * 1.0;
      const rise = EASE.out(clamp01((f - a) / Math.max(1, b - a)));
      const back = EASE.io(clamp01((f - (b + 5)) / Math.max(1, s.move.dur - b - 8)));
      x = lerp(lerp(s.x0, peak, rise), s.x1, back);
    }
    return { x, lift: 0, tilt: 0, j, moving: 0, speed: 0, moveF: f };
  }
  if (s.kind === 'react' && s.move) {
    const f = (t - s.start) * FPS;
    const j = sampleKeys(moveKeys(s.move), f, carry);
    const r = sampleRoot(s.move.root, f);
    const rx = r.x * sc * s.power;
    return { x: s.x0 - s.face * rx, lift: r.lift, tilt: r.tilt * s.face, j, moving: 0, speed: 0, moveF: f };
  }
  if (s.kind === 'pose') {
    const b = s.beat as Extract<Beat, { do: 'pose' }>;
    // Transition from the previous segment's settled pose rather than snapping back to standing REST.
    const base = s.fromJ ?? stance('rest');
    const target = { ...base, ...b.pose } as Joints;
    const tw = b.dur !== undefined ? EASE[b.ease ?? 'io'](clamp01((t - s.start) / dur)) : 1;
    const j = lerpJ(base, target, tw, carry);
    const x = b.to !== undefined ? lerp(s.x0, s.x1, EASE.io(clamp01((t - s.start) / dur))) : s.x0;
    const l0 = b.lift !== undefined ? b.lift : (s.fromLift ?? 0);
    const l1 = b.liftTo ?? (b.lift !== undefined ? b.lift : (s.fromLift ?? 0));
    const t0 = b.tilt !== undefined ? b.tilt : (s.fromTilt ?? 0);
    const t1 = b.tiltTo ?? (b.tilt !== undefined ? b.tilt : (s.fromTilt ?? 0));
    const lift = lerp(l0, l1, tw);
    const tilt = lerp(t0, t1, tw);
    return { x, lift, tilt, j: { ...j, wr: target.wr ?? carry, lwr: target.lwr ?? carry }, moving: 0, speed: 0, moveF: 0 };
  }
  // stand
  const b = s.beat as Extract<Beat, { do: 'stand' }>;
  const base = b.pose ? ({ ...stance(b.stance), ...b.pose } as Joints) : stance(b.stance);
  const id = c.spec.id.length;
  const sway = b.still ? {} : IDLE(t, id * 1.3);
  const j: Joints = {
    ...base,
    lean: base.lean + (sway.lean ?? 0),
    rU: base.rU + (sway.rU ?? 0),
    lU: base.lU + (sway.lU ?? 0),
    head: base.head + (sway.head ?? 0),
    wr: base.wr ?? carry,
    lwr: base.lwr ?? carry,
  };
  return { x: s.x0, lift: b.lift ?? 0, tilt: 0, j, moving: 0, speed: 0, moveF: 0 };
}

const DEFAULT_EXPR: Record<string, Expr> = {
  stand: { brow: 'neutral', mouth: 'stoic' },
  walk: { brow: 'neutral', mouth: 'stoic' },
  run: { brow: 'furrowed', mouth: 'snarl' },
  attack: { brow: 'furrowed', mouth: 'snarl' },
  react: { brow: 'arched', mouth: 'gasp' },
  emote: { brow: 'worried', mouth: 'frown' },
  pose: { brow: 'neutral', mouth: 'stoic' },
};

export function evalActor(c: Compiled, t: number): ActorState {
  const segs = c.segs;
  let i = 0;
  while (i + 1 < segs.length && t >= segs[i + 1].start) i++;
  const s = segs[i];
  const carry = c.spec.carry;
  const tt = Math.min(t, s.end);
  const cur = sampleSeg(c, s, Math.max(s.start, tt), carry);
  let { x, lift, tilt, j } = cur;
  // crossfade from the previous segment's final state so poses never pop
  const blend = s.kind === 'react' ? 2 : s.kind === 'move' ? 5 : 6;
  const k = (t - s.start) * FPS;
  if (i > 0 && k < blend) {
    const p = segs[i - 1];
    const prev = sampleSeg(c, p, Math.min(p.end, s.start), carry);
    const w = EASE.out(clamp01(k / blend));
    j = lerpJ(prev.j, j, w, carry);
    lift = lerp(prev.lift, lift, w);
    tilt = lerp(prev.tilt, tilt, w);
    x = lerp(prev.x, x, s.kind === 'walk' || s.kind === 'run' ? 1 : w);
  }
  const face = s.face;
  const mv = s.move;
  const baseKey = mv ? (mv.kind === 'attack' ? 'attack' : mv.kind === 'react' ? 'react' : 'emote') : s.kind;
  const ex: Expr = { ...(DEFAULT_EXPR[baseKey] ?? {}), ...(mv?.expr ?? {}), ...((s.beat as { expr?: Expr }).expr ?? {}) };
  return {
    x, lift, tilt: tilt, face,
    j: face === -1 ? mirrorJ(j) : j,
    expr: ex, kind: s.kind, moving: cur.moving, speed: cur.speed,
    move: mv?.id, moveF: cur.moveF,
  };
}

// ── forward kinematics (for effects: contact points, weapon trails) ─────────
export const WEAPON_LEN: Record<string, number> = {
  none: 12, blades_of_chaos: 124, leviathan_axe: 150, blade_of_olympus: 174, draupnir_spear: 186,
  mjolnir: 118, talon_bow: 0, spartan_spear: 192, gungnir: 206,
  flame_sword: 230, practice_stick: 150, warhammer: 150, colossal_blade: 260,
};
/** Strike-hand tip in rig units relative to the rig origin, for a facing-resolved Joints. */
export function tipRig(j: Joints, face: 1 | -1, weaponLen: number, armU = 70, armF = 64): { x: number; y: number } {
  const side: 'r' | 'l' = face === -1 ? 'l' : 'r';
  const bx = 0.5 * face;
  const sh = 44 * Math.cos(0.65 * bx);
  let sx = bx * 8 + (side === 'r' ? -sh : sh);
  let sy = -38;
  const a = (j.lean * Math.PI) / 180;
  const dx = sx;
  const dy = sy - 52;
  sx = dx * Math.cos(a) - dy * Math.sin(a);
  sy = 52 + dx * Math.sin(a) + dy * Math.cos(a);
  const U = ((side === 'r' ? j.rU : j.lU) * Math.PI) / 180;
  const F = ((side === 'r' ? j.rF : j.lF) * Math.PI) / 180;
  const ex = sx + Math.sin(U) * armU;
  const ey = sy + Math.cos(U) * armU;
  const wx = ex + Math.sin(F) * armF;
  const wy = ey + Math.cos(F) * armF;
  const W = (((side === 'r' ? j.wr : j.lwr) ?? 0) * Math.PI) / 180;
  const L = weaponLen * 0.95;
  return { x: wx + Math.sin(W) * L, y: wy - Math.cos(W) * L };
}

// ── choreography builder ────────────────────────────────────────────────────
export type FxEvent =
  | { t: number; e?: number; kind: 'flash'; color?: string; power?: number }
  | { t: number; kind: 'shake'; power?: number }
  | { t: number; kind: 'punch'; power?: number } // camera zoom punch
  | { t: number; kind: 'ring'; x: number; y: number; r?: number; color?: string; squash?: number }
  | { t: number; kind: 'sparks'; x: number; y: number; n?: number; color?: string; dir?: 1 | -1 }
  | { t: number; kind: 'dust'; x: number; y: number; n?: number }
  | { t: number; kind: 'crack'; x: number; y: number }
  | { t: number; kind: 'negative'; frames?: number }
  | { t: number; kind: 'chroma'; power?: number }
  | { t: number; e?: number; kind: 'speed'; x: number; y: number }
  | { t: number; kind: 'badge'; x: number; y: number; badge: 'alert' | 'question' | 'sweat' | 'anger'; hold?: number }
  | { t: number; e: number; kind: 'hud'; x: number; y: number; title: string; sub?: string; accent?: string; w?: number }
  | { t: number; kind: 'hit'; att: string; tgt?: string; power: number; style?: 'blade' | 'blunt' | 'magic'; sfx?: string }
  | { t: number; kind: 'sfx'; id: string; gain?: number };

type Opts<D extends Beat['do']> = Partial<Omit<Extract<Beat, { do: D }>, 'at' | 'do'>>;
type WalkOpts = Partial<Omit<Extract<Beat, { do: 'walk' | 'run' }>, 'at' | 'do' | 'to' | 'dur'>>;

export class Choreo {
  readonly beats: Record<string, Beat[]> = {};
  readonly fx: FxEvent[] = [];
  constructor(private moves: Record<string, Move>) {}
  private b(id: string): Beat[] {
    return (this.beats[id] ??= []);
  }
  stand(id: string, at: number, o: Opts<'stand'> = {}) {
    this.b(id).push({ at, do: 'stand', ...o } as Beat);
    return this;
  }
  pose(id: string, at: number, pose: Pose, o: Opts<'pose'> = {}) {
    this.b(id).push({ at, do: 'pose', pose, ...o } as Beat);
    return this;
  }
  walk(id: string, at: number, to: number, dur: number, o: WalkOpts = {}) {
    this.b(id).push({ at, do: 'walk', to, dur, ...o } as Beat);
    return this;
  }
  run(id: string, at: number, to: number, dur: number, o: WalkOpts = {}) {
    this.b(id).push({ at, do: 'run', to, dur, ...o } as Beat);
    return this;
  }
  move(id: string, at: number, move: string, o: Opts<'move'> = {}) {
    this.b(id).push({ at, do: 'move', move, ...o } as Beat);
    return this;
  }
  react(id: string, at: number, move: string, o: Opts<'react'> = {}) {
    this.b(id).push({ at, do: 'react', move, ...o } as Beat);
    return this;
  }
  /** attacker plays `move` starting at `at`; the target plays `react` exactly on the contact frame. Returns contact time. */
  strike(att: string, tgt: string | null, at: number, move: string, react: string | null, o: { power?: number; style?: 'blade' | 'blunt' | 'magic'; reactPower?: number; speed?: number; sfx?: string } = {}) {
    const mv = this.moves[move];
    if (!mv || mv.contact === undefined) throw new Error(`move '${move}' has no contact frame`);
    const speed = o.speed ?? 1;
    this.move(att, at, move, speed !== 1 ? { speed } : {});
    const tc = at + mv.contact / FPS / speed;
    if (tgt && react) this.react(tgt, tc, react, { power: o.reactPower ?? 1 });
    this.fx.push({ t: tc, kind: 'hit', att, tgt: tgt ?? undefined, power: o.power ?? 2, style: o.style ?? 'blade', sfx: o.sfx });
    return tc;
  }
}
