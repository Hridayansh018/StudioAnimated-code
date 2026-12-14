import React, { useId } from 'react';
import { interpolate, spring, useVideoConfig } from 'remotion';
import { BOUNCE, FPS, clamp } from './theme';

// All full-frame effects default their size to the active composition (9:16 or 16:9).
// Pass w/h explicitly only when drawing into a sub-region.
const useDims = (w?: number, h?: number) => {
  const cfg = useVideoConfig();
  return { W: w ?? cfg.width, H: h ?? cfg.height };
};

// SVG ids must be unique per instance and must not contain ':' or '«»' (React's useId format).
const useSafeId = (prefix: string) => `${prefix}_${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

// Exit helper shared by pop-up style overlays: 1 -> 0 over `frames` after exitFrame.
const exitFactor = (frame: number, exitFrame: number | undefined, frames = 8) =>
  exitFrame === undefined ? 1 : interpolate(frame, [exitFrame, exitFrame + frames], [1, 0], clamp);

// ─────────────────────────────────────────────────────────────────────────────
// Hitstop: freezes motion for `hold` frames at each impact, then resumes.
// Feed the returned frame to character/prop motion only; keep FX on the raw frame
// so flashes and shockwaves still fire on the true impact frame.
export type Hit = { at: number; hold?: number };
export const applyHitstop = (frame: number, hits: Hit[]) =>
  hits.reduce((acc, { at, hold = 2 }) => acc - Math.min(Math.max(frame - at, 0), hold), frame);

// 1. Flash Pop (White or custom tinted strobe flash)
export const FlashPop: React.FC<{
  frame: number;
  triggerFrame: number;
  duration?: number;
  color?: string;
  peakOpacity?: number;
  w?: number;
  h?: number;
}> = ({ frame, triggerFrame, duration = 8, color = '#ffffff', peakOpacity = 0.88, w, h }) => {
  const { W, H } = useDims(w, h);
  const delta = frame - triggerFrame;
  if (delta < 0 || delta > duration) return null;
  const opacity = interpolate(delta, [0, 1, duration], [peakOpacity, peakOpacity * 0.8, 0], clamp);
  return <rect width={W} height={H} fill={color} opacity={opacity} pointerEvents="none" />;
};

// 2. Negative / High-Contrast Impact Frame (1-2 frames on climax hits)
// Must be the last child of the SVG it should invert (difference blends with what is under it).
export const NegativeImpactFrame: React.FC<{
  frame: number;
  triggerFrame: number;
  frames?: number;
  w?: number;
  h?: number;
}> = ({ frame, triggerFrame, frames = 2, w, h }) => {
  const { W, H } = useDims(w, h);
  const delta = frame - triggerFrame;
  if (delta < 0 || delta >= frames) return null;
  return <rect width={W} height={H} fill="#ffffff" style={{ mixBlendMode: 'difference' }} pointerEvents="none" />;
};

// 3. Radial Shockwave Ring (Expanding energy / impact ring)
export const ShockwaveRing: React.FC<{
  frame: number;
  triggerFrame: number;
  x: number;
  y: number;
  maxRadius?: number;
  color?: string;
  accent?: string;
  duration?: number;
  squash?: number; // <1 flattens the ring onto a ground/water plane
}> = ({ frame, triggerFrame, x, y, maxRadius = 420, color = '#ffffff', accent = '#fbbf24', duration = 18, squash = 1 }) => {
  const delta = frame - triggerFrame;
  if (delta < 0 || delta > duration) return null;
  const p = delta / duration;
  const r = interpolate(p, [0, 1], [18, maxRadius], clamp);
  // Inner accent ring leads slightly (faster) then thins out first.
  const rInner = interpolate(p, [0, 1], [10, maxRadius * 0.82], clamp);
  const op = interpolate(p, [0, 0.25, 1], [0.95, 0.75, 0], clamp);
  const sw = interpolate(p, [0, 1], [16, 2], clamp);
  return (
    <g transform={`translate(${x},${y}) scale(1, ${squash})`} pointerEvents="none">
      <circle cx={0} cy={0} r={r} fill="none" stroke={color} strokeWidth={sw} opacity={op} />
      <circle cx={0} cy={0} r={rInner} fill="none" stroke={accent} strokeWidth={sw * 0.45} opacity={op * 0.6} />
    </g>
  );
};

// 4. Screen Crack Overlay (Animated shattering glass / impact fracture lines)
export const ScreenCrack: React.FC<{
  frame: number;
  triggerFrame: number;
  x?: number;
  y?: number;
  duration?: number;
  color?: string;
}> = ({ frame, triggerFrame, x, y, duration = 26, color = '#f8fafc' }) => {
  const { W, H } = useDims();
  const delta = frame - triggerFrame;
  if (delta < 0 || delta > duration) return null;
  const grow = interpolate(delta, [0, 4], [0.25, 1], clamp);
  const op = interpolate(delta, [0, 4, Math.max(5, duration - 6), duration], [0.95, 0.85, 0.7, 0], clamp);
  const k = Math.max(W, H) / 1920; // scale ray length to frame size
  const rays = [
    'M 0 0 L -140 -260 L -210 -410',
    'M 0 0 L 180 -210 L 340 -360',
    'M 0 0 L 290 95 L 470 160',
    'M 0 0 L 120 310 L 190 520',
    'M 0 0 L -220 240 L -380 420',
    'M 0 0 L -310 -40 L -500 -90',
    'M -70 -130 L -180 -95',
    'M 90 -105 L 130 -250',
  ];
  return (
    <g transform={`translate(${x ?? W / 2},${y ?? H / 2}) scale(${grow * k})`} opacity={op} pointerEvents="none">
      {rays.map((d, i) => (
        <path key={i} d={d} stroke={color} strokeWidth={i < 6 ? 4 : 2.2} fill="none" strokeLinecap="round" />
      ))}
      <circle cx={0} cy={0} r={14} fill={color} opacity={0.8} />
    </g>
  );
};

// 5. Chromatic Aberration — a real channel split of the wrapped artwork.
// Red channel shifts left, green+blue shift right, recombined with a screen blend.
// Use as a wrapper: <ChromaticSplit offset={8}>{artwork}</ChromaticSplit>. offset 0 = passthrough.
export const ChromaticSplit: React.FC<{
  offset?: number;
  active?: boolean;
  children: React.ReactNode;
}> = ({ offset = 10, active = true, children }) => {
  const id = useSafeId('rgbSplit');
  if (!active || offset === 0) return <>{children}</>;
  return (
    <g>
      <defs>
        <filter id={id} x="-5%" y="0%" width="110%" height="100%" colorInterpolationFilters="sRGB">
          <feOffset in="SourceGraphic" dx={-offset} dy={0} result="shiftL" />
          <feColorMatrix in="shiftL" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red" />
          <feOffset in="SourceGraphic" dx={offset} dy={0} result="shiftR" />
          <feColorMatrix in="shiftR" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="cyan" />
          <feBlend in="red" in2="cyan" mode="screen" />
        </filter>
      </defs>
      <g filter={`url(#${id})`}>{children}</g>
    </g>
  );
};

