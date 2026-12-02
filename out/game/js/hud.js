// EMBERBLOOM HUD: score at the top, oil flames in a corner, the night number at
// the other corner, streak multiplier — everything the arcade cabinet promises.
import { COLORS } from './config.js';

function drawFlame(ctx, x, y, size, lit, t) {
  ctx.save();
  ctx.translate(x, y);
  if (lit) {
    const wob = Math.sin(t * 12 + x) * 0.15;
    ctx.shadowColor = COLORS.ember;
    ctx.shadowBlur = 10;
    ctx.fillStyle = COLORS.ember;
    ctx.beginPath();
    ctx.moveTo(0, -size * (1 + wob));
    ctx.quadraticCurveTo(size * 0.8, 0, 0, size * 0.9);
    ctx.quadraticCurveTo(-size * 0.8, 0, 0, -size * (1 + wob));
    ctx.fill();
    ctx.fillStyle = '#fff3cf';
    ctx.beginPath();
    ctx.ellipse(0, size * 0.15, size * 0.28, size * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(138,146,168,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.quadraticCurveTo(size * 0.8, 0, 0, size * 0.9);
    ctx.quadraticCurveTo(-size * 0.8, 0, 0, -size);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawHud(ctx, g) {
  const t = g.time;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';

  // oil flames, top-left corner
  ctx.font = '11px "Trebuchet MS", sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('OIL', 18, 16);
  for (let i = 0; i < 3; i++) {
    drawFlame(ctx, 28 + i * 30, 44, 11, i < g.oil, t);
  }

  // score, top-centre, with the streak multiplier beside it
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.shadowColor = COLORS.ember;
  ctx.shadowBlur = 8;
  ctx.fillStyle = COLORS.text;
  ctx.fillText(String(g.score).padStart(6, '0'), 640, 12);
  ctx.shadowBlur = 0;
  if (g.streak > 1) {
    const heat = Math.min(1, (g.streak - 1) / 7);
    ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
    ctx.fillStyle = heat > 0.5 ? COLORS.emberHot : COLORS.ember;
    ctx.fillText(`×${g.streak} BRAVE`, 640, 46);
  }

  // night number, top-right corner
  ctx.textAlign = 'right';
  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  ctx.fillStyle = COLORS.text;
  ctx.fillText(`NIGHT ${g.night}`, 1262, 14);
  ctx.font = '11px "Trebuchet MS", sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText(g.nightState === 'breather' ? 'the swarm gathers' : 'moths remain: ' + g.moths.length, 1262, 38);

  ctx.restore();
}

export function drawBanner(ctx, g) {
  if (!g.banner) return;
  const b = g.banner;
  b.t += 1 / 60;
  const a = b.t < 0.4 ? b.t / 0.4 : b.t > 1.8 ? Math.max(0, 1 - (b.t - 1.8) / 0.5) : 1;
  if (b.t > 2.4) { g.banner = null; return; }
  ctx.save();
  ctx.globalAlpha = a;
  ctx.textAlign = 'center';
  ctx.font = 'bold 54px "Trebuchet MS", sans-serif';
  ctx.shadowColor = COLORS.ember;
  ctx.shadowBlur = 18;
  ctx.fillStyle = COLORS.text;
  ctx.fillText(b.text, 640, 250);
  ctx.shadowBlur = 0;
  ctx.font = '16px "Trebuchet MS", sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText(b.sub, 640, 315);
  ctx.restore();
}
