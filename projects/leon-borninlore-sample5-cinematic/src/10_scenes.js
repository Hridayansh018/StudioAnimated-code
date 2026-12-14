// 30s Resident Evil 2 Remake Leon S. Kennedy — Native Sample 5 Rigged Scenes (Limbs, Body & Face)
function calcBlink(t, phase = 0) {
  const u = (t + phase) % 2.8;
  if (u < 0.07) return u / 0.07;
  if (u < 0.14) return 1 - (u - 0.07) / 0.07;
  return 0;
}

function calcTalk(t, tStart, dur = 1.4) {
  if (t < tStart || t > tStart + dur) return 0;
  const u = (t - tStart) / dur;
  return Math.max(0, Math.sin((t - tStart) * 28) * 0.5 + 0.5) * Math.sin(u * Math.PI);
}

function addLeonScenes() {
  const C = B.cues;

  // SHOT 1 (0.0 -> 5.0s): R.P.D. Shooting Range
  shot('range', 0.0, 5.0,
    () => ({}),
    (g, lt, t) => {
      const raise = E.out3(seg(lt, 0.1, 0.95));
      const lower = E.io2(seg(lt, 3.4, 4.4));
      let rec = 0;
      [C.range_shot1, C.range_shot2].forEach(ts => {
        if (t > ts && t < ts + 0.42) {
          const dt = t - ts;
          rec += Math.exp(-dt * 13) * Math.sin(dt * 36);
        }
      });

      const shAngle = -9 * (1 - raise) + 6 * lower + rec * 5.0;
      const elAngle = 11 * (1 - raise) - 5 * lower + rec * 7.5;

      const muz = drawSample5AnimatedScene(g, 1, {
        zoom: 1.01 + 0.045 * E.io2(seg(lt, 0, 5.0)),
        panX: -14 * seg(lt, 0, 5.0),
        camShakeX: rec * 6, camShakeY: -Math.abs(rec) * 3,
        bodyTilt: rec * 1.4 + Math.sin(lt * 2.2) * 0.5,
        breathe: Math.sin(lt * 2.8),
        headAngle: -2 * (1 - raise) + 3 * lower + rec * 2.5 + Math.sin(lt * 1.5) * 1.2,
        blink: calcBlink(t, 0.4),
        talk: calcTalk(t, C.range_bubble, 1.5),
        shAngle, elAngle,
        muzzleLocal: [915, 738],
      });

      if (muz) {
        muzzleBurst(g, t, C.range_shot1, muz.x, muz.y, -1, true);
        muzzleBurst(g, t, C.range_shot2, muz.x, muz.y, -1, true);
      }

      speechBubble(g, t, C.range_bubble, 4.85, 1080, 68, 560, 118,
        ['First day on the force...', 'better keep my aim sharp.'],
        1775, 415);
    },
    {}
  );

  // SHOT 2 (5.0 -> 10.0s): Rainy Raccoon City Gates (Night)
  shot('rainy_gates', 5.0, 10.0,
    () => ({}),
    (g, lt, t) => {
      const sway = Math.sin(lt * 2.0);
      const bobY = Math.sin(lt * 3.6) * 5;
      const shAngle = sway * 5.0;
      const elAngle = Math.sin(lt * 2.0 + 0.6) * 8.0;

      drawSample5AnimatedScene(g, 2, {
        zoom: 1.02 + 0.045 * E.out2(seg(lt, 0, 5.0)),
        panX: 12 - 24 * seg(lt, 0, 5.0),
        bodyTilt: sway * 1.1,
        breathe: Math.sin(lt * 3.0),
        bobY,
        headAngle: Math.sin(lt * 1.6) * 4.5,
        blink: calcBlink(t, 1.0),
        talk: calcTalk(t, C.city_bubble, 1.6),
        shAngle, elAngle,
        backAngle: -sway * 4.0,
      });

      rainOverlay(g, t, 115, 0.44);
      const ltFlash = (t > C.lightning1 && t < C.lightning1 + 0.36)
        ? Math.sin(((t - C.lightning1) / 0.36) * Math.PI) * (Math.abs(Math.sin(t * 55)) > 0.35 ? 0.55 : 0.15)
        : 0;
      if (ltFlash > 0) {
        g.save(); g.fillStyle = `rgba(210,230,255,${ltFlash.toFixed(3)})`; g.fillRect(0, 0, W, H); g.restore();
      }
      const siren = 0.5 + 0.5 * Math.sin(t * 8.0);
      pulseLight(g, 1460, 680, 320, siren > 0.5 ? 'rgba(255,50,60,' : 'rgba(60,130,255,', 0.24);
      pulseLight(g, 990 + elAngle * 8, 890 + elAngle * 6, 360, 'rgba(255,235,175,', 0.14);

      speechBubble(g, t, C.city_bubble, 9.8, 820, 140, 650, 126,
        ['Where is everybody?', 'Why is the whole city dead silent?'],
        640, 310);
    },
    { in: { type: 'dip', dur: 0.45, color: '#06080d' } }
  );

  // SHOT 3 (10.0 -> 15.0s): R.P.D. Main Hall Discovery
  shot('main_hall', 10.0, 15.0,
    () => ({}),
    (g, lt, t) => {
      const readPhase = Math.sin(lt * 1.8);
      const alertUp = E.io2(seg(lt, 1.8, 2.7)) - 0.4 * E.io2(seg(lt, 3.6, 4.6));

      drawSample5AnimatedScene(g, 3, {
        zoom: 1.02 + 0.045 * E.io2(seg(lt, 0, 5.0)),
        panX: -16 + 22 * seg(lt, 0, 5.0),
        bodyTilt: Math.sin(lt * 1.4) * 0.7 - alertUp * 1.2,
        breathe: Math.sin(lt * 2.5),
        headAngle: 2.5 * readPhase - alertUp * 5.0,
        blink: calcBlink(t, 1.5),
        talk: calcTalk(t, C.hall_bubble, 1.6),
        shAngle: readPhase * 2.5 + alertUp * 2.8,
        elAngle: Math.cos(lt * 1.8) * 4.5 + alertUp * 3.8,
      });

      const flicker = 0.16 + 0.06 * Math.sin(t * 17.3) + 0.04 * Math.cos(t * 31.1);
      pulseLight(g, 520, 665, 420, 'rgba(255,205,115,', flicker);
      floatingMotes(g, t, 44, '#ebd7a7', H, true);

      speechBubble(g, t, C.hall_bubble, 14.8, 270, 170, 670, 126,
        ["Marvin said the West Wing isn't safe...", 'I need to find a way out.'],
        1095, 355);
    },
    { in: { type: 'dissolve', dur: 0.5 } }
  );

  // SHOT 4 (15.0 -> 20.0s): Dark West Corridor Ambush
  shot('west_corridor', 15.0, 20.0,
    () => ({}),
    (g, lt, t) => {
      const tense = seg(lt, 1.2, 4.5);
      const snapUp = E.out3(seg(lt, 1.25, 1.85));
      const sx = tense * Math.sin(t * 36) * 2.2;
      const sy = tense * Math.cos(t * 29) * 1.8;

      const shAngle = 1.5 * (1 - snapUp) - 4.2 * snapUp + Math.sin(lt * 3.6) * 1.0;
      const elAngle = -4.2 * snapUp + Math.cos(lt * 3.6) * 1.2;

      drawSample5AnimatedScene(g, 4, {
        zoom: 1.02 + 0.055 * E.in2(seg(lt, 0, 5.0)),
        panX: -12 * seg(lt, 0, 5.0),
        camShakeX: sx, camShakeY: sy,
        bodyTilt: -snapUp * 1.6 + Math.sin(lt * 3.8) * 0.6,
        breathe: Math.sin(lt * 4.6) * 1.4,
        headAngle: -snapUp * 4.8 + Math.sin(lt * 2.2) * 1.4,
        blink: calcBlink(t, 0.2),
        talk: calcTalk(t, C.corridor_bubble, 1.5),
        shAngle, elAngle,
      });

      const strobe = Math.pow(0.5 + 0.5 * Math.sin(t * 5.6), 2.2) * 0.34;
      pulseLight(g, 1480, 190, 680, 'rgba(235,35,45,', strobe);
      floatingMotes(g, t, 36, '#d48a8a', H, false);

      speechBubble(g, t, C.corridor_bubble, 19.8, 880, 74, 590, 122,
        ['Watch the ceiling...', 'One wrong step and it hears us.'],
        815, 290);
    },
    { in: { type: 'dip', dur: 0.4, color: '#0a0406' } }
  );

  // SHOT 5 (20.0 -> 25.5s): Garage Horde Climax Stand
  shot('climax_stand', 20.0, 25.5,
    () => ({}),
    (g, lt, t) => {
      const shots = [C.climax_shot1, C.climax_shot2, C.climax_shot3];
      let rec = 0;
      shots.forEach(ts => {
        if (t > ts && t < ts + 0.42) {
          const dt = t - ts;
          rec += Math.exp(-dt * 12) * Math.sin(dt * 38);
        }
      });

      const muz = drawSample5AnimatedScene(g, 5, {
        zoom: 1.02 + 0.05 * E.out2(seg(lt, 0, 5.5)),
        panX: 10 * seg(lt, 0, 5.5),
        camShakeX: rec * 8, camShakeY: -Math.abs(rec) * 4,
        bodyTilt: rec * 1.8 + Math.sin(lt * 3.0) * 0.8,
        breathe: Math.sin(lt * 4.6) * 1.4,
        headAngle: rec * 3.5 - 1.2,
        blink: calcBlink(t, 0.9),
        talk: calcTalk(t, C.climax_bubble, 1.4),
        shAngle: rec * 5.0 + Math.sin(lt * 2.5) * 1.2,
        elAngle: rec * 7.0,
        muzzleLocal: [350, 498],
      });

      if (muz) {
        shots.forEach(ts => muzzleBurst(g, t, ts, muz.x, muz.y, -1, true));
      }

      pulseLight(g, 240, 600, 560, 'rgba(255,140,45,', 0.18 + 0.09 * Math.sin(t * 14));
      floatingMotes(g, t, 52, '#ffb866', H, true);

      speechBubble(g, t, C.climax_bubble, 25.3, 480, 100, 660, 126,
        ["I didn't sign up for this...", "but I'm getting out alive!"],
        1225, 275);
    },
    { in: { type: 'dissolve', dur: 0.4 } }
  );

  // SHOT 6 (25.5 -> 30.0s): Dawn Horizon Outro + Title Reveal
  shot('dawn_outro', 25.5, 30.0,
    () => ({}),
    (g, lt, t) => {
      const calm = E.out3(seg(lt, 0.2, 2.4));
      drawSample5AnimatedScene(g, 6, {
        zoom: 1.01 + 0.035 * E.out3(seg(lt, 0, 4.5)),
        panX: -12 * seg(lt, 0, 4.5),
        bodyTilt: -1.0 * calm + Math.sin(lt * 1.5) * 0.5,
        breathe: Math.sin(lt * 2.0),
        headAngle: -4.2 * calm + Math.sin(lt * 1.0) * 0.8,
        blink: calcBlink(t, 1.8),
        shAngle: 3.5 * calm,
        elAngle: 4.5 * calm,
        backAngle: 2.5 * calm,
      });

      pulseLight(g, 1580, 890, 520, 'rgba(255,215,120,', 0.22 + 0.05 * Math.sin(t * 2.2));
      floatingMotes(g, t, 32, '#ffe5a8', H, true);

      const tc = seg(t, C.title_card, C.title_card + 0.7);
      if (tc > 0.01) {
        const a = E.out3(tc);
        g.save();
        g.globalAlpha = a;
        const tx = 1360, ty = 320;
        g.fillStyle = 'rgba(14, 19, 28, 0.68)';
        g.strokeStyle = 'rgba(235, 190, 85, 0.8)';
        g.lineWidth = 2.5;
        g.beginPath();
        g.roundRect(tx - 330, ty - 88, 660, 196, 16);
        g.fill();
        g.stroke();

        g.fillStyle = '#f5f7fa';
        g.font = '800 42px "Segoe UI", Arial, sans-serif';
        g.textAlign = 'center';
        g.fillText('LEON S. KENNEDY', tx, ty - 22);

        g.fillStyle = '#ebbd28';
        g.font = '700 22px "Segoe UI", Arial, sans-serif';
        g.fillText('R.P.D. ROOKIE — RESIDENT EVIL 2 REMAKE', tx, ty + 24);

        g.fillStyle = '#b9c7dc';
        g.font = '500 18px "Segoe UI", Arial, sans-serif';
        g.fillText('@Borninlore Style  •  Sample 5 Rigged Motion (30s)', tx, ty + 68);
        g.restore();
      }
    },
    { in: { type: 'dip', dur: 0.55, color: '#0c0f14' } }
  );
}
addLeonScenes();
