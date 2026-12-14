import React from 'react';
import { interpolate } from 'remotion';
import { T, clamp } from '../../theme';
import { Stage } from '../../chrome';
import { Sparkle } from '../../figures';
import { WoodcutterRig, RiverSpiritRig, AxeModel } from './figures';
import { SP, useT, getShake, SpeedLines, WaterSplash } from '../../kit';
import { MoodyForestBackdrop, MoodyRiverBackdrop, DivineBloom, FloatingAxeTrio } from './kit';
import { cueFrame, isSpeaking, voiceMouth } from './helpers';
import {
  applyHitstop,
  chromaPulse,
  EmotionBadge,
  FlashPop,
  HudStatusCard,
  LetterboxBars,
  NegativeImpactFrame,
  ObjectPopup,
  ShockwaveRing,
} from '../../vfx';

// Artwork-space anchors for badges / rings (9:16 layout, checked on stills).
const WC2_BADGE = { x: 410, y: 640 };
const WC4_BADGE = { x: 360, y: 760 };
const SP5_HAND = { x: 640, y: 800 };

// Scene 1: The Woodsman in the Misty Forest (0.0s - 8.0s)
export const S1_Forest: React.FC<SP> = ({ t0, dur, previewFrame }) => {
  const { f } = useT(t0, previewFrame);
  const pan = interpolate(f, [0, dur], [-36, 36], clamp);
  // 45-frame chop loop; impact frame comes from cues.json so the chop SFX lands on it.
  const CYCLE = 45;
  const IMPACT = cueFrame('chop', t0) % CYCLE; // 19
  const HOLD = 2;
  const localCycleFrame = f % CYCLE;
  // Hitstop: freeze the swing 2 frames on contact, then compress the recovery to stay in the loop.
  const held = applyHitstop(localCycleFrame, [{ at: IMPACT, hold: HOLD }]);
  const chopCycle =
    held <= IMPACT ? held / CYCLE : IMPACT / CYCLE + ((held - IMPACT) / (CYCLE - HOLD - IMPACT)) * (1 - IMPACT / CYCLE);
  const hitShake = getShake(localCycleFrame, IMPACT, 10, 0.35);
  const isSmear = chopCycle >= 0.28 && chopCycle < 0.43;
  const woodChipPop = chopCycle >= 0.42 && chopCycle < 0.62;

  return (
    <Stage dur={dur} push={0.05} shake={hitShake}>
      <MoodyForestBackdrop f={f} pan={pan} />

      {/* Mossy Tree Stump at exact strike target */}
      <g transform="translate(650, 1290)">
        <path d="M -85 0 C -92 75 -85 150 -78 220 L 78 220 C 85 150 92 75 85 0 Z" fill="#261914" stroke="#141110" strokeWidth={4} />
        <ellipse cx={0} cy={0} rx={85} ry={24} fill="#5c4033" stroke="#141110" strokeWidth={4} />
        <ellipse cx={0} cy={0} rx={58} ry={16} fill="none" stroke="#3e2723" strokeWidth={3} />
        <ellipse cx={0} cy={0} rx={30} ry={8} fill="none" stroke="#3e2723" strokeWidth={2} />
      </g>

      {/* Flying Wood Splinters on impact */}
      {woodChipPop && (
        <g transform="translate(650, 1275)">
          {[
            [-45, -40, -25],
            [-15, -75, 15],
            [25, -65, 40],
            [55, -35, 65],
          ].map(([vx, vy, rot], i) => {
            const p = (chopCycle - 0.42) / 0.2;
            return (
              <rect
                key={i}
                x={vx * p}
                y={vy * p + p * p * 35}
                width={14}
                height={7}
                rx={2}
                fill="#e2c799"
                stroke="#141110"
                strokeWidth={1.5}
                transform={`rotate(${rot + p * 90})`}
                opacity={1 - p * 0.7}
              />
            );
          })}
        </g>
      )}

      {/* Articulated Woodcutter Chopping with Iron Axe */}
      <WoodcutterRig
        x={385}
        y={1145}
        s={2.05}
        f={f}
        pose="chop"
        chopPhase={chopCycle}
        heldAxe={true}
        axeSmear={isSmear}
        headTurnX={0.38 + Math.sin(chopCycle * Math.PI * 2) * 0.14}
        headTurnY={0.28 + (chopCycle >= 0.28 && chopCycle < 0.52 ? 0.18 : 0)}
        bodyTurnX={0.22 + Math.sin(chopCycle * Math.PI * 2) * 0.26}
        gazeX={0.65}
        gazeY={0.55}
        browState="furrowed"
        mouthState="neutral"
        blink={f % 100 < 4}
      />
    </Stage>
  );
};

