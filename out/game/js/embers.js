// EMBERBLOOM embers: every particle and floating number, capped so the frame
// budget never blows. Sparks for kills, dust for dashes, score floaters.
const MAX_EMBERS = 420;

export function spark(g, x, y, color, count = 10, speed = 240, life = 0.55) {
  for (let i = 0; i < count && g.embers.length < MAX_EMBERS; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = speed * (0.25 + Math.random() * 0.85);
    g.embers.push({
      kind: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
      life, maxLife: life, size: 1.5 + Math.random() * 2.5, color,
    });
  }
}

export function floater(g, x, y, text, color, size = 18) {
  if (g.embers.length >= MAX_EMBERS) return;
  g.embers.push({ kind: 'text', x, y, vx: 0, vy: -46, life: 0.9, maxLife: 0.9, text, color, size });
}

export function updateEmbers(g, dt) {
  for (let i = g.embers.length - 1; i >= 0; i--) {
    const e = g.embers[i];
    e.life -= dt;
    if (e.life <= 0) { g.embers.splice(i, 1); continue; }
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    if (e.kind === 'spark') { e.vx *= 0.94; e.vy = e.vy * 0.94 + 60 * dt; }
  }
}

export function drawEmbers(ctx, g) {
  ctx.save();
  for (const e of g.embers) {
    const a = Math.max(0, e.life / e.maxLife);
    if (e.kind === 'text') {
      ctx.globalAlpha = a;
      ctx.fillStyle = e.color;
      ctx.font = `bold ${e.size}px "Trebuchet MS", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(e.text, e.x, e.y);
      continue;
    }
    ctx.globalAlpha = a * 0.9;
    ctx.fillStyle = e.color;
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.size * a + 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
