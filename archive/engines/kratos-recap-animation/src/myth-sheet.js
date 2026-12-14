// Entry for the Kratos & Bia character sheet and the pose/turnaround contact sheet used to verify them.
import { createStage, renderDesignSheet } from './kit.js';
import { makeMythKratos, makeBia } from './myth-cast.js';

const stage = createStage({ video: { width: 1920, height: 1080, fps: 24, duration: 1 }, exposure: 1.0 });

const who = {
  kratos: () => { const c = makeMythKratos(); return { c: c.k }; },
  bia: () => { const c = makeBia(); return { c: c.b }; },
};
const item = (name, note, key, pose) => ({
  name, note,
  make: () => { const { c } = who[key](); c.pose({ blinkT: 1, ...(pose || {}) }); return c.root; },
});

const sheet = [
  item('Kratos (Strength)', 'Son of Pallas and Styx. River-blue chiton, bronze cuirass and crested helmet, Zeus\'s iron chain.', 'kratos'),
  item('Bia (Force)', 'His silent sister. Tomato-red peplos, braided top-knot, bronze-capped club.', 'bia'),
];

const poses = [
  ['idle', {}],
  ['walk (mid-stride)', { walk: 1, phase: 0.25 }],
  ['action', null],
  ['kneel', { kneel: 1, lean: 0.12 }],
];
const action = {
  kratos: { Rx: -1.3, eRx: -0.25, Lx: -1.1, eLx: -0.5, headTilt: -0.1, roar: 0.6 },
  bia: { Rx: -2.4, Rz: -0.3, eRx: -0.9, Lx: -0.9, eLx: -0.5, lean: 0.05 },
};
const contact = [];
for (const [key, label] of [['kratos', 'Kratos'], ['bia', 'Bia']]) {
  for (const [pname, p] of poses) contact.push(item(`${label}: ${pname}`, null, key, p || action[key]));
}

window.renderMyth = which => (which === 'contact'
  ? renderDesignSheet(stage, contact, { title: 'Kratos & Bia: verification contact sheet', views: [['front', 0], ['three-quarter', -0.75], ['side', -Math.PI / 2], ['back', Math.PI]] })
  : renderDesignSheet(stage, sheet, { title: 'Kratos & Bia (Greek myth): character sheet', views: [['front', 0], ['three-quarter', -0.75], ['side', -Math.PI / 2], ['back', Math.PI]] })
).toDataURL('image/png');
(async () => { try { await document.fonts.ready; await document.fonts.load('600 40px Title'); } catch (e) {} window.__ready = true; })();
