// Stage 08 verification sheets (QA only, never part of the video).
// CharacterSheet: every CANON_LOOK.md stage at true relative heightScale, each with its key canon traits.
// ContactSheet: all 10 sets with their cast staged at true scale, plus the key props.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { CwiRig, CwiId, FaceShape, LOOKS, lookOf, originFor, faceStyleOf } from './leon_figures';
import { pose, EmotionSheet, type Emotion } from '../../acting';
import { CharacterLightDefs, charLight, type Tone, type LightSide } from '../../lighting';
import { SceneGrade } from '../../series/crazy_what_if/polish';
import { LookProvider, useLook } from '../../look';
import { LeonSet, LeonSetId, SET_LABELS, GROUND } from './leon_sets';
import { PoliceCruiser, TankerTruck, JetSki, Motorcycle, CalendarPage, AlarmClock, PropModel } from './leon_props';
import type { Joints } from '../../action';

type Entry = { id: CwiId; stage?: string; age?: number; key: string; turn?: number; joints?: Joints; jacket?: boolean; veins?: boolean; blades?: boolean; mouth?: 'stoic' | 'smirk' | 'frown' | 'talk'; emo?: Emotion };
const MOUTH_EMO: Record<string, Emotion> = { smirk: 'smug', frown: 'angry', talk: 'determined', stoic: 'calm' };
const REST: Partial<Record<CwiId, Emotion>> = { sherry: 'scared', marvin: 'pain', mr_x: 'neutral', mendez: 'angry', saddler: 'smug', ada: 'smug', krauser: 'smug' };

const AIM: Joints = { rU: 82, rF: 88, lU: 74, lF: 94, rT: -6, rS: -2, lT: 10, lS: 2, lean: 3, head: -2 };
const HOLD: Joints = { rU: -8, rF: 40, lU: 10, lF: -4, rT: -3, rS: 1, lT: 9, lS: -3, lean: -1, head: 0 };
const CARRY: Joints = { rU: 30, rF: 120, lU: -26, lF: -118, rT: -3, rS: 1, lT: 9, lS: -3, lean: 0, head: 4 };

const ROW1: Entry[] = [
  { id: 'leon', age: 0, key: 'leon/kid', turn: 0.15 },
  { id: 'leon', age: 8, key: 'leon/kid', turn: 0.15 },
  { id: 'leon', age: 17, key: 'leon/cadet', turn: 0.15 },
  { id: 'leon', stage: 'rookie_1998', key: 'leon/rookie_1998', turn: 0.1, joints: HOLD },
  { id: 'leon', stage: 'rookie_1998_classic', key: 'leon/rookie_1998_classic', turn: 0.1 },
  { id: 'leon', stage: 'javier_2002', key: 'leon/javier_2002', turn: 0.1, joints: HOLD },
  { id: 'leon', stage: 'agent_2004', key: 'leon/agent_2004', turn: 0.12, joints: HOLD },
  { id: 'leon', stage: 'agent_2004', key: 'leon/agent_2004_tee', turn: 0.12, jacket: false, veins: true, joints: HOLD },
  { id: 'leon', stage: 'agent_2004_classic', key: 'leon/agent_2004_classic', turn: 0.1 },
  { id: 'leon', stage: 'dso_2013', key: 'leon/dso_2013', turn: -0.1, joints: HOLD },
  { id: 'leon', stage: 'veteran_2026', key: 'leon/veteran_2026', turn: -0.12, joints: HOLD },
];
const ROW2: Entry[] = [
  { id: 'claire', stage: 're2_1998', key: 'claire/re2_1998', turn: 0.15 },
  { id: 'ada', stage: 're2_1998', key: 'ada/re2_1998', turn: 0.2, mouth: 'smirk' },
  { id: 'ada', stage: 're4_2004', key: 'ada/re4_2004', turn: 0.2, mouth: 'smirk' },
  { id: 'sherry', stage: 'child_1998', key: 'sherry/child_1998', turn: 0.1, joints: CARRY },
  { id: 'marvin', stage: 'wounded_1998', key: 'marvin/wounded_1998', turn: 0.1 },
  { id: 'mr_x', stage: 'tyrant_1998', key: 'mr_x/tyrant_1998', turn: -0.05 },
  { id: 'krauser', stage: 'javier_2002', key: 'krauser/javier_2002', turn: -0.1 },
  { id: 'krauser', stage: 'merc_2004', key: 'krauser/merc_2004', turn: -0.1 },
  { id: 'ashley', stage: 're4_2004', key: 'ashley/re4_2004', turn: -0.15 },
  { id: 'mendez', stage: 'chief_2004', key: 'mendez/chief_2004', turn: -0.1, mouth: 'frown' },
  { id: 'saddler', stage: 'leader_2004', key: 'saddler/leader_2004', turn: -0.1 },
  { id: 'benford', stage: 'recruiter_1998', key: 'benford/recruiter_1998', turn: -0.15 },
  { id: 'benford', stage: 'president_2013', key: 'benford/president_2013', turn: -0.15, mouth: 'talk' },
  { id: 'grace', stage: 'requiem_2026', key: 'grace/requiem_2026', turn: -0.2 },
];

