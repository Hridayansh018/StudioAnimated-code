// 30-second 2D Anime S01 Story Preview ("Prologue: Day Zero", 0.00 - 30.00s).
// Reuses all verified 7-head anime character rigs, acting(), CharacterLightDefs, sets, and props.
import React from 'react';
import { LookProvider } from './src/look';
import { CharacterLightDefs, charLight } from './src/lighting';
import { acting, pose, type Emotion, type FaceKey } from './src/acting';
import { CwiRig, faceStyleOf, lookOf, originFor } from './src/episodes/leon_kennedy/leon_figures';
import { LeonSet, GROUND } from './src/episodes/leon_kennedy/leon_sets';
import { PoliceCruiser, CalendarPage } from './src/episodes/leon_kennedy/leon_props';
import { Embers, Flame, GlowLight, SceneGrade, Bokeh } from './src/series/crazy_what_if/polish';
import { walkJoints, type Joints } from './src/action';

const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a), 0, 1);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIo = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const springOut = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : Math.min(1.16, 1 - Math.exp(-7 * t) * Math.cos(t * 13)));

// Distance-locked moderate walk: zero foot slip, subtle arm/leg swing (~18 deg)
const walkAtDist = (distPx: number, scale: number, moveK: number): Joints => {
  const stride = 270 * scale;
  const phase = (distPx / stride) * Math.PI * 2;
  const amp = clamp(moveK * 0.72, 0, 0.72);
  const w = walkJoints(phase, amp, false);
  return { ...w, rU: w.rU * 0.78, rF: w.rU * 0.78 + 16 * amp, lU: w.lU * 0.78, lF: w.lU * 0.78 + 16 * amp, rT: w.rT * 0.78, lT: w.lT * 0.78 };
};

const AIM: Joints = { rU: 54, rF: 92, lU: 38, lF: 98, rT: -10, rS: 6, lT: 14, lS: -4, lean: 6, head: -3 };
const IDLE: Joints = { rU: -10, rF: 18, lU: -16, lF: -6, rT: -3, rS: 1, lT: 9, lS: -3, lean: 0, head: 0 };

function mixJoints(a: Joints, b: Joints, k: number): Joints {
  const out: any = {};
  for (const key of Object.keys(a) as (keyof Joints)[]) {
    out[key] = lerp((a[key] as number) ?? 0, (b[key] as number) ?? 0, k);
  }
  return out;
}

const KeyPhraseCard: React.FC<{ t: number; at: number; dur: number; text: string; sub?: string; color?: string }> = ({
  t, at, dur, text, sub, color = '#FBBF24',
}) => {
  const k = seg(t, at, at + 0.2) * (1 - seg(t, at + dur - 0.2, at + dur));
  if (k <= 0.01) return null;
  const sc = 0.85 + 0.15 * easeOut(k);
  const y = 936 + (1 - easeOut(k)) * 18;
  return (
    <g opacity={easeOut(k)} transform={`translate(960 ${y}) scale(${sc}) translate(-960 ${-y})`}>
      <text
        x={960}
        y={y + 4}
        textAnchor="middle"
        fontFamily="Impact, 'Segoe UI Black', Arial, sans-serif"
        fontSize={62}
        fontWeight={900}
        letterSpacing={1.5}
        fill="#05070D"
        opacity={0.85}
      >
        {text}
      </text>
      <text
        x={960}
        y={y}
        textAnchor="middle"
        fontFamily="Impact, 'Segoe UI Black', Arial, sans-serif"
        fontSize={62}
        fontWeight={900}
        letterSpacing={1.5}
        fill={color}
        stroke="#080B12"
        strokeWidth={10}
        paintOrder="stroke fill"
        strokeLinejoin="round"
      >
        {text}
      </text>
      {sub && (
        <text
          x={960}
          y={y + 46}
          textAnchor="middle"
          fontFamily="Bahnschrift, Arial, sans-serif"
          fontSize={25}
          fontWeight={800}
          letterSpacing={2}
          fill="#F8FAFC"
          stroke="#080B12"
          strokeWidth={6}
          paintOrder="stroke fill"
        >
          {sub}
        </text>
      )}
    </g>
  );
};

