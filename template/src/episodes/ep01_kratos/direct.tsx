// Director runtime: a ShotDef (data) becomes an acted scene. Actors follow keyframed beats (walk, strike, react…),
// the camera frames and follows them, and every hit spawns effects at the real contact point.
import React from 'react';
import type { SceneEntry, SceneProps } from '../../episode';
import { FPS } from '../../theme';
import { Stage } from '../../chrome';
import { useT } from '../../kit';
import { EASE, Ease, ActorSpec, Choreo, FxEvent, WEAPON_LEN, compileActor, evalActor, tipRig, lerp, clamp01 } from '../../action';
import type { ActorState, Compiled } from '../../action';
import { MOVES } from '../../moves';
import { INK, SoftShadow } from '../../look';
import { EmotionBadge, FlashPop, GlitchRewind, HudStatusCard, LetterboxBars, NegativeImpactFrame, ScreenCrack, ShockwaveRing } from '../../vfx';
import { SpeedLines } from '../../kit';
import { rand } from '../../live';
import { KratosRig, GowNpcRig, GowNpcId, GowWeapon, npcHeight, type FaceRenderHook } from './gow_figures';
import { GowBackdrop, GowSetId } from './gow_kit';

export type ActorDef = {
  id: string;
  rig: 'kratos' | GowNpcId;
  era?: 'youth' | 'captain' | 'greek' | 'norse';
  x: number; // starting world x
  y?: number; // ground line for this actor (default shot ground)
  s?: number; // scale override
  face?: 1 | -1;
  weapon?: GowWeapon;
  age?: number;
  scar?: boolean;
  tattoo?: boolean;
  shield?: boolean;
  dimmed?: boolean;
  z?: number;
  vis?: [number, number]; // visible window (local seconds)
  opacity?: number;
  alpha?: [number, number, number, number]; // fade: [t0, t1, from, to] (local seconds)
  scarAt?: number; // local second the right-eye scar appears (story state)
  tattooAt?: number; // local second the left-eye tattoo appears
  headTurn?: [number, number, number, number]; // [t0, t1, from, to] head yaw (-1 look left … 1 look right)
  hidden?: boolean; // not drawn by the stage (only via ctx.actor, e.g. a reflection)
  scaleTo?: [number, number, number, number]; // [t0, t1, from, to] scale multiplier over time (Titan growth, shrinking)
  filter?: string; // CSS filter on the whole figure (colour-coded gods, shadow clones)
  seed?: number;
  /** optional acting: (shot-local seconds, rig face geometry) => face (crazy-what-if face kit) */
  faceRender?: (t: number, g: Parameters<FaceRenderHook>[0]) => React.ReactNode;
};
export type CamKey = { t: number; x?: number; y?: number; z?: number; e?: Ease };
export type Ctx = {
  f: number; t: number; camX: number; camY: number; z: number; ground: number;
  st: Record<string, ActorState>;
  /** parallax offset for a world layer that moves at factor k of the camera (k<1 = farther away) */
  par: (k: number) => string;
  /** the rendered actor (with its current pose) — for reflections and cut-ins */
  actor: (id: string) => React.ReactNode;
};
export type ShotDef = {
  s: number; e: number; // global seconds
  set: GowSetId;
  setT?: number; // backdrop animation frame offset
  ground?: number; // feet line (default 1000)
  unit?: number; // base scale for heights (default 1.55)
  cam?: CamKey[];
  follow?: { id: string; k?: number; offX?: number; offY?: number; lag?: number };
  actors: ActorDef[];
  act?: (c: Choreo) => void;
  fx?: FxEvent[];
  deco?: (c: Ctx) => React.ReactNode; // world-space set dressing behind actors
  front?: (c: Ctx) => React.ReactNode; // world-space foreground in front of actors
  screen?: (c: Ctx) => React.ReactNode; // screen-space overlay (cards, text)
  letterbox?: boolean;
  tint?: { color: string; opacity: number; blend?: string };
  groundTone?: string;
  hideGroundProps?: boolean;
  pan?: boolean; // backdrop parallax follows the camera (default true)
  glitch?: string; // wrap the whole shot in the rewind/glitch treatment with this label
  tr?: { kind: 'whip' | 'dip' | 'flash' | 'shatter' | 'cut'; dir?: 1 | -1; half?: number; color?: string }; // transition INTO this shot
  sfx?: { t: number; id: string; gain?: number }[]; // extra sound cues (local seconds)
};

