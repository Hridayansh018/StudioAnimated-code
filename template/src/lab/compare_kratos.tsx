// LAB A/B/C: shipped kit vs lab candidate A (strong + sculpted) vs B (subtle + natural). Nothing here ships.
//   LAB-FaceCompare   : 4 emotions × [KIT | A | B] in day light, then the same in ember light (2 blocks)
//   LAB-KratosCompare : 3 story moments × [KIT | A | B]
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { FPS, T } from '../theme';
import { LookProvider } from '../look';
import { CharacterLightDefs, charLight, type Tone } from '../lighting';
import { pose, type Emotion } from '../acting';
import { KratosRig } from '../episodes/ep01_kratos/gow_figures';
import { KIT, KRATOS_FACE, SCENES_FOR, type Variant } from '../series/crazy_what_if/test_kratos';
import { LabLightDefs, labLight, type LabPreset } from './lighting_v2';
import { KRATOS_LIKENESS, KRATOS_LIKENESS_B, Structure, labActing, type Likeness } from './likeness';

const lab = (preset: LabPreset, L: Likeness): Variant => ({
  light: (t, sd) => labLight(t, sd, preset),
  act: (k, st, Lk, o) => labActing(k, st, Lk ? { ...(Lk as Likeness), side: o.seed === 3 ? 'l' : 'r' } : undefined, o),
  L,
  soft: preset === 'A' ? ' blur(0.9px)' : ' blur(0.5px)',
});
const VARIANTS: { name: string; V: Variant; preset?: LabPreset; L?: Likeness }[] = [
  { name: 'KIT (current)', V: KIT },
  { name: 'A · strong + sculpted', V: lab('A', KRATOS_LIKENESS), preset: 'A', L: KRATOS_LIKENESS },
  { name: 'B · subtle + natural', V: lab('B', KRATOS_LIKENESS_B), preset: 'B', L: KRATOS_LIKENESS_B },
];
const SCENE_SETS = VARIANTS.map((v) => SCENES_FOR(v.V));
const MOMENTS: [number, number][] = [
  [0, 2.75],
  [1, 1.5],
  [2, 3.6],
];

export const KratosCompare: React.FC = () => (
  <LookProvider look="storybook">
    <AbsoluteFill style={{ background: '#111' }}>
      <CharacterLightDefs />
      <LabLightDefs />
      {MOMENTS.map(([shot, sec], r) =>
        SCENE_SETS.map((scenes, c) => {
          const sc = scenes[shot];
          const C = sc.C;
          return (
            <div key={`${r}-${c}`} style={{ position: 'absolute', left: c * 640, top: r * 360, width: 1920, height: 1080, transform: 'scale(0.3333)', transformOrigin: '0 0', overflow: 'hidden' }}>
              <C t0={sc.s} dur={T(sc.e) - T(sc.s)} previewFrame={Math.round(sec * FPS)} />
              <div style={{ position: 'absolute', left: 24, top: 18, color: '#fff', font: '800 64px Bahnschrift', textShadow: '0 0 10px #000' }}>{VARIANTS[c].name}</div>
            </div>
          );
        }),
      )}
    </AbsoluteFill>
  </LookProvider>
);

const EMOS: Emotion[] = ['neutral', 'angry', 'furious', 'happy'];
const FaceCell: React.FC<{ v: (typeof VARIANTS)[number]; tone: Tone; emo: Emotion; x: number; y: number; w: number; h: number }> = ({ v, tone, emo, x, y, w, h }) => {
  const face = pose(emo, KRATOS_FACE);
  const render = v.L ? (g: Parameters<typeof face>[0]) => (<g><Structure g={g} L={v.L!} />{face(g)}</g>) : face;
  const filter = v.preset ? labLight(tone, 'l', v.preset) : charLight(tone, 'l');
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden', outline: '3px solid #111', background: tone === 'ember' ? '#3A1A14' : '#3A4456' }}>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <g transform={`translate(${w / 2} ${h / 2 + 10}) scale(2.6) translate(0 66)`} style={{ filter }}>
          <KratosRig x={0} y={0} s={1} era="greek" f={0} headTurnX={-0.25} faceRender={render} />
        </g>
      </svg>
      <div style={{ position: 'absolute', left: 8, bottom: 4, color: '#fff', font: '700 18px Bahnschrift', textShadow: '0 0 6px #000' }}>{`${v.name.split(' ·')[0]} · ${tone} · ${emo}`}</div>
    </div>
  );
};

export const FaceCompare: React.FC = () => {
  const w = 320;
  const h = 270;
  return (
    <LookProvider look="storybook">
      <AbsoluteFill style={{ background: '#1A1820' }}>
        <CharacterLightDefs />
        <LabLightDefs />
        {(['day', 'ember'] as Tone[]).flatMap((tone, bi) =>
          EMOS.flatMap((emo, r) => VARIANTS.map((v, c) => <FaceCell key={`${tone}-${emo}-${c}`} v={v} tone={tone} emo={emo} x={bi * 960 + c * w} y={r * h} w={w} h={h} />)),
        )}
      </AbsoluteFill>
    </LookProvider>
  );
};

export const LAB_COMPOSITIONS = [
  { id: 'LAB-KratosCompare', component: KratosCompare, frames: 1, width: 1920, height: 1080 },
  { id: 'LAB-FaceCompare', component: FaceCompare, frames: 1, width: 1920, height: 1080 },
];
