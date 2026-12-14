// Story props & set dressing for ep01_kratos (world-space SVG; every one is a pure function of time).
import React from 'react';
import { C, clamp } from '../../theme';
import { ArticulatedArm } from '../../figures';
import { INK, LightPool, SoftShadow, lw } from '../../look';
import { FlameCluster } from '../../live';
import { interpolate } from 'remotion';

const ink = () => INK();

/** Ash-white forearms with spiralling chain burns (opening close-ups). */
export const AshForearms: React.FC<{ f: number; scale: number; cx: number; cy: number; glow: number; skin?: string; shade?: string }> = ({ f, scale, cx, cy, glow, skin = C.kratosAshBase, shade = C.kratosAshShadow }) => {
  const sway = Math.sin(f / 40) * 2;
  const arm = (side: 1 | -1) => {
    const sx = side * 62;
    const upper = 180;
    const fore = 180 + side * (10 + sway);
    const r1 = (upper * Math.PI) / 180;
    const ex = sx + Math.sin(r1) * 70;
    const ey = Math.cos(r1) * 70;
    const r2 = (fore * Math.PI) / 180;
    const wx = ex + Math.sin(r2) * 64;
    const wy = ey + Math.cos(r2) * 64;
    const len = Math.hypot(wx - ex, wy - ey);
    const bands = Array.from({ length: 6 }).map((_, k) => {
      const t = 0.12 + k * 0.15;
      const px = ex + (wx - ex) * t;
      const py = ey + (wy - ey) * t;
      const nx = -(wy - ey) / len;
      const ny = (wx - ex) / len;
      const w = 15 - k * 0.9;
      return { x1: px - nx * w, y1: py - ny * w - 5, x2: px + nx * w, y2: py + ny * w + 5 };
    });
    return (
      <g key={side}>
        <ArticulatedArm sx={sx} sy={0} upperAngle={upper} forearmAngle={fore} upperLen={70} forearmLen={64} wShoulder={22} wElbow={16} wWrist={11} sleeveFill={skin} skinFill={skin} shadowFill={shade} sleeveToElbow={false} handPose="open" rimColor="#ffffff" muscle />
        {bands.map((b, k) => (
          <g key={k}>
            <line x1={b.x1} y1={b.y1} x2={b.x2} y2={b.y2} stroke="#5b4f4a" strokeWidth={4.2} strokeLinecap="round" />
            <line x1={b.x1} y1={b.y1} x2={b.x2} y2={b.y2} stroke="#ff7a2e" strokeWidth={2.2} strokeLinecap="round" opacity={glow} />
          </g>
        ))}
      </g>
    );
  };
  return (
    <g transform={`translate(${cx},${cy}) scale(${scale})`}>
      {arm(-1)}
      {arm(1)}
    </g>
  );
};

