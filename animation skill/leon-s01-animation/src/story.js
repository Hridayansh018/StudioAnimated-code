// Leon S01 Preview ("Prologue: Day Zero", 67.76s) — 3D Cel-Shaded WebGL Storyboard & World.
// Global time t drives every actor/prop; shot cameras run on shot-local time.
import {
  THREE, toon, glowMat, outline, mesh, sunlight, skyGradient, scatter, tree, rock, cloud, grass,
  keys, seg, ease, lerp, clamp, wobble, title
} from './kit.js';
import {
  cel, flat, glowBasic, ink, M,
  makeLeon, makeHandPistol, makeFlashlight,
  makePoliceCruiser, makeSpainChurch, makeCribAndMobile, makeVendingMachine, makePottedPlant, makeAlarmClock,
} from './leon-cast.js';

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshBasicMaterial({ map: tx });
}

function makeParticleGroup(seed, count, box, col = '#ff8b33', size = 0.05) {
  const g = new THREE.Group();
  const mat = glowMat(col, 1.8);
  const geo = new THREE.OctahedronGeometry(size, 0);
  const items = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, mat);
    const rx = (Math.sin(i * 127.1 + seed) * 43758.5453) % 1;
    const rz = (Math.sin(i * 311.7 + seed) * 43758.5453) % 1;
    const x0 = lerp(box[0], box[1], Math.abs(rx));
    const z0 = lerp(box[4], box[5], Math.abs(rz));
    g.add(m);
    items.push({ m, x0, z0, ph: i * 0.67, sp: 0.55 + (i % 5) * 0.16 });
  }
  g.update = (t) => {
    for (const it of items) {
      const u = (t * it.sp + it.ph) % 1;
      it.m.position.set(it.x0 + Math.sin(t * 2 + it.ph) * 0.25, lerp(box[2], box[3], u), it.z0);
      it.m.scale.setScalar(Math.sin(Math.PI * u) * 1.15);
    }
  };
  return g;
}

