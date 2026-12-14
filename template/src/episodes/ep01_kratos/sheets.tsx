import React from 'react';
import { AbsoluteFill } from 'remotion';
import { KratosRig, GowNpcRig, GowNpcId, GowWeapon, MimirHead, MouthState, WeaponModel, npcHeight } from './gow_figures';
import { GowBackdrop, GowSetId, FlameCluster } from './gow_kit';
import { useLook } from '../../look';

// Every rig is drawn at its cast_bible.md heightScale × U so relative heights can be verified.
const U = 0.78;
const ROW1_FEET = 470;
const ROW2_FEET = 905;
// Rig origin sits 222 units above the feet in both KratosRig and GowNpcRig.
const originY = (feet: number, h: number) => feet - 222 * h * U;

type CastEntry =
  | { kind: 'kratos'; era: 'youth' | 'captain' | 'greek' | 'norse'; h: number; label: string; color: string; weapon?: GowWeapon; turn?: number }
  | { kind: 'npc'; id: GowNpcId; label: string; color: string; turn?: number; mouth?: MouthState };

const ROW1: CastEntry[] = [
  { kind: 'kratos', era: 'youth', h: 0.68, label: 'Kratos boy 0.68', color: '#fcd34d' },
  { kind: 'npc', id: 'deimos', label: 'Deimos boy 0.66', color: '#fca5a5', turn: 0.2 },
  { kind: 'kratos', era: 'captain', h: 1.08, label: 'Spartan Captain 1.08', color: '#fcd34d', weapon: 'spartan_spear', turn: 0.15 },
  { kind: 'kratos', era: 'greek', h: 1.18, label: 'Ghost of Sparta 1.18', color: '#e2e8f0', weapon: 'blades_of_chaos', turn: -0.1 },
  { kind: 'kratos', era: 'norse', h: 1.2, label: 'Norse Kratos 1.20', color: '#7dd3fc', weapon: 'leviathan_axe', turn: -0.15 },
  { kind: 'npc', id: 'ares', label: 'Ares 1.42', color: '#f97316', turn: 0.18, mouth: 'snarl' },
  { kind: 'npc', id: 'zeus', label: 'Zeus 1.22', color: '#bae6fd', turn: -0.15 },
  { kind: 'npc', id: 'hoplite', label: 'Hoplite 1.00', color: '#84a94c' },
];
const ROW2: CastEntry[] = [
  { kind: 'npc', id: 'athena', label: 'Athena', color: '#e2e8f0', turn: 0.2 },
  { kind: 'npc', id: 'athena_spectral', label: 'Athena (spirit)', color: '#6ee7b7', turn: 0.2 },
  { kind: 'npc', id: 'lysandra', label: 'Lysandra', color: '#fde68a', turn: 0.2 },
  { kind: 'npc', id: 'calliope', label: 'Calliope', color: '#fde68a', turn: 0.2 },
  { kind: 'npc', id: 'atreus_boy', label: 'Atreus boy', color: '#fbbf24', turn: 0.25 },
  { kind: 'npc', id: 'atreus_teen', label: 'Atreus teen', color: '#fbbf24', turn: 0.25 },
  { kind: 'npc', id: 'faye', label: 'Faye', color: '#86efac', turn: 0.2 },
  { kind: 'npc', id: 'freya', label: 'Freya', color: '#5eead4', turn: -0.2 },
  { kind: 'npc', id: 'baldur', label: 'Baldur', color: '#93c5fd', turn: -0.2, mouth: 'snarl' },
  { kind: 'npc', id: 'thor', label: 'Thor', color: '#fdba74', turn: -0.2 },
  { kind: 'npc', id: 'odin', label: 'Odin (R-patch)', color: '#cbd5e1', turn: -0.2 },
];