const HEIGHT: Record<string, number> = { youth: 0.68, captain: 1.08, greek: 1.18, norse: 1.2 };
const heightOf = (d: ActorDef) => (d.rig === 'kratos' ? (d.age !== undefined ? 0.68 + 0.4 * d.age : HEIGHT[d.era ?? 'greek']) : npcHeight(d.rig));
const carryOf = (w?: GowWeapon) => (w === 'spartan_spear' || w === 'draupnir_spear' || w === 'gungnir' ? -14 : w === 'blades_of_chaos' ? 18 : 16);

// ── camera ──
function camAt(keys: CamKey[] | undefined, t: number): { x: number; y: number; z: number } {
  const ks = keys && keys.length ? keys : [{ t: 0 }];
  let prev = { x: 960, y: 540, z: 1 };
  let prevT = 0;
  for (const k of ks) {
    const cur = { x: k.x ?? prev.x, y: k.y ?? prev.y, z: k.z ?? prev.z };
    if (t <= k.t) {
      const w = EASE[k.e ?? 'io'](clamp01((t - prevT) / Math.max(1e-6, k.t - prevT)));
      return { x: lerp(prev.x, cur.x, w), y: lerp(prev.y, cur.y, w), z: lerp(prev.z, cur.z, w) };
    }
    prev = cur;
    prevT = k.t;
  }
  return prev;
}

// ── effects ──
const Sparks: React.FC<{ f: number; t0: number; x: number; y: number; n: number; color: string; dir?: number }> = ({ f, t0, x, y, n, color, dir = 0 }) => {
  const d = f - t0;
  if (d < 0 || d > 14) return null;
  const p = d / 14;
  return (
    <g transform={`translate(${x},${y})`} pointerEvents="none">
      {Array.from({ length: n }).map((_, i) => {
        const a = (rand(i * 3.1 + t0) - 0.5) * Math.PI * (dir ? 1.1 : 2) + (dir ? (dir > 0 ? 0 : Math.PI) : 0) + (dir ? 0 : rand(i + 7) * Math.PI);
        const len = (50 + rand(i * 7.3 + t0) * 110) * Math.sqrt(p);
        const r0 = len * 0.35;
        return (
          <line
            key={i}
            x1={Math.cos(a) * r0}
            y1={Math.sin(a) * r0 + p * p * 26}
            x2={Math.cos(a) * len}
            y2={Math.sin(a) * len + p * p * 46}
            stroke={color}
            strokeWidth={4.5 * (1 - p) + 1}
            strokeLinecap="round"
            opacity={1 - p}
          />
        );
      })}
      <circle r={26 * (1 - p)} fill="#fffbeb" opacity={0.9 * (1 - p)} />
    </g>
  );
};
const Dust: React.FC<{ f: number; t0: number; x: number; y: number; n: number }> = ({ f, t0, x, y, n }) => {
  const d = f - t0;
  if (d < 0 || d > 26) return null;
  const p = d / 26;
  return (
    <g transform={`translate(${x},${y})`} pointerEvents="none">
      {Array.from({ length: n }).map((_, i) => {
        const dirn = i % 2 ? 1 : -1;
        const spread = (30 + rand(i * 2.3 + t0) * 90) * Math.sqrt(p) * dirn;
        return <circle key={i} cx={spread} cy={-p * 24 * (0.4 + rand(i + 1))} r={(16 + rand(i * 5 + t0) * 22) * (0.5 + p)} fill="#d9c7a6" stroke="#8a7658" strokeWidth={2} opacity={0.75 * (1 - p)} />;
      })}
    </g>
  );
};
const WeaponTrail: React.FC<{ pts: { x: number; y: number }[]; color: string }> = ({ pts, color }) => {
  if (pts.length < 2) return null;
  return (
    <g pointerEvents="none">
      {pts.slice(1).map((p, i) => {
        const a = pts[i];
        const k = 1 - i / pts.length;
        return <line key={i} x1={a.x} y1={a.y} x2={p.x} y2={p.y} stroke={color} strokeWidth={22 * k + 2} strokeLinecap="round" opacity={0.5 * k * k} />;
      })}
    </g>
  );
};

