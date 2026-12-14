// Reusable 2D animation effects matching @Borninlore style (rendered in 1920x1080 logical space)
function drawPlate(g, img, zoom, panX, panY, rot = 0, shakeX = 0, shakeY = 0) {
  if (!img || !img.complete) return;
  g.save();
  g.translate(W / 2 + shakeX, H / 2 + shakeY);
  if (rot) g.rotate(rot);
  g.scale(zoom, zoom);
  g.drawImage(img, -W / 2 + panX, -H / 2 + panY, W, H);
  g.restore();
}

// @Borninlore authentic comic speech bubble with smooth pop-in & directional pointer tail
function speechBubble(g, t, tStart, tEnd, x, y, w, h, lines, tailX, tailY) {
  if (t < tStart || t > tEnd) return;
  const dtIn = clamp((t - tStart) / 0.22, 0, 1);
  const dtOut = clamp((tEnd - t) / 0.22, 0, 1);
  const pop = dtIn < 1 ? (1 - Math.pow(1 - dtIn, 3) * Math.cos(dtIn * Math.PI * 1.4)) : dtOut;
  const scale = clamp(pop, 0.01, 1.08);
  const alpha = clamp(Math.min(dtIn * 3, dtOut * 3), 0, 1);

  g.save();
  g.globalAlpha = alpha;
  g.translate(x + w / 2, y + h / 2);
  g.scale(scale, scale);
  g.translate(-(x + w / 2), -(y + h / 2));

  // Drop shadow
  g.fillStyle = 'rgba(0,0,0,0.35)';
  g.beginPath();
  g.roundRect(x + 5, y + 6, w, h, 26);
  g.fill();

  // Tail triangle + Bubble body merged cleanly with crisp black outline
  g.fillStyle = '#ffffff';
  g.strokeStyle = '#141619';
  g.lineWidth = 4.5;
  g.lineJoin = 'round';

  const baseL = clamp(tailX - 24, x + 36, x + w - 90);
  const baseR = baseL + 36;
  const edgeY = tailY > y + h / 2 ? y + h : y;

  g.beginPath();
  g.roundRect(x, y, w, h, 26);
  g.fill();
  g.stroke();

  // Tail polygon overlapping stroke cleanly
  g.beginPath();
  g.moveTo(baseL, edgeY - (tailY > y + h / 2 ? 4 : -4));
  g.lineTo(tailX, tailY);
  g.lineTo(baseR, edgeY - (tailY > y + h / 2 ? 4 : -4));
  g.closePath();
  g.fillStyle = '#ffffff';
  g.fill();
  g.beginPath();
  g.moveTo(baseL, edgeY);
  g.lineTo(tailX, tailY);
  g.lineTo(baseR, edgeY);
  g.stroke();

  // Crisp centered sans-serif dialogue text
  g.fillStyle = '#141619';
  g.font = '700 26px "Segoe UI", Arial, sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const lh = 34;
  const ty0 = y + h / 2 - ((lines.length - 1) * lh) / 2;
  lines.forEach((ln, idx) => g.fillText(ln, x + w / 2, ty0 + idx * lh));
  g.restore();
}

