// Crazy What If — STYLE TEST: Kratos in the new series look (not an episode).
// Reuses the canon Kratos / gods rigs + action engine from template/src/episodes/ep01_kratos (read-only import)
// and layers the series polish + reference typography on top. 3 shots, ~16 s, 16:9, no titles (overlays only).
import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { T } from '../../theme';
import { LookFrame, LookProvider } from '../../look';
import { TransitionLayer } from '../../chrome';
import type { SceneEntry } from '../../episode';
import { makeShot, type ShotDef } from '../../episodes/ep01_kratos/direct';
import { K, N, push, glide } from '../../episodes/ep01_kratos/shotlib';
import { GowNpcRig, KratosRig } from '../../episodes/ep01_kratos/gow_figures';
import { Bokeh, CharacterLightDefs, Embers, Flame, GlowLight, SceneGrade, Snow, charLight } from './ambient';
import { CounterBadge, HudBar, KeyPhrase, PortraitRow, SourceTag } from './overlays';
import { acting, pose, EmotionSheet, type FaceGeo, type FaceKey, type FaceStyle } from './face';
import { FPS } from '../../theme';

const fr = (sec: number) => Math.round(sec * FPS);

const KRATOS_FACE: FaceStyle = { iris: ['#F59E0B', '#78350F'], lip: '#CFC8C2', browColor: '#1C1714', browW: 4.2 };
const ATREUS_FACE: FaceStyle = { iris: ['#7DB4F0', '#1E3A8A'], browColor: '#4A2F1C' };
const GOD_FACE: Record<'ares' | 'athena' | 'zeus', FaceStyle> = {
  ares: { glow: true, browColor: '#7C2D12', lip: '#2B0909' },
  athena: { iris: ['#60A5FA', '#1E3A8A'], browColor: '#5A3A1A' },
  zeus: { glow: true, browColor: '#E2E8F0', lip: '#94A3B8' },
};
// medallion gods: proud / furious until their X lands, then shocked → pain
const GOD_KEYS = (strikeSec: number, base: 'furious' | 'smug' | 'angry') => [
  { t: 0, emo: base },
  { t: strikeSec - 0.05, emo: 'shocked' as const },
  { t: strikeSec + 0.35, emo: 'pain' as const },
];

// medallion portraits: canon rigs framed on the face
const GOD_STRIKE = { ares: 1.0, athena: 1.9, zeus: 2.8 };
const GOD_BASE = { ares: 'furious', athena: 'smug', zeus: 'angry' } as const;
const God: React.FC<{ id: 'ares' | 'athena' | 'zeus'; f: number; V?: Variant }> = ({ id, f, V = KIT }) => (
  <g style={{ filter: V.light('dusk', 'r') }}>
    <GowNpcRig
      id={id}
      x={0}
      y={78}
      s={0.86}
      f={f}
      faceRender={(g) => V.act(GOD_KEYS(GOD_STRIKE[id], GOD_BASE[id]), GOD_FACE[id], undefined, { seed: id.length })(f / FPS, g)}
    />
  </g>
);

/** Rendering variant: the shipped kit (default) or a LAB candidate for A/B tests. */
export type Variant = {
  light: (tone: Parameters<typeof charLight>[0], side: Parameters<typeof charLight>[1]) => string;
  act: (keys: FaceKey[], style: FaceStyle | undefined, likeness: unknown, opts: { seed?: number }) => (t: number, g: FaceGeo) => React.ReactNode;
  L?: unknown; // likeness profile for the main character (lab)
  soft?: string; // extra CSS filter for secondary actors (edge hierarchy)
};
export const KIT: Variant = { light: (t, sd) => charLight(t, sd), act: (k, st, _L, o) => acting(k, st, o) };