// Scene 2: The Fatal Slip, Crash Zoom, Forced Perspective & Splash (8.0s - 16.0s)
export const S2_FatalSlip: React.FC<SP> = ({ t0, dur, previewFrame }) => {
  const { f } = useT(t0, previewFrame);
  const pan = interpolate(f, [0, dur], [0, -35], clamp);

  const SLIP = cueFrame('slip', t0); // 20
  const SPLASH = cueFrame('splash', t0); // 65
  // Motion clock with hitstop on both impacts; FX stay on the raw frame f.
  const fm = applyHitstop(f, [{ at: SLIP, hold: 2 }, { at: SPLASH, hold: 2 }]);

  const shake1 = getShake(f, SLIP, 22, 0.22);
  const shake2 = getShake(f, SPLASH, 30, 0.18);
  const totalShake = { x: shake1.x + shake2.x, y: shake1.y + shake2.y };

  // Crash zoom on slip
  const camZoom = f < 18 ? 1 : interpolate(f, [18, 25, 80], [1, 1.16, 1.06], clamp);

  // Parabolic gravity drop (t^2). Ends at SPLASH-2 on the motion clock == SPLASH on the raw clock.
  const axeFalling = f >= SLIP && f < SPLASH;
  const fallProgress = interpolate(fm, [SLIP, SPLASH - 2], [0, 1], clamp);
  const axeX = interpolate(fallProgress, [0, 1], [540, 790]);
  const axeY = 740 + fallProgress * fallProgress * 680; // parabolic gravity acceleration!
  const axeRot = fallProgress * 780;

  const slipBodyTurn = interpolate(fm, [14, 30, 70], [0.22, 0.58, 0.45], clamp);
  const slipHeadX = interpolate(fm, [14, 28, 70], [0.25, 0.62, 0.52], clamp);
  const slipHeadY = interpolate(fm, [14, 30, 65], [0.05, 0.38, 0.62], clamp);

  return (
    <Stage
      dur={dur}
      push={0.03}
      scale={camZoom}
      shake={totalShake}
      chroma={chromaPulse(f, SPLASH, 12, 6)}
      overlay={
        <>
          <FlashPop frame={f} triggerFrame={SLIP} peakOpacity={0.5} duration={6} />
          {/* Flash follows the 2-frame negative frame so the inversion reads first */}
          <FlashPop frame={f} triggerFrame={SPLASH + 2} />
        </>
      }
    >
      <MoodyRiverBackdrop f={f} pan={pan} />

      {/* Radial speed lines converge on the tumbling axe */}
      {axeFalling && <SpeedLines opacity={0.72} cx={axeX} cy={axeY} />}

      {/* Recoiling Woodcutter with Forced Perspective Reaching Hand + Contracted Shock Pupils */}
      <WoodcutterRig
        x={300}
        y={1185}
        s={2.05}
        f={fm}
        pose="reach"
        headTurnX={slipHeadX}
        headTurnY={slipHeadY}
        bodyTurnX={slipBodyTurn}
        gazeX={0.8}
        gazeY={0.7}
        pupilScale={f >= SLIP ? 0.62 : 1}
        browState="arched"
        mouthState="gasp"
        sweatDrop={f >= SLIP + 2}
      />

      {/* "!" shock badge over his head the instant the axe slips */}
      <EmotionBadge frame={f} triggerFrame={SLIP + 1} x={WC2_BADGE.x} y={WC2_BADGE.y} kind="alert" scale={2.1} hold={40} />

      {/* Tumbling Iron Axe */}
      {axeFalling && <AxeModel type="iron" x={axeX} y={axeY} s={1.55} rot={axeRot} smear />}

      {/* Physics Water Splash Geyser, flattened pressure ring on the water plane */}
      <WaterSplash frame={f} triggerFrame={SPLASH} x={790} y={1420} />
      <ShockwaveRing frame={f} triggerFrame={SPLASH} x={790} y={1420} maxRadius={360} squash={0.32} color="#e0f2fe" accent="#38bdf8" />

      {/* Turning point of the story: 2-frame negative impact frame (last child so it inverts everything) */}
      <NegativeImpactFrame frame={f} triggerFrame={SPLASH} frames={2} />
    </Stage>
  );
};