export const Brazier: React.FC<{ x: number; y: number; f: number; s?: number }> = ({ x, y, f, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <SoftShadow y={80} rx={120} ry={16} opacity={0.5} />
    <path d="M -90 -40 L 90 -40 L 60 20 L -60 20 Z" fill="#5b4636" stroke={ink()} strokeWidth={lw(3)} />
    <path d="M -40 20 L -60 80 M 40 20 L 60 80 M 0 20 L 0 80" stroke="#3a2b22" strokeWidth={7} strokeLinecap="round" />
    <FlameCluster x={0} y={-40} s={0.55} f={f} />
    <LightPool x={0} y={-60} r={420} color="#ff9a4d" strength={0.5} flicker={1} />
  </g>
);

export const Campfire: React.FC<{ x: number; y: number; f: number; s?: number }> = ({ x, y, f, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <LightPool x={0} y={-30} r={520} color="#ffb067" strength={0.55} flicker={1} />
    <SoftShadow y={6} rx={110} ry={14} opacity={0.5} />
    <rect x={-70} y={-14} width={140} height={20} rx={9} fill="#5a3a24" stroke={ink()} strokeWidth={lw(2.6)} transform="rotate(-8)" />
    <rect x={-70} y={-14} width={140} height={20} rx={9} fill="#6a4630" stroke={ink()} strokeWidth={lw(2.6)} transform="rotate(10)" />
    <FlameCluster x={0} y={-8} s={0.7} f={f} />
  </g>
);

export const TrainingPost: React.FC<{ x: number; y: number; s?: number; t: number; hits: number[] }> = ({ x, y, s = 1, t, hits }) => {
  const last = hits.filter((h) => h <= t).pop();
  const k = last === undefined ? 0 : Math.exp(-(t - last) * 7) * Math.sin((t - last) * 38);
  return (
    <g transform={`translate(${x},${y}) scale(${s}) rotate(${k * 5} 0 0)`}>
      <SoftShadow y={4} rx={46} ry={9} opacity={0.4} />
      <rect x={-22} y={-300} width={44} height={300} rx={8} fill="#7a5235" stroke={ink()} strokeWidth={lw(3)} />
      <path d="M -22 -240 L 22 -228 M -22 -170 L 22 -158 M -22 -110 L 22 -100" stroke="#4a2f1b" strokeWidth={3} />
      <rect x={-34} y={-310} width={68} height={22} rx={6} fill="#8a6240" stroke={ink()} strokeWidth={lw(2.6)} />
    </g>
  );
};

export const Bed: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <SoftShadow y={6} rx={230} ry={16} opacity={0.4} />
    <rect x={-230} y={-90} width={460} height={34} rx={8} fill="#7a5235" stroke={ink()} strokeWidth={lw(3)} />
    <rect x={-222} y={-60} width={20} height={64} fill="#5a3a24" stroke={ink()} strokeWidth={lw(2.4)} />
    <rect x={202} y={-60} width={20} height={64} fill="#5a3a24" stroke={ink()} strokeWidth={lw(2.4)} />
    <path d="M -210 -94 Q 0 -120 210 -94 L 210 -60 L -210 -60 Z" fill="#e8dcc4" stroke={ink()} strokeWidth={lw(2.6)} />
    <path d="M -40 -90 Q 60 -114 210 -92 L 210 -62 L -40 -62 Z" fill="#a3352b" stroke={ink()} strokeWidth={lw(2.4)} />
    <ellipse cx={-176} cy={-102} rx={44} ry={16} fill="#f1eadb" stroke={ink()} strokeWidth={lw(2.2)} />
  </g>
);

/** Double oak doors: closed until openT, then swing open. */
export const Door: React.FC<{ x: number; y: number; t: number; openT: number; s?: number }> = ({ x, y, t, openT, s = 1 }) => {
  const p = interpolate(t, [openT, openT + 0.28], [0, 1], clamp);
  const sq = 1 - p * 0.9;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <rect x={-170} y={-380} width={340} height={380} fill="#1a1210" stroke={ink()} strokeWidth={lw(4)} />
      <rect x={-150} y={-360} width={300} height={360} fill={p > 0.1 ? '#ff9a4d' : '#2a1d14'} opacity={p > 0.1 ? 0.85 * p : 1} />
      <g transform={`translate(-150,0) scale(${sq},1)`}>
        <rect x={0} y={-360} width={150} height={360} fill="#5b3a22" stroke={ink()} strokeWidth={lw(3)} />
        <path d="M 30 -360 L 30 0 M 75 -360 L 75 0 M 120 -360 L 120 0" stroke="#3a2415" strokeWidth={3} />
        <circle cx={130} cy={-190} r={9} fill="#d4af37" stroke={ink()} strokeWidth={lw(2)} />
      </g>
      <g transform={`translate(150,0) scale(${-sq},1)`}>
        <rect x={0} y={-360} width={150} height={360} fill="#5b3a22" stroke={ink()} strokeWidth={lw(3)} />
        <path d="M 30 -360 L 30 0 M 75 -360 L 75 0 M 120 -360 L 120 0" stroke="#3a2415" strokeWidth={3} />
        <circle cx={130} cy={-190} r={9} fill="#d4af37" stroke={ink()} strokeWidth={lw(2)} />
      </g>
    </g>
  );
};

/** A column that stands until fallT, then topples (dir = +1 right, -1 left) and thuds. */
export const FallingColumn: React.FC<{ x: number; y: number; h?: number; t: number; fallT: number; dir?: 1 | -1 }> = ({ x, y, h = 420, t, fallT, dir = 1 }) => {
  const p = interpolate(t, [fallT, fallT + 0.9], [0, 1], clamp);
  const ang = dir * 88 * p * p * p;
  const shake = t > fallT && t < fallT + 0.9 ? Math.sin(t * 90) * 1.5 : 0;
  return (
    <g transform={`translate(${x + shake},${y})`}>
      <g transform={`rotate(${ang})`}>
        <rect x={-30} y={-h} width={60} height={h} fill="#e8e1d3" stroke={ink()} strokeWidth={lw(3)} />
        {[-14, 0, 14].map((cx) => (
          <line key={cx} x1={cx} y1={-h + 10} x2={cx} y2={-8} stroke="#b9b09f" strokeWidth={3} />
        ))}
        <rect x={-42} y={-h - 18} width={84} height={22} fill="#f5f0e4" stroke={ink()} strokeWidth={lw(3)} />
        <rect x={-40} y={-18} width={80} height={20} fill="#d9d1c3" stroke={ink()} strokeWidth={lw(3)} />
      </g>
    </g>
  );
};