const TagPill: React.FC<{ x: number; y: number; text: string; alpha: number; border?: string }> = ({
  x, y, text, alpha, border = '#38BDF8',
}) => {
  if (alpha <= 0.02) return null;
  const w = text.length * 14.5 + 42;
  return (
    <g opacity={alpha}>
      <rect x={x} y={y} width={w} height={44} rx={8} fill="rgba(8,12,24,0.88)" stroke={border} strokeWidth={2.5} />
      <text x={x + 21} y={y + 28} fill="#F8FAFC" fontFamily="Bahnschrift, Arial, sans-serif" fontSize={21} fontWeight={800} letterSpacing={1.4}>
        {text}
      </text>
    </g>
  );
};

const ChecklistHud: React.FC<{ t: number }> = ({ t }) => {
  const alpha = easeOut(seg(t, 0.3, 0.8)) * (1 - seg(t, 13.8, 14.5));
  if (alpha <= 0.02) return null;
  const items = [
    { txt: '1. Survive a city', done: t >= 5.6 },
    { txt: "2. Rescue President's daughter", done: t >= 8.2 },
    { txt: '3. Shoot a President', done: t >= 10.7 },
  ];
  return (
    <g opacity={alpha}>
      <rect x={1415} y={42} width={455} height={174} rx={10} fill="rgba(8,12,24,0.88)" stroke="#F5C542" strokeWidth={2.5} />
      <text x={1440} y={76} fill="#F5C542" fontFamily="Bahnschrift, Arial, sans-serif" fontSize={20} fontWeight={800} letterSpacing={2}>
        CAREER PATH
      </text>
      {items.map((it, idx) => (
        <text key={idx} x={1440} y={114 + idx * 32} fill={it.done ? '#4ADE80' : '#E2E8F0'} fontFamily="Arial, sans-serif" fontSize={21} fontWeight={700}>
          {it.done ? '[✓] ' : '[ ] '}
          {it.txt}
        </text>
      ))}
    </g>
  );
};

// Empty baby inventory HUD slots in Shot 4
const BabySlotsHud: React.FC<{ t: number }> = ({ t }) => {
  const local = t - 19.94;
  if (local < 0 || local > 5.4) return null;
  const alpha = easeOut(seg(local, 0.2, 0.6)) * (1 - seg(local, 5.0, 5.4));
  const slots = [
    { label: 'BADGE', xAt: 2.0 },
    { label: 'JACKET', xAt: 3.0 },
    { label: 'HAIR', xAt: 4.15 },
  ];
  return (
    <g opacity={alpha} transform="translate(1320 44)">
      {slots.map((s, i) => {
        const crossed = local >= s.xAt;
        return (
          <g key={s.label} transform={`translate(${i * 185} 0)`}>
            <rect width={166} height={74} rx={10} fill="rgba(10,16,30,0.86)" stroke={crossed ? '#EF4444' : '#64748B'} strokeWidth={2.5} />
            <text x={83} y={32} textAnchor="middle" fill="#CBD5E1" fontFamily="Bahnschrift, Arial, sans-serif" fontSize={18} fontWeight={800}>
              NO {s.label}
            </text>
            <text x={83} y={58} textAnchor="middle" fill={crossed ? '#EF4444' : '#94A3B8'} fontFamily="Arial Black, sans-serif" fontSize={20} fontWeight={900}>
              {crossed ? (i === 2 && t >= 24.22 ? 'TINY SPROUT!' : '✕ EMPTY') : '---'}
            </text>
          </g>
        );
      })}
    </g>
  );
};

