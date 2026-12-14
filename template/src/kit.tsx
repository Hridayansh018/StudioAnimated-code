import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FPS, SPRING, BOUNCE, T, clamp } from './theme';

export type SP = { t0: number; dur: number; previewFrame?: number };

export const useT = (t0: number, previewFrame?: number) => {
  const raw = useCurrentFrame();
  const f = previewFrame !== undefined ? previewFrame : raw;
  return { f, t: t0 + f / FPS, lf: (s: number) => f - T(s - t0) };
};

export const sp = (frame: number, cfg = SPRING) => spring({ frame, fps: FPS, config: cfg });
export const bounce = (frame: number, cfg = BOUNCE) => spring({ frame, fps: FPS, config: cfg });

// Decaying High-Frequency Camera Trauma Shake
export const getShake = (frame: number, triggerFrame: number, intensity = 22, decayRate = 0.22) => {
  const delta = frame - triggerFrame;
  if (delta < 0 || delta > 25) return { x: 0, y: 0 };
  const decay = Math.exp(-delta * decayRate);
  const x = Math.sin(delta * 1.8) * intensity * decay;
  const y = Math.cos(delta * 2.2) * (intensity * 0.7) * decay;
  return { x, y };
};

// Radial Comic / Manga Speed Lines — sized to the active composition, centred on (cx, cy)
export const SpeedLines: React.FC<{ opacity?: number; cx?: number; cy?: number; count?: number }> = ({
  opacity = 0.72,
  cx,
  cy,
  count = 28,
}) => {
  const { width: W, height: H } = useVideoConfig();
  const ox = cx ?? W / 2;
  const oy = cy ?? H / 2;
  const inner = Math.min(W, H) * 0.22;
  const outer = Math.hypot(W, H); // always reaches past the frame edge
  return (
    <g opacity={opacity} pointerEvents="none">
      {Array.from({ length: count }).map((_, i) => {
        const a = (i * 2 * Math.PI) / count;
        return (
          <line
            key={i}
            x1={ox + Math.cos(a) * inner}
            y1={oy + Math.sin(a) * inner * 1.18}
            x2={ox + Math.cos(a) * outer}
            y2={oy + Math.sin(a) * outer}
            stroke="#f8fafc"
            strokeWidth={i % 2 === 0 ? 5 : 2.5}
            strokeDasharray="130 45"
          />
        );
      })}
    </g>
  );
};

// Episode-bound helpers are built per episode from its own cues.json / rms.json / captions:
//   const { cueFrame } = makeCues(cueData);  const { voiceLevel, isSpeaking, voiceMouth } = makeVoice(rms, CAPS);
export type Cue = { id: string; t: number; every?: number; until?: number; sfx?: string; gain_db?: number };
export const makeCues = (doc: { cues: Cue[] }) => ({
  // Local trigger frame of cue `id` for a scene starting at t0 (first occurrence). Shared with tools/mix_audio.py.
  cueFrame: (id: string, t0: number) => {
    const c = doc.cues.find((x) => x.id === id);
    if (!c) throw new Error(`cues.json has no cue '${id}'`);
    return T(c.t) - T(t0);
  },
});
export const makeVoice = (rms: number[], caps: { s: number; e: number; who?: string }[]) => {
  // Voice level (0..1) at time t from rms.json (30 values / second, written by tools/make_rms.py).
  const voiceLevel = (t: number) => {
    if (!rms.length) return 0;
    const i = Math.round(t * FPS);
    return i >= 0 && i < rms.length ? rms[i] : 0;
  };
  // True while a caption attributed to `who` is on screen.
  const isSpeaking = (who: string, t: number) => caps.some((c) => c.who === who && t >= c.s && t < c.e);
  // 'talk' while the speaker's VO is audible (RMS lip flap); whole caption window when there is no RMS.
  const voiceMouth = <M extends string>(t: number, speaking: boolean, rest: M, threshold = 0.12): M | 'talk' => {
    if (!speaking) return rest;
    if (!rms.length) return 'talk';
    return voiceLevel(t) > threshold ? 'talk' : rest;
  };
  return { voiceLevel, isSpeaking, voiceMouth };
};

// Physics-based Water Splash Geyser & Concentric Shockwaves (1080x1920)
export const WaterSplash: React.FC<{ frame: number; triggerFrame: number; x: number; y: number }> = ({
  frame,
  triggerFrame,
  x,
  y,
}) => {
  const delta = frame - triggerFrame;
  if (delta < 0 || delta > 42) return null;

  const rippleScale = interpolate(delta, [0, 38], [0.25, 3.0], clamp);
  const rippleOpacity = interpolate(delta, [0, 8, 38], [0.95, 0.75, 0], clamp);

  return (
    <g transform={`translate(${x},${y})`}>
      <ellipse cx={0} cy={0} rx={80 * rippleScale} ry={26 * rippleScale} fill="none" stroke="#e0f2fe" strokeWidth={5} opacity={rippleOpacity} />
      <ellipse cx={0} cy={0} rx={125 * rippleScale} ry={40 * rippleScale} fill="none" stroke="#38bdf8" strokeWidth={3} opacity={rippleOpacity * 0.7} />

      {delta < 28 && (
        <g>
          {[-48, -28, -14, 0, 14, 28, 48].map((angle, i) => {
            const rad = (angle * Math.PI) / 180;
            const dist = interpolate(delta, [0, 12, 27], [10, 190, 250], clamp);
            const dropX = Math.sin(rad) * dist * 0.85;
            const dropY = -Math.cos(rad) * dist + delta * delta * 0.55;
            const dropSize = Math.max(2, 11 - delta * 0.35);
            return (
              <circle
                key={i}
                cx={dropX}
                cy={dropY}
                r={dropSize}
                fill="#f8fafc"
                stroke="#38bdf8"
                strokeWidth={2}
                opacity={interpolate(delta, [0, 20, 28], [1, 0.9, 0], clamp)}
              />
            );
          })}
        </g>
      )}
    </g>
  );
};

