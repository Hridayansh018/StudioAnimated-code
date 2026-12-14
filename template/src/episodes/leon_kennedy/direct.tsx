// Director runtime for leon_kennedy: compiles ShotDef[] into Remotion scenes using CwiRig + LeonSet.
import React from 'react';
import type { SceneEntry, SceneProps } from '../../episode';
import { FPS } from '../../theme';
import { Stage } from '../../chrome';
import { useT, SpeedLines } from '../../kit';
import { EASE, Ease, ActorSpec, Choreo, FxEvent, WEAPON_LEN, compileActor, evalActor, tipRig, lerp, clamp01 } from '../../action';
import type { ActorState, Compiled } from '../../action';
import { MOVES } from '../../moves';
import { INK } from '../../look';
import { CharacterLightDefs, charLight, type LightFinish, type LightSide, type Tone } from '../../lighting';
import type { FaceRenderHook } from '../../acting';
import { EmotionBadge, FlashPop, GlitchRewind, HudStatusCard, LetterboxBars, NegativeImpactFrame, ScreenCrack, ShockwaveRing } from '../../vfx';
import { rand } from '../../live';
import { CwiRig, CwiId, lookOf, originFor } from './leon_figures';
import { LeonSet, LeonSetId, GROUND } from './leon_sets';
import type { PropId } from './leon_props';

export type ActorDef = {
  id: string;
  rig: CwiId;
  stage?: string;
  age?: number;
  ageTo?: [number, number, number, number]; // [t0, t1, fromAge, toAge] (local seconds)
  x: number;
  y?: number;
  s?: number;
  face?: 1 | -1;
  prop?: PropId | 'none';
  propLeft?: PropId;
  jacket?: boolean;
  veins?: boolean;
  veinsAt?: number;
  bladeArms?: boolean;
  dim?: number;
  z?: number;
  vis?: [number, number];
  opacity?: number;
  alpha?: [number, number, number, number];
  headTurn?: [number, number, number, number];
  headTurnY?: [number, number, number, number];
  bodyTurn?: [number, number, number, number];
  gazeX?: [number, number, number, number];
  gazeY?: [number, number, number, number];
  pupil?: number;
  hidden?: boolean;
  scaleTo?: [number, number, number, number];
  filter?: string;
  seed?: number;
  faceRender?: (t: number, g: Parameters<FaceRenderHook>[0]) => React.ReactNode;
};

export type CamKey = { t: number; x?: number; y?: number; z?: number; e?: Ease };
export type Ctx = {
  f: number;
  t: number;
  dur: number;
  camX: number;
  camY: number;
  z: number;
  ground: number;
  st: Record<string, ActorState>;
  par: (k: number) => string;
  actor: (id: string) => React.ReactNode;
};

export type ShotDef = {
  s: number;
  e: number;
  set?: LeonSetId;
  setT?: number;
  ground?: number;
  unit?: number;
  cam?: CamKey[];
  follow?: { id: string; k?: number; offX?: number; offY?: number; lag?: number };
  noSafeFrame?: boolean;
  actors: ActorDef[];
  act?: (c: Choreo) => void;
  fx?: FxEvent[];
  deco?: (c: Ctx) => React.ReactNode;
  front?: (c: Ctx) => React.ReactNode;
  screen?: (c: Ctx) => React.ReactNode;
  letterbox?: boolean;
  tint?: { color: string; opacity: number; blend?: string };
  groundTone?: string;
  hideGroundProps?: boolean;
  pan?: boolean;
  glitch?: string;
  tr?: { kind: 'whip' | 'dip' | 'flash' | 'shatter' | 'cut'; dir?: 1 | -1; half?: number; color?: string };
  sfx?: { t: number; id: string; gain?: number }[];
  light?: [Tone, LightSide, LightFinish?];
};

const heightAt = (d: ActorDef, t: number): number => {
  if (d.s !== undefined) return d.s;
  const age = d.ageTo
    ? lerp(d.ageTo[2], d.ageTo[3], EASE.io(clamp01((t - d.ageTo[0]) / Math.max(1e-6, d.ageTo[1] - d.ageTo[0]))))
    : d.age;
  if (d.rig === 'leon' && age !== undefined) {
    if (age < 12.5) return 0.34 + Math.max(0, age) * 0.034;
    if (age < 21) return 0.8 + (age - 12.5) * 0.0235;
    return lookOf('leon', undefined, age).h;
  }
  return lookOf(d.rig, d.stage, age).h;
};

const carryOf = (p?: PropId | 'none') => (p === 'knife' ? 16 : 0);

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