export const kratosShots = (V: Variant = KIT): ShotDef[] => [
  // 1 · Ghost of Sparta in the burning temple — the Ares years
  {
    s: 0,
    e: 5.6,
    set: 'set_temple_ash',
    cam: push(980, 640, 1.08, 1.22, 5.6),
    actors: [K('k', 'greek', 520, {
        weapon: 'blades_of_chaos', z: 2, filter: V.light('ember', 'l'),
        faceRender: V.act([
          { t: 0, emo: 'determined' },
          { t: 1.9, emo: 'furious', beat: true },
          { t: 2.55, emo: 'roar' },
          { t: 3.15, emo: 'angry', k: 1.1 },
          { t: 4.1, emo: 'roar' },
          { t: 4.9, emo: 'determined', k: 1.2, gaze: [0.6, 0] },
        ], KRATOS_FACE, V.L, { seed: 3 }),
      }),
      N('h', 'hoplite', 1380, {
        face: -1, seed: 3, filter: `${V.light('ember', 'l')}${V.soft ?? ''}`,
        faceRender: V.act([{ t: 0, emo: 'determined' }, { t: 2.3, emo: 'shocked' }, { t: 2.75, emo: 'pain' }], { iris: ['#8B5A2B', '#3B2412'] }, undefined, { seed: 7 }),
      })],
    act: (c) => {
      c.walk('k', 0.2, 1040, 1.6);
      c.stand('k', 1.85);
      c.strike('k', 'h', 2.4, 'slash', 'knockback', { power: 1.1, style: 'blade', sfx: 'flesh_slash' });
      c.move('k', 4.1, 'rage', { expr: { brow: 'furrowed', mouth: 'snarl' } });
    },
    deco: (cx) => (
      <g>
        <Flame f={cx.f} x={260} y={1000} h={260} seed={2} />
        <Flame f={cx.f} x={1720} y={1000} h={230} seed={5} />
      </g>
    ),
    front: (cx) => <GlowLight f={cx.f} x={980} y={760} r={520} color="#FF7A2A" strength={0.28} flicker={1} />,
    screen: (cx) => (
      <g>
        <Embers f={cx.f} n={80} />
        <SceneGrade tone="ember" />
        <SourceTag f={cx.f} at={4} text="God of War · 2005" />
        <KeyPhrase f={cx.f} at={fr(0.5)} out={fr(2.3)} x={140} y={260} text="You work for the God of War" aside="worst boss ever" emph="WAR" />
        <KeyPhrase f={cx.f} at={fr(2.75)} out={fr(5.4)} x={1850} y={200} anchor="end" text={'Resignation\nletter.'} aside="delivered by blade" rot={-4} size={90} underline />
      </g>
    ),
  },
  // 2 · Olympus — the gods fall, one portrait at a time
  {
    s: 5.6,
    e: 10.8,
    set: 'set_olympus',
    cam: push(960, 620, 1.0, 1.1, 5.2),
    actors: [K('k', 'greek', 960, {
        weapon: 'blades_of_chaos', s: 1.25, filter: V.light('dusk', 'r'),
        faceRender: V.act([
          { t: 0, emo: 'determined', gaze: [0.1, -0.9] },
          { t: 1.0, emo: 'angry', gaze: [-0.3, -0.9], beat: true },
          { t: 1.9, emo: 'angry', k: 1.25, gaze: [0, -0.9], beat: true },
          { t: 2.8, emo: 'furious', gaze: [0.3, -0.8] },
          { t: 3.4, emo: 'roar' },
          { t: 4.3, emo: 'determined', k: 1.3 },
        ], KRATOS_FACE, V.L, { seed: 5 }),
      })],
    act: (c) => {
      c.stand('k', 0, { still: true });
      c.move('k', 3.4, 'rage', { expr: { brow: 'furrowed', mouth: 'snarl' } });
    },
    screen: (cx) => (
      <g>
        <Bokeh f={cx.f} color="#FFD98A" />
        <SceneGrade tone="dusk" />
        <SourceTag f={cx.f} at={4} text="God of War I–III · 2005–2010" />
        <PortraitRow
          f={cx.f}
          at={fr(0.3)}
          x={960}
          y={250}
          r={92}
          items={[
            { name: 'Ares', art: <God id="ares" f={cx.f} V={V} />, strikeAt: fr(1.0) },
            { name: 'Athena', art: <God id="athena" f={cx.f} V={V} />, strikeAt: fr(1.9) },
            { name: 'Zeus', art: <God id="zeus" f={cx.f} V={V} />, strikeAt: fr(2.8) },
          ]}
        />
        <CounterBadge f={cx.f} at={fr(0.6)} x={1640} y={940} label="Olympians down" steps={[{ at: 0, n: 0 }, { at: fr(1.3), n: 1 }, { at: fr(2.2), n: 2 }, { at: fr(3.1), n: 3 }]} of={3} />
        <KeyPhrase f={cx.f} at={fr(3.4)} out={fr(5.1)} x={160} y={700} text="Family dinner: cancelled" aside="permanently" rot={-3} />
      </g>
    ),
  },
  // 3 · Midgard — older, bearded, a son, the axe
  {
    s: 10.8,
    e: 16.2,
    set: 'set_midgard_cabin',
    cam: glide([760, 640, 1.12], [1060, 620, 1.04], 0, 5.4),
    actors: [K('k', 'norse', 420, {
        weapon: 'leviathan_axe', z: 2, filter: V.light('night', 'r'),
        faceRender: V.act([
          { t: 0, emo: 'tired' },
          { t: 1.4, emo: 'skeptical', gaze: [-0.8, 0.2] },
          { t: 3.2, emo: 'tender', k: 0.8, gaze: [-0.9, 0.3], beat: true },
          { t: 4.4, emo: 'calm', gaze: [-0.6, 0.2] },
        ], { ...KRATOS_FACE, lip: '#CFC8C2' }, V.L, { seed: 9 }),
      }),
      N('a', 'atreus_boy', 180, {
        weapon: 'none', filter: V.light('night', 'r'),
        faceRender: V.act([
          { t: 0, emo: 'happy', talk: true, gaze: [0.8, -0.4] },
          { t: 1.6, emo: 'skeptical', gaze: [0.9, -0.5] },
          { t: 3.3, emo: 'laugh', gaze: [0.8, -0.5] },
          { t: 4.4, emo: 'happy', talk: true, gaze: [0.8, -0.5] },
        ], ATREUS_FACE, undefined, { seed: 11 }),
      })],
    act: (c) => {
      c.walk('k', 0.2, 1040, 2.4);
      c.walk('a', 0.5, 820, 2.4);
      c.stand('k', 2.7, { still: true });
      c.stand('a', 3.0, { still: true });
    },
    screen: (cx) => (
      <g>
        <Snow f={cx.f} n={110} />
        <SceneGrade tone="night" strength={0.55} />
        <SourceTag f={cx.f} at={4} text="God of War · 2018" />
        <HudBar f={cx.f} at={fr(0.4)} x={80} y={980} label="Rage" value={0.32} color="#E0321F" />
        <KeyPhrase f={cx.f} at={fr(0.6)} out={fr(3.0)} x={110} y={190} size={76} text="Then you move north" aside="new gods, same problem" emph="NORTH" />
        <KeyPhrase f={cx.f} at={fr(3.2)} x={1850} y={200} anchor="end" text={'Dad mode:\nactivated.'} aside="reluctantly" size={88} rot={-4} underline />
      </g>
    ),
  },
];

