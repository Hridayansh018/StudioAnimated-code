import React from 'react';
import { AbsoluteFill, Freeze, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FPS, BOUNCE, T, clamp } from './theme';
import type { Cap, SceneEntry, SceneTag, Transition } from './episode';
import { ChromaticSplit, DipFade, FlashPop, ScreenCrack, ShockwaveRing, WhipWipe } from './vfx';
import { PAGE_NAME } from './brand';

export const Stage: React.FC<{
  dur: number;
  push?: number;
  zoomFrom?: number;
  zoomTo?: number;
  zoomFrames?: number;
  scale?: number; // extra multiplier (crash zoom, heartbeat) applied on top of push / zoom
  shake?: { x: number; y: number };
  chroma?: number; // RGB channel split offset in px (0 = off); see chromaPulse()
  fadeIn?: number; // frames of fade-in from black-ish; 0 when the transition layer covers the cut
  overlay?: React.ReactNode; // screen-space FX drawn above the artwork, outside camera shake/zoom
  children: React.ReactNode;
  bg?: string;
}> = ({ dur, push = 0.04, zoomFrom = 1, zoomTo, zoomFrames = 6, scale = 1, shake = { x: 0, y: 0 }, chroma = 0, fadeIn = 0, overlay, children, bg }) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const baseScale =
    (zoomTo !== undefined ? interpolate(f, [0, zoomFrames], [zoomFrom, zoomTo], clamp) : 1 + push * (f / dur)) * scale;
  const op = fadeIn > 0 ? interpolate(f, [0, fadeIn], [0.65, 1], clamp) : 1;

  return (
    <AbsoluteFill style={{ background: bg ?? '#090d16', opacity: op }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `scale(${baseScale}) translate(${shake.x}px, ${shake.y}px)`,
          transformOrigin: '50% 52%',
        }}
      >
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }}>
          <ChromaticSplit offset={chroma}>{children}</ChromaticSplit>
        </svg>
      </div>
      {overlay && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
          {overlay}
        </svg>
      )}
    </AbsoluteFill>
  );
};

type ShatterShard = { clip: string; pts: string; cx: number; cy: number; vx: number; vy: number; vrot: number };

const buildShatterShards = (W: number, H: number, cols = 3, rows = 2): ShatterShard[] => {
  const out: ShatterShard[] = [];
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
        const clip = `polygon(${tri.map(([px, py]) => `${((px / W) * 100).toFixed(2)}% ${((py / H) * 100).toFixed(2)}%`).join(', ')})`;
        out.push({
          clip,
          pts: tri.map((p) => p.join(',')).join(' '),
          cx,
          cy,
          vx: (dx * 34 + (seed - 4) * 1.4) * k,
          vy: (dy * 26 - 10) * k,
          vrot: (dx >= 0 ? 1 : -1) * (8 + seed),
        });
      });
    }
  }
  return out;
};

const SceneShatter: React.FC<{ prev: SceneEntry }> = ({ prev }) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  const prevDur = Math.max(1, T(prev.e) - T(prev.s));
  const freezeAt = Math.max(0, prevDur - 1);
  const PrevComp = prev.C;
  const oldNode = (
    <Freeze frame={freezeAt}>
      <PrevComp t0={prev.s} dur={prevDur} previewFrame={freezeAt} />
    </Freeze>
  );
  const shards = buildShatterShards(W, H);
  const flyT = Math.max(0, f - 4);
  const op = interpolate(flyT, [0, 14, 21], [1, 0.88, 0], clamp);
  const g = 1.45 * (Math.max(W, H) / 1920);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', overflow: 'hidden' }}>
      {f < 4 ? (
        <>
          <AbsoluteFill>{oldNode}</AbsoluteFill>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }}>
            <ScreenCrack frame={f} triggerFrame={0} x={W / 2} y={H / 2} duration={8} />
          </svg>
        </>
      ) : (
        <AbsoluteFill style={{ opacity: op }}>
          {shards.map((sh, i) => {
            const tx = sh.vx * flyT;
            const ty = sh.vy * flyT + flyT * flyT * g;
            const rot = sh.vrot * flyT;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  inset: 0,
                  clipPath: sh.clip,
                  transformOrigin: `${sh.cx}px ${sh.cy}px`,
                  transform: `translate(${tx}px, ${ty}px) rotate(${rot}deg)`,
                }}
              >
                {oldNode}
              </div>
            );
          })}
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }}>
            {shards.map((sh, i) => {
              const tx = sh.vx * flyT;
              const ty = sh.vy * flyT + flyT * flyT * g;
              const rot = sh.vrot * flyT;
              return (
                <polygon
                  key={i}
                  points={sh.pts}
                  fill="rgba(224, 247, 250, 0.14)"
                  stroke="#e0f2fe"
                  strokeWidth={3}
                  transform={`translate(${tx},${ty}) rotate(${rot}, ${sh.cx}, ${sh.cy})`}
                />
              );
            })}
          </svg>
        </AbsoluteFill>
      )}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0 }}>
        <ShockwaveRing frame={f} triggerFrame={3} x={W / 2} y={H / 2} maxRadius={Math.max(W, H) * 0.36} color="#e0f2fe" accent="#67e8f9" />
        <FlashPop frame={f} triggerFrame={3} duration={9} peakOpacity={0.75} w={W} h={H} />
      </svg>
    </AbsoluteFill>
  );
};