export const S01Preview30s: React.FC<{ t: number }> = ({ t }) => {
  const f = Math.round(t * 24);
  const camWrap = (cx: number, cy: number, zoom: number, body: React.ReactNode, shakeX = 0, shakeY = 0) => {
    const z = Math.max(1.0, zoom);
    const halfW = 960 / z;
    const halfH = 540 / z;
    const clampedX = Math.max(halfW, Math.min(1920 - halfW, cx));
    const clampedY = Math.max(halfH, Math.min(1080 - halfH, cy));
    return <g transform={`translate(${960 + shakeX} ${540 + shakeY}) scale(${z}) translate(${-clampedX} ${-clampedY})`}>{body}</g>;
  };

  // Determine active shot
  let sceneEl: React.ReactNode = null;
  let flashOpacity = 0;

  if (t < 7.34) {
    // ── SHOT 1 (0.00 - 7.34s): Burning Raccoon Street · Rookie 1998 ──
    const runP = easeOut(seg(t, 0.2, 4.6));
    const rx = lerp(260, 880, runP);
    const stopK = seg(t, 4.2, 4.8);
    const bodyTurn = lerp(0.85, 0.1, easeIo(seg(t, 4.5, 5.4)));
    const headTurn = lerp(0.55, 0.05, easeIo(seg(t, 4.7, 5.6)));
    const s = 1.62;
    const walkVel = t >= 0.2 && t <= 4.6 ? Math.pow(1 - seg(t, 0.2, 4.6), 1.4) : 0;
    const j = mixJoints(walkAtDist(rx - 260, s, Math.max(0.15, walkVel) * (1 - stopK)), { ...IDLE, rU: 24, rF: 92, lU: -16, lF: -6 }, stopK);
    const par = (k: number) => `translate(${lerp(90, -80, runP) * k} 0)`;
    const camX = lerp(900, 1000, easeIo(seg(t, 0, 6.8)));
    const zoom = lerp(1.06, 1.2, easeIo(seg(t, 4.4, 7.3)));
    const faces: FaceKey[] = [{ t: 0, emo: 'determined' }, { t: 4.8, emo: 'determined', gaze: [-0.2, 0] }];
    const faceTrack = acting(faces, faceStyleOf('leon', 'rookie_1998'));

    sceneEl = (
      <g>
        {camWrap(
          camX,
          560,
          zoom,
          <g>
            <LeonSet id="set_gas_station" f={f} par={par} />
            <Flame f={f} x={1480} y={GROUND - 65} h={175} seed={2} />
            <PoliceCruiser x={1480} y={GROUND - 45} s={1.32} f={f} />
            <g style={{ filter: charLight('night', 'r') }}>
              <CwiRig
                id="leon"
                stage="rookie_1998"
                x={rx}
                y={originFor(GROUND, s)}
                s={s}
                f={f}
                facing={1}
                bodyTurnX={bodyTurn}
                headTurnX={headTurn}
                joints={j}
                prop={stopK > 0.4 ? 'flashlight' : 'pistol'}
                faceRender={(g) => faceTrack(t, g)}
              />
            </g>
            <Embers f={f} n={55} area={[0, 180, 1920, 900]} />
            <SceneGrade tone="night" strength={0.85} grain={false} />
          </g>
        )}
      </g>
    );
  } else if (t < 14.68) {
    // ── SHOT 2 (7.34 - 14.68s): Rural Spain Village -> Shoot a President ──
    const local = t - 7.34;
    const runP = easeOut(seg(local, 0, 2.7));
    const lx = lerp(340, 820, runP);
    const stopK = seg(local, 2.4, 3.0);
    const aimK = easeOut(seg(local, 3.1, 3.6));
    const s = 1.6;
    const walkVel = local <= 2.7 ? Math.pow(1 - seg(local, 0, 2.7), 1.4) : 0;
    const movingJ = mixJoints(walkAtDist(lx - 340, s, Math.max(0.15, walkVel) * (1 - stopK)), IDLE, stopK);
    const finalJ = mixJoints(movingJ, AIM, aimK);
    const camX = lerp(890, 960, easeIo(seg(local, 0, 6.5)));
    const zoom = lerp(1.06, 1.24, easeIo(seg(local, 3.0, 6.2)));
    const leonEmo: Emotion = local > 3.3 ? 'grief' : 'determined';

    sceneEl = (
      <g>
        {camWrap(
          camX,
          560,
          zoom,
          <g>
            <LeonSet id="set_village" f={f} />
            <g style={{ filter: charLight('dusk', 'r') }}>
              <CwiRig
                id="ashley"
                stage="re4_2004"
                x={360}
                y={originFor(GROUND, 0.93 * s)}
                s={0.93 * s}
                f={f}
                headTurnX={0.35}
                faceRender={pose('scared', faceStyleOf('ashley', 're4_2004'))}
              />
            </g>
            <g style={{ filter: charLight('dusk', 'r') }}>
              <CwiRig
                id="leon"
                stage="agent_2004"
                x={lx}
                y={originFor(GROUND, s)}
                s={s}
                f={f}
                facing={1}
                bodyTurnX={lerp(0.8, 0.45, stopK)}
                headTurnX={lerp(0.4, local > 6.0 ? -0.15 : 0.35, seg(local, 5.8, 6.4))}
                joints={finalJ}
                prop="pistol"
                faceRender={pose(leonEmo, faceStyleOf('leon', 'agent_2004'))}
              />
            </g>
            <Embers f={f} n={32} area={[900, 350, 800, 600]} />
            <SceneGrade tone="dusk" strength={0.8} grain={false} />
          </g>
        )}
      </g>
    );
  } else if (t < 19.94) {
    // ── SHOT 3 (14.68 - 19.94s): 2026 Shattered Raccoon Ruins ──
    const local = t - 14.68;
    const headSnap = easeOut(seg(local, 3.55, 4.05));
    const hb = local > 3.7 ? Math.sin((local - 3.7) * 16) * 0.04 * (1 - seg(local, 3.7, 5.0)) : 0;
    const zoom = lerp(1.0, 1.18, easeIo(local / 5.26)) + hb;
    const s = 1.65;
    const vetEmo: Emotion = local > 3.75 ? 'shocked' : 'tired';

    sceneEl = (
      <g>
        {camWrap(
          940,
          540,
          zoom,
          <g>
            <LeonSet id="set_raccoon_ruins" f={f} />
            <g transform={`translate(1220 ${740 + Math.sin(t * 2.4) * 14}) rotate(${Math.sin(t * 1.9) * 9})`}>
              <CalendarPage x={0} y={0} s={0.95} rot={8} />
            </g>
            <g style={{ filter: charLight('dusk', 'r') }}>
              <CwiRig
                id="leon"
                stage="veteran_2026"
                x={880}
                y={originFor(GROUND, s)}
                s={s}
                f={f}
                facing={1}
                bodyTurnX={lerp(0.95, 0.25, headSnap)}
                headTurnX={lerp(0.85, -0.05, headSnap)}
                joints={IDLE}
                faceRender={pose(vetEmo, faceStyleOf('leon', 'veteran_2026'))}
              />
            </g>
            <Embers f={f} n={50} color="#FF9442" area={[0, 150, 1920, 900]} />
            <SceneGrade tone="dusk" strength={0.85} grain={false} />
          </g>
        )}
        {/* Anime Letterbox Bars */}
        <rect width={1920} height={84} fill="#05070C" />
        <rect y={996} width={1920} height={84} fill="#05070C" />
      </g>
    );
  } else if (t < 25.42) {
    // ── SHOT 4 (19.94 - 25.42s): Warm Sunlit Nursery (Age 0 -> Fringe Sprout at 24.22s) ──
    const local = t - 19.94;
    const zoom = lerp(1.02, 1.16, easeIo(local / 5.48));
    const hairSprout = t >= 24.22 ? springOut(seg(t, 24.22, 24.65)) : 0;
    const wave = Math.sin(t * 4.5);
    const babyJ: Joints = {
      rU: -110 + wave * 18,
      rF: -125 + wave * 12,
      lU: -105 - wave * 18,
      lF: -125 - wave * 12,
      rT: -8,
      rS: 10,
      lT: 8,
      lS: -10,
      lean: 0,
      head: Math.sin(t * 2.2) * 4,
    };

    sceneEl = (
      <g>
        {camWrap(
          960,
          560,
          zoom,
          <g>
            <linearGradient id="nursery_bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFF7E4" />
              <stop offset="100%" stopColor="#E6D5B8" />
            </linearGradient>
            <rect width={1920} height={1080} fill="url(#nursery_bg)" />
            {/* Nursery Window + Light Shaft */}
            <rect x={210} y={130} width={380} height={410} rx={12} fill="#D6F0FF" stroke="#8C6D46" strokeWidth={12} />
            <line x1={400} y1={130} x2={400} y2={540} stroke="#8C6D46" strokeWidth={8} />
            <line x1={210} y1={335} x2={590} y2={335} stroke="#8C6D46" strokeWidth={8} />
            <polygon points="590,130 1380,680 1180,1080 210,540" fill="rgba(255,244,200,0.22)" />
            <GlowLight f={f} x={400} y={320} r={480} color="#FFF6CE" strength={0.45} />

            {/* Rotating Star Mobile overhead */}
            <g transform={`translate(960 220)`}>
              <line x1={0} y1={-220} x2={0} y2={0} stroke="#A8885C" strokeWidth={5} />
              <line x1={-150} y1={0} x2={150} y2={0} stroke="#D4AF37" strokeWidth={6} />
              {[-130, -45, 45, 130].map((ox, k) => {
                const swing = Math.sin(t * 2.1 + k * 1.4) * 14;
                const cols = ['#F59E0B', '#38BDF8', '#EF4444', '#4ADE80'];
                return (
                  <g key={k} transform={`translate(${ox + swing} 60)`}>
                    <line x1={-swing * 0.4} y1={-60} x2={0} y2={0} stroke="#8A7658" strokeWidth={2.5} />
                    <circle r={18} fill={cols[k]} stroke="#1E293B" strokeWidth={3} />
                  </g>
                );
              })}
            </g>

            {/* Crib back + mattress */}
            <rect x={630} y={620} width={660} height={330} rx={12} fill="#D8BE94" stroke="#5A4228" strokeWidth={6} />
            <rect x={655} y={655} width={610} height={240} rx={8} fill="#72A4D8" />
            <g style={{ filter: charLight('day', 'l') }}>
              <CwiRig
                id="leon"
                age={0}
                x={960}
                y={originFor(910, 1.35)}
                s={1.35}
                f={f}
                headTurnX={Math.sin(t * 1.7) * 0.14}
                headTurnY={0.2}
                gazeY={-0.35}
                joints={babyJ}
                hairScale={hairSprout}
                faceRender={pose(local > 4.2 ? 'happy' : 'calm', faceStyleOf('leon', 'kid'))}
              />
            </g>
            {/* Front Crib Rails */}
            <g>
              <rect x={630} y={670} width={660} height={18} rx={6} fill="#E6CFA8" stroke="#5A4228" strokeWidth={4} />
              {[-250, -150, -50, 50, 150, 250].map((dx) => (
                <rect key={dx} x={960 + dx - 8} y={688} width={16} height={235} fill="#E6CFA8" stroke="#5A4228" strokeWidth={3} />
              ))}
              <rect x={620} y={905} width={680} height={42} rx={8} fill="#C6A778" stroke="#5A4228" strokeWidth={5} />
            </g>
            <Bokeh f={f} n={14} color="#FFEBA8" />
          </g>
        )}
      </g>
    );
  } else {
    // ── SHOT 5 (25.42 - 30.00s): Classified Government Desk · Blank Dossier & Stamp Slam ──
    const local = t - 25.42;
    const hitTime = 26.8;
    const slamK = easeOut(seg(t, hitTime - 0.16, hitTime));
    const liftK = easeIo(seg(t, hitTime + 0.55, hitTime + 1.0));
    const impactAge = t - hitTime;
    const shake = impactAge >= 0 && impactAge < 0.35 ? Math.exp(-impactAge * 10) * 14 : 0;
    const sx = Math.sin(t * 85) * shake;
    const sy = Math.cos(t * 72) * shake * 0.7;
    const zoom = lerp(1.08, 0.96, easeIo(local / 4.58));

    sceneEl = (
      <g>
        {camWrap(
          960,
          540,
          zoom,
          <g>
            <LeonSet id="set_dossier" f={f} />
            {/* Manila File Folder + Blank Dossier Sheet */}
            <rect x={540} y={145} width={840} height={745} rx={12} fill="#D4B073" stroke="#3D2914" strokeWidth={6} />
            <rect x={600} y={185} width={720} height={665} rx={4} fill="#FBF7EB" stroke="#9E8D70" strokeWidth={4} />
            <text x={655} y={248} fill="#463E34" fontFamily="'Courier New', monospace" fontSize={23} fontWeight={800}>
              KENNEDY, LEON S. — CHILDHOOD RECORD
            </text>
            {[315, 375, 435, 495, 555, 615, 675, 735].map((ly) => (
              <line key={ly} x1={655} y1={ly} x2={1265} y2={ly} stroke="#D4CAB3" strokeWidth={3} />
            ))}
            {/* Coffee ring appearing when "even the government gave up" */}
            {t > 28.2 && (
              <ellipse
                cx={1180}
                cy={715}
                rx={64}
                ry={58}
                fill="none"
                stroke="rgba(110,66,34,0.34)"
                strokeWidth={9}
                opacity={easeOut(seg(t, 28.2, 28.6))}
              />
            )}
            {/* Stamped FILE NOT FOUND mark */}
            {t >= hitTime && (
              <g transform={`translate(960 515) rotate(-11)`}>
                <rect x={-230} y={-56} width={460} height={112} rx={6} fill="rgba(220,38,38,0.08)" stroke="#C82020" strokeWidth={10} />
                <text x={0} y={16} textAnchor="middle" fill="#C82020" fontFamily="Impact, 'Segoe UI Black', sans-serif" fontSize={54} letterSpacing={2}>
                  FILE NOT FOUND
                </text>
              </g>
            )}
            {/* Wooden rubber stamp dropping down & lifting away */}
            {t < hitTime + 1.0 && (
              <g transform={`translate(${960 + sx * 0.4} ${lerp(-220, 440, slamK) - liftK * 680})`}>
                <rect x={-195} y={40} width={390} height={74} rx={8} fill="#6E3B20" stroke="#24140A" strokeWidth={5} />
                <rect x={-180} y={114} width={360} height={22} rx={4} fill="#3E1E12" />
                <path d="M -40 40 L -25 -95 Q 0 -130 25 -95 L 40 40 Z" fill="#4A2614" stroke="#24140A" strokeWidth={5} />
              </g>
            )}
            <SceneGrade tone="dusk" strength={0.8} grain={false} />
          </g>,
          sx,
          sy
        )}
      </g>
    );
  }

  // Dip transitions between Shot 1->2? Keep Shot 3->4 sharp dark dip & end fade
  const dip34 = 1 - Math.abs(seg(t, 19.68, 20.22) * 2 - 1);
  const fadeOut = seg(t, 29.35, 30.0);
  const fadeIn = 1 - seg(t, 0, 0.35);
  flashOpacity = clamp(Math.max(dip34, fadeOut, fadeIn), 0, 1);

  const ageDisplay = t < 25.42 ? 0 : 1;

  return (
    <LookProvider look="anime">
      <svg xmlns="http://www.w3.org/2000/svg" width={1920} height={1080} viewBox="0 0 1920 1080" style={{ fontFamily: 'Arial, sans-serif' }}>
        <CharacterLightDefs />
        <rect width={1920} height={1080} fill="#070B16" />
        {sceneEl}

        {/* HUD & Animated Story Overlays */}
        {t < 6.8 && <TagPill x={48} y={42} text="RESIDENT EVIL 2 · 1998" alpha={easeOut(seg(t, 0.2, 0.65)) * (1 - seg(t, 6.2, 6.8))} />}
        <ChecklistHud t={t} />
        {t >= 19.94 && (
          <TagPill x={48} y={42} text={`AGE ${ageDisplay} · ${1977 + ageDisplay}`} alpha={easeOut(seg(t, 19.94, 20.3))} border="#F5C542" />
        )}
        <BabySlotsHud t={t} />

        <KeyPhraseCard t={t} at={3.21} dur={2.5} text="SURVIVE A CITY" sub="THAT GETS WIPED OFF THE MAP" color="#FFFFFF" />
        <KeyPhraseCard t={t} at={5.86} dur={1.45} text="ON YOUR FIRST DAY." color="#F5C542" />
        <KeyPhraseCard t={t} at={7.5} dur={2.9} text="RESCUE THE PRESIDENT'S DAUGHTER" sub="RURAL SPAIN · 2004" color="#FFFFFF" />
        <KeyPhraseCard t={t} at={10.66} dur={2.8} text="SHOOT A PRESIDENT" sub="A DIFFERENT PRESIDENT · LONG STORY" color="#FF5252" />
        <KeyPhraseCard t={t} at={18.35} dur={1.45} text="YOUR FIRST DAY." sub="TWENTY-EIGHT YEARS LATER" color="#FF4444" />
        <KeyPhraseCard t={t} at={20.8} dur={3.3} text="YOU'RE A BABY." sub="NO BADGE · NO LEATHER JACKET" color="#FFD858" />
        <KeyPhraseCard t={t} at={24.22} dur={1.18} text="NOT EVEN THE HAIR (YET)" color="#F5C542" />
        <KeyPhraseCard t={t} at={27.2} dur={2.6} text="FILE NOT FOUND" sub="CHILDHOOD FILE: BLANK PAGE" color="#FF4A4A" />

        {flashOpacity > 0.01 && <rect width={1920} height={1080} fill="#05070C" opacity={flashOpacity} />}
      </svg>
    </LookProvider>
  );
};