const GroundProps: React.FC<{ ground: number; camX: number; tone: string }> = ({ ground, camX, tone }) => {
  const start = Math.floor((camX - 1300) / 110);
  return (
    <g pointerEvents="none">
      {Array.from({ length: 26 }).map((_, i) => {
        const k = start + i;
        const r = rand(k * 1.7);
        const x = k * 110 + r * 70;
        const y = ground + 16 + rand(k * 3.3) * 110;
        const size = 5 + rand(k * 5.1) * 12;
        const kind = Math.floor(rand(k * 9.9) * 3);
        return kind === 0 ? (
          <ellipse key={k} cx={x} cy={y} rx={size * 1.4} ry={size * 0.5} fill={tone} stroke={INK()} strokeWidth={1.4} opacity={0.45} />
        ) : kind === 1 ? (
          <path key={k} d={`M ${x - size} ${y} q ${size} ${-size * 1.4} ${size * 2} 0`} stroke={tone} strokeWidth={2.4} fill="none" opacity={0.45} strokeLinecap="round" />
        ) : (
          <line key={k} x1={x - size} y1={y} x2={x + size} y2={y + 2} stroke={tone} strokeWidth={2} opacity={0.35} strokeLinecap="round" />
        );
      })}
    </g>
  );
};

export function makeShot(def: ShotDef): React.FC<SceneProps> {
  const unit = def.unit ?? 1.55;
  const ground = def.ground ?? GROUND;
  const ch = new Choreo(MOVES);
  def.act?.(ch);
  const fxAll: FxEvent[] = [...(def.fx ?? []), ...ch.fx];
  const compiled: Record<string, Compiled> = {};
  const baseScale: Record<string, number> = {};
  for (const a of def.actors) {
    const sc = a.s ?? heightAt(a, 0) * unit;
    baseScale[a.id] = sc;
    const spec: ActorSpec = {
      id: a.id,
      scale: sc,
      x: a.x,
      face: a.face ?? 1,
      carry: carryOf(a.prop),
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

    const cam = camAt(def.cam, t);
    let camX = cam.x;
    let camY = cam.y;
    if (def.follow) {
      const fo = def.follow;
      const fs = evalActor(compiled[fo.id], Math.max(0, t - (fo.lag ?? 0.3)));
      camX = lerp(camX, fs.x + (fo.offX ?? 0), fo.k ?? 1);
      camY = lerp(camY, (def.actors.find((a) => a.id === fo.id)?.y ?? ground) - 290 + (fo.offY ?? 0), fo.k ?? 1);
    }
    if (!def.noSafeFrame) {
      const vis = def.actors.filter((a) => !a.hidden);
      const subj = (def.follow && vis.find((a) => a.id === def.follow!.id)) || [...vis].sort((a, b) => Math.abs(st[a.id].x - camX) - Math.abs(st[b.id].x - camX))[0];
      if (subj) {
        const sc = subj.s ?? heightAt(subj, t) * unit;
        const headTop = (subj.y ?? ground) - 360 * sc;
        camY = Math.min(camY, headTop - 40 + 540 / cam.z);
      }
    }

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
      if ((e.kind === 'chroma' || (e.kind === 'hit' && e.power >= 2)) && d >= 0 && d < 6) {
        chroma = Math.max(chroma, (e.kind === 'hit' ? 4 + e.power * 3 : 10 * power) * (1 - d / 6));
      }
    }
    const z = cam.z * (1 + punch);

    const interp4 = (arr: [number, number, number, number] | undefined) =>
      arr ? lerp(arr[2], arr[3], clamp01((t - arr[0]) / Math.max(1e-6, arr[1] - arr[0]))) : undefined;

    const actorEls: Record<string, React.ReactNode> = {};
    for (const a of def.actors) {
      const s0 = st[a.id];
      const ageVal = a.ageTo
        ? lerp(a.ageTo[2], a.ageTo[3], EASE.io(clamp01((t - a.ageTo[0]) / Math.max(1e-6, a.ageTo[1] - a.ageTo[0]))))
        : a.age;
      const scMul = a.scaleTo ? lerp(a.scaleTo[2], a.scaleTo[3], EASE.io(clamp01((t - a.scaleTo[0]) / Math.max(1e-6, a.scaleTo[1] - a.scaleTo[0])))) : 1;
      const sc = (a.s ?? heightAt(a, t) * unit) * scMul;
      const gy = a.y ?? ground;
      const prev = evalActor(compiled[a.id], Math.max(0, t - 1 / FPS));
      const vx = (s0.x - prev.x) * FPS;
      const sway = Math.max(-34, Math.min(34, -vx * 0.05 + Math.sin(f / 9 + (a.seed ?? 0)) * 2));
      const ht = interp4(a.headTurn);
      const hty = interp4(a.headTurnY);
      const bt = interp4(a.bodyTurn);
      const gx = interp4(a.gazeX);
      const gzy = interp4(a.gazeY);
      actorEls[a.id] = (
        <CwiRig
          id={a.rig}
          stage={a.stage}
          age={ageVal}
          x={s0.x}
          y={originFor(gy, sc)}
          s={sc}
          f={f + Math.round((a.seed ?? 0) * 7)}
          headTurnX={ht}
          headTurnY={hty}
          bodyTurnX={bt}
          gazeX={gx}
          gazeY={gzy}
          pupil={a.pupil}
          joints={s0.j}
          facing={s0.face}
          tilt={s0.tilt}
          lift={s0.lift}
          sway={sway}
          prop={a.prop}
          propLeft={a.propLeft}
          jacket={a.jacket}
          veins={a.veins ?? (a.veinsAt !== undefined ? t >= a.veinsAt : undefined)}
          bladeArms={a.bladeArms}
          dim={a.dim}
          browState={s0.expr.brow}
          mouthState={s0.expr.mouth}
          faceRender={a.faceRender ? (g) => a.faceRender!(t, g) : undefined}
        />
      );
    }

    const par = (k: number) => `translate(${(camX - 960) * (1 - k)} 0)`;
    const ctx: Ctx = { f, t, dur, camX, camY, z, ground, st, par, actor: (id) => actorEls[id] };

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
        const sc = baseScale[a.id];
        const wl = WEAPON_LEN['none'] ?? 12;
        const tip = tipRig(as.j, as.face, e.style === 'blunt' ? 14 : wl);
        let hx = as.x + tip.x * sc;
        let hy = originFor(a.y ?? ground, sc) + tip.y * sc;
        if (tg) {
          const ts = evalActor(compiled[tg.id], e.t);
          const tsc = baseScale[tg.id];
          hx = as.face === 1 ? Math.min(hx, ts.x - 20 * tsc) : Math.max(hx, ts.x + 20 * tsc);
          hy = Math.max((tg.y ?? ground) - 320 * tsc, Math.min(hy, (tg.y ?? ground) - 40 * tsc));
        }
        const col = e.style === 'magic' ? '#7dd3fc' : e.style === 'blunt' ? '#fde2c0' : '#fde68a';
        hitNodes.push(
          <g key={`h${i}`}>
            <ShockwaveRing frame={f} triggerFrame={t0f} x={hx} y={hy} maxRadius={70 + e.power * 60} color={col} accent="#ffffff" duration={11 + e.power * 2} />
            <Sparks f={f} t0={t0f} x={hx} y={hy} n={7 + e.power * 4} color={col} dir={as.face} />
            {e.style === 'blunt' && <Dust f={f} t0={t0f} x={hx} y={(tg?.y ?? ground) - 10} n={4 + e.power * 2} />}
          </g>
        );
        screenNodes.push(<FlashPop key={`hf${i}`} frame={f} triggerFrame={t0f} peakOpacity={0.1 + e.power * 0.1} duration={4 + e.power} color="#fff7e0" />);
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

    def.actors.forEach((a) => {
      compiled[a.id].segs.forEach((sgm, k) => {
        if (sgm.kind === 'react' && sgm.move?.dust !== undefined) {
          const td = Math.round((sgm.start + sgm.move.dust / FPS) * FPS);
          const xx = lerp(sgm.x0, sgm.x1, 0.9);
          hitNodes.push(<Dust key={`fd${a.id}${k}`} f={f} t0={td} x={xx} y={(a.y ?? ground) - 6} n={7} />);
        }
      });
    });

    const fgT = `translate(960 540) scale(${z}) translate(${-camX} ${-camY})`;
    const bgT = `translate(960 540) scale(${z}) translate(-960 ${-camY})`;
    const parForSet = def.pan === false ? () => 'translate(0,0)' : (k: number) => `translate(${-(camX - 960) * k} 0)`;

    const world = (
      <>
        {def.set && (
          <g transform={bgT}>
            <LeonSet id={def.set} f={f + (def.setT ?? 0)} par={parForSet} />
          </g>
        )}
        <g transform={fgT}>
          {def.set && !def.hideGroundProps && <GroundProps ground={ground} camX={camX} tone={def.groundTone ?? '#4A4438'} />}
          {def.deco?.(ctx)}
          {order.map((a) => {
            if (a.hidden || (a.vis && (t < a.vis[0] || t > a.vis[1]))) return null;
            const al = a.alpha ? lerp(a.alpha[2], a.alpha[3], clamp01((t - a.alpha[0]) / Math.max(1e-6, a.alpha[1] - a.alpha[0]))) : 1;
            const flt = a.filter ?? (def.light ? charLight(def.light[0], def.light[1], def.light[2] ?? 'matte') : undefined);
            return (
              <g key={a.id} opacity={(a.opacity ?? 1) * al} style={flt ? { filter: flt } : undefined}>
                {actorEls[a.id]}
              </g>
            );
          })}
          {hitNodes}
          {def.front?.(ctx)}
        </g>
      </>
    );

    return (
      <>
        <CharacterLightDefs />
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
      </>
    );
  };
  return Shot;
}

export const shots = (defs: ShotDef[]): SceneEntry[] => defs.map((d) => ({ s: d.s, e: d.e, C: makeShot(d) }));