// Scene 3: Tears of Despair (Close-Up Reaction Portrait) (16.0s - 25.0s)
export const S3_Despair: React.FC<SP> = ({ t0, dur, previewFrame }) => {
  const { f, t } = useT(t0, previewFrame);
  const pan = interpolate(f, [0, dur], [-20, 20], clamp);
  const griefHeadX = Math.sin(f / 26) * 0.28 - 0.1;
  const griefHeadY = 0.38 + Math.sin(f / 32) * 0.1;
  const griefBodyTurn = -0.12 + Math.sin(f / 38) * 0.14;

  return (
    <Stage
      dur={dur}
      push={0.07}
      overlay={<LetterboxBars frame={f} triggerFrame={6} releaseFrame={dur - 14} />}
    >
      <MoodyRiverBackdrop f={f} pan={pan} />

      {/* Dramatic Close-Up Reaction Shot */}
      <WoodcutterRig
        x={540}
        y={1320}
        s={2.6}
        f={f}
        pose="despair"
        headTurnX={griefHeadX}
        headTurnY={griefHeadY}
        bodyTurnX={griefBodyTurn}
        gazeX={griefHeadX * 0.6}
        gazeY={0.6}
        pupilScale={1.22}
        browState="worried"
        mouthState={voiceMouth(t, isSpeaking('Woodcutter', t), 'frown')}
        tears={true}
        blink={f % 85 < 4}
      />

      {/* Cold River Mist Foreground */}
      {[0, 1, 2].map((i) => (
        <ellipse
          key={i}
          cx={200 + i * 320 + Math.sin(f / 20 + i) * 60}
          cy={1380 + i * 50}
          rx={320}
          ry={55}
          fill="rgba(148, 163, 184, 0.16)"
        />
      ))}
    </Stage>
  );
};