// Pulse envelope for chroma offset around an impact: peak at trigger, gone after `duration`.
export const chromaPulse = (frame: number, triggerFrame: number, peak = 12, duration = 6) => {
  const d = frame - triggerFrame;
  if (d < 0 || d > duration) return 0;
  return interpolate(d, [0, duration], [peak, 0], clamp);
};

// 6. VHS Glitch Overlay (Scanlines + Tracking Tear Bars + Static Jitter)
export const VhsGlitch: React.FC<{
  frame: number;
  intensity?: number;
  w?: number;
  h?: number;
}> = ({ frame, intensity = 1, w, h }) => {
  const { W, H } = useDims(w, h);
  const barY1 = ((frame * 73) % (H - 120)) + 20;
  const barY2 = ((frame * 137 + 420) % (H - 120)) + 20;
  const jitterX = Math.sin(frame * 3.7) * 14 * intensity;
  const lines = Math.round(H / 40);

  return (
    <g pointerEvents="none">
      <rect width={W} height={H} fill="rgba(15, 23, 42, 0.14)" />
      {Array.from({ length: lines }).map((_, i) => (
        <rect key={i} x={0} y={i * (H / lines)} width={W} height={2} fill="rgba(255,255,255,0.08)" />
      ))}
      <g transform={`translate(${jitterX}, 0)`}>
        <rect x={0} y={barY1} width={W} height={18 * intensity} fill="rgba(56, 189, 248, 0.28)" />
        <rect x={-jitterX * 1.4} y={barY2} width={W} height={10 * intensity} fill="rgba(244, 63, 94, 0.25)" />
        <rect x={40} y={barY1 + 26} width={W * 0.65} height={5} fill="rgba(255, 255, 255, 0.45)" />
      </g>
    </g>
  );
};

