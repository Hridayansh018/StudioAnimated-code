// Two new cast members from the Greek myth (public domain), in the storybook look of this project.
// Kratos (Strength) and his sister Bia (Force): children of the Titan Pallas and the river Styx (Hesiod,
// Theogony 383-388). In Aeschylus' Prometheus Bound they bring Prometheus to the rock for Zeus; Kratos
// gives the orders, Bia never speaks. Original designs: no game tattoo, ash skin or game weapons.
import { THREE, toon, outline, mesh, makeWarrior, TAU } from './kit.js';

const ol = (m, w = 0.014) => outline(m, w, '#2a1d17');

// Iron chain of alternating torus links running down from (0,0,0) along -y.
export function makeChain(n = 9, o = {}) {
  const g = new THREE.Group();
  const m = toon(o.color || '#4b4f57', 3);
  for (let i = 0; i < n; i++) {
    const link = ol(mesh(new THREE.TorusGeometry(0.045, 0.014, 6, 12), m, { pos: [0, -i * 0.068, 0], rot: [0, i % 2 ? Math.PI / 2 : 0, 0] }), 0.008);
    link.scale.set(0.8, 1.25, 1);
    g.add(link);
  }
  // open shackle (fetter) at the end
  g.add(ol(mesh(new THREE.TorusGeometry(0.075, 0.02, 8, 16, Math.PI * 1.6), toon('#3a3d44', 3), { pos: [0, -n * 0.068 - 0.05, 0], rot: [0, 0, Math.PI * 0.7] }), 0.01));
  return g;
}

// Bronze crested helmet that sits over the hair cap.
function helmet(head, crestColor) {
  const bronze = toon('#c08a3e', 3);
  head.add(ol(mesh(new THREE.SphereGeometry(0.25, 22, 14, 0, TAU, 0, Math.PI * 0.5), bronze, { pos: [0, 0.11, -0.01], scale: [1, 0.9, 1] })));
  head.add(ol(mesh(new THREE.TorusGeometry(0.246, 0.02, 6, 28), toon('#8a5f2a', 3), { pos: [0, 0.112, -0.01], rot: [Math.PI / 2, 0, 0] }), 0.008));
  // horsehair crest: a vertical half-disc running front to back
  const crest = ol(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 20, 1, false, 0, Math.PI), toon(crestColor, 3), { pos: [0, 0.29, -0.03], rot: [0, 0, Math.PI / 2] }));
  head.add(crest);
  // cheek guards (leave the face open)
  for (const s of [-1, 1]) head.add(ol(mesh(new THREE.BoxGeometry(0.045, 0.15, 0.11), bronze, { pos: [s * 0.225, 0.02, 0.02], rot: [0, s * 0.35, 0] }), 0.008));
  return crest;
}

export function makeMythKratos() {
  const k = makeWarrior({
    skin: '#b97a4e', torsoColor: '#2e6475', skirt: '#35508a', noPteruges: true, tattooBand: false,
    hair: true, hairColor: '#2b1d14', iris: '#5aa6b8', leather: '#5a3a22',
    bracer: true, bracerColor: '#c08a3e', greaveColor: '#c08a3e',
    cape: true, capeColor: '#3a7f90', height: 1.8,
  });
  // bronze breastplate over the river-blue chiton
  k.hips.add(ol(mesh(new THREE.CapsuleGeometry(0.235, 0.2, 6, 16), toon('#c08a3e', 3), { pos: [0, 0.33, 0.012], scale: [1.15, 0.92, 0.85] })));
  k.hips.add(mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 16), toon('#8a5f2a', 3), { pos: [0, 0.36, 0.215], shadow: false }));
  // short clipped beard (no goatee point)
  k.head.add(ol(mesh(new THREE.SphereGeometry(0.236, 18, 10, Math.PI / 2 - 1.15, 2.3, Math.PI * 0.74, Math.PI * 0.24), toon('#2b1d14', 3), { pos: [0, 0, 0.004] }), 0.01));
  const crest = helmet(k.head, '#ffd23f');
  // chain coiled over the left shoulder, end hanging from the right hand
  const coil = ol(mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 20), toon('#4b4f57', 3), { pos: [0.24, 0.47, 0], rot: [Math.PI / 2, 0.5, 0.4] }), 0.01);
  k.hips.add(coil);
  const chain = makeChain(8); chain.position.set(0, -0.02, 0.02); k.arm.R.hand.add(chain);
  const pose = k.pose;
  k.pose = (p = {}) => {
    pose(p);
    const A = k.arm.R;
    chain.rotation.set(-(A.sh.rotation.x + A.el.rotation.x + k.hips.rotation.x), 0, -A.sh.rotation.z);
  };
  k.pose({});
  return { k, chain, coil, crest };
}

export function makeBia() {
  const b = makeWarrior({
    skin: '#a8714a', torsoColor: '#e4572e', skirt: '#e4572e', noPteruges: true, tattooBand: false,
    hair: true, hairColor: '#1c1512', iris: '#d9a05b', leather: '#4a2f1d',
    bracer: true, bracerColor: '#c08a3e', greaveColor: '#4a2f1d', height: 1.7,
  });
  // longer peplos skirt + sash
  b.hips.add(ol(mesh(new THREE.CylinderGeometry(0.24, 0.31, 0.24, 16), toon('#c8442a', 3), { pos: [0, -0.22, 0] })));
  b.hips.add(ol(mesh(new THREE.TorusGeometry(0.245, 0.032, 8, 18), toon('#ffd23f', 3), { pos: [0, 0.31, 0.01], rot: [-0.5, 0.3, 0.75] }), 0.01));
  // hair: top-knot bun + one thick braid down the back
  b.head.add(ol(mesh(new THREE.SphereGeometry(0.1, 14, 10), toon('#1c1512', 3), { pos: [0, 0.2, -0.13] })));
  b.head.add(ol(mesh(new THREE.TorusGeometry(0.06, 0.018, 6, 14), toon('#c08a3e', 3), { pos: [0, 0.16, -0.17], rot: [0.9, 0, 0] }), 0.008));
  for (let i = 0; i < 4; i++) b.head.add(ol(mesh(new THREE.SphereGeometry(0.06 - i * 0.007, 10, 8), toon('#1c1512', 3), { pos: [0, -0.06 - i * 0.085, -0.22 - i * 0.012] }), 0.008));
  // she never speaks: small closed mouth, set brows
  b.mouth.userData.closed = true;
  // two-handed bronze-capped club
  const club = new THREE.Group();
  club.add(ol(mesh(new THREE.CylinderGeometry(0.035, 0.028, 0.9, 10), toon('#6b4426', 3), { pos: [0, 0.3, 0] })));
  club.add(ol(mesh(new THREE.CylinderGeometry(0.085, 0.07, 0.24, 12), toon('#c08a3e', 3), { pos: [0, 0.78, 0] })));
  for (const y of [0.7, 0.86]) club.add(mesh(new THREE.TorusGeometry(0.087, 0.012, 6, 14), toon('#8a5f2a', 3), { pos: [0, y, 0], rot: [Math.PI / 2, 0, 0], shadow: false }));
  club.position.set(0, -0.02, 0.04); club.rotation.x = Math.PI * 0.45;
  b.arm.R.hand.add(club);
  const pose = b.pose;
  b.pose = (p = {}) => { pose(p); b.mouth.scale.set(0.8, 0.35 + (p.roar || 0) * 0.6, 1); };
  b.pose({});
  return { b, club };
}
