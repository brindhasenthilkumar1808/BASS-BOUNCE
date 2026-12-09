import { PLAYER_STATE } from "../player/player.js";

export function drawPlayer(context, player, beatPulse) {
  const centerX = player.x + player.width / 2;
  const centerY = player.y + player.height / 2;
  const floating = player.grounded ? 0 : 1;
  const idleBob = player.grounded ? Math.sin(player.animationTime * 4.5) * 1.2 : 0;
  const lean = player.state === PLAYER_STATE.LAUNCHING
    ? -0.08 * player.facing
    : player.state === PLAYER_STATE.FALLING ? 0.06 * player.facing : 0;

  context.save();
  context.globalAlpha = 0.22 - floating * 0.08;
  context.fillStyle = "#050712";
  context.beginPath();
  context.ellipse(centerX, player.y + player.height + 5, 11 - floating * 3, 3, 0, 0, Math.PI * 2);
  context.fill();
  context.restore();

  context.save();
  context.translate(centerX, centerY + idleBob);
  context.rotate(lean);
  if (player.state === PLAYER_STATE.LAUNCHING && !reducedMotion()) {
    context.globalAlpha = 0.16;
    context.fillStyle = "#ff63c3";
    context.fillRect(-player.width / 2, 12, player.width, player.height * 0.7);
    context.globalAlpha = 1;
  }
  context.scale(player.squashX, player.squashY);
  if (player.invulnerabilityRemaining > 0 && Math.floor(player.invulnerabilityRemaining * 16) % 2 === 0) {
    context.globalAlpha = 0.35;
  }
  context.shadowColor = "#ff63c3";
  context.shadowBlur = 14 + beatPulse * 12;

  const body = context.createLinearGradient(-12, -17, 12, 17);
  body.addColorStop(0, "#ffb5e8");
  body.addColorStop(0.35, "#ff72cb");
  body.addColorStop(1, "#bd4fdb");
  context.fillStyle = body;
  context.beginPath();
  context.roundRect(-player.width / 2, -player.height / 2, player.width, player.height, 9);
  context.fill();

  context.shadowBlur = 0;
  context.lineWidth = 1;
  context.strokeStyle = `rgba(255, 222, 248, ${0.72 + beatPulse * 0.2})`;
  context.stroke();

  context.fillStyle = "#fff4fb";
  context.beginPath();
  context.arc(-4 + player.facing, -2, 1.8, 0, Math.PI * 2);
  context.arc(4 + player.facing, -2, 1.8, 0, Math.PI * 2);
  context.fill();

  context.fillStyle = "#45183f";
  context.beginPath();
  context.arc(-4 + player.facing, -2, 0.8, 0, Math.PI * 2);
  context.arc(4 + player.facing, -2, 0.8, 0, Math.PI * 2);
  context.fill();

  context.strokeStyle = "rgba(102, 245, 225, 0.9)";
  context.lineWidth = 2;
  context.beginPath();
  context.arc(0, -player.height / 2 + 3, 6, Math.PI, Math.PI * 2);
  context.stroke();
  context.restore();
}

function reducedMotion() {
  return document.documentElement.classList.contains("reduced-motion")
    || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}