// 7. Rewind Overlay (◄◄ REWIND HUD + Scrub Streaks)
export const RewindOverlay: React.FC<{
  frame: number;
  label?: string;
  w?: number;
  h?: number;
}> = ({ frame, label = '◄◄ REWIND', w, h }) => {
  const { W, H } = useDims(w, h);
  const blink = frame % 12 < 8;
  return (
    <g pointerEvents="none">
      <rect width={W} height={H} fill="rgba(15, 23, 42, 0.22)" />
      {Array.from({ length: 10 }).map((_, i) => {
        const y = (i * 190 + frame * 45) % H;
        return <rect key={i} x={0} y={y} width={W} height={4} fill="rgba(248, 250, 252, 0.24)" />;
      })}
      {blink && (
        <g transform={`translate(${W * 0.074}, ${H * 0.115})`}>
          <rect x={0} y={0} width={Math.max(280, label.length * 18)} height={58} rx={12} fill="rgba(15, 23, 42, 0.82)" stroke="#38bdf8" strokeWidth={2.5} />
          <text x={Math.max(280, label.length * 18) / 2} y={39} textAnchor="middle" fill="#f8fafc" fontSize={28} fontWeight={900} fontFamily="monospace">
            {label}
          </text>
        </g>
      )}
    </g>
  );
};

// 8. Glitch Rewind (Real RGB split of `children` + VHS Glitch + Rewind Scrub)
export const GlitchRewind: React.FC<{
  frame: number;
  label?: string;
  w?: number;
  h?: number;
  children?: React.ReactNode;
}> = ({ frame, label = '◄◄ GLITCH REWIND', w, h, children }) => (
  <g pointerEvents="none">
    {children && <ChromaticSplit offset={8 + (frame % 4) * 3}>{children}</ChromaticSplit>}
    <VhsGlitch frame={frame} intensity={1.25} w={w} h={h} />
    <RewindOverlay frame={frame} label={label} w={w} h={h} />
  </g>
);

// 9. Object Pop-Up Wrapper (Elastic overshoot bounce for props, items, clues)
export const ObjectPopup: React.FC<{
  frame: number;
  triggerFrame: number;
  exitFrame?: number;
  x: number;
  y: number;
  children: React.ReactNode;
}> = ({ frame, triggerFrame, exitFrame, x, y, children }) => {
  const delta = frame - triggerFrame;
  if (delta < 0) return null;
  const out = exitFactor(frame, exitFrame);
  if (out <= 0) return null;
  const s = spring({ frame: delta, fps: FPS, config: BOUNCE }) * (0.85 + 0.15 * out);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={Math.min(1, s * 1.4) * out}>
      {children}
    </g>
  );
};

