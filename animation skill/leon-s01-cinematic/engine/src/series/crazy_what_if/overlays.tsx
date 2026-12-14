// Crazy What If — series-only motion-graphics overlays (SVG, frame-driven).
// Scope: import ONLY from episodes of the `crazy-what-if` series (projects/crazy-what-if/).
// Look: thick near-black ink, grained paper, soft shadows, one hot accent (STYLE_REFERENCE.md §6–§7).
//
// SERIES SCREEN RULE: no titles on screen. No full-frame chapter cards, no channel name or handle, no end-screen
// title page. Only these in-world overlays (labels, props, maps, counters) may carry text. The old ChapterCard,
// EndCard and Watermark were removed on purpose; tools/screen_check.py rejects episodes that add their own.
//
// Every overlay is driven by an explicit local frame `f`, an entry frame `at` and optional `out`
// (exit animation runs in the ~10 frames before `out`). Each mounts its own <OverlayDefs/>.
import React from 'react';
import { interpolate, spring, useVideoConfig } from 'remotion';
import { BOUNCE, FPS, SPRING, clamp } from '../../theme';
import {
  CWI,
  ExitKind,
  FONT,
  INK_W,
  InkText,
  OverlayDefs,
  Puff,
  Sheet,
  Tape,
  backOut,
  easeIn,
  easeInOut,
  easeOut,
  exitXf,
  idleSway,
  life,
  ramp,
  rnd,
  textW,
  uid,
  useUid,
  popScale,
  Burst,
} from './fx';

export { CWI, FONT, OverlayDefs } from './fx';
export * from './maps';
export * from './typography';