const drawEntry = (e: CastEntry, x: number, feet: number) => {
  const h = e.kind === 'kratos' ? e.h : npcHeight(e.id);
  const y = originY(feet, h);
  return (
    <g key={e.label}>
      {e.kind === 'kratos' ? (
        <KratosRig x={x} y={y} era={e.era} s={h * U} f={10} heldWeapon={e.weapon ?? 'none'} headTurnX={e.turn ?? 0} />
      ) : (
        <GowNpcRig id={e.id} x={x} y={y} s={h * U} f={10} headTurnX={e.turn ?? 0} mouthState={e.mouth ?? 'stoic'} />
      )}
      <text x={x} y={feet + 24} textAnchor="middle" fill={e.color} fontSize={13} fontWeight={700}>
        {e.label}
      </text>
    </g>
  );
};

export const CharacterSheet: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: '#0b1120', fontFamily: 'system-ui, sans-serif', color: '#f8fafc' }}>
      <div style={{ padding: '20px 48px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(251,191,36,0.25)' }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: 3, color: '#fbbf24' }}>STAGE 08 · GOD OF WAR FULL CAST &amp; PROP VERIFICATION</div>
          <div style={{ fontSize: 28, fontWeight: 900 }}>Character Sheet — every cast_bible role at its heightScale</div>
        </div>
        <div style={{ fontSize: 14, color: '#94a3b8', textAlign: 'right', lineHeight: 1.45 }}>
          Kratos: scar over RIGHT eye · crimson tattoo over LEFT eye · goatee (Greek) vs full beard (Norse)
          <br />
          Golden Fleece R-pauldron · Norse fur pauldron + Guardian Shield · Odin R-eyepatch + Gungnir
        </div>
      </div>

      <svg width={1920} height={980} viewBox="0 0 1920 980">
        {[ROW1_FEET, ROW2_FEET].map((gy) => (
          <line key={gy} x1={30} y1={gy} x2={1590} y2={gy} stroke="rgba(148,163,184,0.22)" strokeDasharray="6 6" />
        ))}
        {/* 1.0 reference height */}
        {[ROW1_FEET, ROW2_FEET].map((gy) => (
          <g key={`ref${gy}`}>
            <line x1={30} y1={gy - 352 * U} x2={1590} y2={gy - 352 * U} stroke="rgba(251,191,36,0.18)" strokeDasharray="2 8" />
            <text x={34} y={gy - 352 * U - 6} fill="rgba(251,191,36,0.55)" fontSize={11}>1.00</text>
          </g>
        ))}

        <text x={40} y={34} fill="#fbbf24" fontSize={17} fontWeight={800}>1. KRATOS ERAS · GREEK CAST</text>
        <KratosRig x={85} y={ROW1_FEET - 86} era="baby" s={0.6} f={10} />
        <text x={85} y={ROW1_FEET + 24} textAnchor="middle" fill="#fca5a5" fontSize={13} fontWeight={700}>Baby Kratos</text>
        {ROW1.map((e, i) => drawEntry(e, 250 + i * 185, ROW1_FEET))}

        <text x={40} y={528} fill="#fbbf24" fontSize={17} fontWeight={800}>2. FAMILY · NORSE CAST</text>
        {ROW2.map((e, i) => drawEntry(e, 95 + i * 136, ROW2_FEET))}

        <line x1={1610} y1={20} x2={1610} y2={950} stroke="rgba(255,255,255,0.12)" strokeWidth={2} />

        <text x={1760} y={34} textAnchor="middle" fill="#fbbf24" fontSize={17} fontWeight={800}>3. WEAPONS &amp; MIMIR</text>
        <WeaponModel type="blades_of_chaos" x={1700} y={190} s={0.8} rot={-22} />
        <text x={1760} y={200} fill="#f97316" fontSize={13} fontWeight={700}>Blades of Chaos</text>
        <WeaponModel type="leviathan_axe" x={1700} y={330} s={0.75} rot={-18} />
        <text x={1760} y={330} fill="#7dd3fc" fontSize={13} fontWeight={700}>Leviathan Axe</text>
        <WeaponModel type="blade_of_olympus" x={1700} y={480} s={0.72} rot={-15} />
        <text x={1760} y={470} fill="#38bdf8" fontSize={13} fontWeight={700}>Blade of Olympus</text>
        <WeaponModel type="draupnir_spear" x={1700} y={620} s={0.66} rot={-18} />
        <text x={1760} y={600} fill="#fbbf24" fontSize={13} fontWeight={700}>Draupnir Spear</text>
        <WeaponModel type="gungnir" x={1700} y={760} s={0.6} rot={-18} />
        <text x={1760} y={730} fill="#cbd5e1" fontSize={13} fontWeight={700}>Gungnir</text>
        <WeaponModel type="mjolnir" x={1685} y={830} s={0.7} rot={-10} />
        <text x={1760} y={830} fill="#60a5fa" fontSize={13} fontWeight={700}>Mjölnir</text>
        <MimirHead x={1700} y={910} s={0.7} f={10} />
        <text x={1760} y={915} fill="#fbbf24" fontSize={13} fontWeight={700}>Mimir 0.28</text>
      </svg>
    </AbsoluteFill>
  );
};