const wrap = (t: string, n: number) => {
  const out: string[] = [];
  let line = '';
  for (const w of t.split(' ')) {
    if ((line + ' ' + w).trim().length > n) {
      out.push(line.trim());
      line = w;
    } else line += ' ' + w;
  }
  if (line.trim()) out.push(line.trim());
  return out;
};

const kidScale = (age: number) => (age < 12.5 ? 0.34 + age * 0.034 : 0.8 + (age - 12.5) * 0.0235);

const drawRow = (row: Entry[], feet: number, U: number, x0: number, x1: number, chars: number, isAnime = false) => {
  const step = (x1 - x0) / row.length;
  return row.map((e, i) => {
    const lk = LOOKS[e.key];
    const h = e.age !== undefined ? kidScale(e.age) : lk.h;
    const s = h * U;
    const x = x0 + step * (i + 0.5);
    const lines = wrap(lk.traits, chars);
    const title = e.age !== undefined ? `${lk.label.split('(')[0].trim()} · age ${e.age}` : lk.label;
    return (
      <g key={i}>
        <g style={{ filter: charLight('day', 'l', isAnime ? undefined : 'matte') }}>
          <CwiRig id={e.id} stage={e.stage} age={e.age} x={x} y={originFor(feet - (isAnime ? 16 : 0), s)} s={s} f={20} headTurnX={e.turn} joints={e.joints} jacket={e.jacket} veins={e.veins}
            faceRender={pose(e.emo ?? REST[e.id] ?? MOUTH_EMO[e.mouth ?? 'stoic'], faceStyleOf(e.id, lk.stage))} />
        </g>
        <text x={x} y={feet + (isAnime ? 22 : 18)} textAnchor="middle" fill={isAnime ? '#38BDF8' : '#FBBF24'} fontSize={row.length > 12 ? 10.5 : 11.5} fontWeight={800}>
          {title.split(' · ')[0]} · {h.toFixed(2)}
        </text>
        <text x={x} y={feet + (isAnime ? 36 : 32)} textAnchor="middle" fill="#F8FAFC" fontSize={10.5} fontWeight={700}>
          {title.split(' · ').slice(1).join(' · ')}
        </text>
        {lines.map((l, k) => (
          <text key={k} x={x} y={feet + (isAnime ? 50 : 46) + k * 12.5} textAnchor="middle" fill="#CBD5E1" fontSize={10}>
            {l}
          </text>
        ))}
      </g>
    );
  });
};

