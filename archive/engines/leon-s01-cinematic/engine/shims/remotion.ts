import { h } from './react';

let _frame = 0;
export function setCurrentFrame(f: number) { _frame = f; }
export function useCurrentFrame() { return _frame; }
export function useVideoConfig() { return { width: 1920, height: 1080, fps: 30, durationInFrames: 1800, id: 'leon_kennedy' }; }

export const AbsoluteFill: React.FC<{ style?: any; children?: any }> = ({ style, children }) =>
  h('AbsoluteFill', { style }, children);

export function interpolate(
  input: number,
  inputRange: readonly number[],
  outputRange: readonly number[],
  opts?: { extrapolateLeft?: string; extrapolateRight?: string; easing?: (t: number) => number }
): number {
  let i = 0;
  while (i < inputRange.length - 2 && input > inputRange[i + 1]) i++;
  const a = inputRange[i], b = inputRange[i + 1];
  let t = b === a ? 0 : (input - a) / (b - a);
  if (opts?.extrapolateLeft === 'clamp' || opts?.extrapolateRight === 'clamp') t = Math.max(0, Math.min(1, t));
  else if (t < 0) t = Math.max(0, t);
  if (opts?.easing) t = opts.easing(t);
  return outputRange[i] + (outputRange[i + 1] - outputRange[i]) * t;
}

const hexToRgb = (hex: string) => {
  const s = hex.replace('#', '');
  const n = parseInt(s.length === 3 ? s.split('').map((c) => c + c).join('') : s, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

export function interpolateColors(input: number, inputRange: readonly number[], outputRange: readonly string[]): string {
  let i = 0;
  while (i < inputRange.length - 2 && input > inputRange[i + 1]) i++;
  const a = inputRange[i], b = inputRange[i + 1];
  const t = Math.max(0, Math.min(1, b === a ? 0 : (input - a) / (b - a)));
  const c0 = hexToRgb(outputRange[i]), c1 = hexToRgb(outputRange[i + 1]);
  const r = Math.round(c0[0] + (c1[0] - c0[0]) * t);
  const g = Math.round(c0[1] + (c1[1] - c0[1]) * t);
  const bl = Math.round(c0[2] + (c1[2] - c0[2]) * t);
  return `rgb(${r},${g},${bl})`;
}

export function spring({ frame, fps }: { frame: number; fps: number; config?: any }): number {
  if (frame <= 0) return 0;
  const t = frame / fps;
  return Math.max(0, Math.min(1.15, 1 - Math.exp(-8 * t) * Math.cos(t * 14)));
}