// Gunfire muzzle flash + tracer streak + ejected spinning brass casing + smoke drift
function muzzleBurst(g, t, tShot, x, y, dir = -1, casing = true) {
  const dt = t - tShot;
  if (dt < 0 || dt > 1.3) return;
  if (dt < 0.16) {
    const k = 1 - dt / 0.16;
    g.save();
    g.globalCompositeOperation = 'screen';
    const gr = g.createRadialGradient(x, y, 4, x, y, 195 * k);
    gr.addColorStop(0, `rgba(255,252,220,${0.98 * k})`);
    gr.addColorStop(0.32, `rgba(255,180,60,${0.75 * k})`);
    gr.addColorStop(1, 'rgba(255,90,0,0)');
    g.fillStyle = gr;
    g.beginPath(); g.arc(x, y, 195 * k, 0, Math.PI * 2); g.fill();
    // Crisp bullet tracer streak shooting away from muzzle
    if (dt < 0.08) {
      g.strokeStyle = `rgba(255,235,155,${0.85 * (1 - dt / 0.08)})`;
      g.lineWidth = 4;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + dir * (220 + dt * 3200), y - 4); g.stroke();
    }
    // Star flash spikes
    g.translate(x, y);
    g.fillStyle = `rgba(255,245,195,${0.92 * k})`;
    for (let a = 0; a < 5; a++) {
      g.save();
      g.rotate((a - 2) * 0.42 + (dir < 0 ? Math.PI : 0));
      g.beginPath();
      g.moveTo(0, -8 * k);
      g.lineTo((68 + (a % 2) * 42) * k, 0);
      g.lineTo(0, 8 * k);
      g.closePath();
      g.fill();
      g.restore();
    }
    g.restore();
  }
  // Rising smoke puff
  const sk = clamp(dt / 1.25, 0, 1);
  if (sk > 0.04 && sk < 1) {
    g.save();
    g.globalAlpha = (1 - sk) * 0.34;
    g.fillStyle = '#d4dde6';
    for (let i = 0; i < 4; i++) {
      const sx = x + dir * (18 + i * 22 + sk * 45) + Math.sin(sk * 6 + i) * 14;
      const sy = y - sk * (68 + i * 18);
      g.beginPath(); g.arc(sx, sy, 14 + sk * 32 + i * 5, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }
  // Ejected spinning brass shell casing arc
  if (casing && dt > 0.03 && dt < 0.72) {
    const u = (dt - 0.03) / 0.69;
    const cx = x + (dir < 0 ? 110 : -110) + u * (dir < 0 ? 180 : -180);
    const cy = y - 16 - Math.sin(u * Math.PI) * 110 + u * 85;
    g.save();
    g.translate(cx, cy);
    g.rotate(dt * 24);
    g.fillStyle = '#e5b244';
    g.strokeStyle = '#6c4910';
    g.lineWidth = 2;
    g.fillRect(-10, -4, 20, 8);
    g.strokeRect(-10, -4, 20, 8);
    g.restore();
  }
}

// Crisp animated Raccoon City night rain + ground ripple splashes
function rainOverlay(g, t, count = 95, alpha = 0.42) {
  g.save();
  g.strokeStyle = `rgba(185,212,240,${alpha})`;
  g.lineWidth = 2.2;
  g.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const speed = 1350 + (i % 5) * 180;
    const rx = ((i * 197.3 + t * 210) % (W + 180)) - 90;
    const ry = ((i * 113.7 + t * speed) % (H + 140)) - 70;
    const len = 34 + (i % 4) * 12;
    g.beginPath();
    g.moveTo(rx, ry);
    g.lineTo(rx - len * 0.16, ry + len);
    g.stroke();
  }
  g.restore();
}

// Subtle floating dust / embers / morning particles
function floatingMotes(g, t, count, col, maxY = H, up = true) {
  g.save();
  for (let i = 0; i < count; i++) {
    const px = ((i * 163.7 + Math.sin(t * 0.8 + i) * 32) % W + W) % W;
    const dir = up ? -1 : 1;
    const py = (((i * 89.3 + t * (28 + (i % 5) * 10) * dir) % maxY) + maxY) % maxY;
    const r = 1.6 + (i % 4) * 1.1;
    g.globalAlpha = 0.22 + 0.25 * Math.abs(Math.sin(t * 1.4 + i));
    g.fillStyle = col;
    g.beginPath(); g.arc(px, py, r, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

// Pulsing atmospheric strobe / emergency / lightning / flashlight sweep
function pulseLight(g, x, y, r, rgbaPrefix, intensity) {
  if (intensity <= 0.01) return;
  g.save();
  g.globalCompositeOperation = 'screen';
  const gr = g.createRadialGradient(x, y, 8, x, y, r);
  gr.addColorStop(0, `${rgbaPrefix}${intensity.toFixed(3)})`);
  gr.addColorStop(1, `${rgbaPrefix}0)`);
  g.fillStyle = gr;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.restore();
}
