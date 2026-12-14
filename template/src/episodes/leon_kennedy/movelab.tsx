// Verification lab for leon_kennedy: renders poses, walks, runs, or moves as a still strip.
import React from 'react';
import { AbsoluteFill, getInputProps } from 'remotion';
import { compileActor, evalActor, walkJoints, REST } from '../../action';
import type { ActorState } from '../../action';
import { MOVES, POSES } from '../../moves';
import { CwiRig, CwiId, lookOf } from './leon_figures';
import type { PropId } from './leon_props';

type Props = {
  id?: CwiId;
  stage?: string;
  prop?: PropId | 'none';
  move?: string;
  react?: string;
  tgt?: CwiId;
  tgtStage?: string;
  face?: 1 | -1;
  mode?: 'move' | 'walk' | 'run' | 'pose';
  pose?: string;
  frames?: number[];
  scale?: number;
};

export const MoveLab: React.FC = () => {
  const p = getInputProps() as Props;
  const id: CwiId = p.id ?? 'leon';
  const stage = p.stage ?? 'agent_2004';
  const face = p.face ?? 1;
  const lk = lookOf(id, stage);
  const sc = (p.scale ?? 1.05) * lk.h;
  const GY = 640;
  const cells: React.ReactNode[] = [];
  const label = (x: number, txt: string) => (
    <text key={`l${x}`} x={x} y={GY + 44} textAnchor="middle" fill="#cbd5e1" fontSize={22} fontWeight={700} fontFamily="system-ui">
      {txt}
    </text>
  );

  if (p.mode === 'walk' || p.mode === 'run') {
    const n = 10;
    const run = p.mode === 'run';
    for (let i = 0; i < n; i++) {
      const phase = (i / n) * Math.PI * 2;
      const j = walkJoints(phase, face, run);
      const x = 110 + i * 190;
      cells.push(
        <g key={i}>
          <CwiRig id={id} stage={stage} x={x} y={GY - 222 * sc} s={sc} joints={j} facing={face} prop={p.prop ?? 'none'} />
          {label(x, `phase ${(i / n).toFixed(1)}`)}
        </g>
      );
    }
  } else if (p.mode === 'pose') {
    const names = (p.pose ?? 'aim,kneel,sit,carry').split(',');
    const step = 1920 / Math.max(1, names.length);
    names.forEach((n, i) => {
      const x = step * (i + 0.5);
      const base = { ...REST, ...POSES[n] };
      const j = face === -1 ? { ...base, rU: -base.lU, rF: -base.lF, lU: -base.rU, lF: -base.rF, rT: -base.lT, rS: -base.lS, lT: -base.rT, lS: -base.rS, lean: -base.lean, head: -base.head, lwr: base.wr === undefined ? undefined : -base.wr, wr: base.lwr === undefined ? undefined : -base.lwr } : base;
      cells.push(
        <g key={`${n}-${i}`}>
          <CwiRig id={id} stage={stage} x={x} y={GY - 222 * sc} s={sc} joints={j} facing={face} prop={p.prop ?? 'pistol'} />
          {label(x, `${n}${face === -1 ? ' (L)' : ''}`)}
        </g>
      );
    });
  } else {
    const mv = MOVES[p.move ?? 'slash'];
    const contact = mv.contact ?? 0;
    const fr = p.frames ?? (mv.contact !== undefined ? [0, contact - 5, contact - 2, contact, contact + 3, contact + 8, contact + 16, mv.dur - 1] : [0, 6, 12, 18, 24, mv.dur - 1].filter((v) => v <= mv.dur));
    const att = compileActor({ id: 'a', scale: sc, x: 0, face, carry: 16, beats: [{ at: 0, do: 'move', move: mv.id }] }, MOVES);
    const tgtBeats = p.react && contact ? [{ at: contact / 30, do: 'react' as const, move: p.react }] : [{ at: 0, do: 'stand' as const }];
    const tgt = compileActor({ id: 't', scale: sc, x: 0, face: (face === 1 ? -1 : 1) as 1 | -1, carry: 0, beats: tgtBeats }, MOVES);
    fr.forEach((f, i) => {
      const W = 1920 / fr.length;
      const cx = W / 2 + i * W;
      const sa: ActorState = evalActor(att, f / 30);
      const sb: ActorState = evalActor(tgt, f / 30);
      cells.push(
        <g key={i}>
          <CwiRig id={id} stage={stage} x={cx - 120 * face + sa.x} y={GY - 222 * sc} s={sc} joints={sa.j} facing={sa.face} tilt={sa.tilt} lift={sa.lift} prop={p.prop ?? 'knife'} browState={sa.expr.brow} mouthState={sa.expr.mouth} />
          {p.react || contact ? <CwiRig id={p.tgt ?? 'krauser'} stage={p.tgtStage ?? 'merc_2004'} x={cx + 150 * face + sb.x} y={GY - 222 * sc * 1.08} s={sc * 1.08} joints={sb.j} facing={sb.face} tilt={sb.tilt} lift={sb.lift} browState={sb.expr.brow} mouthState={sb.expr.mouth} /> : null}
          {label(cx, `f${f}${f === contact ? ' ★' : ''}`)}
        </g>
      );
    });
  }

  return (
    <AbsoluteFill style={{ background: '#1e2430' }}>
      <svg width={1920} height={760} viewBox="0 0 1920 760">
        <rect x={0} y={GY} width={1920} height={120} fill="#2d3546" />
        <line x1={0} y1={GY} x2={1920} y2={GY} stroke="#94a3b8" strokeWidth={2} />
        {cells}
      </svg>
    </AbsoluteFill>
  );
};