// Global cut transitions (whip / dip / flash / shatter) drawn above every scene, below captions.
export const TransitionLayer: React.FC<{ transitions: Transition[]; scenes?: SceneEntry[] }> = ({ transitions, scenes }) => {
  const f = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  return (
    <>
      {scenes &&
        transitions.map((tr, i) => {
          if (tr.kind !== 'shatter') return null;
          const prev = scenes.find((sc) => Math.abs(sc.e - tr.t) < 0.05);
          if (!prev) return null;
          return (
            <Sequence key={`sh_${i}`} from={T(tr.t)} durationInFrames={26}>
              <SceneShatter prev={prev} />
            </Sequence>
          );
        })}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
        {transitions.map((tr, i) => {
          if (tr.kind === 'shatter') return null;
          const cut = T(tr.t);
          if (tr.kind === 'whip') return <WhipWipe key={i} frame={f} triggerFrame={cut - 5} duration={10} direction={tr.dir ?? 1} />;
          if (tr.kind === 'dip') return <DipFade key={i} frame={f} cutFrame={cut} half={tr.half ?? 9} />;
          return <DipFade key={i} frame={f} cutFrame={cut} half={tr.half ?? 5} color={tr.color ?? '#fff7e0'} peak={0.85} />;
        })}
      </svg>
    </>
  );
};

// Crisp 8-way outline shadow that stays sharp on both English & Hindi Devanagari without blobbing
const OUTLINE_SHADOW =
  '-2px -2px 0 #070a10, 2px -2px 0 #070a10, -2px 2px 0 #070a10, 2px 2px 0 #070a10, ' +
  '0 -2.5px 0 #070a10, 0 2.5px 0 #070a10, -2.5px 0 0 #070a10, 2.5px 0 0 #070a10, ' +
  '0 6px 18px rgba(0, 0, 0, 0.92)';

const parse = (text: string) =>
  text.split('\n').map((line, i) => (
    <div key={i} style={{ margin: '2px 0' }}>
      {line.split(/(\{[^}]+\})/).map((p, j) =>
        p.startsWith('{') ? (
          <span
            key={j}
            style={{
              color: C.textAccent,
              fontWeight: 900,
              textShadow: `${OUTLINE_SHADOW}, 0 0 18px rgba(251, 191, 36, 0.55)`,
            }}
          >
            {p.slice(1, -1)}
          </span>
        ) : (
          <span key={j}>{p}</span>
        )
      )}
    </div>
  ));