// 10. Emotion & Reaction Pop-Up Badge ('!' | '?' | 'sweat' | 'anger')
export const EmotionBadge: React.FC<{
  frame: number;
  triggerFrame: number;
  x: number;
  y: number;
  kind: 'alert' | 'question' | 'sweat' | 'anger';
  scale?: number;
  hold?: number; // total frames on screen (fade over last 9)
}> = ({ frame, triggerFrame, x, y, kind, scale = 1, hold = 45 }) => {
  const delta = frame - triggerFrame;
  if (delta < 0 || delta > hold) return null;
  const s = spring({ frame: delta, fps: FPS, config: BOUNCE }) * scale;
  const fadeOut = interpolate(delta, [hold - 9, hold], [1, 0], clamp);

  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={fadeOut} pointerEvents="none">
      {kind === 'sweat' ? (
        <path d="M 0 -20 C 12 -6 12 10 0 14 C -12 10 -12 -6 0 -20 Z" fill="#38bdf8" stroke="#f8fafc" strokeWidth={2.5} />
      ) : kind === 'anger' ? (
        <g stroke="#ef4444" strokeWidth={5} fill="none" strokeLinecap="round">
          <path d="M -16 -6 Q -6 -6 -6 -16 M 16 -6 Q 6 -6 6 -16 M -16 6 Q -6 6 -6 16 M 16 6 Q 6 6 6 16" />
        </g>
      ) : (
        <g>
          <circle cx={0} cy={0} r={26} fill={kind === 'alert' ? '#ef4444' : '#f59e0b'} stroke="#141110" strokeWidth={3.5} />
          <text x={0} y={11} textAnchor="middle" fill="#ffffff" fontSize={32} fontWeight={900} fontFamily="system-ui">
            {kind === 'alert' ? '!' : '?'}
          </text>
        </g>
      )}
    </g>
  );
};

// 11. HUD Status / Callout Card (Character stats, weapon tag, location popup)
export const HudStatusCard: React.FC<{
  frame: number;
  triggerFrame: number;
  exitFrame?: number;
  x: number;
  y: number;
  title: string;
  subtitle?: string;
  accent?: string;
  w?: number;
}> = ({ frame, triggerFrame, exitFrame, x, y, title, subtitle, accent = '#fbbf24', w = 380 }) => {
  const delta = frame - triggerFrame;
  if (delta < 0) return null;
  const out = exitFactor(frame, exitFrame);
  if (out <= 0) return null;
  const s = spring({ frame: delta, fps: FPS, config: BOUNCE });
  const slide = (1 - out) * 24;

  return (
    <g transform={`translate(${x + slide},${y}) scale(${s})`} opacity={Math.min(1, s * 1.3) * out} pointerEvents="none">
      <rect x={0} y={0} width={w} height={subtitle ? 92 : 62} rx={16} fill="rgba(10, 15, 28, 0.88)" stroke={accent} strokeWidth={2.5} />
      <rect x={14} y={14} width={6} height={subtitle ? 64 : 34} rx={3} fill={accent} />
      <text x={32} y={38} fill="#f8fafc" fontSize={24} fontWeight={800} fontFamily="system-ui">
        {title}
      </text>
      {subtitle && (
        <text x={32} y={70} fill={accent} fontSize={19} fontWeight={700} fontFamily="system-ui">
          {subtitle}
        </text>
      )}
    </g>
  );
};

// 12. Split-Panel Divider (Vertical or Diagonal Manga Slice)
export const SplitPanelDivider: React.FC<{
  diagonal?: boolean;
  color?: string;
  w?: number;
  h?: number;
}> = ({ diagonal = true, color = '#fbbf24', w, h }) => {
  const { W, H } = useDims(w, h);
  const [x1, y1, x2, y2] = diagonal ? [0, H * 0.56, W, H * 0.44] : [W / 2, 0, W / 2, H];
  return (
    <g pointerEvents="none">
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#141110" strokeWidth={18} />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={6} />
    </g>
  );
};

