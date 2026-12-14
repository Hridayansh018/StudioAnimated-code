// Character Sheet & Contact Sheet exporters (original storybook + anime style).
window.renderDesign = function () {
  const g = CTX;
  g.setTransform(SC, 0, 0, SC, 0, 0);
  g.clearRect(0, 0, W, H);
  if (window._CHAR_CANVAS) g.drawImage(window._CHAR_CANVAS, 0, 0, W, H);
  return document.getElementById('c').toDataURL('image/png');
};

window.renderContact = function () {
  const g = CTX;
  g.setTransform(SC, 0, 0, SC, 0, 0);
  g.clearRect(0, 0, W, H);
  if (window._CONTACT_CANVAS) g.drawImage(window._CONTACT_CANVAS, 0, 0, W, H);
  return document.getElementById('c').toDataURL('image/png');
};

window.renderAnimeDesign = function () {
  const g = CTX;
  g.setTransform(SC, 0, 0, SC, 0, 0);
  g.clearRect(0, 0, W, H);
  if (window._ANIME_CHAR_CANVAS) g.drawImage(window._ANIME_CHAR_CANVAS, 0, 0, W, H);
  return document.getElementById('c').toDataURL('image/png');
};

window.renderAnimeContact = function () {
  const g = CTX;
  g.setTransform(SC, 0, 0, SC, 0, 0);
  g.clearRect(0, 0, W, H);
  if (window._ANIME_CONTACT_CANVAS) g.drawImage(window._ANIME_CONTACT_CANVAS, 0, 0, W, H);
  return document.getElementById('c').toDataURL('image/png');
};

window.renderBornInLoreSample = function () {
  const g = CTX;
  g.setTransform(SC, 0, 0, SC, 0, 0);
  g.clearRect(0, 0, W, H);
  if (window._BORNINLORE_CANVAS) g.drawImage(window._BORNINLORE_CANVAS, 0, 0, W, H);
  return document.getElementById('c').toDataURL('image/png');
};
