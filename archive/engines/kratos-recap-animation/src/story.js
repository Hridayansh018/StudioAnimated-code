// Kratos: Ghost of Sparta — 60s History Recap in 3D Storybook WebGL style
import {
  THREE, toon, glowMat, outline, mesh, sunlight, skyGradient, scatter, rock, cloud, grass,
  makeWarrior, makeBladeOfChaos, makeLeviathanAxe, makeColumn, makePine, makeSerpent, makeParticles,
  keys, seg, ease, lerp, clamp, wobble, title
} from './kit.js';

export function buildStory(stage, B) {
  const cue = B.cues;

  // Cast factories shared between film sets and design sheet
  const cast = {
    spartanKratos: () => {
      const k = makeWarrior({ skin: '#c68b59', skirt: '#8b1e1e', beard: 'goatee', beardColor: '#141110', pauldron: true, cape: true, capeColor: '#991b1b', greaveColor: '#d97706', scar: false, height: 1.72 });
      const spear = outline(mesh(new THREE.CylinderGeometry(0.018, 0.018, 2.2, 8), toon('#5c3a21', 3), { pos: [0, 0.05, 0.05] }), 0.012);
      spear.add(outline(mesh(new THREE.ConeGeometry(0.06, 0.22, 8), toon('#cbd5e1', 3), { pos: [0, 1.15, 0] }), 0.012));
      const bL = makeBladeOfChaos(), bR = makeBladeOfChaos();
      bL.root.position.set(0, -0.01, 0.04); bL.root.rotation.x = Math.PI * 0.45; bL.root.visible = false;
      bR.root.position.set(0, -0.01, 0.04); bR.root.rotation.x = Math.PI * 0.45; bR.root.visible = false;
      k.arm.R.hand.add(spear); k.arm.L.hand.add(bL.root); k.arm.R.hand.add(bR.root);
      return { k, spear, bL, bR };
    },
    ghostKratos: () => {
      const k = makeWarrior({ skin: '#e4e6e8', skirt: '#8b1e1e', beard: 'goatee', beardColor: '#141110', goldenFleece: true, bracer: true, bracerColor: '#b45309', greaveColor: '#d97706', cape: true, capeColor: '#991b1b', height: 1.75 });
      const bL = makeBladeOfChaos(), bR = makeBladeOfChaos();
      bL.root.position.set(0, -0.01, 0.04); bL.root.rotation.x = Math.PI * 0.45;
      bR.root.position.set(0, -0.01, 0.04); bR.root.rotation.x = Math.PI * 0.45;
      k.arm.L.hand.add(bL.root); k.arm.R.hand.add(bR.root);
      return { k, bL, bR };
    },
    norseKratos: () => {
      const k = makeWarrior({ skin: '#e4e6e8', skirt: '#4a3525', isNorse: true, beard: 'full', beardColor: '#2a2320', furMantle: true, bracer: true, bracerColor: '#5b4030', greaveColor: '#5b4030', height: 1.78 });
      const axe = makeLeviathanAxe();
      axe.root.position.set(0, -0.01, 0.04); axe.root.rotation.set(Math.PI * 0.45, 0, 0);
      k.arm.R.hand.add(axe.root);
      return { k, axe };
    },
    atreus: () => {
      const a = makeWarrior({ skin: '#e8c2ac', torsoColor: '#854d0e', skirt: '#4a3525', noPteruges: true, pants: '#3f2718', iris: '#38bdf8', hair: true, hairColor: '#5c4033', furMantle: true, tattooBand: false, scarfColor: '#d97706', cape: true, capeColor: '#d97706', height: 1.18 });
      const bow = outline(mesh(new THREE.TorusGeometry(0.28, 0.018, 6, 14, Math.PI * 0.9), toon('#78350f', 3), { pos: [0, -0.01, 0.04], rot: [0, Math.PI / 2, -Math.PI * 0.45] }), 0.01);
      a.arm.L.hand.add(bow);
      return { a, bow };
    },
    zeus: () => {
      const z = makeWarrior({ skin: '#cbd5e1', skirt: '#f1f5f9', beard: 'full', beardColor: '#f8fafc', robe: true, pauldron: true, eyeGlow: true, cape: true, capeColor: '#cbd5e1', height: 1.88 });
      const bolt = mesh(new THREE.ConeGeometry(0.06, 1.4, 6), glowMat('#38bdf8', 2.4), { pos: [0, -0.01, 0.05], rot: [Math.PI * 0.5, 0, 0], shadow: false });
      z.arm.R.hand.add(bolt);
      return { z, bolt };
    },
  };

  // ---------------- Set 1: Sparta sunset battlefield (0..9s)
  const spartaScene = new THREE.Scene();
  skyGradient(spartaScene, [[0, '#2d1c2e'], [0.45, '#9e4032'], [1, '#ebb068']]);
  spartaScene.fog = new THREE.Fog('#c26844', 14, 48);
  sunlight(spartaScene, { sun: '#ffd39e', sky: '#e69878', ground: '#5e3c2e', intensity: 2.6, ambient: 1.2, dir: [-7, 7, 5], area: 14 });
  spartaScene.add(mesh(new THREE.CircleGeometry(55, 48), toon('#6e4736', 3), { rot: [-Math.PI / 2, 0, 0] }));
  spartaScene.add(scatter(10, 12, r => rock(r, { size: lerp(0.25, 0.7, r()), color: '#7a5c50' }), [-12, 12], [-12, 6], x => Math.abs(x) < 2));
  const c1 = makeColumn({ broken: true, h: 3.4 }); c1.position.set(-4.2, 0, -4.5); spartaScene.add(c1);
  const c2 = makeColumn({ broken: true, h: 4.1 }); c2.position.set(4.6, 0, -5.0); spartaScene.add(c2);
  const spartaBlades = grass(11, 2200, [-10, 10], [-8, 6], ['#8a6a42', '#705434', '#a38252']);
  spartaScene.add(spartaBlades);
  const spartaEmbers = makeParticles(12, 55, [-7, 7, 0.2, 5, -6, 4], { size: 0.04, color: '#ff9638', glow: true });
  spartaScene.add(spartaEmbers);
  const spartan = cast.spartanKratos();
  spartaScene.add(spartan.k.root);
  const chainMat = toon('#403432', 3);
  const chainL = mesh(new THREE.CylinderGeometry(0.035, 0.035, 7, 8), chainMat, { pos: [-0.8, 4.5, 0], rot: [0, 0, -0.25] });
  const chainR = mesh(new THREE.CylinderGeometry(0.035, 0.035, 7, 8), chainMat, { pos: [0.8, 4.5, 0], rot: [0, 0, 0.25] });
  spartaScene.add(chainL, chainR);

  // ---------------- Set 2: Burning Greek temple (9..19s)
  const templeScene = new THREE.Scene();
  skyGradient(templeScene, [[0, '#161422'], [0.55, '#47222b'], [1, '#c45828']]);
  templeScene.fog = new THREE.Fog('#4d2628', 12, 42);
  sunlight(templeScene, { sun: '#ffbc82', sky: '#9cb0d4', ground: '#302428', intensity: 2.3, ambient: 1.35, dir: [5, 7, 5], area: 12 });
  templeScene.add(mesh(new THREE.CircleGeometry(50, 48), toon('#382b2e', 3), { rot: [-Math.PI / 2, 0, 0] }));
  for (let i = -2; i <= 2; i++) {
    const col = makeColumn({ broken: i === 0, h: i === 0 ? 3.2 : 5.0, color: '#8f7d76' });
    col.position.set(i * 2.6, 0, -5.2); templeScene.add(col);
  }
  const templeAsh = makeParticles(21, 90, [-6, 6, 0.2, 5, -5, 4], { size: 0.035, color: '#f2ece4' });
  const templeEmbers = makeParticles(22, 65, [-6, 6, 0.1, 4.5, -5, 4], { size: 0.04, color: '#ff7a28', glow: true });
  templeScene.add(templeAsh, templeEmbers);
  const ghost = cast.ghostKratos();
  templeScene.add(ghost.k.root);

  // ---------------- Set 3: Stormy Mount Olympus (19..30s)
  const olyScene = new THREE.Scene();
  skyGradient(olyScene, [[0, '#14192e'], [0.55, '#3b4064'], [1, '#7c7896']]);
  olyScene.fog = new THREE.Fog('#3b4064', 14, 46);
  sunlight(olyScene, { sun: '#d8e4ff', sky: '#626894', ground: '#3e3d4c', intensity: 2.4, ambient: 1.2, dir: [-5, 10, 6], area: 14 });
  olyScene.add(mesh(new THREE.CircleGeometry(55, 48), toon('#8e8a84', 3), { rot: [-Math.PI / 2, 0, 0] }));
  for (let s = 0; s < 4; s++) {
    olyScene.add(mesh(new THREE.BoxGeometry(10, 0.45, 3.2), toon('#b8b2a8', 3), { pos: [1.5 + s * 1.2, 0.22 + s * 0.45, 0] }));
  }
  for (const [cx, cz, br] of [[-4, -4, false], [-0.5, -4.5, true], [4.5, -4, false]]) {
    const col = makeColumn({ broken: br, h: br ? 3.5 : 5.4, color: '#d4cfc5' });
    col.position.set(cx, 0, cz); olyScene.add(col);
  }
  const olyZeus = cast.zeus();
  const olyKratos = cast.ghostKratos();
  olyScene.add(olyZeus.z.root, olyKratos.k.root);
  const boltBeam = mesh(new THREE.CylinderGeometry(0.05, 0.08, 4.5, 6), glowMat('#38bdf8', 2.5), { shadow: false });
  olyScene.add(boltBeam);

  // ---------------- Set 4: Midgard Nordic Realm (30..60s)
  const midgardScene = new THREE.Scene();
  skyGradient(midgardScene, [[0, '#6294c0'], [0.5, '#bfd9eb'], [1, '#f4e7cd']]);
  midgardScene.fog = new THREE.Fog('#dce6ec', 18, 56);
  sunlight(midgardScene, { sun: '#fff1d8', sky: '#cce3ff', ground: '#788d9c', intensity: 2.7, ambient: 1.35, dir: [-6, 10, 6], area: 16 });
  midgardScene.add(mesh(new THREE.CircleGeometry(65, 48), toon('#e2ebf0', 3), { rot: [-Math.PI / 2, 0, 0] }));
  midgardScene.add(mesh(new THREE.CircleGeometry(35, 32), toon('#6c8fa3', 3), { pos: [4, 0.02, -22], rot: [-Math.PI / 2, 0, 0] }));
  midgardScene.add(scatter(30, 24, r => makePine(r, { h: lerp(2.2, 4.2, r()) }), [-18, 18], [-16, -5], x => Math.abs(x) < 2.8));
  midgardScene.add(scatter(31, 14, r => rock(r, { size: lerp(0.25, 0.65, r()), color: '#848f96' }), [-12, 12], [-6, 6], x => Math.abs(x) < 2.2));
  const clouds = scatter(32, 6, r => cloud(r, { scale: lerp(1.2, 2.0, r()) }), [-28, 28], [-38, -28]);
  clouds.position.y = 11; midgardScene.add(clouds);
  const serpent = makeSerpent(); serpent.position.set(5.5, -0.4, -18); midgardScene.add(serpent);
  const midgardSnow = makeParticles(33, 120, [-10, 10, 0.2, 6, -8, 6], { size: 0.032, color: '#f7fbff' });
  midgardScene.add(midgardSnow);
  const norse = cast.norseKratos();
  const boy = cast.atreus();
  midgardScene.add(norse.k.root, boy.a.root);

  // ---------------- Global-time world updaters
  const sets = {
    sparta: {
      scene: spartaScene,
      bloom: { strength: 0.45, radius: 0.35, threshold: 0.8 },
      update: t => {
        spartaBlades.sway(t);
        spartaEmbers.update(t, true, 0.6);
        const kneel = ease.out(seg(t, cue['oath-kneel'], cue['oath-kneel'] + 0.9));
        const hasBlades = t >= cue['blades-ignite'] - 0.1;
        spartan.spear.visible = !hasBlades;
        spartan.bL.root.visible = spartan.bR.root.visible = hasBlades;
        const armRaise = ease.out(seg(t, cue['blades-ignite'], cue['blades-ignite'] + 0.8));
        spartan.k.pose({
          kneel, lean: kneel * 0.16, capeFlutter: Math.sin(t * 6) * 0.15, blinkT: t,
          headTilt: lerp(0, -0.25, armRaise),
          Lx: lerp(-0.2, -1.8, armRaise), Lz: 0.35,
          Rx: lerp(-0.3, -1.8, armRaise), Rz: -0.35,
        });
        const chainP = ease.out(seg(t, cue['chains-bind'], cue['chains-bind'] + 1.0));
        chainL.position.y = lerp(9.0, 3.8, chainP);
        chainR.position.y = lerp(9.0, 3.8, chainP);
      }
    },
    temple: {
      scene: templeScene,
      bloom: { strength: 0.6, radius: 0.4, threshold: 0.78 },
      update: t => {
        templeAsh.update(t, false, 0.8);
        templeEmbers.update(t, true, 0.7);
        const curse = seg(t, cue['ash-curse'] - 0.3, cue['ash-curse'] + 0.6);
        ghost.k.skinMat.color.lerpColors(new THREE.Color('#c68b59'), new THREE.Color('#e4e6e8'), curse);
        const swing = keys(t, [[9, -0.4], [cue['blade-swing'] - 0.3, -2.3, 'in'], [cue['blade-swing'] + 0.25, 0.9, 'out'], [cue['rage-roar'] + 1.2, -0.8, 'io']]);
        const roar = seg(t, cue['rage-roar'], cue['rage-roar'] + 0.3) * (1 - seg(t, cue['rage-roar'] + 1.2, cue['rage-roar'] + 1.8));
        ghost.k.pose({
          yaw: lerp(0.3, -0.15, seg(t, 9, 18)), lean: 0.12 + roar * 0.15, roar,
          capeFlutter: Math.sin(t * 7) * 0.2, blinkT: t,
          Lx: swing * 0.8, Lz: 0.5, Rx: swing, Rz: -0.5, headTilt: -roar * 0.25,
        });
      }
    },
    olympus: {
      scene: olyScene,
      bloom: { strength: 0.65, radius: 0.45, threshold: 0.75 },
      update: t => {
        const kx = keys(t, [[19, -3.4], [cue['zeus-bolt'], -1.5, 'io'], [cue['clash-impact'] + 0.2, 0.4, 'out']]);
        const ky = keys(t, [[19, 0.45], [cue['zeus-bolt'], 0.9, 'io'], [cue['clash-impact'] - 0.3, 2.1, 'out'], [cue['clash-impact'] + 0.2, 1.8, 'out']]);
        olyKratos.k.root.position.set(kx, ky, 0);
        const swing = keys(t, [[19, -0.4], [cue['zeus-bolt'], -1.9, 'in'], [cue['clash-impact'], 0.6, 'out']]);
        olyKratos.k.pose({
          yaw: Math.PI / 2.2, walk: t < cue['zeus-bolt'] ? 1 : 0, phase: (t - 19) * 1.6,
          lean: 0.24, roar: t > cue['zeus-bolt'] ? 0.8 : 0, capeFlutter: Math.sin(t * 8) * 0.25,
          Lx: swing, Lz: 0.4, Rx: swing, Rz: -0.4,
        });
        const zy = 1.95 + Math.sin(t * 3) * 0.1;
        olyZeus.z.root.position.set(2.8, zy, 0);
        const zArm = keys(t, [[19, -2.1], [cue['zeus-bolt'] - 0.2, -2.5, 'in'], [cue['zeus-bolt'] + 0.3, -0.7, 'out']]);
        olyZeus.z.pose({ yaw: -Math.PI / 2.2, capeFlutter: Math.sin(t * 6) * 0.2, Rx: zArm, Rz: -0.3 });
        const bp = seg(t, cue['zeus-bolt'], cue['clash-impact']);
        boltBeam.visible = t >= cue['zeus-bolt'] && t <= cue['clash-impact'] + 0.4;
        if (boltBeam.visible) {
          boltBeam.position.set(lerp(2.5, kx + 0.3, bp * 0.6), lerp(zy + 1.1, ky + 1.0, bp * 0.6), 0);
          boltBeam.rotation.z = 1.15;
          boltBeam.scale.set(1, clamp(bp * 1.4, 0.1, 1.2), 1);
        }
      }
    },
    midgard: {
      scene: midgardScene,
      update: t => {
        clouds.position.x = (t - 30) * 0.2;
        midgardSnow.update(t, false, 0.55);
        serpent.position.y = -0.3 + Math.sin(t * 0.7) * 0.15;
        if (t < 40) {
          const wp = seg(t, 30.3, cue['axe-plant']);
          const kx = lerp(-3.6, 0, ease.out(wp));
          const plant = ease.out(seg(t, cue['axe-plant'], cue['axe-plant'] + 0.6));
          norse.k.root.position.set(kx, 0, 0.5);
          norse.k.pose({
            yaw: Math.PI / 2.4, walk: wp < 1 ? 1 - seg(t, cue['axe-plant'] - 0.3, cue['axe-plant']) : 0,
            phase: (kx + 3.6) / 0.9, blinkT: t,
            Rx: lerp(-0.2, -0.9, plant), Rz: -0.25,
          });
          boy.a.root.visible = false;
        } else {
          boy.a.root.visible = true;
          norse.k.root.position.set(-0.55, 0, 0.4);
          const handOn = ease.out(seg(t, cue['hand-shoulder'], cue['hand-shoulder'] + 0.8));
          const gleam = ease.out(seg(t, cue['frost-gleam'], 49.5));
          norse.k.pose({
            yaw: t < 50 ? 0.25 : Math.PI, blinkT: t,
            Lx: t < 50 ? lerp(-0.2, -1.0, handOn) : -0.2, Lz: t < 50 ? lerp(0.15, 0.6, handOn) : 0.15,
            Rx: t < 50 ? lerp(-0.2, -1.5, gleam) : -0.3, Rz: -0.22,
          });
          const stepIn = ease.out(seg(t, cue['son-step'], cue['son-step'] + 1.3));
          boy.a.root.position.set(t < 50 ? lerp(1.6, 0.55, stepIn) : 0.45, 0, 0.55);
          boy.a.pose({
            yaw: t < 50 ? -0.2 : Math.PI, walk: t < 50 && stepIn < 1 ? 1 - stepIn : 0,
            phase: stepIn * 2, blinkT: t,
            Lx: t < 50 ? lerp(-0.2, -1.2, gleam) : -0.2,
          });
        }
      }
    },
  };

  // ---------------- Shots (camera on local time)
  const hh = (l, a = 0.03) => [wobble(l * 0.7, 1) * a, wobble(l * 0.6, 2) * a, 0];
  const shots = [
    { set: 'sparta', dur: 9, cam: (l, p) => { const h = hh(l);
      return { pos: [lerp(-1.2, 0.4, ease.io(p)) + h[0], lerp(1.8, 1.35, ease.io(p)) + h[1], lerp(5.2, 3.6, ease.io(p))], look: [0, 0.9, 0], fov: 34 }; } },
    { set: 'temple', dur: 10, in: { type: 'dissolve', dur: 0.7 }, cam: (l, p) => { const h = hh(l, 0.035);
      return { pos: [lerp(1.4, -0.8, ease.io(p)) + h[0], 1.45 + h[1], lerp(4.2, 3.1, ease.io(p))], look: [0, 1.05, 0], fov: 35 }; } },
    { set: 'olympus', dur: 11, in: { type: 'dissolve', dur: 0.6 }, cam: (l, p) => { const h = hh(l, 0.04);
      return { pos: [lerp(-1.8, 0.6, ease.io(p)) + h[0], lerp(2.2, 2.7, ease.io(p)) + h[1], lerp(8.8, 7.2, ease.io(p))], look: [0.2, 1.85, 0], fov: 38 }; } },
    { set: 'midgard', dur: 10, in: { type: 'dip', dur: 0.9, color: '#eef4ff' }, cam: (l, p) => { const h = hh(l, 0.025);
      return { pos: [lerp(-2.0, 1.2, ease.io(p)) + h[0], 1.55 + h[1], lerp(5.4, 4.2, ease.io(p))], look: [lerp(-1.2, 0, ease.io(p)), 1.05, 0.4], fov: 34 }; } },
    { set: 'midgard', dur: 10, in: { type: 'dissolve', dur: 0.7 }, cam: (l, p) => { const h = hh(l, 0.02);
      return { pos: [lerp(-0.4, 0.3, ease.io(p)) + h[0], 1.45 + h[1], lerp(5.2, 4.1, ease.io(p))], look: [0, 1.05, 0.4], fov: 35 }; } },
    { set: 'midgard', dur: 10, in: { type: 'dissolve', dur: 0.8 }, cam: (l, p) => { const h = hh(l, 0.02);
      return { pos: [0 + h[0], lerp(1.5, 2.2, ease.io(p)) + h[1], lerp(3.4, 6.8, ease.io(p))], look: [0, 1.2, -6], fov: 33 }; } },
  ];

  function overlay(g, t) {
    const chapters = [
      [0.8, 3.2, 'I. THE SPARTAN OATH'],
      [9.8, 12.2, 'II. THE GHOST OF SPARTA'],
      [19.6, 22.0, 'III. FALL OF OLYMPUS'],
      [30.9, 33.4, 'IV. EXILE IN MIDGARD'],
      [40.8, 43.2, 'V. FATHER AND SON'],
    ];
    for (const [at, end, txt] of chapters) {
      title(g, t, txt, { at, dur: end - at, y: 0.1, size: 36, weight: 600 });
    }
    title(g, t, 'KRATOS', { at: cue.title, dur: B.duration - cue.title + 1, y: 0.24, size: 140, weight: 700 });
    title(g, t, 'GHOST OF SPARTA  •  GOD OF WAR', { at: cue.title + 0.4, dur: B.duration - cue.title + 1, y: 0.34, size: 30, weight: 500 });
  }

  const design = [
    { name: 'Spartan Kratos', note: 'Bronze skin, crimson war skirt, spear.', make: () => cast.spartanKratos().k.root },
    { name: 'Ghost of Sparta', note: 'Ash-white curse, Blades of Chaos.', make: () => cast.ghostKratos().k.root },
    { name: 'Norse Kratos', note: 'Full beard, fur mantle, Leviathan Axe.', make: () => cast.norseKratos().k.root },
    { name: 'Atreus', note: 'Fur vest, ochre scarf, wooden bow.', make: () => cast.atreus().a.root },
    { name: 'Zeus', note: 'White robes, gold pauldron, thunderbolt.', make: () => cast.zeus().z.root },
  ];

  return {
    sets, shots, overlay, design, designTitle: B.title + ': cast',
    finish: { grain: 0.05, vignette: 0.35, fadeIn: 0.7, fadeOut: 1.4 }
  };
}
