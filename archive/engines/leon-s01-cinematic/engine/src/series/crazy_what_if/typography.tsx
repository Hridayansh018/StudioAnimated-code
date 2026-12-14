// Crazy What If — kinetic typography + game-style HUD overlays (series-only).
// Reference: STYLE_REFERENCE.md §12 (owner-supplied videos). Heavy geometric caps, white with a thin warm-black
// edge and a soft blurred drop shadow, a slight tilt, and the measured pop (40% → 112% → 100% in ~8 frames).
// Appeal layer: soft white→cream type gradient, glowing gold accent word, squash & stretch on the pop,
// spark bursts on landing, one-time shine sweeps on plates, bevelled ruby/gold HUD pieces.
// These are OVERLAYS, not titles: short phrases beside the action. Never the video title, a chapter name or the channel.
import React from 'react';
import { useVideoConfig } from 'remotion';
import { Burst, CWI, FONT, OverlayDefs, ShineSweep, TYPE, easeOut, popScale, ramp, rnd, textW, useUid } from './fx';

const paren = (s: string) => (s.trim().startsWith('(') ? s : `(${s})`);

/** Exit factor 0→1 over the last `d` frames before `out`. */
const exitK = (f: number, out: number | undefined, d = 6) => (out === undefined ? 0 : ramp(f, out - d, d));

/** Squash & stretch that rides the pop: wide-and-short on the overshoot, settles to 1:1. */
const squash = (local: number) => {
  if (local < 0 || local > 10) return [1, 1];
  const k = Math.sin((local / 10) * Math.PI) * Math.exp(-local * 0.12);
  return [1 + 0.08 * k, 1 - 0.07 * k];
};