const SHOTS = kratosShots();
const SCENES: SceneEntry[] = SHOTS.map((d) => ({ s: d.s, e: d.e, C: makeShot(d) }));
export const SCENES_FOR = (V: Variant) => kratosShots(V).map((d) => ({ s: d.s, e: d.e, C: makeShot(d) }));
export { KRATOS_FACE };
export const KRATOS_TEST_FRAMES = T(SHOTS[SHOTS.length - 1].e);

export const KratosStyleTest: React.FC = () => (
  <LookProvider look="storybook">
    <AbsoluteFill style={{ background: '#0a0b0d' }}>
      <CharacterLightDefs />
      <LookFrame>
        {SCENES.map(({ s, e, C: Comp }, i) => (
          <Sequence key={i} from={T(s)} durationInFrames={T(e) - T(s)}>
            <Comp t0={s} dur={T(e) - T(s)} />
          </Sequence>
        ))}
        <TransitionLayer transitions={[{ t: 5.6, kind: 'whip', dir: 1 }, { t: 10.8, kind: 'dip' }]} scenes={SCENES} />
      </LookFrame>
    </AbsoluteFill>
  </LookProvider>
);

// one-frame QA sheet: 3 shots × 4 moments
export const KratosStyleSheet: React.FC = () => {
  const samples = [
    [0.9, 2.9, 3.4, 5.0],
    [6.3, 7.8, 8.8, 10.4],
    [11.6, 13.0, 14.3, 15.9],
  ];
  const k = 0.25;
  return (
    <LookProvider look="storybook">
      <AbsoluteFill style={{ background: '#111' }}>
        <CharacterLightDefs />
        {samples.flatMap((row, r) =>
          row.map((sec, c) => {
            const shot = SCENES[r];
            const local = fr(sec - shot.s);
            const Comp = shot.C;
            return (
              <div key={`${r}-${c}`} style={{ position: 'absolute', left: c * 480, top: r * 360 + 45, width: 1920, height: 1080, transform: `scale(${k})`, transformOrigin: '0 0', overflow: 'hidden' }}>
                <Comp t0={shot.s} dur={T(shot.e) - T(shot.s)} previewFrame={local} />
                <div style={{ position: 'absolute', right: 30, top: 20, color: '#fff', font: '700 48px Bahnschrift', textShadow: '0 0 8px #000' }}>{`QA · ${sec.toFixed(1)}s`}</div>
              </div>
            );
          }),
        )}
      </AbsoluteFill>
    </LookProvider>
  );
};

export const _kt = { KratosRig };

// Universal emotion QA on the real canon head (template/src/acting.tsx EmotionSheet)
export const KratosFaceSheet: React.FC = () => (
  <LookProvider look="storybook">
    <CharacterLightDefs />
    <EmotionSheet
      face={(emo) => (
        <g transform="scale(2.7) translate(0 66)" style={{ filter: charLight('day', 'l') }}>
          <KratosRig x={0} y={0} s={1} era="greek" f={0} headTurnX={0} faceRender={pose(emo, KRATOS_FACE)} />
        </g>
      )}
    />
  </LookProvider>
);