// Scene 4: The River Spirit Emerges with Golden Axe (25.0s - 37.0s)
export const S4_SpiritEmerges: React.FC<SP> = ({ t0, dur, previewFrame }) => {
  const { f, t } = useT(t0, previewFrame);
  const RISE = cueFrame('spirit_rise', t0); // 5
  const OFFER = cueFrame('gold_offer', t0); // 120
  const OFFER_END = T(33.2) - T(t0);
  const spiritY = interpolate(f, [0, 55], [1480, 990], clamp);
  const shake = getShake(f, RISE, 16, 0.2);

  const aweHeadX = interpolate(f, [0, 22, 70], [0.1, 0.48, 0.44], clamp);
  const aweHeadY = interpolate(f, [0, 25, 70], [0.22, -0.55, -0.48], clamp);
  const aweBodyX = interpolate(f, [0, 30], [0.12, 0.36], clamp);

  return (
    <Stage
      dur={dur}
      push={0.05}
      shake={shake}
      overlay={
        <>
          <HudStatusCard frame={f} triggerFrame={OFFER} exitFrame={OFFER_END} x={60} y={190} title="GOLDEN AXE" subtitle="Offered by the River Spirit" />
          <FlashPop frame={f} triggerFrame={RISE} color="#e0fbff" peakOpacity={0.8} />
        </>
      }
    >
      <MoodyRiverBackdrop f={f} glow={true} />

      {/* Energy ring bursting across the river surface as she rises */}
      <ShockwaveRing frame={f} triggerFrame={RISE} x={735} y={1480} maxRadius={520} squash={0.3} color="#67e8f9" accent="#fbbf24" duration={24} />

      {/* Rotating Sunburst God Rays & Floating Light Orbs */}
      <DivineBloom f={f} x={735} y={spiritY - 210} />

      {/* River Spirit with Articulated Arms & Golden Axe */}
      <RiverSpiritRig
        x={735}
        y={spiritY}
        s={1.95}
        f={f}
        holdingAxe="gold"
        smile={true}
        headTurnX={interpolate(f, [0, 55], [-0.45, -0.3], clamp)}
        headTurnY={interpolate(f, [0, 55], [0.22, 0.08], clamp)}
        bodyTurnX={-0.26}
        blink={f % 95 < 4}
      />

      {/* Woodcutter Gazing Up in Wonder */}
      <WoodcutterRig
        x={250}
        y={1240}
        s={1.9}
        f={f}
        pose="awe"
        headTurnX={aweHeadX}
        headTurnY={aweHeadY}
        bodyTurnX={aweBodyX}
        gazeX={0.85}
        gazeY={-0.65}
        pupilScale={1.2}
        browState="arched"
        mouthState={voiceMouth(t, isSpeaking('Woodcutter', t), 'gasp')}
        blink={f % 110 < 4}
      />

      <EmotionBadge frame={f} triggerFrame={RISE + 10} x={WC4_BADGE.x} y={WC4_BADGE.y} kind="alert" scale={1.5} hold={42} />
    </Stage>
  );
};

// Scene 5: The Test of Truth (37.0s - 46.0s)
export const S5_Test: React.FC<SP> = ({ t0, dur, previewFrame }) => {
  const { f, t } = useT(t0, previewFrame);
  const SWAP = cueFrame('silver_swap', t0); // 24
  const SWAP_END = T(41.5) - T(t0);
  // Real 2.5D head-turning "No" shake instead of lateral body translation!
  const headShakeX = f > 20 && f < 95 ? Math.sin((f - 20) * 0.28) * 0.56 + 0.12 : 0.42;
  const showSilver = f >= SWAP;

  return (
    <Stage
      dur={dur}
      push={0.04}
      overlay={
        <>
          <HudStatusCard frame={f} triggerFrame={SWAP + 2} exitFrame={SWAP_END} x={60} y={190} title="SILVER AXE" subtitle="Razor-sharp - the second test" accent="#e2e8f0" />
          <FlashPop frame={f} triggerFrame={SWAP} color="#e2e8f0" peakOpacity={0.35} duration={7} />
        </>
      }
    >
      <MoodyRiverBackdrop f={f} glow={true} />

      <DivineBloom f={f} x={745} y={780} />

      {/* Silver glint ring where the axe transforms in her hand */}
      <ShockwaveRing frame={f} triggerFrame={SWAP} x={SP5_HAND.x} y={SP5_HAND.y} maxRadius={170} color="#f8fafc" accent="#94a3b8" duration={14} />

      <RiverSpiritRig
        x={745}
        y={990}
        s={1.9}
        f={f}
        holdingAxe={showSilver ? 'silver' : 'gold'}
        smile={true}
        headTurnX={-0.32 + Math.sin(f / 30) * 0.1}
        headTurnY={0.14}
        bodyTurnX={-0.24}
        blink={f % 105 < 4}
      />

      {/* Humble Honest Woodcutter Shaking Head in Honest Refusal */}
      <WoodcutterRig
        x={260}
        y={1235}
        s={1.92}
        f={f}
        pose="pray"
        headTurnX={headShakeX}
        headTurnY={-0.34}
        bodyTurnX={0.34 + Math.sin(f / 28) * 0.08}
        gazeX={0.7}
        gazeY={-0.45}
        browState="neutral"
        mouthState={voiceMouth(t, isSpeaking('Woodcutter', t), 'neutral')}
        blink={f % 100 < 4}
      />
    </Stage>
  );
};