/** One line of reference-style type (edge + shadow come from the caller's group filter). */
const TypeText: React.FC<React.SVGProps<SVGTextElement> & { emph?: string; text: string; size: number; weight?: number; family?: string; fillUrl?: string }> = ({
  emph,
  text,
  size,
  weight = 900,
  family = FONT.heavy,
  fillUrl = 'url(#cwi-type-fill)',
  ...rest
}) => {
  const words = text.split(' ');
  const isEmph = (w: string) => !!emph && w.replace(/[^\w']/g, '').toUpperCase() === emph.toUpperCase();
  return (
    <text
      fontFamily={family}
      fontWeight={weight}
      fontSize={size}
      fill={fillUrl}
      stroke={TYPE.edge}
      strokeWidth={TYPE.edgeW * (size / 86)}
      strokeLinejoin="round"
      paintOrder="stroke"
      letterSpacing={-size * 0.012}
      {...rest}
    >
      {words.map((w, i) => (
        <tspan key={i} fill={isEmph(w) ? 'url(#cwi-gold-fill)' : fillUrl}>
          {w + (i < words.length - 1 ? ' ' : '')}
        </tspan>
      ))}
    </text>
  );
};

// ---------------------------------------------------------------------------
// KeyPhrase — the narration's key words, popped in beside the action, with an optional (aside)
// ---------------------------------------------------------------------------
export const KeyPhrase: React.FC<{
  f: number;
  at?: number;
  out?: number;
  x: number;
  y: number; // baseline of the first line
  text: string; // 1–5 words; '\n' for a second line
  aside?: string; // "(literally)"
  size?: number;
  rot?: number;
  anchor?: 'start' | 'middle' | 'end';
  emph?: string; // one word in glowing gold
  underline?: boolean; // gold brush swoosh drawn under the last line
  burst?: boolean; // spark burst on landing (default on)
  upper?: boolean;
}> = ({ f, at = 0, out, x, y, text, aside, size = 86, rot = -3, anchor = 'start', emph, underline, burst = true, upper = true }) => {
  const local = f - at;
  if (local < 0 || (out !== undefined && f >= out)) return null;
  const e = exitK(f, out);
  const s = popScale(local) * (1 - 0.3 * e);
  const [sx, sy] = squash(local);
  const lines = (upper ? text.toUpperCase() : text).split('\n');
  const aOp = ramp(f, at + 4, 5) * (1 - e);
  const aLift = (1 - easeOut(ramp(f, at + 4, 6))) * 10;
  const aSize = size * 0.46;
  const widest = Math.max(...lines.map((l) => textW(l, size, 0.57)));
  const x0 = anchor === 'start' ? 0 : anchor === 'middle' ? -widest / 2 : -widest;
  const lastY = (lines.length - 1) * size * 0.98;
  const ul = underline ? easeOut(ramp(f, at + 5, 8)) : 0;
  const emphGlow = emph ? 0.35 + 0.25 * Math.sin(f * 0.15) : 0;
  return (
    <g opacity={1 - e} transform={`translate(${x} ${y}) rotate(${rot})`}>
      <OverlayDefs />
      {burst && <Burst f={f} at={at + 2} x={x0 + widest * 0.08} y={-size * 0.35} r0={size * 0.25} r1={size * 1.2} n={9} seed={Math.round(x)} />}
      <g transform={`scale(${s * sx} ${s * sy})`}>
        {ul > 0 && (
          <path
            d={`M ${x0 - 6} ${lastY + size * 0.2} Q ${x0 + widest * 0.5} ${lastY + size * 0.06} ${x0 + widest * ul + 8} ${lastY + size * 0.16}`}
            fill="none"
            stroke="url(#cwi-gold-fill)"
            strokeWidth={size * 0.13}
            strokeLinecap="round"
            filter="url(#cwi-marker)"
          />
        )}
        {emph && (
          <g opacity={emphGlow} filter="url(#cwi-bloom)">
            {lines.map((ln, i) => (
              <TypeText key={`g${i}`} x={0} y={i * size * 0.98} textAnchor={anchor} text={ln} size={size} emph={emph} fillUrl="transparent" stroke="none" />
            ))}
          </g>
        )}
        <g filter="url(#cwi-type-shadow)">
          {lines.map((ln, i) => (
            <TypeText key={i} x={0} y={i * size * 0.98} textAnchor={anchor} text={ln} size={size} emph={emph} />
          ))}
          {aside && (
            <g opacity={aOp} transform={`translate(0 ${aLift})`}>
              <TypeText x={anchor === 'start' ? 4 : 0} y={lastY + aSize * 1.35 + (underline ? size * 0.12 : 0)} textAnchor={anchor} text={paren(aside)} size={aSize} weight={600} family={FONT.aside} fillUrl="#FFE7BF" />
            </g>
          )}
        </g>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// SourceTag — gold-edged plate citing the game/comic a scene comes from ("GOD OF WAR II · 2007")
// ---------------------------------------------------------------------------
export const SourceTag: React.FC<{ f: number; at?: number; out?: number; text: string; corner?: 'tr' | 'tl'; y?: number }> = ({
  f,
  at = 0,
  out,
  text,
  corner = 'tr',
  y = 44,
}) => {
  const { width: W } = useVideoConfig();
  const local = f - at;
  if (local < 0 || (out !== undefined && f >= out)) return null;
  const t = easeOut(ramp(f, at, 9));
  const e = exitK(f, out, 8);
  const label = text.toUpperCase();
  const w = textW(label, 19, 0.74) + 84;
  const h = 44;
  const x = corner === 'tr' ? W - 40 - w : 40;
  const dx = (corner === 'tr' ? 1 : -1) * (1 - t + e) * 50;
  const gem = (cx: number) => <path d={`M ${cx} ${h / 2 - 6} L ${cx + 6} ${h / 2} L ${cx} ${h / 2 + 6} L ${cx - 6} ${h / 2} Z`} fill="url(#cwi-gold-fill)" stroke="#5A3E0E" strokeWidth={1} />;
  return (
    <g opacity={t * (1 - e)} transform={`translate(${x + dx} ${y})`}>
      <OverlayDefs />
      <g filter="url(#cwi-shadow-sm)">
        <rect width={w} height={h} rx={6} fill="url(#cwi-ink-panel)" stroke="url(#cwi-gold-edge)" strokeWidth={2.4} />
      </g>
      <rect x={5} y={5} width={w - 10} height={h - 10} rx={3} fill="none" stroke="#C9A55A" strokeWidth={0.9} opacity={0.55} />
      <rect x={6} y={6} width={w - 12} height={(h - 12) * 0.45} rx={3} fill="#fff" opacity={0.05} />
      {gem(22)}
      {gem(w - 22)}
      <text x={w / 2} y={h / 2 + 7} textAnchor="middle" fontFamily={FONT.titling} fontWeight={700} fontSize={19} letterSpacing={3} fill="url(#cwi-gold-fill)">
        {label}
      </text>
      <ShineSweep f={f} at={at + 8} w={w} h={h} rx={6} dur={18} opacity={0.5} />
    </g>
  );
};

// ---------------------------------------------------------------------------
// CounterBadge — bevelled ruby plate in a gold frame; the number flashes and bursts at each step
// ---------------------------------------------------------------------------
export const CounterBadge: React.FC<{
  f: number;
  at?: number;
  out?: number;
  x: number; // centre
  y: number; // top
  label: string;
  steps: { at: number; n: number }[]; // value over time
  of?: number;
}> = ({ f, at = 0, out, x, y, label, steps, of }) => {
  const local = f - at;
  if (local < 0 || (out !== undefined && f >= out)) return null;
  const e = exitK(f, out);
  const cur = [...steps].filter((s) => f >= s.at).pop() ?? steps[0];
  const tick = f - cur.at;
  const changed = cur !== steps[0] && tick >= 0 && tick < 12;
  const bump = changed ? popScale(tick + 1, 8) : 1;
  const flash = changed ? 1 - tick / 12 : 0;
  const text = `${label.toUpperCase()}`;
  const num = `${cur.n}${of !== undefined ? ` / ${of}` : ''}`;
  const tw = textW(text, 26, 0.86);
  const nw = textW(num, 38, 0.7);
  const w = tw + nw + 96;
  const h = 70;
  const [sx, sy] = squash(local);
  const s = popScale(local) * (1 - 0.3 * e);
  return (
    <g opacity={1 - e} transform={`translate(${x} ${y + h / 2}) scale(${s * sx} ${s * sy})`}>
      <OverlayDefs />
      <g transform={`translate(${-w / 2} ${-h / 2})`}>
        <g filter="url(#cwi-shadow-sm)">
          <rect width={w} height={h} rx={8} fill="url(#cwi-ruby)" stroke="url(#cwi-gold-edge)" strokeWidth={4} />
        </g>
        <rect x={7} y={7} width={w - 14} height={h - 14} rx={4} fill="none" stroke="#E9C46A" strokeWidth={1.3} opacity={0.7} />
        <rect x={8} y={8} width={w - 16} height={(h - 16) * 0.42} rx={4} fill="#fff" opacity={0.1} />
        {/* divider + label */}
        <text x={26} y={h / 2 + 9} fontFamily={FONT.titling} fontWeight={700} fontSize={26} letterSpacing={2} fill="#F4EAD5">
          {text}
        </text>
        <line x1={tw + 44} x2={tw + 44} y1={14} y2={h - 14} stroke="#E9C46A" strokeWidth={1.5} opacity={0.7} />
        <g transform={`translate(${tw + 62 + nw / 2} ${h / 2 + 13}) scale(${bump})`}>
          {flash > 0 && <circle cx={0} cy={-13} r={34} fill="#FFE7A0" opacity={flash * 0.45} filter="url(#cwi-bloom)" />}
          <text x={0} y={0} textAnchor="middle" fontFamily={FONT.heavy} fontWeight={900} fontSize={38} fill="url(#cwi-gold-fill)" stroke="#3A0A06" strokeWidth={3} paintOrder="stroke">
            {num}
          </text>
        </g>
        <ShineSweep f={f} at={at + 9} w={w} h={h} rx={8} dur={18} opacity={0.45} />
      </g>
      {changed && <Burst f={f} at={cur.at} x={-w / 2 + tw + 62 + nw / 2} y={0} r0={30} r1={95} color="#FFE7A0" n={10} seed={cur.n} width={6} />}
    </g>
  );
};

// ---------------------------------------------------------------------------
// HudBar — segmented game-style meter with a glowing tip ("ANGER", "HEALTH", "WANTED")
// ---------------------------------------------------------------------------
export const HudBar: React.FC<{ f: number; at?: number; out?: number; x: number; y: number; w?: number; label: string; value: number; color?: string; segments?: number }> = ({
  f,
  at = 0,
  out,
  x,
  y,
  w = 380,
  label,
  value,
  color = '#E0321F',
  segments = 10,
}) => {
  const id = useUid('hud');
  const local = f - at;
  if (local < 0 || (out !== undefined && f >= out)) return null;
  const t = easeOut(ramp(f, at, 8));
  const e = exitK(f, out);
  const v = Math.max(0, Math.min(1, value)) * easeOut(ramp(f, at + 4, 16));
  const hot = v > 0.85 ? 0.5 + 0.5 * Math.sin(f * 0.6) : 0;
  const h = 26;
  const iw = w - 8;
  return (
    <g opacity={t * (1 - e)} transform={`translate(${x - (1 - t) * 40} ${y})`}>
      <OverlayDefs />
      <linearGradient id={`${id}-f`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FF9A7A" />
        <stop offset="0.45" stopColor={color} />
        <stop offset="1" stopColor="#7E100A" />
      </linearGradient>
      <g filter="url(#cwi-type-shadow)">
        <text x={2} y={-12} fontFamily={FONT.heavy} fontWeight={900} fontSize={24} letterSpacing={3} fill="url(#cwi-type-fill)" stroke={TYPE.edge} strokeWidth={2} paintOrder="stroke">
          {label.toUpperCase()}
        </text>
      </g>
      <g filter="url(#cwi-shadow-sm)">
        <path d={`M 0 0 H ${w - 10} L ${w} ${h / 2} L ${w - 10} ${h} H 0 Z`} fill="url(#cwi-ink-panel)" stroke="url(#cwi-gold-edge)" strokeWidth={2.5} strokeLinejoin="round" />
      </g>
      <rect x={4} y={4} width={iw * v - 8 > 0 ? (iw - 8) * v : 0} height={h - 8} rx={2} fill={`url(#${id}-f)`} />
      <rect x={4} y={4} width={(iw - 8) * v} height={(h - 8) * 0.38} rx={2} fill="#fff" opacity={0.3} />
      {Array.from({ length: segments - 1 }).map((_, i) => (
        <rect key={i} x={4 + ((iw - 8) * (i + 1)) / segments - 1} y={4} width={2} height={h - 8} fill="#0F0B0E" opacity={0.8} />
      ))}
      {v > 0.02 && <circle cx={4 + (iw - 8) * v} cy={h / 2} r={9 + 3 * hot} fill="#FFD0B8" opacity={0.55 + 0.3 * hot} filter="url(#cwi-bloom)" />}
      {hot > 0 && <path d={`M 0 0 H ${w - 10} L ${w} ${h / 2} L ${w - 10} ${h} H 0 Z`} fill="none" stroke="#FFB199" strokeWidth={2} opacity={hot} />}
    </g>
  );
};

// ---------------------------------------------------------------------------
// PortraitRow — gold-rimmed medallions with ribbon nameplates; inked red X strikes across the fallen
// ---------------------------------------------------------------------------
export const PortraitRow: React.FC<{
  f: number;
  at?: number;
  out?: number;
  x: number; // centre of the row
  y: number; // centre of the medallions
  r?: number;
  gap?: number;
  items: { name: string; art?: React.ReactNode; strikeAt?: number; mystery?: boolean }[];
  stagger?: number;
}> = ({ f, at = 0, out, x, y, r = 100, gap = 48, items, stagger = 4 }) => {
  const id = useUid('pr');
  const local = f - at;
  if (local < 0 || (out !== undefined && f >= out)) return null;
  const e = exitK(f, out);
  const n = items.length;
  return (
    <g opacity={1 - e}>
      <OverlayDefs />
      {items.map((it, i) => {
        const a = at + i * stagger;
        if (f < a) return null;
        const [sx, sy] = squash(f - a);
        const s = popScale(f - a) * (1 - 0.3 * e);
        const cx = x + (i - (n - 1) / 2) * (2 * r + gap);
        const k1 = it.strikeAt !== undefined ? easeOut(ramp(f, it.strikeAt, 5)) : 0;
        const k2 = it.strikeAt !== undefined ? easeOut(ramp(f, it.strikeAt + 5, 5)) : 0;
        const dead = k2 >= 1;
        const hit = it.strikeAt !== undefined ? f - (it.strikeAt + 5) : -1;
        const shake = hit >= 0 && hit < 8 ? (rnd(hit + i) - 0.5) * 10 * (1 - hit / 8) : 0;
        const nameW = textW(it.name.toUpperCase(), 34, 0.72) + 56;
        return (
          <g key={i} transform={`translate(${cx + shake} ${y}) scale(${s * sx} ${s * sy})`}>
            <clipPath id={`${id}-${i}`}>
              <circle r={r - 7} />
            </clipPath>
            <g filter="url(#cwi-shadow)">
              <circle r={r + 7} fill="#2A1A10" />
            </g>
            <radialGradient id={`${id}-bg${i}`} cx="50%" cy="30%" r="75%">
              <stop offset="0" stopColor={dead ? '#4A3A3A' : '#6A4A7E'} />
              <stop offset="1" stopColor="#150C18" />
            </radialGradient>
            <circle r={r - 7} fill={`url(#${id}-bg${i})`} />
            <g clipPath={`url(#${id}-${i})`} style={dead ? { filter: 'grayscale(0.9) brightness(0.65)' } : undefined}>
              {it.mystery ? (
                <text x={0} y={r * 0.36} textAnchor="middle" fontFamily={FONT.heavy} fontWeight={900} fontSize={r * 1.1} fill="#0C0810" opacity={0.85}>
                  ?
                </text>
              ) : (
                it.art
              )}
              <circle r={r - 7} fill="none" stroke="#000" strokeWidth={24} opacity={0.25} />
            </g>
            <circle r={r - 3} fill="none" stroke="url(#cwi-gold-edge)" strokeWidth={11} />
            <circle r={r + 3} fill="none" stroke="#5A3E0E" strokeWidth={2} />
            <circle r={r - 9} fill="none" stroke="#FFF1C2" strokeWidth={1.5} opacity={0.6} />
            {[45, 135, 225, 315].map((deg) => (
              <circle key={deg} cx={Math.cos((deg * Math.PI) / 180) * (r - 3)} cy={Math.sin((deg * Math.PI) / 180) * (r - 3)} r={4} fill="#FFF1A8" stroke="#5A3E0E" strokeWidth={1} />
            ))}
            <ShineSweep f={f} at={a + 6} x={-r - 6} y={-r - 6} w={2 * r + 12} h={2 * r + 12} circle dur={16} opacity={0.55} />
            {/* inked X with splatter */}
            <g filter="url(#cwi-marker)" strokeLinecap="round">
              {k1 > 0 && <line x1={-r * 0.74} y1={-r * 0.74} x2={-r * 0.74 + r * 1.48 * k1} y2={-r * 0.74 + r * 1.48 * k1} stroke={CWI.marker} strokeWidth={r * 0.22} />}
              {k2 > 0 && <line x1={r * 0.74} y1={-r * 0.74} x2={r * 0.74 - r * 1.48 * k2} y2={-r * 0.74 + r * 1.48 * k2} stroke={CWI.marker} strokeWidth={r * 0.22} />}
              {dead &&
                Array.from({ length: 7 }).map((_, d) => (
                  <circle key={d} cx={(rnd(d + i * 9) - 0.5) * r * 1.9} cy={(rnd(d * 3 + i) - 0.5) * r * 1.9} r={3 + rnd(d + 4) * 6} fill={CWI.marker} />
                ))}
            </g>
            {/* ribbon nameplate */}
            <g transform={`translate(0 ${r + 36})`} filter="url(#cwi-shadow-sm)">
              <path d={`M ${-nameW / 2 - 18} -20 L ${-nameW / 2} -20 L ${-nameW / 2} 20 L ${-nameW / 2 - 18} 20 L ${-nameW / 2 - 8} 0 Z`} fill="#4A0E0B" />
              <path d={`M ${nameW / 2 + 18} -20 L ${nameW / 2} -20 L ${nameW / 2} 20 L ${nameW / 2 + 18} 20 L ${nameW / 2 + 8} 0 Z`} fill="#4A0E0B" />
              <rect x={-nameW / 2} y={-24} width={nameW} height={48} rx={4} fill={dead ? '#3A2A2A' : 'url(#cwi-ruby)'} stroke="url(#cwi-gold-edge)" strokeWidth={2.5} />
              <text x={0} y={12} textAnchor="middle" fontFamily={FONT.heavy} fontWeight={900} fontSize={30} letterSpacing={1} fill={dead ? '#B8A8A0' : 'url(#cwi-type-fill)'}>
                {it.name.toUpperCase()}
              </text>
            </g>
          </g>
        );
      })}
    </g>
  );
};