// scrolling ground detail so walking/camera moves read against the floor
const GroundProps: React.FC<{ ground: number; camX: number; tone: string }> = ({ ground, camX, tone }) => {
  const start = Math.floor((camX - 1300) / 90);
  return (
    <g pointerEvents="none">
      {Array.from({ length: 31 }).map((_, i) => {
        const k = start + i;
        const r = rand(k * 1.7);
        const x = k * 90 + r * 60;
        const y = ground + 18 + rand(k * 3.3) * 120;
        const size = 6 + rand(k * 5.1) * 14;
        const kind = Math.floor(rand(k * 9.9) * 3);
        return kind === 0 ? (
          <ellipse key={k} cx={x} cy={y} rx={size * 1.4} ry={size * 0.6} fill={tone} stroke={INK()} strokeWidth={1.6} opacity={0.55} />
        ) : kind === 1 ? (
          <path key={k} d={`M ${x - size} ${y} q ${size} ${-size * 1.6} ${size * 2} 0`} stroke={tone} strokeWidth={3} fill="none" opacity={0.6} strokeLinecap="round" />
        ) : (
          <g key={k} opacity={0.5}>
            <line x1={x - 5} y1={y} x2={x - 8} y2={y - size} stroke={tone} strokeWidth={2.4} strokeLinecap="round" />
            <line x1={x} y1={y} x2={x} y2={y - size * 1.2} stroke={tone} strokeWidth={2.4} strokeLinecap="round" />
            <line x1={x + 5} y1={y} x2={x + 9} y2={y - size} stroke={tone} strokeWidth={2.4} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};

// ── the scene factory ──
export function makeShot(def: ShotDef): React.FC<SceneProps> {
  const unit = def.unit ?? 1.8;
  const ground = def.ground ?? 1000;
  // choreography is deterministic: build once per shot
  const ch = new Choreo(MOVES);
  def.act?.(ch);
  const fxAll: FxEvent[] = [...(def.fx ?? []), ...ch.fx];
  const compiled: Record<string, Compiled> = {};
  const scaleOf: Record<string, number> = {};
  for (const a of def.actors) {
    const sc = a.s ?? heightOf(a) * unit;
    scaleOf[a.id] = sc;
    const spec: ActorSpec = {
      id: a.id,
      scale: sc,
      x: a.x,
      face: a.face ?? 1,
      carry: carryOf(a.weapon),
      beats: ch.beats[a.id] ?? [{ at: 0, do: 'stand' }],
    };
    compiled[a.id] = compileActor(spec, MOVES);
  }
  const order = [...def.actors].sort((a, b) => (a.z ?? 0) - (b.z ?? 0) || (a.y ?? ground) - (b.y ?? ground));

  const Shot: React.FC<SceneProps> = ({ t0, dur, previewFrame }) => {
    const { f } = useT(t0, previewFrame);
    const t = f / FPS;
    const st: Record<string, ActorState> = {};
    for (const a of def.actors) st[a.id] = evalActor(compiled[a.id], t);

    // camera
    const cam = camAt(def.cam, t);
    let camX = cam.x;
    let camY = cam.y;
    if (def.follow) {
      const fo = def.follow;
      const fs = evalActor(compiled[fo.id], Math.max(0, t - (fo.lag ?? 0.35)));
      camX = lerp(camX, fs.x + (fo.offX ?? 0), fo.k ?? 1);
      camY = lerp(camY, (def.actors.find((a) => a.id === fo.id)?.y ?? ground) - 330 + (fo.offY ?? 0), fo.k ?? 1);
    }
    // safe frame: keep the subject's head inside the picture (subject = follow target, else nearest actor to the camera)
    {
      const vis = def.actors.filter((a) => !a.hidden);
      const subj = (def.follow && vis.find((a) => a.id === def.follow!.id)) || [...vis].sort((a, b) => Math.abs(st[a.id].x - camX) - Math.abs(st[b.id].x - camX))[0];
      if (subj) {
        const sc = scaleOf[subj.id] * (subj.scaleTo ? lerp(subj.scaleTo[2], subj.scaleTo[3], 1) : 1);
        const headTop = (subj.y ?? ground) - 372 * sc;
        camY = Math.min(camY, headTop - 50 + 540 / cam.z);
      }
    }
    // camera punch + shake from hits
    let punch = 0;
    let shakeX = 0;
    let shakeY = 0;
    let chroma = 0;
    for (const e of fxAll) {
      const d = f - Math.round(e.t * FPS);
      const power = e.kind === 'hit' ? e.power : 'power' in e && typeof e.power === 'number' ? e.power : 2;
      if ((e.kind === 'hit' || e.kind === 'punch') && d >= 0 && d < 8) punch += 0.018 * power * (1 - d / 8);
      if ((e.kind === 'hit' || e.kind === 'shake') && d >= 0 && d < 24) {
        const inten = (4 + power * 7) * Math.exp(-d * 0.2);
        shakeX += Math.sin(d * 1.9) * inten;
        shakeY += Math.cos(d * 2.3) * inten * 0.7;
      }
      if ((e.kind === 'chroma' || (e.kind === 'hit' && e.power >= 2)) && d >= 0 && d < 6) chroma = Math.max(chroma, (e.kind === 'hit' ? 4 + e.power * 3 : 10 * power) * (1 - d / 6));
    }
    const z = cam.z * (1 + punch);
    const actorEls: Record<string, React.ReactNode> = {};
    for (const a of def.actors) {
      const s0 = st[a.id];
      const sc = scaleOf[a.id] * (a.scaleTo ? lerp(a.scaleTo[2], a.scaleTo[3], EASE.io(clamp01((t - a.scaleTo[0]) / Math.max(1e-6, a.scaleTo[1] - a.scaleTo[0])))) : 1);
      const gy = a.y ?? ground;
      const prev = evalActor(compiled[a.id], Math.max(0, t - 1 / FPS));
      const vx = (s0.x - prev.x) * FPS;
      const sway = Math.max(-34, Math.min(34, -vx * 0.05 + Math.sin(f / 9 + (a.seed ?? 0)) * 2));
      const ht = a.headTurn ? lerp(a.headTurn[2], a.headTurn[3], clamp01((t - a.headTurn[0]) / Math.max(1e-6, a.headTurn[1] - a.headTurn[0]))) : undefined;
      const common = { headTurnX: ht, x: s0.x, y: gy - 222 * sc, s: sc, f: f + Math.round((a.seed ?? 0) * 7), joints: s0.j, facing: s0.face, tilt: s0.tilt, lift: s0.lift, sway, browState: s0.expr.brow, mouthState: s0.expr.mouth, faceRender: a.faceRender ? (g: Parameters<FaceRenderHook>[0]) => a.faceRender!(t, g) : undefined } as const;
      actorEls[a.id] =
        a.rig === 'kratos' ? (
          <KratosRig {...common} era={a.era ?? 'greek'} heldWeapon={a.weapon ?? 'none'} scar={a.scar ?? (a.scarAt !== undefined ? t >= a.scarAt : undefined)} tattoo={a.tattoo ?? (a.tattooAt !== undefined ? t >= a.tattooAt : undefined)} age={a.age} shield={a.shield} dimmed={a.dimmed} />
        ) : (
          <GowNpcRig {...common} id={a.rig} weapon={a.weapon ?? 'none'} />
        );
    }
    const ctx: Ctx = { f, t, camX, camY, z, ground, st, par: (k) => `translate(${(camX - 960) * (1 - k)} 0)`, actor: (id) => actorEls[id] };

    // hit points + effects
    const hitNodes: React.ReactNode[] = [];
    const screenNodes: React.ReactNode[] = [];
    fxAll.forEach((e, i) => {
      const t0f = Math.round(e.t * FPS);
      const d = f - t0f;
      if (e.kind === 'hit') {
        if (d < 0 || d > 30) return;
        const a = def.actors.find((x) => x.id === e.att);
        const tg = e.tgt ? def.actors.find((x) => x.id === e.tgt) : undefined;
        if (!a) return;
        const as = evalActor(compiled[a.id], e.t);
        const sc = scaleOf[a.id];
        const wl = WEAPON_LEN[a.weapon ?? 'none'] ?? 12;
        const tip = tipRig(as.j, as.face, e.style === 'blunt' ? 14 : wl);
        let hx = as.x + tip.x * sc;
        let hy = (a.y ?? ground) - 222 * sc + tip.y * sc;
        if (tg) {
          // never draw the burst short of / past the target: clamp into the target's body span
          const ts = evalActor(compiled[tg.id], e.t);
          const tsc = scaleOf[tg.id];
          const reach = 60 * tsc;
          hx = as.face === 1 ? Math.min(hx, ts.x - reach * 0.3) : Math.max(hx, ts.x + reach * 0.3);
          hy = Math.max((tg.y ?? ground) - 330 * tsc, Math.min(hy, (tg.y ?? ground) - 40 * tsc));
        }
        const col = e.style === 'magic' ? '#7dd3fc' : e.style === 'blunt' ? '#fde2c0' : '#fde68a';
        hitNodes.push(
          <g key={`h${i}`}>
            <ShockwaveRing frame={f} triggerFrame={t0f} x={hx} y={hy} maxRadius={70 + e.power * 60} color={col} accent="#ffffff" duration={11 + e.power * 2} />
            <Sparks f={f} t0={t0f} x={hx} y={hy} n={7 + e.power * 4} color={col} dir={as.face} />
            {e.style === 'blunt' && <Dust f={f} t0={t0f} x={hx} y={(tg?.y ?? ground) - 10} n={4 + e.power * 2} />}
          </g>
        );
        screenNodes.push(<FlashPop key={`hf${i}`} frame={f} triggerFrame={t0f} peakOpacity={0.1 + e.power * 0.1} duration={4 + e.power} color={e.style === 'magic' ? '#bfe8ff' : '#fff7e0'} />);
        if (e.power >= 3) screenNodes.push(<NegativeImpactFrame key={`hn${i}`} frame={f} triggerFrame={t0f} frames={2} />);
      } else if (e.kind === 'flash') {
        screenNodes.push(<FlashPop key={`f${i}`} frame={f} triggerFrame={t0f} peakOpacity={0.35 + 0.2 * (e.power ?? 2)} duration={e.e ? Math.round(e.e * FPS) : 8} color={e.color ?? '#ffffff'} />);
      } else if (e.kind === 'negative') {
        screenNodes.push(<NegativeImpactFrame key={`n${i}`} frame={f} triggerFrame={t0f} frames={e.frames ?? 2} />);
      } else if (e.kind === 'ring' && d >= 0 && d < 40) {
        hitNodes.push(<ShockwaveRing key={`r${i}`} frame={f} triggerFrame={t0f} x={e.x} y={e.y} maxRadius={e.r ?? 300} color={e.color ?? '#ffffff'} squash={e.squash ?? 1} duration={22} />);
      } else if (e.kind === 'sparks') {
        hitNodes.push(<Sparks key={`s${i}`} f={f} t0={t0f} x={e.x} y={e.y} n={e.n ?? 12} color={e.color ?? '#fde68a'} dir={e.dir} />);
      } else if (e.kind === 'dust') {
        hitNodes.push(<Dust key={`d${i}`} f={f} t0={t0f} x={e.x} y={e.y} n={e.n ?? 6} />);
      } else if (e.kind === 'crack') {
        hitNodes.push(<ScreenCrack key={`c${i}`} frame={f} triggerFrame={t0f} x={e.x} y={e.y} duration={60} />);
      } else if (e.kind === 'badge') {
        hitNodes.push(<EmotionBadge key={`b${i}`} frame={f} triggerFrame={t0f} x={e.x} y={e.y} kind={e.badge} scale={1.8} hold={e.hold ?? 45} />);
      } else if (e.kind === 'speed' && d >= 0 && f < Math.round((e.e ?? e.t + 0.6) * FPS)) {
        screenNodes.push(<SpeedLines key={`sp${i}`} cx={e.x} cy={e.y} opacity={0.5} />);
      } else if (e.kind === 'hud') {
        screenNodes.push(<HudStatusCard key={`hud${i}`} frame={f} triggerFrame={t0f} exitFrame={Math.round(e.e * FPS)} x={e.x} y={e.y} title={e.title} subtitle={e.sub} accent={e.accent} w={e.w} />);
      }
    });
    // dust where bodies hit the ground (falls)
    def.actors.forEach((a) => {
      const sg = compiled[a.id].segs;
      sg.forEach((sgm, k) => {
        if (sgm.kind === 'react' && sgm.move?.dust !== undefined) {
          const td = Math.round((sgm.start + sgm.move.dust / FPS) * FPS);
          const xx = lerp(sgm.x0, sgm.x1, 0.9);
          hitNodes.push(<Dust key={`fd${a.id}${k}`} f={f} t0={td} x={xx} y={(a.y ?? ground) - 6} n={7} />);
        }
      });
    });

    // weapon trails (real tip path, last ~7 frames)
    const trails: React.ReactNode[] = [];
    for (const a of def.actors) {
      const s0 = st[a.id];
      if (s0.kind !== 'move' || !s0.move) continue;
      const mv = MOVES[s0.move];
      if (mv.kind !== 'attack' || s0.moveF < 3 || (mv.contact !== undefined && s0.moveF > mv.contact + 14)) continue;
      const sc = scaleOf[a.id];
      const wl = WEAPON_LEN[a.weapon ?? 'none'] ?? 12;
      if (!a.weapon || a.weapon === 'none') continue;
      const pts: { x: number; y: number }[] = [];
      for (let k = 0; k < 8; k++) {
        const sk = evalActor(compiled[a.id], Math.max(0, t - k / FPS));
        const tp = tipRig(sk.j, sk.face, wl);
        pts.push({ x: sk.x + tp.x * sc, y: (a.y ?? ground) - 222 * sc + tp.y * sc - sk.lift * sc });
      }
      trails.push(<WeaponTrail key={`tr${a.id}`} pts={pts} color={a.weapon === 'blades_of_chaos' ? '#ffb067' : a.weapon === 'blade_of_olympus' ? '#9bdcff' : '#f1f5f9'} />);
    }

    const panAmt = def.pan === false ? 0 : -(camX - 960);
    const fgT = `translate(960 540) scale(${z}) translate(${-camX} ${-camY})`;
    const bgT = `translate(960 540) scale(${z}) translate(-960 ${-camY})`;

    const world = (
      <>
        <g transform={bgT}>
          <GowBackdrop set={def.set} f={f + (def.setT ?? 0)} pan={panAmt} />
        </g>
        <g transform={fgT}>
          {!def.hideGroundProps && <GroundProps ground={ground} camX={camX} tone={def.groundTone ?? '#6f5a3e'} />}
          {def.deco?.(ctx)}
          {order.map((a) => {
            if (a.hidden || (a.vis && (t < a.vis[0] || t > a.vis[1]))) return null;
            const al = a.alpha ? lerp(a.alpha[2], a.alpha[3], clamp01((t - a.alpha[0]) / Math.max(1e-6, a.alpha[1] - a.alpha[0]))) : 1;
            return (
              <g key={a.id} opacity={(a.opacity ?? 1) * al} style={a.filter ? { filter: a.filter } : undefined}>
                {actorEls[a.id]}
              </g>
            );
          })}
          {trails}
          {hitNodes}
          {def.front?.(ctx)}
        </g>
      </>
    );

    return (
      <Stage
        dur={dur}
        push={0}
        shake={{ x: shakeX, y: shakeY }}
        chroma={chroma}
        overlay={
          <>
            {def.tint && <rect width={1920} height={1080} fill={def.tint.color} opacity={def.tint.opacity} style={{ mixBlendMode: (def.tint.blend as React.CSSProperties['mixBlendMode']) ?? 'multiply' }} />}
            {def.letterbox && <LetterboxBars frame={f} triggerFrame={4} releaseFrame={Math.max(0, dur - 14)} barHeight={74} />}
            {screenNodes}
            {def.screen?.(ctx)}
          </>
        }
      >
        {def.glitch ? <GlitchRewind frame={f} label={def.glitch}>{world}</GlitchRewind> : world}
      </Stage>
    );
  };
  return Shot;
}

export const shots = (defs: ShotDef[]): SceneEntry[] => defs.map((d) => ({ s: d.s, e: d.e, C: makeShot(d) }));