export const ContactSheet: React.FC = () => {
  const beats: {
    label: string;
    notes: string;
    camera: string;
    set: GowSetId;
    render: () => React.ReactNode;
  }[] = [
    {
      label: 'BEAT 1 · SPARTAN NURSERY',
      notes: 'Baby Kratos in basket · Greek key frieze, loom, amphora & mountain window',
      camera: 'PushIn · GodRays',
      set: 'set_sparta_interior',
      render: () => <KratosRig x={960} y={760} era="baby" s={1.35} f={12} />,
    },
    {
      label: 'BEAT 2 · ARES & YOUNG DEIMOS',
      notes: 'Spiked Ares in ground flames + young Deimos · GodRays & StormClouds',
      camera: 'CrashZoom · Flames',
      set: 'set_sparta',
      render: () => (
        <>
          <GowNpcRig id="deimos" x={380} y={715} s={0.72} f={12} headTurnX={0.45} mouthState="gasp" browState="arched" />
          <FlameCluster x={1240} y={880} s={1.65} f={12} />
          <GowNpcRig id="ares" x={1240} y={540} s={1.45} f={12} headTurnX={-0.3} mouthState="snarl" />
        </>
      ),
    },
    {
      label: 'BEAT 3 · THE GENERAL\'S FAMILY',
      notes: 'Captain Kratos (olive, buzz, goatee, aspis) + Lysandra + Calliope with flute · plan s02 #2',
      camera: 'PushIn · DivineBloom (warm)',
      set: 'set_sparta_field',
      render: () => (
        <>
          <KratosRig x={720} y={640} era="captain" s={1.3} f={15} heldWeapon="spartan_spear" headTurnX={0.35} bodyTurnX={0.3} browState="neutral" />
          <GowNpcRig id="lysandra" x={1120} y={672} s={1.18} f={15} headTurnX={-0.35} mouthState="smile" />
          <GowNpcRig id="calliope" x={1340} y={760} s={0.84} f={15} headTurnX={-0.3} mouthState="smile" />
        </>
      ),
    },
    {
      label: 'BEAT 4 · GHOST OF SPARTA',
      notes: 'Ash-white Kratos + Blades of Chaos · Burning Olympus temple, storm clouds & columns',
      camera: 'HeartbeatZoom · ChromaticSplit',
      set: 'set_temple_ash',
      render: () => (
        <KratosRig x={960} y={635} era="greek" s={1.38} f={24} pose="rage" heldWeapon="blades_of_chaos" mouthState="snarl" />
      ),
    },
    {
      label: 'BEAT 5 · MIDGARD & BALDUR',
      notes: 'Bearded Norse Kratos + Guardian Shield + Atreus vs bare-chested runed Baldur · Snow mountains & cabin',
      camera: 'PushIn · FrostMist',
      set: 'set_midgard_cabin',
      render: () => (
        <>
          <KratosRig x={660} y={635} era="norse" s={1.26} f={40} pose="idle" heldWeapon="leviathan_axe" headTurnX={0.45} bodyTurnX={0.35} />
          <GowNpcRig id="atreus_boy" x={440} y={715} s={0.78} f={40} headTurnX={0.5} />
          <GowNpcRig id="baldur" x={1280} y={665} s={1.04} f={40} headTurnX={-0.5} pose="rage" mouthState="snarl" />
        </>
      ),
    },
    {
      label: 'BEAT 6 · VALHALLA GOD OF HOPE',
      notes: 'Norse Kratos + Draupnir Spear facing Greek self on Ares Throne · Craggy dawn peaks',
      camera: 'SplitPanel · DivineBloom',
      set: 'set_asgard_valhalla',
      render: () => (
        <>
          <KratosRig x={640} y={640} era="norse" s={1.24} f={60} pose="idle" heldWeapon="draupnir_spear" headTurnX={0.5} bodyTurnX={0.4} mouthState="smile" />
          <g transform="translate(1240, 650)">
            <rect x={-78} y={-140} width={156} height={240} rx={12} fill="#451a03" stroke="#141110" strokeWidth={4} />
            <rect x={-96} y={48} width={192} height={110} rx={8} fill="#78350f" stroke="#141110" strokeWidth={4} />
          </g>
          <KratosRig x={1240} y={650} era="greek" s={1.2} f={60} pose="sit" headTurnX={-0.5} bodyTurnX={-0.4} mouthState="stoic" />
        </>
      ),
    },
  ];

  const cardW = 580;
  const cardH = 326;
  const cardScale = cardW / 1920;
  const L = useLook();

  return (
    <AbsoluteFill style={{ background: '#070b14', fontFamily: 'system-ui, sans-serif', color: '#f8fafc', padding: '24px 40px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, borderBottom: '1px solid rgba(251,191,36,0.25)', paddingBottom: 12 }}>
        <div>
          <span style={{ fontSize: 14, fontWeight: 800, letterSpacing: 2.5, color: '#fbbf24', marginRight: 16 }}>STAGE 08 · 16:9 STORYBOARD CONTACT SHEET · STORYBOOK LOOK</span>
          <span style={{ fontSize: 28, fontWeight: 900 }}>Contact Sheet — Sets, Cast &amp; Finish</span>
        </div>
        <div style={{ fontSize: 15, color: '#94a3b8' }}>Verify sets, palettes, lighting &amp; cast before Stage 09/10</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: `repeat(3, ${cardW}px)`, gap: '20px 30px', justifyContent: 'center' }}>
        {beats.map(({ label, notes, camera, set, render }, i) => (
          <div key={i} style={{ background: '#0f172a', borderRadius: 12, overflow: 'hidden', border: '1.5px solid rgba(251,191,36,0.38)' }}>
            <div style={{ width: cardW, height: cardH, position: 'relative', overflow: 'hidden' }}>
              {/* each card carries the episode finish so the sheet previews the real look */}
              <div style={{ width: 1920, height: 1080, transform: `scale(${cardScale})`, transformOrigin: 'top left', filter: `saturate(${L.saturate}) contrast(${L.contrast}) brightness(${L.brightness})` }}>
                <svg width={1920} height={1080} viewBox="0 0 1920 1080">
                  <GowBackdrop set={set} f={i * 15} pan={0} />
                  {render()}
                </svg>
              </div>
              {L.bloom > 0 && (
                <div style={{ position: 'absolute', inset: 0, backdropFilter: 'blur(6px) brightness(0.85) contrast(1.9) saturate(1.2)', mixBlendMode: 'screen', opacity: L.bloom }} />
              )}
              {L.tint && L.tintOpacity > 0 && <div style={{ position: 'absolute', inset: 0, background: L.tint, opacity: L.tintOpacity, mixBlendMode: 'soft-light' }} />}
              {L.vignette > 0 && (
                <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 46%, transparent 52%, rgba(12, 8, 6, ${0.75 * L.vignette}) 100%)` }} />
              )}
            </div>
            <div style={{ padding: '10px 14px', borderTop: '1px solid rgba(251,191,36,0.2)' }}>
              <div style={{ fontSize: 13, fontWeight: 900, color: '#fbbf24' }}>{label} <span style={{ color: '#67e8f9', fontWeight: 700 }}>· {camera}</span></div>
              <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 2 }}>{notes}</div>
            </div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