// 13. Cinematic Letterbox Bars (slide in over 12 frames, slide out after releaseFrame)
export const LetterboxBars: React.FC<{
  frame: number;
  triggerFrame?: number;
  releaseFrame?: number;
  barHeight?: number;
  w?: number;
  h?: number;
}> = ({ frame, triggerFrame = 0, releaseFrame, barHeight, w, h }) => {
  const { W, H } = useDims(w, h);
  const full = barHeight ?? Math.round(H * 0.073);
  const inP = interpolate(frame - triggerFrame, [0, 12], [0, 1], clamp);
  const outP = releaseFrame === undefined ? 1 : interpolate(frame - releaseFrame, [0, 12], [1, 0], clamp);
  const bh = full * Math.min(inP, outP);
  if (bh <= 0) return null;
  return (
    <g pointerEvents="none">
      <rect x={0} y={0} width={W} height={bh} fill="#05070a" />
      <rect x={0} y={H - bh} width={W} height={bh} fill="#05070a" />
    </g>
  );
};

// 14. Whip Wipe Transition — a wide motion panel that fully covers the frame at its midpoint,
// so a hard cut placed at triggerFrame + duration/2 is hidden. Use around scene boundaries.
export const WhipWipe: React.FC<{
  frame: number;
  triggerFrame: number;
  duration?: number;
  direction?: 1 | -1;
  w?: number;
  h?: number;
}> = ({ frame, triggerFrame, duration = 10, direction = 1, w, h }) => {
  const { W, H } = useDims(w, h);
  const id = useSafeId('whip');
  const delta = frame - triggerFrame;
  if (delta < 0 || delta > duration) return null;
  const PW = W * 1.6; // panel width: wider than frame so midpoint fully covers
  const x0 = direction === 1 ? -PW : W;
  const x1 = direction === 1 ? W : -PW;
  const x = interpolate(delta, [0, duration], [x0, x1], clamp);
  return (
    <g transform={`translate(${x}, 0)`} pointerEvents="none">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#0f172a" stopOpacity="0" />
          <stop offset="18%" stopColor="#0f172a" stopOpacity="0.96" />
          <stop offset="82%" stopColor="#0f172a" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={PW} height={H} fill={`url(#${id})`} />
      {/* Specular streaks on the leading edge */}
      <rect x={direction === 1 ? PW * 0.8 : PW * 0.17} width={W * 0.035} height={H} fill="rgba(248, 250, 252, 0.4)" />
      <rect x={direction === 1 ? PW * 0.75 : PW * 0.23} width={W * 0.012} height={H} fill="rgba(103, 232, 249, 0.35)" />
    </g>
  );
};

// 15. Heartbeat / Tension Pulse Zoom Helper (lub-dub). Multiply into Stage `scale`.
export const getHeartbeatScale = (frame: number, bpm = 72, depth = 1) => {
  const periodFrames = Math.max(4, Math.round((60 / bpm) * FPS));
  const phase = (frame % periodFrames) / periodFrames;
  if (phase < 0.15) return 1 + Math.sin((phase / 0.15) * Math.PI) * 0.045 * depth;
  if (phase >= 0.2 && phase < 0.35) return 1 + Math.sin(((phase - 0.2) / 0.15) * Math.PI) * 0.03 * depth;
  return 1;
};

// 16. Glass Shatter Transformation Transition
// Old state cracks (4 frames) then shatters into shards that fly out under gravity, revealing newLayer.
type Shard = { pts: string; cx: number; cy: number; vx: number; vy: number; vrot: number };

