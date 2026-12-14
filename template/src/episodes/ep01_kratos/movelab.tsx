// Verification lab: renders one move (or walk / pose) as a strip of frames so animation can be judged from stills.
//   remotion still ... MoveLab out.png --props='{"move":"slash","react":"knockback","weapon":"leviathan_axe"}'
import React from 'react';
import { AbsoluteFill, getInputProps } from 'remotion';
import { compileActor, evalActor, walkJoints, REST } from '../../action';
import type { ActorState } from '../../action';
import { MOVES, POSES } from '../../moves';
import { KratosRig, GowNpcRig, GowNpcId, GowWeapon } from './gow_figures';

type Props = { move?: string; react?: string; weapon?: GowWeapon; rig?: string; era?: 'youth' | 'captain' | 'greek' | 'norse'; tgt?: GowNpcId; face?: 1 | -1; mode?: 'move' | 'walk' | 'run' | 'pose'; pose?: string; frames?: number[]; scale?: number };

export const MoveLab: React.FC = () => {
  const p = getInputProps() as Props;
  const face = p.face ?? 1;
  const sc = p.scale ?? 0.92;
  const GY = 640;
  const era = p.era ?? 'greek';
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
      const j = walkJoints(phase, 1, run);
      const j2 = face === -1 ? { ...j } : j;
      const x = 110 + i * 190;
      cells.push(
        <g key={i}>
          <KratosRig x={x} y={GY - 222 * sc} s={sc} era={era} joints={{ ...j2, wr: 16, lwr: 16 }} facing={face} />
          {label(x, `phase ${(i / n).toFixed(1)}`)}
        </g>
      );
    }
  } else if (p.mode === 'pose') {
    const names = (p.pose ?? 'kneel').split(',');
    names.forEach((n, i) => {
      const x = 160 + i * 230;
      const j = { ...REST, ...POSES[n] };
      cells.push(
        <g key={n}>
          <KratosRig x={x} y={GY - 222 * sc} s={sc} era={era} joints={j} facing={face} heldWeapon={p.weapon ?? 'none'} />
          {label(x, n)}
        </g>
      );
    });
  } else {
    const mv = MOVES[p.move ?? 'slash'];
    const contact = mv.contact ?? 0;
    const fr = p.frames ?? (mv.contact !== undefined ? [0, contact - 5, contact - 2, contact, contact + 3, contact + 8, contact + 16, mv.dur - 1] : [0, 6, 12, 18, 24, mv.dur - 1].filter((v) => v <= mv.dur));
    const att = compileActor({ id: 'a', scale: sc, x: 0, face, carry: p.weapon === 'draupnir_spear' || p.weapon === 'spartan_spear' ? -14 : 16, beats: [{ at: 0, do: 'move', move: mv.id }] }, MOVES);
    const tgtBeats = p.react && contact ? [{ at: contact / 30, do: 'react' as const, move: p.react }] : [{ at: 0, do: 'stand' as const }];
    const tgt = compileActor({ id: 't', scale: sc, x: 0, face: (face === 1 ? -1 : 1) as 1 | -1, carry: 0, beats: tgtBeats }, MOVES);
    fr.forEach((f, i) => {
      const W = 1920 / fr.length;
      const cx = W / 2 + i * W;
      const sa: ActorState = evalActor(att, f / 30);
      const sb: ActorState = evalActor(tgt, f / 30);
      cells.push(
        <g key={i}>
          <KratosRig x={cx - 120 * face + sa.x} y={GY - 222 * sc} s={sc} era={era} joints={sa.j} facing={sa.face} tilt={sa.tilt} lift={sa.lift} heldWeapon={p.weapon ?? 'none'} browState={sa.expr.brow} mouthState={sa.expr.mouth} />
          {p.react || contact ? <GowNpcRig id={p.tgt ?? 'ares'} x={cx + 150 * face + sb.x} y={GY - 222 * sc * 1.1} s={sc * 1.1} joints={sb.j} facing={sb.face} tilt={sb.tilt} lift={sb.lift} browState={sb.expr.brow} mouthState={sb.expr.mouth} /> : null}
          {label(cx, `f${f}${f === contact ? ' ★' : ''}`)}
        </g>
      );
    });
  }
  return (
    <AbsoluteFill style={{ background: '#2b2f3a' }}>
      <svg width={1920} height={760} viewBox="0 0 1920 760">
        <rect x={0} y={GY} width={1920} height={120} fill="#3b4150" />
        <line x1={0} y1={GY} x2={1920} y2={GY} stroke="#94a3b8" strokeWidth={2} />
        {cells}
      </svg>
    </AbsoluteFill>
  );
};