export function buildStory(stage, B) {
  const cue = B.cues;

  const cast = {
    rookie: () => {
      const l = makeLeon('rookie_1998');
      const fl = makeFlashlight(); fl.position.set(0, -0.02, 0.02);
      l.arm.R.grip.add(fl);
      return { l, fl };
    },
    agent: () => {
      const l = makeLeon('agent_2004');
      const gun = makeHandPistol(); gun.position.set(0, -0.02, 0.02);
      l.arm.R.grip.add(gun);
      return { l, gun };
    },
    veteran: () => makeLeon('veteran_2026'),
    kid: () => makeLeon('kid'),
    cadet: () => makeLeon('cadet'),
    clock: () => makeAlarmClock(),
  };

  // ==================== SET 1: Burning Raccoon City Street (Shot 1: 0.00 - 7.34s) ====================
  const s1Scene = new THREE.Scene();
  skyGradient(s1Scene, [[0, '#0c1322'], [0.55, '#2b1924'], [1, '#a83c24']]);
  s1Scene.fog = new THREE.Fog('#2d1820', 12, 42);
  sunlight(s1Scene, { sun: '#ff9652', sky: '#587cb0', ground: '#24181c', intensity: 2.3, ambient: 1.25, dir: [-5, 7, 5], area: 14 });
  s1Scene.add(M(new THREE.PlaneGeometry(80, 36), toon('#1d2028', 3), { rot: [-Math.PI / 2, 0, 0] }));
  s1Scene.add(M(new THREE.PlaneGeometry(70, 3.6), toon('#262a34', 3), { pos: [0, 0.01, 0], rot: [-Math.PI / 2, 0, 0] }));
  // Dashed yellow road stripes
  for (let i = -8; i <= 8; i++) {
    s1Scene.add(M(new THREE.PlaneGeometry(1.4, 0.14), flat('#d9a838'), { pos: [i * 3.2, 0.018, 0], rot: [-Math.PI / 2, 0, 0], shadow: false }));
  }
  // City silhouette buildings & burning RPD car
  for (let i = -5; i <= 5; i++) {
    const h = 4 + ((i * 7 + 13) % 5) * 1.4;
    s1Scene.add(ink(M(new THREE.BoxGeometry(3.2, h, 3.0), cel('#1a1f2b'), { pos: [i * 4.4, h / 2, -5.8] }), 0.02));
    if (i % 2 === 0) s1Scene.add(M(new THREE.PlaneGeometry(0.9, 1.1), glowBasic('#ff7c32', 1.5), { pos: [i * 4.4, h * 0.55, -4.28], shadow: false }));
  }
  const cruiser = makePoliceCruiser(); cruiser.position.set(2.4, 0, -2.1); cruiser.rotation.y = -0.35; s1Scene.add(cruiser);
  const s1Embers = makeParticleGroup(11, 50, [-8, 10, 0.2, 5.2, -5, 3], '#ff7a2e', 0.055); s1Scene.add(s1Embers);
  const rookie = cast.rookie(); s1Scene.add(rookie.l.root);

  // ==================== SET 2: Rural Spanish Church Trail (Shot 2: 7.34 - 14.68s) ====================
  const s2Scene = new THREE.Scene();
  skyGradient(s2Scene, [[0, '#54687d'], [0.6, '#9cb0c2'], [1, '#d9cdb8']]);
  s2Scene.fog = new THREE.Fog('#9daeb8', 11, 40);
  sunlight(s2Scene, { sun: '#ffe8c6', sky: '#bad2e8', ground: '#4e583e', intensity: 2.5, ambient: 1.35, dir: [6, 9, 4], area: 14 });
  s2Scene.add(M(new THREE.CircleGeometry(55, 40), toon('#5a6b48', 3), { rot: [-Math.PI / 2, 0, 0] }));
  s2Scene.add(M(new THREE.PlaneGeometry(36, 2.2), toon('#8a7254', 3), { pos: [0, 0.01, 0.2], rot: [-Math.PI / 2, 0, 0] }));
  const church = makeSpainChurch(); church.position.set(6.5, 0, -4.6); church.rotation.y = -0.5; s2Scene.add(church);
  s2Scene.add(scatter(22, 20, r => tree(r, { h: 2.4, leaf: '#455936' }), [-16, 16], [-12, -4]));
  const s2Grass = grass(23, 2400, [-12, 12], [-6, 6], ['#52693c', '#69804b', '#415530']); s2Scene.add(s2Grass);
  const agent = cast.agent(); s2Scene.add(agent.l.root);

  // ==================== SET 3: 2026 Shattered Raccoon Ruins (Shot 3: 14.68 - 19.94s) ====================
  const s3Scene = new THREE.Scene();
  skyGradient(s3Scene, [[0, '#2a161b'], [0.55, '#8a3e28'], [1, '#e89948']]);
  s3Scene.fog = new THREE.Fog('#753624', 9, 36);
  sunlight(s3Scene, { sun: '#ffb469', sky: '#7a5256', ground: '#2a1e1d', intensity: 2.4, ambient: 1.2, dir: [3, 4, -8], area: 12 });
  s3Scene.add(M(new THREE.CircleGeometry(45, 36), toon('#383234', 3), { rot: [-Math.PI / 2, 0, 0] }));
  s3Scene.add(scatter(33, 18, r => rock(r, { size: lerp(0.35, 1.1, r()), color: '#4c4648' }), [-10, 10], [-10, 5], (x, z) => Math.abs(x) < 1.3 && Math.abs(z) < 1.3));
  for (const [x, z, h, rz] of [[-3.5, -3.5, 4.2, 0.14], [3.8, -4.2, 3.6, -0.18], [-5.2, -1.5, 2.8, 0.28]]) {
    s3Scene.add(ink(M(new THREE.BoxGeometry(1.1, h, 1.1), cel('#3c393d'), { pos: [x, h / 2, z], rot: [0, 0.3, rz] }), 0.02));
  }
  const s3Ash = makeParticleGroup(35, 48, [-6, 6, 0.1, 4.5, -5, 4], '#ffaa66', 0.038); s3Scene.add(s3Ash);
  // Torn "DAY 1" calendar page fluttering in ruins
  const dayPage = new THREE.Mesh(
    new THREE.PlaneGeometry(0.45, 0.56),
    canvasTex(256, 320, (g) => {
      g.fillStyle = '#f5eedc'; g.fillRect(0, 0, 256, 320);
      g.fillStyle = '#c42b2b'; g.fillRect(0, 0, 256, 74);
      g.fillStyle = '#fff'; g.font = 'bold 42px sans-serif'; g.textAlign = 'center'; g.fillText('DAY', 128, 52);
      g.fillStyle = '#181818'; g.font = 'bold 148px serif'; g.fillText('1', 128, 232);
    })
  );
  dayPage.position.set(1.1, 0.65, -0.3); s3Scene.add(dayPage);
  const vet = cast.veteran(); s3Scene.add(vet.root);

  // ==================== SET 4: Bright Nursery Room (Shot 4: 19.94 - 25.42s) ====================
  const s4Scene = new THREE.Scene();
  skyGradient(s4Scene, [[0, '#fff7e6'], [1, '#e8dbc6']]);
  sunlight(s4Scene, { sun: '#fff4da', sky: '#d8e8ff', ground: '#b89674', intensity: 2.3, ambient: 1.5, dir: [-5, 8, 6], area: 10 });
  s4Scene.add(M(new THREE.PlaneGeometry(18, 18), toon('#d4b48c', 3), { rot: [-Math.PI / 2, 0, 0] }));
  s4Scene.add(M(new THREE.PlaneGeometry(14, 7), toon('#f2e6cf', 3), { pos: [0, 3.5, -3.5] }));
  s4Scene.add(M(new THREE.PlaneGeometry(2.6, 2.8), glowBasic('#d6f0ff', 1.15), { pos: [-2.8, 2.6, -3.45], shadow: false }));
  const crib = makeCribAndMobile(); s4Scene.add(crib);
  const baby = cast.kid();
  baby.root.position.set(0, 0.14, 0);
  baby.hairObj.root.visible = false; // no hair until "Not even the hair" at 24.22s!
  // Small fringe sprout that pops at 24.22s
  const sprout = new THREE.Group();
  baby.head.add(sprout);
  sprout.add(ink(M(new THREE.ConeGeometry(0.032, 0.11, 7), cel('#6A5844'), { pos: [-0.02, 0.085, 0.085], rot: [0.9, 0, 0.35] }), 0.0025));
  sprout.add(ink(M(new THREE.ConeGeometry(0.028, 0.095, 7), cel('#6A5844'), { pos: [0.02, 0.085, 0.082], rot: [0.9, 0, -0.35] }), 0.0025));
  s4Scene.add(baby.root);

  // ==================== SET 5: Classified Government / Rewrite Desk (Shots 5 & 8) ====================
  const s5Scene = new THREE.Scene();
  skyGradient(s5Scene, [[0, '#18141a'], [1, '#2b1e16']]);
  sunlight(s5Scene, { sun: '#ffd394', sky: '#6b5c6e', ground: '#2a1f18', intensity: 2.5, ambient: 1.15, dir: [-2, 6, 3], area: 6 });
  s5Scene.add(M(new THREE.BoxGeometry(10, 0.4, 7), cel('#4a3020'), { pos: [0, -0.2, 0] }));
  // Manila folder + blank dossier (Shot 5)
  const dossierGroup = new THREE.Group(); s5Scene.add(dossierGroup);
  dossierGroup.add(ink(M(new THREE.BoxGeometry(2.8, 0.04, 2.0), cel('#d2ad74'), { pos: [0, 0.02, 0] }), 0.008));
  const blankSheet = new THREE.Mesh(
    new THREE.PlaneGeometry(1.8, 2.3),
    canvasTex(512, 640, (g) => {
      g.fillStyle = '#fbf7ec'; g.fillRect(0, 0, 512, 640);
      g.strokeStyle = '#d4cab6'; g.lineWidth = 3;
      for (let y = 130; y < 560; y += 44) { g.beginPath(); g.moveTo(56, y); g.lineTo(456, y); g.stroke(); }
      g.fillStyle = '#5a5248'; g.font = 'bold 26px monospace'; g.fillText('KENNEDY, LEON S. — CHILDHOOD RECORD', 44, 72);
    })
  );
  blankSheet.rotation.set(-Math.PI / 2, 0, 0); blankSheet.position.set(0, 0.048, 0);
  dossierGroup.add(blankSheet);
  const stampBadge = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 0.48),
    canvasTex(512, 180, (g) => {
      g.fillStyle = '#fff8ee'; g.fillRect(0, 0, 512, 180);
      g.strokeStyle = '#c82020'; g.lineWidth = 14; g.strokeRect(10, 10, 492, 160);
      g.fillStyle = '#c82020'; g.font = '900 56px sans-serif'; g.textAlign = 'center'; g.fillText('FILE NOT FOUND', 256, 112);
    })
  );
  stampBadge.rotation.set(-Math.PI / 2, 0, -0.18); stampBadge.position.set(0, 0.056, 0.1);
  dossierGroup.add(stampBadge);
  const stampWood = new THREE.Group();
  stampWood.add(ink(M(new THREE.BoxGeometry(1.3, 0.16, 0.5), cel('#7a4428'), { pos: [0, 0.08, 0] }), 0.008));
  stampWood.add(ink(M(new THREE.CylinderGeometry(0.14, 0.18, 0.45, 12), cel('#5c301c'), { pos: [0, 0.36, 0] }), 0.008));
  dossierGroup.add(stampWood);
  // Rewrite script page (Shot 8)
  const scriptGroup = new THREE.Group(); s5Scene.add(scriptGroup);
  const scriptTexCanvas = document.createElement('canvas'); scriptTexCanvas.width = 512; scriptTexCanvas.height = 640;
  const sCtx = scriptTexCanvas.getContext('2d');
  const scriptTex = new THREE.CanvasTexture(scriptTexCanvas); scriptTex.colorSpace = THREE.SRGBColorSpace;
  const scriptSheet = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.4), new THREE.MeshBasicMaterial({ map: scriptTex }));
  scriptSheet.rotation.set(-Math.PI / 2, 0, 0); scriptSheet.position.set(0, 0.05, 0);
  scriptGroup.add(scriptSheet);
  const drawRewritePage = (slashK) => {
    sCtx.fillStyle = '#faf5e8'; sCtx.fillRect(0, 0, 512, 640);
    sCtx.fillStyle = '#333'; sCtx.font = 'bold 26px monospace'; sCtx.fillText('RESIDENT EVIL · DRAFT NOTES', 48, 82);
    sCtx.fillStyle = '#222'; sCtx.font = '900 54px sans-serif'; sCtx.fillText('VETERAN COP', 60, 320);
    if (slashK > 0) {
      sCtx.strokeStyle = '#d62424'; sCtx.lineWidth = 18; sCtx.lineCap = 'round';
      sCtx.beginPath(); sCtx.moveTo(45, 305); sCtx.lineTo(lerp(45, 455, slashK), 300); sCtx.stroke();
      if (slashK > 0.4) {
        sCtx.globalAlpha = seg(slashK, 0.4, 1);
        sCtx.fillStyle = '#d62424'; sCtx.font = '900 72px sans-serif';
        sCtx.fillText('ROOKIE', 110, 215);
        sCtx.globalAlpha = 1;
      }
    }
    scriptTex.needsUpdate = true;
  };
  drawRewritePage(0);

  // ==================== SET 6: Academy Courtyard & Sill Window (Shots 6 & 7) ====================
  const s6Scene = new THREE.Scene();
  skyGradient(s6Scene, [[0, '#5a94cc'], [0.6, '#b7d6eb'], [1, '#f2e4c9']]);
  s6Scene.fog = new THREE.Fog('#c8d9e6', 14, 48);
  sunlight(s6Scene, { sun: '#fff3d4', sky: '#cfe4ff', ground: '#6d8254', intensity: 2.6, ambient: 1.35, dir: [-6, 9, 6], area: 14 });
  s6Scene.add(M(new THREE.CircleGeometry(55, 40), toon('#6e8c54', 3), { rot: [-Math.PI / 2, 0, 0] }));
  s6Scene.add(M(new THREE.PlaneGeometry(34, 3.2), toon('#b9b4a8', 3), { pos: [0, 0.01, 0], rot: [-Math.PI / 2, 0, 0] }));
  const acadClouds = scatter(61, 5, r => cloud(r, { scale: 1.5 }), [-26, 26], [-26, -18]);
  acadClouds.position.y = 10; s6Scene.add(acadClouds);
  const vend = makeVendingMachine(); vend.position.set(2.8, 0, -2.2); s6Scene.add(vend);
  // Academy sill + Léon potted plant for Shot 7 (parented to hallWall so Shot 6 hides all of it cleanly)
  const hallWall = ink(M(new THREE.BoxGeometry(5.5, 3.8, 0.5), cel('#c8b79f'), { pos: [2.2, 1.9, -2.5] }), 0.015);
  s6Scene.add(hallWall);
  const plant = makePottedPlant(); plant.position.set(-0.95, -0.42, 0.45); hallWall.add(plant);
  hallWall.add(ink(M(new THREE.BoxGeometry(1.1, 0.12, 0.45), cel('#7a5234'), { pos: [-0.95, -0.48, 0.45] }), 0.008));
  const cadet = cast.cadet(); s6Scene.add(cadet.root);

  // ==================== SET 7: Apartment Posting Table & Night Bedroom (Shots 9 & 10) ====================
  const s7Scene = new THREE.Scene();
  skyGradient(s7Scene, [[0, '#10182b'], [1, '#1c2a42']]);
  sunlight(s7Scene, { sun: '#ffd89e', sky: '#7098cc', ground: '#2a2420', intensity: 2.3, ambient: 1.3, dir: [-4, 7, 5], area: 10 });
  s7Scene.add(M(new THREE.PlaneGeometry(24, 24), toon('#382b24', 3), { rot: [-Math.PI / 2, 0, 0] }));
  // Bed & Nightstand + Alarm clock (Shot 10)
  s7Scene.add(ink(M(new THREE.BoxGeometry(2.4, 0.55, 1.6), cel('#324868'), { pos: [0, 0.28, -0.4] }), 0.012));
  s7Scene.add(ink(M(new THREE.BoxGeometry(0.55, 0.5, 0.5), cel('#fbf6ee'), { pos: [-0.85, 0.62, -0.4] }), 0.008));
  s7Scene.add(ink(M(new THREE.BoxGeometry(0.75, 0.72, 0.65), cel('#593b28'), { pos: [-1.75, 0.36, -0.4] }), 0.01));
  const alarm = cast.clock(); alarm.position.set(-1.75, 0.96, -0.35); s7Scene.add(alarm);
  // Folded Navy RPD uniform + gleaming gold badge on chair beside table
  s7Scene.add(ink(M(new THREE.BoxGeometry(0.62, 0.14, 0.58), cel('#223b66'), { pos: [1.85, 0.56, 0.3] }), 0.008));
  s7Scene.add(ink(M(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 6), glowBasic('#ffd858', 1.6), { pos: [1.85, 0.65, 0.38] }), 0.004));
  // Raccoon City posting map + pin (Shot 9)
  const mapGroup = new THREE.Group(); mapGroup.position.set(0, 1.4, 2.2); s7Scene.add(mapGroup);
  const mapBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 1.6),
    canvasTex(640, 400, (g) => {
      g.fillStyle = '#e7d7b2'; g.fillRect(0, 0, 640, 400);
      g.strokeStyle = '#9c865e'; g.lineWidth = 3;
      for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(320, 210, 50 + i * 42, 0, Math.PI * 2); g.stroke(); }
      g.fillStyle = '#4e6b44'; g.beginPath(); g.arc(210, 140, 62, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(430, 270, 74, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#222'; g.font = 'bold 34px serif'; g.textAlign = 'center'; g.fillText('RACCOON CITY', 320, 260);
    })
  );
  mapGroup.add(mapBoard);
  const mapPin = ink(M(new THREE.ConeGeometry(0.09, 0.35, 10), glowBasic('#e02828', 1.4), { pos: [0, 0.05, 0.12], rot: [-Math.PI / 2, 0, 0], shadow: false }), 0.005);
  mapGroup.add(mapPin);
  const bedLeon = cast.cadet(); s7Scene.add(bedLeon.root);

  // ==================== WORLD TIMELINE OVER GLOBAL TIME t ====================
  const sets = {
    s1: {
      scene: s1Scene,
      bloom: { strength: 0.55, radius: 0.4, threshold: 0.78 },
      update: (t) => {
        s1Embers.update(t);
        const runP = seg(t, 0.2, 4.9);
        const rx = lerp(-5.5, 0.35, ease.out(runP));
        const walking = runP < 1 ? 1 - seg(runP, 0.85, 1) : 0;
        rookie.l.root.position.set(rx, 0, 0.35);
        rookie.l.root.rotation.y = lerp(Math.PI * 0.45, 0.15, seg(t, 4.5, 5.8));
        rookie.l.pose({
          walk: walking, phase: (rx + 6) * 2.5, blinkT: t,
          expr: 'determined',
          shR: walking ? undefined : [-0.85, -0.15, -0.05], elR: walking ? undefined : -0.35,
        });
      },
    },
    s2: {
      scene: s2Scene,
      update: (t) => {
        s2Grass.sway(t);
        const runP = seg(t, 7.34, 10.4);
        const ax = lerp(-4.8, 0.1, ease.out(runP));
        const running = runP < 1 ? 1 - seg(runP, 0.82, 1) : 0;
        const aimK = ease.out(seg(t, 10.2, 10.9));
        agent.l.root.position.set(ax, 0, 0.25);
        agent.l.root.rotation.y = lerp(Math.PI * 0.45, -0.25, seg(t, 10.0, 10.8));
        agent.l.pose({
          walk: running, phase: (ax + 5) * 2.7, blinkT: t,
          expr: t > cue.s2_shoot ? 'grief' : 'determined',
          shR: aimK > 0.1 ? [-Math.PI * 0.5 * aimK, 0, -0.05] : undefined,
          elR: aimK > 0.1 ? lerp(-0.3, -0.05, aimK) : undefined,
          shL: aimK > 0.1 ? [-Math.PI * 0.48 * aimK, 0.24 * aimK, 0.1] : undefined,
          elL: aimK > 0.1 ? -0.25 : undefined,
        });
      },
    },
    s3: {
      scene: s3Scene,
      bloom: { strength: 0.45, radius: 0.45, threshold: 0.8 },
      update: (t) => {
        s3Ash.update(t);
        vet.root.position.set(0, 0, 0);
        vet.root.rotation.y = Math.PI; // back to camera, turns head at end
        const turnHead = seg(t, 17.6, 19.2);
        vet.pose({
          headYaw: lerp(0, -0.95, ease.out(turnHead)),
          expr: t > cue.s3_first_day - 0.1 ? 'shocked' : 'tired',
          blinkT: t,
        });
        dayPage.position.y = 0.72 + Math.sin(t * 2.5) * 0.08;
        dayPage.rotation.set(-0.2 + Math.sin(t * 1.9) * 0.12, 0.35 + Math.cos(t * 1.4) * 0.15, Math.sin(t * 2.1) * 0.12);
      },
    },
    s4: {
      scene: s4Scene,
      update: (t) => {
        crib.userData.spinner.rotation.y = t * 1.4;
        const hasHair = t >= cue.s4_hair;
        sprout.scale.setScalar(hasHair ? ease.spring(seg(t, cue.s4_hair, cue.s4_hair + 0.4)) : 0.001);
        baby.pose({
          headYaw: Math.sin(t * 1.8) * 0.25,
          shL: [-0.8 + Math.sin(t * 3) * 0.25, 0, 0.35],
          shR: [-0.8 + Math.cos(t * 3) * 0.25, 0, -0.35],
          expr: t > 20.8 ? 'happy' : 'calm',
          blinkT: t,
        });
      },
    },
    s5: {
      scene: s5Scene,
      update: (t) => {
        const isRewrite = t >= 49.0;
        dossierGroup.visible = !isRewrite;
        scriptGroup.visible = isRewrite;
        if (!isRewrite) {
          const hitT = cue.s5_stamp;
          const slam = seg(t, hitT, hitT + 0.25);
          const lift = seg(t, hitT + 0.45, hitT + 0.85);
          stampWood.position.set(0, lerp(lerp(1.2, 0.04, ease.in(slam)), 1.5, ease.out(lift)), 0.1);
          stampWood.visible = t < hitT + 0.9;
          stampBadge.visible = t >= hitT + 0.22;
        } else {
          drawRewritePage(ease.out(seg(t, cue.s8_slash - 0.8, cue.s8_slash + 0.7)));
        }
      },
    },
    s6: {
      scene: s6Scene,
      update: (t) => {
        acadClouds.position.x = (t - 34) * 0.8;
        if (t < 42.13) {
          // Shot 6: timelapse kid/cadet growth + drop pushup
          hallWall.visible = false; plant.visible = false; vend.visible = true;
          const growth = seg(t, 34.4, 38.6);
          cadet.root.scale.setScalar(lerp(0.68, 1.0, growth));
          cadet.root.position.set(lerp(-3.5, 0.2, ease.io(seg(t, 34.4, 38.6))), 0, 0.2);
          const kneeling = t > 38.6;
          cadet.root.rotation.y = kneeling ? 0.3 : Math.PI * 0.5;
          cadet.pose({
            walk: kneeling ? 0 : 1, phase: (t - 34.4) * 9,
            drop: kneeling ? 0.42 : 0,
            hipL: kneeling ? [-1.35, 0, 0.05] : undefined, knL: kneeling ? 1.45 : undefined,
            hipR: kneeling ? [0.1, 0, -0.05] : undefined, knR: kneeling ? 1.55 : undefined,
            expr: kneeling ? 'tired' : 'calm', blinkT: t,
          });
        } else {
          // Shot 7: cadet graduation stroll in front of potted plant sill
          hallWall.visible = true; plant.visible = true; vend.visible = false;
          cadet.root.scale.setScalar(1.0);
          const wx = lerp(-3.6, -0.35, ease.out(seg(t, 42.13, 44.5)));
          cadet.root.position.set(wx, 0, 0.4);
          cadet.root.rotation.y = lerp(Math.PI * 0.4, 0.15, seg(t, 44.0, 45.0));
          cadet.pose({
            walk: t < 44.4 ? 1 - seg(t, 44.0, 44.4) : 0, phase: (wx + 4) * 2.5,
            expr: t > cue.s7_hair - 0.3 ? 'smug' : 'calm', blinkT: t,
          });
        }
      },
    },
    s7: {
      scene: s7Scene,
      update: (t) => {
        if (t < cue.s10_start) {
          mapGroup.visible = t >= cue.s9_map - 0.5;
          alarm.visible = false;
          bedLeon.root.position.set(-0.3, 0, 0.3);
          bedLeon.root.rotation.y = 0.25;
          bedLeon.pose({ expr: 'happy', shL: [-0.65, 0, 0.1], elL: -0.9, shR: [-0.65, 0, -0.1], elR: -0.9, blinkT: t });
          const pinK = ease.out(seg(t, cue.s9_map, cue.s9_map + 0.5));
          mapPin.position.set(0, lerp(0.8, 0.05, pinK), 0.12);
        } else {
          mapGroup.visible = false;
          alarm.visible = true;
          bedLeon.root.position.set(0, 0.42, -0.4);
          bedLeon.root.rotation.set(-Math.PI * 0.45, 0, 0);
          bedLeon.pose({ expr: t > cue.s10_late ? 'tired' : 'calm' });
          const spin = seg(t, cue.s10_start + 1.2, 67.76);
          alarm.userData.mHand.rotation.z = -spin * Math.PI * 6;
          alarm.userData.hHand.rotation.z = -Math.PI * 0.9 - spin * Math.PI * 0.7;
          const ringShake = t > cue.s10_late ? Math.sin(t * 48) * 0.05 : 0;
          alarm.rotation.z = ringShake;
        }
      },
    },
  };

  // ==================== 10 S01 SHOTS (sum = 67.76s exact) ====================
  const hand = (l, a = 0.025) => [wobble(l * 0.8, 1) * a, wobble(l * 0.7, 2) * a, 0];
  const shots = [
    { set: 's1', dur: 7.34, cam: (l, p) => { const h = hand(l); return { pos: [lerp(-2.8, 1.4, ease.io(p)) + h[0], 1.55 + h[1], lerp(4.8, 3.6, p)], look: [lerp(-3.5, 0.35, ease.out(p)), 1.05, 0.2], fov: 35 }; } },
    { set: 's2', dur: 7.34, in: { type: 'dissolve', dur: 0.45 }, cam: (l, p) => { const h = hand(l); return { pos: [lerp(-2.0, -0.9, ease.io(p)) + h[0], 1.5 + h[1], lerp(4.4, 2.5, seg(p, 0.35, 0.85))], look: [lerp(-2.5, 0.2, seg(p, 0, 0.5)), 1.15, 0.1], fov: 34 }; } },
    { set: 's3', dur: 5.26, in: { type: 'dissolve', dur: 0.4 }, cam: (l, p) => ({ pos: [lerp(0.6, 0.35, p), 1.48, lerp(-3.1, -1.9, ease.io(p))], look: [0.05, 1.26, 0], fov: 32 }) },
    { set: 's4', dur: 5.48, in: { type: 'dip', dur: 0.45, color: '#08090c' }, cam: (l, p) => ({ pos: [0.25, lerp(1.55, 1.25, ease.out(p)), lerp(2.3, 1.45, ease.io(p))], look: [0, 0.92, 0], fov: 33 }) },
    { set: 's5', dur: 8.98, in: { type: 'dissolve', dur: 0.4 }, cam: (l, p) => ({ pos: [0, lerp(2.3, 2.6, p), lerp(1.4, 1.85, p)], look: [0, 0.05, 0], fov: 34 }) },
    { set: 's6', dur: 7.73, in: { type: 'dissolve', dur: 0.4 }, cam: (l, p) => ({ pos: [0.4, 1.35, lerp(5.0, 4.2, p)], look: [0.3, 1.0, 0], fov: 35 }) },
    { set: 's6', dur: 7.61, in: { type: 'dissolve', dur: 0.4 }, cam: (l, p) => ({ pos: [lerp(-1.2, 0.3, seg(p, 0.35, 0.7)), lerp(1.45, 1.52, p), lerp(3.8, 2.35, ease.out(seg(p, 0.35, 0.65)))], look: [lerp(-0.4, 0.3, seg(p, 0.3, 0.8)), 1.38, -0.8], fov: 35 }) },
    { set: 's5', dur: 8.24, in: { type: 'dissolve', dur: 0.35 }, cam: (l, p) => ({ pos: [lerp(-0.2, 0.12, p), 2.35, lerp(1.6, 1.35, ease.io(p))], look: [0, 0.05, 0], fov: 34 }) },
    { set: 's7', dur: 4.91, in: { type: 'dissolve', dur: 0.4 }, cam: (l, p) => ({ pos: [lerp(0.5, 0.0, seg(p, 0.3, 0.8)), lerp(1.5, 1.45, p), lerp(4.2, 4.3, p)], look: [lerp(0.2, 0, seg(p, 0.3, 0.8)), 1.32, lerp(0.5, 2.2, seg(p, 0.3, 0.8))], fov: 34 }) },
    { set: 's7', dur: 4.87, in: { type: 'dissolve', dur: 0.4 }, cam: (l, p) => ({ pos: [lerp(-0.9, -1.75, ease.io(seg(p, 0.15, 0.75))), lerp(1.3, 1.05, ease.io(p)), lerp(2.2, 0.95, ease.io(p))], look: [-1.6, 0.96, -0.35], fov: 34 }) },
  ];

  // ==================== OVERLAY (SourceTag, Career Checklist, KeyPhrase Cues) ====================
  function drawTag(g, text, x, y, a, bg = 'rgba(18,24,38,0.86)', border = '#4a85d4') {
    if (a <= 0.02) return;
    g.save();
    g.globalAlpha = a;
    g.font = '700 26px "Segoe UI", system-ui, sans-serif';
    const w = g.measureText(text).width + 44;
    g.fillStyle = bg; g.strokeStyle = border; g.lineWidth = 3;
    g.beginPath(); g.roundRect(x, y, w, 48, 10); g.fill(); g.stroke();
    g.fillStyle = '#f8fafc'; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText(text, x + 22, y + 25);
    g.restore();
  }

  function keyCard(g, t, at, dur, text, sub = '', color = '#f5c542') {
    const k = seg(t, at, at + 0.25) * (1 - seg(t, at + dur - 0.25, at + dur));
    if (k <= 0.01) return;
    g.save();
    g.globalAlpha = ease.out(k);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 58px Impact, "Segoe UI Black", sans-serif';
    g.lineWidth = 10; g.strokeStyle = '#090b10'; g.lineJoin = 'round';
    const y = 930 + (1 - ease.out(k)) * 18;
    g.strokeText(text, 960, y);
    g.fillStyle = color; g.fillText(text, 960, y);
    if (sub) {
      g.font = '700 26px "Segoe UI", sans-serif';
      g.lineWidth = 6; g.strokeText(sub, 960, y + 48);
      g.fillStyle = '#e2e8f0'; g.fillText(sub, 960, y + 48);
    }
    g.restore();
  }

  function overlay(g, t) {
    // Source badge in Shot 1
    if (t < 6.8) drawTag(g, 'RESIDENT EVIL 2 · 1998', 56, 48, ease.out(seg(t, 0.2, 0.7)) * (1 - seg(t, 6.2, 6.8)));
    // Career Path checklist across Shots 1 & 2
    if (t > 0.5 && t < 14.2) {
      const a = ease.out(seg(t, 0.5, 1.0)) * (1 - seg(t, 13.5, 14.2));
      g.save(); g.globalAlpha = a;
      g.fillStyle = 'rgba(13,17,26,0.84)'; g.strokeStyle = '#d4af37'; g.lineWidth = 2.5;
      g.beginPath(); g.roundRect(1420, 48, 444, 178, 12); g.fill(); g.stroke();
      g.fillStyle = '#ffd858'; g.font = '800 21px "Segoe UI", sans-serif'; g.fillText('CAREER PATH', 1444, 82);
      const rows = [
        ['1. Survive a city', t >= 5.6],
        ['2. Rescue President\'s daughter', t >= 7.8],
        ['3. Shoot a President', t >= 10.66],
      ];
      rows.forEach(([txt, done], idx) => {
        g.fillStyle = done ? '#58e28c' : '#cbd5e1';
        g.font = '700 22px "Segoe UI", sans-serif';
        g.fillText((done ? '[✓] ' : '[ ] ') + txt, 1444, 120 + idx * 32);
      });
      g.restore();
    }
    // Age counter during baby/timelapse beats
    if (t >= 19.94 && t < 42.13) {
      const age = t < 25.42 ? 0 : Math.round(lerp(1, 20, seg(t, 34.4, 38.6)));
      drawTag(g, `AGE ${age} · ${1977 + age}`, 56, 48, 1, 'rgba(18,24,38,0.88)', '#f5c542');
    }
    keyCard(g, t, 3.21, 2.4, 'SURVIVE A CITY', 'ON YOUR FIRST DAY', '#ffffff');
    keyCard(g, t, 5.86, 1.5, 'DAY ONE (LITERALLY)', '', '#f5c542');
    keyCard(g, t, 10.66, 2.8, 'SHOOT A PRESIDENT', 'DIFFERENT PRESIDENT · LONG STORY', '#ff5252');
    keyCard(g, t, 18.2, 1.7, 'YOUR FIRST DAY', '28 YEARS LATER', '#ff4444');
    keyCard(g, t, 20.9, 4.2, t > 24.22 ? 'NOT EVEN THE HAIR (YET)' : "YOU'RE A BABY", 'NO BADGE · NO JACKET', '#ffd858');
    keyCard(g, t, 29.6, 4.4, 'BLANK PAGE', 'EVEN THE GOVERNMENT GAVE UP', '#f5c542');
    keyCard(g, t, 36.2, 5.4, 'THE FRINGE GROWS FOREVER', 'LAPS · EXAMS · COFFEE', '#ffffff');
    keyCard(g, t, 46.0, 3.5, 'NAMED AFTER A MOVIE', 'LÉON: THE PROFESSIONAL', '#58e28c');
    keyCard(g, t, 54.9, 3.0, 'VETERAN → ROOKIE', 'DEMOTED BEFORE BIRTH', '#ff5252');
    keyCard(g, t, 59.4, 3.3, 'A QUIET LITTLE TOWN', 'RACCOON CITY · FIRST POSTING', '#f5c542');
    keyCard(g, t, 64.1, 3.5, t > 66.13 ? 'YOU WILL BE LATE' : 'FIRST SHIFT: TOMORROW', '', t > 66.13 ? '#ff3b3b' : '#ffffff');
  }

  const design = [
    { name: 'Leon · 1998 Rookie', note: 'Navy R.P.D. vest, left brass badge, curtain hair.', make: () => cast.rookie().l.root },
    { name: 'Leon · 2004 Agent', note: 'Brown shearling jacket, blonde curtain fringe.', make: () => cast.agent().l.root },
    { name: 'Leon · 2026 Veteran', note: 'Charcoal fur coat, grey-streaked hair.', make: () => cast.veteran().root },
    { name: 'Baby / Cadet Leon', note: 'Nursery age 0 & Academy cadet.', make: () => cast.cadet().root },
    { name: 'Alarm Clock', note: 'Nightstand 06:00 race before Shift 1.', make: () => cast.clock(), float: true, zoom: 0.7 },
  ];

  return {
    sets,
    shots,
    overlay,
    design,
    designTitle: 'Leon S01 3D Cast',
    finish: { grain: 0.05, vignette: 0.32, fadeIn: 0.4, fadeOut: 0.7 },
  };
}