export const Throne: React.FC<{ x: number; y: number; s?: number; glow?: number }> = ({ x, y, s = 1, glow = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <SoftShadow y={6} rx={190} ry={18} opacity={0.5} />
    {glow > 0 && <LightPool x={0} y={-160} r={380} color="#ffd98a" strength={0.5 * glow} />}
    <rect x={-120} y={-330} width={240} height={330} rx={10} fill="#b58a2c" stroke={ink()} strokeWidth={lw(4)} />
    <rect x={-96} y={-300} width={192} height={250} rx={8} fill="#7a1f1f" stroke={ink()} strokeWidth={lw(3)} />
    <path d="M -120 -330 L -90 -400 L -50 -340 L 0 -420 L 50 -340 L 90 -400 L 120 -330 Z" fill="#d4af37" stroke={ink()} strokeWidth={lw(3)} strokeLinejoin="round" />
    <rect x={-150} y={-140} width={36} height={140} fill="#b58a2c" stroke={ink()} strokeWidth={lw(3)} />
    <rect x={114} y={-140} width={36} height={140} fill="#b58a2c" stroke={ink()} strokeWidth={lw(3)} />
    <rect x={-120} y={-80} width={240} height={26} fill="#d4af37" stroke={ink()} strokeWidth={lw(3)} />
  </g>
);

/** Heavy storm-sea cliff edge (right side drops away). */
export const CliffEdge: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}>
    <path d="M -2200 0 L 0 0 L 40 30 L 20 120 L 60 300 L 0 700 L -2200 700 Z" fill="#6b5a4a" stroke={ink()} strokeWidth={lw(3)} />
    <path d="M -300 20 L 0 0 M -600 60 L -380 40" stroke="#4a3b2e" strokeWidth={4} />
  </g>
);

/** Bronze glow orb / divine light used for hope, Pandora's box and revelations. */
export const GlowOrb: React.FC<{ x: number; y: number; r: number; color?: string; f: number; strength?: number }> = ({ x, y, r, color = '#bfe8ff', f, strength = 0.8 }) => (
  <g>
    <LightPool x={x} y={y} r={r * 2.4} color={color} strength={strength * 0.6} />
    <circle cx={x} cy={y} r={r * (1 + Math.sin(f / 7) * 0.06)} fill={color} opacity={0.9} />
    <circle cx={x} cy={y} r={r * 0.55} fill="#ffffff" />
  </g>
);

export const PandoraBox: React.FC<{ x: number; y: number; s?: number; open?: number; f: number }> = ({ x, y, s = 1, open = 0, f }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {open > 0 && <LightPool x={0} y={-60} r={420 * open} color="#c4b5fd" strength={0.8 * open} />}
    <rect x={-60} y={-90} width={120} height={90} fill="#3b2f5a" stroke={ink()} strokeWidth={lw(3)} />
    <g transform={`translate(-60,-90) rotate(${-open * 70})`}>
      <rect x={0} y={-22} width={120} height={22} fill="#52407d" stroke={ink()} strokeWidth={lw(3)} />
    </g>
    <path d="M -50 -60 L 50 -60 M -50 -30 L 50 -30" stroke="#d4af37" strokeWidth={5} />
    {open > 0 && Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={Math.sin(i * 2 + f / 12) * 50} cy={-100 - ((f * 3 + i * 40) % 260) * open} r={4 + (i % 3)} fill="#ddd6fe" opacity={0.8} />)}
  </g>
);

/** Plank-walled Norse cabin interior (screen-sized, drawn in world space around x=960). */
export const WoodRoom: React.FC<{ f: number; glow?: number }> = ({ f, glow = 1 }) => (
  <g>
    <rect x={-400} y={-200} width={2720} height={1500} fill="#4a3324" />
    {Array.from({ length: 26 }).map((_, i) => (
      <line key={i} x1={-400 + i * 110} y1={-200} x2={-400 + i * 110} y2={1300} stroke="#33210f" strokeWidth={4} opacity={0.7} />
    ))}
    <rect x={-400} y={840} width={2720} height={460} fill="#5b3f27" />
    {Array.from({ length: 9 }).map((_, i) => (
      <line key={i} x1={-400} y1={870 + i * 40} x2={2320} y2={870 + i * 40} stroke="#3a2715" strokeWidth={3} opacity={0.7} />
    ))}
    <rect x={1280} y={260} width={300} height={260} fill="#9fb4c8" stroke={ink()} strokeWidth={lw(5)} />
    <path d="M 1430 260 L 1430 520 M 1280 390 L 1580 390" stroke="#4a3324" strokeWidth={10} />
    <path d="M 160 840 L 160 380 Q 160 300 260 300 L 460 300 Q 560 300 560 380 L 560 840 Z" fill="#3a2e28" stroke={ink()} strokeWidth={lw(4)} />
    <LightPool x={360} y={760} r={520 * glow} color="#ff9a4d" strength={0.6 * glow} flicker={1} />
    <FlameCluster x={360} y={830} s={0.8} f={f} />
  </g>
);