// Deterministic shard grid sized to any frame: cols x rows cells, each split into 2 triangles
// with alternating diagonals; velocity points radially away from the centre.
const buildShards = (W: number, H: number, cols = 2, rows = 4): Shard[] => {
  const out: Shard[] = [];
  const cw = W / cols;
  const ch = H / rows;
  const k = Math.max(W, H) / 1920;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x0 = c * cw, y0 = r * ch, x1 = x0 + cw, y1 = y0 + ch;
      const tris: [number, number][][] =
        (r + c) % 2 === 0
          ? [[[x0, y0], [x1, y0], [x1, y1]], [[x0, y0], [x1, y1], [x0, y1]]]
          : [[[x0, y0], [x1, y0], [x0, y1]], [[x1, y0], [x1, y1], [x0, y1]]];
      tris.forEach((tri, ti) => {
        const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3;
        const cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
        const dx = (cx - W / 2) / (W / 2);
        const dy = (cy - H / 2) / (H / 2);
        const seed = (r * 7 + c * 13 + ti * 5) % 9;
        out.push({
          pts: tri.map((p) => p.join(',')).join(' '),
          cx,
          cy,
          vx: (dx * 26 + (seed - 4)) * k,
          vy: (dy * 22 - 8) * k,
          vrot: (dx >= 0 ? 1 : -1) * (9 + seed),
        });
      });
    }
  }
  return out;
};

export const GlassShatterTransition: React.FC<{
  frame: number;
  triggerFrame: number;
  oldLayer: React.ReactNode;
  newLayer: React.ReactNode;
  w?: number;
  h?: number;
}> = ({ frame, triggerFrame, oldLayer, newLayer, w, h }) => {
  const { W, H } = useDims(w, h);
  const idBase = useSafeId('glassShard');
  const delta = frame - triggerFrame;

  if (delta < 0) return <g>{oldLayer}</g>;
  if (delta > 26) return <g>{newLayer}</g>;

  const shards = buildShards(W, H);
  const crackPhase = delta < 4;
  const flyT = Math.max(0, delta - 4);
  const shardOpacity = interpolate(flyT, [0, 14, 22], [1, 0.85, 0], clamp);
  const g = 1.4 * (Math.max(W, H) / 1920);

  return (
    <g>
      <g>{newLayer}</g>
      {crackPhase ? (
        <g>
          {oldLayer}
          <ScreenCrack frame={frame} triggerFrame={triggerFrame} x={W / 2} y={H / 2} duration={8} />
        </g>
      ) : (
        <g opacity={shardOpacity}>
          <defs>
            {shards.map((sh, i) => (
              <clipPath key={i} id={`${idBase}_${i}`}>
                <polygon points={sh.pts} />
              </clipPath>
            ))}
          </defs>
          {shards.map((sh, i) => {
            const tx = sh.vx * flyT;
            const ty = sh.vy * flyT + flyT * flyT * g;
            const rot = sh.vrot * flyT;
            return (
              <g key={i} transform={`translate(${tx},${ty}) rotate(${rot}, ${sh.cx}, ${sh.cy})`}>
                <g clipPath={`url(#${idBase}_${i})`}>{oldLayer}</g>
                <polygon points={sh.pts} fill="rgba(224, 247, 250, 0.16)" stroke="#e0f2fe" strokeWidth={3} />
              </g>
            );
          })}
        </g>
      )}
      <ShockwaveRing frame={frame} triggerFrame={triggerFrame + 3} x={W / 2} y={H / 2} maxRadius={Math.max(W, H) * 0.34} color="#e0f2fe" accent="#67e8f9" />
      <FlashPop frame={frame} triggerFrame={triggerFrame + 3} duration={9} peakOpacity={0.85} w={W} h={H} />
    </g>
  );
};

// 17. Dip to black / colour across a cut (used by the transition layer).
export const DipFade: React.FC<{
  frame: number;
  cutFrame: number;
  half?: number; // frames on each side of the cut
  color?: string;
  peak?: number;
  w?: number;
  h?: number;
}> = ({ frame, cutFrame, half = 8, color = '#05070a', peak = 1, w, h }) => {
  const { W, H } = useDims(w, h);
  const d = frame - cutFrame;
  if (d < -half || d > half) return null;
  const op = interpolate(d, [-half, 0, half], [0, peak, 0], clamp);
  return <rect width={W} height={H} fill={color} opacity={op} pointerEvents="none" />;
};
