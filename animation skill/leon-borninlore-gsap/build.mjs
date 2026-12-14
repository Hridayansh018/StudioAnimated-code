// Self-contained GSAP + SVG @Borninlore-style character animation builder (HyperFrames-compatible).
import { readFileSync, writeFileSync, mkdirSync } from 'fs';

mkdirSync('build', { recursive: true });
const gsapMin = readFileSync('node_modules/gsap/dist/gsap.min.js', 'utf8');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Leon S. Kennedy — @Borninlore Style GSAP SVG Rig Preview</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: 100%; height: 100%; background: #0c0e12; overflow: hidden; display: flex; align-items: center; justify-content: center; font-family: 'Segoe UI', Arial, sans-serif; }
  #stage_wrap { position: relative; width: 100vw; height: 100vh; display: flex; align-items: center; justify-content: center; }
  svg#stage { width: 100%; height: 100%; max-width: 177.78vh; max-height: 56.25vw; display: block; background: #141820; }
  #hud { position: fixed; bottom: 14px; left: 50%; transform: translateX(-50%); background: rgba(16,19,25,0.84); color: #EAE6DC; padding: 7px 16px; border-radius: 999px; font-size: 13px; border: 1px solid rgba(255,255,255,0.14); pointer-events: none; letter-spacing: 0.3px; }
  body.render-mode #hud { display: none; }