export const CharacterSheet: React.FC = () => {
  const isAnime = useLook().name === 'anime';
  const U = 1.02;
  const F1 = 470;
  const F2 = 950;
  return (
    <AbsoluteFill style={{ background: isAnime ? '#070B16' : '#0B1120', fontFamily: 'Arial, sans-serif', color: '#F8FAFC' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <CharacterLightDefs />
        {isAnime && (
          <>
            <radialGradient id="anime_bg_glow" cx="0.5" cy="0.2" r="0.8">
              <stop offset="0%" stopColor="#1D2B4F" stopOpacity={0.65} />
              <stop offset="100%" stopColor="#070B16" stopOpacity={0} />
            </radialGradient>
            <rect width={1920} height={1080} fill="url(#anime_bg_glow)" />
          </>
        )}
        <text x={40} y={34} fill={isAnime ? '#38BDF8' : '#FBBF24'} fontSize={15} fontWeight={800} letterSpacing={3}>
          {isAnime ? 'STAGE 08 · ANIME STYLE · CEL-SHADED CHARACTER SHEET (7-HEAD ANIME PROPORTIONS)' : 'STAGE 08 · LEON EPISODE · CANON LOOK LOCK VERIFICATION'}
        </text>
        <text x={40} y={60} fill="#F8FAFC" fontSize={22} fontWeight={900}>Every CANON_LOOK.md stage at true heightScale (Leon 1.00 = 178–180 cm) · LEFT/RIGHT = the character's own side</text>
        {[F1, F2].map((gy) => (
          <g key={gy}>
            <line x1={20} y1={gy} x2={1900} y2={gy} stroke={isAnime ? 'rgba(56,189,248,0.28)' : 'rgba(148,163,184,0.3)'} strokeDasharray="6 6" />
            <line x1={20} y1={gy - 342 * U} x2={1900} y2={gy - 342 * U} stroke={isAnime ? 'rgba(56,189,248,0.22)' : 'rgba(251,191,36,0.25)'} strokeDasharray="3 9" />
            <text x={24} y={gy - 342 * U - 6} fill={isAnime ? 'rgba(56,189,248,0.65)' : 'rgba(251,191,36,0.6)'} fontSize={11}>1.00 head line</text>
          </g>
        ))}
        {drawRow(ROW1, F1, U, 20, 1900, 28, isAnime)}
        {drawRow(ROW2, F2, U * 0.86, 20, 1900, 24, isAnime)}
      </svg>
    </AbsoluteFill>
  );
};

// ── contact sheet ──
type Staged = { id: CwiId; stage?: string; x: number; turn?: number; facing?: 1 | -1; joints?: Joints; jacket?: boolean; blades?: boolean; prop?: 'none' | 'knife' | 'pistol' | 'rocket' | 'flashlight' };
// cast_bible.md "Set lighting": one tone + key side per set, the same for every actor in the shot
export const SET_LIGHT: Record<LeonSetId, [Tone, LightSide]> = {
  set_gas_station: ['night', 'r'], set_rpd_hall: ['night', 'l'], set_lab_train: ['ember', 'r'], set_gov_room: ['dusk', 'l'], set_jungle: ['day', 'r'],
  set_village: ['dusk', 'r'], set_castle_island: ['ember', 'l'], set_dossier: ['dusk', 'r'], set_tall_oaks: ['night', 'r'], set_raccoon_ruins: ['dusk', 'r'],
};
const SET_EMO: Partial<Record<CwiId, Emotion>> = { leon: 'determined', claire: 'determined', ada: 'smug', sherry: 'scared', marvin: 'pain', mr_x: 'neutral', krauser: 'furious', ashley: 'scared', mendez: 'angry', saddler: 'smug', benford: 'calm', grace: 'determined' };
const SCENES: { set: LeonSetId; cast: Staged[]; extra?: (f: number) => React.ReactNode }[] = [
  { set: 'set_gas_station', cast: [{ id: 'claire', x: 560, turn: 0.4 }, { id: 'leon', stage: 'rookie_1998', x: 820, joints: AIM, facing: 1, prop: 'pistol' }], extra: (f) => <PoliceCruiser x={1500} y={GROUND - 50} s={1.3} f={f} /> },
  { set: 'set_rpd_hall', cast: [{ id: 'marvin', x: 520, turn: 0.4 }, { id: 'leon', stage: 'rookie_1998', x: 820, turn: -0.3 }, { id: 'mr_x', x: 1400, turn: -0.4, facing: -1 }] },
  { set: 'set_lab_train', cast: [{ id: 'ada', stage: 're2_1998', x: 760, turn: 0.4, facing: 1 }, { id: 'leon', stage: 'rookie_1998', x: 1060, turn: -0.3, facing: -1 }, { id: 'sherry', x: 1300, turn: -0.4, joints: CARRY }] },
  { set: 'set_gov_room', cast: [{ id: 'leon', stage: 'rookie_1998', x: 620, turn: 0.5, facing: 1 }, { id: 'benford', stage: 'recruiter_1998', x: 1300, turn: -0.5, facing: -1 }] },
  { set: 'set_jungle', cast: [{ id: 'krauser', stage: 'javier_2002', x: 760, turn: 0.3 }, { id: 'leon', stage: 'javier_2002', x: 1080, joints: AIM, facing: 1, prop: 'pistol' }] },
  { set: 'set_village', cast: [{ id: 'leon', stage: 'agent_2004', x: 640, joints: AIM, facing: 1, prop: 'pistol' }, { id: 'ashley', x: 360, turn: 0.4 }, { id: 'mendez', x: 1380, turn: -0.4, facing: -1 }] },
  { set: 'set_castle_island', cast: [{ id: 'leon', stage: 'agent_2004', jacket: false, x: 700, facing: 1, prop: 'knife' }, { id: 'krauser', stage: 'merc_2004', x: 1150, facing: -1, blades: true, joints: { rU: 40, rF: 70, lU: -60, lF: -80, rT: -14, rS: -6, lT: 16, lS: 4, lean: -4, head: 0 } }, { id: 'saddler', x: 1560, turn: -0.3 }, { id: 'ada', stage: 're4_2004', x: 300, turn: 0.3 }] },
  { set: 'set_dossier', cast: [], extra: (f) => (
    <g>
      <CalendarPage x={560} y={420} s={1.6} />
      <AlarmClock x={1000} y={900} s={1.4} hours={6} f={f} />
      <Motorcycle x={1400} y={980} s={1.1} />
      <g transform="translate(1250,400) scale(2.2)"><PropModel id="rocket" rot={-12} /></g>
      <g transform="translate(300,900) scale(2)"><PropModel id="injector" rot={0} f={f} /></g>
    </g>
  ) },
  { set: 'set_tall_oaks', cast: [{ id: 'benford', stage: 'president_2013', x: 1100, turn: -0.3 }, { id: 'leon', stage: 'dso_2013', x: 700, turn: 0.4, facing: 1 }] },
  { set: 'set_raccoon_ruins', cast: [{ id: 'leon', stage: 'veteran_2026', x: 820, turn: 0.2 }, { id: 'grace', x: 1080, turn: -0.3 }] },
];

export const ContactSheet: React.FC = () => {
  const isAnime = useLook().name === 'anime';
  const cols = 5;
  const tw = 360;
  const th = tw * (1080 / 1920);
  const k = tw / 1920;
  const U = 1.55; // world units per heightScale in a 1920×1080 frame: adult ≈ 530 px, about 60 % of the acting height
  return (
    <AbsoluteFill style={{ background: isAnime ? '#070B16' : '#0B1120', fontFamily: 'Arial, sans-serif' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <CharacterLightDefs />
        <text x={30} y={34} fill={isAnime ? '#38BDF8' : '#FBBF24'} fontSize={15} fontWeight={800} letterSpacing={3}>
          {isAnime ? 'STAGE 08 · ANIME STYLE · CONTACT SHEET · 10 SETS WITH CEL-SHADED CAST' : 'STAGE 08 · CONTACT SHEET · 10 SETS WITH CAST AT TRUE SCALE'}
        </text>
        {SCENES.map((sc, i) => {
          const cx = 30 + (i % cols) * (tw + 14);
          const cy = 60 + Math.floor(i / cols) * (th + 70);
          return (
            <g key={sc.set} transform={`translate(${cx},${cy})`}>
              <clipPath id={`clip_${sc.set}`}>
                <rect x={0} y={0} width={tw} height={th} />
              </clipPath>
              <g clipPath={`url(#clip_${sc.set})`}>
                <g transform={`scale(${k})`}>
                  <LeonSet id={sc.set} f={40} />
                  {sc.extra?.(40)}
                  {sc.cast.map((c, j) => {
                    const lk = lookOf(c.id, c.stage);
                    const s = lk.h * U;
                    const [tone, side] = SET_LIGHT[sc.set];
                    return (
                      <g key={j} style={{ filter: charLight(tone, side, isAnime ? undefined : 'matte') }}>
                        <CwiRig id={c.id} stage={c.stage} x={c.x} y={originFor(GROUND, s)} s={s} f={40} headTurnX={c.turn} facing={c.facing} joints={c.joints} jacket={c.jacket} bladeArms={c.blades} prop={c.prop}
                          faceRender={pose(SET_EMO[c.id] ?? 'calm', faceStyleOf(c.id, lk.stage))} />
                      </g>
                    );
                  })}
                  <SceneGrade tone={SET_LIGHT[sc.set][0]} strength={isAnime ? 1.0 : 0.8} grain={false} />
                </g>
              </g>
              <rect x={0} y={0} width={tw} height={th} fill="none" stroke={isAnime ? 'rgba(56,189,248,0.65)' : 'rgba(251,191,36,0.5)'} strokeWidth={1.5} />
              <text x={4} y={th + 18} fill="#F8FAFC" fontSize={13} fontWeight={700}>{SET_LABELS[sc.set]}</text>
              <text x={4} y={th + 34} fill="#94A3B8" fontSize={11}>{sc.cast.map((c) => `${c.id}${c.stage ? ' ' + c.stage : ''}`).join(' · ') || 'props: calendar page, alarm clock, motorcycle, rocket launcher, injector'}</text>
            </g>
          );
        })}
        {/* vehicles at a common scale */}
        <text x={30} y={660} fill={isAnime ? '#38BDF8' : '#FBBF24'} fontSize={13} fontWeight={800} letterSpacing={2}>VEHICLES &amp; PROPS (own liveries, no logos)</text>
        <g transform="translate(0,0)">
          <TankerTruck x={360} y={860} s={0.62} />
          <PoliceCruiser x={900} y={880} s={0.9} f={3} />
          <JetSki x={1280} y={900} s={0.9} f={10} />
          <Motorcycle x={1660} y={900} s={0.9} />
          <g transform="translate(160,1010) scale(1.4)"><PropModel id="pistol" /></g>
          <g transform="translate(300,1010) scale(1.4)"><PropModel id="knife" /></g>
          <g transform="translate(470,1010) scale(1.0)"><PropModel id="flashlight" /></g>
          <g transform="translate(900,1010) scale(1.2)"><PropModel id="rocket" /></g>
          <g transform="translate(1180,1000) scale(1.4)"><PropModel id="grapple" /></g>
          <g transform="translate(1340,1000) scale(1.8)"><PropModel id="pendant" /></g>
          <g transform="translate(1500,1000) scale(1.4)"><PropModel id="injector" f={12} /></g>
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ── Stage 08 emotion sheets: all 19 emotions on each main character's real canon head, lit ──
const headSheet = (id: CwiId, stage: string, label: string): React.FC => {
  const Sheet: React.FC = () => (
    <LookProvider look="storybook">
      <svg width={0} height={0} style={{ position: 'absolute' }}>
        <CharacterLightDefs />
      </svg>
      <EmotionSheet
        title={label}
        face={(emo) => (
          // the filter sits OUTSIDE the zoom so its rim / highlight widths stay in screen pixels
          <g style={{ filter: charLight('day', 'l', 'matte') }}>
            <CwiRig id={id} stage={stage} x={0} y={92 * 2.6} s={2.6} f={0} headTurnX={0.12} faceRender={pose(emo, faceStyleOf(id, stage))} />
          </g>
        )}
      />
    </LookProvider>
  );
  return Sheet;
};
export const EMOTION_SHEETS: { id: string; component: React.FC }[] = [
  { id: 'EmotionSheet-Leon1998', component: headSheet('leon', 'rookie_1998', 'Leon 1998') },
  { id: 'EmotionSheet-Leon2004', component: headSheet('leon', 'agent_2004', 'Leon 2004') },
  { id: 'EmotionSheet-Leon2026', component: headSheet('leon', 'veteran_2026', 'Leon 2026') },
  { id: 'EmotionSheet-Ada', component: headSheet('ada', 're4_2004', 'Ada Wong 2004') },
  { id: 'EmotionSheet-Claire', component: headSheet('claire', 're2_1998', 'Claire Redfield') },
  { id: 'EmotionSheet-Krauser', component: headSheet('krauser', 'merc_2004', 'Jack Krauser') },
  { id: 'EmotionSheet-Benford', component: headSheet('benford', 'president_2013', 'Adam Benford') },
  { id: 'EmotionSheet-Grace', component: headSheet('grace', 'requiem_2026', 'Grace Ashcroft') },
];

const FACE_SHAPES: { shape: FaceShape; title: string; sub: string; x: number }[] = [
  { shape: 'oval', title: '1. OVAL', sub: 'Balanced temples · tapered chin', x: 291 },
  { shape: 'square', title: '2. SQUARE', sub: 'Broad jaw corner · chiseled chin', x: 737 },
  { shape: 'diamond', title: '3. DIAMOND', sub: 'High cheekbones · sharp tapered chin', x: 1183 },
  { shape: 'round', title: '4. ROUND', sub: 'Full cheeks · wide soft jawline', x: 1629 },
];

export const FaceShapeSheet: React.FC = () => (
  <LookProvider look="storybook">
    <AbsoluteFill style={{ background: '#12151C' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <CharacterLightDefs />
          {FACE_SHAPES.map((it) => (
            <clipPath key={it.shape} id={`fs_clip_${it.shape}`}>
              <rect x={it.x - 205} y={175} width={410} height={685} rx={22} />
            </clipPath>
          ))}
        </defs>
        <rect width={1920} height={1080} fill="#12151C" />
        <text x={86} y={96} fill="#F4EFE6" fontFamily="Georgia, serif" fontSize={44} fontWeight={700}>
          Leon S. Kennedy · 4 Face Shape Studies
        </text>
        <text x={86} y={136} fill="#9AA3B4" fontFamily="system-ui, sans-serif" fontSize={22}>
          Same rig, eyes, hair &amp; jacket (agent_2004) — varying only cranium, cheekbone, jaw corner &amp; chin silhouette
        </text>
        {FACE_SHAPES.map((it) => (
          <g key={it.shape}>
            <rect x={it.x - 205} y={175} width={410} height={685} rx={22} fill="#1E2430" stroke="#363F52" strokeWidth={3} />
            <g clipPath={`url(#fs_clip_${it.shape})`}>
              <g style={{ filter: charLight('day', 'l', 'matte') }}>
                <CwiRig
                  id="leon"
                  stage="agent_2004"
                  faceShape={it.shape}
                  x={it.x}
                  y={648}
                  s={3.25}
                  f={0}
                  headTurnX={0.08}
                  faceRender={pose('determined', faceStyleOf('leon', 'agent_2004'))}
                />
              </g>
            </g>
            <rect x={it.x - 205} y={880} width={410} height={122} rx={16} fill="#181C26" stroke="#2D3546" strokeWidth={2} />
            <text x={it.x} y={932} textAnchor="middle" fill="#F4EFE6" fontFamily="system-ui, sans-serif" fontSize={32} fontWeight={800} letterSpacing={1.5}>
              {it.title}
            </text>
            <text x={it.x} y={972} textAnchor="middle" fill="#A6B0C2" fontFamily="system-ui, sans-serif" fontSize={20}>
              {it.sub}
            </text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  </LookProvider>
);

const CANON_FACE_VERSIONS: { shape: FaceShape; title: string; sub: string; x: number }[] = [
  { shape: 're2_rookie', title: 'V1 · RE2 LEAN', sub: 'Youthful · slim taper', x: 230 },
  { shape: 're4_canon', title: 'V2 · RE4 CANON', sub: 'Crisp jaw · compact chin', x: 595 },
  { shape: 'anime_sharp', title: 'V3 · SHARP V-JAW', sub: 'High cheek · sleek taper', x: 960 },
  { shape: 're6_agent', title: 'V4 · RE6 AGENT', sub: 'Defined angle · firm chin', x: 1325 },
  { shape: 'requiem_vet', title: 'V5 · VETERAN', sub: 'Strong mandible · solid chin', x: 1690 },
];

export const LeonCanonFacesSheet: React.FC = () => (
  <LookProvider look="storybook">
    <AbsoluteFill style={{ background: '#12151C' }}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        <defs>
          <CharacterLightDefs />
          {CANON_FACE_VERSIONS.map((it) => (
            <clipPath key={it.shape} id={`cfs_clip_${it.shape}`}>
              <rect x={it.x - 170} y={175} width={340} height={685} rx={20} />
            </clipPath>
          ))}
        </defs>
        <rect width={1920} height={1080} fill="#12151C" />
        <text x={60} y={96} fill="#F4EFE6" fontFamily="Georgia, serif" fontSize={44} fontWeight={700}>
          Leon S. Kennedy · 5 Canon Face Shape Versions
        </text>
        <text x={60} y={136} fill="#9AA3B4" fontFamily="system-ui, sans-serif" fontSize={22}>
          Five calibrated jawline &amp; cheekbone silhouettes tuned for Leon&apos;s Resident Evil character look (RE2R -&gt; RE4R -&gt; RE6 -&gt; Requiem)
        </text>
        {CANON_FACE_VERSIONS.map((it) => (
          <g key={it.shape}>
            <rect x={it.x - 170} y={175} width={340} height={685} rx={20} fill="#1E2430" stroke="#363F52" strokeWidth={3} />
            <g clipPath={`url(#cfs_clip_${it.shape})`}>
              <g style={{ filter: charLight('day', 'l', 'matte') }}>
                <CwiRig
                  id="leon"
                  stage="agent_2004"
                  faceShape={it.shape}
                  x={it.x}
                  y={640}
                  s={3.15}
                  f={0}
                  headTurnX={0.08}
                  faceRender={pose('determined', faceStyleOf('leon', 'agent_2004'))}
                />
              </g>
            </g>
            <rect x={it.x - 170} y={880} width={340} height={122} rx={16} fill="#181C26" stroke="#2D3546" strokeWidth={2} />
            <text x={it.x} y={932} textAnchor="middle" fill="#F4EFE6" fontFamily="system-ui, sans-serif" fontSize={27} fontWeight={800} letterSpacing={1}>
              {it.title}
            </text>
            <text x={it.x} y={972} textAnchor="middle" fill="#A6B0C2" fontFamily="system-ui, sans-serif" fontSize={19}>
              {it.sub}
            </text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  </LookProvider>
);