// Scene 6: The Grand Reward - All Three Axes (46.0s - 54.0s)
export const S6_Reward: React.FC<SP> = ({ t0, dur, previewFrame }) => {
  const { f } = useT(t0, previewFrame);
  const REWARD = cueFrame('reward', t0); // 4
  const joyHeadX = interpolate(f, [0, 50, 120], [0.22, 0.52, 0.44], clamp);
  const joyHeadY = interpolate(f, [0, 45, 120], [-0.45, -0.62, -0.34], clamp);

  return (
    <Stage
      dur={dur}
      push={0.06}
      overlay={<FlashPop frame={f} triggerFrame={REWARD} color="#fff3c4" peakOpacity={0.45} duration={10} />}
    >
      <MoodyRiverBackdrop f={f} glow={true} />

      <DivineBloom f={f} x={540} y={560} />
      <ShockwaveRing frame={f} triggerFrame={REWARD} x={540} y={560} maxRadius={480} color="#fde68a" accent="#ffffff" duration={22} />

      {/* Three Axes spring-pop into their Golden Mandala Halo */}
      <ObjectPopup frame={f} triggerFrame={REWARD} x={540} y={560}>
        <FloatingAxeTrio f={f} x={0} y={0} />
      </ObjectPopup>

      {/* River Spirit Smiling Proudly */}
      <RiverSpiritRig
        x={800}
        y={1060}
        s={1.68}
        f={f}
        holdingAxe={null}
        smile={true}
        headTurnX={-0.38}
        headTurnY={-0.12 + Math.sin(f / 28) * 0.1}
        bodyTurnX={-0.28}
        blink={f % 90 < 4}
      />

      {/* Joyous Woodcutter with Tears of Gratitude */}
      <WoodcutterRig
        x={260}
        y={1210}
        s={1.95}
        f={f}
        pose="joy"
        headTurnX={joyHeadX}
        headTurnY={joyHeadY}
        bodyTurnX={0.36}
        gazeX={0.55}
        gazeY={-0.5}
        pupilScale={1.15}
        browState="neutral"
        mouthState="smile"
        tears={true}
        blink={f % 90 < 4}
      />

      {/* Sparkle Bursts */}
      {[
        [240, 420, 1.3, '#fbbf24'],
        [840, 380, 1.2, '#fef08a'],
        [540, 260, 1.6, '#67e8f9'],
        [180, 740, 1.0, '#ffffff'],
        [920, 720, 1.1, '#fbbf24'],
      ].map(([sx, sy, sz, col], i) => (
        <Sparkle
          key={i}
          x={Number(sx)}
          y={Number(sy)}
          s={Number(sz) + Math.sin(f / 6 + i) * 0.3}
          color={String(col)}
        />
      ))}
    </Stage>
  );
};

export const SCENES = [
  { s: 0.0, e: 8.0, C: S1_Forest },
  { s: 8.0, e: 16.0, C: S2_FatalSlip },
  { s: 16.0, e: 25.0, C: S3_Despair },
  { s: 25.0, e: 37.0, C: S4_SpiritEmerges },
  { s: 37.0, e: 46.0, C: S5_Test },
  { s: 46.0, e: 54.0, C: S6_Reward },
];