</style>
</head>
<body>
<div id="stage_wrap">
<svg id="stage" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080">
  <defs>
    <!-- Blur filters for shallow depth-of-field background + soft planar cel shadows -->
    <filter id="dof_bg" x="-15%" y="-15%" width="130%" height="130%">
      <feGaussianBlur stdDeviation="5.5" />
    </filter>
    <filter id="dof_mid" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur stdDeviation="2.5" />
    </filter>
    <filter id="cel_soft" x="-25%" y="-25%" width="150%" height="150%">
      <feGaussianBlur stdDeviation="1.8" />
    </filter>
    <linearGradient id="night_sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0E1624" />
      <stop offset="65%" stop-color="#19283D" />
      <stop offset="100%" stop-color="#283546" />
    </linearGradient>
    <linearGradient id="skin_g" x1="0" y1="0" x2="1" y2="0.35">
      <stop offset="0%" stop-color="#E4BE9F" />
      <stop offset="65%" stop-color="#DCB394" />
      <stop offset="100%" stop-color="#C39171" />
    </linearGradient>
    <linearGradient id="hair_g" x1="0" y1="0" x2="0.8" y2="1">
      <stop offset="0%" stop-color="#8E7158" />
      <stop offset="55%" stop-color="#7E624A" />
      <stop offset="100%" stop-color="#553F2D" />
    </linearGradient>
    <linearGradient id="navy_g" x1="0" y1="0" x2="1" y2="0.5">
      <stop offset="0%" stop-color="#2D456C" />
      <stop offset="60%" stop-color="#233757" />
      <stop offset="100%" stop-color="#16243B" />
    </linearGradient>
    <linearGradient id="vest_g" x1="0" y1="0" x2="1" y2="0.6">
      <stop offset="0%" stop-color="#373D48" />
      <stop offset="55%" stop-color="#2A2F38" />
      <stop offset="100%" stop-color="#1C2027" />
    </linearGradient>
    <linearGradient id="wrap_g" x1="0" y1="0" x2="1" y2="0.3">
      <stop offset="0%" stop-color="#E7EAEF" />
      <stop offset="62%" stop-color="#DFE2E7" />
      <stop offset="100%" stop-color="#B8BEC8" />
    </linearGradient>
    <linearGradient id="pant_g" x1="0" y1="0" x2="1" y2="0.4">
      <stop offset="0%" stop-color="#27354E" />
      <stop offset="60%" stop-color="#1F2A3E" />
      <stop offset="100%" stop-color="#141C2B" />
    </linearGradient>
    <linearGradient id="pant_s_g" x1="0" y1="0" x2="1" y2="0.4">
      <stop offset="0%" stop-color="#1A2436" />
      <stop offset="100%" stop-color="#111723" />
    </linearGradient>
    <linearGradient id="boot_g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#272B33" />
      <stop offset="100%" stop-color="#15171C" />
    </linearGradient>
    <clipPath id="face_clip">
      <path d="M -22 -50 C -23 -76 28 -76 27.5 -50 L 28.5 -31 Q 26.5 -14 22.5 -3 L 5.5 9 Q -6.8 12 -15.5 9 L -17 -3 Q -22 -14 -23 -31 Z" />
    </clipPath>
    <clipPath id="sclera_l"><path d="M -18 -28 Q -12 -31.2 -6 -28 Q -12 -25.5 -18 -28 Z" /></clipPath>
    <clipPath id="sclera_r"><path d="M 1 -28 Q 8.6 -31.2 16.2 -28 Q 8.6 -25.5 1 -28 Z" /></clipPath>
  </defs>

  <!-- Camera World Root -->
  <g id="cam_world">
    <!-- ── Z-Layer 1: Blurred DoF Night Rain Street Background (matching Born in Lore aesthetic) ── -->
    <g id="bg_layer" filter="url(#dof_bg)">
      <rect x="-180" y="-120" width="2280" height="1320" fill="url(#night_sky)" />
      <!-- Distant city blocks -->
      <rect x="-80" y="210" width="260" height="580" fill="#121A29" />
      <rect x="200" y="150" width="320" height="640" fill="#162133" />
      <rect x="540" y="260" width="280" height="530" fill="#101826" />
      <rect x="1160" y="180" width="340" height="610" fill="#162030" />
      <rect x="1520" y="230" width="320" height="560" fill="#111927" />
      <!-- Neon R.P.D. street reflections & warm sodium lamps -->
      <circle cx="380" cy="410" r="95" fill="rgba(235,145,55,0.28)" />
      <circle cx="1450" cy="390" r="115" fill="rgba(56,165,225,0.24)" />
      <rect x="290" y="340" width="160" height="44" rx="6" fill="rgba(235,88,65,0.45)" />
      <rect x="1290" y="310" width="190" height="36" rx="6" fill="rgba(68,185,235,0.38)" />
      <!-- Wet asphalt street & puddle sheen -->
      <rect x="-180" y="760" width="2280" height="440" fill="#121822" />
      <ellipse cx="420" cy="870" rx="220" ry="26" fill="rgba(235,145,55,0.16)" />
      <ellipse cx="1420" cy="895" rx="260" ry="28" fill="rgba(56,165,225,0.16)" />
    </g>

    <!-- Midground Police Cruiser Silhouette (subtle parallax) -->
    <g id="mid_cruiser" filter="url(#dof_mid)" transform="translate(1320 675) scale(1.25)">
      <rect x="0" y="45" width="320" height="55" rx="10" fill="#19212E" />
      <path d="M 62 45 L 105 8 L 210 8 L 258 45 Z" fill="#1E2838" />
      <rect x="110" y="15" width="94" height="25" rx="3" fill="#2A3A52" opacity="0.6" />
      <rect x="135" y="-2" width="44" height="10" rx="3" fill="#E04242" opacity="0.85" />
      <circle cx="74" cy="100" r="26" fill="#0D1016" />
      <circle cx="248" cy="100" r="26" fill="#0D1016" />
      <!-- Headlight cone -->
      <polygon points="0,66 -280,22 -280,120" fill="rgba(255,232,168,0.12)" />
    </g>

    <!-- Atmospheric Rain Layer Back -->
    <g id="rain_layer" opacity="0.34">
      <g stroke="#B8D4EA" stroke-width="1.4" stroke-linecap="round">
        <line x1="180" y1="60" x2="155" y2="170" />
        <line x1="420" y1="140" x2="395" y2="250" />
        <line x1="680" y1="40" x2="655" y2="150" />
        <line x1="940" y1="190" x2="915" y2="300" />
        <line x1="1220" y1="90" x2="1195" y2="200" />
        <line x1="1540" y1="160" x2="1515" y2="270" />
        <line x1="1760" y1="80" x2="1735" y2="190" />
        <line x1="310" y1="440" x2="285" y2="550" />
        <line x1="780" y1="510" x2="755" y2="620" />
        <line x1="1120" y1="460" x2="1095" y2="570" />
        <line x1="1620" y1="520" x2="1595" y2="630" />
      </g>
    </g>

    <!-- ── Z-Layer 3: Rigged Hand-Coded @Borninlore Leon S. Kennedy ── -->
    <!-- Rig root positioned in character space (feet at y = +384; torso hip = +172; shoulders = +32) -->
    <g id="actor_pos" transform="translate(860 365) scale(1.65)">
      <g id="pelvis">
        <ellipse cx="-4" cy="386" rx="64" ry="10" fill="rgba(5,8,12,0.42)" />

        <!-- Left / Far Leg (nested thigh -> shin/boot pivot at knee) -->
        <g id="leg_l_thigh">
          <path d="M 4 172 L 38 172 Q 48 224 44 274 L 16 274 Q 16 224 4 172 Z" fill="url(#pant_s_g)" stroke="#15110E" stroke-width="1.65" stroke-linejoin="round" />
          <path d="M 38 205 L 44 206 L 45 238 L 39 238 Z" fill="#172030" stroke="#15110E" stroke-width="1.2" />
          <g id="leg_l_shin">
            <path d="M 16 274 L 44 274 Q 50 318 43 358 Q 30 363 18 358 Q 17 316 16 274 Z" fill="#111622" stroke="#15110E" stroke-width="1.65" stroke-linejoin="round" />
            <rect x="17" y="260" width="25" height="22" rx="5" fill="#252932" stroke="#15110E" stroke-width="1.45" />
            <path d="M 18 354 L 43 354 Q 50 368 49 382 Q 32 386 12 383 Q 8 374 16 364 Z" fill="url(#boot_g)" stroke="#15110E" stroke-width="1.65" stroke-linejoin="round" />
            <path d="M 12 381 L 49 381" stroke="#0C0E11" stroke-width="3.2" stroke-linecap="round" />
          </g>
        </g>

        <!-- Right / Near Leg (nested thigh -> shin/boot pivot at knee) -->
        <g id="leg_r_thigh">
          <path d="M -39 170 Q -4 166 10 176 Q 6 226 -9 274 L -40 274 Q -52 222 -39 170 Z" fill="url(#pant_g)" stroke="#15110E" stroke-width="1.65" stroke-linejoin="round" />
          <path d="M -45 202 L -7 205 M -45 218 L -7 221" stroke="#181B21" stroke-width="3.0" />
          <!-- Holster + exposed handgun butt -->
          <path d="M -50 184 L -39 186 L -37 200 L -49 200 Z" fill="#232730" stroke="#15110E" stroke-width="1.3" />
          <rect x="-49" y="196" width="14" height="36" rx="3" fill="#20242C" stroke="#15110E" stroke-width="1.45" />
          <g id="leg_r_shin">
            <path d="M -40 274 L -9 274 Q -7 316 -18 360 Q -30 364 -42 360 Q -46 318 -40 274 Z" fill="url(#pant_s_g)" stroke="#15110E" stroke-width="1.65" stroke-linejoin="round" />
            <path d="M -42 262 Q -25 258 -8 262 L -9 282 Q -25 286 -41 282 Z" fill="#252932" stroke="#15110E" stroke-width="1.45" />
            <path d="M -42 356 L -17 356 L -14 373 Q -13 384 -21 384 L -60 384 Q -67 377 -57 367 L -42 358 Z" fill="url(#boot_g)" stroke="#15110E" stroke-width="1.65" stroke-linejoin="round" />
            <path d="M -62 381 L -14 381" stroke="#0C0E11" stroke-width="3.2" stroke-linecap="round" />
          </g>
        </g>

        <!-- Upper Body Group pivoted at Waist (0, 165) -->
        <g id="torso_group">
          <!-- Far Left Arm (behind torso) -->
          <g id="arm_l_up">
            <path d="M 26 27 Q 49 32 57 66 Q 60 94 55 114 L 39 112 Q 40 82 32 48 Z" fill="url(#navy_g)" stroke="#15110E" stroke-width="1.6" stroke-linejoin="round" />
            <g id="arm_l_lo">
              <path d="M 39 112 L 55 114 Q 59 148 55 179 L 41 177 Q 41 145 39 112 Z" fill="url(#wrap_g)" stroke="#15110E" stroke-width="1.55" stroke-linejoin="round" />
              <ellipse cx="47" cy="115" rx="11" ry="8.5" fill="#252932" stroke="#15110E" stroke-width="1.45" />
              <rect x="40.5" y="177" width="15" height="5" rx="1" fill="#1A1D23" stroke="#15110E" stroke-width="1.3" />
              <path d="M 40.5 182 L 55.5 182 Q 59 189 58 197 L 55.5 204 L 53 204 L 52 197 L 50.5 206 L 48 206 L 47.5 197 L 46 205 L 43.5 204 L 43 196 L 39.5 196 Q 37 190 40.5 182 Z" fill="#22262E" stroke="#15110E" stroke-width="1.45" />
            </g>
          </g>

          <!-- Head & Neck Group pivoted at Neck Base (-2, 24) -->
          <g id="head_group">
            <!-- Neck -->
            <path d="M -17 1 L -22 22 Q -35 28 -44 31 L 44 31 Q 35 28 22 22 L 17 1 Z" fill="url(#skin_g)" stroke="#15110E" stroke-width="1.55" />
            <path d="M -17 1 L -19 16 Q 0 14 19 8 L 17 1 Z" fill="#BA8767" filter="url(#cel_soft)" opacity="0.92" />

            <!-- Back Hair -->
            <path d="M -27 -44 C -31 -80 36 -80 32 -44 L 31 -15 L 25 -20 L 24 -42 L -19 -42 L -20 -18 L -26 -20 Z" fill="#553F2D" stroke="#15110E" stroke-width="1.55" stroke-linejoin="round" />
            <!-- Right Ear -->
            <path d="M 28.5 -32 Q 34.5 -32 33.5 -20 Q 32.5 -12 26.5 -14 Z" fill="#DCB394" stroke="#15110E" stroke-width="1.4" />

            <!-- Face Base -->
            <path d="M -22 -50 C -23 -76 28 -76 27.5 -50 L 28.5 -31 Q 26.5 -14 22.5 -3 L 5.5 9 Q -6.8 12 -15.5 9 L -17 -3 Q -22 -14 -23 -31 Z" fill="url(#skin_g)" />
            <g clip-path="url(#face_clip)">
              <path d="M 17.5 -48 Q 26.5 -34 28.5 -22 Q 26.5 -12 21.5 -3 L 5.5 10 L -6.8 13 L -1 7 L 13.5 -7 Q 17.5 -20 14.5 -38 Z" fill="#BA8767" filter="url(#cel_soft)" opacity="0.72" />
              <path d="M -30 -54 L 32 -54 L 30 -39 Q 4 -42 -28 -40 Z" fill="#BA8767" filter="url(#cel_soft)" opacity="0.65" />
              <path d="M -21 -9 Q -6.8 1 26.5 -9 L 28.5 14 L -23 14 Z" fill="rgba(72,50,38,0.14)" filter="url(#cel_soft)" />
            </g>
            <!-- Subtle warm rim highlight on lit cheek edge -->
            <path d="M -21 -44 L -22 -30 Q -20 -14 -16 -3 L -14 7" fill="none" stroke="rgba(165,218,255,0.55)" stroke-width="1.4" stroke-linecap="round" />
            <path d="M -22 -50 C -23 -76 28 -76 27.5 -50 L 28.5 -31 Q 26.5 -14 22.5 -3 L 5.5 9 Q -6.8 12 -15.5 9 L -17 -3 Q -22 -14 -23 -31 Z" fill="none" stroke="#15110E" stroke-width="1.6" stroke-linejoin="round" />

            <!-- Nose -->
            <path d="M -6.8 -31 L -8.6 -8.5 L -4.2 -7.8 L -5.1 -29 Z" fill="#BA8767" filter="url(#cel_soft)" opacity="0.85" />
            <path d="M -10 -8.8 Q -8.5 -7.8 -7.4 -7.1 L -5.0 -7.1 Q -3.9 -7.8 -2.6 -8.8" stroke="#15110E" stroke-width="1.05" fill="none" stroke-linecap="round" opacity="0.78" />

            <!-- Separate Eye & Gaze Rig (per SKILL.md: blink, gaze, squint readable) -->
            <g id="eye_open">
              <path d="M -18 -28 Q -12 -31.2 -6 -28 Q -12 -25.5 -18 -28 Z" fill="#EEEAE2" />
              <path d="M 1 -28 Q 8.6 -31.2 16.2 -28 Q 8.6 -25.5 1 -28 Z" fill="#EEEAE2" />
              <g id="iris_pair">
                <g clip-path="url(#sclera_l)">
                  <circle cx="-13" cy="-27.8" r="2.35" fill="#4A7094" stroke="#24384E" stroke-width="0.55" />
                  <circle cx="-13" cy="-27.8" r="1.1" fill="#10151B" />
                  <circle cx="-13.8" cy="-28.5" r="0.58" fill="#FFFFFF" />
                </g>
                <g clip-path="url(#sclera_r)">
                  <circle cx="7.4" cy="-27.8" r="2.35" fill="#4A7094" stroke="#24384E" stroke-width="0.55" />
                  <circle cx="7.4" cy="-27.8" r="1.1" fill="#10151B" />
                  <circle cx="6.6" cy="-28.5" r="0.58" fill="#FFFFFF" />
                </g>
              </g>
              <path d="M -19 -27.7 Q -12.5 -31.6 -5 -27.7 M 0 -27.7 Q 8 -31.6 17.2 -27.7" stroke="#15110E" stroke-width="1.85" fill="none" stroke-linecap="round" />
              <path d="M -17.5 -31 Q -12 -33 -6.5 -30.9 M 1.5 -30.9 Q 8.5 -33.2 15.8 -31" stroke="#8E5C42" stroke-width="0.8" fill="none" opacity="0.68" />
            </g>
            <g id="eye_squint" opacity="0">
              <path d="M -18 -27.8 Q -12 -29.6 -6 -27.8 Q -12 -26.5 -18 -27.8 Z" fill="#EEEAE2" />
              <path d="M 1 -27.8 Q 8.6 -29.6 16.2 -27.8 Q 8.6 -26.5 1 -27.8 Z" fill="#EEEAE2" />
              <circle cx="-13.4" cy="-27.8" r="1.9" fill="#4A7094" /><circle cx="-13.4" cy="-27.8" r="0.95" fill="#10151B" />
              <circle cx="7.0" cy="-27.8" r="1.9" fill="#4A7094" /><circle cx="7.0" cy="-27.8" r="0.95" fill="#10151B" />
              <path d="M -19 -27.7 Q -12.5 -29.8 -5 -27.7 M 0 -27.7 Q 8 -29.8 17.2 -27.7" stroke="#15110E" stroke-width="2.1" fill="none" stroke-linecap="round" />
            </g>
            <g id="eye_blink" opacity="0">
              <path d="M -18.5 -27.6 Q -12 -26.4 -5.5 -27.6 M 0.5 -27.6 Q 8.5 -26.2 16.8 -27.6" stroke="#15110E" stroke-width="2.1" fill="none" stroke-linecap="round" />
            </g>

            <!-- Separate Expressive Eyebrows -->
            <g id="brows">
              <path d="M -21 -35.5 Q -12.5 -37.8 -5 -34.8" stroke="#3B291C" stroke-width="2.4" fill="none" stroke-linecap="round" />
              <path d="M 0 -34.8 Q 8.6 -37.8 17.2 -35.5" stroke="#3B291C" stroke-width="2.4" fill="none" stroke-linecap="round" />
            </g>

            <!-- Separate Mouth Shapes (Stoic / Talk Teeth / Tense) -->
            <g id="mouth_stoic" transform="translate(-5.8 4.2)">
              <path d="M -6.8 0 Q -2.3 -1.3 0 -0.7 Q 2.3 -1.3 6.8 0 Q 0 0.7 -6.8 0 Z" fill="#B57E66" opacity="0.55" />
              <path d="M -7.5 0.2 Q -2.2 -0.3 0 0.2 Q 2.2 -0.3 7.5 0.2" stroke="#15110E" stroke-width="1.25" fill="none" stroke-linecap="round" />
              <path d="M -3.3 2.9 Q 0 3.9 3.3 2.9" stroke="#8E5C42" stroke-width="1.0" fill="none" opacity="0.82" stroke-linecap="round" />
            </g>
            <g id="mouth_talk" transform="translate(-5.8 4.4)" opacity="0">
              <path d="M -8 -0.8 Q 0 -2.6 8 -0.8 Q 6 5.2 0 5.4 Q -6 5.2 -8 -0.8 Z" fill="#3D1C1C" stroke="#15110E" stroke-width="1.2" />
              <path d="M -6 -0.6 L 6 -0.6 L 5.2 1.6 L -5.2 1.6 Z" fill="#F2EFE8" />
              <path d="M -3.5 7.6 Q 0 8.8 3.5 7.6" stroke="#8E5C42" stroke-width="1.1" fill="none" opacity="0.85" />
            </g>
            <g id="mouth_tense" transform="translate(-5.8 4.2)" opacity="0">
              <path d="M -7.8 0.4 Q 0 -0.8 7.8 0.4" stroke="#15110E" stroke-width="1.5" fill="none" stroke-linecap="round" />
              <path d="M -3.5 3.1 Q 0 4.2 3.5 3.1" stroke="#8E5C42" stroke-width="1.05" fill="none" />
            </g>

            <!-- Curtain Hair Overlay -->
            <g id="hair_front">
              <path d="M -6 -80 C -19 -80 -31 -66 -30 -44 C -30 -34 -26 -26 -21 -23 L -20 -34 C -17 -28 -14 -29 -12 -36 L -12 -44 C -9 -43 -10 -52 -5 -66 Z" fill="url(#hair_g)" stroke="#15110E" stroke-width="1.5" stroke-linejoin="round" />
              <path d="M -6 -80 C 16 -81 37 -67 36 -42 C 36 -31 33 -22 28.5 -18 L 26.5 -30 L 22.5 -21 L 19.5 -33 C 16.5 -33 7 -41 2 -52 C -1 -57 -4 -63 -6 -67 Z" fill="url(#hair_g)" stroke="#15110E" stroke-width="1.5" stroke-linejoin="round" />
              <path d="M -21 -68 C -9 -76 14 -76 24 -64 C 14 -70 -8 -70 -21 -68 Z" fill="#A98B6F" filter="url(#cel_soft)" opacity="0.85" />
              <path d="M -21 -58 Q -18 -46 -19 -30 M 0 -66 Q 10 -50 11 -31 M 10 -65 Q 20 -47 21 -26 M 18 -60 Q 27 -45 27 -28" stroke="rgba(21,17,14,0.58)" stroke-width="0.8" fill="none" stroke-linecap="round" />
            </g>
          </g>

          <!-- Contoured R.P.D. Torso & Vest -->
          <g id="torso_gear">
            <path d="M -20 24 Q -43 26 -55 37 Q -48 78 -39 114 Q -36 146 -35 174 Q 0 181 35 174 Q 36 146 38 114 Q 42 78 44 37 Q 34 26 16 24 Q 0 35 -20 24 Z" fill="url(#navy_g)" stroke="#15110E" stroke-width="1.7" stroke-linejoin="round" />
            <path d="M 10 30 Q 28 29 42 38 Q 38 78 35 114 L 33 173 L 10 175 Z" fill="#162339" opacity="0.45" />
            <!-- Collar Lapels -->
            <path d="M -23 24 L -5 40 L 13 24 L 9 46 L -5 60 L -19 46 Z" fill="#171E2B" stroke="#15110E" stroke-width="1.3" />
            <path d="M -27 23 L -34 42 L -14 51 L -21 29 Z" fill="#294066" stroke="#15110E" stroke-width="1.4" />
            <path d="M 13 23 L 21 41 L 1 51 L 9 29 Z" fill="#203250" stroke="#15110E" stroke-width="1.4" />
            <!-- Tactical Vest -->
            <path d="M -44 36 Q -25 29 -18 42 L -6 56 L 6 56 L 18 42 Q 24 29 39 36 L 35 114 L 32 156 Q 0 163 -35 156 L -38 114 Z" fill="url(#vest_g)" stroke="#15110E" stroke-width="1.6" stroke-linejoin="round" />
            <path d="M 8 48 L 38 38 L 34 114 L 31 156 L 10 159 Z" fill="#181B22" opacity="0.45" />
            <rect x="-28" y="64" width="44" height="38" rx="3" fill="rgba(255,255,255,0.035)" stroke="rgba(21,17,14,0.68)" stroke-width="1.15" />
            <path d="M -24 40 L -24 154 M 10 40 L 10 154" stroke="#1C2027" stroke-width="4.2" />
            <rect x="-27" y="66" width="7" height="8" rx="1" fill="#464E5E" stroke="#15110E" stroke-width="0.95" />
            <rect x="7" y="66" width="7" height="8" rx="1" fill="#464E5E" stroke="#15110E" stroke-width="0.95" />
            <rect x="-31" y="44" width="9" height="14" rx="2" fill="#1C2026" stroke="#15110E" stroke-width="1.1" />
            <g transform="translate(-32 110)"><rect width="21" height="28" rx="2" fill="#232831" stroke="#15110E" stroke-width="1.35" /><polygon points="0,0 21,0 19,10 2,10" fill="#343B47" stroke="#15110E" stroke-width="1.15" /></g>
            <g transform="translate(1 110)"><rect width="21" height="28" rx="2" fill="#232831" stroke="#15110E" stroke-width="1.35" /><polygon points="0,0 21,0 19,10 2,10" fill="#2B303B" stroke="#15110E" stroke-width="1.15" /></g>
            <path d="M 15 52 L 22 55 L 20 65 L 15 69 L 10 65 L 8 55 Z" fill="#D8B34C" stroke="#15110E" stroke-width="1.15" />
            <path d="M -36 158 Q 0 165 35 158 L 35 172 Q 0 179 -36 172 Z" fill="#1C1F25" stroke="#15110E" stroke-width="1.6" />
            <rect x="-38" y="156" width="10" height="17" rx="1.5" fill="#282D36" stroke="#15110E" stroke-width="1.15" />
            <rect x="-26" y="156" width="10" height="17" rx="1.5" fill="#282D36" stroke="#15110E" stroke-width="1.15" />
            <rect x="6" y="156" width="10" height="17" rx="1.5" fill="#282D36" stroke="#15110E" stroke-width="1.15" />
            <rect x="17" y="156" width="10" height="17" rx="1.5" fill="#282D36" stroke="#15110E" stroke-width="1.15" />
            <rect x="-12" y="160" width="14" height="11" rx="2" fill="#C6A447" stroke="#15110E" stroke-width="1.1" />
            <!-- Rounded shoulder socket base behind near arm so lifting arm 45 deg never exposes gap -->
            <circle cx="-46" cy="43" r="14" fill="#1E3150" stroke="#15110E" stroke-width="1.4" />
          </g>

          <!-- Near Right Arm Bone Hierarchy: Shoulder (-48, 42) -> Elbow (-62, 115) -> Wrist (-65, 179) -->
          <g id="arm_r_up">
            <!-- Rounded overlapping shoulder cap -->
            <circle cx="-51" cy="43" r="15" fill="url(#navy_g)" />
            <path d="M -44 30 Q -68 38 -74 68 Q -77 94 -72 118 L -51 116 Q -49 84 -40 52 Q -38 35 -44 30 Z" fill="url(#navy_g)" stroke="#15110E" stroke-width="1.6" stroke-linejoin="round" />
            <g transform="translate(-62 62) scale(0.75)"><path d="M -11 -11 L 11 -11 L 10 4 L 0 13 L -10 4 Z" fill="#1E3254" stroke="#E0B64B" stroke-width="2.0" /></g>
            <!-- Nested Forearm + Elbow Pad + Hand + Handgun -->
            <g id="arm_r_lo">
              <!-- Compression forearm wrap (extended top overlap into elbow pad) -->
              <path d="M -72 108 L -51 108 Q -50 147 -58 179 L -74 177 Q -74 147 -72 108 Z" fill="url(#wrap_g)" stroke="#15110E" stroke-width="1.55" stroke-linejoin="round" />
              <path d="M -71 130 Q -62 134 -52 130 M -72 150 Q -63 154 -53 150" stroke="#9AA2AE" stroke-width="1.0" fill="none" />
              <!-- Charcoal elbow joint cap hides rotation seams seamlessly -->
              <ellipse cx="-62" cy="115" rx="12" ry="9.5" fill="#252932" stroke="#15110E" stroke-width="1.5" />
              <!-- Wrist + Gloved Hand + Handgun -->
              <g id="hand_r">
                <g id="pistol" transform="translate(-66 189) rotate(88)">
                  <rect x="-10" y="-12" width="44" height="10" rx="1.8" fill="#272B33" stroke="#15110E" stroke-width="1.5" />
                  <rect x="-9" y="-2" width="12" height="16" rx="1.8" fill="#1A1D22" stroke="#15110E" stroke-width="1.4" />
                  <!-- Muzzle Flash (pops during shot beats) -->
                  <g id="muzzle_flash" opacity="0" transform="translate(38 -7)">
                    <polygon points="0,0 26,-16 14,-3 34,0 14,4 24,18 0,2" fill="#FFF3B8" stroke="#FF8C24" stroke-width="2" />
                  </g>
                </g>
                <rect x="-73.5" y="175" width="15" height="5" rx="1" fill="#1A1D23" stroke="#15110E" stroke-width="1.3" />
                <path d="M -73.5 180 L -58.5 180 Q -55 187 -56 196 L -59 203 L -62 203 L -63 196 L -65 204 L -67.5 204 L -68 196 L -70 203 L -72.5 202 L -73 194 L -75 194 Q -77 188 -73.5 180 Z" fill="#2D323B" stroke="#15110E" stroke-width="1.45" />
                <rect x="-71" y="184" width="11" height="3.5" rx="1" fill="#3E4552" stroke="#15110E" stroke-width="0.8" />
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>

    <!-- Atmospheric Rain Layer Front -->
    <g id="rain_front" opacity="0.44" stroke="#CBE3F5" stroke-width="1.8" stroke-linecap="round">
      <line x1="250" y1="-40" x2="215" y2="110" />
      <line x1="610" y1="80" x2="575" y2="230" />
      <line x1="1040" y1="-20" x2="1005" y2="130" />
      <line x1="1410" y1="120" x2="1375" y2="270" />
      <line x1="1710" y1="20" x2="1675" y2="170" />
      <line x1="140" y1="620" x2="105" y2="770" />
      <line x1="890" y1="680" x2="855" y2="830" />
      <line x1="1580" y1="660" x2="1545" y2="810" />
    </g>

    <!-- Ejected Brass Shell Casings -->
    <g id="shell_1" opacity="0"><rect x="760" y="540" width="14" height="5" rx="1.5" fill="#E3B94B" stroke="#15110E" stroke-width="1" /></g>
    <g id="shell_2" opacity="0"><rect x="760" y="540" width="14" height="5" rx="1.5" fill="#E3B94B" stroke="#15110E" stroke-width="1" /></g>
  </g>

  <!-- ── Z-Layer 4: @Borninlore Style Graphic Overlays ── -->
  <!-- Top-right metallic location plaque -->
  <g id="ui_banner" transform="translate(1250 42)">
    <rect width="620" height="82" rx="10" fill="rgba(16,20,28,0.9)" stroke="#D8B34C" stroke-width="2.5" />
    <text x="26" y="34" fill="#D8B34C" font-size="16" font-weight="800" letter-spacing="1.5">RESIDENT EVIL 2 · DAY ONE</text>
    <text x="26" y="64" fill="#F4F1E8" font-size="24" font-weight="800" letter-spacing="0.6">RACCOON CITY · SEPT 29, 1998</text>
  </g>

  <!-- Comic Speech Bubble (pops during talking mouth swap) -->
  <g id="ui_bubble" transform="translate(1110 235)" opacity="0">
    <rect x="0" y="0" width="530" height="114" rx="18" fill="#FBF9F2" stroke="#15110E" stroke-width="4.5" />
    <polygon points="0,64 -48,88 18,90" fill="#FBF9F2" stroke="#15110E" stroke-width="4.5" stroke-linejoin="round" />
    <rect x="2" y="56" width="22" height="38" fill="#FBF9F2" />
    <text x="265" y="48" text-anchor="middle" fill="#15110E" font-size="27" font-weight="900" letter-spacing="0.5">STAY SHARP.</text>
    <text x="265" y="84" text-anchor="middle" fill="#3B404A" font-size="21" font-weight="800">SOMETHING IS MOVING OUT THERE.</text>
  </g>

  <!-- Rubber Stamp Slam ("FIRST SHIFT · CONFIRMED") -->
  <g id="ui_stamp" transform="translate(1420 620) rotate(-10)" opacity="0">
    <rect x="-210" y="-44" width="420" height="88" rx="8" fill="rgba(210,36,36,0.12)" stroke="#D62828" stroke-width="7" />
    <text x="0" y="13" text-anchor="middle" fill="#D62828" font-size="40" font-weight="900" letter-spacing="2">HIGH MARKS</text>
  </g>
