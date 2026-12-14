'use strict';
// Overlay layer drawn on top of every frame: narration captions, era pill, watermark.
const NARR = [
  [0.5, 5.3, "If you were born as Leon Kennedy, your first day on the job wouldn't last a day."],
  [5.7, 10.8, "It would last one night. And you'd spend every minute of it running."],
  [11.2, 15.8, "Twenty-one years old. One badge, still in the box. Zero nights on patrol."],
  [16.3, 21.8, "Raccoon City. A quiet town up in the mountains. And you're driving in for your first shift."],
  [22.3, 27.8, "Population: one hundred thousand. Tonight, that number is already wrong."],
  [28.4, 34.8, "No traffic. No sirens. Just static on the radio… and a man standing very still under a streetlight."],
  [35.2, 39.8, "You do what cops do. You ask if he's okay."],
  [40.6, 43.8, "He isn't."],
  [44.3, 50.2, "Your first shot fired on duty. It doesn't even slow him down."],
  [50.7, 56.2, "So you run. Toward the police station. Toward the only lights still on."],
  [57.4, 59.5, "Welcome to your first day."],
];
let _pages = null;
function captionPages() {
  if (_pages) return _pages;
  const g = CTX; g.save(); g.font = `700 44px ${F.sans}`; _pages = [];
  for (const [a, b, txt] of NARR) {
    // sentence-sized pages, each balanced over at most two lines (no one-word orphans)
    const sents = txt.match(/[^.?!…]+[.?!…]+\s*/g) || [txt], chunks = [];
    for (const sn of sents) { const last = chunks[chunks.length - 1]; if (last && g.measureText(last + sn).width < 1500 * 1.6) chunks[chunks.length - 1] = last + sn; else chunks.push(sn); }
    const pages = chunks.map(c => { c = c.trim(); if (g.measureText(c).width <= 1300) return [c]; const w = c.split(' '); let best = 1, bd = 1e9; for (let i = 1; i < w.length; i++) { const d = Math.abs(g.measureText(w.slice(0, i).join(' ')).width - g.measureText(w.slice(i).join(' ')).width); if (d < bd) { bd = d; best = i; } } return [w.slice(0, best).join(' '), w.slice(best).join(' ')]; });
    const tot = pages.reduce((s, p) => s + p.join(' ').length, 0); let t0 = a;
    pages.forEach(p => { const d = (b - a) * p.join(' ').length / tot; _pages.push([t0, t0 + d, p]); t0 += d; });
  }
  g.restore(); return _pages;
}
window.overlay = function (g, t) {
  for (const [a, b, lines] of captionPages()) if (t >= a && t < b) caption(g, lines, Math.min(seg(t, a, a + 0.12), 1 - seg(t, b - 0.12, b)));
  eraPill(g, 'RESIDENT EVIL 2 · RACCOON CITY · 1998', Math.min(seg(t, 0.9, 1.3), 1 - seg(t, 5.0, 5.4)));
  if (t < C.s11 - 0.3) watermark(g, 0.75);
};
