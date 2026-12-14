// ---------- timeline, SVG frame rasterizer, sheet preload, and interactive player ----------
window.VIDEO = { width: W, height: H, fps: FPS, duration: DUR, scale: SC };

function svgToCanvas(svgString) {
  return new Promise((resolve, reject) => {
    const img = new Image(1920, 1080);
    img.onload = () => {
      const c = mk(1920, 1080);
      c.getContext('2d').drawImage(img, 0, 0, 1920, 1080);
      resolve(c);
    };
    img.onerror = (e) => reject(e);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);
  });
}

function drawSvgFrame(svgString) {
  return new Promise((resolve, reject) => {
    const img = new Image(1920, 1080);
    img.onload = () => {
      const g = CTX;
      g.setTransform(SC, 0, 0, SC, 0, 0);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
      g.drawImage(img, 0, 0, W, H);
      resolve();
    };
    img.onerror = (e) => reject(e);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);
  });
}

async function renderAt(t) {
  t = clamp(t, 0, DUR - 1e-4);
  if (window.LEON_S01_FRAME_SVG) {
    await drawSvgFrame(window.LEON_S01_FRAME_SVG(t));
    return;
  }
  const g = CTX;
  g.setTransform(SC, 0, 0, SC, 0, 0);
  g.fillStyle = '#070B16';
  g.fillRect(0, 0, W, H);
}

window.renderAt = renderAt;

(async function () {
  const q = new URLSearchParams(location.search);
  const ui = document.getElementById('ui');

  if (window.LEON_SHEETS) {
    window._CHAR_CANVAS = await svgToCanvas(window.LEON_SHEETS.characterSvg());
    window._CONTACT_CANVAS = await svgToCanvas(window.LEON_SHEETS.contactSvg());
    window._ANIME_CHAR_CANVAS = await svgToCanvas(window.LEON_SHEETS.animeCharacterSvg());
    window._ANIME_CONTACT_CANVAS = await svgToCanvas(window.LEON_SHEETS.animeContactSvg());
    if (window.LEON_SHEETS.bornInLoreSampleSvg) {
      window._BORNINLORE_CANVAS = await svgToCanvas(window.LEON_SHEETS.bornInLoreSampleSvg());
    }
  }
  window.__ready = true;

  if (q.has('render') || navigator.webdriver) return;
  if (q.has('borninlore') && window.renderBornInLoreSample) { renderBornInLoreSample(); return; }
  if (q.has('anime-contact') && window.renderAnimeContact) { renderAnimeContact(); return; }
  if (q.has('anime') && window.renderAnimeDesign) { renderAnimeDesign(); return; }
  if (q.has('contact') && window.renderContact) { renderContact(); return; }
  if (q.has('design') && window.renderDesign) { renderDesign(); return; }
  if (q.has('t')) { await renderAt(+q.get('t')); return; }

  const snd = document.getElementById('snd');
  let playing = false, t0 = 0, pt = 0, busy = false;
  const now = () => (snd && !snd.paused ? snd.currentTime : (performance.now() - t0) / 1000);
  function toggle() {
    playing = !playing;
    if (playing) {
      if (snd) { snd.currentTime = pt; snd.play().catch(() => {}); }
      t0 = performance.now() - pt * 1000;
    } else {
      pt = now();
      if (snd) snd.pause();
    }
  }
  async function stepTo(x) {
    playing = false;
    if (snd) snd.pause();
    pt = clamp(x, 0, DUR - 1 / FPS);
    await renderAt(pt);
    ui.textContent = pt.toFixed(2) + ' s  (paused)';
  }
  cv.addEventListener('click', toggle);
  addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); toggle(); }
    if (e.code === 'ArrowRight') stepTo(pt + (e.shiftKey ? 1 : 1 / FPS));
    if (e.code === 'ArrowLeft') stepTo(pt - (e.shiftKey ? 1 : 1 / FPS));
  });
  await renderAt(0.01);
  ui.textContent = 'Click or press space to play (sound on). Arrow keys step a frame.';
  async function loop() {
    if (playing && !busy) {
      busy = true;
      pt = now();
      if (pt >= DUR) {
        pt = 0; playing = false;
        if (snd) snd.pause();
        ui.textContent = 'Click to play again';
      } else {
        await renderAt(pt);
        ui.textContent = pt.toFixed(1) + ' / ' + DUR + ' s   (click to pause)';
      }
      busy = false;
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