// ---------------------------------------------------------------------------
// 2 · Callout label with hand-drawn arrow
// ---------------------------------------------------------------------------
export const Callout: React.FC<{
  f: number;
  at?: number;
  out?: number;
  x: number; // label anchor (centre of the name)
  y: number; // name baseline
  tx: number; // arrow tip
  ty: number;
  title: string;
  aside?: string; // "(day one)" — reference-style parenthetical joke
  sub?: string; // legacy alias for aside (rendered without forcing parentheses)
  size?: number;
  bend?: number;
  rot?: number;
}> = ({ f, at = 0, out, x, y, tx, ty, title, aside, sub, size = 80, bend = 0.3, rot = -3 }) => {
  const local = f - at;
  if (local < 0 || (out !== undefined && f >= out)) return null;
  const e = out === undefined ? 0 : ramp(f, out - 6, 6);
  const s = popScale(local) * (1 - 0.3 * e);
  const note = aside ? (aside.trim().startsWith('(') ? aside : `(${aside})`) : sub;
  const halfW = textW(title, size, 0.62) / 2;
  // arrow leaves from the label edge nearest the target, curves, and lands with a small head
  const side = tx > x ? 1 : -1;
  const sx = x + side * (halfW + 14);
  const sy = y - size * 0.32;
  const mx = (sx + tx) / 2 + (ty - sy) * bend * side;
  const my = (sy + ty) / 2 - Math.abs(tx - sx) * bend;
  const len = Math.hypot(tx - sx, ty - sy) * 1.35 + 40;
  const draw = easeOut(ramp(f, at + 3, 10));
  const ang = Math.atan2(ty - my, tx - mx);
  const head = (a: number) => `${tx - Math.cos(ang + a) * 22},${ty - Math.sin(ang + a) * 22}`;
  const d = `M ${sx} ${sy} Q ${mx} ${my} ${tx} ${ty}`;
  const nOp = ramp(f, at + 4, 5);
  return (
    <g opacity={1 - e}>
      <OverlayDefs />
      <g filter="url(#cwi-type-shadow)">
        <circle cx={sx} cy={sy} r={5 * Math.min(1, draw * 4)} fill="#FFFFFF" />
        <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
        {draw > 0.92 && (
          <g transform={`translate(${tx} ${ty}) scale(${popScale(f - (at + 12), 6)}) translate(${-tx} ${-ty})`}>
            <polygon points={`${head(0.5)} ${tx},${ty} ${head(-0.5)}`} fill="#FFFFFF" stroke="#FFFFFF" strokeWidth={4} strokeLinejoin="round" />
          </g>
        )}
      </g>
      <Burst f={f} at={at + 12} x={tx} y={ty} r0={10} r1={58} n={8} width={5} seed={Math.round(tx)} />
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} filter="url(#cwi-type-shadow)">
        <text x={0} y={0} textAnchor="middle" fontFamily={FONT.heavy} fontWeight={900} fontSize={size} fill="url(#cwi-type-fill)" stroke="#1A1412" strokeWidth={3.5 * (size / 86)} strokeLinejoin="round" paintOrder="stroke" letterSpacing={-size * 0.012}>
          {title.toUpperCase()}
        </text>
        {note && (
          <text x={0} y={size * 0.62} textAnchor="middle" fontFamily={FONT.aside} fontWeight={600} fontSize={size * 0.46} fill="#FFE7BF" stroke="#1A1412" strokeWidth={2} strokeLinejoin="round" paintOrder="stroke" opacity={nOp}>
            {note}
          </text>
        )}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 3 · Newspaper front page (spin-in with landing thud, or slide-up)
// ---------------------------------------------------------------------------
export const Newspaper: React.FC<{
  f: number;
  at?: number;
  out?: number;
  x: number;
  y: number;
  w?: number;
  masthead: string;
  dateline?: string;
  headline: string[];
  subhead?: string;
  photo?: React.ReactNode; // drawn in a (0,0)-(pw,ph) box, pw = w-60, ph = w*0.42
  caption?: string;
  mode?: 'spin' | 'slide';
  tilt?: number;
  exit?: ExitKind;
}> = ({ f, at = 0, out, x, y, w = 600, masthead, dateline, headline, subhead, photo, caption, mode = 'spin', tilt = -3, exit = 'drop' }) => {
  const clip = useUid('np');
  const { height: H } = useVideoConfig();
  const L = life(f, at, out, SPRING, 10);
  if (!L.on) return null;
  const h = w * 1.36;
  const SPIN = 18;
  const t = ramp(f, at, SPIN);
  const ease = easeOut(t);
  const rot = mode === 'spin' ? interpolate(ease, [0, 1], [-720 + tilt, tilt]) : tilt + idleSway(f, 0.4);
  const sc = mode === 'spin' ? interpolate(ease, [0, 1], [0.06, 1]) * (t >= 1 ? 1 + 0.03 * Math.exp(-(f - at - SPIN) * 0.4) : 1) : 1;
  const dy = mode === 'slide' ? (1 - L.p) * 1000 : 0;
  const pw = w - 60;
  const ph = w * 0.4;
  const hs = Math.min(w * 0.18, (w - 60) / (Math.max(...headline.map((s) => s.length)) * 0.5));
  const mastSize = Math.min(w * 0.095, (w - 50) / (masthead.length * 0.68));
  const hy = 150;
  const photoY = hy + hs * headline.length + (subhead ? 62 : 26);
  const bodyY = photoY + ph + (caption ? 44 : 26);
  return (
    <g opacity={L.o} transform={exitXf(L, exit, x, y, H)}>
      <OverlayDefs />
      <Puff f={f} at={at + SPIN} x={x} y={y + h * 0.48} spread={180} />
      <g transform={`translate(${x} ${y + dy}) rotate(${rot}) scale(${sc}) translate(${-w / 2} ${-h / 2})`}>
        <Sheet w={w} h={h} fill="#EEE6D3">
          <text x={w / 2} y={78} textAnchor="middle" fontFamily={FONT.display} fontWeight={700} fontSize={mastSize} fill={CWI.ink} letterSpacing={1}>
            {masthead.toUpperCase()}
          </text>
          <line x1={22} x2={w - 22} y1={94} y2={94} stroke={CWI.ink} strokeWidth={4} />
          <line x1={22} x2={w - 22} y1={100} y2={100} stroke={CWI.ink} strokeWidth={1.5} />
          <text x={w / 2} y={121} textAnchor="middle" fontFamily={FONT.type} fontWeight={700} fontSize={15} fill={CWI.inkSoft}>
            {dateline ?? 'FINAL EDITION  ·  LATE CITY  ·  10 CENTS'}
          </text>
          <line x1={22} x2={w - 22} y1={132} y2={132} stroke={CWI.ink} strokeWidth={2} />
          {headline.map((s, i) => (
            <text key={i} x={w / 2} y={hy + hs * (i + 0.95)} textAnchor="middle" fontFamily={FONT.caps} fontSize={hs} fill={CWI.ink}>
              {s.toUpperCase()}
            </text>
          ))}
          {subhead && (
            <text x={w / 2} y={hy + hs * headline.length + 36} textAnchor="middle" fontFamily={FONT.display} fontStyle="italic" fontSize={24} fill={CWI.inkSoft}>
              {subhead}
            </text>
          )}
          <g transform={`translate(30 ${photoY})`}>
            <rect width={pw} height={ph} fill="#c9c0ab" />
            <clipPath id={clip}>
              <rect width={pw} height={ph} />
            </clipPath>
            <g clipPath={`url(#${clip})`}>
              <g filter="url(#cwi-mono)">{photo}</g>
              <rect width={pw} height={ph} fill="url(#cwi-halftone)" />
            </g>
            <rect width={pw} height={ph} fill="none" stroke={CWI.ink} strokeWidth={3} />
            {caption && (
              <text x={0} y={ph + 26} fontFamily={FONT.type} fontWeight={700} fontSize={16} fill={CWI.inkSoft}>
                {caption}
              </text>
            )}
          </g>
          {/* 3 columns of body copy with a drop cap */}
          {[0, 1, 2].map((col) => {
            const cw = (pw - 28) / 3;
            const x0 = 30 + col * (cw + 14);
            return (
              <g key={col}>
                {col === 0 && (
                  <text x={x0} y={bodyY + 40} fontFamily={FONT.display} fontWeight={700} fontSize={50} fill={CWI.ink}>
                    T
                  </text>
                )}
                {Array.from({ length: 14 }).map((_, i) => {
                  const yy = bodyY + i * 15;
                  if (yy > h - 26) return null;
                  const indent = col === 0 && i < 3 ? 38 : 0;
                  return <rect key={i} x={x0 + indent} y={yy} width={(cw - indent) * (i % 6 === 5 ? 0.55 : 0.85 + rnd(i + col * 20) * 0.15)} height={6} fill="#8f8775" />;
                })}
                {col < 2 && <line x1={x0 + cw + 7} x2={x0 + cw + 7} y1={bodyY - 6} y2={h - 26} stroke="#b4ab95" strokeWidth={1.5} />}
              </g>
            );
          })}
        </Sheet>
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 4 · Poster pinned with tape: drops in, swings, settles, idles
// ---------------------------------------------------------------------------
export const Poster: React.FC<{
  f: number;
  at?: number;
  out?: number;
  x: number;
  y: number;
  w?: number;
  h?: number;
  kicker?: string;
  title: string[];
  footer?: string;
  art?: React.ReactNode;
  bg?: string;
  fg?: string;
  exit?: ExitKind;
}> = ({ f, at = 0, out, x, y, w = 380, h = 540, kicker, title, footer, art, bg = '#E8DCC0', fg = CWI.ink, exit = 'drop' }) => {
  const clip = useUid('pst');
  const { height: H } = useVideoConfig();
  const L = life(f, at, out, SPRING, 10);
  if (!L.on) return null;
  const local = Math.max(0, L.local);
  const swing = 16 * Math.exp(-local * 0.11) * Math.cos(local * 0.45) + idleSway(f, 0.6, 0.06);
  const drop = (1 - L.p) * -800;
  const ts = Math.min(w * 0.2, (w - 40) / (Math.max(...title.map((s) => s.length)) * 0.5));
  const artTop = kicker ? 84 : 36;
  const artH = h * 0.42;
  const titleTop = artTop + artH + 14;
  return (
    <g opacity={L.o} transform={exitXf(L, exit, x, y, H)}>
      <OverlayDefs />
      <g transform={`translate(${x} ${y + drop}) rotate(${swing - 2})`}>
        <g transform={`translate(${-w / 2} 0)`}>
          <Sheet w={w} h={h} fill={bg}>
            <rect x={14} y={14} width={w - 28} height={h - 28} fill="none" stroke={fg} strokeWidth={2} opacity={0.5} />
            {kicker && (
              <text x={w / 2} y={62} textAnchor="middle" fontFamily={FONT.cond} fontWeight={700} fontSize={30} letterSpacing={6} fill={fg}>
                {kicker.toUpperCase()}
              </text>
            )}
            <clipPath id={clip}>
              <rect x={30} y={artTop} width={w - 60} height={artH} />
            </clipPath>
            <rect x={30} y={artTop} width={w - 60} height={artH} fill="rgba(0,0,0,0.1)" />
            <g clipPath={`url(#${clip})`}>
              <g transform={`translate(${w / 2} ${artTop + artH / 2})`}>{art}</g>
              <rect x={30} y={artTop} width={w - 60} height={artH} fill="url(#cwi-halftone)" opacity={0.6} />
            </g>
            {title.map((s, i) => (
              <text key={i} x={w / 2} y={titleTop + ts * (i + 0.9)} textAnchor="middle" fontFamily={FONT.caps} fontSize={ts} fill={fg}>
                {s.toUpperCase()}
              </text>
            ))}
            {footer && (
              <text x={w / 2} y={h - 32} textAnchor="middle" fontFamily={FONT.type} fontWeight={700} fontSize={22} fill={fg}>
                {footer}
              </text>
            )}
            {/* dog-eared bottom-right corner */}
            <path d={`M ${w} ${h - 46} L ${w - 46} ${h} L ${w} ${h} Z`} fill="#000" opacity={0.25} />
            <path d={`M ${w} ${h - 46} L ${w - 46} ${h} L ${w - 40} ${h - 40} Z`} fill={CWI.paperShade} stroke={CWI.ink} strokeWidth={3} />
          </Sheet>
        </g>
        <Tape x={-w / 2 + 30} y={4} rot={-28} w={96} />
        <Tape x={w / 2 - 30} y={4} rot={26} w={96} />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 5 · List drop — note/clipboard drops in, a pen writes each line, ticks & strikes in marker
// ---------------------------------------------------------------------------
export type ListItem = { text: string; sub?: string; tickAt?: number; strikeAt?: number };
export const ListDrop: React.FC<{
  f: number;
  at?: number;
  out?: number;
  x: number;
  y: number;
  w?: number;
  title: string;
  items: ListItem[];
  stagger?: number;
  numbered?: boolean;
  style?: 'note' | 'clipboard';
  tilt?: number;
  exit?: ExitKind;
}> = ({ f, at = 0, out, x, y, w = 460, title, items, stagger = 14, numbered = true, style = 'note', tilt = -2, exit = 'drop' }) => {
  const lid = useUid('li');
  const { height: H } = useVideoConfig();
  const L = life(f, at, out, SPRING, 10);
  if (!L.on) return null;
  const rowH = 76;
  const h = 122 + items.length * rowH + 22;
  const drop = (1 - L.p) * -(y + h + 120);
  const sway = idleSway(f, 0.35, 0.05);
  return (
    <g opacity={L.o} transform={exitXf(L, exit, x + w / 2, y + h / 2, H)}>
      <OverlayDefs />
      <g transform={`translate(${x} ${y + drop}) rotate(${tilt + sway} ${w / 2} 0)`}>
        {style === 'clipboard' && (
          <g filter="url(#cwi-shadow)">
            <rect x={-20} y={-28} width={w + 40} height={h + 48} rx={14} fill="#7a4f2c" stroke={CWI.ink} strokeWidth={INK_W} />
            <rect x={-20} y={-28} width={w + 40} height={h + 48} rx={14} fill="url(#cwi-paper-shade)" />
          </g>
        )}
        <Sheet w={w} h={h} fill={CWI.white} shadow={style !== 'clipboard'}>
          {Array.from({ length: items.length + 1 }).map((_, i) => (
            <line key={i} x1={16} x2={w - 16} y1={114 + i * rowH} y2={114 + i * rowH} stroke="#a9c4dd" strokeWidth={2} />
          ))}
          <line x1={60} x2={60} y1={0} y2={h} stroke="#e7a4a0" strokeWidth={2} />
          {[0.25, 0.5, 0.75].map((k) => (
            <circle key={k} cx={28} cy={h * k} r={9} fill="#2b2a2e" opacity={0.5} />
          ))}
        </Sheet>
        {style === 'clipboard' ? (
          <g filter="url(#cwi-shadow-sm)">
            <rect x={w / 2 - 80} y={-44} width={160} height={54} rx={12} fill="#a4adb6" stroke={CWI.ink} strokeWidth={5} />
            <rect x={w / 2 - 30} y={-56} width={60} height={22} rx={8} fill="none" stroke={CWI.ink} strokeWidth={5} />
          </g>
        ) : (
          <Tape x={w / 2} y={0} rot={-4} w={150} />
        )}
        <g filter="url(#cwi-marker)">
          <text x={80} y={80} fontFamily={FONT.hand} fontWeight={700} fontSize={42} fill={CWI.marker}>
            {title}
          </text>
        </g>
        {items.map((it, i) => {
          const a = at + 16 + i * stagger;
          const wr = ramp(f, a, 12);
          if (wr <= 0) return null;
          const yy = 114 + i * rowH + rowH - 24;
          const label = `${numbered ? `${i + 1}. ` : ''}${it.text}`;
          const lw = textW(label, 34, 0.55) + 40;
          const tick = it.tickAt !== undefined ? ramp(f, it.tickAt, 7) : 0;
          const strike = it.strikeAt !== undefined ? easeOut(ramp(f, it.strikeAt, 8)) : 0;
          const cid = `${lid}-${i}`;
          return (
            <g key={i}>
              <clipPath id={cid}>
                <rect x={72} y={yy - 52} width={lw * wr} height={84} />
              </clipPath>
              <g clipPath={`url(#${cid})`}>
                <text x={80} y={yy - (it.sub ? 10 : 0)} fontFamily={FONT.hand} fontWeight={700} fontSize={33} fill="#1d2a52">
                  {label}
                </text>
                {it.sub && (
                  <text x={numbered ? 114 : 80} y={yy + 20} fontFamily={FONT.hand} fontSize={20} fill={CWI.inkSoft}>
                    {it.sub}
                  </text>
                )}
              </g>
              {/* pen nib riding the write head */}
              {wr > 0 && wr < 1 && (
                <g transform={`translate(${72 + lw * wr} ${yy - 16}) rotate(35)`}>
                  <rect x={-5} y={-70} width={10} height={70} rx={3} fill="#2b3a67" stroke={CWI.ink} strokeWidth={2} />
                  <polygon points="-5,0 5,0 0,12" fill={CWI.ink} />
                </g>
              )}
              <g filter="url(#cwi-marker)">
                {strike > 0 && <path d={`M 76 ${yy - 16} Q ${76 + lw * 0.5} ${yy - 26} ${76 + Math.min(lw, w - 100) * strike} ${yy - 20}`} fill="none" stroke={CWI.marker} strokeWidth={7} strokeLinecap="round" />}
                {tick > 0 && (
                  <path d={`M ${w - 74} ${yy - 22} l 15 17 l 32 -44`} fill="none" stroke={CWI.marker} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={95} strokeDashoffset={95 * (1 - tick)} />
                )}
              </g>
            </g>
          );
        })}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 6 · Receipt ribbon — a paper roll unspools across the frame, then the print scrolls
// ---------------------------------------------------------------------------
export const ReceiptStrip: React.FC<{
  f: number;
  at?: number;
  out?: number;
  y: number;
  items: string[];
  speed?: number;
  angle?: number;
}> = ({ f, at = 0, out, y, items, speed = 6, angle = -4 }) => {
  const cid = useUid('rc');
  const { width: W } = useVideoConfig();
  const L = life(f, at, out, SPRING, 10);
  if (!L.on) return null;
  const unroll = easeOut(ramp(f, at, 20));
  const text = items.map((s) => s.toUpperCase()).join('   ✶   ');
  const tw = textW(text, 28, 0.62) + 200;
  const scroll = -(Math.max(0, L.local - 18) * speed) % tw;
  const edge = -100 + (W + 200) * unroll;
  return (
    <g opacity={L.o} transform={`rotate(${angle} ${W / 2} ${y}) ${exitXf(L, 'slide', 0, 0)}`}>
      <OverlayDefs />
      <clipPath id={cid}>
        <rect x={-100} y={y - 60} width={edge + 100} height={130} />
      </clipPath>
      <g clipPath={`url(#${cid})`}>
        <g filter="url(#cwi-shadow)">
          <g filter="url(#cwi-grain)">
            <path
              d={`M -100 ${y - 34} H ${W + 100} V ${y + 34} ${Array.from({ length: 80 }, (_, i) => `L ${W + 100 - i * 28 - 14} ${y + 42} L ${W + 100 - (i + 1) * 28} ${y + 34}`).join(' ')} Z`}
              fill="#F7F3EA"
            />
          </g>
          <path d={`M -100 ${y - 34} H ${W + 100}`} stroke={CWI.ink} strokeWidth={4} />
          <path d={`M -100 ${y + 34} ${Array.from({ length: 80 }, (_, i) => `L ${-100 + i * 28 + 14} ${y + 42} L ${-100 + (i + 1) * 28} ${y + 34}`).join(' ')}`} fill="none" stroke={CWI.ink} strokeWidth={3} />
        </g>
        {[0, 1, 2].map((k) => (
          <text key={k} x={scroll + k * tw} y={y + 10} fontFamily={FONT.type} fontWeight={700} fontSize={28} fill="#2a2622" opacity={0.92}>
            {text}
          </text>
        ))}
      </g>
      {/* the roll itself rides the leading edge while unspooling */}
      {unroll < 1 && (
        <g transform={`translate(${edge} ${y})`} filter="url(#cwi-shadow-sm)">
          <rect x={-18} y={-40} width={36} height={80} rx={6} fill="#efe8d8" stroke={CWI.ink} strokeWidth={4} />
          <ellipse cx={0} cy={-40} rx={18} ry={6} fill="#ddd3bd" stroke={CWI.ink} strokeWidth={3} />
          <line x1={-8} y1={-30 + ((f * 6) % 60)} x2={8} y2={-30 + ((f * 6) % 60)} stroke="#b9ad93" strokeWidth={3} />
        </g>
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------
// 7 · Rubber stamp slam — ink texture, ghost double strike, impact ring + flecks
// ---------------------------------------------------------------------------
export const Stamp: React.FC<{
  f: number;
  at?: number;
  out?: number;
  x: number;
  y: number;
  text: string;
  color?: string;
  size?: number;
  rot?: number;
}> = ({ f, at = 0, out, x, y, text, color = CWI.red, size = 78, rot = -12 }) => {
  const L = life(f, at, out, { damping: 11, stiffness: 340, mass: 0.6 }, 8);
  if (!L.on) return null;
  const sc = interpolate(L.p, [0, 1], [2.8, 1]);
  const op = Math.min(1, L.local / 3);
  const w = textW(text, size, 0.6) + 64;
  const h = size + 36;
  const hit = ramp(f, at + 3, 12);
  const jit = L.local < 6 ? (rnd(L.local) - 0.5) * 6 : 0;
  const body = (
    <>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill="none" stroke={color} strokeWidth={10} />
      <rect x={-w / 2 + 13} y={-h / 2 + 13} width={w - 26} height={h - 26} rx={6} fill="none" stroke={color} strokeWidth={3} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={FONT.caps} fontSize={size} fill={color} letterSpacing={4}>
        {text.toUpperCase()}
      </text>
    </>
  );
  return (
    <g opacity={op * L.o}>
      <OverlayDefs />
      {L.local >= 3 && hit < 1 && (
        <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={1 - hit}>
          <rect x={(-w / 2) * (1 + hit * 0.4)} y={(-h / 2) * (1 + hit * 0.6)} width={w * (1 + hit * 0.4)} height={h * (1 + hit * 0.6)} rx={14} fill="none" stroke={color} strokeWidth={4} />
          {Array.from({ length: 10 }).map((_, i) => {
            const a = (i / 10) * Math.PI * 2;
            const dd = (w / 2) * (0.9 + hit * 0.7);
            return <circle key={i} cx={Math.cos(a) * dd} cy={Math.sin(a) * dd * 0.45} r={4 * (1 - hit)} fill={color} />;
          })}
        </g>
      )}
      <Burst f={f} at={at + 3} x={x} y={y} r0={w * 0.35} r1={w * 0.85} n={12} color={color} width={8} seed={Math.round(x + y)} />
      <g transform={`translate(${x + jit} ${y}) rotate(${rot}) scale(${sc})`} filter="url(#cwi-ink)">
        <g opacity={0.25} transform="translate(5 3) rotate(1.2)">
          {body}
        </g>
        {body}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 8 · Polaroid / photo card — flash, gloss sweep, optional clip/tape, sepia memory
// ---------------------------------------------------------------------------
export const Polaroid: React.FC<{
  f: number;
  at?: number;
  out?: number;
  x: number;
  y: number;
  w?: number;
  caption?: string;
  tilt?: number;
  sepia?: boolean;
  clip?: boolean;
  tape?: boolean;
  flash?: boolean;
  exit?: ExitKind;
  children?: React.ReactNode;
}> = ({ f, at = 0, out, x, y, w = 300, caption, tilt = -4, sepia, clip, tape, flash = true, exit = 'drop', children }) => {
  const cid = useUid('pl');
  const { height: H } = useVideoConfig();
  const L = life(f, at, out, BOUNCE, 10);
  if (!L.on) return null;
  const pw = w - 36;
  const h = pw + 36 + (caption ? 66 : 30);
  const r = tilt + (1 - L.p) * 20 + idleSway(f, 0.3, 0.05, x);
  const s = 0.5 + 0.5 * L.p;
  const gloss = ramp(f, at + 6, 16);
  const fl = flash ? 1 - ramp(f, at, 8) : 0;
  return (
    <g opacity={Math.min(1, L.p * 2) * L.o} transform={exitXf(L, exit, x, y, H)}>
      <OverlayDefs />
      <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s}) translate(${-w / 2} ${-h / 2})`}>
        <Sheet w={w} h={h} fill={CWI.white} r={3}>
          <g transform="translate(18 18)">
            <rect width={pw} height={pw} fill={sepia ? CWI.sepia : '#6f7a86'} />
            <clipPath id={cid}>
              <rect width={pw} height={pw} />
            </clipPath>
            <g clipPath={`url(#${cid})`}>
              <g filter={sepia ? 'url(#cwi-sepia)' : undefined}>{children}</g>
              {sepia && <rect width={pw} height={pw} fill="#7a4a1c" opacity={0.12} />}
              {gloss > 0 && gloss < 1 && <rect x={-pw + 2 * pw * gloss} y={0} width={pw} height={pw} fill="url(#cwi-gloss)" />}
              {fl > 0 && <rect width={pw} height={pw} fill="#fff" opacity={fl} />}
            </g>
            <rect width={pw} height={pw} fill="none" stroke={CWI.ink} strokeWidth={3} />
          </g>
          {caption && (
            <text x={w / 2} y={pw + 36 + 42} textAnchor="middle" fontFamily={FONT.hand} fontWeight={700} fontSize={Math.min(32, (w - 30) / (caption.length * 0.56))} fill="#1d2a52">
              {caption}
            </text>
          )}
        </Sheet>
        {clip && (
          <g filter="url(#cwi-shadow-sm)">
            <path d={`M ${w * 0.62} -26 v 74 a 14 14 0 0 0 28 0 v -86 a 20 20 0 0 0 -40 0 v 78`} fill="none" stroke="#8d949c" strokeWidth={8} strokeLinecap="round" />
            <path d={`M ${w * 0.62} -26 v 74 a 14 14 0 0 0 28 0 v -86 a 20 20 0 0 0 -40 0 v 78`} fill="none" stroke="#d7dde2" strokeWidth={3} strokeLinecap="round" />
          </g>
        )}
        {tape && <Tape x={w / 2} y={0} rot={-6} w={120} />}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 9 · Roster board — cards dealt from off-screen onto a manila board with a tab
// ---------------------------------------------------------------------------
export const Roster: React.FC<{
  f: number;
  at?: number;
  out?: number;
  tab?: string;
  cards: { name: string; art?: React.ReactNode }[];
  stagger?: number;
}> = ({ f, at = 0, out, tab, cards, stagger = 7 }) => {
  const { width: W, height: H } = useVideoConfig();
  const L = life(f, at, out, SPRING, 10);
  if (!L.on) return null;
  const bw = W * 0.84;
  const bh = H * 0.66;
  const bx = (W - bw) / 2;
  const by = (H - bh) / 2 + (1 - L.p) * H;
  const cw = Math.min(330, (bw - 80) / cards.length - 24);
  return (
    <g opacity={L.o} transform={exitXf(L, 'drop', W / 2, H / 2, H)}>
      <OverlayDefs />
      <g transform={`translate(${bx} ${by})`}>
        <g filter="url(#cwi-shadow)">
          <path d={`M ${bw - 440} 8 v -64 h 380 l 44 64 Z`} fill={CWI.manilaDark} stroke={CWI.ink} strokeWidth={INK_W} strokeLinejoin="round" />
        </g>
        {tab && (
          <text x={bw - 258} y={-14} textAnchor="middle" fontFamily={FONT.type} fontWeight={700} fontSize={28} fill={CWI.ink}>
            {tab.toUpperCase()}
          </text>
        )}
        <Sheet w={bw} h={bh} fill={CWI.manila} r={10} />
      </g>
      {cards.map((c, i) => {
        const n = cards.length;
        const tx = W / 2 + (i - (n - 1) / 2) * (cw + 24);
        const a = at + 10 + i * stagger;
        const k = easeOut(ramp(f, a, 12));
        // dealt from the bottom-right corner
        const cx = interpolate(k, [0, 1], [W + 200, tx]);
        const cy = interpolate(k, [0, 1], [H + 300, H / 2 + 10]);
        if (f < a) return null;
        return (
          <g key={i} transform={`rotate(${(1 - k) * 40} ${cx} ${cy})`}>
            <Polaroid f={f} at={a - 30} x={cx} y={cy} w={cw} caption={c.name} tilt={(rnd(i + 5) - 0.5) * 7} flash={false}>
              {c.art}
            </Polaroid>
          </g>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------------------
// 10 · Caption tag — tilted comic box with hard offset shadow and halftone
// ---------------------------------------------------------------------------
export const CaptionTag: React.FC<{
  f: number;
  at?: number;
  out?: number;
  x: number;
  y: number;
  lines: string[];
  color?: string;
  rot?: number;
  size?: number;
}> = ({ f, at = 0, out, x, y, lines, color = CWI.yellow, rot = -5, size = 48 }) => {
  const L = life(f, at, out, BOUNCE, 8);
  if (!L.on) return null;
  const w = Math.max(...lines.map((s) => textW(s, size, 0.68))) + 52;
  const h = lines.length * size * 1.12 + 36;
  const r = rot + (1 - Math.min(1, L.p)) * 18 + idleSway(f, 0.4, 0.07);
  return (
    <g opacity={Math.min(1, L.p * 2) * L.o} transform={`${exitXf(L, 'pop', x, y)} translate(${x} ${y}) rotate(${r}) scale(${L.p})`}>
      <OverlayDefs />
      <rect x={-w / 2 + 10} y={-h / 2 + 12} width={w} height={h} fill={CWI.ink} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={color} stroke={CWI.ink} strokeWidth={5} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="url(#cwi-halftone)" opacity={0.35} />
      {lines.map((s, i) => (
        <text key={i} x={0} y={-h / 2 + 18 + size * (i + 0.9) * 1.12} textAnchor="middle" fontFamily={FONT.heavy} fontWeight={900} fontStyle="italic" fontSize={size} fill={CWI.ink}>
          {s.toUpperCase()}
        </text>
      ))}
    </g>
  );
};

// ---------------------------------------------------------------------------
// 11 · Speech bubble — pops from the speaker's mouth, text types on
// ---------------------------------------------------------------------------
export const SpeechBubble: React.FC<{
  f: number;
  at?: number;
  out?: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  lines: string[];
  size?: number;
  shout?: boolean;
}> = ({ f, at = 0, out, x, y, tx, ty, lines, size = 42, shout }) => {
  const L = life(f, at, out, BOUNCE, 8);
  if (!L.on) return null;
  const w = Math.max(...lines.map((s) => textW(s, size, 0.68))) + 76;
  const h = lines.length * size * 1.15 + 48;
  const ang = Math.atan2(ty - y, tx - x);
  const bx = x + Math.cos(ang) * Math.min(w, h) * 0.32;
  const by = y + Math.sin(ang) * h * 0.4;
  const px = -Math.sin(ang) * 24;
  const py = Math.cos(ang) * 24;
  const s = L.p;
  const total = lines.join('').length;
  const typed = Math.floor(total * ramp(f, at + 4, Math.max(8, total * 0.9)));
  let used = 0;
  const shape = shout
    ? Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2;
        const rr = i % 2 ? 1 : 1.16;
        return `${x + Math.cos(a) * (w / 2) * rr},${y + Math.sin(a) * (h / 2) * rr}`;
      }).join(' ')
    : '';
  const shake = shout && L.local < 10 ? (rnd(L.local) - 0.5) * 8 : 0;
  return (
    <g opacity={Math.min(1, s * 2) * L.o} transform={`${exitXf(L, 'pop', x, y)} translate(${tx + shake} ${ty}) scale(${s}) translate(${-tx} ${-ty})`}>
      <OverlayDefs />
      <g filter="url(#cwi-shadow-sm)">
        <path d={`M ${bx + px} ${by + py} L ${tx} ${ty} L ${bx - px} ${by - py} Z`} fill={CWI.white} stroke={CWI.ink} strokeWidth={INK_W} strokeLinejoin="round" />
        {shout ? (
          <polygon points={shape} fill={CWI.white} stroke={CWI.ink} strokeWidth={INK_W} strokeLinejoin="round" />
        ) : (
          <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h * 0.42} fill={CWI.white} stroke={CWI.ink} strokeWidth={INK_W} />
        )}
        <path d={`M ${bx + px * 0.7} ${by + py * 0.7} L ${(bx + tx) / 2} ${(by + ty) / 2} L ${bx - px * 0.7} ${by - py * 0.7} Z`} fill={CWI.white} />
      </g>
      {lines.map((ln, i) => {
        const show = Math.max(0, Math.min(ln.length, typed - used));
        used += ln.length;
        return (
          <text key={i} x={x} y={y - h / 2 + 24 + size * (i + 0.95) * 1.1} textAnchor="middle" fontFamily={FONT.heavy} fontWeight={900} fontSize={size} fill={CWI.ink} letterSpacing={0.5}>
            <tspan>{ln.slice(0, show).toUpperCase()}</tspan>
            <tspan fill="transparent">{ln.slice(show).toUpperCase()}</tspan>
          </text>
        );
      })}
    </g>
  );
};

// ---------------------------------------------------------------------------
// 12 · Tally marks scratched on, with a label
// ---------------------------------------------------------------------------
export const Tally: React.FC<{
  f: number;
  at?: number;
  out?: number;
  x: number;
  y: number;
  count: number;
  every?: number;
  color?: string;
  size?: number;
  label?: string;
}> = ({ f, at = 0, out, x, y, count, every = 3, color = '#f4efe2', size = 120, label }) => {
  const L = life(f, at, out, BOUNCE, 8);
  if (!L.on) return null;
  const marks = [];
  for (let i = 0; i < count; i++) {
    const g = Math.floor(i / 5);
    const k = i % 5;
    const gx = x + g * size * 1.05;
    const d = easeOut(ramp(f, at + i * every, 3));
    if (d <= 0) continue;
    const jitter = (rnd(i) - 0.5) * size * 0.06;
    if (k < 4) {
      const mx = gx + k * size * 0.2;
      marks.push(<line key={i} x1={mx} y1={y + jitter} x2={mx + (rnd(i + 2) - 0.5) * 10} y2={y + jitter + size * d} stroke={color} strokeWidth={size * 0.085} strokeLinecap="round" />);
    } else {
      marks.push(
        <line key={i} x1={gx - size * 0.12} y1={y + size * 0.22} x2={gx - size * 0.12 + size * 0.92 * d} y2={y + size * 0.22 + size * 0.52 * d} stroke={color} strokeWidth={size * 0.085} strokeLinecap="round" />,
      );
    }
  }
  const lt = ramp(f, at + count * every, 8);
  const groups = Math.ceil(count / 5);
  return (
    <g opacity={L.o} transform={exitXf(L, 'pop', x, y)}>
      <OverlayDefs />
      {/* dark scratched plate behind the marks for legibility */}
      <rect x={x - size * 0.35} y={y - size * 0.25} width={groups * size * 1.05 + size * 0.3} height={size * 1.5} rx={12} fill="#1b1916" opacity={0.55 * ramp(f, at, 6)} />
      <g filter="url(#cwi-rough)">{marks}</g>
      {label && (
        <InkText x={x} y={y + size + size * 0.78} fontFamily={FONT.heavy} fontWeight={900} fontSize={size * 0.5} fill={CWI.white} ink={9} opacity={lt}>
          {label.toUpperCase()}
        </InkText>
      )}
    </g>
  );
};

// ---------------------------------------------------------------------------
// 13 · Split compare — two panels slam in with speed streaks and name tags
// ---------------------------------------------------------------------------
export const SplitCompare: React.FC<{
  f: number;
  at?: number;
  out?: number;
  left: React.ReactNode;
  right: React.ReactNode;
  leftLabel: string;
  rightLabel: string;
  leftBg?: string;
  rightBg?: string;
}> = ({ f, at = 0, out, left, right, leftLabel, rightLabel, leftBg = '#1d2a30', rightBg = '#2a1d24' }) => {
  const cl = useUid('spl');
  const { width: W, height: H } = useVideoConfig();
  const L = life(f, at, out, SPRING, 10);
  if (!L.on) return null;
  const hw = W / 2;
  const k = Math.min(1, L.p);
  const tag = (cx: number, s: string, a: number) => {
    const p = spring({ frame: Math.max(0, f - a), fps: FPS, config: BOUNCE });
    const w = textW(s, 36, 0.7) + 52;
    return (
      <g transform={`translate(${cx} ${H - 120}) rotate(${(1 - p) * -10}) scale(${p})`} opacity={f >= a ? 1 : 0} filter="url(#cwi-shadow-sm)">
        <rect x={-w / 2} y={-32} width={w} height={64} rx={6} fill="#F2E6C9" stroke={CWI.ink} strokeWidth={5} />
        <text x={0} y={13} textAnchor="middle" fontFamily={FONT.heavy} fontWeight={900} fontSize={36} fill={CWI.ink}>
          {s.toUpperCase()}
        </text>
      </g>
    );
  };
  const streaks = (dir: 1 | -1, ox: number) =>
    k < 0.98 &&
    Array.from({ length: 8 }).map((_, i) => (
      <rect key={i} x={ox + dir * (rnd(i) * hw)} y={rnd(i + 30) * H} width={200 + rnd(i + 4) * 300} height={4} fill="#fff" opacity={0.25 * (1 - k)} />
    ));
  return (
    <g opacity={L.o * (1 - L.e)}>
      <OverlayDefs />
      <g transform={`translate(${-(1 - k) * hw} 0)`}>
        <clipPath id={`${cl}-l`}>
          <rect width={hw} height={H} />
        </clipPath>
        <rect width={hw} height={H} fill={leftBg} />
        <g clipPath={`url(#${cl}-l)`}>
          {left}
          {streaks(-1, 0)}
        </g>
      </g>
      <g transform={`translate(${hw + (1 - k) * hw} 0)`}>
        <clipPath id={`${cl}-r`}>
          <rect width={hw} height={H} />
        </clipPath>
        <rect width={hw} height={H} fill={rightBg} />
        <g clipPath={`url(#${cl}-r)`}>
          {right}
          {streaks(1, 0)}
        </g>
      </g>
      <rect x={hw - 8} y={0} width={16} height={H * k} fill={CWI.ink} />
      <rect x={hw - 2.5} y={0} width={5} height={H * k} fill="#e8dcc0" />
      {tag(hw / 2, leftLabel, at + 12)}
      {tag(hw * 1.5, rightLabel, at + 18)}
      <rect width={W} height={H} fill="url(#cwi-vignette)" opacity={0.7} />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 14 · Age / year counter — odometer digits roll
// ---------------------------------------------------------------------------
const Odometer: React.FC<{ v: number; digits: number; size: number; color: string }> = ({ v, digits, size, color }) => {
  const dw = size * 0.62;
  const lh = size * 1.1;
  const id = useUid('odo');
  return (
    <g>
      <clipPath id={id}>
        <rect x={0} y={-size * 0.95} width={dw * digits} height={lh} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        {Array.from({ length: digits }).map((_, i) => {
          const p = digits - 1 - i; // place value index
          const base = Math.pow(10, p);
          const whole = Math.floor(v / base) % 10;
          const below = v % base;
          const roll = p === 0 ? v - Math.floor(v) : Math.max(0, below - (base - 1));
          const pos = whole + roll;
          const lead = v < base && p > 0;
          return (
            <g key={i} transform={`translate(${i * dw} ${-pos * lh})`} opacity={lead ? 0 : 1}>
              {Array.from({ length: 11 }).map((__, n) => (
                <text key={n} x={dw / 2} y={n * lh} textAnchor="middle" fontFamily={FONT.caps} fontSize={size} fill={color}>
                  {n % 10}
                </text>
              ))}
            </g>
          );
        })}
      </g>
    </g>
  );
};

export const AgeCounter: React.FC<{
  f: number;
  at?: number;
  out?: number;
  label?: string;
  from: number;
  to: number;
  rollAt?: number;
  rollFrames?: number;
  x?: number;
  y?: number;
  suffix?: string;
  snap?: boolean; // whole numbers only (use for fast timelapses so digits don't smear)
  ease?: boolean;
}> = ({ f, at = 0, out, label = 'AGE', from, to, rollAt, rollFrames = 28, x = 70, y = 70, suffix = '', snap, ease = true }) => {
  const L = life(f, at, out, SPRING, 10);
  if (!L.on) return null;
  const r0 = rollAt ?? at + 10;
  const t = ease ? easeInOut(ramp(f, r0, rollFrames)) : ramp(f, r0, rollFrames);
  const v0 = from + (to - from) * t;
  const v = snap ? Math.floor(v0 + 1e-6) : v0;
  const digits = Math.max(String(Math.round(Math.max(from, to))).length, 1);
  const lw = textW(label, 26, 0.62) + 44;
  const w = lw + digits * 54 * 0.62 + (suffix ? textW(suffix, 30, 0.6) + 10 : 0) + 30;
  return (
    <g opacity={L.o} transform={`translate(${x - (1 - L.p) * 360 - L.e * 400} ${y})`}>
      <OverlayDefs />
      <g filter="url(#cwi-shadow-sm)">
        <rect width={w} height={86} rx={14} fill={CWI.night} stroke={CWI.gold} strokeWidth={3} />
      </g>
      <text x={22} y={54} fontFamily={FONT.cond} fontWeight={700} fontSize={26} letterSpacing={4} fill={CWI.gold}>
        {label.toUpperCase()}
      </text>
      <line x1={lw - 12} x2={lw - 12} y1={16} y2={70} stroke="#4a4238" strokeWidth={2} />
      <g transform={`translate(${lw} 64)`}>
        <Odometer v={Math.max(0, v)} digits={digits} size={54} color={CWI.white} />
        {suffix && (
          <text x={digits * 54 * 0.62 + 8} y={-4} fontFamily={FONT.caps} fontSize={30} fill={CWI.gold}>
            {suffix}
          </text>
        )}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 15 · Inventory HUD — new item bursts at screen centre, flies into its slot
// ---------------------------------------------------------------------------
export type InvItem = { key: string; label: string; icon: React.ReactNode; at: number };
export const InventoryHud: React.FC<{
  f: number;
  at?: number;
  out?: number;
  slots: number;
  items: InvItem[];
  x?: number;
  y?: number;
  showcase?: boolean; // centre burst + fly-in (default true)
}> = ({ f, at = 0, out, slots, items, x, y = 60, showcase = true }) => {
  const { width: W, height: H } = useVideoConfig();
  const L = life(f, at, out, SPRING, 10);
  if (!L.on) return null;
  const s = 96;
  const gap = 14;
  const total = slots * s + (slots - 1) * gap + 28;
  const rx = (x ?? W - 60) - total + (1 - L.p) * (total + 80) + L.e * (total + 80);
  const SHOW = showcase ? 14 : 0; // frames at centre
  const FLY = showcase ? 16 : 0;
  const slotC = (i: number) => [rx + 14 + i * (s + gap) + s / 2, y + 14 + s / 2];
  return (
    <g opacity={L.o}>
      <OverlayDefs />
      <g transform={`translate(${rx} ${y})`}>
        <text x={total} y={-14} textAnchor="end" fontFamily={FONT.cond} fontWeight={700} fontSize={22} letterSpacing={5} fill={CWI.gold}>
          INVENTORY
        </text>
        <g filter="url(#cwi-shadow-sm)">
          <rect x={0} y={0} width={total} height={s + 28} rx={16} fill="rgba(11,10,12,0.86)" stroke={CWI.gold} strokeWidth={3} />
        </g>
        {Array.from({ length: slots }).map((_, i) => {
          const it = items[i];
          const landAt = it ? it.at + SHOW + FLY : Infinity;
          const got = it && f >= landAt;
          const p = got ? spring({ frame: f - landAt, fps: FPS, config: BOUNCE }) : 0;
          const glint = got ? ramp(f, landAt, 14) : 0;
          const sx = 14 + i * (s + gap);
          return (
            <g key={i} transform={`translate(${sx} 14)`}>
              <rect width={s} height={s} rx={10} fill="#1c1916" stroke={got ? CWI.gold : '#4a4238'} strokeWidth={got ? 3 : 2} strokeDasharray={got ? undefined : '8 6'} />
              {got ? (
                <g transform={`translate(${s / 2} ${s / 2}) scale(${0.6 + 0.4 * p})`}>{it.icon}</g>
              ) : (
                <text x={s / 2} y={s / 2 + 12} textAnchor="middle" fontFamily={FONT.heavy} fontWeight={900} fontSize={34} fill="#4a4238">
                  ?
                </text>
              )}
              {got && glint < 1 && <rect x={-6} y={-6} width={s + 12} height={s + 12} rx={14} fill="none" stroke="#fff6d8" strokeWidth={7} opacity={1 - glint} />}
            </g>
          );
        })}
      </g>
      {/* showcase: burst at centre, then arc into the slot */}
      {showcase &&
        items.map((it, i) => {
          const t = f - it.at;
          if (t < 0 || t >= SHOW + FLY) return null;
          const [tx, ty] = slotC(i);
          const pop = spring({ frame: t, fps: FPS, config: BOUNCE });
          const k = easeInOut(Math.max(0, (t - SHOW) / FLY));
          const px = interpolate(k, [0, 1], [W / 2, tx]);
          const py = interpolate(k, [0, 1], [H * 0.45, ty]) - Math.sin(Math.PI * k) * 160;
          const sc = interpolate(k, [0, 1], [3.2, 0.7]) * Math.min(1, pop);
          const rays = 1 - k;
          return (
            <g key={it.key}>
              {rays > 0 && t < SHOW + 4 && (
                <g transform={`translate(${W / 2} ${H * 0.45}) rotate(${t * 3})`} opacity={0.5 * rays * Math.min(1, pop)}>
                  {Array.from({ length: 14 }).map((_, r) => (
                    <polygon key={r} points="0,0 -26,-420 26,-420" fill={CWI.yellow} transform={`rotate(${(r * 360) / 14})`} opacity={r % 2 ? 0.5 : 1} />
                  ))}
                </g>
              )}
              {k === 0 && (
                <InkText x={W / 2} y={H * 0.45 + 230} textAnchor="middle" fontFamily={FONT.heavy} fontWeight={900} fontSize={60} fill={CWI.yellow} ink={10} opacity={Math.min(1, pop)}>
                  {`NEW ITEM: ${it.label.toUpperCase()}`}
                </InkText>
              )}
              <g transform={`translate(${px} ${py}) scale(${sc}) rotate(${k * 360})`} filter="url(#cwi-glow)">
                {it.icon}
              </g>
            </g>
          );
        })}
    </g>
  );
};


// keep unused-import lint quiet for helpers re-exported to episodes
export const _cwiEase = { easeIn, backOut, clamp };
