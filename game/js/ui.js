// EMBERBLOOM ui: title screen and game over, both drawn on the canvas so the
// screenshots show the whole cabinet. Game over carries the final score and an
// instant restart.
import { COLORS } from './config.js';

export function drawTitle(ctx, g) {
  ctx.save();
  ctx.textAlign = 'center';
  const pulse = 0.5 + Math.sin(g.time * 2) * 0.5;
  ctx.font = 'bold 84px "Trebuchet MS", sans-serif';
  ctx.shadowColor = COLORS.ember;
  ctx.shadowBlur = 26 + pulse * 12;
  ctx.fillStyle = COLORS.text;
  ctx.fillText('EMBERBLOOM', 640, 200);
  ctx.shadowBlur = 0;
  ctx.font = 'italic 20px "Trebuchet MS", sans-serif';
  ctx.fillStyle = COLORS.ember;
  ctx.fillText('burn the frost moths before they drink your lantern dry', 640, 262);

  ctx.font = '16px "Trebuchet MS", sans-serif';
  ctx.fillStyle = COLORS.text;
  ctx.fillText('WASD / arrows — drift      mouse — aim      hold left mouse — beam', 640, 356);
  ctx.fillText('SPACE — dash through the swarm      M — mute      ESC — pause', 640, 384);
  ctx.fillStyle = COLORS.dim;
  ctx.font = '15px "Trebuchet MS", sans-serif';
  ctx.fillText('Kills inside the dashed Bravery Ring score double and build your streak to ×8.', 640, 432);
  ctx.fillText('Beaming slows you. Dashing is the brave way through.', 640, 456);

  ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
  ctx.fillStyle = COLORS.emberHot;
  ctx.globalAlpha = 0.6 + pulse * 0.4;
  ctx.fillText('click to light the lantern', 640, 540);
  ctx.restore();
}

export function drawGameOver(ctx, g) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,8,14,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.font = 'bold 72px "Trebuchet MS", sans-serif';
  ctx.shadowColor = COLORS.danger;
  ctx.shadowBlur = 24;
  ctx.fillStyle = COLORS.danger;
  ctx.fillText('LANTERN OUT', 640, 250);
  ctx.shadowBlur = 0;
  ctx.font = '18px "Trebuchet MS", sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('the frost moths drank the last flame', 640, 296);

  ctx.font = 'bold 44px "Trebuchet MS", sans-serif';
  ctx.fillStyle = COLORS.text;
  ctx.fillText(`FINAL SCORE  ${g.score}`, 640, 376);
  ctx.font = '16px "Trebuchet MS", sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText(`survived to night ${g.night}      best tonight ${Math.max(g.best, g.score)}`, 640, 420);

  const pulse = 0.6 + Math.sin(g.time * 4) * 0.4;
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.globalAlpha = pulse;
  ctx.fillStyle = COLORS.emberHot;
  ctx.fillText('press R to relight — instantly', 640, 500);
  ctx.restore();
}

export function drawPaused(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,8,14,0.6)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px "Trebuchet MS", sans-serif';
  ctx.fillStyle = COLORS.text;
  ctx.fillText('PAUSED', 640, 350);
  ctx.font = '15px "Trebuchet MS", sans-serif';
  ctx.fillStyle = COLORS.dim;
  ctx.fillText('ESC to resume', 640, 396);
  ctx.restore();
}