</svg>
</div>
<div id="hud">Click or press Space to play · Arrow Left/Right to scrub · 10.0s GSAP SVG Rig Preview</div>

<script>${gsapMin}</script>
<script>
(function () {
  const DUR = 10.0;
  const FPS = 24;
  window.VIDEO = { width: 1920, height: 1080, fps: FPS, duration: DUR };

  if (location.search.includes('render') || navigator.webdriver) {
    document.body.classList.add('render-mode');
  }

  // ── Explicit svgOrigin bone pivots per svg-character-animation SKILL.md ──
  gsap.set('#cam_world', { svgOrigin: '960 540' });
  gsap.set('#pelvis', { svgOrigin: '0 172' });
  gsap.set('#torso_group', { svgOrigin: '-4 166' });
  gsap.set('#head_group', { svgOrigin: '-2 24' });
  gsap.set('#brows', { svgOrigin: '-2 -36' });
  gsap.set('#arm_r_up', { svgOrigin: '-50 40' });
  gsap.set('#arm_r_lo', { svgOrigin: '-62 115' });
  gsap.set('#hand_r', { svgOrigin: '-66 179' });
  gsap.set('#pistol', { svgOrigin: '-66 190' });
  gsap.set('#arm_l_up', { svgOrigin: '38 40' });
  gsap.set('#arm_l_lo', { svgOrigin: '47 114' });
  gsap.set('#leg_r_thigh', { svgOrigin: '-22 172' });
  gsap.set('#leg_r_shin', { svgOrigin: '-24 274' });
  gsap.set('#leg_l_thigh', { svgOrigin: '20 172' });
  gsap.set('#leg_l_shin', { svgOrigin: '30 274' });
  gsap.set('#ui_bubble', { svgOrigin: '0 74' });
  gsap.set('#ui_stamp', { svgOrigin: '1420 620' });

  // Paused master timeline driven deterministically by time/progress
  const tl = gsap.timeline({ paused: true });

  // Initial off-left walk-in stance
  tl.set('#actor_pos', { x: 520, y: 365, scale: 1.65 }, 0);
  tl.set('#cam_world', { scale: 1.04, x: 0, y: 0 }, 0);
  tl.set('#arm_l_up', { rotation: -6 }, 0);
  tl.set('#arm_r_up', { rotation: 6 }, 0);

  // Looping rain & breathing background tracks across full 10s
  tl.to('#rain_layer', { y: 420, x: -95, duration: 1.6, repeat: 6, ease: 'none' }, 0);
  tl.to('#rain_front', { y: 560, x: -125, duration: 1.1, repeat: 9, ease: 'none' }, 0);
  tl.to('#mid_cruiser', { x: 1290, duration: 10.0, ease: 'power1.inOut' }, 0);

  // ── BEAT 1 (0.00 - 2.30s): Composed Tactical Walk-In + Location Banner ──
  tl.from('#ui_banner', { x: 80, opacity: 0, duration: 0.45, ease: 'power2.out' }, 0.15);
  tl.to('#actor_pos', { x: 880, duration: 2.1, ease: 'power1.out' }, 0.0);
  tl.to('#cam_world', { scale: 1.09, x: -45, duration: 2.5, ease: 'power1.inOut' }, 0.0);

  // Distance-synced moderate 3-step walk cycle (grounded subtle pivots)
  const stepTimes = [0.0, 0.55, 1.10, 1.65];
  stepTimes.forEach((st, idx) => {
    const dir = idx % 2 === 0 ? 1 : -1;
    tl.to('#leg_r_thigh', { rotation: dir * 14, duration: 0.27, ease: 'sine.inOut' }, st)
      .to('#leg_r_shin', { rotation: dir > 0 ? -18 : 4, duration: 0.27, ease: 'sine.inOut' }, st)
      .to('#leg_l_thigh', { rotation: -dir * 14, duration: 0.27, ease: 'sine.inOut' }, st)
      .to('#leg_l_shin', { rotation: dir < 0 ? -18 : 4, duration: 0.27, ease: 'sine.inOut' }, st)
      .to('#arm_r_up', { rotation: -dir * 10, duration: 0.27, ease: 'sine.inOut' }, st)
      .to('#arm_r_lo', { rotation: dir < 0 ? 14 : 6, duration: 0.27, ease: 'sine.inOut' }, st)
      .to('#arm_l_up', { rotation: dir * 9, duration: 0.27, ease: 'sine.inOut' }, st)
      .to('#pelvis', { y: -4, duration: 0.14, yoyo: true, repeat: 1, ease: 'sine.inOut' }, st);
  });

  // Settle neatly onto planted ground stance at t = 2.15s
  tl.to(['#leg_r_thigh', '#leg_r_shin', '#leg_l_thigh', '#leg_l_shin', '#arm_r_up', '#arm_r_lo', '#arm_l_up'], {
    rotation: 0, duration: 0.35, ease: 'power2.out'
  }, 2.05);

  // Subtle head scan & eye gaze shift during pose hold (2.2s - 3.6s)
  tl.to('#head_group', { rotation: 4, duration: 0.45, ease: 'power2.inOut' }, 2.2)
    .to('#iris_pair', { x: 2.2, duration: 0.22, ease: 'power2.out' }, 2.3)
    .to('#head_group', { rotation: -5, duration: 0.55, ease: 'power2.inOut' }, 2.85)
    .to('#iris_pair', { x: -2.0, duration: 0.25, ease: 'power2.out' }, 2.95);

  // Crisp discrete blink at t = 2.75s
  tl.set('#eye_open', { opacity: 0 }, 2.72).set('#eye_blink', { opacity: 1 }, 2.72)
    .set('#eye_blink', { opacity: 0 }, 2.84).set('#eye_open', { opacity: 1 }, 2.84);

  // ── BEAT 2 (3.50 - 6.80s): Waist-Up Push-In + Speech Bubble + Aim Draw ──
  tl.to('#cam_world', { scale: 1.56, x: 40, y: 120, duration: 0.9, ease: 'power2.inOut' }, 3.45);
  tl.to('#ui_banner', { opacity: 0, duration: 0.35 }, 3.5);

  // Alert gaze lock + squinted focus
  tl.to('#iris_pair', { x: -1.8, y: 0, duration: 0.2 }, 3.8);
  tl.to('#brows', { y: 2.2, rotation: -3, duration: 0.25 }, 3.9);
  tl.set('#eye_open', { opacity: 0 }, 4.05).set('#eye_squint', { opacity: 1 }, 4.05);

  // Speech bubble pop + realistic 2-state teeth talk swaps ("STAY SHARP. SOMETHING IS MOVING OUT THERE.")
  tl.to('#ui_bubble', { opacity: 1, scale: 1, duration: 0.24, ease: 'back.out(1.7)' }, 4.15);
  const talkBeats = [4.20, 4.46, 4.72, 5.04, 5.30, 5.56];
  talkBeats.forEach((tb) => {
    tl.set('#mouth_stoic', { opacity: 0 }, tb).set('#mouth_talk', { opacity: 1 }, tb)
      .set('#mouth_talk', { opacity: 0 }, tb + 0.14).set('#mouth_stoic', { opacity: 1 }, tb + 0.14);
  });

  // Smooth anatomical pistol draw: right shoulder rotates forward (+38), elbow bends up (+46), wrist aligns barrel horizontally
  // Far left arm counterbalances slightly outward/back (-9 deg) so it stays visibly framed beside torso!
  tl.to('#torso_group', { rotation: -4, duration: 0.5, ease: 'power2.out' }, 4.65)
    .to('#head_group', { rotation: -6, duration: 0.45, ease: 'power2.out' }, 4.65)
    .to('#arm_r_up', { rotation: 36, duration: 0.45, ease: 'power2.out' }, 4.7)
    .to('#arm_r_lo', { rotation: 46, duration: 0.45, ease: 'power2.out' }, 4.72)
    .to('#hand_r', { rotation: 8, duration: 0.4, ease: 'power2.out' }, 4.75)
    .to('#pistol', { rotation: 90, duration: 0.4, ease: 'power2.out' }, 4.75)
    .to('#arm_l_up', { rotation: -10, duration: 0.45, ease: 'power2.out' }, 4.75)
    .to('#arm_l_lo', { rotation: 10, duration: 0.45, ease: 'power2.out' }, 4.75);

  // Bubble dismiss + intense pose hold
  tl.to('#ui_bubble', { opacity: 0, duration: 0.25 }, 6.35);
  tl.set('#mouth_stoic', { opacity: 0 }, 6.4).set('#mouth_tense', { opacity: 1 }, 6.4);

  // Subtle continuous breathing during aim hold
  tl.to('#torso_group', { y: -1.8, duration: 0.75, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 5.3);

  // ── BEAT 3 (6.80 - 10.00s): Double Shot Recoil + Ejected Casings + HIGH MARKS Stamp ──
  const fireShot = (ft, shellId) => {
    tl.set('#muzzle_flash', { opacity: 1 }, ft).set('#muzzle_flash', { opacity: 0 }, ft + 0.09);
    // Crisp recoil kick & fast recovery
    tl.to('#arm_r_up', { rotation: 44, duration: 0.07, ease: 'power3.out' }, ft)
      .to('#arm_r_lo', { rotation: 54, duration: 0.07, ease: 'power3.out' }, ft)
      .to('#head_group', { rotation: -3, duration: 0.07 }, ft)
      .to('#cam_world', { x: 48, y: 114, duration: 0.06 }, ft)
      .to('#arm_r_up', { rotation: 36, duration: 0.22, ease: 'power2.out' }, ft + 0.08)
      .to('#arm_r_lo', { rotation: 46, duration: 0.22, ease: 'power2.out' }, ft + 0.08)
      .to('#head_group', { rotation: -6, duration: 0.22, ease: 'power2.out' }, ft + 0.08)
      .to('#cam_world', { x: 40, y: 120, duration: 0.18, ease: 'power2.out' }, ft + 0.07);
    // Brass shell arc
    tl.set(shellId, { opacity: 1, x: 0, y: 0, rotation: 0 }, ft)
      .to(shellId, { x: 110, y: -90, rotation: 210, duration: 0.25, ease: 'power1.out' }, ft)
      .to(shellId, { x: 195, y: 140, rotation: 490, opacity: 0, duration: 0.45, ease: 'power2.in' }, ft + 0.25);
  };

  fireShot(7.05, '#shell_1');
  fireShot(7.85, '#shell_2');

  // Slam "HIGH MARKS" stamp onto frame at 8.55s with camera impact shake & final stoic hold
  tl.set('#mouth_tense', { opacity: 0 }, 8.6).set('#mouth_stoic', { opacity: 1 }, 8.6);
  tl.fromTo('#ui_stamp',
    { opacity: 0, scale: 1.9 },
    { opacity: 1, scale: 1.0, duration: 0.18, ease: 'power3.in' },
    8.55
  );
  tl.to('#cam_world', { y: 132, x: 34, duration: 0.05 }, 8.72)
    .to('#cam_world', { y: 116, x: 44, duration: 0.06 }, 8.77)
    .to('#cam_world', { y: 120, x: 40, duration: 0.12, ease: 'power2.out' }, 8.83);

  // Relax arms slightly after final shot into confident hold (9.1 - 10.0s)
  tl.to('#arm_r_up', { rotation: 22, duration: 0.45, ease: 'power2.inOut' }, 9.05)
    .to('#arm_r_lo', { rotation: 26, duration: 0.45, ease: 'power2.inOut' }, 9.05)
    .to('#arm_l_up', { rotation: 0, duration: 0.45, ease: 'power2.inOut' }, 9.05)
    .to('#arm_l_lo', { rotation: 0, duration: 0.45, ease: 'power2.inOut' }, 9.05)
    .to('#pistol', { rotation: 88, duration: 0.45, ease: 'power2.inOut' }, 9.05)
    .to('#brows', { y: 0, rotation: 0, duration: 0.4 }, 9.15)
    .set('#eye_squint', { opacity: 0 }, 9.2).set('#eye_open', { opacity: 1 }, 9.2);

  // Deterministic frame control (Remotion / HyperFrames compatible)
  window.__timeline = tl;
  window.seek = (t) => {
    tl.time(Math.max(0, Math.min(DUR - 1e-4, t)), false);
  };
  window.renderAt = async (t) => {
    window.seek(t);
  };
  window.__ready = true;

  // Interactive browser preview controls when opened manually
  if (!location.search.includes('render') && !navigator.webdriver) {
    let playing = false, pt = 0, t0 = 0;
    const hud = document.getElementById('hud');
    const toggle = () => {
      playing = !playing;
      if (playing) t0 = performance.now() - pt * 1000;
      else pt = (performance.now() - t0) / 1000;
    };
    const step = (dt) => {
      playing = false;
      pt = Math.max(0, Math.min(DUR - 1 / FPS, pt + dt));
      window.seek(pt);
      hud.textContent = pt.toFixed(2) + ' s (paused)';
    };
    document.addEventListener('click', toggle);
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Space') { e.preventDefault(); toggle(); }
      if (e.code === 'ArrowRight') step(e.shiftKey ? 0.5 : 1 / FPS);
      if (e.code === 'ArrowLeft') step(e.shiftKey ? -0.5 : -1 / FPS);
    });
    window.seek(0);
    const loop = () => {
      if (playing) {
        pt = ((performance.now() - t0) / 1000) % DUR;
        window.seek(pt);
        hud.textContent = pt.toFixed(2) + ' / ' + DUR.toFixed(1) + ' s (click to pause)';
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
})();
</script>
</body>
</html>`;

writeFileSync('build/leon-borninlore-gsap.html', html, 'utf8');
console.log('built build/leon-borninlore-gsap.html (' + (Buffer.byteLength(html) / 1024).toFixed(0) + ' KB)');
