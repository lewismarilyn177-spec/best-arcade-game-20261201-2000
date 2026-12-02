// EMBERBLOOM render: the glade itself. A layered night backdrop with drifting
// spore motes, ground glow pool and vignette — drawn once to an offscreen
// canvas so the frame stays cheap.
import { VIEW_W, VIEW_H, COLORS } from './config.js';

let backdrop = null;
const motes = [];

function buildBackdrop(ctx) {
  backdrop = document.createElement('canvas');
  backdrop.width = VIEW_W;
  backdrop.height = VIEW_H;
  const b = backdrop.getContext('2d');
  const grd = b.createRadialGradient(VIEW_W / 2, VIEW_H / 2 + 60, 80, VIEW_W / 2, VIEW_H / 2, VIEW_H);
  grd.addColorStop(0, '#161b28');
  grd.addColorStop(0.55, COLORS.nightGlow);
  grd.addColorStop(1, COLORS.night);
  b.fillStyle = grd;
  b.fillRect(0, 0, VIEW_W, VIEW_H);
  // faint glade floor: rings of moss-dark circles
  b.strokeStyle = 'rgba(122,150,180,0.05)';
  for (let i = 0; i < 5; i++) {
    b.lineWidth = 1 + i;
    b.beginPath();
    b.arc(VIEW_W / 2, VIEW_H / 2, 120 + i * 110, 0, Math.PI * 2);
    b.stroke();
  }
  for (let i = 0; i < 260; i++) {
    const x = Math.random() * VIEW_W;
    const y = Math.random() * VIEW_H;
    const r = Math.random() * 1.6 + 0.4;
    b.fillStyle = `rgba(180,200,230,${Math.random() * 0.09})`;
    b.beginPath();
    b.arc(x, y, r, 0, Math.PI * 2);
    b.fill();
  }
}

export function initRender() {
  for (let i = 0; i < 70; i++) {
    motes.push({
      x: Math.random() * VIEW_W,
      y: Math.random() * VIEW_H,
      s: 6 + Math.random() * 16,
      r: 0.8 + Math.random() * 1.6,
      phase: Math.random() * Math.PI * 2,
    });
  }
}

export function drawBackdrop(ctx, g) {
  if (!backdrop) buildBackdrop(ctx);
  ctx.drawImage(backdrop, 0, 0);
  // spore motes drift upward, brighter near the lantern's light
  const p = g.player;
  ctx.save();
  for (const m of motes) {
    m.y -= m.s * 0.016;
    m.phase += 0.01;
    if (m.y < -4) { m.y = VIEW_H + 4; m.x = Math.random() * VIEW_W; }
    const x = m.x + Math.sin(m.phase) * 14;
    let glow = 0.06;
    if (p) {
      const d = Math.hypot(x - p.x, m.y - p.y);
      glow += Math.max(0, 0.22 * (1 - d / 420));
    }
    ctx.fillStyle = `rgba(255,205,140,${glow})`;
    ctx.beginPath();
    ctx.arc(x, m.y, m.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawVignette(ctx, g) {
  ctx.save();
  const grd = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.42, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.85);
  grd.addColorStop(0, 'rgba(0,0,0,0)');
  grd.addColorStop(1, 'rgba(4,6,12,0.55)');
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (g.flash > 0) {
    ctx.fillStyle = `rgba(255,90,70,${g.flash * 0.4})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  ctx.restore();
}
