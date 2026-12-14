import React from 'react';
import { AbsoluteFill } from 'remotion';
import { WoodcutterRig, RiverSpiritRig, AxeModel } from './figures';
import { MoodyForestBackdrop, MoodyRiverBackdrop, DivineBloom, FloatingAxeTrio } from './kit';

// Woodcutter episode (9:16) — cast lineup + six key beats, laid out on a 1920x1080 sheet.
export const CharacterSheet: React.FC = () => (
  <AbsoluteFill style={{ background: '#0b1120', fontFamily: 'system-ui, sans-serif', color: '#f8fafc' }}>
    <div style={{ padding: '22px 48px', borderBottom: '1px solid rgba(251,191,36,0.25)' }}>
      <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: 3, color: '#fbbf24' }}>STAGE 08 · THE HONEST WOODCUTTER · CAST</div>
      <div style={{ fontSize: 28, fontWeight: 900 }}>Character Sheet — Woodcutter, River Spirit &amp; the three axes</div>
    </div>
    <svg width={1920} height={980} viewBox="0 0 1920 980">
      <WoodcutterRig x={380} y={560} s={1.55} f={10} pose="awe" headTurnX={0.2} />
      <text x={380} y={930} textAnchor="middle" fill="#fcd34d" fontSize={16} fontWeight={700}>Woodcutter</text>
      <WoodcutterRig x={760} y={560} s={1.55} f={10} pose="chop" chopPhase={0.42} heldAxe headTurnX={0.38} />
      <text x={760} y={930} textAnchor="middle" fill="#fcd34d" fontSize={16} fontWeight={700}>Chop pose</text>
      <RiverSpiritRig x={1160} y={500} s={1.45} f={10} holdingAxe="gold" />
      <text x={1160} y={930} textAnchor="middle" fill="#67e8f9" fontSize={16} fontWeight={700}>River Spirit</text>
      <AxeModel type="iron" x={1520} y={260} s={1.5} rot={-20} />
      <AxeModel type="silver" x={1520} y={500} s={1.5} rot={-20} glow />
      <AxeModel type="gold" x={1520} y={740} s={1.5} rot={-20} glow />
      {['Iron', 'Silver', 'Gold'].map((t, i) => (
        <text key={t} x={1700} y={270 + i * 240} fill="#e2e8f0" fontSize={16} fontWeight={700}>{t} axe</text>
      ))}
    </svg>
  </AbsoluteFill>
);

const BEATS: { label: string; render: () => React.ReactNode }[] = [
  { label: '1 · Chopping in the misty woods', render: () => (<><MoodyForestBackdrop f={20} /><WoodcutterRig x={385} y={1145} s={2.05} f={20} pose="chop" chopPhase={0.42} heldAxe /></>) },
  { label: '2 · The slip', render: () => (<><MoodyRiverBackdrop f={20} /><WoodcutterRig x={300} y={1185} s={2.05} f={20} pose="reach" mouthState="gasp" /><AxeModel type="iron" x={700} y={980} s={1.55} rot={300} smear /></>) },
  { label: '3 · Despair', render: () => (<><MoodyRiverBackdrop f={20} /><WoodcutterRig x={540} y={1320} s={2.6} f={20} pose="despair" tears mouthState="frown" /></>) },
  { label: '4 · The Spirit rises', render: () => (<><MoodyRiverBackdrop f={40} glow /><DivineBloom f={40} x={735} y={780} /><RiverSpiritRig x={735} y={990} s={1.95} f={40} holdingAxe="gold" /><WoodcutterRig x={250} y={1240} s={1.9} f={40} pose="awe" /></>) },
  { label: '5 · The test', render: () => (<><MoodyRiverBackdrop f={40} glow /><RiverSpiritRig x={745} y={990} s={1.9} f={40} holdingAxe="silver" /><WoodcutterRig x={260} y={1235} s={1.92} f={40} pose="pray" mouthState="talk" /></>) },
  { label: '6 · The reward', render: () => (<><MoodyRiverBackdrop f={60} glow /><DivineBloom f={60} x={540} y={560} /><FloatingAxeTrio f={60} x={540} y={560} /><WoodcutterRig x={260} y={1210} s={1.95} f={60} pose="joy" mouthState="smile" /></>) },
];

export const ContactSheet: React.FC = () => (
  <AbsoluteFill style={{ background: '#070b14', fontFamily: 'system-ui, sans-serif', color: '#f8fafc', padding: '24px 30px' }}>
    <div style={{ fontSize: 26, fontWeight: 900, marginBottom: 16 }}>Contact Sheet — The Honest Woodcutter (9:16)</div>
    <div style={{ display: 'flex', gap: 18, justifyContent: 'center' }}>
      {BEATS.map((b, i) => (
        <div key={i} style={{ width: 290, borderRadius: 10, overflow: 'hidden', border: '1.5px solid rgba(251,191,36,0.38)', background: '#0f172a' }}>
          <svg width={290} height={516} viewBox="0 0 1080 1920">{b.render()}</svg>
          <div style={{ padding: '8px 10px', fontSize: 13, fontWeight: 800, color: '#fbbf24' }}>{b.label}</div>
        </div>
      ))}
    </div>
  </AbsoluteFill>
);