// Non-intrusive Born-in-Lore Cinematic Subtitles (Zero heavy card box blocking artwork)
const Caption: React.FC<{ cap: Cap; len: number }> = ({ cap, len }) => {
  const f = useCurrentFrame();
  const { height: H } = useVideoConfig();
  const bottom = Math.round(H * 0.1146); // 220 px on 9:16 (1920 tall), 124 px on 16:9
  const sp = spring({ frame: f, fps: FPS, config: BOUNCE });
  const out = interpolate(f, [len - 6, len], [1, 0], clamp);

  return (
    <div
      style={{
        position: 'absolute',
        left: 64,
        right: 64,
        bottom, // lower-third safe zone, scaled to the frame height
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        opacity: Math.min(1, sp) * out,
        transform: `translateY(${(1 - sp) * 14}px) scale(${0.95 + 0.05 * sp})`,
        pointerEvents: 'none',
      }}
    >
      {cap.who && (
        <div
          style={{
            padding: '3px 16px',
            borderRadius: 12,
            background: 'rgba(7, 10, 16, 0.58)',
            border: `1px solid ${cap.who === 'River Spirit' ? 'rgba(56, 189, 248, 0.45)' : 'rgba(251, 191, 36, 0.45)'}`,
            fontSize: 18,
            fontWeight: 900,
            textTransform: 'uppercase',
            letterSpacing: 3,
            color: cap.who === 'River Spirit' ? C.textCyan : C.textAccent,
            marginBottom: 8,
            textShadow: '0 2px 6px rgba(0,0,0,0.9)',
          }}
        >
          {cap.who}
        </div>
      )}
      <div
        style={{
          fontFamily: '"Barlow Condensed", "Hind", "Mukta", "Noto Sans Devanagari", system-ui, sans-serif',
          fontWeight: 800,
          fontSize: 38,
          lineHeight: 1.32,
          letterSpacing: 0.4,
          color: '#f8fafc',
          textAlign: 'center',
          maxWidth: 920,
          whiteSpace: 'pre-line',
          textShadow: OUTLINE_SHADOW,
        }}
      >
        {parse(cap.t)}
      </div>
    </div>
  );
};

export const Overlay: React.FC<{ caps: Cap[]; tags: SceneTag[] }> = ({ caps, tags }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const tag = tags.find((x) => t >= x.s + 0.1 && t < x.e);
  const ts = tag ? tag.s : 0;
  const tsp = spring({ frame: f - T(ts + 0.1), fps: FPS, config: BOUNCE });

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {/* Feather-soft bottom readability scrim (zero hard box edges) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 520,
          background: 'linear-gradient(to top, rgba(5, 8, 16, 0.62) 0%, rgba(5, 8, 16, 0.25) 55%, transparent 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Sleek Translucent Top Brand Pill */}
      {Boolean(PAGE_NAME) && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 44,
            transform: 'translateX(-50%)',
            padding: '5px 24px',
            borderRadius: 20,
            background: 'rgba(10, 15, 28, 0.48)',
            border: '1px solid rgba(255, 255, 255, 0.14)',
            fontFamily: 'system-ui, sans-serif',
            fontWeight: 800,
            fontSize: 19,
            letterSpacing: 3.5,
            color: 'rgba(251, 191, 36, 0.9)',
            whiteSpace: 'nowrap',
            textShadow: '0 2px 6px rgba(0,0,0,0.8)',
          }}
        >
          ✦ {PAGE_NAME} ✦
        </div>
      )}

      {/* Sleek Minimal Chapter Tag */}
      {tag && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 98,
            transform: `translateX(-50%) scale(${0.92 + 0.08 * Math.min(1, tsp)})`,
            opacity: Math.min(1, tsp),
            padding: '7px 26px',
            borderRadius: 24,
            background: 'rgba(10, 15, 28, 0.58)',
            border: '1px solid rgba(251, 191, 36, 0.45)',
            boxShadow: '0 4px 18px rgba(0, 0, 0, 0.35)',
            fontFamily: 'system-ui, sans-serif',
            fontWeight: 700,
            fontSize: 25,
            letterSpacing: 0.6,
            color: '#f8fafc',
            whiteSpace: 'nowrap',
            textShadow: '0 2px 8px rgba(0,0,0,0.85)',
          }}
        >
          <i
            style={{
              display: 'inline-block',
              width: 9,
              height: 9,
              borderRadius: '50%',
              background: C.textAccent,
              boxShadow: `0 0 8px ${C.textAccent}`,
              marginRight: 11,
              verticalAlign: 'middle',
            }}
          />
          {tag.tag}
        </div>
      )}

      {/* Non-intrusive Cinematic Subtitles */}
      {caps.map((c, i) => {
        const len = T(c.e) - T(c.s);
        return (
          <Sequence key={i} from={T(c.s)} durationInFrames={len}>
            <Caption cap={c} len={len} />
          </Sequence>
        );
      })}

      {/* Global Atmospheric Vignette */}
      <AbsoluteFill
        style={{
          background: 'radial-gradient(ellipse at center, transparent 60%, rgba(5, 8, 16, 0.55) 100%)',
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
