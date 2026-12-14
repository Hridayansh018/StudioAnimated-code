// ---------- design sheet (node render.mjs --design or ?design=1) ----------
window.renderDesign = function () {
  const g = CTX; g.setTransform(SC, 0, 0, SC, 0, 0);
  g.fillStyle = '#e8dfd0'; g.fillRect(0, 0, W, H);
  const label = (x, y, name, note) => {
    g.fillStyle = GOW.ink; g.font = '600 30px Georgia, "Times New Roman", serif'; g.textAlign = 'center'; g.fillText(name, x, y);
    g.font = '20px Georgia, "Times New Roman", serif'; g.fillStyle = css(GOW.ink, 0.72); g.fillText(note, x, y + 28);
  };
  g.fillStyle = GOW.ink; g.font = '600 46px Georgia, "Times New Roman", serif'; g.textAlign = 'left';
  g.fillText(B.title + ': character & prop sheet', 70, 82);

  drawKratos(g, 250, 560, 325, { era: 'spartan', weapon: 'spear', armL: 0.9, armR: 0.9 });
  label(250, 610, 'Spartan Kratos', 'Olive skin, cape, spear');

  drawKratos(g, 610, 560, 325, { era: 'ghost', weapon: 'blades', armL: 0.7, armR: 1.0, glow: 1.0 });
  label(610, 610, 'Ghost of Sparta', 'Golden Fleece, Blades');

  drawKratos(g, 990, 560, 325, { era: 'norse', weapon: 'axe', armL: 0.85, armR: 0.5, glow: 0.95 });
  label(990, 610, 'Norse Kratos', 'Fur pauldron, beard, Axe');

  drawAtreus(g, 1340, 560, 215, {});
  label(1340, 610, 'Atreus', 'Fur vest, Talon bow');

  drawZeus(g, 1670, 560, 310, {});
  label(1670, 610, 'Zeus', 'White robes, cyan lightning');

  leviathanAxe(g, 560, 860, 0.35, 135, 1.0, { lx: -0.6, ly: -0.8 }, 2.4);
  label(560, 1005, 'Leviathan Axe', 'Frost-runed steel head');

  bladeOfChaos(g, [[1220, 910], [1310, 835], [1390, 770], [1330, 875]], [[1140, 960], [1220, 910]], 1.0, { lx: -0.6, ly: -0.8 }, 15, 2.6);
  label(1280, 1005, 'Blade of Chaos', 'Chained volcanic bronze blade');

  finish(g, DUR / 2);
  return document.getElementById('c').toDataURL('image/png');
};
